mod ai;
mod analytics;
mod auth;
mod captcha;
mod config;
mod db;
mod models;
mod pdf;
mod rag;
mod routes;
mod seed;
mod server_ops;
mod templates;

use axum::{
    extract::{DefaultBodyLimit, Request, State},
    middleware::{self, Next},
    response::Response,
    routing::{get, post},
    Router,
};
use minijinja::Environment;
use serde::Serialize;
use sqlx::SqlitePool;
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::compression::CompressionLayer;
use tower_http::cors::CorsLayer;
use tower_http::services::ServeDir;
use tower_http::trace::TraceLayer;
use tracing::info;

use crate::config::AppConfig;

#[derive(Clone)]
pub struct AppState {
    pub config: Arc<AppConfig>,
    pub pool: SqlitePool,
    pub http: reqwest::Client,
    pub templates: Arc<Environment<'static>>,
}

impl AppState {
    pub fn render_template<S: Serialize>(&self, name: &str, ctx: S) -> Result<String, minijinja::Error> {
        let tmpl = self.templates.get_template(name)?;
        tmpl.render(ctx)
    }
}

async fn visitor_tracking_middleware(
    State(state): State<AppState>,
    req: Request,
    next: Next,
) -> Response {
    let path = req.uri().path().to_string();
    let method = req.method().clone();

    if method == axum::http::Method::GET && analytics::should_track_path(&path) {
        let headers = req.headers();
        let ip = headers
            .get("cf-connecting-ip")
            .or_else(|| headers.get("x-real-ip"))
            .or_else(|| headers.get("x-forwarded-for"))
            .and_then(|v| v.to_str().ok())
            .map(|s| s.split(',').next().unwrap_or("").trim().to_string())
            .unwrap_or_else(|| "127.0.0.1".to_string());
        let ua = headers
            .get("user-agent")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("")
            .to_string();
        let referrer = headers
            .get("referer")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("")
            .to_string();

        let pool = state.pool.clone();
        let http = state.http.clone();
        tokio::spawn(async move {
            analytics::record_visit(pool, http, ip, path, referrer, ua).await;
        });
    }

    next.run(req).await
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "ebrahimi_website_rust=info,tower_http=info".into()),
        )
        .init();

    let config = Arc::new(AppConfig::from_env());

    tokio::fs::create_dir_all(&config.upload_dir).await?;
    tokio::fs::create_dir_all(&config.demo_dir).await?;

    let pool = db::init_db(&config).await?;
    if let Err(e) = seed::apply_checklist_updates(&pool).await {
        tracing::warn!("Checklist seed migration skipped: {e}");
    }
    let http = reqwest::Client::builder()
        .user_agent("ebrahimi.sbs-rust/0.1")
        .build()?;
    let env = templates::build_template_env(&config.templates_dir);

    let state = AppState {
        config: config.clone(),
        pool: pool.clone(),
        http,
        templates: Arc::new(env),
    };

    // Index portfolio data into SQLite FTS5 asynchronously at startup
    let bg_pool = pool.clone();
    tokio::spawn(async move {
        if let Err(e) = rag::rebuild_knowledge_index(&bg_pool).await {
            tracing::warn!("Initial FTS5 indexing skipped: {e}");
        }
    });

    let assets_dir = config.frontend_dist_dir.join("assets");

    let app = Router::new()
        // Health check
        .route("/health", get(routes::public::health))
        // Public SPA & Static
        .route("/", get(routes::public::index))
        .nest_service("/assets", ServeDir::new(assets_dir))
        .nest_service("/static", ServeDir::new("static"))
        .route("/favicon.ico", get(routes::public::serve_root_static))
        .route("/favicon-32x32.png", get(routes::public::serve_root_static))
        .route("/favicon-16x16.png", get(routes::public::serve_root_static))
        .route("/favicon.svg", get(routes::public::serve_root_static))
        .route("/apple-touch-icon.png", get(routes::public::serve_root_static))
        .route("/android-chrome-192x192.png", get(routes::public::serve_root_static))
        .route("/android-chrome-512x512.png", get(routes::public::serve_root_static))
        .route("/site.webmanifest", get(routes::public::serve_root_static))
        .route("/icons.svg", get(routes::public::serve_root_static))
        // Public API & Resume PDF
        .route("/api/portfolio", get(routes::public::api_portfolio))
        .route("/api/locale", get(routes::public::api_locale))
        .route("/api/captcha/new", get(captcha::api_new_captcha))
        .route("/api/captcha/img/:challenge_id", get(captcha::api_captcha_image))
        .route("/resume", get(|| async { axum::response::Redirect::permanent("/download_resume") }))
        .route("/download_resume", get(routes::public::download_resume))
        .route("/api/chat", post(routes::chat::chat_with_portfolio))
        // SEO
        .route("/sitemap.xml", get(routes::public::sitemap))
        .route("/robots.txt", get(routes::public::robots))
        // Demos
        .route("/demo/:slug", get(routes::public::serve_demo_root))
        .route("/demo/:slug/", get(routes::public::serve_demo_root))
        .route("/demo/:slug/*filename", get(routes::public::serve_demo_file))
        // Auth
        .route("/login", get(routes::auth_routes::login_get).post(routes::auth_routes::login_post))
        .route("/logout", get(routes::auth_routes::logout))
        // Blog
        .route("/blog", get(routes::blog::blog_list))
        .route("/blog/:slug", get(routes::blog::blog_post))
        .route("/admin/blog", get(routes::blog::admin_blog_list))
        .route("/admin/blog/new", get(routes::blog::new_blog_get).post(routes::blog::new_blog_post))
        .route("/admin/blog/edit/:id", get(routes::blog::edit_blog_get).post(routes::blog::edit_blog_post))
        .route("/admin/blog/delete/:id", get(routes::blog::delete_blog_post))
        // Tutorials
        .route("/tutorials", get(routes::tutorials::tutorials_list))
        .route("/tutorials/:topic_slug", get(routes::tutorials::tutorial_topic_detail))
        .route("/tutorials/:topic_slug/:lesson_slug", get(routes::tutorials::tutorial_lesson_view))
        .route("/admin/tutorials", get(routes::tutorials::admin_tutorial_topics))
        .route("/admin/tutorials/topic/new", post(routes::tutorials::new_tutorial_topic))
        .route("/admin/tutorials/topic/delete/:id", get(routes::tutorials::delete_tutorial_topic).post(routes::tutorials::delete_tutorial_topic))
        .route("/admin/tutorials/topic/:topic_id/lessons", get(routes::tutorials::admin_tutorial_lessons))
        .route("/admin/tutorials/topic/:topic_id/lesson/new", post(routes::tutorials::new_tutorial_lesson))
        .route("/admin/tutorials/lesson/delete/:id", get(routes::tutorials::delete_tutorial_lesson).post(routes::tutorials::delete_tutorial_lesson))
        .route("/admin/tutorials/reorder-lessons", post(routes::tutorials::reorder_tutorial_lessons))
        // Admin Core & CMS
        .route("/admin", get(routes::admin::admin_dashboard))
        .route("/admin/refresh-ai-knowledge", get(routes::chat::refresh_ai_knowledge))
        .route("/admin/profile", get(routes::admin::edit_profile_get).post(routes::admin::edit_profile_post))
        .route("/admin/account", get(routes::admin::admin_account_get).post(routes::admin::admin_account_post))
        .route("/admin/projects", get(routes::admin::admin_projects_list))
        .route("/admin/projects/new", get(routes::admin::new_project_get).post(routes::admin::new_project_post))
        .route("/admin/projects/edit/:id", get(routes::admin::edit_project_get).post(routes::admin::edit_project_post))
        .route("/admin/project/delete/:id", get(routes::admin::delete_project).post(routes::admin::delete_project))
        .route("/admin/resume", get(routes::admin::admin_resume_list))
        .route("/admin/resume/new", get(routes::admin::new_resume_get).post(routes::admin::new_resume_post))
        .route("/admin/resume/edit/:id", get(routes::admin::edit_resume_get).post(routes::admin::edit_resume_post))
        .route("/admin/resume/delete/:id", get(routes::admin::delete_resume_item))
        .route("/admin/skills", get(routes::admin::admin_skills_get).post(routes::admin::admin_skills_post))
        .route("/admin/skills/delete/:id", get(routes::admin::delete_skill))
        .route("/admin/reorder", post(routes::admin::reorder_items))
        .route("/admin/demos", get(routes::admin::admin_demos_get).post(routes::admin::admin_demos_post))
        .route("/admin/demos/toggle/:id", post(routes::admin::toggle_demo_active))
        .route("/admin/demos/delete/:id", get(routes::admin::delete_demo).post(routes::admin::delete_demo))
        // Resume Templates
        .route("/admin/resume-templates", get(routes::admin::admin_resume_templates_get).post(routes::admin::admin_resume_templates_post))
        .route("/admin/resume-templates/preview/:template_key", get(routes::admin::admin_resume_template_preview))
        // AI Settings & AI Resume Strategist
        .route("/admin/ai-settings", get(routes::admin::admin_ai_settings_get).post(routes::admin::admin_ai_settings_post))
        .route("/admin/ai-settings/reset", post(routes::admin::reset_ai_usage))
        .route("/admin/ai-settings/test", post(routes::admin::test_ai_connection))
        .route("/admin/ai-resume", get(routes::ai_resume::ai_resume_get).post(routes::ai_resume::ai_resume_post))
        .route("/admin/ai-resume/generate", post(routes::ai_resume::ai_resume_generate_pdf))
        .route("/admin/ai-resume/cover-letter-pdf", post(routes::ai_resume::ai_cover_letter_pdf))
        .route("/admin/manual-builder", get(routes::ai_resume::manual_builder_get))
        .route("/admin/ai/generate-about-me", post(routes::ai_resume::generate_about_me))
        // Analytics
        .route("/admin/analytics", get(routes::admin::admin_analytics))
        .route("/admin/analytics/reclassify", post(routes::admin::reclassify_analytics))
        .route("/admin/analytics/export", get(routes::admin::export_analytics))
        .route("/admin/analytics/clear", post(routes::admin::clear_analytics))
        // Server Ops Panel
        .route("/admin/server", get(routes::server::admin_server))
        .route("/admin/api/server/system-stats", get(routes::server::api_system_stats))
        .route("/admin/api/server/fail2ban/ban", post(routes::server::api_fail2ban_ban))
        .route("/admin/api/server/fail2ban/unban", post(routes::server::api_fail2ban_unban))
        .route("/admin/api/server/firewall/add", post(routes::server::api_firewall_add))
        .route("/admin/api/server/firewall/delete", post(routes::server::api_firewall_delete))
        .route("/admin/api/server/docker/action", post(routes::server::api_docker_action))
        .route("/admin/api/server/docker/logs/:container_id", get(routes::server::api_docker_logs))
        .route("/admin/api/server/logs", get(routes::server::api_server_logs))
        // Layers
        .layer(DefaultBodyLimit::max(100 * 1024 * 1024)) // 100 MB for demo zip uploads
        .layer(middleware::from_fn_with_state(state.clone(), visitor_tracking_middleware))
        .layer(CompressionLayer::new())
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http())
        .with_state(state);

    let addr: SocketAddr = format!("{}:{}", config.host, config.port).parse()?;
    info!("🚀 ebrahimi.sbs (Rust/Axum) listening on http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}
