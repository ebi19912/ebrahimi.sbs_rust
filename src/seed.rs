use anyhow::Result;
use sqlx::{Row, SqlitePool};
use tracing::info;

/// Idempotent content & typo cleanup migration applied on startup.
/// Safe to run against both fresh databases and migrated legacy `database.db` files.
pub async fn apply_checklist_updates(pool: &SqlitePool) -> Result<()> {
    // 1. Fix LinkedIn URL / contact_info typo & ensure consistent profile metadata
    sqlx::query(
        r#"UPDATE profile SET
           linkedin = 'https://www.linkedin.com/in/rouhalahebrahimi/',
           contact_info = REPLACE(COALESCE(contact_info, ''), 'rouhalah-ebrahimi', 'rouhalahebrahimi'),
           address = 'Yazd, Iran',
           mobile = COALESCE(NULLIF(mobile, ''), '+989134544469'),
           show_whatsapp = 1,
           show_mobile = 1"#,
    )
    .execute(pool)
    .await?;

    // 2. Fix known typos across tables
    let typo_fixes = [
        ("resume_item", "title", "HibrydCXR", "HybridCXR"),
        ("resume_item", "description", "HibrydCXR", "HybridCXR"),
        ("resume_item", "duration", "Peresent", "Present"),
        ("project", "title", "CoffeeSuit", "CoffeeSuite"),
        ("project", "title", "Coffe-Platform-AI", "Coffee-Platform-AI"),
        ("project", "short_description", "CoffeeSuit", "CoffeeSuite"),
        ("project", "short_description", "Coffe-Platform-AI", "Coffee-Platform-AI"),
        ("demo_site", "title", "Resturant", "Restaurant"),
        ("demo_site", "description", "Resturant", "Restaurant"),
    ];
    for (table, col, bad, good) in typo_fixes {
        let sql = format!("UPDATE {table} SET {col} = REPLACE({col}, ?, ?) WHERE {col} LIKE ?");
        let _ = sqlx::query(&sql)
            .bind(bad)
            .bind(good)
            .bind(format!("%{bad}%"))
            .execute(pool)
            .await;
    }

    // 3. Clean ugly demo slugs (%20, &, spaces)
    let slug_map = [
        ("aradgpt", "aradgpt-pro"),
        ("chestvision", "chestvision-ai"),
        ("ollama", "ollama-web-ui"),
        ("fintrend", "fintrend-ai"),
    ];
    if let Ok(rows) = sqlx::query("SELECT id, slug FROM demo_site").fetch_all(pool).await {
        for r in rows {
            let id: i64 = r.get("id");
            let slug: String = r.try_get("slug").unwrap_or_default();
            let low = slug.to_lowercase();
            if low.contains(' ') || low.contains("%20") || low.contains('&') {
                for (needle, clean) in slug_map {
                    if low.contains(needle) {
                        let _ = sqlx::query("UPDATE demo_site SET slug = ? WHERE id = ?")
                            .bind(clean)
                            .bind(id)
                            .execute(pool)
                            .await;
                        break;
                    }
                }
            }
        }
    }

    // 4. Ensure M.Sc. Education record has exact dates, supervisor, and achievements
    sqlx::query(
        r#"UPDATE resume_item SET
           title = TRIM(title),
           duration = 'Oct 2023 – Jan 2025',
           description = '<ul><li><strong>Academic Standing:</strong> Grade A+ (Top-Ranked Graduate in Department)</li><li><strong>Thesis Grade:</strong> 20/20 — <em>HybridCXR</em> (Supervisor: <strong>Dr. Mohsen Sardari Zarchi</strong>)</li><li><strong>Key Results:</strong> 14-class lung disease detection (&gt;92%), plant disease (99%), facial emotion recognition (98%), and general disease diagnosis (&gt;98%).</li></ul>'
           WHERE category = 'education' AND (title LIKE '%Master%' OR organization LIKE '%Meybod%')"#,
    )
    .execute(pool)
    .await?;

    // Clean any legacy "Ranked 1st" / "Ranked #1" wording in existing honor rows to "Top-Ranked Graduate"
    let _ = sqlx::query(
        r#"UPDATE resume_item SET
           title = REPLACE(REPLACE(title, 'Ranked #1', 'Top-Ranked'), 'Ranked 1st', 'Top-Ranked'),
           description = REPLACE(REPLACE(description, 'Ranked #1', 'Top-Ranked Graduate'), 'Ranked 1st', 'Top-Ranked Graduate')
           WHERE title LIKE '%Ranked #1%' OR title LIKE '%Ranked 1st%' OR description LIKE '%Ranked #1%' OR description LIKE '%Ranked 1st%'"#,
    )
    .execute(pool)
    .await;

    // Ensure B.Sc. Education record exists (critical for PhD applications)
    ensure_resume_item(
        pool,
        "education",
        "Bachelor of Science in Computer Software Engineering",
        "Elm o Honar Yazd University",
        "Sep 2008 – Feb 2013",
        "<ul><li><strong>Thesis:</strong> Industrial Edge Detection Using Computer Vision Techniques.</li><li><strong>Core Studies:</strong> Software Engineering, Data Structures, Algorithms, Database Management, and Object-Oriented Programming.</li></ul>",
    )
    .await?;

    // 5. Complete Wiley citation (with verified NIH benchmarks), AIMS 2025 conference paper & 2026 manuscript
    sqlx::query(
        r#"UPDATE resume_item SET
           title = 'HybridCXR: Triple-Backbone CNN/Transformer Fusion with Class-Weighted Focal Loss for Robust Multi-Label Chest X-ray Diagnosis',
           organization = 'International Journal of Intelligent Systems (Wiley) — Accepted (Manuscript #3818975; DOI pending)',
           description = '<p><strong>Rouhalah Ebrahimi¹</strong>, Mohsen Sardari Zarchi*¹, and Fatemeh Zare Mehrjardi¹ (<em>Meybod University, Iran</em>).<br/><strong>Benchmarks (NIH ChestX-ray14, 21,418 radiographs, patient-level split):</strong> Macro AUC-ROC <strong>0.870 ± 0.004</strong>, Macro F1 <strong>0.811 ± 0.005</strong>, rare Hernia AUC-ROC <strong>0.920</strong> (AUC-PR 0.412), 595,206 trainable params, 27.4 ms/image (RTX 4090).</p><p><a href="https://github.com/ebi19912/HybridCXR" target="_blank" rel="noopener noreferrer">View HybridCXR Repository (GitHub)</a> &middot; <a href="https://orcid.org/0000-0001-7814-2285" target="_blank" rel="noopener noreferrer">ORCID Profile</a></p>',
           "order" = 1
           WHERE category = 'paper' AND (title LIKE '%HybridCXR%' OR title LIKE '%Multi-Label Classification of Chest%')"#,
    )
    .execute(pool)
    .await?;

    ensure_resume_item_ordered(
        pool,
        "paper",
        "Presenting a Hybrid Deep Learning Model for Multi-Label Classification of Chest Diseases With the Aim of Improving the Detection of Rare Abnormalities",
        "2nd International Congress on Artificial Intelligence in Medical Sciences (AIMS 2025), Tehran",
        "May 2025",
        "<p><strong>Rouhalah Ebrahimi*</strong>, Mohsen Sardari Zarchi, Hadi Poormohammadi, and Fatemeh Zare Mehrjardi. Smart University of Medical Sciences, Tehran, May 14–16, 2025 (Poster Code: G-1608; Certificate No.: 2025/K H M/70).</p><p><a href=\"https://en.civilica.com/doc/2311127/\" target=\"_blank\" rel=\"noopener noreferrer\">View Record on CIVILICA (2311127)</a></p>",
        2,
    )
    .await?;

    ensure_resume_item_ordered(
        pool,
        "paper",
        "Self-Supervised Representation Learning for Volumetric Chest CT Scans with Risk-Sensitive Classification",
        "Manuscript in Preparation (Final Experimental Validation)",
        "2026",
        "<p>In final validation and manuscript preparation (2026). Addresses volumetric 3D chest CT processing, severe class imbalance, and asymmetric clinical false-negative costs.</p>",
        3,
    )
    .await?;

    // 6. Add official commendations honor if missing
    ensure_resume_item_ordered(
        pool,
        "honor",
        "Official Commendations — Digital Transformation in Marvast Health Network",
        "President of Yazd University of Medical Sciences & Governor of Yazd Province",
        "2023 – 2024",
        "<p>Awarded official letters of commendation from both the <strong>President of Yazd University of Medical Sciences (YUMS)</strong> and the <strong>Governor of Yazd Province</strong> for leading digital transformation initiatives across the Marvast Health Network.</p>",
        2,
    )
    .await?;

    // 7. Sync full Work & Teaching experience from MyResume (Academic & Industry CVs)
    ensure_resume_item_ordered(
        pool,
        "work",
        "AI & Data Governance Specialist | Data Scientist",
        "Ministry of Health and Medical Education of Iran (YUMS), Yazd",
        "Nov 2025 – Present",
        "<ul><li>Architected secure, production-grade <strong>RAG pipelines</strong> for semantic search and evidence retrieval across institutional medical datasets.</li><li>Established institutional <strong>Data Governance</strong> frameworks (RBAC, metadata lineage, privacy-by-design) and managed GPU training infrastructure &amp; AIOps workflows.</li></ul>",
        1,
    )
    .await?;

    ensure_resume_item_ordered(
        pool,
        "work",
        "Artificial Intelligence Researcher",
        "Yazd University of Medical Sciences (YUMS) — Full-Time",
        "Sep 2024 – Present",
        "<ul><li>Conducts applied research in healthcare AI, radiological <strong>DICOM</strong> image preprocessing pipelines, and clinical decision-support systems.</li><li>Develops predictive ML/DL models for clinical analytics and risk-sensitive pathology detection with multidisciplinary medical teams.</li></ul>",
        2,
    )
    .await?;

    ensure_resume_item_ordered(
        pool,
        "work",
        "IT Manager & Digital Transformation Lead",
        "Marvast Health Network (Affiliated with YUMS)",
        "Apr 2019 – Feb 2026",
        "<ul><li>Directed regional healthcare digital transformation leading a <strong>10-specialist technical team</strong>; deployed <strong>HIS</strong>, <strong>NOYAN</strong>, and a custom Patient Feedback System.</li><li>Built Python &amp; C# workflow automation tools that <strong>reduced operational costs by 50%</strong>; served on the AI Committee and earned commendations from YUMS President &amp; Governor of Yazd.</li></ul>",
        3,
    )
    .await?;

    ensure_resume_item_ordered(
        pool,
        "work",
        "Clinical Manager",
        "Ministry of Health and Medical Education of Iran (Full-time, Yazd)",
        "Aug 2023 – Jun 2025",
        "<ul><li>Directed 24/7 clinical operations of a multidisciplinary medical clinic (physicians, nurses, pharmacists).</li><li>Delivered <strong>+80% growth</strong> in patient volume and revenue while achieving a <strong>50% reduction</strong> in patient waiting times.</li></ul>",
        4,
    )
    .await?;

    // Merge duplicate YUMS Data Scientist row into primary row & include NOYAN / Patient Feedback System
    sqlx::query(
        r#"UPDATE resume_item SET
           title = 'Data Scientist & IT Specialist',
           organization = 'Yazd University of Medical Sciences (YUMS)',
           duration = '2018 – Present',
           description = '<ul><li>Nine-year institutional tenure developing AI-driven systems for educational, clinical, and research workflows.</li><li>Administered enterprise servers (<strong>CIS, Padvish</strong>), relational databases, and network security infrastructure supporting clinical and academic units.</li></ul>',
           "order" = 5
           WHERE category = 'work' AND title = 'Data Scientist & IT Specialist'"#,
    )
    .execute(pool)
    .await?;

    // Delete redundant separate 'Data Scientist' row if 'Data Scientist & IT Specialist' exists
    let has_combined: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM resume_item WHERE category = 'work' AND title = 'Data Scientist & IT Specialist'",
    )
    .fetch_one(pool)
    .await?;
    if has_combined > 0 {
        let _ = sqlx::query(
            "DELETE FROM resume_item WHERE category = 'work' AND title = 'Data Scientist' AND organization LIKE '%YUMS%'",
        )
        .execute(pool)
        .await;
    }

    ensure_resume_item_ordered(
        pool,
        "work",
        "Lead Instructor — Python & Applied AI / LLM / RAG",
        "Artam Technical & Vocational ICT Institute (artamtech.ir)",
        "Ongoing",
        "<p>Instructs accredited TVTO tracks including <em>Python Programming</em> (110h) and <em>Applied AI, Machine Learning &amp; LLM/RAG</em> (100h) at an institute with 1,200+ alumni and a 94% exam pass rate.</p>",
        6,
    )
    .await?;

    ensure_resume_item_ordered(
        pool,
        "work",
        "Python & ICDL Instructor",
        "Technical and Vocational Training Organization (TVTO), Yazd",
        "Mar 2022 – Feb 2026",
        "<p>Mentored <strong>100+ students annually</strong> in Python programming, algorithms, data structures, and ICDL; recognized as <strong>Outstanding Instructor in Yazd Province</strong>.</p>",
        7,
    )
    .await?;

    ensure_resume_item_ordered(
        pool,
        "work",
        "Computer Science Instructor",
        "Khamesi Mohammad Taghi Soltani Boys' School",
        "Oct 2018 – May 2019",
        "<p>Taught ICDL, foundational Python programming, and 3D modeling (Autodesk Maya) to cohorts of up to 50 students per class.</p>",
        8,
    )
    .await?;

    // 8. Ensure new live sites & GitHub projects exist
    let new_projects: &[(&str, &str, &str, &str, &str, &str)] = &[
        (
            "AradGPT (aradgpt.ir)",
            "completed",
            "Live Persian AI platform aggregating 450+ models (GPT-4o, Claude 3.7, Gemini 2.5, DeepSeek R1) with PDF/Word knowledge bases, image generation, STT, and Bale payment integration.",
            "",
            "https://aradgpt.ir",
            "LLM Platform,RAG,Multi-Model,SaaS",
        ),
        (
            "ArtamTech (artamtech.ir)",
            "completed",
            "ICT training academy and course store (+1,200 graduates, 94% TVET pass rate, 13 active courses, Telegram bot @Artam_bot). Personally teach Python & AI/LLM tracks.",
            "",
            "https://artamtech.ir",
            "EdTech,E-Commerce,Python,AI Training",
        ),
        (
            "Test98 (test98.ir)",
            "completed",
            "Smart recruitment exam builder & news aggregator featuring 502 questions, 5-stage Leitner spaced repetition, T-Score normalization, 60/30/10 adaptive mixing, and @Test98_Bot.",
            "",
            "https://test98.ir",
            "EdTech,FastAPI,Adaptive Testing,Telegram Bot",
        ),
        (
            "AlimClinic (alimclinic.ir)",
            "completed",
            "Housing cooperative portal for government employees in Marvast with tracking codes, National ID / IBAN validation, and @marvastbot automation.",
            "",
            "https://alimclinic.ir",
            "Web Platform,Validation,Telegram Bot",
        ),
        (
            "ReyBot — AI Course Advising Agent",
            "completed",
            "Pure-Python single-agent academic advising system using ReAct/Tool-Calling, a deterministic RulesEngine, and pluggable Ollama/Cloud LLMs.",
            "https://github.com/ebi19912/ReyBot",
            "",
            "AI Agent,ReAct,Python,Ollama",
        ),
        (
            "alimclinic_rust",
            "completed",
            "High-performance clinic platform built with Rust, Axum 0.8, SQLite WAL, Askama SSR, HTMX, and Caddy reverse proxy.",
            "https://github.com/ebi19912/alimclinic_rust",
            "",
            "Rust,Axum 0.8,SQLite WAL,HTMX",
        ),
        (
            "HealthSphere — Industrial Mine Healthcare Platform",
            "completed",
            "Deployed for Esmaloon Iron Ore Mine (Marvast) serving 1,000+ workers. Reduced emergency air-dispatch time from 100 to 25 minutes across 7 FastAPI/SQLite WAL microservices.",
            "https://github.com/ebi19912",
            "",
            "Healthcare AI,FastAPI,Microservices,SQLite WAL",
        ),
        (
            "DroneSight-AI (YOLOv8n / VisDrone)",
            "completed",
            "YOLOv8n (3M params, 100 epochs on NVIDIA A100-40GB): mAP@50: 28.1%, Precision: 39.9%, Recall: 28.8%, 0.3 ms GPU inference across 10 VisDrone classes (3★ on GitHub).",
            "https://github.com/ebi19912/DroneSight-AI-Advanced-Aerial-Object-Detection-using-YOLOv8-VisDrone",
            "",
            "YOLOv8,Computer Vision,VisDrone,A100",
        ),
        (
            "AutoColor-AI",
            "completed",
            "Automatic image colorization CNN (333,379 params) trained on 54,637 images using Adam/MSE over 10 epochs.",
            "https://github.com/ebi19912",
            "",
            "Deep Learning,Colorization,CNN,PyTorch",
        ),
    ];

    for (title, status, desc, gh, live, tags) in new_projects {
        ensure_project(pool, title, status, desc, gh, live, tags).await?;
    }

    // Trim whitespace on all github_link values & fix generic repo URLs
    let _ = sqlx::query("UPDATE project SET github_link = TRIM(COALESCE(github_link, ''))")
        .execute(pool)
        .await;
    let specific_repos = [
        ("HybridCXR", "https://github.com/ebi19912/HybridCXR"),
        ("HealthSphere", "https://github.com/ebi19912/HealthSphere"),
        (
            "AutoColor-AI",
            "https://github.com/ebi19912/AutoColor-AI-Deep-Convolutional-Autoencoder-for-Image-Colorization",
        ),
    ];
    for (needle, url) in specific_repos {
        let _ = sqlx::query(
            "UPDATE project SET github_link = ? WHERE title LIKE ? AND (github_link = '' OR github_link = 'https://github.com/ebi19912')",
        )
        .bind(url)
        .bind(format!("%{needle}%"))
        .execute(pool)
        .await;
    }

    // 9. Link the 7 AI notebooks directly to ebi19912/AI
    let ai_notebooks = [
        ("ViT-ConvNeXt-VGG", "https://github.com/ebi19912/AI"),
        ("ConvNeXt-LungCancer-AI", "https://github.com/ebi19912/AI"),
        ("DermatoSeg-AI", "https://github.com/ebi19912/AI"),
        ("VisDrone-AI", "https://github.com/ebi19912/AI"),
        ("PatternRecognition-Algorithms", "https://github.com/ebi19912/AI"),
        ("CoMoFoD-Forensics", "https://github.com/ebi19912/AI"),
        ("DenseNet201-DeepVision", "https://github.com/ebi19912/AI"),
    ];
    for (needle, url) in ai_notebooks {
        let _ = sqlx::query(
            "UPDATE project SET github_link = ? WHERE title LIKE ? AND (github_link IS NULL OR github_link = '' OR github_link = 'https://github.com/ebi19912')",
        )
        .bind(url)
        .bind(format!("%{needle}%"))
        .execute(pool)
        .await;
    }

    // 10. Ensure new requested skills exist
    let new_skills = [
        ("Rust (Axum 0.8)", 85),
        ("DICOM / NIfTI Medical Imaging", 90),
        ("Self-Supervised Learning", 88),
        ("Explainable AI (XAI)", 88),
    ];
    for (name, level) in new_skills {
        let exists: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM skill WHERE name = ?")
            .bind(name)
            .fetch_one(pool)
            .await?;
        if exists == 0 {
            sqlx::query(r#"INSERT INTO skill (name, level, "order") VALUES (?, ?, 0)"#)
                .bind(name)
                .bind(level)
                .execute(pool)
                .await?;
        }
    }

    // 11. Replace literal "No description provided." or empty descriptions with verified CV summaries
    let project_desc_fixes = [
        (
            "AutoEncoder_FeatureExt_mosmeddata",
            "3D pulmonary CT scan pipeline extracting 256-dimensional unsupervised latent representations via convolutional autoencoders (NIfTI/NiBabel, TensorFlow) for COVID-19 severity stratification.",
        ),
        (
            "AddProduct_AI_Wordpress",
            "Automated AI plugin for WordPress & WooCommerce that generates SEO-optimized product titles, descriptions, attributes, and structured metadata using LLMs.",
        ),
    ];
    for (needle, desc) in project_desc_fixes {
        let _ = sqlx::query(
            "UPDATE project SET short_description = ? WHERE title LIKE ? AND (short_description IS NULL OR TRIM(short_description) = '' OR LOWER(TRIM(short_description)) LIKE 'no description%')",
        )
        .bind(desc)
        .bind(format!("%{needle}%"))
        .execute(pool)
        .await;
    }

    let demo_desc_fixes = [
        (
            "marmi",
            "Responsive architectural stone & marble showcase template with editorial product galleries and modern minimalist layout.",
        ),
        (
            "versalis",
            "Corporate industrial & petrochemical landing page concept featuring clean grids, clear data storytelling, and responsive navigation.",
        ),
    ];
    for (needle, desc) in demo_desc_fixes {
        let _ = sqlx::query(
            "UPDATE demo_site SET description = ? WHERE (LOWER(title) LIKE ? OR LOWER(slug) LIKE ?) AND (description IS NULL OR TRIM(description) = '')",
        )
        .bind(desc)
        .bind(format!("%{needle}%"))
        .bind(format!("%{needle}%"))
        .execute(pool)
        .await;
    }

    info!("Checklist content updates & typo fixes applied idempotently.");
    Ok(())
}

