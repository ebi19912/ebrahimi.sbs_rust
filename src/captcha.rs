//! Bilingual (Persian & English) Arithmetic Anti-Bot Captcha Module
//!
//! - Part 1: integer in `22..=33` rendered via opaque single-use image (`/api/captcha/img/:id`)
//! - Part 2: word operator (`به‌علاوه` / `منهای` or `plus` / `minus`)
//! - Part 3: single digit `0..=9`
//! - Non-negative answer (`13..=42`), single-use replay protection, IP rate limiting.

use axum::{
    extract::{Path, Query},
    http::{header, HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{OnceLock, RwLock};
use std::time::{Duration, Instant};
use uuid::Uuid;

const CAPTCHA_TTL: Duration = Duration::from_secs(300);
const RATE_LIMIT_WINDOW: Duration = Duration::from_secs(600);
const MAX_FAILED_ATTEMPTS: usize = 8;
const MAX_ACTIVE_CHALLENGES: usize = 10_000;

struct ChallengeEntry {
    operand_a: u8,
    expected_answer: i32,
    lang: String,
    expires_at: Instant,
}

fn challenges() -> &'static RwLock<HashMap<String, ChallengeEntry>> {
    static STORE: OnceLock<RwLock<HashMap<String, ChallengeEntry>>> = OnceLock::new();
    STORE.get_or_init(|| RwLock::new(HashMap::new()))
}

fn failed_attempts() -> &'static RwLock<HashMap<String, Vec<Instant>>> {
    static STORE: OnceLock<RwLock<HashMap<String, Vec<Instant>>>> = OnceLock::new();
    STORE.get_or_init(|| RwLock::new(HashMap::new()))
}

#[derive(Deserialize, Default)]
pub struct CaptchaQuery {
    pub lang: Option<String>,
}

#[derive(Serialize, Clone)]
pub struct CaptchaChallengeResponse {
    pub challenge_id: String,
    pub first_operand_url: String,
    pub operator_word: &'static str,
    pub second_operand: u8,
    pub second_operand_fa: String,
    pub second_operand_display: String,
    pub lang: String,
    pub expires_in_secs: u64,
}

pub fn normalize_digits(raw: &str) -> String {
    raw.chars()
        .filter_map(|c| match c {
            '0'..='9' => Some(c),
            '۰'..='۹' => Some((b'0' + (c as u32 - '۰' as u32) as u8) as char),
            '٠'..='٩' => Some((b'0' + (c as u32 - '٠' as u32) as u8) as char),
            _ => None,
        })
        .collect()
}

fn to_persian_digit(d: u8) -> String {
    const DIGITS: [char; 10] = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    DIGITS
        .get(d as usize)
        .map(|c| c.to_string())
        .unwrap_or_else(|| d.to_string())
}

pub fn extract_client_ip(headers: &HeaderMap) -> String {
    for key in ["cf-connecting-ip", "x-forwarded-for", "x-real-ip"] {
        if let Some(val) = headers.get(key).and_then(|v| v.to_str().ok()) {
            if let Some(first) = val.split(',').next() {
                let ip = first.trim();
                if !ip.is_empty() {
                    return ip.to_string();
                }
            }
        }
    }
    "local".to_string()
}

pub fn is_rate_limited(key: &str) -> bool {
    let now = Instant::now();
    if let Ok(mut map) = failed_attempts().write() {
        if let Some(list) = map.get_mut(key) {
            list.retain(|t| now.duration_since(*t) < RATE_LIMIT_WINDOW);
            return list.len() >= MAX_FAILED_ATTEMPTS;
        }
    }
    false
}

pub fn record_failed_attempt(key: &str) {
    let now = Instant::now();
    if let Ok(mut map) = failed_attempts().write() {
        let entry = map.entry(key.to_string()).or_default();
        entry.retain(|t| now.duration_since(*t) < RATE_LIMIT_WINDOW);
        entry.push(now);
        if map.len() > 4096 {
            map.retain(|_, v| {
                v.retain(|t| now.duration_since(*t) < RATE_LIMIT_WINDOW);
                !v.is_empty()
            });
        }
    }
}

