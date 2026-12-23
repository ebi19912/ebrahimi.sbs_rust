use anyhow::{anyhow, Result};
use serde_json::{json, Value};
use sqlx::SqlitePool;
use std::time::Duration;
use tracing::info;

use crate::config::AppConfig;
use crate::models::{AiSettings, Profile, Project, ResumeItem, Skill};

pub async fn get_ai_settings(pool: &SqlitePool, config: &AppConfig) -> Result<AiSettings> {
    if let Some(s) = sqlx::query_as::<_, AiSettings>("SELECT * FROM ai_settings LIMIT 1")
        .fetch_optional(pool)
        .await?
    {
        return Ok(s);
    }

    sqlx::query(
        "INSERT INTO ai_settings (provider_name, api_url, api_key, model_name, enable_reasoning, max_chat_requests, used_chat_requests, max_resume_requests, used_resume_requests)
         VALUES ('OpenRouter', 'https://openrouter.ai/api/v1/chat/completions', ?, 'openrouter/free', 1, 50, 0, 10, 0)"
    )
    .bind(&config.openrouter_api_key)
    .execute(pool)
    .await?;

    let s = sqlx::query_as::<_, AiSettings>("SELECT * FROM ai_settings LIMIT 1")
        .fetch_one(pool)
        .await?;
    Ok(s)
}

pub async fn ask_ai(
    pool: &SqlitePool,
    config: &AppConfig,
    http: &reqwest::Client,
    system_prompt: &str,
    user_prompt: &str,
    json_mode: bool,
    context_type: &str,
) -> Result<String> {
    let settings = get_ai_settings(pool, config).await?;

    let (provider_name, api_url, api_key, model_name, enable_reasoning, temperature) =
        if context_type == "resume" {
            let used = settings.used_resume_requests.unwrap_or(0);
            let max = settings.max_resume_requests.unwrap_or(10);
            if used >= max {
                return Err(anyhow!(
                    "AI quota limit reached for Resume Strategist. Reset or increase limits in Admin > AI Settings."
                ));
            }
            (
                settings
                    .resume_provider_name
                    .or(settings.provider_name)
                    .unwrap_or_else(|| "OpenRouter".to_string()),
                settings
                    .resume_api_url
                    .or(settings.api_url)
                    .unwrap_or_else(|| "https://openrouter.ai/api/v1/chat/completions".to_string()),
                settings
                    .resume_api_key
                    .filter(|k| !k.trim().is_empty())
                    .or(settings.api_key)
                    .unwrap_or_else(|| config.openrouter_api_key.clone())
                    .trim()
                    .to_string(),
                settings
                    .resume_model_name
                    .unwrap_or_else(|| "google/gemini-2.0-flash-001".to_string()),
                settings.resume_enable_reasoning.unwrap_or(false),
                0.2f64,
            )
        } else {
            let used = settings.used_chat_requests.unwrap_or(0);
            let max = settings.max_chat_requests.unwrap_or(50);
            if used >= max {
                return Ok("Oops! My AI brain needs a little coffee break. The daily chat quota has been reached, but feel free to explore my portfolio and reach out via email!".to_string());
            }
            (
                settings
                    .provider_name
                    .unwrap_or_else(|| "OpenRouter".to_string()),
                settings
                    .api_url
                    .unwrap_or_else(|| "https://openrouter.ai/api/v1/chat/completions".to_string()),
                settings
                    .api_key
                    .filter(|k| !k.trim().is_empty())
                    .unwrap_or_else(|| config.openrouter_api_key.clone())
                    .trim()
                    .to_string(),
                settings
                    .model_name
                    .unwrap_or_else(|| "openrouter/free".to_string()),
                settings.enable_reasoning.unwrap_or(true),
                0.4f64,
            )
        };

    if api_key.is_empty() {
        let target = if context_type == "resume" {
            "AI Resume Strategist"
        } else {
            "Website Chatbot"
        };
        return Err(anyhow!(
            "{target} API Key is missing! Please configure your API key in Admin > AI Settings."
        ));
    }

    info!("Connecting to AI [{context_type}]: {model_name} via {provider_name}...");

    let mut payload = json!({
        "model": model_name,
        "messages": [
            { "role": "system", "content": system_prompt },
            { "role": "user", "content": user_prompt }
        ],
        "temperature": temperature,
        "max_tokens": 3000
    });

    if json_mode {
        payload["response_format"] = json!({ "type": "json_object" });
    }
    if enable_reasoning && !json_mode {
        payload["reasoning"] = json!({ "enabled": true });
    }

    let resp = http
        .post(&api_url)
        .timeout(Duration::from_secs(90))
        .header("Authorization", format!("Bearer {api_key}"))
        .header("Content-Type", "application/json")
        .header("HTTP-Referer", &config.base_url)
        .header("X-Title", format!("Portfolio {context_type}"))
        .json(&payload)
        .send()
        .await
        .map_err(|e| anyhow!("Network error connecting to AI API: {e}"))?;

    let status = resp.status();
    let text = resp.text().await.unwrap_or_default();

    if !status.is_success() {
        let msg = serde_json::from_str::<Value>(&text)
            .ok()
            .and_then(|v| {
                v.get("error").and_then(|e| {
                    e.get("message")
                        .and_then(|m| m.as_str())
                        .or_else(|| e.as_str())
                        .map(|s| s.to_string())
                })
            })
            .unwrap_or_else(|| text.chars().take(200).collect());

        return Err(match status.as_u16() {
            401 => anyhow!("AI API Key Unauthorized ({msg}). Please check your API Key in Admin > AI Settings."),
            402 => anyhow!("AI Provider Credit Limit ({msg}). Please check your OpenRouter credits or switch to a free model."),
            429 => anyhow!("AI Rate Limited ({msg}). Please wait a few seconds and try again."),
            _ => anyhow!("AI Provider Error (HTTP {status}): {msg}"),
        });
    }

    let data: Value = serde_json::from_str(&text)
        .map_err(|e| anyhow!("Invalid JSON from AI provider: {e}"))?;
    let content = data["choices"][0]["message"]["content"]
        .as_str()
        .unwrap_or("")
        .to_string();
    if content.is_empty() {
        return Err(anyhow!("Empty response received from AI model."));
    }

    if context_type == "chat" {
        sqlx::query("UPDATE ai_settings SET used_chat_requests = COALESCE(used_chat_requests, 0) + 1 WHERE id = ?")
            .bind(settings.id)
            .execute(pool)
            .await?;
    } else if context_type == "resume" {
        sqlx::query("UPDATE ai_settings SET used_resume_requests = COALESCE(used_resume_requests, 0) + 1 WHERE id = ?")
            .bind(settings.id)
            .execute(pool)
            .await?;
    }

    Ok(content)
}

