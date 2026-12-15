/*! © 2026 86 Studio. Classroom blackboard countdown. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const board = $('v-board');
  if (!board) return;
  const text = (zh, en) => document.documentElement.classList.contains('i18n-en') ||
    window.CH?.lang === 'en' || (typeof DB !== 'undefined' && DB?.lang === 'en') ? en : zh;
  const clocks = new Map();
  const key = () => typeof S !== 'undefined' && S?.id != null
    ? JSON.stringify([window.CH?.profile?.user_id || 'guest', !!window.CH?.fpShared, S.id]) : null;
  const pad = n => String(n).padStart(2, '0');
  const display = sec => pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  const max = 120 * 60;
  let alarm, bound, boundId;

  // Some builds round board.min when reloading a class. Keep only the precise
  // duration on this device, never a running deadline or a student's details.
  const pref = id => 'ch:board:seconds:' + id;
  function duration(id) {
    const minutes = Number(S.board?.min);
    const seconds = Math.round(minutes * 60);
    if (!Number.isInteger(seconds) || seconds < 1 || seconds > max) return 300;
    if (Number.isInteger(minutes) && !window.CH_GUEST?.enabled) {
      try {
        const local = Number(localStorage.getItem(pref(id)));
        if (Number.isInteger(local) && local > 0 && local <= max &&
            Math.max(1, Math.round(local / 60)) === minutes) return local;
      } catch { /* Private storage may be disabled. */ }
    }
    return seconds;
  }
  function clock(id) {
    if (!clocks.has(id)) {
      const seconds = duration(id);
      clocks.set(id, { seconds, left:seconds * 1000, end:0 });
    }
    return clocks.get(id);
  }
  // Schedule the classroom chime on the audio clock while the Start gesture
  // is still active. A blocked UI thread must not hold up the first note.
  let bell = null;
  function cancelBell() {
    if (!bell) return;
    for (const oscillator of bell.notes) {
      oscillator.disconnect();
      oscillator.stop();
    }
    bell = null;
  }
  function scheduleBell(id, end, gesture) {
    if (!end || !DB.sound) { cancelBell(); return; }
    const calm = !!DB.calm;
    if (bell && bell.id === id && bell.end === end && bell.calm === calm) {
      const drift = (bell.at - bell.ctx.currentTime) * 1000 - (end - Date.now());
      if (bell.ctx.currentTime >= bell.at || Math.abs(drift) < 100) return;
    }
    cancelBell();
    try {
      if (!AC || AC.state === 'closed') AC = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = AC;
      if (gesture && ctx.state === 'suspended') {
        ctx.resume().catch(() => { /* Keep the visual countdown available. */ });
      }
      const at = ctx.currentTime + Math.max(0, end - Date.now()) / 1000;
      bell = {id, end, ctx, at, calm, notes:[]};
      // The same pitches, envelopes and calm-mode volume as the host's sUp.
      const tones = calm ? [880] : [523,659,784,1046];
      tones.forEach((freq,i) => {
        const note = ctx.createOscillator(), gain = ctx.createGain();
        const from = at + i * 0.09, to = from + (calm ? 0.06 : 0.14);
        note.type = 'square';
        note.frequency.setValueAtTime(freq,from);
        note.frequency.exponentialRampToValueAtTime(freq * 1.6,to);
        gain.gain.setValueAtTime(calm ? 0.05 : 0.07,from);
        gain.gain.exponentialRampToValueAtTime(0.001,to);
        note.connect(gain);
        gain.connect(ctx.destination);
        note.start(from);
        bell.notes.push(note);
        note.stop(to);
      });
    } catch {
      // The normal host sound is still available on browsers without scheduling.
      cancelBell();
    }
  }
  function finishBell(id, end) {
    if (!DB.sound) { cancelBell(); return; }
    // If the audio thread has already played the bell during a UI stall,
    // or is within one output buffer of it, don't play a second chime.
    if (bell && bell.id === id && bell.end === end &&
        (bell.ctx.currentTime >= bell.at ||
         (bell.ctx.state === 'running' && bell.at - bell.ctx.currentTime < 0.1))) {
      bell = null;
      return;
    }
    cancelBell();
    sUp();
  }
  function localTime(ms) {
    const d = new Date(ms);
    return [d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':');
  }
  function paint(c) {
    const num = $('tkNum'), go = $('tkGo');
    if (!num || !go) return;
    const seconds = Math.ceil(c.left / 1000);
    const value = display(seconds);
    if (num.textContent !== value) num.textContent = value;
    num.classList.toggle('low', seconds > 0 && seconds <= 10);
    num.classList.toggle('zero', !seconds);
    const label = c.end ? text('⏸ 暫停','⏸ Pause') : text('▶️ 開始','▶️ Start');
    if (go.textContent !== label) go.textContent = label;
    let finish = $('tkFinish');
    if (!finish) {
      finish = document.createElement('div');
      finish.id = 'tkFinish';
      num.after(finish);
    }
    let line = '';
    if (c.end || c.finished) {
      line = text('預計結束 ','Ends at ') + localTime(c.end || c.finished);
      if (c.late) line += text(' · 畫面延遲 ',' · Display delayed ') + display(c.late);
      if (c.end && !DB.sound) line += text(' · 靜音',' · Muted');
    }
    if (finish.textContent !== line) finish.textContent = line;
  }
  // Align each wake-up to the next actual second boundary. Inactive rooms
  // only need a wake-up at expiry. Recompute after browser suspension.
  function tick(gesture = false) {
    clearTimeout(alarm);
    const id = key(), now = Date.now();
    let next = Infinity, ring = 0;
    for (const [room, c] of clocks) {
      if (!c.end) continue;
      c.left = Math.max(0, c.end - now);
      if (!c.left) {
        c.finished = c.end;
        c.late = Math.floor((now - c.end) / 1000);
        if (room === id) ring = c.end;
        c.end = 0;
      } else {
        const delay = room === id && board.classList.contains('on') && !document.hidden
          ? c.left % 1000 || 1000 : c.left;
        next = Math.min(next, now + delay);
      }
    }
    if (ring) finishBell(id,ring);
    else scheduleBell(id,clocks.get(id)?.end,gesture === true);
    if (clocks.has(id)) paint(clocks.get(id));
    if (next < Infinity) alarm = setTimeout(tick, Math.max(1, next - Date.now()));
    if (ring) {
      toast(text('⏰ 時間到！',"⏰ Time's up!"));
      confetti(150);
    }
  }
  function toggle(id) {
    if (key() !== id) return;
    const c = clock(id), now = Date.now();
    if (c.end) {
      if (now >= c.end) return tick();
      c.left = c.end - now;
      c.end = 0;
    } else {
      c.finished = c.late = 0;
      c.end = now + (c.left || c.seconds * 1000);
    }
    tick(true);
  }
  function reset(id, seconds) {
    if (key() !== id) return;
    const c = clock(id);
    c.end = c.finished = c.late = 0;
    if (seconds != null) c.seconds = seconds;
    c.left = c.seconds * 1000;
    tick();
    if (seconds == null) return;
    if (!window.CH_GUEST?.enabled && (window.CH?.canWrite?.() === false ||
        document.body.classList.contains('chLockRO'))) return;
    S.board.min = seconds / 60;
    if (!window.CH_GUEST?.enabled) {
      try {
        if (seconds % 60) localStorage.setItem(pref(id), String(seconds));
        else localStorage.removeItem(pref(id));
      } catch { /* The in-memory setting is still usable. */ }
    }
    save();
  }
  function edit(id) {
    const total = clock(id).seconds;
    modal(`<form id="tkForm" novalidate>
      <h2>${text('設定倒數時間','Set countdown')}</h2>
      <div class="tk-fields">
        <label>${text('分鐘','Minutes')}<input id="tkMinutes" inputmode="decimal" autocomplete="off" maxlength="10" value="${Math.floor(total/60)}"></label>
        <label>${text('秒','Seconds')}<input id="tkSeconds" inputmode="numeric" autocomplete="off" value="${pad(total%60)}"></label>
      </div>
      <div id="tkPreview" aria-live="polite"></div>
      <div id="tkError" role="alert"></div>
      <div class="row"><button class="chip big2" id="tkApply" type="submit">${text('確定','Set timer')}</button>
      <button class="nb" type="button" id="tkCancel">${text('取消','Cancel')}</button></div>
    </form>`, () => {
      const form = $('tkForm'), mins = $('tkMinutes'), secs = $('tkSeconds');
      function validate() {
        const m = mins.value.trim().replace(',', '.') || '0', s = secs.value.trim() || '0';
        const seconds = Math.round(Number(m) * 60) + Number(s);
        const valid = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(m) && /^\d{1,2}$/.test(s) &&
          Number(s) < 60 && seconds >= 1 && Number(m) * 60 + Number(s) <= max;
        $('tkPreview').textContent = valid ? display(seconds) : '';
        $('tkError').textContent = valid ? '' : text('請設定 1 秒至 120 分鐘，秒數請填 0 至 59。','Set 1 second to 120 minutes. Enter 0–59 in the seconds field.');
        return valid ? seconds : 0;
      }
      function close() { closeM(); $('tkCus')?.focus(); }
      // A decimal minute entry replaces any seconds left from the last preset.
      form.oninput = e => {
        if (e.target === mins && /[.,]\d/.test(mins.value)) secs.value = '00';
        validate();
      };
      secs.onfocus = () => secs.select();
      form.onsubmit = e => {
        e.preventDefault();
        const seconds = validate();
        if (!seconds) return;
        close();
        reset(id,seconds);
      };
      form.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
      $('tkCancel').onclick = close;
      validate();
      mins.focus(); mins.select();
    });
  }
  // The host rebuilds the board on class changes and duty edits. Bind the
  // newly rendered controls before the next paint, without observing digits.
  function bind() {
    const id = key(), go = $('tkGo');
    if (!id || !go || !board.contains(go)) return;
    clock(id);
    if (go !== bound || boundId !== id) {
      bound = go;
      boundId = id;
      go.onclick = () => toggle(id);
      $('tkRe').onclick = () => reset(id);
      $('tkCus').setAttribute('aria-label',text('設定倒數時間','Set countdown'));
      $('tkCus').onclick = () => edit(id);
      for (const b of board.querySelectorAll('.tkp')) {
        b.textContent = b.dataset.m + text(' 分鐘',' min');
        b.onclick = () => reset(id, Number(b.dataset.m)*60);
      }
    }
    tick();
  }
  const style = document.createElement('style');
  style.textContent = `
    #v-board .tknum.low {animation:none}
    #tkFinish:empty {display:none}
    #tkFinish {font-size:clamp(15px,1.8vw,21px);line-height:1.4;font-weight:800;text-align:center;
      margin:4px auto 9px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    #tkForm {max-width:100%;width:340px;margin:auto;text-align:center}
    #tkForm .tk-fields {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    #tkForm label {font-weight:800}
    #tkForm input {display:block;width:100%;min-width:0;box-sizing:border-box;text-align:center;font:inherit;font-size:24px;padding:8px;margin-top:4px}
    #tkForm input:focus-visible {outline:3px solid #086259;outline-offset:2px}
    #tkPreview:not(:empty) {margin:14px auto 8px;font:900 36px/1.3 monospace;color:#155146}
    #tkError:not(:empty) {margin:12px auto;color:#992414;line-height:1.5}
    #tkForm .row {justify-content:center;flex-wrap:wrap;gap:10px}
    #tkForm button {max-width:100%;white-space:normal}
  `;
  document.head.append(style);
  new MutationObserver(bind).observe(board,{childList:true, attributes:true, attributeFilter:['class']});
  // Settings and room changes can occur without rebuilding the hidden board.
  document.addEventListener('change',e => { if (e.target.id === 'roomSel') tick(true); });
  document.addEventListener('click',e => { if (e.target.closest?.('#sSnd,#sCalm')) tick(true); });
  window.addEventListener('pagehide',cancelBell);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
  window.addEventListener('focus',tick);
  bind();
})();
