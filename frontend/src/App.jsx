import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FadeInUp } from './components/FadeInUp';
import { ChatWidget } from './components/ChatWidget';
import { 
  FiMail, 
  FiGithub, 
  FiLinkedin, 
  FiTwitter, 
  FiDownload, 
  FiMapPin, 
  FiExternalLink, 
  FiCheckCircle, 
  FiArrowRight, 
  FiCode, 
  FiCpu, 
  FiLayers, 
  FiSend,
  FiAward,
  FiBook,
  FiTerminal,
  FiBriefcase,
  FiMenu,
  FiX,
  FiPhone
} from 'react-icons/fi';
import { 
  BiBrain, 
  BiCodeBlock, 
  BiBriefcase, 
  BiBookOpen, 
  BiAward, 
  BiChevronRight,
  BiCheck,
  BiGlobe
} from 'react-icons/bi';
import { FaTelegramPlane, FaWhatsapp, FaYoutube } from 'react-icons/fa';

// Initial fallback dataset based on real database
const initialData = {
  profile: {
    full_name: "Rouhalah Ebrahimi",
    about_me: "I'm Rouhalah Ebrahimi, a versatile software engineer and AI specialist with expertise in Python, machine learning, and full-stack development. I build intelligent systems—from LLM-powered platforms and computer vision models to cloud-native applications—focusing on real-world impact across healthcare, education, and enterprise.",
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
    show_telegram: true,
    show_whatsapp: true
  },
  skills: [
    { name: "Python & AI Development (TensorFlow, PyTorch)", level: 95 },
    { name: "Rust (Axum 0.8, SQLite WAL, Askama, HTMX)", level: 85 },
    { name: "LLMs & RAG Architectures (LangChain, ChromaDB, FTS5)", level: 90 },
    { name: "Computer Vision & Medical Imaging (OpenCV, DICOM / NIfTI)", level: 90 },
    { name: "Self-Supervised Learning & Explainable AI (XAI)", level: 88 },
    { name: "Full-stack Development (FastAPI, Flask, React)", level: 88 },
    { name: "Data Science & Visualization (Power BI, Pandas)", level: 85 },
    { name: "Linux System Administration & Cloud", level: 85 },
    { name: "C# / .Net Core Development", level: 80 },
    { name: "Network Engineering & Security", level: 80 },
    { name: "Database Management (MySQL, SQLite, Vector DB)", level: 85 }
  ],
  certifications: [
    "Python", "C#", "Cybersecurity", "Linux", "Power BI",
    "Windows Server", "WordPress", "Excel", "Word", "Access", "PowerPoint"
  ],
  languages: [
    { name: "Persian", level: "Native" },
    { name: "English", level: "Professional, Technical & Scientific Publishing" }
  ],
  completed: [
    {
      id: 1,
      title: "Cafe Suite: AI-Driven Smart Cafe Management",
      short_description: "A comprehensive SaaS management platform for cafes featuring automated ordering, intelligent CRM, and real-time sales forecasting powered by AI.",
      github_link: "https://github.com/ebi19912",
      live_link: "",
      tags: ["AI SaaS", "Full-Stack", "Machine Learning"]
    },
    {
      id: 2,
      title: "HybridCXR: Advanced Multi-Class Lung Disease Detection",
      short_description: "Master's thesis project achieving a top 20/20 grade. A hybrid deep learning architecture (VGG16, ResNet, MobileNet) trained on the NIH dataset for multi-label chest X-ray disease classification.",
      github_link: "https://github.com/ebi19912",
      live_link: "",
      tags: ["Computer Vision", "Deep Learning", "Healthcare AI"]
    },
    {
      id: 4,
      title: "AutoEncoder Feature Extractor (MosMedData)",
      short_description: "Deep learning autoencoder for medical image feature extraction, dimensionality reduction, and unsupervised anomaly detection.",
      github_link: "https://github.com/ebi19912/AutoEncoder_FeatureExt_mosmeddata",
      live_link: "",
      tags: ["Autoencoders", "PyTorch", "Medical Data"]
    },
    {
      id: 5,
      title: "AddProduct AI for WordPress / WooCommerce",
      short_description: "Automated AI plugin that generates SEO-optimized product titles, descriptions, and metadata for e-commerce platforms automatically.",
      github_link: "https://github.com/ebi19912/AddProduct_AI_Wordpress",
      live_link: "",
      tags: ["LLM Integration", "Automation", "WordPress"]
    }
  ],
  ongoing: [
    {
      id: 3,
      title: "Test98.ir: AI-Driven Educational & Assessment Platform",
      short_description: "A scalable web-based system for interactive recruitment testing with AI-driven personalized feedback for students and hiring organizations.",
      live_link: "https://test98.ir",
      tags: ["EdTech", "AI Assessment", "FastAPI"]
    }
  ],
  exp: [
    {
      id: 101,
      category: "work",
      title: "Clinical Manager",
      organization: "Ministry of Health and Medical Education of Iran (Full-time, Yazd)",
      duration: "Aug 2023 – Jun 2025",
      description: "<ul><li>Managed 24/7 clinic operations and a multidisciplinary team.</li><li>Achieved <strong>+80% growth</strong> in patient volume &amp; revenue and <strong>−50% reduction</strong> in waiting times.</li></ul>"
    },
    {
      id: 2,
      category: "work",
      title: "Data Scientist & IT Specialist",
      organization: "Yazd University of Medical Sciences (YUMS)",
      duration: "2018 – Present",
      description: "9 years at YUMS managing <strong>CIS/Padvish</strong> servers, network security, clinical LLM/RAG systems, and medical imaging analytics. Deployed <strong>NOYAN</strong> alongside HIS and built the <strong>Patient Feedback System</strong> at Marvast Health Network."
    },
    {
      id: 102,
      category: "work",
      title: "Computer Science Instructor",
      organization: "Khamesi Mohammad Taghi Soltani Boys' School",
      duration: "Oct 2018 – May 2019",
      description: "Taught ICDL, Python, and Autodesk Maya (up to 50 students per class)."
    }
  ],
  edu: [
    {
      id: 1,
      category: "education",
      title: "Master of Science in Artificial Intelligence and Robotics",
      organization: "University of Meybod",
      duration: "Oct 2023 – Jan 2025",
      description: "<ul><li><strong>Academic Standing:</strong> Grade A+ (Ranked #1 in Department)</li><li><strong>Thesis Grade:</strong> 20/20 — <em>HybridCXR</em> (Supervisor: <strong>Dr. Mohsen Sardari Zarchi</strong>)</li><li><strong>Key Results:</strong> 14-class lung disease (&gt;92%), plant disease (99%), facial emotion (98%), and disease diagnosis (&gt;98%).</li></ul>"
    },
    {
      id: 5,
      category: "education",
      title: "Bachelor of Science in Computer Software Engineering",
      organization: "Elm o Honar Yazd University",
      duration: "Sep 2008 – Feb 2013",
      description: "<ul><li><strong>Thesis:</strong> Industrial Edge Detection Using Computer Vision Techniques.</li><li><strong>Core Studies:</strong> Software Engineering, Data Structures, Algorithms, Database Management, and Object-Oriented Programming.</li></ul>"
    }
  ],
  honors: [
    {
      id: 3,
      title: "Top-Ranked Student & Outstanding Instructor",
      organization: "University of Meybod & Technical and Vocational Education Organization",
      duration: "2024 – 2025",
      description: "<ul><li>Ranked 1st in the Master's AI program (University of Meybod) with a thesis grade of 20/20.</li><li>Selected for the AI Innovation Festival for the HybridCXR project.</li><li>Awarded Outstanding Instructor in Yazd Province.</li></ul>"
    },
    {
      id: 103,
      title: "Official Commendations — Marvast Health Network Digital Transformation",
      organization: "President of Yazd University of Medical Sciences & Governor of Yazd Province",
      duration: "2023 – 2024",
      description: "<p>Recognized by both the <strong>President of YUMS</strong> and the <strong>Governor of Yazd Province</strong> for leading digital transformation initiatives in the Marvast Health Network.</p>"
    }
  ],
  papers: [
    {
      id: 4,
      title: "HybridCXR: Triple-Backbone CNN/Transformer Fusion with Class-Weighted Focal Loss for Robust Multi-Label Chest X-ray Diagnosis",
      organization: "International Journal of Intelligent Systems (Wiley) — Accepted (Manuscript #3818975; DOI pending)",
      duration: "2025",
      description: "<p><strong>Rouhalah Ebrahimi¹</strong>, Mohsen Sardari Zarchi*¹, and Fatemeh Zare Mehrjardi¹ (<em>Department of Computer Engineering, Meybod University, Meybod, Iran</em>).<br/><em>International Journal of Intelligent Systems</em> (<strong>Wiley</strong>) — <strong>Accepted</strong> (Manuscript #3818975; DOI pending).</p><p><a href=\"/static/uploads/hybridcxr_ijis_acceptance.jpg\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-teal-600 font-semibold underline hover:text-teal-800\">View Acceptance Letter (Wiley)</a></p>"
    },
    {
      id: 104,
      title: "Self-Supervised Representation Learning for Volumetric Chest CT Scans with Risk-Sensitive Classification",
      organization: "Manuscript in Preparation (Final Validation)",
      duration: "2026",
      description: "<p>In final validation / manuscript preparation (2026). Explores self-supervised volumetric representation learning paired with risk-sensitive classification for 3D chest CT scans.</p>"
    }
  ],
  demos: []
};

