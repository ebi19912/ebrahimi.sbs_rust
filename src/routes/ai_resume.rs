use axum::{
    extract::State,
    http::{header, HeaderMap, StatusCode},
    response::{Html, IntoResponse, Redirect, Response},
    Form, Json,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use serde::Deserialize;
use serde_json::{json, Value};

use crate::ai::{ask_ai, get_structured_data_for_ai};
use crate::auth::{is_authenticated, pop_flashes, set_flash_cookie};
use crate::models::{find_resume_template, Profile, Project, ResumeItem, Skill, RESUME_TEMPLATES};
use crate::pdf::render_typst_pdf;
use crate::AppState;

pub async fn ai_resume_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let html = state
        .render_template("admin_ai_resume.html", context! { messages => messages })
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

#[derive(Deserialize)]
pub struct JobDescForm {
    pub job_description: String,
    #[serde(default)]
    #[allow(dead_code)]
    pub action: String,
}

pub async fn ai_resume_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<JobDescForm>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let data = get_structured_data_for_ai(&state.pool)
        .await
        .unwrap_or_else(|_| json!({}));

    let system_prompt = "You are a senior career strategist and ATS resume expert. \
        Analyze how well the candidate matches the Job Description. Return a JSON object with keys: \
        match_score (0-100), summary, strengths (array of strings), gaps (array of strings), \
        recommendations (array of strings), tailored_about_me (string).";
    let user_prompt = format!(
        "CANDIDATE DATA:\n{}\n\nJOB DESCRIPTION:\n{}",
        serde_json::to_string_pretty(&data).unwrap_or_default(),
        form.job_description
    );

    match ask_ai(&state.pool, &state.config, &state.http, system_prompt, &user_prompt, true, "resume").await {
        Ok(raw) => {
            let analysis: Value = serde_json::from_str(&raw).unwrap_or_else(|_| json!({ "summary": raw }));
            let html = state
                .render_template(
                    "admin_ai_fit_check.html",
                    context! {
                        analysis => analysis,
                        job_description => form.job_description,
                    },
                )
                .unwrap_or_else(|e| format!("Template error: {e}"));
            Html(html).into_response()
        }
        Err(e) => (
            jar.add(set_flash_cookie("danger", &format!("AI Error: {e}"), &state.config.session_secret)),
            Redirect::to("/admin/ai-resume"),
        )
            .into_response(),
    }
}

pub async fn ai_resume_generate_pdf(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(payload): Json<Value>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, "Unauthorized").into_response();
    }
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten()
        .unwrap_or_default();

    let tpl_key = payload
        .get("template")
        .and_then(|v| v.as_str())
        .or(profile.resume_template.as_deref())
        .unwrap_or("modern");
    let tpl = find_resume_template(tpl_key);

    let mut data = payload.clone();
    if data.get("profile").is_none() {
        data["profile"] = json!(profile);
    }

    match render_typst_pdf(&state.config.typst_bin, &state.config.typst_dir, tpl.typst_file, &data).await {
        Ok(pdf_bytes) => {
            let mut headers = HeaderMap::new();
            headers.insert(header::CONTENT_TYPE, "application/pdf".parse().unwrap());
            headers.insert(
                header::CONTENT_DISPOSITION,
                "attachment; filename=\"Tailored_Resume.pdf\"".parse().unwrap(),
            );
            (headers, pdf_bytes).into_response()
        }
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, format!("PDF Error: {e}")).into_response(),
    }
}

pub async fn ai_cover_letter_pdf(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(payload): Json<Value>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, "Unauthorized").into_response();
    }
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten()
        .unwrap_or_default();

    let mut data = payload.clone();
    if data.get("profile").is_none() {
        data["profile"] = json!(profile);
    }

    match render_typst_pdf(&state.config.typst_bin, &state.config.typst_dir, "cover_letter.typ", &data).await {
        Ok(pdf_bytes) => {
            let mut headers = HeaderMap::new();
            headers.insert(header::CONTENT_TYPE, "application/pdf".parse().unwrap());
            headers.insert(
                header::CONTENT_DISPOSITION,
                "attachment; filename=\"Cover_Letter.pdf\"".parse().unwrap(),
            );
            (headers, pdf_bytes).into_response()
        }
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, format!("PDF Error: {e}")).into_response(),
    }
}

pub async fn manual_builder_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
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

    let html = state
        .render_template(
            "admin_manual_builder.html",
            context! {
                profile => profile,
                projects => projects,
                items => items,
                skills => skills,
                templates => RESUME_TEMPLATES,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    Html(html).into_response()
}

pub async fn generate_about_me(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<Value>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let data = get_structured_data_for_ai(&state.pool)
        .await
        .unwrap_or_else(|_| json!({}));
    let instructions = req.get("instructions").and_then(|v| v.as_str()).unwrap_or("");
    let system_prompt = "Write a concise, authoritative, first-person 'About Me' bio (2-3 short paragraphs) for a software/AI engineer portfolio.";
    let user_prompt = format!("DATA:\n{}\n\nNOTES:\n{instructions}", serde_json::to_string(&data).unwrap_or_default());

    match ask_ai(&state.pool, &state.config, &state.http, system_prompt, &user_prompt, false, "resume").await {
        Ok(text) => Json(json!({ "about_me": text })).into_response(),
        Err(e) => (StatusCode::BAD_REQUEST, Json(json!({ "error": e.to_string() }))).into_response(),
    }
}
