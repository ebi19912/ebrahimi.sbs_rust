const LANG_STORAGE_KEY = 'site-lang';
const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFaDigits(value) {
  return String(value ?? '').replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function fmtNum(value, lang) {
  return lang === 'fa' ? toFaDigits(value) : String(value ?? '');
}

export function getStoredLang() {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    return v === 'fa' || v === 'en' ? v : null;
  } catch {
    return null;
  }
}

export function detectBrowserIranOrPersian() {
  try {
    const navLang = (navigator.language || '').toLowerCase();
    if (navLang.startsWith('fa')) return true;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Tehran') return true;
  } catch {
    // ignore
  }
  return false;
}

export function getInitialLang() {
  const stored = getStoredLang();
  if (stored) return stored;
  return detectBrowserIranOrPersian() ? 'fa' : 'en';
}

export function applyDocumentLang(lang) {
  const isFa = lang === 'fa';
  document.documentElement.lang = isFa ? 'fa' : 'en';
  document.documentElement.dir = isFa ? 'rtl' : 'ltr';
  document.title = isFa
    ? 'روح‌اله ابراهیمی — مهندس هوش مصنوعی، پژوهشگر بینایی ماشین پزشکی و معمار نرم‌افزار'
    : 'Rouhalah Ebrahimi — AI Engineer, Medical CV Researcher & Software Architect';
}

export function setManualLang(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore
  }
  applyDocumentLang(lang);
  return lang;
}

