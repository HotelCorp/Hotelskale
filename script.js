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

    /* SCREENSHOT VIEWER
       Opens proof screenshots in an on-page viewer instead of a new tab, so
       visitors (especially on phones / WhatsApp's browser) can always get back.
       Closes on the X, a tap outside the image, Escape, or the phone's Back button. */
    const proofLinks = Array.from(document.querySelectorAll('.proof-card a'));
    if (proofLinks.length) {
        const box = document.createElement('div');
        box.className = 'lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', 'Screenshot viewer');
        box.hidden = true;
        box.innerHTML =
            '<button type="button" class="lightbox-close" aria-label="Close">&times;</button>' +
            '<button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous screenshot">&#8249;</button>' +
            '<figure class="lightbox-figure"><img alt=""><figcaption></figcaption></figure>' +
            '<button type="button" class="lightbox-nav lightbox-next" aria-label="Next screenshot">&#8250;</button>';
        document.body.appendChild(box);

        const img = box.querySelector('img');
        const cap = box.querySelector('figcaption');
        const closeBtn = box.querySelector('.lightbox-close');
        let current = -1;
        let lastFocus = null;
        let pushedState = false;

        const show = i => {
            current = (i + proofLinks.length) % proofLinks.length;
            const link = proofLinks[current];
            const thumb = link.querySelector('img');
            const caption = link.closest('figure').querySelector('figcaption');
            img.src = link.getAttribute('href');
            img.alt = thumb ? thumb.alt : '';
            cap.innerHTML = caption ? caption.innerHTML : '';
        };

        const open = i => {
            lastFocus = document.activeElement;
            show(i);
            box.hidden = false;
            document.body.classList.add('lightbox-open');
            try { history.pushState({ lightbox: true }, ''); pushedState = true; } catch (e) { pushedState = false; }
            closeBtn.focus();
        };

        const hide = () => {
            if (box.hidden) return;
            box.hidden = true;
            img.removeAttribute('src');
            document.body.classList.remove('lightbox-open');
            if (lastFocus) lastFocus.focus();
        };

        // Closing via X / backdrop / Escape also pops the history entry we added,
        // so the Back button isn't left pointing at a closed viewer.
        const close = () => {
            if (box.hidden) return;
            if (pushedState && history.state && history.state.lightbox) { pushedState = false; history.back(); }
            else hide();
        };

        window.addEventListener('popstate', () => { pushedState = false; hide(); });

        proofLinks.forEach((link, i) => {
            link.addEventListener('click', e => { e.preventDefault(); open(i); });
        });

        closeBtn.addEventListener('click', close);
        box.querySelector('.lightbox-prev').addEventListener('click', e => { e.stopPropagation(); show(current - 1); });
        box.querySelector('.lightbox-next').addEventListener('click', e => { e.stopPropagation(); show(current + 1); });
        box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('lightbox-figure')) close(); });

        document.addEventListener('keydown', e => {
            if (box.hidden) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowLeft') show(current - 1);
            else if (e.key === 'ArrowRight') show(current + 1);
            else if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
        });

        // Swipe left/right on phones to move between screenshots.
        let touchX = null;
        box.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
        box.addEventListener('touchend', e => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            touchX = null;
            if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
        });
    }
});
