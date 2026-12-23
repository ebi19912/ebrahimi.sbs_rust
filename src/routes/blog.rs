use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::{Html, IntoResponse, Redirect, Response},
    Form,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use serde::Deserialize;

use crate::auth::{is_authenticated, pop_flashes, set_flash_cookie};
use crate::models::{BlogPost, Profile};
use crate::AppState;

pub async fn blog_list(State(state): State<AppState>) -> Response {
    let posts = sqlx::query_as::<_, BlogPost>(
        "SELECT * FROM blog_post WHERE is_published = 1 ORDER BY created_at DESC",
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
        .render_template("blog_list.html", context! { posts => posts, profile => profile })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn blog_post(State(state): State<AppState>, Path(slug): Path<String>) -> Response {
    let post = sqlx::query_as::<_, BlogPost>(
        "SELECT * FROM blog_post WHERE slug = ? AND is_published = 1 LIMIT 1",
    )
    .bind(&slug)
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();

    let Some(post) = post else {
        return (StatusCode::NOT_FOUND, "Post not found").into_response();
    };
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    let html = state
        .render_template("blog_post.html", context! { post => post, profile => profile })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn admin_blog_list(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let posts = sqlx::query_as::<_, BlogPost>("SELECT * FROM blog_post ORDER BY created_at DESC")
        .fetch_all(&state.pool)
        .await
        .unwrap_or_default();
    let html = state
        .render_template("admin_blog_list.html", context! { posts => posts, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

#[derive(Deserialize)]
pub struct BlogForm {
    pub title: String,
    #[serde(default)]
    pub slug: String,
    pub content: String,
    #[serde(default)]
    pub excerpt: String,
    #[serde(default)]
    pub is_published: Option<String>,
}

pub async fn new_blog_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let html = state
        .render_template("admin_edit_blog.html", context! { post => (), messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn new_blog_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<BlogForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let s = if form.slug.trim().is_empty() {
        slug::slugify(&form.title)
    } else {
        slug::slugify(&form.slug)
    };
    let published = form.is_published.is_some();

    let res = sqlx::query(
        "INSERT INTO blog_post (title, slug, content, excerpt, is_published) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(form.title.trim())
    .bind(&s)
    .bind(&form.content)
    .bind(form.excerpt.trim())
    .bind(published)
    .execute(&state.pool)
    .await;

    let (cat, msg) = match res {
        Ok(_) => ("success", "Blog post created successfully.".to_string()),
        Err(e) => ("danger", format!("Failed to create post: {e}")),
    };
    (jar.add(set_flash_cookie(cat, &msg, &state.config.session_secret)), Redirect::to("/admin/blog")).into_response()
}

pub async fn edit_blog_get(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let post = sqlx::query_as::<_, BlogPost>("SELECT * FROM blog_post WHERE id = ?")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
    let Some(post) = post else {
        return Redirect::to("/admin/blog").into_response();
    };
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let html = state
        .render_template("admin_edit_blog.html", context! { post => post, messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn edit_blog_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
    Form(form): Form<BlogForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let s = if form.slug.trim().is_empty() {
        slug::slugify(&form.title)
    } else {
        slug::slugify(&form.slug)
    };
    let published = form.is_published.is_some();

    let _ = sqlx::query(
        "UPDATE blog_post SET title = ?, slug = ?, content = ?, excerpt = ?, is_published = ? WHERE id = ?",
    )
    .bind(form.title.trim())
    .bind(&s)
    .bind(&form.content)
    .bind(form.excerpt.trim())
    .bind(published)
    .bind(id)
    .execute(&state.pool)
    .await;

    (
        jar.add(set_flash_cookie("success", "Blog post updated.", &state.config.session_secret)),
        Redirect::to("/admin/blog"),
    )
        .into_response()
}

pub async fn delete_blog_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(id): Path<i64>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let _ = sqlx::query("DELETE FROM blog_post WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await;
    (
        jar.add(set_flash_cookie("info", "Blog post deleted.", &state.config.session_secret)),
        Redirect::to("/admin/blog"),
    )
        .into_response()
}