async fn ensure_resume_item(
    pool: &SqlitePool,
    category: &str,
    title: &str,
    organization: &str,
    duration: &str,
    description: &str,
) -> Result<()> {
    ensure_resume_item_ordered(pool, category, title, organization, duration, description, 0).await
}

async fn ensure_resume_item_ordered(
    pool: &SqlitePool,
    category: &str,
    title: &str,
    organization: &str,
    duration: &str,
    description: &str,
    order: i64,
) -> Result<()> {
    let exists: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM resume_item WHERE category = ? AND title = ?",
    )
    .bind(category)
    .bind(title)
    .fetch_one(pool)
    .await?;
    if exists == 0 {
        sqlx::query(
            r#"INSERT INTO resume_item (category, title, organization, duration, description, "order")
               VALUES (?, ?, ?, ?, ?, ?)"#,
        )
        .bind(category)
        .bind(title)
        .bind(organization)
        .bind(duration)
        .bind(description)
        .bind(order)
        .execute(pool)
        .await?;
    } else if order > 0 {
        let _ = sqlx::query(
            r#"UPDATE resume_item SET "order" = ? WHERE category = ? AND title = ? AND ("order" IS NULL OR "order" = 0)"#,
        )
        .bind(order)
        .bind(category)
        .bind(title)
        .execute(pool)
        .await;
    }
    Ok(())
}

async fn ensure_project(
    pool: &SqlitePool,
    title: &str,
    status: &str,
    short_description: &str,
    github_link: &str,
    live_link: &str,
    tags: &str,
) -> Result<()> {
    let key = title.split('(').next().unwrap_or(title).trim();
    let exists: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM project WHERE title LIKE ?")
        .bind(format!("%{key}%"))
        .fetch_one(pool)
        .await?;
    if exists == 0 {
        sqlx::query(
            r#"INSERT INTO project (title, status, short_description, github_link, live_link, tags, "order")
               VALUES (?, ?, ?, ?, ?, ?, 0)"#,
        )
        .bind(title)
        .bind(status)
        .bind(short_description)
        .bind(github_link)
        .bind(live_link)
        .bind(tags)
        .execute(pool)
        .await?;
    }
    Ok(())
}
