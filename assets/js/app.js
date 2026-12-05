// ==========================================
// Mouad.Dev - Main Application JS
// ==========================================

// ------------------------------------------
// Feature 1: Loading Screen
// ------------------------------------------
window.addEventListener('load', () => {
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.classList.add('hidden');
            setTimeout(() => loader.remove(), 500);
        }
    }, 900);
});

// ------------------------------------------
// Feature 2: Dark / Light Mode Init
// ------------------------------------------
function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('theme-toggle');
    const icon = themeToggle?.querySelector('i');
    if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle?.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    });
}

// ------------------------------------------
// Feature 3: AR/EN Language Switcher Init
// ------------------------------------------
let currentLang = localStorage.getItem('lang') || 'en';

async function applyLanguage(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const label = document.getElementById('lang-label');
    if (label) {
        label.textContent = lang === 'ar' ? 'EN' : 'AR';
    }
    try {
        const res = await fetch(`assets/i18n/${lang}.json`);
        if (!res.ok) return;
        const t = await res.json();
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (t[key]) {
                if (t[key].includes('<')) {
                    el.innerHTML = t[key];
                } else {
                    el.textContent = t[key];
                }
            }
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (t[key]) {
                el.setAttribute('placeholder', t[key]);
            }
        });
        if (typeof window.syncToolboxLanguage === 'function') {
            window.syncToolboxLanguage(lang);
        }
    } catch (e) {
        console.error('Error loading language file:', e);
    }
}

function initLanguage() {
    applyLanguage(currentLang);

    document.getElementById('lang-toggle')?.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ar' : 'en';
        localStorage.setItem('lang', currentLang);
        applyLanguage(currentLang);
    });
}

