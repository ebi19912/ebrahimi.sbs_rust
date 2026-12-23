use axum::{
    extract::State,
    response::{Html, IntoResponse, Redirect, Response},
    Form,
};
use axum_extra::extract::cookie::CookieJar;
use minijinja::context;
use rand::Rng;
use serde::Deserialize;

use crate::auth::{
    clear_captcha_cookie, clear_session_cookie, create_session_cookie, get_captcha_answer,
    is_authenticated, pop_flashes, set_captcha_cookie, set_flash_cookie, verify_password,
};
use crate::models::Admin;
use crate::AppState;

#[derive(Deserialize)]
pub struct LoginForm {
    pub username: String,
    pub password: String,
    pub captcha: String,
}

pub async fn login_get(State(state): State<AppState>, jar: CookieJar) -> Response {
    if is_authenticated(&jar, &state.config.session_secret) {
        return Redirect::to("/admin").into_response();
    }

    let (jar, messages) = pop_flashes(jar, &state.config.session_secret);
    let mut rng = rand::thread_rng();
    let n1: i64 = rng.gen_range(1..=10);
    let n2: i64 = rng.gen_range(1..=10);
    let question = format!("{n1} + {n2} = ?");
    let jar = jar.add(set_captcha_cookie(n1 + n2, &state.config.session_secret));

    let html = state
        .render_template(
            "login.html",
            context! {
                captcha_question => question,
                messages => messages,
            },
        )
        .unwrap_or_else(|e| format!("Template error: {e}"));

    (jar, Html(html)).into_response()
}

pub async fn login_post(
    State(state): State<AppState>,
    jar: CookieJar,
    Form(form): Form<LoginForm>,
) -> Response {
    let real_answer = get_captcha_answer(&jar, &state.config.session_secret);
    let user_answer = form.captcha.trim().parse::<i64>().ok();

    if real_answer.is_none() || user_answer != real_answer {
        let jar = jar.add(set_flash_cookie(
            "danger",
            "Invalid CAPTCHA! Please try again.",
            &state.config.session_secret,
        ));
        return (jar, Redirect::to("/login")).into_response();
    }

    let admin = sqlx::query_as::<_, Admin>("SELECT * FROM admin WHERE username = ? LIMIT 1")
        .bind(form.username.trim())
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();

    if let Some(admin) = admin {
        if verify_password(&admin.password, &form.password) {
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
