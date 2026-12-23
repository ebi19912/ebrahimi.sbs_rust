use anyhow::Result;
use sqlx::sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions, SqliteSynchronous};
use sqlx::{Row, SqlitePool};
use std::str::FromStr;
use std::time::Duration;
use tracing::info;

use crate::config::AppConfig;

pub async fn init_db(config: &AppConfig) -> Result<SqlitePool> {
    if let Some(parent) = config
        .database_url
        .strip_prefix("sqlite://")
        .and_then(|s| s.split('?').next())
        .and_then(|p| std::path::Path::new(p).parent())
    {
        if !parent.as_os_str().is_empty() {
            tokio::fs::create_dir_all(parent).await?;
        }
    }

    let opts = SqliteConnectOptions::from_str(&config.database_url)?
        .create_if_missing(true)
        .journal_mode(SqliteJournalMode::Wal)
        .synchronous(SqliteSynchronous::Normal)
        .busy_timeout(Duration::from_secs(10));

    let pool = SqlitePoolOptions::new()
        .max_connections(8)
        .connect_with(opts)
        .await?;

    run_schema(&pool, config).await?;
    Ok(pool)
}

async fn run_schema(pool: &SqlitePool, config: &AppConfig) -> Result<()> {
    // Tables match the existing Flask/SQLAlchemy SQLite schema 100%
    let statements = [
        r#"CREATE TABLE IF NOT EXISTS admin (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username VARCHAR(50) NOT NULL UNIQUE,
            password VARCHAR(100) NOT NULL
        )"#,
        r#"CREATE TABLE IF NOT EXISTS profile (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name VARCHAR(100),
            contact_info TEXT,
            mobile VARCHAR(50),
            email VARCHAR(100),
            github VARCHAR(200),
            linkedin VARCHAR(200),
            twitter VARCHAR(200),
            telegram VARCHAR(200),
            youtube VARCHAR(200),
            show_mobile BOOLEAN DEFAULT 1,
            show_email BOOLEAN DEFAULT 1,
            show_github BOOLEAN DEFAULT 1,
            show_linkedin BOOLEAN DEFAULT 1,
            show_twitter BOOLEAN DEFAULT 1,
            show_telegram BOOLEAN DEFAULT 1,
            show_whatsapp BOOLEAN DEFAULT 1,
            show_youtube BOOLEAN DEFAULT 1,
            address VARCHAR(200),
            about_me TEXT,
            interests TEXT,
            personality TEXT,
            hobbies TEXT,
            profile_pic VARCHAR(100),
            favicon VARCHAR(100),
            resume_template VARCHAR(50) DEFAULT 'modern'
        )"#,
        r#"CREATE TABLE IF NOT EXISTS resume_item (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category VARCHAR(50),
            title VARCHAR(200),
            organization VARCHAR(200),
            duration VARCHAR(100),
            description TEXT,
            "order" INTEGER DEFAULT 0
        )"#,
        r#"CREATE TABLE IF NOT EXISTS project (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(200),
            status VARCHAR(20),
            short_description TEXT,
            full_content TEXT,
            github_link VARCHAR(200),
            video_link VARCHAR(200),
            live_link VARCHAR(200),
            tags VARCHAR(200),
            media_file VARCHAR(200),
            "order" INTEGER DEFAULT 0
        )"#,
        r#"CREATE TABLE IF NOT EXISTS skill (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(50),
            level INTEGER,
            "order" INTEGER DEFAULT 0
        )"#,
        r#"CREATE TABLE IF NOT EXISTS ai_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            provider_name VARCHAR(100) DEFAULT 'OpenRouter',
            api_url VARCHAR(200) DEFAULT 'https://openrouter.ai/api/v1/chat/completions',
            api_key VARCHAR(200) DEFAULT '',
            model_name VARCHAR(100) DEFAULT 'openrouter/free',
            enable_reasoning BOOLEAN DEFAULT 1,
            max_chat_requests INTEGER DEFAULT 50,
            used_chat_requests INTEGER DEFAULT 0,
            resume_provider_name VARCHAR(100) DEFAULT 'OpenRouter',
            resume_api_url VARCHAR(200) DEFAULT 'https://openrouter.ai/api/v1/chat/completions',
            resume_api_key VARCHAR(200) DEFAULT '',
            resume_model_name VARCHAR(100) DEFAULT 'google/gemini-2.0-flash-001',
            resume_enable_reasoning BOOLEAN DEFAULT 0,
            max_resume_requests INTEGER DEFAULT 10,
            used_resume_requests INTEGER DEFAULT 0
        )"#,
        r#"CREATE TABLE IF NOT EXISTS demo_site (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(200),
            slug VARCHAR(200) UNIQUE,
            description TEXT,
            cover_image VARCHAR(100),
            media_file VARCHAR(200),
            is_active BOOLEAN DEFAULT 1,
            "order" INTEGER DEFAULT 0
        )"#,
        r#"CREATE TABLE IF NOT EXISTS page_visits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ip_address VARCHAR(64),
            country VARCHAR(100) DEFAULT 'Unknown',
            country_code VARCHAR(10) DEFAULT 'XX',
            city VARCHAR(100) DEFAULT 'Unknown',
            isp VARCHAR(200) DEFAULT '',
            path VARCHAR(500),
            page_title VARCHAR(200) DEFAULT '',
            referrer VARCHAR(1000) DEFAULT '',
            referrer_domain VARCHAR(200) DEFAULT 'Direct',
            user_agent VARCHAR(500) DEFAULT '',
            device_type VARCHAR(50) DEFAULT 'Desktop',
            browser VARCHAR(100) DEFAULT 'Other',
            os VARCHAR(100) DEFAULT 'Other',
            is_bot BOOLEAN DEFAULT 0,
            visitor_hash VARCHAR(64),
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )"#,
        r#"CREATE INDEX IF NOT EXISTS idx_page_visits_ip ON page_visits(ip_address)"#,
        r#"CREATE INDEX IF NOT EXISTS idx_page_visits_path ON page_visits(path)"#,
        r#"CREATE INDEX IF NOT EXISTS idx_page_visits_hash ON page_visits(visitor_hash)"#,
        r#"CREATE INDEX IF NOT EXISTS idx_page_visits_ts ON page_visits(timestamp)"#,
        r#"CREATE TABLE IF NOT EXISTS blog_post (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(250) NOT NULL,
            slug VARCHAR(250) NOT NULL UNIQUE,
            content TEXT NOT NULL,
            excerpt TEXT,
            cover_image VARCHAR(200),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            is_published BOOLEAN DEFAULT 1
        )"#,
        r#"CREATE TABLE IF NOT EXISTS tutorial_topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(250) NOT NULL,
            slug VARCHAR(250) NOT NULL UNIQUE,
            description TEXT,
            icon VARCHAR(100) DEFAULT 'bi-journal-code',
            cover_image VARCHAR(200),
            "order" INTEGER DEFAULT 0,
            is_published BOOLEAN DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )"#,
        r#"CREATE TABLE IF NOT EXISTS tutorial_lessons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id INTEGER NOT NULL REFERENCES tutorial_topics(id) ON DELETE CASCADE,
            title VARCHAR(250) NOT NULL,
            slug VARCHAR(250) NOT NULL,
            summary TEXT,
            content TEXT NOT NULL,
            "order" INTEGER DEFAULT 0,
            estimated_read_time VARCHAR(50) DEFAULT '5 min',
            is_published BOOLEAN DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(topic_id, slug)
        )"#,
        // Lightweight RAG replacement for PyTorch + ChromaDB: SQLite FTS5 + BM25
        r#"CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_fts USING fts5(
            source,
            doc_type,
            content,
            tokenize='porter unicode61'
        )"#,
    ];

    for sql in statements {
        sqlx::query(sql).execute(pool).await?;
    }

    // Safe column auto-migrations for older database.db files
    ensure_column(pool, "profile", "resume_template", "VARCHAR(50) DEFAULT 'modern'").await?;
    ensure_column(pool, "ai_settings", "resume_provider_name", "VARCHAR(100) DEFAULT 'OpenRouter'").await?;
    ensure_column(pool, "ai_settings", "resume_api_url", "VARCHAR(200) DEFAULT 'https://openrouter.ai/api/v1/chat/completions'").await?;
    ensure_column(pool, "ai_settings", "resume_api_key", "VARCHAR(200) DEFAULT ''").await?;
    ensure_column(pool, "ai_settings", "resume_model_name", "VARCHAR(100) DEFAULT 'google/gemini-2.0-flash-001'").await?;
    ensure_column(pool, "ai_settings", "resume_enable_reasoning", "BOOLEAN DEFAULT 0").await?;

    // Seed default admin if none exists
    let admin_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM admin")
        .fetch_one(pool)
        .await?;
    if admin_count == 0 {
        let hashed = bcrypt::hash("123", bcrypt::DEFAULT_COST)?;
        sqlx::query("INSERT INTO admin (username, password) VALUES (?, ?)")
            .bind("admin")
            .bind(hashed)
            .execute(pool)
            .await?;
        info!("Initialized default admin user ('admin' / '123'). Change password after login!");
    }

    // Seed default AI settings if none exists
    let ai_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM ai_settings")
        .fetch_one(pool)
        .await?;
    if ai_count == 0 {
        sqlx::query(
            "INSERT INTO ai_settings (provider_name, api_url, api_key, model_name, enable_reasoning, max_chat_requests, used_chat_requests, max_resume_requests, used_resume_requests)
             VALUES ('OpenRouter', 'https://openrouter.ai/api/v1/chat/completions', ?, 'openrouter/free', 1, 50, 0, 10, 0)"
        )
        .bind(&config.openrouter_api_key)
        .execute(pool)
        .await?;
    }

    Ok(())
}

async fn ensure_column(pool: &SqlitePool, table: &str, column: &str, def: &str) -> Result<()> {
    let rows = sqlx::query(&format!("PRAGMA table_info({table})"))
        .fetch_all(pool)
        .await?;
    let exists = rows.iter().any(|r| {
        let name: String = r.get("name");
        name == column
    });
    if !exists {
        sqlx::query(&format!("ALTER TABLE {table} ADD COLUMN {column} {def}"))
            .execute(pool)
            .await?;
        info!("Added missing column {table}.{column}");
    }
    Ok(())
}