pub fn clear_failed_attempts(key: &str) {
    if let Ok(mut map) = failed_attempts().write() {
        map.remove(key);
    }
}

fn english_word_for(n: u8) -> &'static str {
    match n {
        22 => "twenty-two",
        23 => "twenty-three",
        24 => "twenty-four",
        25 => "twenty-five",
        26 => "twenty-six",
        27 => "twenty-seven",
        28 => "twenty-eight",
        29 => "twenty-nine",
        30 => "thirty",
        31 => "thirty-one",
        32 => "thirty-two",
        33 => "thirty-three",
        _ => "thirty",
    }
}

fn render_english_captcha_svg(operand_a: u8, seed: u8) -> String {
    let word = english_word_for(operand_a);
    let tilt: i32 = ((seed % 7) as i32) - 3;
    let y1 = 10 + (seed % 12) as i32;
    let y2 = 28 - (seed % 10) as i32;
    let dx = (seed % 18) as i32;
    format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" width="144" height="44" viewBox="0 0 144 44">
  <rect width="144" height="44" rx="8" fill="#F7F8FA"/>
  <path d="M 6 {y1} Q 72 {y2} 138 {y1}" stroke="#4F46E5" stroke-opacity="0.22" stroke-width="1.4" fill="none"/>
  <path d="M 4 {y2} Q 68 {y1} 140 {y2}" stroke="#0D9488" stroke-opacity="0.20" stroke-width="1.2" fill="none"/>
  <circle cx="{c1}" cy="12" r="1.4" fill="#09090B" fill-opacity="0.18"/>
  <circle cx="{c2}" cy="33" r="1.3" fill="#4F46E5" fill-opacity="0.22"/>
  <circle cx="{c3}" cy="22" r="1.2" fill="#09090B" fill-opacity="0.14"/>
  <text x="72" y="27" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="700" fill="#09090B" transform="rotate({tilt} 72 22)">{word}</text>
</svg>"##,
        y1 = y1,
        y2 = y2,
        c1 = 22 + dx,
        c2 = 112 - dx,
        c3 = 66 + (dx / 2),
        tilt = tilt,
        word = word,
    )
}

pub fn generate_challenge(lang: &str) -> CaptchaChallengeResponse {
    let is_en = lang.trim().to_ascii_lowercase().starts_with("en");
    let norm_lang = if is_en { "en" } else { "fa" };
    let entropy = Uuid::new_v4();
    let bytes = entropy.as_bytes();

    let operand_a: u8 = 22 + (bytes[0] % 12);
    let is_add: bool = (bytes[1] & 1) == 0;
    let operand_b: u8 = bytes[2] % 10;

    let (operator_word, expected_answer) = if is_add {
        (
            if is_en { "plus" } else { "به‌علاوه" },
            (operand_a as i32) + (operand_b as i32),
        )
    } else {
        (
            if is_en { "minus" } else { "منهای" },
            (operand_a as i32) - (operand_b as i32),
        )
    };

    let challenge_id = Uuid::new_v4().simple().to_string();
    let now = Instant::now();

    if let Ok(mut store) = challenges().write() {
        if store.len() >= MAX_ACTIVE_CHALLENGES {
            store.retain(|_, entry| entry.expires_at > now);
            if store.len() >= MAX_ACTIVE_CHALLENGES {
                if let Some(first_key) = store.keys().next().cloned() {
                    store.remove(&first_key);
                }
            }
        }
        store.insert(
            challenge_id.clone(),
            ChallengeEntry {
                operand_a,
                expected_answer,
                lang: norm_lang.to_string(),
                expires_at: now + CAPTCHA_TTL,
            },
        );
    }

    let fa_digit = to_persian_digit(operand_b);
    let display_digit = if is_en {
        operand_b.to_string()
    } else {
        fa_digit.clone()
    };

    CaptchaChallengeResponse {
        first_operand_url: format!("/api/captcha/img/{}", challenge_id),
        challenge_id,
        operator_word,
        second_operand: operand_b,
        second_operand_fa: fa_digit,
        second_operand_display: display_digit,
        lang: norm_lang.to_string(),
        expires_in_secs: CAPTCHA_TTL.as_secs(),
    }
}

