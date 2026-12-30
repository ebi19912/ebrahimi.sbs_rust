use axum::{
    extract::{Path, State},
    http::{header, HeaderMap, StatusCode},
    response::{Html, IntoResponse, Response},
    Json,
};
use serde_json::{json, Value};
use std::path::PathBuf;

use crate::models::{
    find_resume_template, BlogPost, DemoSite, Profile, Project, ResumeItem, Skill, TutorialLesson,
    TutorialTopic,
};
use crate::pdf::render_typst_pdf;
use crate::AppState;

pub async fn index(State(state): State<AppState>) -> Response {
    let path = state.config.frontend_dist_dir.join("index.html");
    match tokio::fs::read_to_string(&path).await {
        Ok(html) => Html(html).into_response(),
        Err(_) => (
            StatusCode::OK,
            Html("<h1>ebrahimi.sbs (Rust)</h1><p>Frontend build not found in frontend/dist/index.html. Run <code>npm run build</code> inside <code>frontend/</code>.</p>".to_string()),
        )
            .into_response(),
    }
}

pub async fn serve_root_static(State(state): State<AppState>, req: axum::extract::Request) -> Response {
    let filename = req.uri().path().trim_start_matches('/');
    if filename.contains("..") {
        return StatusCode::BAD_REQUEST.into_response();
    }

    if filename.starts_with("favicon") {
        if let Ok(Some(profile)) = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
            .fetch_optional(&state.pool)
            .await
        {
            if let Some(fav) = profile.favicon.filter(|s| !s.is_empty()) {
                let p = state.config.upload_dir.join(&fav);
                if p.exists() {
                    return serve_file_bytes(&p).await;
                }
            }
        }
    }

    let dist_candidate = state.config.frontend_dist_dir.join(filename);
    if dist_candidate.exists() {
        return serve_file_bytes(&dist_candidate).await;
    }

    let static_candidate = PathBuf::from("static").join(filename);
    if static_candidate.exists() {
        return serve_file_bytes(&static_candidate).await;
    }

    StatusCode::NOT_FOUND.into_response()
}

