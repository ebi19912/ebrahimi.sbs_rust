export const initialPortfolioData = {
  profile: {
    full_name: "Rouhalah Ebrahimi",
    about_me:
      "AI Engineer, Medical Computer Vision Researcher, and Senior Software Architect with 15+ years across IT and 6+ years building production LLM/RAG systems, clinical deep learning models, and full-stack platforms in Python and Rust.",
    address: "Yazd, Iran",
    mobile: "+989134544469",
    email: "ebrahimirohollah@gmail.com",
    github: "https://github.com/ebi19912",
    linkedin: "https://www.linkedin.com/in/rouhalahebrahimi/",
    orcid: "https://orcid.org/0000-0001-7814-2285",
    telegram: "https://t.me/r_e1991",
    whatsapp: "https://wa.me/989134544469",
    profile_pic: "Gemini_Generated_Image_5wxh425wxh425wxh.png",
    show_email: true,
    show_mobile: true,
    show_github: true,
    show_linkedin: true,
    show_telegram: true,
    show_whatsapp: true,
  },
  skills: [
    { name: "Python & AI Development (PyTorch, TensorFlow/Keras)", level: 95 },
    { name: "LLMs, RAG & ReAct Agents (LangChain, Ollama, ChromaDB, FTS5)", level: 92 },
    { name: "Computer Vision & Medical Imaging (DICOM / NIfTI, 3D CT, OpenCV)", level: 92 },
    { name: "Self-Supervised Learning & Explainable AI (XAI)", level: 88 },
    { name: "Rust (Axum 0.8, SQLite WAL, Askama SSR, HTMX)", level: 86 },
    { name: "Full-Stack Web (FastAPI, Flask, React, Next.js, TypeScript)", level: 90 },
    { name: "Data Science & Analytics (Scikit-Learn, Pandas, Power BI)", level: 88 },
    { name: "Linux, Docker, Nginx, Caddy & AIOps GPU Infrastructure", level: 88 },
    { name: "Data Governance, RBAC, Network Security (CCNA / MikroTik)", level: 86 },
    { name: "C# / .NET Core & Enterprise Systems (HIS / CIS / NOYAN)", level: 84 },
    { name: "Databases (PostgreSQL, MySQL, SQLite WAL, Vector DBs)", level: 88 },
  ],
  certifications: [
    "Python",
    "C#",
    "Cybersecurity",
    "Linux",
    "Power BI",
    "Windows Server",
    "WordPress",
    "Excel",
    "Word",
    "Access",
    "PowerPoint",
  ],
  languages: [
    { name: "Persian (Farsi)", level: "Native" },
    { name: "English", level: "Professional Working Proficiency — Technical & Scientific Publishing" },
  ],
  completed: [
    {
      id: 1,
      title: "AradGPT (aradgpt.ir)",
      status: "completed",
      short_description:
        "Production multi-model AI SaaS aggregating 450+ LLMs (GPT-4o, Claude 3.7, Gemini 2.5, DeepSeek R1) with PDF/Word RAG knowledge bases, image generation, Persian STT, and Bale billing.",
      github_link: "",
      live_link: "https://aradgpt.ir",
      tags: ["LLM Platform", "RAG", "Multi-Model", "SaaS"],
    },
    {
      id: 2,
      title: "HybridCXR: Multi-Label Thoracic Disease Diagnosis",
      status: "completed",
      short_description:
        "M.Sc. thesis (20/20) & Wiley-accepted paper. Triple-backbone CNN/Transformer fusion with Class-Weighted Focal Loss achieving 0.870 Macro AUC-ROC across 21,418 NIH radiographs.",
      github_link: "https://github.com/ebi19912/HybridCXR",
      live_link: "",
      tags: ["Medical AI", "PyTorch", "ViT", "ConvNeXt"],
    },
    {
      id: 3,
      title: "HealthSphere — Industrial Mine Healthcare Platform",
      status: "completed",
      short_description:
        "Deployed for Esmailloun Marvast Iron Ore Mine (1,000+ workers) across 7 FastAPI/SQLite WAL microservices, cutting emergency air-ambulance dispatch from 100 to 25 minutes.",
      github_link: "https://github.com/ebi19912/HealthSphere",
      live_link: "",
      tags: ["Healthcare AI", "FastAPI", "Microservices", "SQLite WAL"],
    },
    {
      id: 4,
      title: "ReyBot — Pure-Python ReAct Advising Agent",
      status: "completed",
      short_description:
        "Framework-free single-agent academic advisor combining deterministic constraint validation (RulesEngine), dual-lock plan_hash guardrails, and pluggable Ollama/Cloud LLMs.",
      github_link: "https://github.com/ebi19912/ReyBot",
      live_link: "",
      tags: ["AI Agent", "ReAct", "Python", "Ollama"],
    },
    {
      id: 5,
      title: "AlimClinic Rust — Single-Binary Telehealth Platform",
      status: "completed",
      short_description:
        "Low-memory modular monolith built in Rust (Axum 0.8) with split SQLite WAL read/write pools, Askama SSR, HTMX, Bale wallet payments, and Caddy Auto-SSL.",
      github_link: "https://github.com/ebi19912/alimclinic_rust",
      live_link: "",
      tags: ["Rust", "Axum 0.8", "SQLite WAL", "HTMX"],
    },
    {
      id: 6,
      title: "DroneSight-AI (YOLOv8n / VisDrone)",
      status: "completed",
      short_description:
        "Aerial small-object detection across 10 UAV classes trained on NVIDIA A100-40GB (3M params, 100 epochs): mAP@50 28.1%, Precision 39.9%, 0.3 ms GPU inference.",
      github_link: "https://github.com/ebi19912/DroneSight-AI-Advanced-Aerial-Object-Detection-using-YOLOv8-VisDrone",
      live_link: "",
      tags: ["YOLOv8", "Computer Vision", "PyTorch", "A100"],
    },
    {
      id: 7,
      title: "ArtamTech (artamtech.ir)",
      status: "completed",
      short_description:
        "Accredited ICT training & e-commerce portal serving 1,200+ alumni (94% exam pass rate, 13 active tracks) with B2B training and Bale bot automation.",
      github_link: "",
      live_link: "https://artamtech.ir",
      tags: ["EdTech", "E-Commerce", "Python", "AI Training"],
    },
    {
      id: 8,
      title: "Test98 (test98.ir)",
      status: "completed",
      short_description:
        "Adaptive recruitment exam simulator featuring 502 active questions, 5-stage Leitner spaced repetition (60/30/10 mix), national T-Score ranking, and passwordless bot login.",
      github_link: "",
      live_link: "https://test98.ir",
      tags: ["EdTech", "FastAPI", "Adaptive Testing", "Bot"],
    },
  ],
  ongoing: [],
  exp: [
    {
      id: 1,
      category: "work",
      title: "AI & Data Governance Specialist | Data Scientist",
      organization: "Ministry of Health and Medical Education of Iran (YUMS), Yazd",
      duration: "Nov 2025 – Present",
      description:
        "<ul><li>Architected secure, production-grade <strong>RAG pipelines</strong> for semantic search and evidence retrieval across institutional medical datasets.</li><li>Established enterprise <strong>Data Governance</strong> frameworks (RBAC, metadata lineage, privacy-by-design) and managed GPU/AIOps infrastructure.</li></ul>",
    },
    {
      id: 2,
      category: "work",
      title: "Artificial Intelligence Researcher",
      organization: "Yazd University of Medical Sciences (YUMS) — Full-Time",
      duration: "Sep 2024 – Present",
      description:
        "<ul><li>Applied research in healthcare AI, radiological <strong>DICOM</strong> preprocessing pipelines, and risk-sensitive pathology detection with multidisciplinary clinical teams.</li></ul>",
    },
    {
      id: 3,
      category: "work",
      title: "IT Manager & Digital Transformation Lead",
      organization: "Marvast Health Network (Affiliated with YUMS)",
      duration: "Apr 2019 – Feb 2026",
      description:
        "<ul><li>Led a <strong>10-specialist technical team</strong> deploying <strong>HIS</strong>, <strong>NOYAN</strong>, and a custom Patient Feedback System across regional clinical sites.</li><li>Built Python &amp; C# automation tools cutting operational costs by <strong>50%</strong>; served on the institutional AI Committee.</li></ul>",
    },
    {
      id: 4,
      category: "work",
      title: "Clinical Manager",
      organization: "Ministry of Health and Medical Education of Iran (Full-Time)",
      duration: "Aug 2023 – Jun 2025",
      description:
        "<ul><li>Directed 24/7 clinical operations of a multidisciplinary team, delivering <strong>+80% patient volume &amp; revenue</strong> and <strong>−50% waiting times</strong>.</li></ul>",
    },
    {
      id: 5,
      category: "work",
      title: "Data Scientist & IT Specialist",
      organization: "Yazd University of Medical Sciences (YUMS)",
      duration: "2018 – Present",
      description:
        "<ul><li>9-year tenure developing AI-driven research/education systems and administering enterprise CIS/Padvish servers and network security.</li></ul>",
    },
    {
      id: 6,
      category: "work",
      title: "Lead Instructor — Python & Applied AI / LLM / RAG",
      organization: "Artam Technical & Vocational ICT Institute (artamtech.ir)",
      duration: "Ongoing",
      description:
        "<p>Teaches accredited Python (110h) and Applied AI / LLM / RAG (100h) tracks within an institute serving 1,200+ alumni with a 94% certification pass rate.</p>",
    },
    {
      id: 7,
      category: "work",
      title: "Python & ICDL Instructor",
      organization: "Technical and Vocational Training Organization (TVTO), Yazd",
      duration: "Mar 2022 – Feb 2026",
      description:
        "<p>Mentored <strong>100+ students annually</strong> in Python, algorithms, and ICDL; awarded <strong>Outstanding Instructor in Yazd Province</strong>.</p>",
    },
  ],
  edu: [
    {
      id: 1,
      category: "education",
      title: "M.Sc. in Artificial Intelligence and Robotics",
      organization: "Department of Computer Engineering, Meybod University",
      duration: "Oct 2023 – Jan 2025",
      description:
        "<ul><li><strong>Academic Standing:</strong> Grade A+ (<strong>Top-Ranked Graduate</strong> in Department); Thesis Grade: <strong>20/20</strong>.</li><li><strong>Thesis:</strong> <em>HybridCXR</em> — Triple-Backbone CNN/Transformer Fusion (Supervisor: Dr. Mohsen Sardari Zarchi).</li></ul>",
    },
    {
      id: 2,
      category: "education",
      title: "B.Sc. in Computer Software Engineering",
      organization: "Elm o Honar Yazd University",
      duration: "Sep 2008 – Feb 2013",
      description:
        "<ul><li><strong>Thesis:</strong> Industrial Edge Detection Using Computer Vision Techniques.</li><li><strong>Core Coursework:</strong> Software Engineering, Algorithms, Data Structures, Databases, OOP.</li></ul>",
    },
  ],
  honors: [
    {
      id: 1,
      title: "Top-Ranked M.Sc. Graduate & Outstanding Instructor",
      organization: "Meybod University & TVTO Yazd Province",
      duration: "2024 – 2025",
      description:
        "<ul><li>Top-ranked graduate in M.Sc. AI &amp; Robotics with a perfect <strong>20/20 thesis</strong>; selected for the AI Innovation Festival (<em>HybridCXR</em>).</li><li>Honored as <strong>Outstanding Instructor in Yazd Province</strong>.</li></ul>",
    },
    {
      id: 2,
      title: "Official Commendations — Healthcare Digital Transformation",
      organization: "President of YUMS & Governor of Yazd Province",
      duration: "2023 – 2024",
      description:
        "<p>Formal letters of appreciation from both the <strong>President of Yazd University of Medical Sciences</strong> and the <strong>Governor of Yazd Province</strong> for regional digital transformation.</p>",
    },
  ],
  papers: [
    {
      id: 1,
      title:
        "HybridCXR: Triple-Backbone CNN/Transformer Fusion with Class-Weighted Focal Loss for Robust Multi-Label Chest X-ray Diagnosis",
      organization: "International Journal of Intelligent Systems (Wiley) — Accepted (Manuscript #3818975; DOI pending)",
      duration: "2025",
      description:
        '<p><strong>Rouhalah Ebrahimi¹</strong>, Mohsen Sardari Zarchi*¹, and Fatemeh Zare Mehrjardi¹ (<em>Meybod University, Iran</em>).<br/><strong>Benchmarks (NIH ChestX-ray14, 21,418 radiographs, patient-level split):</strong> Macro AUC-ROC <strong>0.870 ± 0.004</strong>, Macro F1 <strong>0.811 ± 0.005</strong>, rare Hernia AUC-ROC <strong>0.920</strong> (AUC-PR 0.412), 595,206 trainable params, 27.4 ms/image (RTX 4090).</p><p><a href="https://github.com/ebi19912/HybridCXR" target="_blank" rel="noopener noreferrer">View HybridCXR Repository (GitHub)</a> · <a href="https://orcid.org/0000-0001-7814-2285" target="_blank" rel="noopener noreferrer">ORCID Profile</a></p>',
    },
    {
      id: 2,
      title:
        "Presenting a Hybrid Deep Learning Model for Multi-Label Classification of Chest Diseases With the Aim of Improving the Detection of Rare Abnormalities",
      organization: "2nd International Congress on Artificial Intelligence in Medical Sciences (AIMS 2025), Tehran",
      duration: "May 2025",
      description:
        '<p><strong>Rouhalah Ebrahimi*</strong>, Mohsen Sardari Zarchi, Hadi Poormohammadi, and Fatemeh Zare Mehrjardi. Smart University of Medical Sciences, Tehran, May 14–16, 2025 (Poster Code: G-1608; Certificate No.: 2025/K H M/70).</p><p><a href="https://en.civilica.com/doc/2311127/" target="_blank" rel="noopener noreferrer">View Record on CIVILICA (2311127)</a></p>',
    },
    {
      id: 3,
      title: "Self-Supervised Representation Learning for Volumetric Chest CT Scans with Risk-Sensitive Classification",
      organization: "Manuscript in Preparation (Final Experimental Validation)",
      duration: "2026",
      description:
        "<p>In final experimental validation and manuscript preparation (2026). Addresses 3D volumetric CT representation learning, severe class imbalance, and asymmetric clinical false-negative costs.</p>",
    },
  ],
  demos: [],
};

