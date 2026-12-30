use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::{Html, IntoResponse, Redirect, Response},
    Form, Json,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use serde::Deserialize;
use serde_json::json;

use crate::auth::{is_authenticated, set_flash_cookie};
use crate::models::{Profile, TutorialLesson, TutorialTopic};
use crate::AppState;

pub async fn tutorials_list(State(state): State<AppState>) -> Response {
    let topics = sqlx::query_as::<_, TutorialTopic>(
        r#"SELECT * FROM tutorial_topics WHERE is_published = 1 ORDER BY "order" ASC, id ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let html = state
        .render_template(
            "tutorials_list.html",
            context! { topics => topics, profile => profile },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn tutorial_topic_detail(
    State(state): State<AppState>,
    Path(topic_slug): Path<String>,
) -> Response {
    let topic = sqlx::query_as::<_, TutorialTopic>(
        "SELECT * FROM tutorial_topics WHERE slug = ? AND is_published = 1 LIMIT 1",
    )
    .bind(&topic_slug)
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let Some(topic) = topic else {
        return (StatusCode::NOT_FOUND, "Topic not found").into_response();
    };
    let lessons = sqlx::query_as::<_, TutorialLesson>(
        r#"SELECT * FROM tutorial_lessons WHERE topic_id = ? AND is_published = 1 ORDER BY "order" ASC, id ASC"#,
    )
    .bind(topic.id)
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let html = state
        .render_template(
            "tutorial_topic.html",
            context! { topic => topic, lessons => lessons, profile => profile },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn tutorial_lesson_view(
    State(state): State<AppState>,
    Path((topic_slug, lesson_slug)): Path<(String, String)>,
) -> Response {
    let topic = sqlx::query_as::<_, TutorialTopic>(
        "SELECT * FROM tutorial_topics WHERE slug = ? AND is_published = 1 LIMIT 1",
    )
    .bind(&topic_slug)
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let Some(topic) = topic else {
        return (StatusCode::NOT_FOUND, "Topic not found").into_response();
    };
    let lesson = sqlx::query_as::<_, TutorialLesson>(
        "SELECT * FROM tutorial_lessons WHERE topic_id = ? AND slug = ? AND is_published = 1 LIMIT 1",
    )
    .bind(topic.id)
    .bind(&lesson_slug)
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let Some(lesson) = lesson else {
        return (StatusCode::NOT_FOUND, "Lesson not found").into_response();
    };
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let html = state
        .render_template(
            "tutorial_lesson.html",
            context! { topic => topic, lesson => lesson, profile => profile },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn admin_tutorial_topics(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let topics = sqlx::query_as::<_, TutorialTopic>(
        r#"SELECT * FROM tutorial_topics ORDER BY "order" ASC, id ASC"#,
    )
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let mut rows = String::new();
    for t in &topics {
        rows.push_str(&format!(
            r#"<tr><td>{}</td><td>{}</td><td>{}</td><td>
<a href="/admin/tutorials/topic/{}/lessons" class="btn btn-sm btn-primary me-1">Lessons</a>
<a href="/admin/tutorials/topic/delete/{}" class="btn btn-sm btn-danger" onclick="return confirm('Delete topic?')">Delete</a>
</td></tr>"#,
            t.id, t.title, t.slug, t.id, t.id
        ));
    }

    let html = format!(
        r#"<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Manage Tutorials</title>
<link rel="stylesheet" href="/static/vendor/bootstrap/bootstrap.min.css">
<link rel="stylesheet" href="/static/vendor/bootstrap-icons/bootstrap-icons.min.css">
<link rel="stylesheet" href="/static/css/fonts.css">
<link rel="stylesheet" href="/static/css/admin-theme.css?v=2">
<script src="/static/js/theme-sync.js?v=2"></script><script src="/static/js/admin-shell.js?v=2" defer></script></head>
<body><div class="container py-4">
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><h3 class="fw-bold mb-0">Tutorial Topics</h3>
<div><a href="/admin" class="btn btn-outline-secondary btn-sm">&larr; Dashboard</a></div></div>
<form method="POST" action="/admin/tutorials/topic/new" class="card p-3 mb-4">
<div class="row g-2">
<div class="col-md-4"><input name="title" class="form-control" placeholder="Topic Title" required></div>
<div class="col-md-4"><input name="description" class="form-control" placeholder="Short description"></div>
<div class="col-md-2"><input name="icon" class="form-control" value="bi-journal-code"></div>
<div class="col-md-2"><button class="btn btn-primary w-100">Add Topic</button></div>
</div></form>
<div class="card overflow-hidden"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>ID</th><th>Title</th><th>Slug</th><th>Actions</th></tr></thead>
<tbody>{rows}</tbody></table></div></div></div>
<button type="button" class="adm-theme-fab" data-theme-toggle aria-label="Toggle color theme"><span data-icon-sun style="display:none;"><i class="bi bi-sun"></i></span><span data-icon-moon><i class="bi bi-moon"></i></span></button></body></html>"#
    );
    Html(html).into_response()
}

#[derive(Deserialize)]
pub struct TopicForm {
    pub title: String,
    #[serde(default)]
    pub slug: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub icon: String,
}

pub async fn new_tutorial_topic(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<TopicForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let s = if form.slug.trim().is_empty() {
        slug::slugify(&form.title)
    } else {
        slug::slugify(&form.slug)
    };
    let icon = if form.icon.trim().is_empty() {
        "bi-journal-code"
    } else {
        form.icon.trim()
    };
    let _ = sqlx::query(
        "INSERT INTO tutorial_topics (title, slug, description, icon, is_published) VALUES (?, ?, ?, ?, 1)",
    )
    .bind(form.title.trim())
    .bind(&s)
    .bind(form.description.trim())
    .bind(icon)
    .execute(&state.pool)
    .await;

    (
        jar.add(set_flash_cookie("success", "Tutorial topic added.", &state.config.session_secret)),
        Redirect::to("/admin/tutorials"),
    )
        .into_response()
}

pub async fn delete_tutorial_topic(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM tutorial_topics WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    Redirect::to("/admin/tutorials").into_response()
}

pub async fn admin_tutorial_lessons(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(topic_id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let lessons = sqlx::query_as::<_, TutorialLesson>(
        r#"SELECT * FROM tutorial_lessons WHERE topic_id = ? ORDER BY "order" ASC, id ASC"#,
    )
    .bind(topic_id)
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();

    let mut rows = String::new();
    for l in &lessons {
        rows.push_str(&format!(
            r#"<tr><td>{}</td><td>{}</td><td>{}</td><td>
<a href="/admin/tutorials/lesson/delete/{}" class="btn btn-sm btn-danger">Delete</a>
</td></tr>"#,
            l.id, l.title, l.slug, l.id
        ));
    }
    let html = format!(
        r#"<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Lessons</title>
<link rel="stylesheet" href="/static/vendor/bootstrap/bootstrap.min.css">
<link rel="stylesheet" href="/static/vendor/bootstrap-icons/bootstrap-icons.min.css">
<link rel="stylesheet" href="/static/css/fonts.css">
<link rel="stylesheet" href="/static/css/admin-theme.css?v=2">
<script src="/static/js/theme-sync.js?v=2"></script><script src="/static/js/admin-shell.js?v=2" defer></script></head>
<body><div class="container py-4">
<a href="/admin/tutorials" class="btn btn-outline-secondary btn-sm mb-3">&larr; Topics</a>
<form method="POST" action="/admin/tutorials/topic/{topic_id}/lesson/new" class="card p-3 mb-4">
<input name="title" class="form-control mb-2" placeholder="Lesson Title" required>
<input name="summary" class="form-control mb-2" placeholder="Summary">
<textarea name="content" class="form-control mb-2" rows="5" placeholder="HTML content" required></textarea>
<button class="btn btn-primary">Add Lesson</button></form>
<div class="card overflow-hidden"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>ID</th><th>Title</th><th>Slug</th><th>Actions</th></tr></thead>
<tbody>{rows}</tbody></table></div></div></div>
<button type="button" class="adm-theme-fab" data-theme-toggle aria-label="Toggle color theme"><span data-icon-sun style="display:none;"><i class="bi bi-sun"></i></span><span data-icon-moon><i class="bi bi-moon"></i></span></button></body></html>"#
    );
    Html(html).into_response()
}

#[derive(Deserialize)]
pub struct LessonForm {
    pub title: String,
    #[serde(default)]
    pub summary: String,
    pub content: String,
}

pub async fn new_tutorial_lesson(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(topic_id): Path<i64>,
    Form(form): Form<LessonForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let s = slug::slugify(&form.title);
    let _ = sqlx::query(
        "INSERT INTO tutorial_lessons (topic_id, title, slug, summary, content, is_published) VALUES (?, ?, ?, ?, ?, 1)",
    )
    .bind(topic_id)
    .bind(form.title.trim())
    .bind(&s)
    .bind(form.summary.trim())
    .bind(&form.content)
    .execute(&state.pool)
    .await;

    Redirect::to(&format!("/admin/tutorials/topic/{topic_id}/lessons")).into_response()
}

pub async fn delete_tutorial_lesson(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM tutorial_lessons WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    Redirect::to("/admin/tutorials").into_response()
}

#[derive(Deserialize)]
pub struct ReorderPayload {
    pub ids: Vec<i64>,
}

pub async fn reorder_tutorial_lessons(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(payload): Json<ReorderPayload>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    for (idx, id) in payload.ids.iter().enumerate() {
        let _ = sqlx::query(r#"UPDATE tutorial_lessons SET "order" = ? WHERE id = ?"#)
            .bind(idx as i64)
            .bind(id)
            .execute(&state.pool)
            .await;
    }
    Json(json!({ "status": "ok" })).into_response()
}