// ------------------------------------------
// DOM Content Loaded Handler
// ------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initLanguage();

    // ----------------------------------------
    // Mobile Navigation (Burger Menu)
    // ----------------------------------------
    const menuBtn = document.querySelector(".menu-btn");
    const navLinks = document.querySelector(".nav-links");
    const menuIcon = menuBtn ? menuBtn.querySelector("i") : null;

    if (menuBtn && navLinks) {
        menuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = navLinks.classList.toggle("active");
            if (menuIcon) {
                menuIcon.classList.toggle("fa-bars", !isOpen);
                menuIcon.classList.toggle("fa-xmark", isOpen);
            }
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
                if (menuIcon) {
                    menuIcon.classList.remove("fa-xmark");
                    menuIcon.classList.add("fa-bars");
                }
            });
        });

        document.addEventListener("click", (e) => {
            if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) {
                if (navLinks.classList.contains("active")) {
                    navLinks.classList.remove("active");
                    if (menuIcon) {
                        menuIcon.classList.remove("fa-xmark");
                        menuIcon.classList.add("fa-bars");
                    }
                }
            }
        });
    }

    // ----------------------------------------
    // Expandable Business Contact Pill (ilyes.mp4 interaction)
    // ----------------------------------------
    const contactExpandWrap = document.getElementById("heroContactExpand");
    const contactTrigger = document.getElementById("heroContactTrigger");
    const contactClose = document.getElementById("heroContactClose");

    if (contactExpandWrap && contactTrigger) {
        contactTrigger.addEventListener("click", () => {
            contactExpandWrap.classList.add("is-open");
        });
        contactClose?.addEventListener("click", () => {
            contactExpandWrap.classList.remove("is-open");
        });
    }

    // ----------------------------------------
    // Project Card Tap / Keyboard Toggle (Mobile + Accessibility)
    // ----------------------------------------
    const projectCards = document.querySelectorAll(".project-card");
    projectCards.forEach(card => {
        card.addEventListener("click", (e) => {
            // Allow clicking Live Demo / GitHub / Play Store links directly
            if (e.target.closest("a")) return;

            const wasExpanded = card.classList.contains("is-expanded");
            projectCards.forEach(c => c.classList.remove("is-expanded"));
            if (!wasExpanded) {
                card.classList.add("is-expanded");
            }
        });

        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                if (e.target.closest("a")) return;
                e.preventDefault();
                card.click();
            }
        });
    });

    // ----------------------------------------
    // Homepage Live Project Search
    // ----------------------------------------
    const homeSearch = document.getElementById("homeProjectSearch");
    const homeGrid = document.getElementById("homeProjectsGrid");
    const homeEmpty = document.getElementById("homeEmptyState");

    if (homeSearch && homeGrid) {
        const homeCards = homeGrid.querySelectorAll(".project-card");
        homeSearch.addEventListener("input", () => {
            const query = homeSearch.value.trim().toLowerCase();
            let visibleCount = 0;

            homeCards.forEach(card => {
                const text = card.textContent.toLowerCase();
                const matches = !query || text.includes(query);
                card.style.display = matches ? "block" : "none";
                if (matches) visibleCount++;
            });

            if (homeEmpty) {
                homeEmpty.style.display = visibleCount === 0 ? "block" : "none";
            }
        });
    }

    // ----------------------------------------
    // Interactive 3D Developer Toolbox (#skills)
    // ----------------------------------------
    const TECH_DATA = {
        flutter: {
            name: "Flutter",
            color: "#FACC15",
            en: { cat: "Mobile Framework", desc: "Cross-platform UI toolkit for building natively compiled Android, iOS, and web apps from a single codebase." },
            ar: { cat: "تطوير الموبايل", desc: "إطار عمل متكامل لبناء تطبيقات أندرويد و iOS والويب بأداء أصلي من كود برمجي موحد." }
        },
        dart: {
            name: "Dart",
            color: "#22C55E",
            en: { cat: "Language", desc: "Client-optimized language powering fast, type-safe Flutter mobile applications and smooth 60fps interfaces." },
            ar: { cat: "لغة برمجة", desc: "لغة برمجة سريعة وآمنة للأنواع تُستخدم لتشغيل تطبيقات Flutter بسلاسة وأداء عالٍ." }
        },
        javascript: {
            name: "JavaScript",
            color: "#FACC15",
            en: { cat: "Web Core", desc: "Dynamic scripting language driving rich browser interactivity, DOM animations, and modern full-stack apps." },
            ar: { cat: "تطوير الويب", desc: "اللغة الأساسية لإضافة التفاعل والحركة والمنطق البرمجي المتقدم في صفحات وتطبيقات الويب." }
        },
        typescript: {
            name: "TypeScript",
            color: "#A855F7",
            en: { cat: "Typed JS", desc: "Strongly typed superset of JavaScript ensuring scalable, bug-resistant web and backend architectures." },
            ar: { cat: "تطوير الويب", desc: "امتداد قوي للـ JavaScript يوفر فحص الأنواع لبناء مشاريع ضخمة وموثوقة خالية من الأخطاء." }
        },
        html5: {
            name: "HTML5",
            color: "#EF4444",
            en: { cat: "Web Markup", desc: "Semantic, SEO-friendly document structure forming the accessible backbone of every web interface." },
            ar: { cat: "بنية الويب", desc: "البنية الدلالية القياسية لبناء صفحات ويب منظمة ومتوافقة مع محركات البحث ومعايير الوصول." }
        },
        css3: {
            name: "CSS3",
            color: "#A855F7",
            en: { cat: "Styling & 3D", desc: "Responsive layouts, Flexbox, CSS Grid, glassmorphism, and hardware-accelerated 3D transitions." },
            ar: { cat: "التصميم والتنسيق", desc: "تصميم واجهات متجاوبة وعصرية باستخدام Grid و Flexbox مع حركات ثلاثية الأبعاد سلسة." }
        },
        react: {
            name: "React",
            color: "#22C55E",
            en: { cat: "Frontend UI", desc: "Component-based library for building reactive dashboards, landing pages, and modular user interfaces." },
            ar: { cat: "واجهات أمامية", desc: "مكتبة لبناء واجهات مستخدم تفاعلية وسريعة عبر مكونات برمجية قابلة لإعادة الاستخدام." }
        },
        nextjs: {
            name: "Next.js",
            color: "#FFFFFF",
            en: { cat: "Full-Stack React", desc: "Production React framework delivering server rendering, SEO optimization, API routes, and edge speed." },
            ar: { cat: "إطار عمل متكامل", desc: "إطار عمل React احترافي يدعم الأداء الفائق وتحسين محركات البحث وبناء منصات كاملة." }
        },
        nodejs: {
            name: "Node.js",
            color: "#22C55E",
            en: { cat: "Backend Runtime", desc: "Event-driven JavaScript runtime powering REST APIs, serverless functions, and real-time services." },
            ar: { cat: "بيئة الخادم", desc: "بيئة تشغيل سريعة لبناء واجهات برمجة التطبيقات (APIs) ودوال الخادم السحابية." }
        },
        express: {
            name: "Express.js",
            color: "#FACC15",
            en: { cat: "Backend API", desc: "Minimalist Node.js web framework for clean routing, middleware validation, and secure backend endpoints." },
            ar: { cat: "إطار خادم", desc: "إطار عمل خفيف لـ Node.js لتنظيم المسارات وحماية الطلبات وبناء خدمات خلفية منظمة." }
        },
        mysql: {
            name: "MySQL",
            color: "#A855F7",
            en: { cat: "Relational DB", desc: "Reliable structured relational database for organized business data, queries, and transactional integrity." },
            ar: { cat: "قاعدة بيانات", desc: "نظام إدارة قواعد بيانات علائقية موثوق لتخزين بيانات المشاريع والأعمال وتنظيم الاستعلامات." }
        },
        firebase: {
            name: "Firebase",
            color: "#FACC15",
            en: { cat: "Cloud & Auth", desc: "Google cloud suite for mobile authentication, push notifications, real-time sync, and app analytics." },
            ar: { cat: "سحابة جوجل", desc: "منصة متكاملة من جوجل لمصادقة المستخدمين والإشعارات الفورية ومزامنة بيانات التطبيقات." }
        },
        supabase: {
            name: "Supabase",
            color: "#22C55E",
            en: { cat: "Postgres & RLS", desc: "Open-source backend platform offering Postgres databases, authentication, storage, and Row-Level Security." },
            ar: { cat: "خادم وقواعد بيانات", desc: "منصة خلفية مبنية على Postgres مع مصادقة وتخزين ملفات وقواعد أمان صارمة للبيانات." }
        },
        git: {
            name: "Git",
            color: "#EF4444",
            en: { cat: "Version Control", desc: "Distributed version control system tracking clean commit history, branching, and safe code rollbacks." },
            ar: { cat: "إدارة النسخ", desc: "نظام للتحكم في نسخ الكود البرمجي وتتبع التعديلات والعمل بأمان عبر الفروع البرمجية." }
        },
        github: {
            name: "GitHub",
            color: "#FFFFFF",
            en: { cat: "Code & CI/CD", desc: "Cloud repository hosting for project collaboration, automated deployments, and portfolio version management." },
            ar: { cat: "استضافة الأكواد", desc: "منصة لاستضافة المستودعات البرمجية وإدارة المشاريع والربط التلقائي مع النشر السحابي." }
        },
        python: {
            name: "Python",
            color: "#FACC15",
            en: { cat: "Automation & AI", desc: "Versatile language used for backend scripting, data processing, automation workflows, and AI integration." },
            ar: { cat: "الأتمتة والذكاء", desc: "لغة متعددة الاستخدامات لكتابة السكربتات، أتمتة المهام، معالجة البيانات وتطبيقات الذكاء." }
        },
        unity: {
            name: "Unity",
            color: "#A855F7",
            en: { cat: "3D & Game Engine", desc: "Real-time 3D and interactive simulation engine for cross-platform mobile and desktop experiences." },
            ar: { cat: "محرك ألعاب و 3D", desc: "محرك قوي لتطوير الألعاب والتجارب التفاعلية ثلاثية الأبعاد على الهواتف والحاسوب." }
        },
        ai: {
            name: "AI Tools",
            color: "#A855F7",
            en: { cat: "AI Engineering", desc: "Modern LLM APIs, Google AI Studio, prompt workflows, and intelligent automation integrated into apps." },
            ar: { cat: "أدوات الذكاء الاصطناعي", desc: "دمج نماذج الذكاء الاصطناعي و Google AI Studio وأدوات الأتمتة الذكية داخل المواقع والتطبيقات." }
        }
    };

    const toolboxStage = document.getElementById("toolboxStage");
    const toolboxCase = document.getElementById("toolboxCase");
    const toolboxLid = document.getElementById("toolboxLid");
    const toolboxToggleBtn = document.getElementById("toolboxToggleBtn");
    const toolboxToggleLabel = document.getElementById("toolboxToggleLabel");
    const toolboxReadinessPct = document.getElementById("toolboxReadinessPct");
    const toolboxProgressFill = document.getElementById("toolboxProgressFill");
    const toolboxKeys = document.querySelectorAll(".tech-key");
    const toolboxCatPills = document.querySelectorAll(".toolbox-cat-pill");
    const inspectorIcon = document.getElementById("inspectorIcon");
    const inspectorName = document.getElementById("inspectorName");
    const inspectorCategory = document.getElementById("inspectorCategory");
    const inspectorDesc = document.getElementById("inspectorDesc");

    let activeTechKey = "flutter";

    function selectTechKey(techId) {
        const meta = TECH_DATA[techId];
        if (!meta) return;
        activeTechKey = techId;

        toolboxKeys.forEach((btn) => {
            const match = btn.dataset.tech === techId;
            btn.classList.toggle("is-selected", match);
            if (match && inspectorIcon) {
                const srcIcon = btn.querySelector(".key-icon");
                if (srcIcon) {
                    inspectorIcon.innerHTML = srcIcon.innerHTML;
                    inspectorIcon.style.color = meta.color;
                    inspectorIcon.style.borderColor = meta.color;
                }
            }
        });

        const lang = currentLang === "ar" ? "ar" : "en";
        if (inspectorName) inspectorName.textContent = meta.name;
        if (inspectorCategory) inspectorCategory.textContent = meta[lang].cat;
        if (inspectorDesc) inspectorDesc.textContent = meta[lang].desc;
    }

    function setToolboxOpen(isOpen) {
        if (!toolboxCase || !toolboxStage) return;
        toolboxCase.classList.toggle("is-open", isOpen);
        toolboxStage.classList.toggle("is-open", isOpen);

        if (toolboxToggleBtn) {
            toolboxToggleBtn.setAttribute("aria-expanded", String(isOpen));
            toolboxToggleBtn.classList.toggle("is-closed", !isOpen);
        }
        if (toolboxToggleLabel) {
            const lang = currentLang === "ar" ? "ar" : "en";
            const textMap = {
                en: isOpen ? "Close Toolbox" : "Open Toolbox",
                ar: isOpen ? "أغلق الحقيبة" : "افتح الحقيبة"
            };
            toolboxToggleLabel.textContent = textMap[lang];
        }
        if (toolboxReadinessPct && toolboxProgressFill) {
            toolboxReadinessPct.textContent = isOpen ? "100%" : "0%";
            toolboxProgressFill.style.width = isOpen ? "100%" : "0%";
        }
    }

    window.syncToolboxLanguage = function (lang) {
        selectTechKey(activeTechKey);
        if (toolboxCase) {
            const isOpen = toolboxCase.classList.contains("is-open");
            if (toolboxToggleLabel) {
                toolboxToggleLabel.textContent =
                    lang === "ar"
                        ? isOpen ? "أغلق الحقيبة" : "افتح الحقيبة"
                        : isOpen ? "Close Toolbox" : "Open Toolbox";
            }
        }
    };

    if (toolboxCase && toolboxStage) {
        toolboxToggleBtn?.addEventListener("click", () => {
            const isOpen = toolboxCase.classList.contains("is-open");
            setToolboxOpen(!isOpen);
        });

        toolboxLid?.addEventListener("click", () => {
            const isOpen = toolboxCase.classList.contains("is-open");
            setToolboxOpen(!isOpen);
        });

        toolboxLid?.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toolboxLid.click();
            }
        });

        toolboxKeys.forEach((btn) => {
            btn.addEventListener("click", () => {
                if (!toolboxCase.classList.contains("is-open")) {
                    setToolboxOpen(true);
                }
                selectTechKey(btn.dataset.tech);
            });
        });

        toolboxCatPills.forEach((pill) => {
            pill.addEventListener("click", () => {
                if (!toolboxCase.classList.contains("is-open")) {
                    setToolboxOpen(true);
                }
                toolboxCatPills.forEach((p) => p.classList.remove("active"));
                pill.classList.add("active");

                const cat = pill.dataset.cat || "all";
                let firstMatch = null;
                let matchCount = 0;

                toolboxKeys.forEach((btn) => {
                    const matches = cat === "all" || btn.dataset.cat === cat;
                    btn.classList.toggle("is-dimmed", !matches);
                    if (matches) {
                        matchCount++;
                        if (!firstMatch) firstMatch = btn.dataset.tech;
                    }
                });

                if (toolboxReadinessPct && toolboxProgressFill) {
                    const pct = cat === "all" ? 100 : Math.round((matchCount / toolboxKeys.length) * 100);
                    toolboxReadinessPct.textContent = `${pct}%`;
                    toolboxProgressFill.style.width = `${pct}%`;
                }

                if (firstMatch) selectTechKey(firstMatch);
            });
        });

        // Subtle 3D tilt on desktop hover
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            let rafId = null;
            toolboxStage.addEventListener("mousemove", (e) => {
                if (rafId) cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(() => {
                    const rect = toolboxStage.getBoundingClientRect();
                    const xRel = (e.clientX - rect.left) / rect.width - 0.5;
                    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
                    toolboxCase.style.setProperty("--tilt-y", `${(xRel * 8).toFixed(2)}deg`);
                    toolboxCase.style.setProperty("--tilt-x", `${(-yRel * 6).toFixed(2)}deg`);
                });
            });

            toolboxStage.addEventListener("mouseleave", () => {
                toolboxCase.style.setProperty("--tilt-y", "0deg");
                toolboxCase.style.setProperty("--tilt-x", "0deg");
            });
        }

        // Initialize active inspector language on load
        selectTechKey("flutter");
    }

    // ----------------------------------------
    // Typed.js Animation
    // ----------------------------------------
    const typingElement = document.getElementById("typing");
    if (typingElement && typeof Typed !== "undefined") {
        new Typed("#typing", {
            strings: [
                "Full Stack Developer",
                "Mobile App Developer",
                "AI Developer",
                "Creative Designer"
            ],
            typeSpeed: 60,
            backSpeed: 35,
            backDelay: 1800,
            loop: true
        });
    }

    // ----------------------------------------
    // AOS Initialization
    // ----------------------------------------
    if (typeof AOS !== "undefined") {
        AOS.init({
            duration: 700,
            once: true,
            offset: 40
        });
    }
});


