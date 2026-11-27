document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    const menuToggle = document.getElementById('menuToggle');
    const navContent = document.getElementById('navContent');
    const mobileCta = document.querySelector('.mobile-cta-reach');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileNav = window.matchMedia('(max-width: 860px)');
    let menuOpen = false;
    let ticking = false;

    const setMenu = (open, restoreFocus = false) => {
        if (!menuToggle || !navContent) return;
        menuOpen = open;
        menuToggle.classList.toggle('active', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        navContent.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        if (open) {
            navContent.querySelector('a')?.focus({ preventScroll: true });
        } else if (restoreFocus) {
            menuToggle.focus({ preventScroll: true });
        }
    };

    const updateOnScroll = () => {
        header?.classList.toggle('scrolled', window.scrollY > 24);
        if (mobileCta) {
            const shouldShow = window.matchMedia('(max-width: 600px)').matches && window.scrollY > 320;
            mobileCta.classList.toggle('visible', shouldShow);
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateOnScroll);
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        if (!mobileNav.matches && menuOpen) setMenu(false);
        updateOnScroll();
    });

    menuToggle?.addEventListener('click', () => setMenu(!menuOpen));

    navContent?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('click', event => {
        if (menuOpen && !event.target.closest('nav')) setMenu(false);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menuOpen) setMenu(false, true);
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', event => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({
                behavior: reducedMotion.matches ? 'auto' : 'smooth',
                block: 'start'
            });
        });
    });

    const reveals = document.querySelectorAll('.reveal');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
        reveals.forEach(element => element.classList.add('visible'));
    } else {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(element => revealObserver.observe(element));
    }

    updateOnScroll();
});
