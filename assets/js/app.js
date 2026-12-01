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