// ==========================================
// Configurable Stats & 100% Skills Mastery
// ==========================================
window.PORTFOLIO_CONFIG = {
    stats: {
        exp: "4+",
        projects: "50+",
        clients: "30+",
        satisfaction: "100%"
    },
    skillsPct: {
        html: 100,
        css: 100,
        js: 100,
        react: 100,
        nextjs: 100,
        typescript: 100,
        nodejs: 100,
        tailwind: 100,
        firebase: 100
    }
};

document.addEventListener("DOMContentLoaded", () => {
    // Apply configurable stats
    Object.entries(window.PORTFOLIO_CONFIG.stats).forEach(([key, val]) => {
        const card = document.querySelector(`.nx-stat-card[data-stat-key="${key}"] .nx-stat-val`);
        if (card) card.textContent = val;
    });

    // Apply configurable skill percentages (default 100%)
    Object.entries(window.PORTFOLIO_CONFIG.skillsPct).forEach(([id, pct]) => {
        const row = document.querySelector(`.nx-skill-row[data-skill-id="${id}"]`);
        if (!row) return;
        const pctEl = row.querySelector(".nx-skill-pct");
        const barEl = row.querySelector(".nx-progress-fill");
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
    });

    // Focus contact form on CTA button click
    const ctaBtn = document.getElementById("toggleContactFormBtn");
    const nameInput = document.getElementById("name");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");
    const contactPanel = document.getElementById("contactFormPanel");

    ctaBtn?.addEventListener("click", () => {
        contactPanel?.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => nameInput?.focus(), 400);
    });

    // Auto-fill subject & message when clicking an Offer package button
    const OFFER_PRESETS = {
        "telegram-bot": {
            en: {
                subject: "Offer Request: Custom Telegram Bot",
                message: "Hello Mouad, I would like to order a Custom Telegram Bot (interactive menus, database & admin dashboard, AI/automation, and 24/7 cloud hosting). Please contact me to discuss details."
            },
            ar: {
                subject: "طلب عرض: بوت تيليغرام احترافي",
                message: "مرحباً معاذ، أرغب في طلب بوت تيليغرام احترافي (قوائم تفاعلية، لوحة تحكم وقاعدة بيانات، أتمتة/ذكاء اصطناعي، واستضافة 24/7). يرجى التواصل معي لمناقشة التفاصيل."
            }
        },
        "mobile-app": {
            en: {
                subject: "Offer Request: Mobile App (Android / iOS)",
                message: "Hello Mouad, I would like to start a Mobile App project with Flutter & Firebase (custom UI/UX, APK/AAB ready for Google Play, and 14-day closed testing support). Please contact me to get started."
            },
            ar: {
                subject: "طلب عرض: تطبيق موبايل (Android / iOS)",
                message: "مرحباً معاذ، أرغب في بدء مشروع تطبيق موبايل بـ Flutter وFirebase (تصميم UI/UX مخصص، نسخة APK/AAB جاهزة لـ Google Play، ودعم اختبار الـ 14 يوم). يرجى التواصل معي للبدء."
            }
        },
        "website": {
            en: {
                subject: "Offer Request: Pro Website or Online Store",
                message: "Hello Mouad, I would like to build a Pro Website or Online Store (responsive multi-language design, admin panel, SEO & Vercel deployment). Please contact me to discuss the project."
            },
            ar: {
                subject: "طلب عرض: موقع إلكتروني أو متجر متكامل",
                message: "مرحباً معاذ، أرغب في إنشاء موقع إلكتروني أو متجر متكامل (تصميم متجاوب متعدد اللغات، لوحة تحكم، تحسين SEO، ونشر على Vercel). يرجى التواصل معي لمناقشة المشروع."
            }
        }
    };

    document.querySelectorAll(".offer-btn[data-offer]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const key = btn.getAttribute("data-offer");
            const lang = currentLang === "ar" ? "ar" : "en";
            const preset = OFFER_PRESETS[key]?.[lang];
            if (preset) {
                if (subjectInput) subjectInput.value = preset.subject;
                if (messageInput) messageInput.value = preset.message;
            }
            contactPanel?.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => nameInput?.focus(), 450);
        });
    });
});
