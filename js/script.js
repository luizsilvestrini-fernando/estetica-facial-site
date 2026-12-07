document.addEventListener('DOMContentLoaded', function () {
    // ---- Banner de consentimento ----
    var banner = document.getElementById('consent-banner');
    var consent = window.__trackingConsent;
    if (banner && consent !== 'granted' && consent !== 'denied') banner.hidden = false;

    function closeBanner(granted) {
        if (typeof window.setTrackingConsent === 'function') window.setTrackingConsent(granted);
        if (banner) banner.hidden = true;
    }
    var accept = document.getElementById('consent-accept');
    var decline = document.getElementById('consent-decline');
    if (accept) accept.addEventListener('click', function () { closeBanner(true); });
    if (decline) decline.addEventListener('click', function () { closeBanner(false); });

    // ---- Menu mobile ----
    var menuBtn = document.querySelector('.mobile-menu-btn');
    var navLinks = document.querySelector('.nav-links');
    function setMenu(open) {
        if (!navLinks || !menuBtn) return;
        navLinks.classList.toggle('active', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var icon = menuBtn.querySelector('i');
        if (icon) { icon.classList.toggle('fa-bars', !open); icon.classList.toggle('fa-times', open); }
    }
    if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!navLinks.classList.contains('active')); });
    document.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

    // ---- Header com sombra ao rolar + barra fixa mobile ----
    var header = document.getElementById('header');
    var stickyCta = document.querySelector('.mobile-cta-bar');
    function onScroll() {
        var y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 50);
        if (stickyCta) stickyCta.classList.toggle('visible', y > 400);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---- Animação de entrada ----
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('active'); obs.unobserve(e.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { obs.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('active'); });
    }

    // ---- Links de WhatsApp: origem da campanha + conversões ----
    var source = typeof window.getAttributionSource === 'function' ? window.getAttributionSource() : '';
    var cfg = window.__TRACKING_CONFIG || {};

    document.querySelectorAll('a[href*="wa.me"]').forEach(function (link) {
        // Acrescenta código de origem na mensagem (ex.: "[ref: google]") para saber de onde veio o lead
        if (source) {
            try {
                var url = new URL(link.href);
                var text = url.searchParams.get('text') || 'Olá! Gostaria de agendar uma avaliação.';
                url.searchParams.set('text', text + ' [ref: ' + source + ']');
                link.href = url.toString();
            } catch (e) {}
        }

        link.addEventListener('click', function () {
            var label = link.getAttribute('data-cta') || 'whatsapp';
            var procedure = link.getAttribute('data-procedure') || document.documentElement.getAttribute('data-procedure') || '';

            // Google Ads / GA4: sempre enviados; o Consent Mode decide se usa cookies ou ping anônimo.
            if (typeof window.gtag === 'function') {
                if (cfg.googleAdsWhatsappLabel) {
                    gtag('event', 'conversion', { send_to: cfg.googleAdsWhatsappLabel });
                }
                gtag('event', 'generate_lead', { method: 'whatsapp', cta: label, procedure: procedure, source: source });
            }
            // Meta Pixel: somente com consentimento (LGPD)
            if (window.__trackingConsent === 'granted' && typeof window.fbq === 'function') {
                fbq('track', 'Contact', { content_name: procedure || label });
            }
        });
    });

    // ---- Ano no rodapé ----
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
});
