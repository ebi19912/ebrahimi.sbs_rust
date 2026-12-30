use axum::{
    extract::State,
    http::HeaderMap,
    response::{Html, IntoResponse, Redirect, Response},
    Form,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use serde::Deserialize;

use crate::auth::{
    clear_captcha_cookie, clear_session_cookie, create_session_cookie, is_authenticated,
    pop_flashes, set_flash_cookie, verify_password,
};
use crate::captcha;
use crate::models::Admin;
use crate::AppState;

#[derive(Deserialize)]
pub struct LoginForm {
    pub username: String,
    pub password: String,
    pub captcha: String,
    #[serde(default)]
    pub challenge_id: String,
    #[serde(default)]
    pub captcha_lang: String,
    #[serde(default)]
    pub website: String, // honeypot field
}

pub async fn login_get(
    State(state): State<AppState>,
    jar: CookieJar,
    headers: HeaderMap,
) -> Response {
    if is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/admin").into_response();
    }

    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let is_iran = headers
        .get("cf-ipcountry")
        .and_then(|v| v.to_str().ok())
        .map(|s| s.eq_ignore_ascii_case("IR"))
        .unwrap_or(true);
    let default_lang = if is_iran { "fa" } else { "en" };
    let challenge = captcha::generate_challenge(default_lang);

    let html = state
        .render_template(
            "login.html",
            context! {
                captcha => challenge,
                captcha_lang => default_lang,
                messages => messages,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));

    (jar, Html(html)).into_response()
}

pub async fn login_post(
    State(state): State<AppState>,
    jar: CookieJar,
    headers: HeaderMap,
    Form(form): Form<LoginForm>,
) -> Response {
    let client_ip = captcha::extract_client_ip(&headers);
    let lang = if form.captcha_lang.trim().eq_ignore_ascii_case("en") {
        "en"
    } else {
        "fa"
    };

    // 1. Honeypot trap for naive form-filling bots
    if !form.website.trim().is_empty() {
        captcha::record_failed_attempt(&client_ip);
        let jar = jar.add(set_flash_cookie(
            "danger",
            "Security verification failed.",
            &state.config.session_secret,
        ));
        return (jar, Redirect::to("/login")).into_response();
    }

    // 2. IP rate-limiting guard
    if captcha::is_rate_limited(&client_ip) {
        let msg = if lang == "en" {
            "Too many failed attempts. Please wait 10 minutes before trying again."
        } else {
            "تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً ۱۰ دقیقه بعد دوباره تلاش کنید."
        };
        let jar = jar.add(set_flash_cookie("danger", msg, &state.config.session_secret));
        return (jar, Redirect::to("/login")).into_response();
    }

    // 3. Single-use anti-bot arithmetic challenge verification
    if let Err(err_msg) = captcha::verify_and_consume_lang(&form.challenge_id, &form.captcha, lang) {
        captcha::record_failed_attempt(&client_ip);
        let jar = jar.add(set_flash_cookie(
            "danger",
            err_msg,
            &state.config.session_secret,
        ));
        return (jar, Redirect::to("/login")).into_response();
    }

    // 4. Verify credentials
    let admin = sqlx::query_as::<_, Admin>("SELECT * FROM admin WHERE username = ? LIMIT 1")
        .bind(form.username.trim())
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    if let Some(admin) = admin {
        if verify_password(&admin.password, &form.password) {
            captcha::clear_failed_attempts(&client_ip);
            let jar = jar
                .add(clear_captcha_cookie())
                .add(create_session_cookie(
                    admin.id,
                    &admin.username,
                    &state.config.session_secret,
                ))
                .add(set_flash_cookie(
                    "success",
                    "Logged in successfully.",
                    &state.config.session_secret,
                ));
            return (jar, Redirect::to("/admin")).into_response();
        }
    }

    captcha::record_failed_attempt(&client_ip);
    let jar = jar.add(set_flash_cookie(
        "danger",
        "Invalid username or password.",
        &state.config.session_secret,
    ));
    (jar, Redirect::to("/login")).into_response()
}

pub async fn logout(State(state): State<AppState>, jar: CookieJar) -> Response {
    let jar = jar.add(clear_session_cookie()).add(set_flash_cookie(
        "info",
        "You have been logged out.",
        &state.config.session_secret,
    ));
    (jar, Redirect::to("/login")).into_response()
}