const ProjectCard = ({ proj, delay }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasExtraContent = proj.full_content || proj.video_link || proj.media_file;
  
  // Parse tags if it's a comma-separated string from the backend
  let displayTags = [];
  if (Array.isArray(proj.tags)) {
    displayTags = proj.tags;
  } else if (typeof proj.tags === 'string' && proj.tags.trim() !== '') {
    displayTags = proj.tags.split(',').map(t => t.trim()).filter(t => t);
  }

  return (
    <FadeInUp delay={delay} className="min-w-0">
      <div className="h-full w-full min-w-0 max-w-full bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-8 shadow-xs hover:shadow-xl hover:border-purple-200 transition-all duration-300 flex flex-col justify-between group overflow-hidden">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg sm:text-xl group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300 flex-shrink-0">
              <BiCodeBlock />
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {proj.status === 'ongoing' ? (
                <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                  In Progress
                </span>
              ) : (
                <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Completed
                </span>
              )}
            </div>
          </div>

          <h3 className="text-base sm:text-xl font-bold text-slate-900 group-hover:text-purple-600 transition-colors [overflow-wrap:anywhere] break-words">
            {proj.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-2.5 sm:mt-3 leading-relaxed [overflow-wrap:anywhere] break-words">
            {proj.short_description}
          </p>

          {displayTags && displayTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-4 sm:mt-5">
              {displayTags.map((tag, tIdx) => (
                <span key={tIdx} className="text-[11px] sm:text-xs px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                  {tag}
                </span>
              ))}
            </div>
          )}
          
          {hasExtraContent && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition-colors w-full"
              >
                {isExpanded ? 'Show Less' : 'Read More / Watch Demo'}
                <BiChevronRight className={`text-base transition-transform duration-300 ${isExpanded ? '-rotate-90' : 'rotate-90'}`} />
              </button>
              
              <AnimatePresence>
                {isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 pb-2">
                      {proj.media_file ? (
                        <div className="mb-4 w-full aspect-video rounded-xl overflow-hidden shadow-sm bg-slate-50 border border-slate-100 flex items-center justify-center">
                          {proj.media_file.match(/\.(mp4|webm|ogg)$/i) ? (
                            <video src={`/static/uploads/${proj.media_file}`} controls className="w-full h-full object-cover"></video>
                          ) : (
                            <img src={`/static/uploads/${proj.media_file}`} alt={proj.title} className="w-full h-full object-cover" />
                          )}
                        </div>
                      ) : proj.video_link ? (
                        <div className="mb-4 w-full aspect-video rounded-xl overflow-hidden shadow-sm bg-slate-50 border border-slate-100">
                          <iframe 
                            src={proj.video_link.includes('watch?v=') ? proj.video_link.replace('watch?v=', 'embed/').split('&')[0] : (proj.video_link.includes('youtu.be/') ? proj.video_link.replace('youtu.be/', 'youtube.com/embed/').split('?')[0] : proj.video_link)} 
                            className="w-full h-full" 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                          ></iframe>
                        </div>
                      ) : null}
                      
                      {proj.full_content && (
                        <div className="text-xs sm:text-sm text-slate-600 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: proj.full_content }} />
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="pt-4 sm:pt-6 mt-5 sm:mt-6 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            {proj.github_link && (
              <a href={proj.github_link} target="_blank" rel="noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 flex items-center justify-center transition-colors" title="GitHub Repository">
                <FiGithub className="text-sm sm:text-base" />
              </a>
            )}
            {proj.live_link && (
              <a href={proj.live_link} target="_blank" rel="noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-purple-100 hover:bg-purple-600 hover:text-white text-purple-700 flex items-center justify-center transition-colors" title="Live Demo">
                <FiExternalLink className="text-sm sm:text-base" />
              </a>
            )}
          </div>
          {proj.live_link ? (
            <a href={proj.live_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-800">
              <span>Visit Platform</span><FiArrowRight />
            </a>
          ) : (
            <span className="text-[11px] sm:text-xs font-semibold text-slate-400">Production Ready</span>
          )}
        </div>
      </div>
    </FadeInUp>
  );
};

export default function App() {
  const [data, setData] = useState(initialData);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (data?.profile?.favicon) {
      const faviconUrl = `/static/uploads/${data.profile.favicon}`;
      let link = document.querySelector("link[rel*='icon']");
      if (link) {
        link.href = faviconUrl;
      } else {
        link = document.createElement('link');
        link.rel = 'icon';
        link.href = faviconUrl;
        document.head.appendChild(link);
      }
    }
  }, [data?.profile?.favicon]);

  useEffect(() => {
    // Fetch live data from backend
    axios.get('/api/portfolio')
      .then(res => {
        if (res.data && res.data.profile && res.data.profile.full_name) {
          setData(prev => ({
            ...prev,
            ...res.data,
            profile: { ...prev.profile, ...res.data.profile }
          }));
        }
      })
      .catch(err => {
        console.log("Using initial portfolio data (Backend connection optional)");
      });
  }, []);

  const { profile, skills, exp, edu, completed, ongoing, demos, honors, papers, certifications = initialData.certifications, languages = initialData.languages } = data;
  const orcidUrl = profile.orcid || "https://orcid.org/0000-0001-7814-2285";
  const whatsappUrl = profile.whatsapp || "https://wa.me/989134544469";
  const phoneDisplay = profile.mobile || "+989134544469";

  const selectedImpact = [
    {
      metric: "20/20",
      metricLabel: "Thesis Grade · Ranked #1",
      badge: "Journal Accepted · 2025",
      title: "HybridCXR: Multi-Label Chest X-ray Diagnosis",
      summary: "Triple-backbone CNN/Transformer fusion with class-weighted focal loss. Accepted in International Journal of Intelligent Systems (Wiley, Manuscript #3818975).",
      link: "/static/uploads/hybridcxr_ijis_acceptance.jpg",
      linkLabel: "Acceptance Letter",
      color: "border-t-teal-500"
    },
    {
      metric: "100→25m",
      metricLabel: "Air-Dispatch Time · 1,000+ Workers",
      badge: "Healthcare Systems",
      title: "HealthSphere (Esmaloon Iron Ore Mine)",
      summary: "Industrial mine healthcare platform across 7 FastAPI/SQLite WAL microservices cutting emergency air-dispatch response from 100 to 25 minutes.",
      link: "https://github.com/ebi19912",
      linkLabel: "GitHub Profile",
      color: "border-t-emerald-500"
    },
    {
      metric: "50%",
      metricLabel: "Operational Cost Reduction",
      badge: "IT & Digital Transformation",
      title: "Marvast Health Network Automation (YUMS)",
      summary: "Deployed HIS, NOYAN & Patient Feedback System, leading a 10-specialist team. Earned commendations from YUMS President & Governor of Yazd.",
      link: "#experience",
      linkLabel: "View Role",
      color: "border-t-purple-600"
    },
    {
      metric: "0.3 ms",
      metricLabel: "YOLOv8n · A100-40GB · mAP@50 28.1%",
      badge: "Computer Vision · 3★",
      title: "DroneSight-AI: VisDrone Aerial Detection",
      summary: "YOLOv8n (3M params, 100 epochs on NVIDIA A100-40GB): Precision 39.9%, Recall 28.8%, across 10 VisDrone classes.",
      link: "https://github.com/ebi19912/DroneSight-AI-Advanced-Aerial-Object-Detection-using-YOLOv8-VisDrone",
      linkLabel: "GitHub Repo",
      color: "border-t-indigo-600"
    }
  ];

  const topFeatures = [
    {
      icon: <BiBrain className="text-3xl text-purple-600" />,
      title: "LLM & RAG Architectures",
      desc: "Designing autonomous AI assistants, vector search pipelines, and enterprise LLM solutions with LangChain and ChromaDB.",
      badge: "Generative AI",
      color: "bg-purple-50 border-purple-100 hover:border-purple-300"
    },
    {
      icon: <FiCpu className="text-3xl text-blue-600" />,
      title: "Computer Vision & Deep Learning",
      desc: "Medical imaging, transfer learning, multi-class classification, and custom neural architectures for high accuracy diagnosis.",
      badge: "Deep Learning",
      color: "bg-blue-50 border-blue-100 hover:border-blue-300"
    },
    {
      icon: <FiLayers className="text-3xl text-emerald-600" />,
      title: "Full-Stack Web & Scalable APIs",
      desc: "High performance web platforms, REST APIs with FastAPI & Flask, interactive React frontends, and automated cloud workflows.",
      badge: "Full-Stack",
      color: "bg-emerald-50 border-emerald-100 hover:border-emerald-300"
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-purple-500 selection:text-white overflow-x-hidden w-full max-w-full">
      {/* NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
              {profile.full_name ? profile.full_name[0] : 'R'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm sm:text-lg tracking-tight text-slate-900 group-hover:text-purple-600 transition-colors truncate">
                {profile.full_name}
              </span>
              <span className="text-[10px] sm:text-xs text-purple-600 font-medium truncate">AI & Software Engineer</span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-purple-600 transition-colors">About</a>
            <a href="#features" className="hover:text-purple-600 transition-colors">Specialties</a>
            <a href="#projects" className="hover:text-purple-600 transition-colors">Projects</a>
            {demos && demos.length > 0 && (
              <a href="#demos" className="hover:text-purple-600 transition-colors">Demos</a>
            )}
            <a href="#skills" className="hover:text-purple-600 transition-colors">Skills</a>
            <a href="#experience" className="hover:text-purple-600 transition-colors">Experience</a>
            <a href="/blog" className="hover:text-purple-600 transition-colors font-medium">Blog</a>
            <a href="#contact" className="hover:text-purple-600 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <a
              href="/download_resume"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-slate-900 hover:bg-purple-600 text-white text-xs sm:text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200"
            >
              <FiDownload className="text-sm sm:text-base" />
              <span>Resume</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-purple-600 hover:bg-slate-100 transition-colors focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-4 py-3 space-y-2 shadow-lg"
            >
              <a 
                href="#about" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
              >
                About
              </a>
              <a 
                href="#features" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
              >
                Specialties
              </a>
              <a 
                href="#projects" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
              >
                Projects
              </a>
              {demos && demos.length > 0 && (
                <a 
                  href="#demos" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
                >
                  Demos
                </a>
              )}
              <a 
                href="#skills" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
              >
                Skills
              </a>
              <a 
                href="#experience" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
              >
                Experience
              </a>
              <a 
                href="/blog" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors"
              >
                Blog
              </a>
              <a 
                href="#contact" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700 hover:text-purple-600 transition-colors"
              >
                Contact
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-16 sm:pb-24 space-y-20 sm:space-y-32 overflow-hidden w-full">
        {/* HERO SECTION */}
        <section id="about" className="relative pt-4 sm:pt-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
            <div className="w-full lg:w-3/5 space-y-6 sm:space-y-8">
              <FadeInUp>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-purple-100/80 border border-purple-200/60 text-purple-800 text-[11px] sm:text-xs font-semibold tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse"></span>
                  AVAILABLE FOR AI & FULL-STACK PROJECTS
                </div>
              </FadeInUp>

              <FadeInUp delay={0.1}>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.2] sm:leading-[1.15] break-words">
                  Hi, I'm <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">{profile.full_name}</span>
                </h1>
                {profile.about_me ? (
                  <div
                    className="text-sm sm:text-lg lg:text-xl text-slate-600 mt-3 sm:mt-4 leading-relaxed font-normal break-words prose prose-slate max-w-none [&>p]:mb-3 [&>p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: profile.about_me }}
                  />
                ) : (
                  <p className="text-sm sm:text-lg lg:text-xl text-slate-600 mt-3 sm:mt-4 leading-relaxed font-normal break-words">
                    Artificial Intelligence Specialist & Senior Software Engineer. Bridging modern machine learning research with robust, scalable software products.
                  </p>
                )}
              </FadeInUp>

              <FadeInUp delay={0.2}>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2 w-full">
                  {profile.email && profile.show_email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs sm:text-sm font-medium shadow-md shadow-purple-500/20 hover:shadow-purple-500/35 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <FiMail className="text-base" />
                      <span>Get In Touch</span>
                    </a>
                  )}

                  {profile.telegram && (
                    <a
                      href={profile.telegram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-medium shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <FaTelegramPlane className="text-base" />
                      <span>Telegram</span>
                    </a>
                  )}

                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-xs sm:text-sm font-medium shadow-xs hover:shadow hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <FiGithub className="text-base" />
                      <span>GitHub</span>
                    </a>
                  )}

                  <a
                    href={orcidUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <BiBookOpen className="text-base" />
                    <span>ORCID</span>
                  </a>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-medium shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <FaWhatsapp className="text-base" />
                    <span>WhatsApp</span>
                  </a>

                  {profile.twitter && (
                    <a
                      href={profile.twitter}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-xs sm:text-sm font-medium shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <FiTwitter className="text-base" />
                      <span>Twitter</span>
                    </a>
                  )}

                  {profile.youtube && (
                    <a
                      href={profile.youtube}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-medium shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <FaYoutube className="text-base" />
                      <span>YouTube</span>
                    </a>
                  )}
                </div>
              </FadeInUp>

              {/* STATS ROW */}
              <FadeInUp delay={0.3}>
                <div className="grid grid-cols-3 gap-2 sm:gap-6 pt-4 sm:pt-6 border-t border-slate-200/80">
                  <div className="bg-slate-50/80 sm:bg-transparent p-2.5 sm:p-0 rounded-2xl text-center sm:text-left">
                    <div className="text-xl sm:text-3xl font-extrabold text-slate-900">20/20</div>
                    <div className="text-[10px] sm:text-xs font-medium text-slate-500 mt-0.5 sm:mt-1 leading-tight">Thesis Grade</div>
                  </div>
                  <div className="bg-slate-50/80 sm:bg-transparent p-2.5 sm:p-0 rounded-2xl text-center sm:text-left">
                    <div className="text-xl sm:text-3xl font-extrabold text-purple-600">15+</div>
                    <div className="text-[10px] sm:text-xs font-medium text-slate-500 mt-0.5 sm:mt-1 leading-tight">Yrs IT · 6+ Yrs AI</div>
                  </div>
                  <div className="bg-slate-50/80 sm:bg-transparent p-2.5 sm:p-0 rounded-2xl text-center sm:text-left">
                    <div className="text-xl sm:text-3xl font-extrabold text-indigo-600">50+</div>
                    <div className="text-[10px] sm:text-xs font-medium text-slate-500 mt-0.5 sm:mt-1 leading-tight">Projects · 75 Repos</div>
                  </div>
                </div>
              </FadeInUp>
            </div>

            {/* HERO RIGHT CARD */}
            <div className="w-full lg:w-2/5 flex justify-center relative max-w-full overflow-hidden sm:overflow-visible">
              <FadeInUp delay={0.2} className="relative w-full max-w-sm sm:max-w-md">
                <div className="relative bg-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-100 flex flex-col items-center text-center">
                  <div className="relative w-32 h-32 sm:w-44 sm:h-44 mb-4 sm:mb-6">
                    <div className="w-full h-full rounded-2xl overflow-hidden bg-gradient-to-tr from-purple-100 to-indigo-100 border-4 border-white shadow-md flex items-center justify-center text-4xl sm:text-5xl font-bold text-purple-600">
                      {profile.profile_pic ? (
                        <img 
                          src={`/static/uploads/${profile.profile_pic}`} 
                          alt={profile.full_name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <span>{profile.full_name ? profile.full_name[0] : 'R'}</span>
                      )}
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 sm:p-2 rounded-xl shadow-lg border-2 border-white">
                      <BiCheck className="text-base sm:text-lg" />
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">{profile.full_name}</h3>
                  <p className="text-xs sm:text-sm text-purple-600 font-medium mt-1">M.Sc. Artificial Intelligence</p>
                  
                  {profile.address && (
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 mt-2">
                      <FiMapPin className="text-purple-500 flex-shrink-0" />
                      <span>{profile.address}</span>
                    </div>
                  )}

                  {/* Micro Cards */}
                  <div className="w-full mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-purple-50/80 border border-purple-100 flex items-center gap-3 text-left">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                        <BiBrain className="text-base sm:text-lg" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">HybridCXR Diagnostic Model</div>
                        <div className="text-[10px] sm:text-[11px] text-slate-500 truncate">Medical AI Classification</div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-center gap-3 text-left">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                        <FiCode className="text-base sm:text-lg" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">RAG & Chatbot Systems</div>
                        <div className="text-[10px] sm:text-[11px] text-slate-500 truncate">Fast Vector Retrieval</div>
                      </div>
                    </div>
                  </div>
                </div>
              </FadeInUp>
            </div>
          </div>
        </section>

        {/* SPECIALTIES / FEATURES (3 CIRCLE STYLE) */}
        <section id="features" className="relative">
          <FadeInUp>
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
              <span className="text-xs font-bold tracking-widest text-purple-600 uppercase bg-purple-100/80 px-3 py-1.5 rounded-full">
                Key Competencies
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-3 sm:mt-4 tracking-tight">
                Architecting Intelligence & Web Systems
              </h2>
              <p className="text-slate-600 mt-2 sm:mt-3 text-xs sm:text-sm lg:text-base leading-relaxed">
                Specialized in deep neural network design, custom retrieval-augmented generation, and full-stack software architecture.
              </p>
            </div>
          </FadeInUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {topFeatures.map((feat, idx) => (
              <FadeInUp key={idx} delay={idx * 0.15}>
                <div className={`h-full p-6 sm:p-8 rounded-3xl border transition-all duration-300 shadow-xs hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between ${feat.color}`}>
                  <div>
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white shadow-xs flex items-center justify-center mb-5 sm:mb-6">
                      {feat.icon}
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-600">{feat.badge}</span>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5 mb-2 sm:mb-3">{feat.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </section>

        {/* SELECTED EXPERIENCE & PROJECTS */}
        <section id="selected-work" className="relative">
          <FadeInUp>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
              <div>
                <span className="text-xs font-bold tracking-widest text-purple-600 uppercase bg-purple-100/80 px-3 py-1.5 rounded-full">
                  Proven Impact & Metrics
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-3 sm:mt-4 tracking-tight">
                  Selected Experience & Projects
                </h2>
                <p className="text-slate-600 mt-2 text-xs sm:text-sm max-w-2xl">
                  Quantified outcomes across peer-reviewed medical AI research, healthcare digital transformation, and real-time computer vision.
                </p>
              </div>
            </div>
          </FadeInUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {selectedImpact.map((item, idx) => (
              <FadeInUp key={idx} delay={idx * 0.08}>
                <div className={`h-full bg-white rounded-3xl border border-slate-200/80 border-t-4 ${item.color} p-5 sm:p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between`}>
                  <div>
                    <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full mb-4">
                      {item.badge}
                    </span>
                    <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      {item.metric}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-purple-600 mt-0.5 mb-3">
                      {item.metricLabel}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100">
                    <a
                      href={item.link}
                      target={item.link.startsWith('#') ? undefined : '_blank'}
                      rel={item.link.startsWith('#') ? undefined : 'noreferrer'}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors"
                    >
                      <span>{item.linkLabel}</span>
                      {item.link.startsWith('#') ? <FiArrowRight /> : <FiExternalLink />}
                    </a>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="projects" className="relative">
          <FadeInUp>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
              <div>
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase bg-indigo-100/80 px-3 py-1.5 rounded-full">
                  Portfolio Showcase
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-3 sm:mt-4 tracking-tight">
                  Featured Projects & Platforms
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Showing all completed & ongoing work</span>
              </div>
            </div>
          </FadeInUp>

          {/* PROJECT CARDS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 min-w-0">
            {completed.concat(ongoing).map((proj, idx) => (
              <ProjectCard key={idx} proj={proj} delay={idx * 0.1} />
            ))}
          </div>
        </section>

        {/* WEBSITE DEMOS SECTION */}
        {demos && demos.length > 0 && (
          <section id="demos" className="relative">
            <FadeInUp>
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
                <div>
                  <span className="text-xs font-bold tracking-widest text-emerald-600 uppercase bg-emerald-100/80 px-3 py-1.5 rounded-full">
                    Interactive Demos
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-3 sm:mt-4 tracking-tight">
                    Live Website Designs & Templates
                  </h2>
                  <p className="text-slate-600 mt-2 text-xs sm:text-sm">
                    Explore live interactive demos of custom web templates and designs. Fully responsive & customizable.
                  </p>
                </div>
              </div>
            </FadeInUp>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {demos.map((demo, idx) => (
                <FadeInUp key={idx} delay={idx * 0.1}>
                  <div className="h-full bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs hover:shadow-xl hover:border-purple-200 transition-all duration-300 flex flex-col justify-between group overflow-hidden">
                    <div>
                      {demo.media_file ? (
                        <div className="w-full aspect-video rounded-xl overflow-hidden mb-4 shadow-sm">
                          {demo.media_file.match(/\.(mp4|webm|ogg)$/i) ? (
                            <video src={`/static/uploads/${demo.media_file}`} autoPlay loop muted playsInline className="w-full h-full object-cover"></video>
                          ) : (
                            <img src={`/static/uploads/${demo.media_file}`} alt={demo.title} className="w-full h-full object-cover" />
                          )}
                        </div>
                      ) : (
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg sm:text-xl mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                          <BiBookOpen />
                        </div>
                      )}
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors break-words">
                        {demo.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed break-words">
                        {demo.description}
                      </p>
                    </div>

                    <div className="mt-5 sm:mt-6 pt-4 border-t border-slate-100">
                      <a
                        href={`/demo/${demo.slug}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white text-xs font-bold transition-all duration-200"
                      >
                        <span>View Live Demo</span>
                        <FiExternalLink />
                      </a>
                    </div>
                  </div>
                </FadeInUp>
              ))}
            </div>
          </section>
        )}

        {/* SKILLS MATRIX */}
        <section id="skills" className="relative">
          <FadeInUp>
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
              <span className="text-xs font-bold tracking-widest text-emerald-600 uppercase bg-emerald-100/80 px-3 py-1.5 rounded-full">
                Technical Stack
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-3 sm:mt-4 tracking-tight">
                Skills & Proficiencies
              </h2>
            </div>
          </FadeInUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {skills.map((s, idx) => (
              <FadeInUp key={idx} delay={idx * 0.04}>
                <div className="h-full bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-purple-200 hover:shadow-md transition-all flex items-center gap-3.5 overflow-hidden">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                    <FiCheckCircle className="text-base" />
                  </div>
                  <span className="font-semibold text-xs sm:text-sm text-slate-900 leading-snug break-words">{s.name}</span>
                </div>
              </FadeInUp>
            ))}
          </div>

          {/* VERIFIED ASSESSMENTS & LANGUAGES */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 mt-10 sm:mt-12">
            <FadeInUp delay={0.1} className="lg:col-span-2">
              <div className="h-full bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-2.5 mb-4">
                  <FiAward className="text-xl text-amber-500" />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">Verified Assessments &amp; Certifications (LinkedIn)</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {certifications.map((cert, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-semibold"
                    >
                      <FiCheckCircle className="text-emerald-600 text-xs" />
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            </FadeInUp>

            <FadeInUp delay={0.15}>
              <div className="h-full bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-2.5 mb-4">
                  <BiGlobe className="text-xl text-indigo-600" />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">Languages</h3>
                </div>
                <div className="space-y-3">
                  {languages.map((lang, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="font-bold text-sm text-slate-900">{lang.name}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{lang.level}</div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeInUp>
          </div>
        </section>

        {/* EXPERIENCE & EDUCATION TIMELINE */}
        <section id="experience" className="relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
            {/* WORK EXPERIENCE */}
            <FadeInUp>
              <div>
                <div className="flex items-center gap-3 mb-6 sm:mb-8">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center text-lg sm:text-xl flex-shrink-0">
                    <BiBriefcase />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">Work Experience</h3>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  {exp.map((item, idx) => (
                    <div key={idx} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs relative pl-6 sm:pl-8 border-l-4 border-l-purple-600 overflow-hidden">
                      <div className="text-[11px] sm:text-xs font-bold text-purple-600 uppercase tracking-wide">{item.duration}</div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-1 break-words">{item.title}</h4>
                      <div className="text-xs sm:text-sm font-semibold text-slate-700 mb-2.5 sm:mb-3">{item.organization}</div>
                      <div className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words" dangerouslySetInnerHTML={{ __html: item.description }} />
                    </div>
                  ))}
                </div>
              </div>
            </FadeInUp>

            {/* EDUCATION & HONORS */}
            <FadeInUp delay={0.15}>
              <div>
                <div className="flex items-center gap-3 mb-6 sm:mb-8">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-lg sm:text-xl flex-shrink-0">
                    <BiBookOpen />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">Education & Honors</h3>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  {edu.map((item, idx) => (
                    <div key={idx} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs relative pl-6 sm:pl-8 border-l-4 border-l-indigo-600 overflow-hidden">
                      <div className="text-[11px] sm:text-xs font-bold text-indigo-600 uppercase tracking-wide">{item.duration}</div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-1 break-words">{item.title}</h4>
                      <div className="text-xs sm:text-sm font-semibold text-slate-700 mb-2">{item.organization}</div>
                      <div className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words" dangerouslySetInnerHTML={{ __html: item.description }} />
                    </div>
                  ))}

                  {honors.map((item, idx) => (
                    <div key={`honor-${idx}`} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs relative pl-6 sm:pl-8 border-l-4 border-l-amber-500 overflow-hidden">
                      <div className="text-[11px] sm:text-xs font-bold text-amber-600 uppercase tracking-wide">{item.duration}</div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-1 break-words">{item.title}</h4>
                      <div className="text-xs sm:text-sm font-semibold text-slate-700 mb-2">{item.organization}</div>
                      <div className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words" dangerouslySetInnerHTML={{ __html: item.description }} />
                    </div>
                  ))}

                  {papers.map((item, idx) => (
                    <div key={`paper-${idx}`} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs relative pl-6 sm:pl-8 border-l-4 border-l-teal-500 overflow-hidden">
                      <div className="text-[11px] sm:text-xs font-bold text-teal-600 uppercase tracking-wide">{item.duration}</div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-1 break-words">{item.title}</h4>
                      <div className="text-xs sm:text-sm font-semibold text-slate-700 mb-2">{item.organization}</div>
                      <div className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words" dangerouslySetInnerHTML={{ __html: item.description }} />
                    </div>
                  ))}
                </div>
              </div>
            </FadeInUp>
          </div>
        </section>

        {/* CONTACT BANNER */}
        <section id="contact" className="relative">
          <FadeInUp>
            <div className="rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-10 lg:p-16 relative overflow-hidden shadow-xl">
              <div className="max-w-2xl space-y-4 sm:space-y-6 relative z-10">
                <span className="text-xs font-bold tracking-widest text-purple-300 uppercase bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
                  Let's Collaborate
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold tracking-tight break-words leading-tight">
                  Have an AI project or need high-impact engineering?
                </h2>
                <p className="text-slate-300 text-xs sm:text-base leading-relaxed break-words">
                  Feel free to contact me via email, Telegram or WhatsApp. I am always open to discussing cutting-edge AI systems, research, or custom software development.
                </p>

                <div className="flex flex-wrap gap-3 sm:gap-4 pt-2 sm:pt-4">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white text-slate-900 font-bold text-xs sm:text-sm shadow hover:bg-purple-50 transition break-all"
                    >
                      <FiMail className="flex-shrink-0" />
                      <span>{profile.email}</span>
                    </a>
                  )}
                  <a
                    href={`tel:${phoneDisplay}`}
                    className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/15 border border-white/25 text-white font-bold text-xs sm:text-sm shadow hover:bg-white/25 transition"
                  >
                    <FiPhone className="flex-shrink-0" />
                    <span>{phoneDisplay}</span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-green-600 text-white font-bold text-xs sm:text-sm shadow hover:bg-green-700 transition"
                  >
                    <FaWhatsapp className="flex-shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                  {profile.telegram && (
                    <a
                      href={profile.telegram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-sky-500 text-white font-bold text-xs sm:text-sm shadow hover:bg-sky-600 transition"
                    >
                      <FaTelegramPlane className="flex-shrink-0" />
                      <span>Message on Telegram</span>
                    </a>
                  )}
                  <a
                    href={orcidUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow hover:bg-emerald-700 transition"
                  >
                    <BiBookOpen className="flex-shrink-0" />
                    <span>ORCID</span>
                  </a>
                  {profile.twitter && (
                    <a
                      href={profile.twitter}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-blue-500 text-white font-bold text-xs sm:text-sm shadow hover:bg-blue-600 transition"
                    >
                      <FiTwitter className="flex-shrink-0" />
                      <span>Twitter</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </FadeInUp>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white pt-8 pb-24 sm:py-12 text-slate-500 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 text-center md:text-left">
          <div>
            <div className="font-bold text-slate-900 text-sm sm:text-base">{profile.full_name}</div>
            <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1">© {new Date().getFullYear()} All Rights Reserved.</div>
          </div>
          <div className="flex items-center gap-5 sm:gap-6 text-slate-600">
            <a href="/blog" className="text-xs sm:text-sm font-medium hover:text-purple-600 transition-colors">Blog</a>
            {profile.github && <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-purple-600"><FiGithub className="text-base sm:text-lg" /></a>}
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-purple-600" title="LinkedIn"><FiLinkedin className="text-base sm:text-lg" /></a>}
            <a href={orcidUrl} target="_blank" rel="noreferrer" className="hover:text-emerald-600 font-bold text-xs" title="ORCID">ORCID</a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-green-600" title="WhatsApp"><FaWhatsapp className="text-base sm:text-lg" /></a>
            {profile.telegram && <a href={profile.telegram} target="_blank" rel="noreferrer" className="hover:text-purple-600"><FaTelegramPlane className="text-base sm:text-lg" /></a>}
            {profile.twitter && <a href={profile.twitter} target="_blank" rel="noreferrer" className="hover:text-blue-500"><FiTwitter className="text-base sm:text-lg" /></a>}
            {profile.youtube && <a href={profile.youtube} target="_blank" rel="noreferrer" className="hover:text-red-600"><FaYoutube className="text-base sm:text-lg" /></a>}
            {profile.email && <a href={`mailto:${profile.email}`} className="hover:text-purple-600"><FiMail className="text-base sm:text-lg" /></a>}
          </div>
        </div>
      </footer>

      {/* FLOATING AI ASSISTANT */}
      <ChatWidget />
    </div>
  );
}