pub fn verify_and_consume_lang(
    challenge_id: &str,
    raw_answer: &str,
    lang: &str,
) -> Result<(), &'static str> {
    let is_en = lang.trim().to_ascii_lowercase().starts_with("en");
    let cid = challenge_id.trim();
    if cid.is_empty() {
        return Err(if is_en {
            "Please solve the anti-bot security question."
        } else {
            "لطفاً پاسخ سوال امنیتی ضد ربات را وارد کنید."
        });
    }

    let entry = {
        let mut store = challenges().write().map_err(|_| {
            if is_en {
                "Security check failed. Please try again."
            } else {
                "خطا در بررسی سوال امنیتی. لطفاً دوباره تلاش کنید."
            }
        })?;
        store.remove(cid)
    };

    let Some(entry) = entry else {
        return Err(if is_en {
            "Security challenge expired or invalid. Please solve the new one."
        } else {
            "سوال امنیتی منقضی یا نامعتبر است. لطفاً سوال جدید را حل کنید."
        });
    };

    if Instant::now() > entry.expires_at {
        return Err(if is_en {
            "Security challenge timed out. Please solve the new one."
        } else {
            "مهلت پاسخ به سوال امنیتی به پایان رسیده است. لطفاً سوال جدید را حل کنید."
        });
    }

    let normalized = normalize_digits(raw_answer.trim());
    if normalized.is_empty() {
        return Err(if is_en {
            "Please enter the numeric answer to the security question."
        } else {
            "لطفاً پاسخ عددی سوال امنیتی را وارد کنید."
        });
    }

    let parsed: i32 = normalized.parse().map_err(|_| {
        if is_en {
            "The security answer must be a valid number."
        } else {
            "پاسخ سوال امنیتی باید یک عدد معتبر باشد."
        }
    })?;

    if parsed != entry.expected_answer {
        return Err(if is_en {
            "Incorrect security answer. Please check the new question."
        } else {
            "پاسخ سوال امنیتی اشتباه است. لطفاً سوال جدید را بررسی کنید."
        });
    }

    Ok(())
}

pub async fn api_new_captcha(Query(q): Query<CaptchaQuery>) -> Response {
    let lang = q.lang.as_deref().unwrap_or("fa");
    let challenge = generate_challenge(lang);
    (
        StatusCode::OK,
        [(header::CACHE_CONTROL, "no-store, no-cache, must-revalidate")],
        Json(challenge),
    )
        .into_response()
}

pub async fn api_captcha_image(Path(challenge_id): Path<String>) -> Response {
    let (operand_a, lang) = {
        let now = Instant::now();
        let Ok(store) = challenges().read() else {
            return StatusCode::INTERNAL_SERVER_ERROR.into_response();
        };
        match store.get(challenge_id.trim()) {
            Some(entry) if entry.expires_at > now => (entry.operand_a, entry.lang.clone()),
            _ => return StatusCode::NOT_FOUND.into_response(),
        }
    };

    if !(22..=33).contains(&operand_a) {
        return StatusCode::NOT_FOUND.into_response();
    }

    if lang == "en" {
        let seed = Uuid::new_v4().as_bytes()[0];
        let svg = render_english_captcha_svg(operand_a, seed);
        return (
            StatusCode::OK,
            [
                (header::CONTENT_TYPE, "image/svg+xml; charset=utf-8"),
                (header::CACHE_CONTROL, "no-store, no-cache, must-revalidate"),
                (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
            ],
            svg,
        )
            .into_response();
    }

    let path = format!("assets/captcha/{}.png", operand_a);
    match tokio::fs::read(&path).await {
        Ok(bytes) => (
            StatusCode::OK,
            [
                (header::CONTENT_TYPE, "image/png"),
                (header::CACHE_CONTROL, "no-store, no-cache, must-revalidate"),
                (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
            ],
            bytes,
        )
            .into_response(),
        Err(_) => {
            tracing::error!("Missing captcha asset file: {}", path);
            StatusCode::NOT_FOUND.into_response()
        }
    }
}
