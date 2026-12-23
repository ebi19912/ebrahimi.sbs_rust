use axum_extra::extract::cookie::{Cookie, CookieJar, SameSite};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

pub const SESSION_COOKIE_NAME: &str = "ebrahimi_session";
pub const FLASH_COOKIE_NAME: &str = "ebrahimi_flash";
pub const CAPTCHA_COOKIE_NAME: &str = "ebrahimi_captcha";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionData {
    pub admin_id: i64,
    pub username: String,
    pub exp: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FlashMessage {
    pub category: String,
    pub message: String,
}

fn sign_payload(payload_b64: &str, secret: &str) -> String {
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).expect("HMAC accepts any key size");
    mac.update(payload_b64.as_bytes());
    let sig = mac.finalize().into_bytes();
    URL_SAFE_NO_PAD.encode(sig)
}

fn encode_signed<T: Serialize>(value: &T, secret: &str) -> String {
    let json = serde_json::to_vec(value).unwrap_or_default();
    let payload = URL_SAFE_NO_PAD.encode(json);
    let sig = sign_payload(&payload, secret);
    format!("{payload}.{sig}")
}

fn decode_signed<T: for<'de> Deserialize<'de>>(token: &str, secret: &str) -> Option<T> {
    let (payload, sig) = token.split_once('.')?;
    let expected = sign_payload(payload, secret);
    if !constant_time_eq(sig.as_bytes(), expected.as_bytes()) {
        return None;
    }
    let bytes = URL_SAFE_NO_PAD.decode(payload).ok()?;
    serde_json::from_slice(&bytes).ok()
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (x, y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

pub fn create_session_cookie(admin_id: i64, username: &str, secret: &str) -> Cookie<'static> {
    let exp = chrono::Utc::now().timestamp() + 60 * 60 * 24 * 7; // 7 days
    let data = SessionData {
        admin_id,
        username: username.to_string(),
        exp,
    };
    let val = encode_signed(&data, secret);
    Cookie::build((SESSION_COOKIE_NAME, val))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .build()
}

pub fn clear_session_cookie() -> Cookie<'static> {
    Cookie::build((SESSION_COOKIE_NAME, ""))
        .path("/")
        .http_only(true)
        .removal()
        .build()
}

pub fn get_session(jar: &CookieJar, secret: &str) -> Option<SessionData> {
    let token = jar.get(SESSION_COOKIE_NAME)?.value();
    let data: SessionData = decode_signed(token, secret)?;
    if data.exp < chrono::Utc::now().timestamp() {
        return None;
    }
    Some(data)
}

pub fn is_authenticated(jar: &CookieJar, secret: &str) -> bool {
    get_session(jar, secret).is_some()
}

pub fn set_flash_cookie(category: &str, message: &str, secret: &str) -> Cookie<'static> {
    let msg = FlashMessage {
        category: category.to_string(),
        message: message.to_string(),
    };
    let val = encode_signed(&vec![msg], secret);
    Cookie::build((FLASH_COOKIE_NAME, val))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .build()
}

pub fn pop_flashes(jar: CookieJar, secret: &str) -> (CookieJar, Vec<(String, String)>) {
    let msgs: Vec<(String, String)> = jar
        .get(FLASH_COOKIE_NAME)
        .and_then(|c| decode_signed::<Vec<FlashMessage>>(c.value(), secret))
        .unwrap_or_default()
        .into_iter()
        .map(|m| (m.category, m.message))
        .collect();
    let clear = Cookie::build((FLASH_COOKIE_NAME, ""))
        .path("/")
        .removal()
        .build();
    (jar.add(clear), msgs)
}

pub fn set_captcha_cookie(answer: i64, secret: &str) -> Cookie<'static> {
    let val = encode_signed(&answer, secret);
    Cookie::build((CAPTCHA_COOKIE_NAME, val))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .build()
}

pub fn get_captcha_answer(jar: &CookieJar, secret: &str) -> Option<i64> {
    let token = jar.get(CAPTCHA_COOKIE_NAME)?.value();
    decode_signed(token, secret)
}

pub fn clear_captcha_cookie() -> Cookie<'static> {
    Cookie::build((CAPTCHA_COOKIE_NAME, ""))
        .path("/")
        .removal()
        .build()
}

pub fn verify_password(stored_hash: &str, candidate: &str) -> bool {
    if stored_hash.starts_with("$2") {
        if let Ok(ok) = bcrypt::verify(candidate, stored_hash) {
            return ok;
        }
    }
    // Fallback for legacy plain-text passwords (matching Flask behavior)
    stored_hash == candidate
}
