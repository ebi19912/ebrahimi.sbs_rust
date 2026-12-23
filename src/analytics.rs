use sha2::{Digest, Sha256};
use sqlx::SqlitePool;
use std::net::IpAddr;
use std::time::Duration;
use tracing::debug;

pub fn is_private_ip(ip: &str) -> bool {
    let trimmed = ip.trim();
    if trimmed.is_empty() || trimmed == "localhost" || trimmed == "::1" || trimmed == "127.0.0.1" {
        return true;
    }
    match trimmed.parse::<IpAddr>() {
        Ok(IpAddr::V4(v4)) => v4.is_private() || v4.is_loopback() || v4.is_link_local(),
        Ok(IpAddr::V6(v6)) => v6.is_loopback() || v6.is_unspecified(),
        Err(_) => false,
    }
}

pub fn parse_user_agent(ua: &str, path: &str) -> (String, String, String, bool) {
    let ua_low = ua.to_lowercase();
    let path_low = path.to_lowercase();

    let bot_markers = [
        "bot", "crawl", "spider", "slurp", "headless", "curl", "wget", "python-requests",
        "httpx", "go-http-client", "uptime", "probe", "scanner", "nikto", "nmap", "masscan",
        "zgrab", "nuclei", "sqlmap", "censys", "shodan", "bytespider", "semrush", "ahrefs",
    ];
    let scanner_paths = [".env", "wp-login", "wp-admin", "xmlrpc.php", ".git", "phpmyadmin", "actuator"];

    let is_bot = ua.trim().is_empty()
        || bot_markers.iter().any(|m| ua_low.contains(m))
        || scanner_paths.iter().any(|p| path_low.contains(p));

    let device = if is_bot {
        "Bot"
    } else if ua_low.contains("ipad") || ua_low.contains("tablet") {
        "Tablet"
    } else if ua_low.contains("mobile") || ua_low.contains("android") || ua_low.contains("iphone") {
        "Mobile"
    } else {
        "Desktop"
    };

    let browser = if ua_low.contains("edg/") {
        "Edge"
    } else if ua_low.contains("opr/") || ua_low.contains("opera") {
        "Opera"
    } else if ua_low.contains("chrome/") || ua_low.contains("crios") {
        "Chrome"
    } else if ua_low.contains("firefox/") {
        "Firefox"
    } else if ua_low.contains("safari/") && !ua_low.contains("chrome") {
        "Safari"
    } else {
        "Other"
    };

    let os = if ua_low.contains("windows") {
        "Windows"
    } else if ua_low.contains("android") {
        "Android"
    } else if ua_low.contains("iphone") || ua_low.contains("ipad") {
        "iOS"
    } else if ua_low.contains("mac os x") || ua_low.contains("macintosh") {
        "macOS"
    } else if ua_low.contains("linux") {
        "Linux"
    } else {
        "Other"
    };

    (
        device.to_string(),
        browser.to_string(),
        os.to_string(),
        is_bot,
    )
}

pub fn parse_referrer_domain(referrer: &str) -> String {
    let trimmed = referrer.trim();
    if trimmed.is_empty() {
        return "Direct".to_string();
    }
    if let Some(after_scheme) = trimmed.split("://").nth(1) {
        let host = after_scheme.split('/').next().unwrap_or("Direct");
        let clean = host.trim_start_matches("www.").to_string();
        if clean.is_empty() {
            "Direct".to_string()
        } else {
            clean
        }
    } else {
        "Direct".to_string()
    }
}

pub fn get_page_title(path: &str) -> String {
    match path {
        "/" => "Portfolio Home".to_string(),
        "/blog" => "Blog".to_string(),
        "/tutorials" => "Tutorials".to_string(),
        "/download_resume" => "Resume PDF Download".to_string(),
        p if p.starts_with("/blog/") => "Blog Post".to_string(),
        p if p.starts_with("/tutorials/") => "Tutorial".to_string(),
        p if p.starts_with("/demo/") => "Interactive Demo".to_string(),
        _ => path.to_string(),
    }
}

pub fn should_track_path(path: &str) -> bool {
    let skip_prefixes = [
        "/static/", "/assets/", "/admin", "/api/", "/login", "/logout", "/favicon",
        "/apple-touch-icon", "/android-chrome", "/site.webmanifest", "/icons.svg",
        "/robots.txt", "/sitemap.xml",
    ];
    !skip_prefixes.iter().any(|p| path.starts_with(p))
}

pub fn visitor_hash(ip: &str, ua: &str) -> String {
    let mut hasher = Sha256::new();
    let day = chrono::Utc::now().format("%Y-%m-%d").to_string();
    hasher.update(format!("{ip}|{ua}|{day}").as_bytes());
    hex::encode(hasher.finalize()).chars().take(16).collect()
}

pub async fn record_visit(
    pool: SqlitePool,
    http: reqwest::Client,
    ip: String,
    path: String,
    referrer: String,
    user_agent: String,
) {
    if !should_track_path(&path) {
        return;
    }

    let (device, browser, os, is_bot) = parse_user_agent(&user_agent, &path);
    let ref_domain = parse_referrer_domain(&referrer);
    let title = get_page_title(&path);
    let v_hash = visitor_hash(&ip, &user_agent);

    let (country, country_code, city, isp) = if is_private_ip(&ip) {
        ("Local Network", "LAN", "Local", "LAN")
    } else {
        ("Unknown", "XX", "Unknown", "")
    };

    let inserted = sqlx::query(
        r#"INSERT INTO page_visits
           (ip_address, country, country_code, city, isp, path, page_title, referrer, referrer_domain, user_agent, device_type, browser, os, is_bot, visitor_hash)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"#
    )
    .bind(&ip)
    .bind(country)
    .bind(country_code)
    .bind(city)
    .bind(isp)
    .bind(&path)
    .bind(&title)
    .bind(&referrer)
    .bind(&ref_domain)
    .bind(user_agent.chars().take(500).collect::<String>())
    .bind(&device)
    .bind(&browser)
    .bind(&os)
    .bind(is_bot)
    .bind(&v_hash)
    .execute(&pool)
    .await;

    let Ok(res) = inserted else {
        return;
    };
    let visit_id = res.last_insert_rowid();

    if !is_private_ip(&ip) {
        resolve_geo_async(pool, http, visit_id, ip).await;
    }
}

async fn resolve_geo_async(pool: SqlitePool, http: reqwest::Client, visit_id: i64, ip: String) {
    let url = format!("http://ip-api.com/json/{ip}?fields=status,country,countryCode,city,isp");
    let Ok(resp) = http.get(&url).timeout(Duration::from_secs(4)).send().await else {
        return;
    };
    let Ok(data) = resp.json::<serde_json::Value>().await else {
        return;
    };
    if data.get("status").and_then(|v| v.as_str()) != Some("success") {
        return;
    }
    let country = data.get("country").and_then(|v| v.as_str()).unwrap_or("Unknown");
    let code = data.get("countryCode").and_then(|v| v.as_str()).unwrap_or("XX");
    let city = data.get("city").and_then(|v| v.as_str()).unwrap_or("Unknown");
    let isp = data.get("isp").and_then(|v| v.as_str()).unwrap_or("");

    let _ = sqlx::query(
        "UPDATE page_visits SET country = ?, country_code = ?, city = ?, isp = ? WHERE id = ?"
    )
    .bind(country)
    .bind(code)
    .bind(city)
    .bind(isp)
    .bind(visit_id)
    .execute(&pool)
    .await;
    debug!("Resolved GeoIP for visit {visit_id} ({ip}): {country} / {city}");
}
