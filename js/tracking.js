/*
 * Tracking: Google Ads + GA4 (Consent Mode v2) e Meta Pixel (somente com consentimento).
 * Carregar SINCRONO no <head>, antes de qualquer outro script.
 */
(function () {
    var CONFIG = {
        googleAdsId: 'AW-16663688962',
        googleAdsWhatsappLabel: 'AW-16663688962/0lmZCJaEmY4cEILu7ok-',
        ga4Id: 'G-XXXXXXXXXX', // TODO: substituir pelo ID do GA4
        metaPixelId: '404375869425517'
    };
    window.__TRACKING_CONFIG = CONFIG;

    // ---- Consentimento ----
    var stored = '';
    try { stored = localStorage.getItem('tracking_consent') || ''; } catch (e) {}
    window.__trackingConsent = stored;

    function consentState(granted) {
        var v = granted ? 'granted' : 'denied';
        return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
    }

    // ---- gtag + Consent Mode v2 ----
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    var defaults = consentState(stored === 'granted');
    defaults.wait_for_update = 500;
    gtag('consent', 'default', defaults);
    gtag('set', 'ads_data_redaction', stored !== 'granted');
    gtag('set', 'url_passthrough', true);
    gtag('js', new Date());
    gtag('config', CONFIG.googleAdsId);
    var hasGa4 = CONFIG.ga4Id && CONFIG.ga4Id.indexOf('XXXX') === -1;
    if (hasGa4) gtag('config', CONFIG.ga4Id);

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + (hasGa4 ? CONFIG.ga4Id : CONFIG.googleAdsId);
    document.head.appendChild(s);

    // ---- Meta Pixel ----
    window.__initMetaPixel = function () {
        if (!CONFIG.metaPixelId || (window.fbq && window.fbq.loaded)) return;
        !function (f, b, e, v, n, t, x) {
            if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
            if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
            t = b.createElement(e); t.async = !0; t.src = v; x = b.getElementsByTagName(e)[0]; x.parentNode.insertBefore(t, x);
        }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', CONFIG.metaPixelId);
        fbq('track', 'PageView');
        var vc = document.documentElement.getAttribute('data-procedure');
        if (vc) fbq('track', 'ViewContent', { content_name: vc });
    };
    if (stored === 'granted') window.__initMetaPixel();

    window.setTrackingConsent = function (granted) {
        var next = granted ? 'granted' : 'denied';
        window.__trackingConsent = next;
        try { localStorage.setItem('tracking_consent', next); } catch (e) {}
        gtag('consent', 'update', consentState(granted));
        gtag('set', 'ads_data_redaction', !granted);
        if (granted) window.__initMetaPixel();
    };

    // ---- Atribuição (UTM / gclid / fbclid) ----
    try {
        var params = new URLSearchParams(location.search);
        var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
        var found = {};
        var any = false;
        keys.forEach(function (k) { var v = params.get(k); if (v) { found[k] = v; any = true; } });
        if (any) sessionStorage.setItem('attribution', JSON.stringify(found));
    } catch (e) {}

    window.getAttributionSource = function () {
        var a = {};
        try { a = JSON.parse(sessionStorage.getItem('attribution') || '{}'); } catch (e) {}
        if (a.gclid || a.gbraid || a.wbraid) return 'google';
        if (a.fbclid) return 'instagram';
        if (a.utm_source) return a.utm_source.toLowerCase();
        var ref = document.referrer || '';
        if (/instagram\./.test(ref)) return 'instagram';
        if (/facebook\./.test(ref)) return 'facebook';
        if (/google\./.test(ref)) return 'google-organico';
        return '';
    };
})();