pub async fn get_structured_data_for_ai(pool: &SqlitePool) -> Result<Value> {
    let profile = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(pool)
        .await?;
    let projects = sqlx::query_as::<_, Project>(r#"SELECT * FROM project ORDER BY "order" ASC"#)
        .fetch_all(pool)
        .await?;
    let items = sqlx::query_as::<_, ResumeItem>(r#"SELECT * FROM resume_item ORDER BY "order" ASC"#)
        .fetch_all(pool)
        .await?;
    let skills = sqlx::query_as::<_, Skill>(r#"SELECT * FROM skill ORDER BY "order" ASC"#)
        .fetch_all(pool)
        .await?;

    Ok(json!({
        "profile": {
            "name": profile.as_ref().and_then(|p| p.full_name.clone()).unwrap_or_default(),
            "about": profile.as_ref().and_then(|p| p.about_me.clone()).unwrap_or_default(),
            "location": profile.as_ref().and_then(|p| p.address.clone()).unwrap_or_default(),
        },
        "skills": skills.iter().map(|s| json!({
            "id": s.id,
            "name": s.name,
            "level": s.level
        })).collect::<Vec<_>>(),
        "projects": projects.iter().map(|p| json!({
            "id": p.id,
            "title": p.title,
            "status": p.status,
            "short_description": p.short_description,
            "full_content": p.full_content,
            "tags": p.tags,
        })).collect::<Vec<_>>(),
        "experience": items.iter().filter(|i| i.category.as_deref() == Some("work")).map(|i| json!({
            "id": i.id, "title": i.title, "organization": i.organization, "duration": i.duration, "description": i.description
        })).collect::<Vec<_>>(),
        "education": items.iter().filter(|i| i.category.as_deref() == Some("education")).map(|i| json!({
            "id": i.id, "title": i.title, "organization": i.organization, "duration": i.duration, "description": i.description
        })).collect::<Vec<_>>(),
        "honors": items.iter().filter(|i| i.category.as_deref() == Some("honor")).map(|i| json!({
            "id": i.id, "title": i.title, "organization": i.organization, "duration": i.duration, "description": i.description
        })).collect::<Vec<_>>(),
        "papers": items.iter().filter(|i| i.category.as_deref() == Some("paper")).map(|i| json!({
            "id": i.id, "title": i.title, "organization": i.organization, "duration": i.duration, "description": i.description
        })).collect::<Vec<_>>(),
    }))
}
