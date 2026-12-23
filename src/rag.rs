use anyhow::Result;
use sqlx::{Row, SqlitePool};
use tracing::info;

use crate::models::{Profile, Project, ResumeItem, Skill};

/// Rebuilds the SQLite FTS5 knowledge index from profile, skills, projects, and resume items.
/// Replaces the heavy PyTorch + ChromaDB pipeline with instant, zero-RAM BM25 search.
pub async fn rebuild_knowledge_index(pool: &SqlitePool) -> Result<usize> {
    let mut docs: Vec<(String, String, String)> = Vec::new();

    if let Some(profile) = sqlx::query_as::<_, Profile>("SELECT * FROM profile LIMIT 1")
        .fetch_optional(pool)
        .await?
    {
        let content = format!(
            "Candidate Profile:\nName: {}\nLocation: {}\nAbout: {}\nContact: {}\nEmail: {}\nGitHub: {}\nLinkedIn: {}",
            profile.full_name.unwrap_or_default(),
            profile.address.unwrap_or_default(),
            profile.about_me.unwrap_or_default(),
            profile.contact_info.unwrap_or_default(),
            profile.email.unwrap_or_default(),
            profile.github.unwrap_or_default(),
            profile.linkedin.unwrap_or_default(),
        );
        docs.push(("Profile".to_string(), "bio".to_string(), content));
    }

    let skills = sqlx::query_as::<_, Skill>(r#"SELECT * FROM skill ORDER BY "order" ASC"#)
        .fetch_all(pool)
        .await?;
    if !skills.is_empty() {
        let list: Vec<String> = skills
            .iter()
            .filter_map(|s| s.name.as_deref().map(|n| n.to_string()))
            .collect();
        docs.push((
            "Skills List".to_string(),
            "skill".to_string(),
            format!("Technical Skills and Expertise:\n{}", list.join(", ")),
        ));
    }

    let projects = sqlx::query_as::<_, Project>(r#"SELECT * FROM project ORDER BY "order" ASC"#)
        .fetch_all(pool)
        .await?;
    for p in projects {
        let content = format!(
            "Project Title: {}\nStatus: {}\nTags: {}\nSummary: {}\nFull Details: {}\nLinks: GitHub: {}, Live: {}, Video: {}",
            p.title.clone().unwrap_or_default(),
            p.status.unwrap_or_default(),
            p.tags.unwrap_or_default(),
            p.short_description.unwrap_or_default(),
            p.full_content.unwrap_or_default(),
            p.github_link.unwrap_or_default(),
            p.live_link.unwrap_or_default(),
            p.video_link.unwrap_or_default(),
        );
        docs.push((
            p.title.unwrap_or_else(|| "Project".to_string()),
            "project".to_string(),
            content,
        ));
    }

    let items = sqlx::query_as::<_, ResumeItem>(r#"SELECT * FROM resume_item ORDER BY "order" ASC"#)
        .fetch_all(pool)
        .await?;
    for item in items {
        let content = format!(
            "Resume Item ({}):\nTitle: {}\nOrganization: {}\nDate/Duration: {}\nDescription: {}",
            item.category.unwrap_or_default(),
            item.title.clone().unwrap_or_default(),
            item.organization.unwrap_or_default(),
            item.duration.unwrap_or_default(),
            item.description.unwrap_or_default(),
        );
        docs.push((
            item.title.unwrap_or_else(|| "Resume".to_string()),
            "experience".to_string(),
            content,
        ));
    }

    let mut tx = pool.begin().await?;
    sqlx::query("DELETE FROM knowledge_fts").execute(&mut *tx).await?;
    for (source, doc_type, content) in &docs {
        sqlx::query("INSERT INTO knowledge_fts (source, doc_type, content) VALUES (?, ?, ?)")
            .bind(source)
            .bind(doc_type)
            .bind(content)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;

    info!("FTS5 RAG knowledge index updated with {} documents.", docs.len());
    Ok(docs.len())
}

/// Searches the FTS5 index using BM25 ranking.
/// Falls back to returning the top documents if the query has no matching tokens.
pub async fn get_relevant_context(pool: &SqlitePool, query: &str, k: usize) -> Result<String> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM knowledge_fts")
        .fetch_one(pool)
        .await?;
    if total == 0 {
        let _ = rebuild_knowledge_index(pool).await?;
    }

    let tokens: Vec<String> = query
        .split(|c: char| !c.is_alphanumeric())
        .filter(|t| t.len() >= 2)
        .map(|t| format!("\"{}\"*", t.to_lowercase()))
        .collect();

    let mut results: Vec<String> = Vec::new();
    if !tokens.is_empty() {
        let fts_query = tokens.join(" OR ");
        let rows = sqlx::query(
            "SELECT content FROM knowledge_fts WHERE knowledge_fts MATCH ? ORDER BY bm25(knowledge_fts) LIMIT ?"
        )
        .bind(&fts_query)
        .bind(k as i64)
        .fetch_all(pool)
        .await;

        if let Ok(rows) = rows {
            for r in rows {
                results.push(r.get("content"));
            }
        }
    }

    if results.is_empty() {
        let rows = sqlx::query("SELECT content FROM knowledge_fts LIMIT ?")
            .bind(k as i64)
            .fetch_all(pool)
            .await?;
        for r in rows {
            results.push(r.get("content"));
        }
    }

    Ok(results.join("\n\n---\n\n"))
}
