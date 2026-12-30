use minijinja::{path_loader, Environment, Value};
use std::path::Path;

pub fn build_template_env(templates_dir: &Path) -> Environment<'static> {
    let mut env = Environment::new();
    env.set_loader(path_loader(templates_dir));

    // Register Flask-compatible url_for() helper so existing templates work cleanly
    env.add_function("url_for", url_for_fn);

    // Custom filters matching app.py / Jinja2 built-ins
    env.add_filter("country_flag", country_code_to_flag);
    env.add_filter("format_datetime", format_datetime_str);
    env.add_filter("time_ago", time_ago_str);
    env.add_filter("nl2br", |s: String| s.replace('\n', "<br>"));
    env.add_filter("striptags", strip_html_tags);

    // Default helper returning empty list when flashes aren't injected into context
    env.add_function("get_flashed_messages", |_kwargs: Option<minijinja::value::Kwargs>| -> Vec<Value> {
        Vec::new()
    });

    env
}

fn url_for_fn(endpoint: String, kwargs: minijinja::value::Kwargs) -> String {
    let get_str = |key: &str| -> Option<String> {
        kwargs.get::<Value>(key).ok().and_then(|v| {
            if v.is_none() || v.is_undefined() {
                None
            } else {
                Some(v.to_string())
            }
        })
    };

    match endpoint.as_str() {
        "index" => "/".to_string(),
        "static" => {
            let file = get_str("filename").unwrap_or_default();
            format!("/static/{file}")
        }
        "favicon" => "/favicon.ico".to_string(),
        "download_resume" => "/download_resume".to_string(),
        "login" => "/login".to_string(),
        "logout" => "/logout".to_string(),
        "admin_dashboard" => "/admin".to_string(),
        "admin_analytics" => "/admin/analytics".to_string(),
        "reclassify_analytics" => "/admin/analytics/reclassify".to_string(),
        "export_analytics" => "/admin/analytics/export".to_string(),
        "clear_analytics" => "/admin/analytics/clear".to_string(),
        "admin_server" => "/admin/server".to_string(),
        "refresh_ai_knowledge" => "/admin/refresh-ai-knowledge".to_string(),
        "admin_ai_settings" => "/admin/ai-settings".to_string(),
        "reset_ai_usage" => "/admin/ai-settings/reset".to_string(),
        "test_ai_connection" => "/admin/ai-settings/test".to_string(),
        "ai_resume_start" => "/admin/ai-resume".to_string(),
        "ai_resume_build" => "/admin/ai-resume/build".to_string(),
        "ai_resume_preview_live" => "/admin/ai-resume/preview-live".to_string(),
        "ai_resume_generate" => "/admin/ai-resume/generate".to_string(),
        "ai_cover_letter_generate" => "/admin/ai-resume/cover-letter-pdf".to_string(),
        "manual_resume_builder" => "/admin/manual-builder".to_string(),
        "generate_about_me" => "/admin/ai/generate-about-me".to_string(),
        "admin_resume_templates" => "/admin/resume-templates".to_string(),
        "admin_resume_template_preview" => {
            format!("/admin/resume-templates/preview/{}", get_str("template_key").unwrap_or_default())
        }
        "admin_projects_list" => "/admin/projects".to_string(),
        "new_project" => "/admin/projects/new".to_string(),
        "edit_project" => format!("/admin/projects/edit/{}", get_str("id").unwrap_or_default()),
        "delete_project" => format!("/admin/project/delete/{}", get_str("id").unwrap_or_default()),
        "admin_resume_list" => "/admin/resume".to_string(),
        "new_resume_item" => "/admin/resume/new".to_string(),
        "edit_resume_item" => format!("/admin/resume/edit/{}", get_str("id").unwrap_or_default()),
        "delete_resume_item" => format!("/admin/resume/delete/{}", get_str("id").unwrap_or_default()),
        "admin_skills" => "/admin/skills".to_string(),
        "delete_skill" => format!("/admin/skills/delete/{}", get_str("id").unwrap_or_default()),
        "reorder_items" => "/admin/reorder".to_string(),
        "edit_profile" => "/admin/profile".to_string(),
        "admin_account" => "/admin/account".to_string(),
        "admin_demos" => "/admin/demos".to_string(),
        "toggle_demo_active" => format!("/admin/demos/toggle/{}", get_str("id").unwrap_or_default()),
        "edit_demo" => format!("/admin/demos/edit/{}", get_str("id").unwrap_or_default()),
        "delete_demo" => format!("/admin/demos/delete/{}", get_str("id").unwrap_or_default()),
        "serve_demo" => {
            let slug = get_str("slug").unwrap_or_default();
            match get_str("filename") {
                Some(f) => format!("/demo/{slug}/{f}"),
                None => format!("/demo/{slug}"),
            }
        }
        "blog_list" => "/blog".to_string(),
        "blog_post" => format!("/blog/{}", get_str("slug").unwrap_or_default()),
        "admin_blog_list" => "/admin/blog".to_string(),
        "new_blog_post" => "/admin/blog/new".to_string(),
        "edit_blog_post" => format!("/admin/blog/edit/{}", get_str("id").unwrap_or_default()),
        "delete_blog_post" => format!("/admin/blog/delete/{}", get_str("id").unwrap_or_default()),
        "tutorials_list" => "/tutorials".to_string(),
        "tutorial_topic_detail" => format!("/tutorials/{}", get_str("topic_slug").unwrap_or_default()),
        "tutorial_lesson_view" => format!(
            "/tutorials/{}/{}",
            get_str("topic_slug").unwrap_or_default(),
            get_str("lesson_slug").unwrap_or_default()
        ),
        "admin_tutorial_topics" => "/admin/tutorials".to_string(),
        "new_tutorial_topic" => "/admin/tutorials/topic/new".to_string(),
        "edit_tutorial_topic" => format!("/admin/tutorials/topic/edit/{}", get_str("id").unwrap_or_default()),
        "delete_tutorial_topic" => format!("/admin/tutorials/topic/delete/{}", get_str("id").unwrap_or_default()),
        "admin_tutorial_lessons" => format!("/admin/tutorials/topic/{}/lessons", get_str("topic_id").unwrap_or_default()),
        "new_tutorial_lesson" => format!("/admin/tutorials/topic/{}/lesson/new", get_str("topic_id").unwrap_or_default()),
        "edit_tutorial_lesson" => format!("/admin/tutorials/lesson/edit/{}", get_str("id").unwrap_or_default()),
        "delete_tutorial_lesson" => format!("/admin/tutorials/lesson/delete/{}", get_str("id").unwrap_or_default()),
        "reorder_tutorial_lessons" => "/admin/tutorials/reorder-lessons".to_string(),
        "sitemap" => "/sitemap.xml".to_string(),
        "robots" => "/robots.txt".to_string(),
        _ => format!("/{endpoint}"),
    }
}

