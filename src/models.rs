use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Admin {
    pub id: i64,
    pub username: String,
    pub password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, Default)]
pub struct Profile {
    pub id: i64,
    pub full_name: Option<String>,
    pub contact_info: Option<String>,
    pub mobile: Option<String>,
    pub email: Option<String>,
    pub github: Option<String>,
    pub linkedin: Option<String>,
    pub twitter: Option<String>,
    pub telegram: Option<String>,
    pub youtube: Option<String>,
    pub show_mobile: Option<bool>,
    pub show_email: Option<bool>,
    pub show_github: Option<bool>,
    pub show_linkedin: Option<bool>,
    pub show_twitter: Option<bool>,
    pub show_telegram: Option<bool>,
    pub show_whatsapp: Option<bool>,
    pub show_youtube: Option<bool>,
    pub address: Option<String>,
    pub about_me: Option<String>,
    pub interests: Option<String>,
    pub personality: Option<String>,
    pub hobbies: Option<String>,
    pub profile_pic: Option<String>,
    pub favicon: Option<String>,
    pub resume_template: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ResumeItem {
    pub id: i64,
    pub category: Option<String>,
    pub title: Option<String>,
    pub organization: Option<String>,
    pub duration: Option<String>,
    pub description: Option<String>,
    #[sqlx(rename = "order")]
    pub order: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Project {
    pub id: i64,
    pub title: Option<String>,
    pub status: Option<String>,
    pub short_description: Option<String>,
    pub full_content: Option<String>,
    pub github_link: Option<String>,
    pub video_link: Option<String>,
    pub live_link: Option<String>,
    pub tags: Option<String>,
    pub media_file: Option<String>,
    #[sqlx(rename = "order")]
    pub order: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Skill {
    pub id: i64,
    pub name: Option<String>,
    pub level: Option<i64>,
    #[sqlx(rename = "order")]
    pub order: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct AiSettings {
    pub id: i64,
    pub provider_name: Option<String>,
    pub api_url: Option<String>,
    pub api_key: Option<String>,
    pub model_name: Option<String>,
    pub enable_reasoning: Option<bool>,
    pub max_chat_requests: Option<i64>,
    pub used_chat_requests: Option<i64>,
    pub resume_provider_name: Option<String>,
    pub resume_api_url: Option<String>,
    pub resume_api_key: Option<String>,
    pub resume_model_name: Option<String>,
    pub resume_enable_reasoning: Option<bool>,
    pub max_resume_requests: Option<i64>,
    pub used_resume_requests: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DemoSite {
    pub id: i64,
    pub title: Option<String>,
    pub slug: Option<String>,
    pub description: Option<String>,
    pub cover_image: Option<String>,
    pub media_file: Option<String>,
    pub is_active: Option<bool>,
    #[sqlx(rename = "order")]
    pub order: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct PageVisit {
    pub id: i64,
    pub ip_address: Option<String>,
    pub country: Option<String>,
    pub country_code: Option<String>,
    pub city: Option<String>,
    pub isp: Option<String>,
    pub path: Option<String>,
    pub page_title: Option<String>,
    pub referrer: Option<String>,
    pub referrer_domain: Option<String>,
    pub user_agent: Option<String>,
    pub device_type: Option<String>,
    pub browser: Option<String>,
    pub os: Option<String>,
    pub is_bot: Option<bool>,
    pub visitor_hash: Option<String>,
    pub timestamp: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct BlogPost {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub content: String,
    pub excerpt: Option<String>,
    pub cover_image: Option<String>,
    pub created_at: Option<String>,
    pub is_published: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct TutorialTopic {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub description: Option<String>,
    pub icon: Option<String>,
    pub cover_image: Option<String>,
    #[sqlx(rename = "order")]
    pub order: Option<i64>,
    pub is_published: Option<bool>,
    pub created_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct TutorialLesson {
    pub id: i64,
    pub topic_id: i64,
    pub title: String,
    pub slug: String,
    pub summary: Option<String>,
    pub content: String,
    #[sqlx(rename = "order")]
    pub order: Option<i64>,
    pub estimated_read_time: Option<String>,
    pub is_published: Option<bool>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct ResumeTemplateInfo {
    pub key: &'static str,
    pub name: &'static str,
    pub description: &'static str,
    pub badge: &'static str,
    pub typst_file: &'static str,
}

pub const RESUME_TEMPLATES: &[ResumeTemplateInfo] = &[
    ResumeTemplateInfo {
        key: "modern",
        name: "Modern Executive",
        description: "Clean single-column layout with crisp blue accents and balanced hierarchy.",
        badge: "Default",
        typst_file: "resume_modern.typ",
    },
    ResumeTemplateInfo {
        key: "emerald",
        name: "Emerald Tech",
        description: "Modern engineering CV with emerald section accents and high readability.",
        badge: "Tech",
        typst_file: "resume_emerald.typ",
    },
    ResumeTemplateInfo {
        key: "ivy",
        name: "Ivy Academic",
        description: "Classic serif academic CV ideal for research, papers, and graduate roles.",
        badge: "Academic",
        typst_file: "resume_ivy.typ",
    },
    ResumeTemplateInfo {
        key: "minimal",
        name: "Minimal Swiss",
        description: "Ultra-clean monochrome ATS-friendly layout focused purely on signal.",
        badge: "ATS",
        typst_file: "resume_minimal.typ",
    },
];

pub fn find_resume_template(key: &str) -> &'static ResumeTemplateInfo {
    RESUME_TEMPLATES
        .iter()
        .find(|t| t.key == key)
        .unwrap_or(&RESUME_TEMPLATES[0])
}
