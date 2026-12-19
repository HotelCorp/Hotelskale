document.addEventListener('DOMContentLoaded', function () {
    const navbar = document.querySelector('.navbar');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const themeToggle = document.querySelector('.theme-toggle');
    const body = document.body;


    /* NAVBAR SCROLL EFFECT + TOP HIDE/SHOW */
    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;

        // Show navbar once you leave the very top, hide again when you return
        if (scrollY > 100) {
            document.body.classList.remove('navbar-hidden-initial');
            document.body.classList.add('navbar-visible');
        } else {
            document.body.classList.add('navbar-hidden-initial');
            document.body.classList.remove('navbar-visible');
        }

        // Subtle shadow / lift on further scroll
        if (scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll);

    /* MOBILE MENU */
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', function () {
            const open = navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active', open);
            mobileMenuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            mobileMenuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
    }

    /* SMOOTH SCROLL FOR ANCHOR LINKS */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();

            const rect = targetElement.getBoundingClientRect();
            const offsetTop = rect.top + window.pageYOffset - 90;

            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });

            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                mobileMenuToggle.classList.remove('active');
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    /* THEME TOGGLE (DARK / LIGHT) */
    const THEME_KEY = 'hotel-skale-theme';

    function applyTheme(theme) {
        const normalized = theme === 'light' ? 'light' : 'dark';
        body.setAttribute('data-theme', normalized);
        try { localStorage.setItem(THEME_KEY, normalized); } catch (e) { /* storage blocked */ }
    }

    // Initial theme: saved preference or prefers-color-scheme
    (function initTheme() {
        let saved = null;
        try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* storage blocked */ }
        if (saved === 'light' || saved === 'dark') {
            applyTheme(saved);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            applyTheme('dark');
        } else {
            applyTheme('light');
        }
    })();

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const current = body.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'light' ? 'dark' : 'light';
            applyTheme(next);
        });
    }

    /* FOOTER YEAR */
    document.querySelectorAll('.js-year').forEach(el => { el.textContent = new Date().getFullYear(); });

    /* SIMPLE FADE/SLIDE ANIMATIONS ON SCROLL
       Stagger only within each group of siblings, so cards lower on the page
       don't wait seconds to appear. Skipped for reduced-motion users. */
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        document.querySelectorAll('.figure-card, .feature-card, .value-card, .testimonies-card, .testimonies-histogram, .case-card, .proof-card, .vs-row')
            .forEach(el => {
                const siblings = Array.from(el.parentElement.children).filter(c => c.className === el.className);
                const delay = Math.min(siblings.indexOf(el), 5) * 0.08;
                el.style.opacity = '0';
                el.style.transform = 'translateY(22px)';
                el.style.transition =
                    `opacity 0.8s cubic-bezier(0.22, 0.61, 0.36, 1) ${delay}s, ` +
                    `transform 0.8s cubic-bezier(0.22, 0.61, 0.36, 1) ${delay}s`;
                revealObserver.observe(el);
            });
    }
});
