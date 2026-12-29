/* Optional, user-initiated Lodgify adapter. No network requests while disabled. */
(() => {
  'use strict';
  const box = document.querySelector('#provider-booking');
  if (!box) return;
  const message = box.querySelector('[data-provider-status]');
  const button = box.querySelector('[data-provider-load]');
  const host = box.querySelector('[data-provider-host]');
  const fallback = box.querySelector('[data-provider-fallback]');
  const providerOrigins = new Set(['https://app.lodgify.com', 'https://cdn.lodgify.com', 'https://static.lodgify.com']);
  let started = false;

  function safeProviderUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password &&
        (url.hostname === 'lodgify.com' || url.hostname.endsWith('.lodgify.com'));
    } catch { return false; }
  }
  function validateConfig(config, pageUrl = location.href) {
    if (!config || config.enabled !== true) return { ok: false, reason: 'disabled' };
    if (config.provider !== 'lodgify') return { ok: false, reason: 'unsupported-provider' };
    if (config.mode !== 'inquiry-only') return { ok: false, reason: 'inquiry-only-required' };
    if (config.inquiryOnlyVerified !== true) return { ok: false, reason: 'inquiry-only-not-verified' };
    let page, script;
    try { page = new URL(pageUrl); script = new URL(config.scriptUrl); }
    catch { return { ok: false, reason: 'missing-or-invalid-url' }; }
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(page.hostname);
    if (page.protocol !== 'https:' && !(loopback && page.protocol === 'http:' && config.allowLocalPreview === true)) return { ok: false, reason: 'https-required' };
    if (script.username || script.password || !providerOrigins.has(script.origin) || !script.pathname.endsWith('.js')) return { ok: false, reason: 'unapproved-script' };
    if (!/^[a-zA-Z][\w-]*$/.test(config.rootId || '')) return { ok: false, reason: 'invalid-root-id' };
    const attributes = config.widgetAttributes;
    if (!attributes || !/^\d+$/.test(attributes['data-website-id'] || '')) return { ok: false, reason: 'website-id-required' };
    if (!safeProviderUrl(attributes['data-search-page-url'] || attributes['data-checkout-page-url'])) return { ok: false, reason: 'booking-url-required' };
    if (Object.entries(attributes).some(([key, value]) => !/^data-[a-z0-9-]+$/.test(key) || typeof value !== 'string')) return { ok: false, reason: 'invalid-widget-attributes' };
    if (config.fallbackUrl && !safeProviderUrl(config.fallbackUrl)) return { ok: false, reason: 'invalid-fallback-url' };
    return { ok: true };
  }
  function policyAllowsScript(config) {
    const policy = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || '';
    const directives = policy.split(';').map(value => value.trim().split(/\s+/));
    const sources = directives.find(parts => parts[0] === 'script-src') || directives.find(parts => parts[0] === 'default-src');
    return sources?.slice(1).includes(new URL(config.scriptUrl).origin) === true;
  }
  function showFallback(config) {
    if (!config.fallbackUrl || !safeProviderUrl(config.fallbackUrl)) return;
    fallback.href = config.fallbackUrl;
    fallback.hidden = false;
  }
  const stayTab = document.querySelector('#tab-stay');
  if (stayTab) {
    function syncOffering() { box.hidden = stayTab.getAttribute('aria-selected') !== 'true'; }
    new MutationObserver(syncOffering).observe(stayTab, { attributes: true, attributeFilter: ['aria-selected'] });
    syncOffering();
  }
  const config = window.MOKSHA_BOOKING;
  // Expose pure configuration validation for local tests and activation diagnostics.
  window.MokshaBooking = Object.freeze({ validateConfig });
  const validation = validateConfig(config);
  if (!validation.ok || !policyAllowsScript(config)) return;
  message.textContent = 'Load Lodgify to send a stay inquiry for the team to review. No instant booking or payment is offered in this inquiry flow. Your browser will connect to Lodgify; the local draft below remains separate.';
  button.hidden = false;
  button.addEventListener('click', () => {
    if (started) return;
    started = true;
    button.disabled = true;
    button.textContent = 'Loading inquiry service…';
    message.textContent = 'Requesting the external inquiry service. Sending an inquiry does not confirm a reservation.';
    const root = document.createElement('div');
    root.id = config.rootId;
    Object.entries(config.widgetAttributes).forEach(([key, value]) => root.setAttribute(key, value));
    host.append(root);
    host.hidden = false;
    const script = document.createElement('script');
    script.src = config.scriptUrl;
    script.async = true;
    script.referrerPolicy = 'strict-origin-when-cross-origin';
    let settled = false;
    let timer;
    const observer = new MutationObserver(() => {
      if (!root.children.length || settled) return;
      settled = true;
      clearTimeout(timer);
      observer.disconnect();
      message.textContent = 'The lodging inquiry interface is displayed below. Requests require review and do not confirm lodging or treatment or take payment. Clinical arrangements remain with the clinic; the local draft form is separate.';
      button.hidden = true;
      const footerStatus = document.querySelector('.footer-bottom span');
      if (footerStatus) footerStatus.textContent = 'Inquiry only · requests require review';
      showFallback(config);
    });
    function fail() {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      observer.disconnect();
      script.remove();
      host.replaceChildren();
      host.hidden = true;
      button.hidden = true;
      message.textContent = 'The external inquiry service could not be displayed. You can still prepare a local inquiry draft below; it will not be sent.';
      showFallback(config);
    }
    observer.observe(root, { childList: true, subtree: true });
    script.addEventListener('error', fail, { once: true });
    timer = setTimeout(fail, 20000);
    host.append(script);
  });
})();
