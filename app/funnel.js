/*! © 2026 86 Studio. Short-lived acquisition diagnostics; never classroom content. */
(function () {
  'use strict';
  if (window.CH_FUNNEL) return;
  const endpoint = 'https://rkqtivbzdxgbcnzekkci.supabase.co/functions/v1/funnel-event';
  const apiKey = 'sb_publishable_xkegoxxNAqF8WTdAimTLLw_V2LN-ssq';
  const key = 'ch_funnel_v1', ttl = 30 * 60 * 1000;
  const sources = ['threads', 'instagram', 'tiktok', 'x', 'facebook', 'youtube'];
  const details = { quiet_open: ['none'], quiet_fox: ['none'], quiet_read: ['none'], quiet_reset: ['none'], quiet_mic: ['none'], quiet_visit: ['none'], quiet_plans: ['none'], landing_view: ['none'], guest_ready: ['none'], signup_click: ['none'],
    signup_view: ['none'], signup_start: ['none'], signup_submit: ['none'], google_start: ['none'], google_session: ['none'], google_error: ['none'],
    login_google_start: ['none'], login_google_session: ['none'], login_google_error: ['none'],
    guest_class_created: ['none'], guest_save_clicked: ['none'], guest_award: ['none'],
    signup_success: ['session_created', 'confirmation_pending'],
    signup_error: ['validation', 'network', 'rate_limit', 'server', 'unknown'] };
  // Capture only here, before the guest sandbox replaces browser storage/fetch.
  // No native capability, credentials or arbitrary payload is exposed by CH_FUNNEL.
  let storage, nativeFetch, state;
  try { storage = window.sessionStorage; } catch (_) {}
  try { nativeFetch = window.fetch.bind(window); } catch (_) {}
  const disabled = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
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
      if (disabled() || !nativeFetch || typeof event !== 'string' || !Object.hasOwn(details, event) || !details[event].includes(detail)) return;
      const current = session(), eventKey = event + ':' + detail;
      if (current.sent.includes(eventKey) || current.sent.length >= 20) return;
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
  // Return a one-time category only. No session ID, URL or native capability
  // may cross from anonymous diagnostics into the signed-in flow.
  function takeGuestSignup() {
    try {
      if (disabled()) return false;
      const current = session(), items = current.sent;
      const guest = items.indexOf('guest_ready:none');
      const signup = items.findIndex(x => x === 'signup_success:session_created' || x === 'signup_success:confirmation_pending');
      if (current.claimed || guest < 0 || !items.includes('signup_click:none') || signup <= guest) return false;
      current.claimed = true; save();
      return true;
    } catch (_) { return false; }
  }
  window.CH_FUNNEL = Object.freeze({ track, error, takeGuestSignup });
  // Initialize before guest isolation even when the first event happens later.
  if (!disabled()) { try { session(); } catch (_) {} }
  // award-feedback emits this only after a real gain, including group awards.
  // Ignore event contents. The existing per-session deduplication covers replays.
  if (/\/guest\.html$/.test(location.pathname)) {
    window.addEventListener('guest:scored', () => {
      if (window.CH_GUEST?.enabled) track('guest_award');
    });
  }
  document.addEventListener('click', function (event) {
    const target = event.target && event.target.closest && event.target.closest('#chGuestCreate,[data-m="up"],a[href*="auth=signup"]');
    if (target) track('signup_click');
  }, true);
  if (/^\/(?:en\/)?(?:index\.html)?$/.test(location.pathname)) track('landing_view');
})();