export const SKILL_GROUPS = [
  {
    id: "genai",
    title: "GenAI, RAG & Agents",
    accent: "indigo",
    items: [
      "LangChain",
      "Ollama (Air-Gapped On-Prem)",
      "Pure-Python ReAct / Tool-Calling",
      "ChromaDB & FAISS",
      "SQLite FTS5 / BM25 RAG",
      "OpenAI / Claude / Gemini / DeepSeek",
      "Prompt Engineering",
    ],
  },
  {
    id: "vision",
    title: "Deep Learning & Medical CV",
    accent: "teal",
    items: [
      "PyTorch & TensorFlow / Keras",
      "ViT, ConvNeXt & DenseNet-201",
      "U-Net, Autoencoders & GANs",
      "YOLOv8 & OpenCV",
      "DICOM / NIfTI & 3D Volumetric CT",
      "Self-Supervised Learning",
      "Explainable AI (XAI) & Focal Loss",
    ],
  },
  {
    id: "systems",
    title: "Backend, Web & Rust",
    accent: "indigo",
    items: [
      "Python (FastAPI, Flask, Django, AsyncIO)",
      "Rust (Axum 0.8, Askama SSR, SQLx)",
      "React, Next.js, TypeScript & TailwindCSS",
      "HTMX & Alpine.js",
      "C# / .NET Core & PHP",
      "Celery, Pydantic & SQLAlchemy",
    ],
  },
  {
    id: "infra",
    title: "Data, MLOps & Governance",
    accent: "teal",
    items: [
      "PostgreSQL, MySQL & SQLite WAL",
      "RabbitMQ & Microservices",
      "Docker, Nginx & Caddy Auto-SSL",
      "Linux, Windows Server & VMware ESXi",
      "Power BI, Scikit-Learn, Pandas & SciPy",
      "RBAC, Data Governance, CCNA & MikroTik",
    ],
  },
];

