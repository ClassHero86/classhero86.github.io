/*! © 2026 86 Studio. Short-lived acquisition diagnostics; never classroom content. */
(function () {
  'use strict';
  if (window.CH_FUNNEL) return;
  const endpoint = 'https://rkqtivbzdxgbcnzekkci.supabase.co/functions/v1/funnel-event';
  const apiKey = 'sb_publishable_xkegoxxNAqF8WTdAimTLLw_V2LN-ssq';
  const key = 'ch_funnel_v1', ttl = 30 * 60 * 1000;
  const sources = ['threads', 'instagram', 'tiktok', 'x', 'facebook', 'youtube'];
  const details = { landing_view: ['none'], guest_ready: ['none'], signup_click: ['none'],
    signup_success: ['session_created', 'confirmation_pending'],
    signup_error: ['validation', 'network', 'rate_limit', 'server', 'unknown'] };
  // Capture only here, before the guest sandbox replaces browser storage/fetch.
  // No native capability, credentials or arbitrary payload is exposed by CH_FUNNEL.
  let storage, nativeFetch, state;
  try { storage = window.sessionStorage; } catch (_) {}
  try { nativeFetch = window.fetch.bind(window); } catch (_) {}
  const disabled = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  function save() { try { storage && storage.setItem(key, JSON.stringify(state)); } catch (_) {} }
  function session() {
    const now = Date.now();
    if (!state) { try { state = JSON.parse(storage && storage.getItem(key)); } catch (_) {} }
    if (!state || typeof state.id !== 'string' || !/^[0-9a-f-]{36}$/.test(state.id) ||
        !Number.isFinite(state.at) || now < state.at || now - state.at >= ttl ||
        !['unknown', ...sources].includes(state.source) || !Array.isArray(state.sent)) {
      const source = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
      state = { id: crypto.randomUUID(), at: now, source: sources.includes(source) ? source : 'unknown', sent: [] };
      save();
    }
    return state;
  }
  function track(event, detail = 'none') {
    try {
      if (disabled || !nativeFetch || !Object.hasOwn(details, event) || !details[event].includes(detail)) return;
      const current = session(), eventKey = event + ':' + detail;
      if (current.sent.includes(eventKey) || current.sent.length >= 12) return;
      current.sent.push(eventKey); save();
      const lang = new URLSearchParams(location.search).get('lang') === 'en' || /^\/en(?:\/|$)/.test(location.pathname) ? 'en' : 'zh';
      const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 2500);
      void nativeFetch(endpoint, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
        keepalive: true, signal: controller.signal, headers: { 'Content-Type': 'application/json', apikey: apiKey },
        body: JSON.stringify({ session_id: current.id, event_name: event, detail, source: current.source, lang })
      }).catch(() => {}).finally(() => clearTimeout(timer));
    } catch (_) { /* Diagnostics never block navigation, signup or the demo. */ }
  }
  function error(issue) {
    const code = String(issue && issue.code || ''), status = Number(issue && issue.status);
    const message = String(issue && issue.message || '');
    const detail = status === 429 || /rate_limit|over_.*limit/.test(code) ? 'rate_limit' :
      status >= 500 ? 'server' : /fetch|network|timeout|abort/i.test(code + ' ' + message) ? 'network' :
      status >= 400 && status < 500 ? 'validation' : 'unknown';
    track('signup_error', detail);
  }
  window.CH_FUNNEL = Object.freeze({ track, error });
  // Initialize before guest isolation even when the first event happens later.
  if (!disabled) { try { session(); } catch (_) {} }
  document.addEventListener('click', function (event) {
    const target = event.target && event.target.closest && event.target.closest('#chGuestCreate,[data-m="up"],a[href*="auth=signup"]');
    if (target) track('signup_click');
  }, true);
  if (/^\/(?:en\/)?(?:index\.html)?$/.test(location.pathname)) track('landing_view');
})();
