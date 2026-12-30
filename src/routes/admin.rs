use axum::{
    extract::{Multipart, Path, Query, State},
    http::{header, HeaderMap, StatusCode},
    response::{Html, IntoResponse, Redirect, Response},
    Form, Json,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use serde::Deserialize;
use serde_json::{json, Value};
use std::io::Cursor;
use uuid::Uuid;

use crate::ai::{ask_ai, get_ai_settings};
use crate::auth::{get_session, is_authenticated, pop_flashes, set_flash_cookie, verify_password};
use crate::models::{
    find_resume_template, Admin, DemoSite, PageVisit, Profile, Project, ResumeItem, Skill,
    RESUME_TEMPLATES,
};
use crate::pdf::render_typst_pdf;
use crate::rag::rebuild_knowledge_index;
use crate::AppState;

// --- Dashboard ---
pub async fn admin_dashboard(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let session = get_session(&jar, &state.config.session_secret);
    let uname = session.map(|s| s.username).unwrap_or_else(|| "Admin".to_string());
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);

    let total_visits: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM page_visits WHERE is_bot = 0")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let unique_visitors: i64 = sqlx::query_scalar("SELECT COUNT(DISTINCT visitor_hash) FROM page_visits WHERE is_bot = 0")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let today_views: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM page_visits WHERE is_bot = 0 AND date(timestamp) = date('now')")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let bot_visits: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM page_visits WHERE is_bot = 1")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let projects_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM project")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let demos_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM demo_site WHERE is_active = 1")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let skills_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM skill")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let resume_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM resume_item")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let blog_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM blog_post")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let tutorials_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tutorial_topics")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);

    let (ai_used, ai_max) = match get_ai_settings(&state.pool, &state.config).await {
        Ok(ai) => (
            ai.used_chat_requests.unwrap_or(0) + ai.used_resume_requests.unwrap_or(0),
            ai.max_chat_requests.unwrap_or(50) + ai.max_resume_requests.unwrap_or(10),
        ),
        Err(_) => (0, 60),
    };

    let recent_visits = sqlx::query_as::<_, PageVisit>(
        "SELECT * FROM page_visits WHERE is_bot = 0 ORDER BY id DESC LIMIT 6",
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    // Last 7 days daily traffic bars for Dashboard4 chart
    let mut daily_bars: Vec<Value> = Vec::with_capacity(7);
    let mut max_day_count: i64 = 1;
    for offset in (0..7).rev() {
        let day_label: String = sqlx::query_scalar(&format!(
            "SELECT strftime('%b %d', date('now', '-{offset} days'))"
        ))
        .fetch_one(&state.pool)
        .await
        .unwrap_or_else(|_| format!("D-{offset}"));
        let cnt: i64 = sqlx::query_scalar(&format!(
            "SELECT COUNT(*) FROM page_visits WHERE is_bot = 0 AND date(timestamp) = date('now', '-{offset} days')"
        ))
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
        if cnt > max_day_count {
            max_day_count = cnt;
        }
        daily_bars.push(json!({ "label": day_label, "count": cnt, "is_today": offset == 0 }));
    }
    for bar in &mut daily_bars {
        let c = bar["count"].as_i64().unwrap_or(0);
        let pct = ((c as f64 / max_day_count as f64) * 100.0).round().max(8.0) as i64;
        bar["pct"] = json!(pct);
    }

    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let html = state
        .render_template(
            "admin_dashboard.html",
            context! {
                messages => messages,
                username => uname,
                profile => profile,
                total_visits => total_visits,
                unique_visitors => unique_visitors,
                today_views => today_views,
                bot_visits => bot_visits,
                projects_count => projects_count,
                demos_count => demos_count,
                skills_count => skills_count,
                resume_count => resume_count,
                blog_count => blog_count,
                tutorials_count => tutorials_count,
                ai_used => ai_used,
                ai_max => ai_max,
                recent_visits => recent_visits,
                daily_bars => daily_bars,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

// --- Analytics ---
#[derive(Deserialize)]
pub struct AnalyticsQuery {
    #[serde(default = "default_days")]
    pub days: i64,
    #[serde(default)]
    pub show_bots: Option<String>,
}
fn default_days() -> i64 { 30 }

pub async fn admin_analytics(
    State(state): State<AppState>,
    jar: CookieJar,
    Query(q): Query<AnalyticsQuery>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let show_bots = q.show_bots.as_deref() == Some("1") || q.show_bots.as_deref() == Some("true");
    let bot_clause = if show_bots { "" } else { "WHERE is_bot = 0" };

    let total_visits: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) FROM page_visits {bot_clause}"))
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let unique_visitors: i64 = sqlx::query_scalar(&format!(
        "SELECT COUNT(DISTINCT visitor_hash) FROM page_visits {bot_clause}"
    ))
    .fetch_one(&state.pool)
    .await
    .unwrap_or(0);
    let bot_visits: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM page_visits WHERE is_bot = 1")
        .fetch_one(&state.pool)
        .await
        .unwrap_or(0);
    let today_views: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM page_visits WHERE is_bot = 0 AND date(timestamp) = date('now')",
    )
    .fetch_one(&state.pool)
    .await
    .unwrap_or(0);

    let recent_visits = sqlx::query_as::<_, PageVisit>(&format!(
        "SELECT * FROM page_visits {bot_clause} ORDER BY id DESC LIMIT 100"
    ))
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let html = state
        .render_template(
            "admin_analytics.html",
            context! {
                total_visits => total_visits,
                unique_visitors => unique_visitors,
                today_views => today_views,
                bot_visits => bot_visits,
                recent_visits => recent_visits,
                days => q.days,
                show_bots => show_bots,
                messages => messages,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn reclassify_analytics(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let visits = sqlx::query_as::<_, PageVisit>("SELECT * FROM page_visits")
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();
    let mut updated = 0i64;
    for v in visits {
        let (dev, br, os, is_bot) = crate::analytics::parse_user_agent(
            v.user_agent.as_deref().unwrap_or(""),
            v.path.as_deref().unwrap_or(""),
        );
        if v.is_bot != Some(is_bot) || v.device_type.as_deref() != Some(dev.as_str()) {
            let _ = sqlx::query(
                "UPDATE page_visits SET device_type = ?, browser = ?, os = ?, is_bot = ? WHERE id = ?",
            )
            .bind(dev)
            .bind(br)
            .bind(os)
            .bind(is_bot)
            .bind(v.id)
            .execute(&state.pool)
            .await;
            updated += 1;
        }
    }
    Json(json!({ "status": "ok", "updated": updated })).into_response()
}

pub async fn export_analytics(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let visits = sqlx::query_as::<_, PageVisit>("SELECT * FROM page_visits ORDER BY id DESC")
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();

    let mut wtr = csv::Writer::from_writer(vec![]);
    let _ = wtr.write_record([
        "ID", "Timestamp", "IP", "Country", "City", "Path", "Referrer", "Device", "Browser", "OS", "IsBot",
    ]);
    for v in visits {
        let _ = wtr.write_record([
            v.id.to_string(),
            v.timestamp.unwrap_or_default(),
            v.ip_address.unwrap_or_default(),
            v.country.unwrap_or_default(),
            v.city.unwrap_or_default(),
            v.path.unwrap_or_default(),
            v.referrer_domain.unwrap_or_default(),
            v.device_type.unwrap_or_default(),
            v.browser.unwrap_or_default(),
            v.os.unwrap_or_default(),
            v.is_bot.unwrap_or(false).to_string(),
        ]);
    }
    let bytes = wtr.into_inner().unwrap_or_default();
    let mut headers = HeaderMap::new();
    headers.insert(header::CONTENT_TYPE, "text/csv; charset=utf-8".parse().unwrap());
    headers.insert(
        header::CONTENT_DISPOSITION,
        "attachment; filename=\"analytics_export.csv\"".parse().unwrap(),
    );
    (headers, bytes).into_response()
}

pub async fn clear_analytics(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM page_visits").execute(&state.pool).await;
    (
        jar.add(set_flash_cookie("info", "Analytics data cleared.", &state.config.session_secret)),
        Redirect::to("/admin/analytics"),
    )
        .into_response()
}

// --- Profile ---
pub async fn edit_profile_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten()
        .unwrap_or_default();
    let html = state
        .render_template("admin_profile.html", context! { profile => profile, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn edit_profile_post(
    State(state): State<AppState>,
    jar: CookieJar,
    mut multipart: Multipart,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }

    let mut fields = std::collections::HashMap::<String, String>::new();
    let mut profile_pic: Option<String> = None;
    let mut favicon: Option<String> = None;

    while let Ok(Some(field)) = multipart.next_field().await {
        let name = field.name().unwrap_or("").to_string();
        if name == "profile_pic" || name == "favicon" {
            let fname = field.file_name().unwrap_or("").to_string();
            if !fname.is_empty() {
                if let Ok(bytes) = field.bytes().await {
                    if !bytes.is_empty() {
                        let ext = std::path::Path::new(&fname)
                            .extension()
                            .and_then(|e| e.to_str())
                            .unwrap_or("png");
                        let stored = format!("{}_{}.{}", name, Uuid::new_v4().simple(), ext);
                        let _ = tokio::fs::create_dir_all(&state.config.upload_dir).await;
                        let target = state.config.upload_dir.join(&stored);
                        if tokio::fs::write(&target, &bytes).await.is_ok() {
                            if name == "profile_pic" {
                                profile_pic = Some(stored);
                            } else {
                                favicon = Some(stored);
                            }
                        }
                    }
                }
            }
        } else if let Ok(val) = field.text().await {
            fields.insert(name, val);
        }
    }

    let existing = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let get = |k: &str| fields.get(k).cloned().unwrap_or_default();
    let has = |k: &str| fields.contains_key(k);

    if let Some(p) = existing {
        let pic = profile_pic.or(p.profile_pic);
        let fav = favicon.or(p.favicon);
        let _ = sqlx::query(
            r#"UPDATE profile SET
               full_name=?, contact_info=?, mobile=?, email=?, github=?, linkedin=?, twitter=?,
               telegram=?, youtube=?, address=?, about_me=?, interests=?, personality=?, hobbies=?,
               show_mobile=?, show_email=?, show_github=?, show_linkedin=?, show_twitter=?,
               show_telegram=?, show_whatsapp=?, show_youtube=?, profile_pic=?, favicon=?
               WHERE id=?"#,
        )
        .bind(get("full_name"))
        .bind(get("contact_info"))
        .bind(get("mobile"))
        .bind(get("email"))
        .bind(get("github"))
        .bind(get("linkedin"))
        .bind(get("twitter"))
        .bind(get("telegram"))
        .bind(get("youtube"))
        .bind(get("address"))
        .bind(get("about_me"))
        .bind(get("interests"))
        .bind(get("personality"))
        .bind(get("hobbies"))
        .bind(has("show_mobile"))
        .bind(has("show_email"))
        .bind(has("show_github"))
        .bind(has("show_linkedin"))
        .bind(has("show_twitter"))
        .bind(has("show_telegram"))
        .bind(has("show_whatsapp"))
        .bind(has("show_youtube"))
        .bind(pic)
        .bind(fav)
        .bind(p.id)
        .execute(&state.pool)
        .await;
    } else {
        let _ = sqlx::query(
            r#"INSERT INTO profile
               (full_name, contact_info, mobile, email, github, linkedin, twitter, telegram, youtube, address, about_me, interests, personality, hobbies, profile_pic, favicon)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"#,
        )
        .bind(get("full_name"))
        .bind(get("contact_info"))
        .bind(get("mobile"))
        .bind(get("email"))
        .bind(get("github"))
        .bind(get("linkedin"))
        .bind(get("twitter"))
        .bind(get("telegram"))
        .bind(get("youtube"))
        .bind(get("address"))
        .bind(get("about_me"))
        .bind(get("interests"))
        .bind(get("personality"))
        .bind(get("hobbies"))
        .bind(profile_pic)
        .bind(favicon)
        .execute(&state.pool)
        .await;
    }

    let _ = rebuild_knowledge_index(&state.pool).await;
    (
        jar.add(set_flash_cookie("success", "Profile updated successfully!", &state.config.session_secret)),
        Redirect::to("/admin/profile"),
    )
        .into_response()
}

// --- Admin Account ---
pub async fn admin_account_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let session = get_session(&jar, &state.config.session_secret);
    let uname = session.map(|s| s.username).unwrap_or_else(|| "admin".to_string());
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let html = state
        .render_template(
            "admin_account.html",
            context! {
                username => uname,
                current_user => json!({ "username": uname }),
                messages => messages,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

#[derive(Deserialize)]
pub struct AccountForm {
    pub current_password: String,
    #[serde(default)]
    pub new_username: String,
    #[serde(default)]
    pub new_password: String,
}

pub async fn admin_account_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<AccountForm>,
) -> Response {
    let Some(sess) = get_session(&jar, &state.config.session_secret) else {
        return Redirect::to("/login").into_response();
    };
    let admin = sqlx::query_as::<_, Admin>("SELECT * FROM admin WHERE id = ?")
        .bind(sess.admin_id)
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let Some(admin) = admin else {
        return Redirect::to("/login").into_response();
    };
    if !verify_password(&admin.password, &form.current_password) {
        return (
            jar.add(set_flash_cookie("danger", "Current password is incorrect.", &state.config.session_secret)),
            Redirect::to("/admin/account"),
        )
            .into_response();
    }

    let new_user = if form.new_username.trim().is_empty() {
        admin.username.clone()
    } else {
        form.new_username.trim().to_string()
    };
    let new_pass = if form.new_password.trim().is_empty() {
        admin.password.clone()
    } else {
        bcrypt::hash(form.new_password.trim(), bcrypt::DEFAULT_COST).unwrap_or(admin.password)
    };

    let _ = sqlx::query("UPDATE admin SET username = ?, password = ? WHERE id = ?")
        .bind(new_user)
        .bind(new_pass)
        .bind(admin.id)
        .execute(&state.pool)
        .await;

    (
        jar.add(set_flash_cookie("success", "Account credentials updated.", &state.config.session_secret)),
        Redirect::to("/admin/account"),
    )
        .into_response()
}

// --- Projects ---
pub async fn admin_projects_list(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let projects = sqlx::query_as::<_, Project>(r#"SELECT * FROM project ORDER BY "order" ASC, id DESC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();
    let html = state
        .render_template("admin_project_list.html", context! { projects => projects, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn new_project_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let html = state
        .render_template("admin_edit_project.html", context! { project => () })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

#[derive(Deserialize)]
pub struct ProjectForm {
    pub title: String,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub short_description: String,
    #[serde(default)]
    pub full_content: String,
    #[serde(default)]
    pub github_link: String,
    #[serde(default)]
    pub video_link: String,
    #[serde(default)]
    pub live_link: String,
    #[serde(default)]
    pub tags: String,
}

pub async fn new_project_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<ProjectForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query(
        r#"INSERT INTO project (title, status, short_description, full_content, github_link, video_link, live_link, tags, "order")
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)"#,
    )
    .bind(form.title.trim())
    .bind(if form.status.is_empty() { "completed" } else { form.status.trim() })
    .bind(&form.short_description)
    .bind(&form.full_content)
    .bind(&form.github_link)
    .bind(&form.video_link)
    .bind(&form.live_link)
    .bind(&form.tags)
    .execute(&state.pool)
    .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    (
        jar.add(set_flash_cookie("success", "Project created.", &state.config.session_secret)),
        Redirect::to("/admin/projects"),
    )
        .into_response()
}

pub async fn edit_project_get(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let project = sqlx::query_as::<_, Project>("SELECT * FROM project WHERE id = ?")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
    let Some(project) = project else {
        return Redirect::to("/admin/projects").into_response();
    };
    let html = state
        .render_template("admin_edit_project.html", context! { project => project })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn edit_project_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
    Form(form): Form<ProjectForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query(
        "UPDATE project SET title=?, status=?, short_description=?, full_content=?, github_link=?, video_link=?, live_link=?, tags=? WHERE id=?",
    )
    .bind(form.title.trim())
    .bind(form.status.trim())
    .bind(&form.short_description)
    .bind(&form.full_content)
    .bind(&form.github_link)
    .bind(&form.video_link)
    .bind(&form.live_link)
    .bind(&form.tags)
    .bind(id)
    .execute(&state.pool)
    .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    (
        jar.add(set_flash_cookie("success", "Project updated.", &state.config.session_secret)),
        Redirect::to("/admin/projects"),
    )
        .into_response()
}

pub async fn delete_project(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM project WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    Redirect::to("/admin/projects").into_response()
}

// --- Resume Items ---
pub async fn admin_resume_list(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let items = sqlx::query_as::<_, ResumeItem>(r#"SELECT * FROM resume_item ORDER BY category ASC, "order" ASC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();
    let html = state
        .render_template("admin_resume_list.html", context! { items => items, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

#[derive(Deserialize)]
pub struct ResumeItemForm {
    pub category: String,
    pub title: String,
    #[serde(default)]
    pub organization: String,
    #[serde(default)]
    pub duration: String,
    #[serde(default)]
    pub description: String,
}

pub async fn new_resume_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let html = state
        .render_template("admin_edit_resume.html", context! { item => () })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn new_resume_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<ResumeItemForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query(
        r#"INSERT INTO resume_item (category, title, organization, duration, description, "order") VALUES (?, ?, ?, ?, ?, 0)"#,
    )
    .bind(form.category.trim())
    .bind(form.title.trim())
    .bind(form.organization.trim())
    .bind(form.duration.trim())
    .bind(&form.description)
    .execute(&state.pool)
    .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    Redirect::to("/admin/resume").into_response()
}

pub async fn edit_resume_get(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let item = sqlx::query_as::<_, ResumeItem>("SELECT * FROM resume_item WHERE id = ?")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
    let Some(item) = item else {
        return Redirect::to("/admin/resume").into_response();
    };
    let html = state
        .render_template("admin_edit_resume.html", context! { item => item })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn edit_resume_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
    Form(form): Form<ResumeItemForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query(
        "UPDATE resume_item SET category=?, title=?, organization=?, duration=?, description=? WHERE id=?",
    )
    .bind(form.category.trim())
    .bind(form.title.trim())
    .bind(form.organization.trim())
    .bind(form.duration.trim())
    .bind(&form.description)
    .bind(id)
    .execute(&state.pool)
    .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    Redirect::to("/admin/resume").into_response()
}

pub async fn delete_resume_item(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM resume_item WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    Redirect::to("/admin/resume").into_response()
}

// --- Skills ---
pub async fn admin_skills_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let skills = sqlx::query_as::<_, Skill>(r#"SELECT * FROM skill ORDER BY "order" ASC, id DESC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();
    let html = state
        .render_template("admin_skills.html", context! { skills => skills, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

#[derive(Deserialize)]
pub struct SkillForm {
    pub name: String,
    #[serde(default = "default_level")]
    pub level: i64,
}
fn default_level() -> i64 { 80 }

pub async fn admin_skills_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<SkillForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query(r#"INSERT INTO skill (name, level, "order") VALUES (?, ?, 0)"#)
        .bind(form.name.trim())
        .bind(form.level.clamp(0, 100))
        .execute(&state.pool)
        .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    Redirect::to("/admin/skills").into_response()
}

pub async fn delete_skill(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM skill WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    let _ = rebuild_knowledge_index(&state.pool).await;
    Redirect::to("/admin/skills").into_response()
}

// --- Generic Reorder ---
#[derive(Deserialize)]
pub struct ReorderReq {
    pub table: String,
    pub ids: Vec<i64>,
}

pub async fn reorder_items(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<ReorderReq>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let table = match req.table.as_str() {
        "project" | "Project" => "project",
        "resume_item" | "ResumeItem" => "resume_item",
        "skill" | "Skill" => "skill",
        "demo_site" | "DemoSite" => "demo_site",
        _ => return (StatusCode::BAD_REQUEST, Json(json!({ "error": "Invalid table" }))).into_response(),
    };
    for (idx, id) in req.ids.iter().enumerate() {
        let _ = sqlx::query(&format!(r#"UPDATE {table} SET "order" = ? WHERE id = ?"#))
            .bind(idx as i64)
            .bind(id)
            .execute(&state.pool)
            .await;
    }
    Json(json!({ "status": "ok" })).into_response()
}

// --- Resume Templates ---
pub async fn admin_resume_templates_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
    let active = profile
        .and_then(|p| p.resume_template)
        .unwrap_or_else(|| "modern".to_string());
    let html = state
        .render_template(
            "admin_resume_templates.html",
            context! {
                templates => RESUME_TEMPLATES,
                active_template => active,
                messages => messages,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

#[derive(Deserialize)]
pub struct TemplateSelectForm {
    pub template_key: String,
}

pub async fn admin_resume_templates_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<TemplateSelectForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let tpl = find_resume_template(&form.template_key);
    let _ = sqlx::query("UPDATE profile SET resume_template = ?")
        .bind(tpl.key)
        .execute(&state.pool)
        .await;
    (
        jar.add(set_flash_cookie(
            "success",
            &format!("Active resume template set to {}", tpl.name),
            &state.config.session_secret,
        )),
        Redirect::to("/admin/resume-templates"),
    )
        .into_response()
}

pub async fn admin_resume_template_preview(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(template_key): Path<String>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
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

    let tpl = find_resume_template(&template_key);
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
                format!("inline; filename=\"preview_{}.pdf\"", tpl.key).parse().unwrap(),
            );
            (headers, pdf_bytes).into_response()
        }
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, format!("PDF Error: {e}")).into_response(),
    }
}

// --- AI Settings ---
pub async fn admin_ai_settings_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let settings = get_ai_settings(&state.pool, &state.config).await.ok();
    let html = state
        .render_template("admin_ai_settings.html", context! { settings => settings, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn admin_ai_settings_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(fields): Form<std::collections::HashMap<String, String>>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let settings = get_ai_settings(&state.pool, &state.config).await.unwrap();
    let get = |k: &str| fields.get(k).cloned().unwrap_or_default();
    let has = |k: &str| fields.contains_key(k);

    let _ = sqlx::query(
        r#"UPDATE ai_settings SET
           provider_name=?, api_url=?, api_key=?, model_name=?, enable_reasoning=?, max_chat_requests=?,
           resume_provider_name=?, resume_api_url=?, resume_api_key=?, resume_model_name=?, resume_enable_reasoning=?, max_resume_requests=?
           WHERE id=?"#,
    )
    .bind(get("provider_name"))
    .bind(get("api_url"))
    .bind(get("api_key"))
    .bind(get("model_name"))
    .bind(has("enable_reasoning"))
    .bind(get("max_chat_requests").parse::<i64>().unwrap_or(50))
    .bind(get("resume_provider_name"))
    .bind(get("resume_api_url"))
    .bind(get("resume_api_key"))
    .bind(get("resume_model_name"))
    .bind(has("resume_enable_reasoning"))
    .bind(get("max_resume_requests").parse::<i64>().unwrap_or(10))
    .bind(settings.id)
    .execute(&state.pool)
    .await;

    (
        jar.add(set_flash_cookie("success", "AI settings saved.", &state.config.session_secret)),
        Redirect::to("/admin/ai-settings"),
    )
        .into_response()
}

pub async fn reset_ai_usage(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("UPDATE ai_settings SET used_chat_requests = 0, used_resume_requests = 0")
        .execute(&state.pool)
        .await;
    (
        jar.add(set_flash_cookie("success", "AI usage counters reset.", &state.config.session_secret)),
        Redirect::to("/admin/ai-settings"),
    )
        .into_response()
}

pub async fn test_ai_connection(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<Value>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let ctx = req.get("context_type").and_then(|v| v.as_str()).unwrap_or("chat");
    match ask_ai(
        &state.pool,
        &state.config,
        &state.http,
        "Reply with exact word: OK",
        "Health check",
        false,
        ctx,
    )
    .await
    {
        Ok(reply) => Json(json!({ "success": true, "reply": reply })).into_response(),
        Err(e) => Json(json!({ "success": false, "error": e.to_string() })).into_response(),
    }
}

// --- Demos ---
pub async fn admin_demos_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let demos = sqlx::query_as::<_, DemoSite>(r#"SELECT * FROM demo_site ORDER BY "order" ASC, id DESC"#)
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();
    let html = state
        .render_template("admin_demos.html", context! { demos => demos, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn admin_demos_post(
    State(state): State<AppState>,
    jar: CookieJar,
    mut multipart: Multipart,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }

    let mut title = String::new();
    let mut slug_val = String::new();
    let mut description = String::new();
    let mut zip_bytes: Option<Vec<u8>> = None;

    while let Ok(Some(field)) = multipart.next_field().await {
        match field.name().unwrap_or("") {
            "title" => title = field.text().await.unwrap_or_default(),
            "slug" => slug_val = field.text().await.unwrap_or_default(),
            "description" => description = field.text().await.unwrap_or_default(),
            "demo_zip" | "zip_file" => {
                if let Ok(b) = field.bytes().await {
                    if !b.is_empty() {
                        zip_bytes = Some(b.to_vec());
                    }
                }
            }
            _ => {}
        }
    }

    let clean_slug = if slug_val.trim().is_empty() {
        slug::slugify(&title)
    } else {
        slug::slugify(&slug_val)
    };

    if let Some(bytes) = zip_bytes {
        let target_dir = state.config.demo_dir.join(&clean_slug);
        let _ = tokio::fs::create_dir_all(&target_dir).await;
        let td = target_dir.clone();
        let _ = tokio::task::spawn_blocking(move || {
            let cursor = Cursor::new(bytes);
            if let Ok(mut archive) = zip::ZipArchive::new(cursor) {
                for i in 0..archive.len() {
                    if let Ok(mut file) = archive.by_index(i) {
                        if let Some(enclosed) = file.enclosed_name() {
                            let outpath = td.join(enclosed);
                            if file.is_dir() {
                                let _ = std::fs::create_dir_all(&outpath);
                            } else {
                                if let Some(parent) = outpath.parent() {
                                    let _ = std::fs::create_dir_all(parent);
                                }
                                if let Ok(mut out) = std::fs::File::create(&outpath) {
                                    let _ = std::io::copy(&mut file, &mut out);
                                }
                            }
                        }
                    }
                }
            }
        })
        .await;
    }

    let _ = sqlx::query(
        r#"INSERT INTO demo_site (title, slug, description, is_active, "order") VALUES (?, ?, ?, 1, 0)"#,
    )
    .bind(title.trim())
    .bind(&clean_slug)
    .bind(description.trim())
    .execute(&state.pool)
    .await;

    (
        jar.add(set_flash_cookie("success", "Demo uploaded successfully.", &state.config.session_secret)),
        Redirect::to("/admin/demos"),
    )
        .into_response()
}

pub async fn toggle_demo_active(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let _ = sqlx::query("UPDATE demo_site SET is_active = NOT COALESCE(is_active, 0) WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    Json(json!({ "status": "ok" })).into_response()
}

pub async fn delete_demo(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    if let Ok(Some(demo)) = sqlx::query_as::<_, DemoSite>("SELECT * FROM demo_site WHERE id = ?")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
    {
        if let Some(slug) = demo.slug {
            let dir = state.config.demo_dir.join(slug);
            let _ = tokio::fs::remove_dir_all(dir).await;
        }
    }
    let _ = sqlx::query("DELETE FROM demo_site WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    Redirect::to("/admin/demos").into_response()
}
