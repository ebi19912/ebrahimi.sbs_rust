use axum::{
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Redirect, Response},
    Json,
};
use axum_extra::extract::cookie::CookieJar;
use serde::Deserialize;
use serde_json::json;

use crate::ai::ask_ai;
use crate::auth::{is_authenticated, set_flash_cookie};
use crate::rag::{get_relevant_context, rebuild_knowledge_index};
use crate::AppState;

#[derive(Deserialize)]
pub struct ChatRequest {
    #[serde(default)]
    pub message: String,
    #[serde(default)]
    pub is_demo: bool,
    #[serde(default)]
    pub demo_name: String,
}

pub async fn chat_with_portfolio(
    State(state): State<AppState>,
    Json(req): Json<ChatRequest>,
) -> Response {
    let msg = req.message.trim();
    if msg.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "No message provided" })),
        )
            .into_response();
    }

    let system_inst = if req.is_demo {
        format!(
            "You are the AI Assistant embedded inside the \"{}\" website demo.\n\
             This is a demo website created by Rohollah Ebrahimi (a freelance web developer).\n\
             Answer visitor questions. Remind them that this is just a demo and everything is fully customizable.\n\
             If they want to order a site like this or ask for pricing, tell them to use the Order buttons (WhatsApp, Telegram, Email) in the floating menu.\n\
             Be polite, helpful, and act as a sales representative for Rohollah's web design services.",
            req.demo_name
        )
    } else {
        let context = get_relevant_context(&state.pool, msg, 5)
            .await
            .unwrap_or_default();
        if context.is_empty() {
            return Json(json!({
                "reply": "I am still indexing the database. Please ask me again in a minute."
            }))
            .into_response();
        }
        format!(
            "You are the AI Assistant for the portfolio.\n\
             Answer visitor questions based ONLY on the context below.\n\nCONTEXT:\n{context}"
        )
    };

    match ask_ai(&state.pool, &state.config, &state.http, &system_inst, msg, false, "chat").await {
        Ok(reply) => Json(json!({ "reply": reply })).into_response(),
        Err(err) => {
            tracing::error!("Chat AI error: {err}");
            Json(json!({
                "reply": format!("Error connecting to AI service: {err}")
            }))
            .into_response()
        }
    }
}

pub async fn refresh_ai_knowledge(
    State(state): State<AppState>,
    jar: CookieJar,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }

    let (cat, msg) = match rebuild_knowledge_index(&state.pool).await {
        Ok(n) => (
            "success",
            format!("AI FTS5 knowledge base synced successfully ({n} documents indexed)."),
        ),
        Err(e) => ("danger", format!("Failed to sync AI knowledge base: {e}")),
    };

    let jar = jar.add(set_flash_cookie(cat, &msg, &state.config.session_secret));
    (jar, Redirect::to("/admin")).into_response()
}