pub async fn serve_demo_root(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Response {
    serve_demo_inner(state, slug, "index.html".to_string()).await
}

pub async fn serve_demo_file(
    State(state): State<AppState>,
    Path((slug, filename)): Path<(String, String)>,
) -> Response {
    serve_demo_inner(state, slug, filename).await
}

async fn serve_demo_inner(state: AppState, slug: String, filename: String) -> Response {
    if slug.contains("..") || filename.contains("..") {
        return StatusCode::BAD_REQUEST.into_response();
    }

    let base = state.config.demo_dir.join(&slug);
    let candidate = base.join(&filename);
    if candidate.is_file() {
        return serve_file_bytes(&candidate).await;
    }

    // Fallback to index.html / Home.html for SPA or multi-page demos
    for fallback in ["index.html", "Home.html", "home.html"] {
        let p = base.join(fallback);
        if p.is_file() {
            return serve_file_bytes(&p).await;
        }
    }

    StatusCode::NOT_FOUND.into_response()
}

async fn serve_file_bytes(path: &std::path::Path) -> Response {
    match tokio::fs::read(path).await {
        Ok(bytes) => {
            let mime = mime_guess::from_path(path).first_or_octet_stream();
            ([(header::CONTENT_TYPE, mime.as_ref().to_string())], bytes).into_response()
        }
        Err(_) => StatusCode::NOT_FOUND.into_response(),
    }
}

pub async fn api_locale(headers: HeaderMap) -> Json<Value> {
    let country = headers
        .get("cf-ipcountry")
        .and_then(|v| v.to_str().ok())
        .map(|s| s.trim().to_uppercase())
        .unwrap_or_else(|| "XX".to_string());
    let accept_fa = headers
        .get(header::ACCEPT_LANGUAGE)
        .and_then(|v| v.to_str().ok())
        .map(|s| s.to_lowercase().starts_with("fa"))
        .unwrap_or(false);
    let suggested_lang = if country == "IR" || (country == "XX" && accept_fa) {
        "fa"
    } else {
        "en"
    };
    Json(json!({
        "country_code": country,
        "suggested_lang": suggested_lang,
    }))
}

pub async fn api_portfolio(State(state): State<AppState>, headers: HeaderMap) -> Json<Value> {
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let ongoing = sqlx::query_as::<_, Project>(
        r#"SELECT * FROM project WHERE status = 'ongoing' ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let completed = sqlx::query_as::<_, Project>(
        r#"SELECT * FROM project WHERE status = 'completed' ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let exp = sqlx::query_as::<_, ResumeItem>(
        r#"SELECT * FROM resume_item WHERE category = 'work' ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let edu = sqlx::query_as::<_, ResumeItem>(
        r#"SELECT * FROM resume_item WHERE category = 'education' ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let honors = sqlx::query_as::<_, ResumeItem>(
        r#"SELECT * FROM resume_item WHERE category = 'honor' ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let papers = sqlx::query_as::<_, ResumeItem>(
        r#"SELECT * FROM resume_item WHERE category = 'paper' ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let skills = sqlx::query_as::<_, Skill>("SELECT * FROM skill ORDER BY level DESC")
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();

    let demos = sqlx::query_as::<_, DemoSite>(
        r#"SELECT * FROM demo_site WHERE is_active = 1 ORDER BY "order" ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let visitor_country = headers
        .get("cf-ipcountry")
        .and_then(|v| v.to_str().ok())
        .map(|s| s.trim().to_uppercase())
        .unwrap_or_else(|| "XX".to_string());
    let accept_fa = headers
        .get(header::ACCEPT_LANGUAGE)
        .and_then(|v| v.to_str().ok())
        .map(|s| s.to_lowercase().starts_with("fa"))
        .unwrap_or(false);
    let suggested_lang = if visitor_country == "IR" || (visitor_country == "XX" && accept_fa) {
        "fa"
    } else {
        "en"
    };

    Json(json!({
        "profile": profile.unwrap_or_default(),
        "ongoing": ongoing,
        "completed": completed,
        "exp": exp,
        "edu": edu,
        "honors": honors,
        "papers": papers,
        "skills": skills,
        "demos": demos,
        "visitor_country": visitor_country,
        "suggested_lang": suggested_lang,
    }))
}

pub async fn download_resume(State(state): State<AppState>) -> Response {
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten()
        .unwrap_or_default();

    let projects = sqlx::query_as::<_, Project>(r#"SELECT * FROM project ORDER BY "order" ASC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();

    let items = sqlx::query_as::<_, ResumeItem>(r#"SELECT * FROM resume_item ORDER BY "order" ASC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();

    let skills = sqlx::query_as::<_, Skill>(r#"SELECT * FROM skill ORDER BY "order" ASC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();

    let tpl_key = profile
        .resume_template
        .clone()
        .unwrap_or_else(|| "modern".to_string());
    let tpl = find_resume_template(&tpl_key);

    let data = json!({
        "profile": profile,
        "projects": projects,
        "work": items.iter().filter(|i| i.category.as_deref() == Some("work")).collect::<Vec<_>>(),
        "education": items.iter().filter(|i| i.category.as_deref() == Some("education")).collect::<Vec<_>>(),
        "honors": items.iter().filter(|i| i.category.as_deref() == Some("honor")).collect::<Vec<_>>(),
        "papers": items.iter().filter(|i| i.category.as_deref() == Some("paper")).collect::<Vec<_>>(),
        "skills": skills,
    });

    match render_typst_pdf(&state.config.typst_bin, &state.config.typst_dir, tpl.typst_file, &data).await {
        Ok(pdf_bytes) => {
            let mut headers = HeaderMap::new();
            headers.insert(header::CONTENT_TYPE, "application/pdf".parse().unwrap());
            headers.insert(
                header::CONTENT_DISPOSITION,
                "attachment; filename=\"Resume.pdf\"".parse().unwrap(),
            );
            (headers, pdf_bytes).into_response()
        }
        Err(err) => {
            // Graceful fallback to existing Resume.pdf if Typst binary is not installed locally
            if let Ok(fallback) = tokio::fs::read("Resume.pdf").await {
                let mut headers = HeaderMap::new();
                headers.insert(header::CONTENT_TYPE, "application/pdf".parse().unwrap());
                headers.insert(
                    header::CONTENT_DISPOSITION,
                    "attachment; filename=\"Resume.pdf\"".parse().unwrap(),
                );
                return (headers, fallback).into_response();
            }
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("PDF generation error: {err}"),
            )
                .into_response()
        }
    }
}

pub async fn sitemap(State(state): State<AppState>) -> Response {
    let base = &state.config.base_url;
    let today = chrono::Utc::now().format("%Y-%m-%d").to_string();

    let mut urls: Vec<(String, String)> = vec![
        (format!("{base}/"), today.clone()),
        (format!("{base}/blog"), today.clone()),
        (format!("{base}/tutorials"), today.clone()),
    ];

    if let Ok(posts) = sqlx::query_as::<_, BlogPost>(
        "SELECT * FROM blog_post WHERE is_published = 1 ORDER BY created_at DESC",
    )
    .fetch_all(&state.pool)
    .await
    {
        for p in posts {
            let d = p
                .created_at
                .unwrap_or_else(|| today.clone())
                .chars()
                .take(10)
                .collect();
            urls.push((format!("{base}/blog/{}", p.slug), d));
        }
    }

    if let Ok(demos) = sqlx::query_as::<_, DemoSite>("SELECT * FROM demo_site WHERE is_active = 1")
        .fetch_all(&state.pool)
        .await
    {
        for d in demos {
            if let Some(slug) = d.slug {
                urls.push((format!("{base}/demo/{slug}"), today.clone()));
            }
        }
    }

    if let Ok(topics) =
        sqlx::query_as::<_, TutorialTopic>("SELECT * FROM tutorial_topics WHERE is_published = 1")
            .fetch_all(&state.pool)
            .await
    {
        for t in topics {
            urls.push((format!("{base}/tutorials/{}", t.slug), today.clone()));
            if let Ok(lessons) = sqlx::query_as::<_, TutorialLesson>(
                "SELECT * FROM tutorial_lessons WHERE topic_id = ? AND is_published = 1",
            )
            .bind(t.id)
            .fetch_all(&state.pool)
            .await
            {
                for l in lessons {
                    let d = l
                        .created_at
                        .unwrap_or_else(|| today.clone())
                        .chars()
                        .take(10)
                        .collect();
                    urls.push((format!("{base}/tutorials/{}/{}", t.slug, l.slug), d));
                }
            }
        }
    }

    let mut xml = String::from(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n",
    );
    for (loc, lastmod) in urls {
        xml.push_str(&format!(
            "  <url><loc>{loc}</loc><lastmod>{lastmod}</lastmod></url>\n"
        ));
    }
    xml.push_str("</urlset>\n");

    ([(header::CONTENT_TYPE, "application/xml")], xml).into_response()
}

pub async fn robots(State(state): State<AppState>) -> Response {
    let body = format!(
        "User-agent: *\nAllow: /\n\nSitemap: {}/sitemap.xml\n",
        state.config.base_url
    );
    ([(header::CONTENT_TYPE, "text/plain")], body).into_response()
}

pub async fn health() -> Json<Value> {
    Json(json!({ "status": "ok", "runtime": "rust-axum" }))
}
