use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::{Html, IntoResponse, Redirect, Response},
    Json,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use serde::Deserialize;
use serde_json::json;

use crate::auth::{is_authenticated, pop_flashes};
use crate::server_ops::{
    docker_action, docker_containers, docker_logs, fail2ban_action, fail2ban_status,
    get_system_metrics, read_log_tail, run_cmd_capture, ufw_status,
};
use crate::AppState;

pub async fn admin_server(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/login").into_response();
    }
    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let metrics = get_system_metrics();
    let f2b = fail2ban_status().await;
    let ufw = ufw_status().await;
    let docker = docker_containers().await;

    let html = state
        .render_template(
            "admin_server.html",
            context! {
                metrics => metrics,
                fail2ban => f2b,
                firewall => ufw,
                docker => docker,
                messages => messages,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));
    (jar, Html(html)).into_response()
}

pub async fn api_system_stats(State(state): State<AppState>, jar: CookieJar) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    Json(get_system_metrics()).into_response()
}

#[derive(Deserialize)]
pub struct Fail2banReq {
    pub jail: String,
    pub ip: String,
}

pub async fn api_fail2ban_ban(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<Fail2banReq>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let (ok, msg) = fail2ban_action("ban", &req.jail, &req.ip).await;
    Json(json!({ "success": ok, "message": msg })).into_response()
}

pub async fn api_fail2ban_unban(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<Fail2banReq>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let (ok, msg) = fail2ban_action("unban", &req.jail, &req.ip).await;
    Json(json!({ "success": ok, "message": msg })).into_response()
}

#[derive(Deserialize)]
pub struct FirewallAddReq {
    pub port: String,
    #[serde(default = "default_proto")]
    pub protocol: String,
    #[serde(default = "default_action")]
    pub action: String,
}
fn default_proto() -> String { "tcp".to_string() }
fn default_action() -> String { "allow".to_string() }

pub async fn api_firewall_add(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<FirewallAddReq>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let rule = format!("{}/{}", req.port.trim(), req.protocol.trim());
    let (ok, msg) = run_cmd_capture("ufw", &[req.action.trim(), &rule]).await;
    Json(json!({ "success": ok, "message": msg })).into_response()
}

#[derive(Deserialize)]
pub struct FirewallDeleteReq {
    pub rule_number: String,
}

pub async fn api_firewall_delete(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<FirewallDeleteReq>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let (ok, msg) = run_cmd_capture("ufw", &["--force", "delete", req.rule_number.trim()]).await;
    Json(json!({ "success": ok, "message": msg })).into_response()
}

#[derive(Deserialize)]
pub struct DockerActionReq {
    pub container_id: String,
    pub action: String,
}

pub async fn api_docker_action(
    State(state): State<AppState>,
    jar: CookieJar,
    Json(req): Json<DockerActionReq>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let (ok, msg) = docker_action(&req.action, &req.container_id).await;
    Json(json!({ "success": ok, "message": msg })).into_response()
}

pub async fn api_docker_logs(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(container_id): Path<String>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let (ok, logs) = docker_logs(&container_id, "100").await;
    Json(json!({ "success": ok, "logs": logs })).into_response()
}

#[derive(Deserialize)]
pub struct LogsQuery {
    #[serde(default = "default_log_type")]
    pub log_type: String,
    #[serde(default = "default_lines")]
    pub lines: usize,
}
fn default_log_type() -> String { "syslog".to_string() }
fn default_lines() -> usize { 100 }

pub async fn api_server_logs(
    State(state): State<AppState>,
    jar: CookieJar,
    Query(q): Query<LogsQuery>,
) -> Response {
    if !is_authenticated(&jar, &state.config.session_secret) {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "error": "Unauthorized" }))).into_response();
    }
    let content = read_log_tail(&q.log_type, q.lines.min(500)).await;
    Json(json!({ "success": true, "logs": content })).into_response()
}