export const TRANSLATIONS = {
  en: {
    brandRole: 'AI & Software Architect',
    skipToContent: 'Skip to main content',
    nav: {
      about: 'About',
      impact: 'Impact',
      research: 'Research',
      projects: 'Projects',
      demos: 'Demos',
      skills: 'Skills',
      experience: 'Experience',
      blog: 'Blog',
      tutorials: 'Tutorials',
      contact: 'Contact',
      resume: 'Resume',
    },
    hero: {
      badge: 'OPEN TO AI, RESEARCH & SENIOR ENGINEERING · UK / EU / REMOTE',
      subtitle: 'AI Engineer, Medical CV Researcher & Software Architect.',
      ctaContact: 'Get in Touch',
      ctaCv: 'Download CV',
      stat1Value: '20/20',
      stat1Label: 'M.Sc. Thesis · Top-Ranked Graduate',
      stat2Value: '0.870',
      stat2Label: 'Wiley AUC-ROC',
      stat3Value: '15+ yrs',
      stat3Label: 'IT · 6+ yrs Applied AI',
      stat4Value: '75+',
      stat4Label: 'Public GitHub Repos',
      cardDegree: 'M.Sc. AI & Robotics',
      cardInst: 'Meybod University · YUMS',
      jump1Kicker: 'Accepted · Wiley IJIS',
      jump1Title: 'HybridCXR Thoracic Diagnosis',
      jump2Kicker: 'Production & Open Source',
      jump2Title: 'RAG Systems, FastAPI & Rust/Axum',
      cardFooterNote: 'Verified Researcher & Engineer',
    },
    impact: {
      eyebrow: 'Core Specialties & Verified Outcomes',
      heading: 'Bridging peer-reviewed AI research with production engineering.',
      benchHeading: 'Quantified Benchmarks & Field Impact',
      specialties: [
        {
          tag: '01 / GENERATIVE AI',
          title: 'LLM, RAG & Autonomous Agents',
          desc: 'Production retrieval pipelines (ChromaDB, FAISS, SQLite FTS5), air-gapped Ollama deployments, and deterministic pure-Python ReAct agents with strict data governance.',
        },
        {
          tag: '02 / MEDICAL & AERIAL CV',
          title: 'Deep Learning & Radiology AI',
          desc: '2D chest X-ray & 3D volumetric CT pipelines (DICOM/NIfTI), hybrid CNN–Transformer fusion, self-supervised learning, XAI, and real-time YOLOv8 inference.',
        },
        {
          tag: '03 / SYSTEMS ARCHITECTURE',
          title: 'Python, Rust & Cloud Platforms',
          desc: 'Low-memory Rust (Axum 0.8 + SQLite WAL) and FastAPI microservices, React/Next.js interfaces, Docker/Nginx telemetry, and enterprise healthcare IT automation.',
        },
      ],
      cards: [
        {
          badge: 'Wiley Accepted · 2025',
          metric: '0.870',
          unit: 'Macro AUC-ROC',
          sub: '20/20 M.Sc. Thesis · Top-Ranked Graduate',
          title: 'HybridCXR Multi-Label Chest X-ray Diagnosis',
          summary:
            'Triple-backbone CNN/Transformer fusion with Class-Weighted Focal Loss on 21,418 NIH radiographs (0.920 rare Hernia AUC-ROC, 595k trainable params).',
          linkLabel: 'View HybridCXR Repo',
        },
        {
          badge: 'Healthcare Systems',
          metric: '100→25m',
          unit: 'Air-Dispatch',
          sub: '1,000+ Miners · 7 Microservices',
          title: 'HealthSphere (Esmailloun Iron Ore Mine)',
          summary:
            'Decoupled FastAPI & SQLite WAL occupational health platform with EHR, triage, and emergency air-ambulance dispatch telemetry.',
          linkLabel: 'View Repository',
        },
        {
          badge: 'Digital Transformation',
          metric: '−50% / +80%',
          unit: 'Cost / Volume',
          sub: '10-Specialist Team · YUMS',
          title: 'Regional Healthcare & Clinical Operations',
          summary:
            'Cut regional IT operating costs 50% (HIS, NOYAN, Python/C# automation) and lifted clinic volume & revenue 80% while halving wait times.',
          linkLabel: 'See Leadership Roles',
        },
        {
          badge: 'Aerial CV · 3★ GitHub',
          metric: '0.3 ms',
          unit: 'GPU Latency',
          sub: 'YOLOv8n · A100-40GB · 28.1% mAP@50',
          title: 'DroneSight-AI (VisDrone UAV Detection)',
          summary:
            '3M-parameter YOLOv8n trained 100 epochs across 10 aerial object classes achieving 39.9% precision and real-time inference speed.',
          linkLabel: 'GitHub Repo',
        },
      ],
    },
    research: {
      eyebrow: 'Academic Research & Publications',
      heading: 'Peer-Reviewed Papers & Manuscripts',
      sub: 'Focused on multi-label thoracic radiography, 3D volumetric CT self-supervised learning, and risk-sensitive clinical AI.',
      interestsTitle: 'Research Interests',
      thesesTitle: 'Theses & Supervision',
      mscThesis:
        'M.Sc. Thesis (2025 · 20/20): HybridCXR Multi-Label Chest X-ray Diagnosis — Meybod Univ. (Supervisor: Dr. Mohsen Sardari Zarchi).',
      bscThesis:
        'B.Sc. Thesis (2013): Industrial Edge Detection Using Computer Vision Techniques — Elm o Honar Yazd Univ.',
    },
    projects: {
      eyebrow: 'Engineering Portfolio',
      heading: 'Featured Projects & Platforms',
      sub: 'Selected systems from 75+ public repositories spanning medical deep learning, multi-model AI SaaS, and low-memory Rust backends.',
      filters: {
        all: 'All Projects',
        platforms: 'Live Platforms',
        vision: 'Medical & CV',
        genai: 'LLM & Agents',
        systems: 'Systems & Rust',
      },
      completed: 'Completed',
      ongoing: 'In Progress',
      code: 'Code',
      details: 'Details & Demo',
      visit: 'Visit Platform',
      openSource: 'Open Source',
      production: 'Production System',
      showFewer: 'Show Fewer Projects',
      showAll: (n) => `Show All ${n} Projects`,
      close: 'Close',
      visitLive: 'Visit Live Platform',
      sourceGithub: 'Source on GitHub',
    },
    demos: {
      eyebrow: 'Interactive Sandboxes',
      heading: 'Live Website Designs & Templates',
      sub: 'Explore live interactive web templates and responsive design prototypes.',
      openDemo: 'Open Live Demo',
    },
    skills: {
      eyebrow: 'Technical Stack',
      heading: 'Skills, Infrastructure & Certifications',
      coreLabel: 'core',
      additional: 'Additional Competencies',
      linkedinTitle: (n) => `LinkedIn Verified Skill Assessments (${n} Passed)`,
      languagesTitle: 'Languages',
      groupTitles: {
        genai: 'GenAI, RAG & Agents',
        vision: 'Deep Learning & Medical CV',
        systems: 'Backend, Web & Rust',
        infra: 'Data, MLOps & Governance',
      },
    },
    experience: {
      eyebrow: 'Career & Academic Track',
      heading: 'Experience, Education & Honors',
      workTitle: 'Work & Research Experience',
      eduTitle: 'Education',
      teachTitle: 'Teaching & Mentorship',
      honorsTitle: 'Honors & Commendations',
    },
    contact: {
      badge: "Let's Collaborate",
      heading: 'Building AI systems, medical CV research, or production backends?',
      sub: 'Open to PhD / research collaborations, senior AI & RAG architecture roles, and remote or relocation opportunities (UK / EU).',
      locationSuffix: 'Open to Relocation & Remote',
      emailBtn: 'Email Me',
      copied: 'Copied!',
      directPhone: 'Direct Phone',
    },
    footer: {
      rights: 'All Rights Reserved.',
    },
    chat: {
      trigger: 'Ask AI',
      title: 'Portfolio AI Assistant',
      subtitle: 'AI Knowledge Assistant · Online',
      welcome:
        "Hello! I'm Rouhalah's RAG-powered AI assistant. Ask anything about his Wiley research, medical AI work, Rust/Python platforms, or background.",
      quickLabel: 'Quick Prompts',
      quickQuestions: [
        'Tell me about the HybridCXR Wiley paper',
        'What are Rouhalah’s top AI & Rust projects?',
        'How can I contact or collaborate with him?',
      ],
      placeholder: 'Ask about papers, projects, skills...',
      error: 'Could not reach the AI service right now. Feel free to email or message via Telegram!',
    },
  },
  fa: {
    brandRole: 'مهندس هوش مصنوعی و معمار نرم‌افزار',
    skipToContent: 'رفتن به محتوای اصلی',
    nav: {
      about: 'درباره من',
      impact: 'دستاوردها',
      research: 'پژوهش‌ها',
      projects: 'پروژه‌ها',
      demos: 'دموها',
      skills: 'مهارت‌ها',
      experience: 'سوابق',
      blog: 'وبلاگ',
      tutorials: 'آموزش‌ها',
      contact: 'تماس',
      resume: 'رزومه PDF',
    },
    hero: {
      badge: 'آماده همکاری در پروژه‌های هوش مصنوعی، پژوهش و مهندسی نرم‌افزار',
      fullNameFa: 'روح‌اله ابراهیمی',
      subtitle: 'مهندس هوش مصنوعی، پژوهشگر بینایی ماشین پزشکی و معمار نرم‌افزار.',
      aboutFa:
        'دانش‌آموخته رتبه برتر کارشناسی ارشد هوش مصنوعی و رباتیک (نمره پایان‌نامه ۲۰/۲۰) با بیش از ۱۵ سال تجربه در فناوری اطلاعات و ۶+ سال توسعه سامانه‌های عملیاتی LLM/RAG، مدل‌های یادگیری عمیق پزشکی و پلتفرم‌های تمام‌لایه با Python و Rust.',
      ctaContact: 'ارتباط و همکاری',
      ctaCv: 'دانلود رزومه (PDF)',
      stat1Value: '۲۰ / ۲۰',
      stat1Label: 'نمره پایان‌نامه ارشد · رتبه برتر',
      stat2Value: '۰.۸۷۰',
      stat2Label: 'مقاله پذیرفته‌شده Wiley',
      stat3Value: '۱۵+ سال',
      stat3Label: 'سابقه IT · ۶+ سال هوش مصنوعی',
      stat4Value: '۷۵+',
      stat4Label: 'مخزن عمومی در گیت‌هاب',
      cardDegree: 'ارشد هوش مصنوعی و رباتیک',
      cardInst: 'دانشگاه میبد · دانشگاه علوم پزشکی یزد',
      addressFa: 'یزد، ایران',
      jump1Kicker: 'پذیرش مجله Wiley IJIS',
      jump1Title: 'مدل تشخیصی HybridCXR ریه',
      jump2Kicker: 'سامانه‌های عملیاتی و متن‌باز',
      jump2Title: 'معماری RAG، FastAPI و Rust/Axum',
      cardFooterNote: 'پروفایل تأییدشده پژوهشی و مهندسی',
    },
    impact: {
      eyebrow: 'تخصص‌های کلیدی و نتایج مستند',
      heading: 'پیوند پژوهش‌های معتبر هوش مصنوعی با مهندسی نرم‌افزار عملیاتی.',
      benchHeading: 'شاخص‌های کمی و اثرگذاری میدانی',
      specialties: [
        {
          tag: '۰۱ / هوش مصنوعی مولد',
          title: 'سامانه‌های LLM، RAG و عامل‌های هوشمند',
          desc: 'طراحی پایپ‌لاین‌های بازیابی معنایی (ChromaDB، FAISS، SQLite FTS5)، استقرار آفلاین Ollama و عامل‌های ReAct بدون فریم‌ورک با حاکمیت داده و امنیت سازمانی.',
        },
        {
          tag: '۰۲ / بینایی ماشین پزشکی و هوایی',
          title: 'یادگیری عمیق و هوش مصنوعی رادیولوژی',
          desc: 'پردازش تصاویر X-Ray دوبعدی و CT سه‌بعدی (DICOM/NIfTI)، معماری‌های ترکیبی CNN–Transformer، یادگیری خودنظارتی، XAI و تشخیص بلادرنگ با YOLOv8.',
        },
        {
          tag: '۰۳ / معماری سیستم‌ها',
          title: 'پلتفرم‌های مقیاس‌پذیر Python و Rust',
          desc: 'توسعه بک‌اندهای کم‌مصرف با Rust (Axum 0.8 + SQLite WAL) و میکروسرویس‌های FastAPI، رابط‌های مدرن React/Next.js و اتوماسیون زیرساخت Docker و لینوکس.',
        },
      ],
      cards: [
        {
          badge: 'پذیرش Wiley · ۲۰۲۵',
          metric: '۰.۸۷۰',
          unit: 'Macro AUC-ROC',
          sub: 'پایان‌نامه ۲۰/۲۰ · رتبه برتر دانشکده',
          title: 'مدل HybridCXR برای تشخیص چندبرچسبه بیماری‌های قفسه سینه',
          summary:
            'ادغام سه‌شاخه CNN/Transformer با تابع خطای Focal وزن‌دار روی ۲۱٬۴۱۸ تصویر رادیوگرافی NIH (دقت ۰.۹۲۰ در فتق نادر با تنها ۵۹۵ هزار پارامتر آموزش‌پذیر).',
          linkLabel: 'مشاهده مخزن HybridCXR',
        },
        {
          badge: 'سامانه‌های سلامت صنعتی',
          metric: '۱۰۰ ← ۲۵',
          unit: 'دقیقه اعزام هوایی',
          sub: '۱٬۰۰۰+ کارگر · ۷ میکروسرویس',
          title: 'پلتفرم HealthSphere (معدن سنگ‌آهن اسماعیلون)',
          summary:
            'سامانه سلامت شغلی با FastAPI و SQLite WAL شامل پرونده الکترونیک، تریاژ و کاهش زمان اعزام آمبولانس هوایی از ۱۰۰ به ۲۵ دقیقه.',
          linkLabel: 'مشاهده مخزن گیت‌هاب',
        },
        {
          badge: 'تحول دیجیتال سلامت',
          metric: '۵۰٪− / ۸۰٪+',
          unit: 'هزینه / پذیرش',
          sub: 'تیم ۱۰ نفره · علوم پزشکی یزد',
          title: 'مدیریت تحول دیجیتال و عملیات بالینی',
          summary:
            'کاهش ۵۰ درصدی هزینه‌های عملیاتی IT با استقرار HIS، نویان و اتوماسیون Python/C# و افزایش ۸۰ درصدی پذیرش و درآمد کلینیک همراه با نصف‌شدن زمان انتظار.',
          linkLabel: 'مشاهده سوابق مدیریتی',
        },
        {
          badge: 'بینایی هوایی · ۳ ستاره',
          metric: '۰.۳',
          unit: 'میلی‌ثانیه (GPU)',
          sub: 'YOLOv8n · A100 · ۲۸.۱٪ mAP@50',
          title: 'پروژه DroneSight-AI (تشخیص اشیاء پهپادی VisDrone)',
          summary:
            'آموزش مدل YOLOv8n (سه میلیون پارامتر، ۱۰۰ دوره روی NVIDIA A100) در ۱۰ کلاس اشیاء هوایی با دقت ۳۹.۹٪ و سرعت استنتاج بلادرنگ.',
          linkLabel: 'مخزن گیت‌هاب',
        },
      ],
    },
    research: {
      eyebrow: 'پژوهش‌های دانشگاهی و انتشارات',
      heading: 'مقالات علمی داوری‌شده و پژوهش‌ها',
      sub: 'متمرکز بر تشخیص چندبرچسبه رادیوگرافی قفسه سینه، یادگیری خودنظارتی در سی‌تی‌اسکن سه‌بعدی و هوش مصنوعی بالینی حساس به ریسک.',
      interestsTitle: 'علایق پژوهشی',
      thesesTitle: 'پایان‌نامه‌ها و راهنمایی',
      mscThesis:
        'پایان‌نامه ارشد (۱۴۰۳ · نمره ۲۰/۲۰): HybridCXR تشخیص چندبرچسبه بیماری‌های قفسه سینه — دانشگاه میبد (استاد راهنما: دکتر محسن سرداری زارچی).',
      bscThesis:
        'پروژه کارشناسی (۱۳۹۱): لبه‌یابی صنعتی با تکنیک‌های بینایی ماشین — دانشگاه علم و هنر یزد.',
    },
    projects: {
      eyebrow: 'نمونه‌کارهای مهندسی',
      heading: 'پروژه‌ها و پلتفرم‌های شاخص',
      sub: 'گزیده‌ای از بیش از ۷۵ مخزن عمومی شامل یادگیری عمیق پزشکی، پلتفرم‌های SaaS هوش مصنوعی و بک‌اندهای سریع Rust.',
      filters: {
        all: 'همه پروژه‌ها',
        platforms: 'پلتفرم‌های زنده',
        vision: 'پزشکی و بینایی',
        genai: 'LLM و ایجنت‌ها',
        systems: 'سیستم‌ها و Rust',
      },
      completed: 'تکمیل‌شده',
      ongoing: 'در حال توسعه',
      code: 'کد منبع',
      details: 'جزئیات و دمو',
      visit: 'مشاهده پلتفرم',
      openSource: 'متن‌باز',
      production: 'سامانه عملیاتی',
      showFewer: 'نمایش کمتر',
      showAll: (n) => `نمایش همه ${toFaDigits(n)} پروژه`,
      close: 'بستن',
      visitLive: 'باز کردن پلتفرم زنده',
      sourceGithub: 'سورس در گیت‌هاب',
    },
    demos: {
      eyebrow: 'پیش‌نمایش‌های تعاملی',
      heading: 'دموهای زنده وب‌سایت و قالب‌ها',
      sub: 'پیش‌نمایش زنده قالب‌ها و نمونه‌های تعاملی و واکنش‌گرای طراحی‌شده.',
      openDemo: 'باز کردن دموی زنده',
    },
    skills: {
      eyebrow: 'پشته فنی',
      heading: 'مهارت‌ها، زیرساخت و گواهینامه‌ها',
      coreLabel: 'تخصص',
      additional: 'مهارت‌های تکمیلی',
      linkedinTitle: (n) => `ارزیابی‌های تأییدشده لینکدین (${toFaDigits(n)} مهارت قبول‌شده)`,
      languagesTitle: 'زبان‌ها',
      groupTitles: {
        genai: 'هوش مصنوعی مولد، RAG و عامل‌ها',
        vision: 'یادگیری عمیق و بینایی ماشین پزشکی',
        systems: 'بک‌اند، وب و Rust',
        infra: 'داده، MLOps و حاکمیت امنیت',
      },
    },
    experience: {
      eyebrow: 'مسیر حرفه‌ای و دانشگاهی',
      heading: 'سوابق شغلی، تحصیلات و افتخارات',
      workTitle: 'سوابق شغلی و پژوهشی',
      eduTitle: 'تحصیلات دانشگاهی',
      teachTitle: 'تدریس و منتورینگ',
      honorsTitle: 'افتخارات و تقدیرنامه‌ها',
    },
    contact: {
      badge: 'آماده همکاری',
      heading: 'پروژه هوش مصنوعی، پژوهش پزشکی یا معماری بک‌اند دارید؟',
      sub: 'آماده همکاری در پروژه‌های پژوهشی و دکتری، معماری سامانه‌های LLM/RAG و پروژه‌های مهندسی نرم‌افزار به‌صورت حضوری، ریموت یا بین‌المللی.',
      locationSuffix: 'آماده همکاری ریموت و بین‌المللی',
      emailBtn: 'ارسال ایمیل',
      copied: 'کپی شد!',
      directPhone: 'تماس مستقیم',
    },
    footer: {
      rights: 'تمامی حقوق محفوظ است.',
    },
    chat: {
      trigger: 'دستیار هوشمند',
      title: 'دستیار هوشمند پورتفولیو',
      subtitle: 'پاسخگویی هوشمند بر اساس رزومه',
      welcome:
        'سلام! من دستیار هوشمند روح‌اله ابراهیمی هستم. هر سؤالی درباره مقاله Wiley، پروژه‌های هوش مصنوعی پزشکی، سیستم‌های Rust/Python یا راه‌های همکاری دارید بپرسید!',
      quickLabel: 'سؤالات پیشنهادی',
      quickQuestions: [
        'درباره مقاله Wiley و پروژه HybridCXR توضیح بده',
        'مهم‌ترین پروژه‌های هوش مصنوعی و Rust روح‌اله کدامند؟',
        'چطور می‌توانم برای همکاری با او تماس بگیرم؟',
      ],
      placeholder: 'سؤال خود را درباره پروژه‌ها یا رزومه بنویسید...',
      error: 'امکان اتصال به سرویس هوش مصنوعی در این لحظه وجود ندارد. لطفاً از طریق ایمیل یا تلگرام پیام بدهید!',
    },
  },
};