pub fn country_code_to_flag(code: String) -> String {
    let trimmed = code.trim().to_uppercase();
    if trimmed.len() != 2 || trimmed == "XX" || trimmed == "LA" {
        return "🌐".to_string();
    }
    let bytes = trimmed.as_bytes();
    if !bytes[0].is_ascii_alphabetic() || !bytes[1].is_ascii_alphabetic() {
        return "🌐".to_string();
    }
    let c1 = char::from_u32(bytes[0] as u32 + 127397).unwrap_or(' ');
    let c2 = char::from_u32(bytes[1] as u32 + 127397).unwrap_or(' ');
    format!("{c1}{c2}")
}

fn format_datetime_str(dt: String) -> String {
    dt.replace('T', " ").chars().take(19).collect()
}

fn time_ago_str(dt: String) -> String {
    let clean = dt.replace('T', " ");
    let parsed = chrono::NaiveDateTime::parse_from_str(
        clean.chars().take(19).collect::<String>().as_str(),
        "%Y-%m-%d %H:%M:%S",
    );
    let Ok(naive) = parsed else {
        return dt;
    };
    let now = chrono::Utc::now().naive_utc();
    let secs = (now - naive).num_seconds().max(0);
    if secs < 60 {
        "Just now".to_string()
    } else if secs < 3600 {
        format!("{}m ago", secs / 60)
    } else if secs < 86400 {
        format!("{}h ago", secs / 3600)
    } else {
        format!("{}d ago", secs / 86400)
    }
}

fn strip_html_tags(input: Option<String>) -> String {
    let raw = input.unwrap_or_default();
    let mut out = String::with_capacity(raw.len());
    let mut in_tag = false;
    for ch in raw.chars() {
        match ch {
            '<' => in_tag = true,
            '>' => in_tag = false,
            _ if !in_tag => out.push(ch),
            _ => {}
        }
    }
    out.replace("&nbsp;", " ")
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .trim()
        .to_string()
}