export const RESEARCH_INTERESTS = [
  "Medical Image Analysis (2D X-Ray & 3D CT)",
  "DICOM / NIfTI Pipelines",
  "Hybrid CNN–Transformer Fusion",
  "Self-Supervised Representation Learning",
  "Class-Imbalance & Risk-Sensitive Loss",
  "Explainable AI (XAI)",
  "Clinical Decision Support",
  "Secure Healthcare RAG & Data Governance",
];

export const IMPACT_HIGHLIGHTS = [
  {
    metric: "0.870",
    unit: "Macro AUC-ROC",
    sub: "20/20 M.Sc. Thesis · Top-Ranked Graduate",
    badge: "Wiley Accepted · 2025",
    title: "HybridCXR Multi-Label Chest X-ray Diagnosis",
    summary:
      "Triple-backbone CNN/Transformer fusion with Class-Weighted Focal Loss on 21,418 NIH radiographs (0.920 rare Hernia AUC-ROC, 595k trainable params).",
    href: "https://github.com/ebi19912/HybridCXR",
    linkLabel: "View HybridCXR Repo",
    external: true,
    accent: "teal",
  },
  {
    metric: "100→25m",
    unit: "Air-Dispatch",
    sub: "1,000+ Miners · 7 Microservices",
    badge: "Healthcare Systems",
    title: "HealthSphere (Esmailloun Iron Ore Mine)",
    summary:
      "Decoupled FastAPI & SQLite WAL occupational health platform with EHR, triage, and emergency air-ambulance dispatch telemetry.",
    href: "https://github.com/ebi19912/HealthSphere",
    linkLabel: "View Repository",
    external: true,
    accent: "indigo",
  },
  {
    metric: "−50% / +80%",
    unit: "Cost / Volume",
    sub: "10-Specialist Team · YUMS",
    badge: "Digital Transformation",
    title: "Regional Healthcare & Clinical Operations",
    summary:
      "Cut regional IT operating costs 50% (HIS, NOYAN, Python/C# automation) and lifted clinic volume & revenue 80% while halving wait times.",
    href: "#experience",
    linkLabel: "See Leadership Roles",
    external: false,
    accent: "indigo",
  },
  {
    metric: "0.3 ms",
    unit: "GPU Latency",
    sub: "YOLOv8n · A100-40GB · 28.1% mAP@50",
    badge: "Aerial CV · 3★ GitHub",
    title: "DroneSight-AI (VisDrone UAV Detection)",
    summary:
      "3M-parameter YOLOv8n trained 100 epochs across 10 aerial object classes achieving 39.9% precision and real-time inference speed.",
    href: "https://github.com/ebi19912/DroneSight-AI-Advanced-Aerial-Object-Detection-using-YOLOv8-VisDrone",
    linkLabel: "GitHub Repo",
    external: true,
    accent: "teal",
  },
];

