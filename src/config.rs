use std::env;
use std::path::PathBuf;

#[derive(Clone, Debug)]
pub struct AppConfig {
    pub host: String,
    pub port: u16,
    pub base_url: String,
    pub session_secret: String,
    pub database_url: String,
    pub upload_dir: PathBuf,
    pub demo_dir: PathBuf,
    pub frontend_dist_dir: PathBuf,
    pub templates_dir: PathBuf,
    pub typst_dir: PathBuf,
    pub typst_bin: String,
    pub openrouter_api_key: String,
}

impl AppConfig {
    pub fn from_env() -> Self {
        Self {
            host: env::var("HOST").unwrap_or_else(|_| "0.0.0.0".to_string()),
            port: env::var("PORT")
                .ok()
                .and_then(|p| p.parse().ok())
                .unwrap_or(5000),
            base_url: env::var("BASE_URL")
                .unwrap_or_else(|_| "https://ebrahimi.sbs".to_string())
                .trim_end_matches('/')
                .to_string(),
            session_secret: env::var("SESSION_SECRET")
                .or_else(|_| env::var("FLASK_SECRET_KEY"))
                .unwrap_or_else(|_| "change_this_dev_secret_key_for_ebrahimi_sbs_rust".to_string()),
            database_url: env::var("DATABASE_URL")
                .unwrap_or_else(|_| "sqlite://instance/database.db?mode=rwc".to_string()),
            upload_dir: PathBuf::from(
                env::var("UPLOAD_DIR").unwrap_or_else(|_| "static/uploads".to_string()),
            ),
            demo_dir: PathBuf::from(
                env::var("DEMO_DIR").unwrap_or_else(|_| "static/demos".to_string()),
            ),
            frontend_dist_dir: PathBuf::from(
                env::var("FRONTEND_DIST_DIR").unwrap_or_else(|_| "frontend/dist".to_string()),
            ),
            templates_dir: PathBuf::from(
                env::var("TEMPLATES_DIR").unwrap_or_else(|_| "templates".to_string()),
            ),
            typst_dir: PathBuf::from(
                env::var("TYPST_DIR").unwrap_or_else(|_| "typst".to_string()),
            ),
            typst_bin: env::var("TYPST_BIN").unwrap_or_else(|_| "typst".to_string()),
            openrouter_api_key: env::var("OPENROUTER_API_KEY").unwrap_or_default(),
        }
    }
}