export function parseTags(tags) {
  if (Array.isArray(tags)) return tags.filter(Boolean);
  if (typeof tags === "string" && tags.trim()) {
    return tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

export function cleanProjectDescription(proj) {
  const raw = (proj?.short_description || "").trim();
  if (raw && !raw.toLowerCase().startsWith("no description")) {
    return raw;
  }
  const title = (proj?.title || "").toLowerCase();
  if (title.includes("mosmeddata") || title.includes("autoencoder")) {
    return "3D pulmonary CT scan pipeline extracting 256-dimensional unsupervised latent representations via convolutional autoencoders (NIfTI/NiBabel, TensorFlow) for COVID-19 severity stratification.";
  }
  if (title.includes("addproduct") || title.includes("wordpress")) {
    return "Automated AI plugin for WordPress & WooCommerce that generates SEO-optimized product titles, descriptions, and structured metadata using LLMs.";
  }
  return "Engineering project implementing scalable software architecture and applied machine learning workflows.";
}

export function inferProjectCategory(proj) {
  const text = `${proj?.title || ""} ${proj?.short_description || ""} ${Array.isArray(proj?.tags) ? proj.tags.join(" ") : proj?.tags || ""}`.toLowerCase();
  if (proj?.live_link && proj.live_link.trim() !== "") {
    return "platforms";
  }
  if (/(cxr|chest|lung|ct|medical|health|diabetes|dermato|pneumonia|x-ray|vision|yolo|drone|color|fingerprint|biometric|vit|convnext|resnet|u-net)/.test(text)) {
    return "vision";
  }
  if (/(llm|rag|gpt|agent|react|ollama|gemini|bot|chat|nlp|ai|gan)/.test(text)) {
    return "genai";
  }
  if (/(rust|axum|microservice|docker|security|password|crypto|finance|quant|store|clinic|cafe|coffee|saas)/.test(text)) {
    return "systems";
  }
  return "systems";
}

export function cleanDemoDescription(demo) {
  const raw = (demo?.description || "").trim();
  if (raw) return raw;
  const key = `${demo?.title || ""} ${demo?.slug || ""}`.toLowerCase();
  if (key.includes("marmi")) {
    return "Architectural stone and marble showcase template with editorial galleries and responsive layout.";
  }
  if (key.includes("versalis")) {
    return "Corporate industrial landing page prototype featuring structured data storytelling and clean navigation.";
  }
  return "Interactive responsive web template and frontend prototype ready for live inspection.";
}
