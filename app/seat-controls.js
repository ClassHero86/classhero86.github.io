/* ClassHero | Projector seating | 2026-12-14 */
/*! © 2026 getClassHero — 86 Studio. */
/* 座位表「一頁睇晒」永遠開（任何視窗大細）：
   版面 cw×ch 格由視窗實際剩餘空間直接計，格內公仔／名／Lv／金幣填滿格，唔再用 CSS zoom 將成張卡連字縮細。
   座位頁＋矮視窗（高 <=800）派獎列自動收成一行（同手動 ▼ 一樣，唔改存檔）；撳「答對 ▾」彈出全部獎勵。
   本檔自己帶齊版面 CSS／計算，唔依賴主程式（APPMAIN）有無 fitCompleteSeatGrid，所以可以單獨上線。
   座位工具開關＝橫額列嘅 🛠（#fcBar）。舊版「全班一頁／＋／−／字型」掣一律移除。 */
(function () {
  'use strict';
  let installed = false;
  let refitFrame = 0, lastGrid = null, lastLayout = '';
  const STYLE = "/* ===== 座位表「一頁睇晒」（body.fcC＝座位頁，任何闊度）：cw×ch 由 fitCompleteSeatGrid 按視窗計；變數 --ph 公仔高／--nf 名／--lf Lv·金幣 ===== */\nhtml body.narrow.fcC:has(#v-seat.on) main{padding:4px 2px 4px!important}\nhtml body.fcC #v-seat .board{font-size:11px;line-height:16px;padding:0 8px;border-width:2px;border-radius:6px;margin:3px auto 0;box-shadow:none;max-width:260px}\nhtml body.fcC #v-seat .editwarn{margin:0 0 4px;padding:3px 8px;font-size:12px}\nhtml body.fcC .seatwrap{scrollbar-gutter:auto;overflow:visible;transition:none}\nhtml body.fcC #seatNoticeSummary{padding:2px 10px;min-height:0;font-size:12px;margin:0 0 3px}\nhtml body.fcC .seat-preview-toggle,html body.fcC #chSeatControls{display:none!important}\nhtml body.fcC #sg.sfx{max-width:none;justify-content:center;align-content:start;grid-auto-rows:var(--ch,116px)}\nhtml body.fcC #sg.sfx .seat{min-height:0;padding:2px;border-width:2px;border-radius:8px;overflow:hidden;box-sizing:border-box;box-shadow:0 2px 0 #180b40;\n display:flex;flex-direction:column;align-items:stretch;justify-content:center}\nhtml body.fcC #sg.sfx .sav{flex:0 0 auto;height:var(--ph);display:flex;justify-content:center;align-items:flex-end;line-height:0}\nhtml body.fcC #sg.sfx .sav>img,html body.fcC #sg.sfx .sav>svg,html body.fcC #sg.sfx .sav .chb{height:var(--ph)!important;width:calc(var(--ph) * .7164)!important}\nhtml body.fcC #sg.sfx .snm{flex:0 0 auto;font-size:var(--nf);font-weight:900;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:clip;margin:0}\nhtml body.fcC #sg.sfx:not(.sf-rich) .snmen,html body.fcC #sg.sfx:not(.sf-rich) .slv .stars,html body.fcC #sg.sfx .sjob{display:none}\nhtml body.fcC #sg.sfx .snmen{flex:0 0 auto;font-size:var(--lf);line-height:1.1}\nhtml body.fcC #sg.sfx .slv{flex:0 0 auto;font-size:var(--lf);line-height:1.2;flex-wrap:nowrap;justify-content:center;gap:0 6px;overflow:hidden}\nhtml body.fcC #sg.sfx.sf-stack .slv{flex-direction:column;align-items:center;gap:0}\nhtml body.fcC #sg.sfx .slv .co{width:.95em;height:.95em;margin-right:2px}\nhtml body.fcC #sg.sfx .sbar{display:block;flex:0 0 3px;height:3px;margin:2px 4px 0;border:0;border-radius:2px}\nhtml body.fcC #sg.sfx.sf-lo .sbar{display:none}\nhtml body.fcC #sg.sfx .sinfo{width:calc(var(--lf) * 1.5);height:calc(var(--lf) * 1.5);line-height:calc(var(--lf) * 1.4);font-size:calc(var(--lf) * .9);left:0;top:0;border-width:1px;opacity:.85}\nhtml body.fcC #sg.sfx .sflag{font-size:calc(var(--lf) * .9);top:0;right:1px}\nhtml body.fcC #sg.sfx .adv-x2,html body.fcC #sg.sfx .adv-sh,html body.fcC #sg.sfx .adv-xp,html body.fcC #sg.sfx .adv-x1{font-size:9px;padding:0 2px;left:1px;bottom:5px;border-width:1px;border-radius:5px;line-height:1.2}\nhtml body.fcC #sg.sfx .adv-sh{left:auto;right:1px}body.fcC #sg .adv-xp{bottom:19px}body.fcC #sg .adv-x1{left:auto;right:1px;bottom:19px}\nhtml body.fcC #sg.sfx .seat.empty .splus{font-size:calc(var(--nf) * 1.3);line-height:1;margin:auto}\nhtml body.fcC #sg.sfx.sf-n2 .snm{white-space:normal;overflow-wrap:anywhere;word-break:break-all;line-height:1.1;height:calc(var(--nf) * 2.2);display:flex;align-items:center;justify-content:center;text-align:center}\nhtml body.fcC #sg.sfx.sf-badge .slv>span:first-child{position:absolute;left:2px;top:2px;z-index:2;font-size:var(--lf);line-height:1.1;padding:0 3px;border-radius:5px;background:#180b40e6;color:var(--gold)}\nhtml body.fcC #sg.sfx.sf-badge .sinfo{display:none}\nhtml body.fcC #sg.sfx.sf-badge .sflag{top:1px}\n/* 橫身格（闊 > 1.3×高）：公仔喺左、字喺右 */\nhtml body.fcC #sg.sfx.sf-row .sav{position:absolute;left:3px;top:50%;transform:translateY(-50%)}\nhtml body.fcC #sg.sfx.sf-row .snm,html body.fcC #sg.sfx.sf-row .snmen,html body.fcC #sg.sfx.sf-row .slv{margin-left:calc(var(--ph) * .7164 + 8px)}\nhtml body.fcC #sg.sfx.sf-row .snm{margin-right:calc(var(--lf) * 1.5 + 2px)}\nhtml body.fcC #sg.sfx.sf-row .sbar{margin-left:calc(var(--ph) * .7164 + 12px)}\nhtml body.fcC #sg.sfx.sf-row .sinfo{left:auto;right:0}\nhtml body.fcC #sg.sfx.sf-row .sflag{right:calc(var(--lf) * 1.6)}\nhtml body.fcC #v-seat .board{max-width:min(260px,calc(100vw - 230px))}\n#chAwardTab{position:fixed;left:6px;bottom:6px;z-index:44;display:none;align-items:center;justify-content:center;gap:4px;min-height:34px;padding:3px 11px;box-sizing:border-box;border-radius:12px;font:inherit;font-size:14px;font-weight:900;line-height:1.1;white-space:nowrap;cursor:pointer;background:#ffcf3d;color:#2a1d12;border:3px solid #1d0d4d;box-shadow:0 3px 0 #1d0d4d}\n#chAwardTab:active{transform:translateY(2px);box-shadow:0 1px 0 #1d0d4d}\n#chAwardTab:focus-visible{outline:3px solid #21b6d7;outline-offset:2px}\nbody.chTabOn #chAwardTab{display:flex}\nbody.chTabOpen #chAwardTab{z-index:60;background:#fff}\nbody.chDockPop #dock{display:flex!important;flex-wrap:wrap;position:fixed!important;left:0;right:0;top:auto!important;bottom:0;z-index:45;max-height:70vh;overflow-y:auto;overflow-x:hidden;padding:12px 12px 14px!important;box-sizing:border-box;border-radius:20px 20px 0 0;transform:none!important;pointer-events:auto!important}\nbody.chDockPop #dock .rchip{display:inline-block!important}\nbody.chDockPop #dock #chScoreSummary{display:block!important}\nhtml body.fcC #sg.sfx .slv{font-size:var(--lf)!important}\nhtml body.dockmin #dock #chScoreSummary{display:none!important}\nbody.ch-seat-measuring #sg,body.ch-seat-measuring #sg *{transition:none!important}\n";
  /* ---- 一頁睇晒版面：cw×ch 格由視窗實際剩餘空間計，格內公仔／名／Lv／金幣填滿格 ---- */
  function fitSeats(sg) {
    // Once installed, the projector pass alone owns the grid and name geometry.
    if (sg.classList.contains('ch-projector')) return;
    const wrap = sg.parentElement, g = S.grid || { c: 6, r: 5 };
    const C = Math.max(1, g.c | 0), R = Math.max(1, g.r | 0);
    if (!wrap) return;
    sg.classList.add('sfx');
    // zoom 固定 1：舊版 hover 預覽／narrow 規則靠 zoom 判斷；唔再用 zoom 縮細
    sg.style.zoom = '1'; sg.style.width = ''; sg.style.maxWidth = 'none'; sg.classList.remove('slim');
    wrap.style.maxHeight = ''; wrap.style.overflowY = '';
    const vp = window.visualViewport, vb = vp ? vp.offsetTop + vp.height : innerHeight;
    let bottom = Math.min(vb, innerHeight) - 6;
    const dk = document.getElementById('dock');
    if (dk && getComputedStyle(dk).display !== 'none') {
      const dr = dk.getBoundingClientRect();
      if (dr.height > 0 && dr.width > 0 && dr.top > 0 && dr.top < bottom) bottom = dr.top - 6;
    }
    let below = 0; const wr = wrap.getBoundingClientRect(), cs0 = getComputedStyle(wrap);
    for (let e = wrap.nextElementSibling; e; e = e.nextElementSibling) {
      if (getComputedStyle(e).display === 'none') continue;
      const cs = getComputedStyle(e), r = e.getBoundingClientRect();
      if (r.top >= wr.top) below += r.height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
    }
    below += (parseFloat(cs0.paddingBottom) || 0) + (parseFloat(cs0.marginBottom) || 0);
    const W = wrap.clientWidth - (parseFloat(cs0.paddingLeft) || 0) - (parseFloat(cs0.paddingRight) || 0);
    const top = sg.getBoundingClientRect().top;
    if (!W) return;
    const GAP = (W / C < 80 || (bottom - top) / R < 80) ? 3 : 6;
    const H = bottom - top - below;
    let cw = Math.floor((W - GAP * (C - 1)) / C), ch = Math.floor((H - GAP * (R - 1)) / R);
    cw = Math.max(34, Math.min(cw, 320)); ch = Math.max(30, Math.min(ch, 240));
    const row = cw / ch > 1.3, pad = 4, AR = .7164;
    const plan = (nl, badge) => {
      let nf, lf, ph; const stack = cw < 104 || row;
      const lines = badge ? 1 : (stack ? 2 : 1);
      if (row) {
        ph = Math.min(ch - pad - 2, (cw - pad) * .46 / AR);
        const tw = cw - pad - ph * AR - 8;
        nf = Math.max(11, Math.min(ch * .19, tw / 3.4, 26)); lf = Math.max(11, Math.min(nf * .82, 19));
        return { ph: Math.max(22, Math.floor(ph)), nf, lf, stack: true, ok: nl * nf * 1.15 + lines * lf * 1.2 + 6 <= ch };
      }
      nf = Math.max(11, Math.min(cw * .2, ch * .15, 24)); lf = Math.max(11, Math.min(cw * .15, ch * .115, 19));
      ph = ch - pad - nl * nf * 1.15 - lines * lf * 1.2 - (ch > 96 ? 5 : 1);
      ph = Math.min(ph, (cw - pad - 2) / AR);
      return { ph: Math.max(22, Math.floor(ph)), nf, lf, stack, ok: ph >= 22 };
    };
    const names = [].slice.call(sg.querySelectorAll('.snm'));
    const fitNm = (floor, two) => {
      let bad = 0;
      names.forEach(e => {
        e.style.fontSize = ''; let n = 0;
        const over = () => two ? e.scrollHeight > e.clientHeight + 1 : e.scrollWidth > e.clientWidth + 1;
        while (over() && n < 14) { const cur = parseFloat(getComputedStyle(e).fontSize) || 12; if (cur <= floor) break; e.style.fontSize = Math.max(floor, cur - .5) + 'px'; n++; }
        if (over()) bad++;
      });
      return bad;
    };
    const apply = (pl, nl, badge) => {
      const rich = (row ? ch >= 104 && cw >= 190 : ch >= 150 && cw >= 150) && !badge;
      sg.classList.toggle('sf-row', row); sg.classList.toggle('sf-stack', pl.stack); sg.classList.toggle('sf-rich', rich);
      sg.classList.toggle('sf-lo', ch < 70); sg.classList.toggle('sf-n2', nl === 2); sg.classList.toggle('sf-badge', badge);
      sg.style.setProperty('--cw', cw + 'px'); sg.style.setProperty('--ch', ch + 'px');
      sg.style.setProperty('--ph', pl.ph + 'px'); sg.style.setProperty('--nf', pl.nf.toFixed(1) + 'px'); sg.style.setProperty('--lf', pl.lf.toFixed(1) + 'px');
      sg.style.gap = GAP + 'px';
      sg.style.gridTemplateColumns = 'repeat(' + C + ',' + cw + 'px)'; sg.style.gridTemplateRows = 'repeat(' + R + ',' + ch + 'px)';
    };
    let nl = 1, badge = false, pl = plan(1, false);
    if (!row && pl.ph < 40) { badge = true; pl = plan(1, true); }
    apply(pl, 1, badge);
    if (fitNm(10.5, false)) {
      let p2 = plan(2, badge); if (!row && !badge && p2.ph < 40) { badge = true; p2 = plan(2, true); }
      if (p2.ok || p2.ph >= pl.ph * .6) { nl = 2; pl = p2; apply(pl, 2, badge); fitNm(10.5, true); }
    }
  }


  /* ---- 加分入口保險：派獎列被收埋／窄屏隱藏／縮到睇唔到時，右下角永遠有「⭐ 加分」掣，以浮層（唔推高座位）開關派獎列 ---- */
  const en = () => document.documentElement.classList.contains('i18n-en');
  const isOpen = () => document.body.classList.contains('nwsheet') || document.body.classList.contains('chDockPop');
  function dockReachable() {
    const dk = document.getElementById('dock');
    if (!dk) return false;
    const cs = getComputedStyle(dk); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = dk.getBoundingClientRect();
    return r.height > 8 && r.width > 8 && r.top < innerHeight - 8 && r.bottom > 8;
  }
  function setOpen(on) {
    const B = document.body;
    if (B.classList.contains('narrow') && typeof nwSheet === 'function') { nwSheet(on); B.classList.remove('chDockPop'); }
    else B.classList.toggle('chDockPop', on);
    tabSync();
  }
  function tabSync() {
    const B = document.body;
    let t = document.getElementById('chAwardTab');
    if (!t) {
      t = document.createElement('button'); t.type = 'button'; t.id = 'chAwardTab';
      t.addEventListener('click', e => { e.stopPropagation(); setOpen(!isOpen()); });
      document.body.appendChild(t);
    }
    const open = isOpen(), seatMode = !!document.querySelector('#v-seat.on');
    B.classList.toggle('chSeatDockCollapsed', seatMode && !open);
    const need = (seatMode || B.classList.contains('nwhasdock')) && !B.classList.contains('inhall') && !B.classList.contains('rdView') && (seatMode || open || !dockReachable());
    B.classList.toggle('chTabOn', !!need); B.classList.toggle('chTabOpen', open);
    const label = open ? (en() ? '▼ Close' : '▼ 收埋') : (en() ? '⭐ Award ▲' : '⭐ 加分 ▲');
    if (t.textContent !== label) t.textContent = label;
    t.setAttribute('aria-expanded', String(open));
    t.title = en() ? 'Show / hide the award bar' : '展開／收埋加分列';
    if (open) { const dk = document.getElementById('dock'); if (dk) { const top = dk.getBoundingClientRect().top; t.style.bottom = Math.max(6, innerHeight - top + 6) + 'px'; } }
    else t.style.bottom = '';
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('chDockPop')) setOpen(false); });
  document.addEventListener('pointerdown', e => {
    if (!document.body.classList.contains('chDockPop')) return;
    const t = e.target; if (t && t.closest && (t.closest('#dock') || t.closest('#chAwardTab') || t.closest('#modal'))) return;
    setOpen(false);
  }, true);
  document.addEventListener('click', e => {
    // renderDock replaces the clicked chip. The event path retains the original
    // dock even after the narrow sheet's own click listener has closed it.
    const path = e.composedPath();
    if (!path.includes(document.getElementById('dock')) ||
        !path.some(el => el.matches?.('.rchip,#pickCur'))) return;
    if (document.querySelector('#v-seat.on')) {
      if (document.body.classList.contains('narrow')) setOpen(true);
      else tabSync();
    } else if (document.body.classList.contains('chDockPop')) {
      setOpen(false);
    }
  });
  function layoutSignature(sg) {
    const wrap = sg.parentElement, rect = sg.getBoundingClientRect();
    const dock = document.getElementById('dock'), dr = dock && dock.getBoundingClientRect();
    const host = document.getElementById('v-seat'), board = host && host.querySelector('.board');
    const br = board && board.getBoundingClientRect(), vp = window.visualViewport;
    const fc = document.getElementById('fcBar'), fr = fc && fc.getBoundingClientRect();
    return [wrap && wrap.clientWidth, Math.round(rect.top * 2) / 2, innerHeight,
      vp && vp.height, vp && vp.offsetTop, dr && Math.round(dr.top * 2) / 2, dr && Math.round(dr.height),
      br && Math.round(br.height), fr && Math.round(fr.height), S.grid && S.grid.c, S.grid && S.grid.r, S.seatNm || 0,
      !!S.flip, S.students && S.students.length,
      document.body.classList.contains('narrow'), document.body.classList.contains('nwtools'),
      document.documentElement.classList.contains('i18n-en')].join('|');
  }
  const watched = new WeakSet();
  let sizeObserver;
  function refit() {
    if (refitFrame) return;
    refitFrame = requestAnimationFrame(() => {
      refitFrame = 0;
      if (typeof S !== 'undefined' && S && document.getElementById('sg')) seatZoom(true);
    });
  }
  function observe() {
    if (!sizeObserver) return;
    [document.getElementById('dock'), document.querySelector('header'), document.getElementById('fcBar'),
      document.getElementById('seatNoticeSummary'), document.getElementById('chClassTools')].forEach(el => {
      if (el && !watched.has(el)) { watched.add(el); sizeObserver.observe(el); }
    });
  }
  function dockAuto() { try { return view === 'seat'; } catch (e) { return false; } }
  function sync() {
    // 舊版掣一律移除；舊存檔 seatSz／seatOnePage／窄屏座位模式正規化
    const old = document.getElementById('chSeatControls');
    if (old) old.remove();
    ['seSzM', 'seSzP', 'seSzA', 'seFit'].forEach(id => { const b = document.getElementById(id); if (b) b.remove(); });
    const t = document.getElementById('seSzT'); if (t && t.parentElement) t.parentElement.remove();
    if (typeof S !== 'undefined' && S) { if (S.seatSz) S.seatSz = 0; if (S.seatOnePage === false) S.seatOnePage = true; }
    try { if (typeof DB !== 'undefined' && DB && DB.narrowSeat && DB.narrowSeat !== 'fit') { DB.narrowSeat = 'fit'; if (typeof applyNarrow === 'function') applyNarrow(); } } catch (e) {}
    observe();
    tabSync();
  }
  function install() {
    if (installed) return true;
    if (typeof renderSeat !== 'function' || typeof seatZoom !== 'function') return false;
    installed = true;
    const style = document.createElement('style');
    style.id = 'chSeatFitCss';
    style.textContent = STYLE;
    document.head.appendChild(style);
    if (typeof ResizeObserver === 'function') sizeObserver = new ResizeObserver(refit);
    seatZoom = function () {
      const sg = document.getElementById('sg');
      if (!sg || !sg.offsetWidth || typeof S === 'undefined' || !S) return;
      // 版面簽名冇變就唔重算，避免 ResizeObserver 互相觸發
      const signature = layoutSignature(sg);
      if (lastGrid === sg && lastLayout === signature) return;
      document.body.classList.add('ch-seat-measuring');
      try { fitSeats(sg); } finally { document.body.classList.remove('ch-seat-measuring'); }
      lastGrid = sg;
      lastLayout = layoutSignature(sg);
    };
    // 主程式窄屏 resize 會直接叫 nwFit：一律轉去新版面
    if (typeof nwFit === 'function') nwFit = function (sg) { if (sg) { lastGrid = null; fitSeats(sg); } };
    if (typeof nwSet === 'function') { const o = nwSet; nwSet = function () { const r = o.apply(this, arguments); const b = document.getElementById('sNarrowSeat'); if (b) b.remove(); return r; }; }
    if (typeof applyDock === 'function') {
      const od = applyDock;
      applyDock = function () { const r = od.apply(this, arguments); try { if (dockAuto()) document.body.classList.add('dockmin'); } catch (e) {} return r; };
    }
    if (typeof render === 'function') {
      const orr = render;
      render = function () { try { applyDock(); } catch (e) {} return orr.apply(this, arguments); };
    }
    // Mini/narrow mode changes rebuild the navigation and dock via render().
    // The seated students and event handlers already exist. Keep that grid
    // until the projector fits it or a real seating change requests a render.
    let modeRefresh = 0;
    function chromeMode(original) {
      return function () {
        if (!document.querySelector('#v-seat.on #sg.ch-projector')) return original.apply(this, arguments);
        modeRefresh++;
        try { return original.apply(this, arguments); }
        finally { modeRefresh--; }
      };
    }
    if (typeof applyMini === 'function') applyMini = chromeMode(applyMini);
    if (typeof applyNarrow === 'function') applyNarrow = chromeMode(applyNarrow);
    const original = renderSeat;
    renderSeat = function () {
      if (modeRefresh) { refit(); return; }
      const result = original.apply(this, arguments); sync(); lastGrid = null; seatZoom(true); refit(); return result; };
    // The core already updates dock padding on resize. The seat grid and tab
    // have their own viewport/size observers; do not synchronously measure both again.
    addEventListener('resize', refit);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);
    sync();
    refit();
    setInterval(tabSync, 600);
    return true;
  }
  window.CH_SEAT_CONTROLS = { install, sync, refit };
})();

/* Narrow-seat readability: same additive layout on source and release shells. */
(function(){
 'use strict';
 if(window.__chSeatReadability)return;window.__chSeatReadability=true;
 function art(height, body) {
   const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${height}" preserveAspectRatio="none">${body}</svg>`;
   return `url("data:image/svg+xml,${encodeURIComponent(svg)}") center/100% 100% no-repeat`;
 }
 const chair = art(88, `
 <g stroke="#703f27" stroke-width="3" stroke-linejoin="round">
 <path fill="#b66d3d" d="M16 50h8v34h-8zM76 50h8v34h-8z"/>
 <path fill="#d89152" d="M12 57 9 20C7 0 93 0 91 20L88 57Q50 68 12 57Z"/>
 <path fill="#f7c47c" d="M12 53 9 17C10-1 90-1 91 17L88 53Q50 65 12 53Z"/>
 <path fill="#428176" stroke-width="2" d="M19 47 17 21C18 9 82 9 83 21L81 47Q50 56 19 47Z"/>
 <path fill="#71ac92" stroke="none" d="M20 41 19 22C21 13 79 13 81 22L80 32Q49 24 20 41Z"/>
 <path stroke="#fee2ac" fill="none" stroke-linecap="round" d="M16 15Q48 1 84 15"/>
 <path fill="#bf7544" d="M6 69Q50 63 94 69V78Q50 85 6 78Z"/>
 <path fill="#f9c77e" d="M16 60Q50 56 84 60L94 69Q50 75 6 69Z"/>
 </g>`);
 const desk = art(38, `
 <g stroke="#79452b" stroke-linejoin="round" stroke-width="1.55">
 <path fill="#a76136" d="M9 22h7v15H9zm75 0h7v15h-7z"/>
 <rect x="6" y="11" width="88" height="22" rx="3" fill="#c97e42"/>
 <rect x="8" y="15" width="84" height="14" rx="2" fill="#e69e59" stroke="none"/>
 <path fill="#ce8243" d="M3 10h94v4q0 2-3 2H6q-3 0-3-2Z"/>
 <path fill="#ffcf89" d="M9 2Q50 0 91 2L97 10Q98 12 94 12H6Q2 12 3 10Z"/>
 <path d="M9 9H91" stroke="#fff0bf" stroke-linecap="round"/>
 </g>`);
 const style=document.createElement('style');style.textContent=`
 body.fcC #v-seat #sn{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start;margin:6px 0}
 body.fcC #v-seat #sn .mini-av{display:flex;align-items:center;gap:5px;min-width:0;max-width:160px;padding:4px 7px;border:2px solid var(--line,#3b2a1a);border-radius:10px;background:var(--paper,#fff6df)}
 body.fcC #v-seat #sn .mini-av .av{width:30px!important;height:42px!important;flex:0 0 30px;display:flex;align-items:center;justify-content:center}
 body.fcC #v-seat #sn .mini-av .av img,body.fcC #v-seat #sn .mini-av .av svg,body.fcC #v-seat #sn .mini-av .av .chb{max-width:30px!important;max-height:42px!important;width:auto!important;height:42px!important}
 body.fcC #v-seat #sn .mini-av b{font-size:12px;line-height:1.2;overflow-wrap:anywhere;max-width:105px}
 html body.fcC #sg.ch-readable .seat:not(.empty){position:relative;min-height:108px;padding:2px;display:block}
 html body.fcC #sg.ch-readable .seat .sav{position:absolute!important;left:2px!important;right:2px;top:0!important;bottom:36px;height:auto!important;transform:none!important;display:flex;align-items:center;justify-content:center}
 html body.fcC #sg.ch-readable .seat .sav>img,html body.fcC #sg.ch-readable .seat .sav>svg,html body.fcC #sg.ch-readable .seat .sav .chb{height:100%!important;width:auto!important;max-width:100%;object-fit:contain}
 html body.fcC #sg.ch-readable .seat .snm{position:absolute;left:1px;right:1px;bottom:17px;height:22px!important;max-height:22px;font-size:11px!important;line-height:13px!important;white-space:normal!important;overflow-wrap:anywhere;word-break:normal;margin:0!important;display:flex;align-items:center;justify-content:center;text-align:center}
 html body.fcC #sg.ch-readable .seat .slv{display:contents!important}
 html body.fcC #sg.ch-readable .seat .slv>span:first-child{position:absolute;left:2px;top:2px;right:auto;max-width:calc(100% - 13px);font-size:11px!important;line-height:14px;padding:0 2px;margin:0;white-space:nowrap}
 html body.fcC #sg.ch-readable .seat .slv>span:last-child{position:absolute;left:1px;right:1px;bottom:2px;font-size:11px!important;line-height:13px;text-align:center;white-space:nowrap;margin:0}
 html body.fcC #sg.ch-readable .seat .snmen,html body.fcC #sg.ch-readable .seat .sjob,html body.fcC #sg.ch-readable .seat .stars,html body.fcC #sg.ch-readable .seat .sflag,html body.fcC #sg.ch-readable .seat .adv-x2,html body.fcC #sg.ch-readable .seat .adv-sh,html body.fcC #sg.ch-readable .seat .adv-xp,html body.fcC #sg.ch-readable .seat .adv-x1{display:none!important}
 html body.fcC #sg.ch-readable .seat .sinfo{display:block!important;left:auto!important;right:1px;top:1px;width:18px;height:18px;font-size:12px;line-height:16px;cursor:pointer;z-index:4}
 html body.fcC #sg.ch-readable .seat .sbar{position:absolute;left:2px;right:2px;bottom:0;margin:0;height:2px}

 /* Wide projector cells use their available width rather than capped 24px labels. */
 html body.fcC #sg.ch-projector .seat:not(.empty){position:relative;display:block;padding:2px;overflow:hidden}
 html body.fcC #sg.ch-projector .seat .sav{position:absolute!important;left:4px!important;right:4px;top:0!important;bottom:22%;width:auto!important;height:auto!important;transform:none!important;display:flex;align-items:center;justify-content:center}
 html body.fcC #sg.ch-projector .seat .sav>img,html body.fcC #sg.ch-projector .seat .sav>svg,html body.fcC #sg.ch-projector .seat .sav .chb{height:100%!important;width:auto!important;max-width:100%;object-fit:contain}
 html body.fcC #sg.ch-projector .seat .snm{position:absolute;left:5%;right:5%;top:3px;height:56%;display:flex;align-items:center;justify-content:center;margin:0!important;white-space:normal!important;overflow-wrap:anywhere;word-break:normal;font-size:var(--read-name)!important;line-height:1.04!important;text-align:center;font-weight:950}
 html body.fcC #sg.ch-projector .seat .slv{position:absolute;left:8%;right:8%;bottom:6%;height:32%;display:flex!important;flex-direction:row!important;align-items:center;justify-content:space-evenly;gap:4px;margin:0!important;font-size:var(--read-level)!important;line-height:1.1}
 html body.fcC #sg.ch-projector .seat .slv>span{position:static!important;font-size:inherit!important;line-height:inherit!important;margin:0;padding:0;background:none;color:inherit;white-space:nowrap}
 html body.fcC #sg.ch-projector .seat .snmen,html body.fcC #sg.ch-projector .seat .sjob,html body.fcC #sg.ch-projector .seat .stars,html body.fcC #sg.ch-projector .seat .sflag,html body.fcC #sg.ch-projector .seat .sbar,html body.fcC #sg.ch-projector .seat .adv-x2,html body.fcC #sg.ch-projector .seat .adv-sh,html body.fcC #sg.ch-projector .seat .adv-xp,html body.fcC #sg.ch-projector .seat .adv-x1{display:none!important}
 html body.fcC #sg.ch-projector .seat .sinfo{display:block!important;left:2px!important;right:auto;top:2px;width:18px;height:18px;font-size:12px;line-height:16px;z-index:4}

 /* Classroom furniture: decorative layers preserve all existing seat targets. */
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat{isolation:isolate;background-color:rgba(255,249,228,.28);border-color:rgba(129,91,48,.28);border-radius:10px;box-shadow:none}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat::before{content:'';position:absolute;pointer-events:none;z-index:0;left:16%;top:17%;width:68%;height:76%;box-sizing:border-box;border:3px solid #69452c;border-radius:16px 16px 7px 7px;background:linear-gradient(0deg,transparent 65%,#c58b4e 65%,#c58b4e 69%,transparent 69%),#e9b975;box-shadow:inset 0 4px #ffe0a0,0 3px 0 #9c683d}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat::after{content:'';position:absolute;pointer-events:none;z-index:2;left:1%;right:1%;bottom:1%;height:32%;box-sizing:border-box;border:3px solid #69452c;border-bottom-width:6px;border-radius:9px 9px 6px 6px;background:linear-gradient(0deg,transparent 42%,rgba(162,99,43,.25) 42%,rgba(162,99,43,.25) 46%,transparent 46%),#efc58a;box-shadow:inset 0 3px #ffe5b5,0 3px 0 #b9834e}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat .sav{z-index:1}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat .snm{z-index:3;border:2px solid #a17448;border-radius:7px;background:#fff8dc;box-sizing:border-box;color:#382615;text-shadow:0 1px #fff;box-shadow:0 2px 0 rgba(105,69,44,.18)}
 html body.fcC #sg.ch-projector .seat .snm{top:4%;height:53%}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat .slv{z-index:3;color:#533317}
 html body.fcC #sg.ch-readable .seat::before{left:16%;top:var(--ch-chair-top,23px);width:68%;height:var(--ch-chair-height,calc(100% - 61px));border-width:2px;border-radius:10px 10px 5px 5px}
 html body.fcC #sg.ch-readable .seat::after{bottom:1px;height:46px;border-width:2px;border-bottom-width:4px;border-radius:7px}
 html body.fcC #sg.ch-readable .seat .snm{left:2px;right:2px;bottom:13px}
 html body.fcC #sg.ch-readable .seat .slv>span{z-index:3}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat.empty{position:relative;opacity:.65;background-color:transparent}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat:focus-visible{outline:3px solid #457a9c;outline-offset:-3px}

 /* Furniture silhouette: an angled desktop, apron and legs; hit boxes stay intact. */
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat{border-color:transparent;background-color:transparent}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat::before{border:0;border-radius:0;box-shadow:none;background:transparent url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%20preserveAspectRatio%3D%22none%22%3E%3Cellipse%20cx%3D%2250%22%20cy%3D%2295%22%20rx%3D%2233%22%20ry%3D%223%22%20fill%3D%22%23503c29%22%20opacity%3D%22.14%22%2F%3E%3Cg%20stroke%3D%22%2367442c%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20fill%3D%22%23b98149%22%20d%3D%22M24%2055H31L28%2094H21ZM69%2055H76L79%2094H72Z%22%2F%3E%3Cpath%20fill%3D%22%23d9a466%22%20d%3D%22M23%2016Q50%204%2077%2016L75%2053Q50%2061%2025%2053Z%22%2F%3E%3Cpath%20fill%3D%22%23efc88d%22%20d%3D%22M30%2022Q50%2013%2070%2022L68%2045Q50%2052%2032%2045Z%22%2F%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23fff0c7%22%20stroke-width%3D%222%22%20d%3D%22M35%2025Q50%2019%2065%2025%22%2F%3E%3Cpath%20fill%3D%22%23c28c53%22%20d%3D%22M20%2072H28L25%2096H18ZM72%2072H80L82%2096H75Z%22%2F%3E%3Cpath%20fill%3D%22%23e6ba78%22%20d%3D%22M23%2062Q50%2057%2077%2062L85%2070Q50%2078%2015%2070Z%22%2F%3E%3Cpath%20fill%3D%22%23b77f46%22%20d%3D%22M15%2070Q50%2078%2085%2070L82%2078Q50%2085%2018%2078Z%22%2F%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23ffe0a4%22%20stroke-width%3D%222%22%20d%3D%22M25%2064Q50%2060%2075%2064%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") center/100% 100% no-repeat}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat::after{border:0;border-radius:0;box-shadow:none;background:transparent url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20100%22%20preserveAspectRatio%3D%22none%22%3E%3Cellipse%20cx%3D%22100%22%20cy%3D%2294%22%20rx%3D%2291%22%20ry%3D%225%22%20fill%3D%22%23664527%22%20opacity%3D%22.18%22%2F%3E%3Cg%20stroke%3D%22%2369452c%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20fill%3D%22%23bd864d%22%20d%3D%22M12%2047H23V93H12ZM177%2047H188V93H177Z%22%2F%3E%3Cpath%20fill%3D%22%23d9a66c%22%20d%3D%22M4%2026H196V71H4Z%22%2F%3E%3Cpath%20fill%3D%22%23f2d09b%22%20d%3D%22M15%203H185L198%2027H2Z%22%2F%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23ffedc6%22%20d%3D%22M17%209H182%22%2F%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23bd874e%22%20d%3D%22M13%2059H187%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") center/100% 100% no-repeat;height:33%;left:7%;right:7%}
 html body.fcC #sg.ch-projector .seat .snm{top:auto;left:8%;right:8%;bottom:4%;height:28%;border:2px solid #a17448;border-radius:7px;background:#fff8dc;box-shadow:0 2px 0 #9b7146,inset 0 2px #fffdf0}
 html body.fcC #sg.ch-projector .seat .slv{display:contents!important}
 html body.fcC #sg.ch-projector .seat .slv>span:first-child{position:absolute!important;left:3px;top:2px;z-index:4;padding:0 3px;border-radius:5px;background:#382d52;color:#ffd246;font-size:var(--read-level)!important;line-height:1.2!important}
 html body.fcC #sg.ch-projector .seat .slv>span:last-child{position:absolute!important;left:auto;right:24px;top:2px;bottom:auto;z-index:4;text-align:right;font-size:var(--read-level)!important;line-height:1.2!important;background:#fff8dce8;border-radius:4px;padding:0 2px}
 html body.fcC #sg.ch-projector .seat .sinfo{left:auto!important;right:2px}
 html body.fcC #sg.ch-readable .seat::after{height:44px;left:2%;right:2%}
 html body.fcC #sg.ch-readable .seat .snm{left:5%;right:5%;bottom:13px;height:33px!important;max-height:33px;border-radius:7px;box-shadow:0 2px 0 #9b7146}
 html body.fcC #sg.ch-readable .seat .sav{bottom:47px}
 html body.fcC #sg:is(.ch-projector,.ch-readable) .seat.picked{border-color:var(--cyan,#1aa6d6);box-shadow:inset 0 0 0 3px #1aa6d688}


 /* Keep the entire classroom stationary while teachers award any row. */
 html.ch-seat-viewport,html.ch-seat-viewport body{overflow:hidden!important;overscroll-behavior:none}
 html.ch-seat-viewport #app main{padding-bottom:0!important;overflow:visible!important}
 html body.chSeatDockCollapsed #dock{display:none!important}
 html.ch-seat-viewport #v-seat .board{box-sizing:border-box;position:relative;width:clamp(160px,42vw,480px)!important;max-width:95%;height:28px!important;min-height:28px!important;margin:4px auto!important;display:flex;align-items:center;justify-content:center;line-height:1;font-size:14px!important;font-weight:950;border:3px solid #9e713e;border-radius:8px;background:#285940;color:#fff8d8;box-shadow:inset 0 0 0 1px #d8b270,0 2px 0 #65452b}
 @media(max-height:560px){html.ch-seat-viewport #v-seat .board{height:23px!important;min-height:23px!important;font-size:12px!important;margin:2px auto!important}}
 /* All viewport sizes share one proportional furniture layout. */
 html body.fcC #sg.ch-projector{max-width:none!important;width:100%;}
html.ch-seat-viewport body.fcC #v-seat.on .board{height:18px!important;min-height:18px!important;font-size:11px!important;line-height:1!important;margin:2px auto!important;border-width:2px!important;letter-spacing:0!important}
html.ch-seat-viewport body.fcC #v-seat.on .board::before,html.ch-seat-viewport body.fcC #v-seat.on .board::after{width:22px!important;height:22px!important}

 /* Measure the final border immediately when switching between narrow and wide layouts. */
 html body.fcC #sg.ch-projector .seat{min-width:0!important;min-height:0!important;transition-property:transform,box-shadow,background-color,border-color,opacity}
 html body.fcC #sg.ch-projector .seat .sav{top:var(--fit-stat-height)!important;bottom:34%!important}
 html body.fcC #v-seat #sg.ch-projector .seat .snm{bottom:6.5%;left:8%;right:8%;height:26%!important;border-width:0!important;border-radius:3px!important;background:transparent!important;box-shadow:none!important;padding:0!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-all!important;letter-spacing:0!important;font-size:var(--fit-name,var(--read-name))!important;max-height:none;line-height:1.04!important}
 html body.fcC #v-seat #sg.ch-seat-corners .seat .snm{height:calc(26% + 12px)!important;bottom:calc(6.5% - 6px)!important}
 html body.fcC #v-seat #sg.ch-seat-corners .seat .snm::after{top:6px!important;bottom:6px!important}
 html[data-seasonal-theme]:not([data-seasonal-theme=""]) body.fcC #v-seat #sg.ch-seat-corners .seat .snm::before{top:1px}
 html body.fcC #v-seat #sg.ch-projector .snm .ch-seat-number{font-size:.70em;line-height:1;white-space:pre;align-self:center}
 html body.fcC #v-seat #sg.ch-projector .snm .ch-seat-name{font-size:inherit;line-height:1.04}
 html body.fcC #v-seat #sg.ch-projector .seat .snm::after{content:'';position:absolute;inset:0 3.5714%;z-index:-1;pointer-events:none;box-sizing:border-box;border:1px solid #a17448;border-color:inherit;border-radius:3px;background:#fff8dc}
 html[data-seasonal-theme="christmas"] body.fcC #v-seat #sg.ch-projector .seat .snm::after{background:linear-gradient(#fffdf0,#ffedc4)}
 html body.fcC #sg.ch-projector .seat .slv>span:first-child{left:1px;top:0;padding:0 1px;max-width:48%}
 html body.fcC #sg.ch-projector .seat .slv>span:last-child{right:1px;top:0;padding:0 1px;max-width:48%}
 html body.fcC #sg.ch-projector .seat .sinfo{top:var(--fit-stat-height);width:12px;height:12px;font-size:9px;line-height:10px}
 html body.fcC #sg.ch-projector .seat::before{top:var(--ch-chair-top,17%);height:var(--ch-chair-height,76%)}
 /* Notifications use the reserved bottom controls, never another classroom row. */
 html.ch-seat-viewport #seatNoticeSummary{position:fixed!important;left:118px!important;bottom:7px!important;top:auto!important;right:auto!important;margin:0!important;max-width:calc(100vw - 174px);height:30px;z-index:44;overflow:hidden;white-space:nowrap}
 html.ch-seat-viewport #seatNoticeDismissAll{display:none!important}
 /* The asynchronous notice module can coexist with the original card queue. */
 html.ch-seat-viewport #nqCs.seat-summary{position:fixed!important;left:118px!important;right:auto!important;top:auto!important;bottom:7px!important;height:30px;width:max-content;max-width:calc(100vw - 174px);margin:0!important;z-index:44!important;gap:3px;padding:2px 4px;font-size:11px;white-space:nowrap;box-sizing:border-box}
 html.ch-seat-viewport #nqCs.seat-summary>span{min-width:0;overflow:hidden;text-overflow:ellipsis}
 html.ch-seat-viewport #nqCs.seat-summary>.nb{flex:0 0 auto;min-width:22px;padding:1px 4px}
 html.ch-seat-viewport:has(#seatNoticeSummary) #nqCs.seat-summary{max-width:calc((100vw - 174px)/2 - 4px)}
 html.ch-seat-viewport:has(#nqCs.seat-summary) #seatNoticeSummary{left:calc(118px + (100vw - 174px)/2 + 4px)!important;max-width:calc((100vw - 174px)/2 - 4px);text-overflow:ellipsis}
 html body.fcC #v-seat #sg.ch-projector .seat .sav{bottom:calc(var(--desk-h) - var(--desk-trim) + 1px)!important}

 /* Retain the V2 avatar fit and label height. The rear edge of the tabletop
    extends behind the shoes. Its lip, apron and legs sit below the feet. */
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty)::before {
   top:auto; left:0; width:100%; bottom:calc(var(--desk-h)*.83);
   height:min(68%, calc(var(--cw)*.8));
   background:${chair}!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty)::after {
   left:1%; right:1%; bottom:-1px!important; height:calc(var(--desk-h)*1.33)!important;
   z-index:0; background:${desk}!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty) .snm {
   height:max(calc(var(--desk-h)*.79),calc(1.04em + 2px))!important;
   bottom:calc(var(--desk-h)*.1)!important;
   left:0;right:0;width:max-content;min-width:54%;max-width:92%;
   margin-inline:auto!important;padding-inline:4px!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty) .snm::after {
   left:0;right:0;
   top:max(0px, calc(50% - .52em - 1.5px))!important;
   bottom:max(0px, calc(50% - .52em - 1.5px))!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat .slv > span:first-child {left:-1px;top:-1px}
 html body.fcC #v-seat #sg.ch-projector .seat .slv > span:last-child {right:-1px;top:-1px}
 html body.fcC #v-seat #sg.ch-projector .seat .sinfo {right:-1px;top:calc(var(--fit-stat-height) - 1px)}
 /* Seasonal corner ornaments used to sit inside the retired 6px top padding. */
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty) .snm::before {display:none!important}
 html body.fcC #v-seat #sg.ch-projector .sav {pointer-events:none}
 /* A full-size multi-layer aura can be wider than the face at projector scale. */
 html body.fcC #v-seat #sg.ch-projector .sav{filter:none!important}
 html body.fcC #v-seat #sg.ch-projector .sav :is(.chb,img[style*="drop-shadow"],img[style*="auraPulse"]){filter:drop-shadow(0 1px 1px #41342150)!important;animation:none!important}
 /* Keep the earned aura as a static glow: animating bitmap filters repaints
    every high-level student on every frame, even when only one score changes. */
 html body.fcC #sg .sav img[style*="auraPulse"]{animation:none!important}

 html body.fcC #v-seat #sg.ch-projector .seat.seat::before {
   left:0!important;right:0!important;top:auto!important;margin-inline:auto!important;
   width:min(78%,calc(var(--ch)*.62))!important;height:min(61%,calc(var(--cw)*.69))!important;
   bottom:calc(var(--desk-h)*.72)!important;background:${chair}!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat.seat::after {
   left:0!important;right:0!important;margin-inline:auto!important;bottom:-1px!important;
   width:min(98%,calc(var(--ch)*1.05))!important;height:calc(var(--desk-h)*1.33)!important;
   background:${desk}!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty) .snm {
   min-width:min(62%,calc(var(--ch)*.68))!important;
   height:max(calc(var(--desk-h)*.84),calc(1.04em + 2px))!important;
   bottom:calc(var(--desk-h)*.08)!important;
 }
 html body.fcC #v-seat #sg.ch-projector .seat.empty:has(.splus){opacity:.64}
 #seatCinema{display:none}
 html.ch-seat-viewport body.fcC #seatCinema{display:block;position:fixed;right:7px;bottom:6px;z-index:48;
   padding:4px 10px;border:2px solid #513723;border-radius:10px;color:#fff9de;background:#245c50;box-shadow:0 2px #432d1e;
   font:800 14px/1.35 system-ui;cursor:pointer}
 html.ch-seat-viewport body.fcC:is(.chTabOpen,.chDockPop,.nwsheet) #seatCinema{display:none}
 html.ch-seat-viewport body.fcC #seatNoticeSummary{max-width:calc(100vw - 240px)!important}
 @media(min-width:761px){
   html.ch-seat-viewport body.fcC #chGuestBar{padding:3px 10px 5px!important}
   html.ch-seat-viewport body.fcC #chGuestBar :is(button,select){min-height:29px!important;padding:3px 8px!important}
   html.ch-seat-viewport body.fcC #chGuestBar #chGuestHint{display:none}
 }
 @media(max-width:560px){
   html.ch-seat-viewport body.fcC #seatCinema{font-size:12px;padding:4px 6px}
   html.ch-seat-viewport body.fcC #seatNoticeSummary{max-width:calc(100vw - 209px)!important}
 }
 html.ch-seat-viewport.seatCinema body.fcC :is(#app>header,#chGuestBar,#fcBar){display:none!important}
 html.ch-seat-viewport.seatCinema body.fcC #app{padding-top:0!important;margin-top:0!important}
 html.ch-seat-viewport.seatCinema body.fcC #v-seat .board{display:none!important}
 html.ch-seat-viewport.seatCinema body.fcC #v-seat.on{padding-top:1px!important}
 html.ch-seat-viewport body.fcC #sg .seat.seatRim{display:none!important}
 html body.fcC #v-seat #sg.ch-projector .seat .slv{z-index:5!important;pointer-events:none}
 html body.fcC #v-seat #sg.ch-projector .seat .sinfo{z-index:6!important;pointer-events:auto!important;background:#fffbdf;border-radius:50%}
 html.ch-seat-viewport body.fcC #sg .seat.empty:before{opacity:.76}
 html.ch-seat-viewport body.fcC #sg .seat.empty:after{opacity:.76}
 `;document.head.append(style);
 let queued=false, fittedGrid=null, fittedKey="", fittedNodes=[];
 // Score updates and celebration overlays must not remeasure every name.
 // Node identities still invalidate a cache hit after a character is redrawn.
 const nameFits=new Map(),textMetrics=new Map();
 const textCanvas=document.createElement('canvas'),textContext=textCanvas.getContext('2d');
 function nameSize(text,font,width,height){
  const key=[text,font,width,height].join('|');if(nameFits.has(key))return nameFits.get(key);
  let metrics=textMetrics.get(font+'|'+text);
  if(!metrics){textContext.font=font;const measured=Array.from(text).map(c=>textContext.measureText(c));metrics={advances:measured.map(m=>m.width/100),glyphHeight:Math.max(1,...measured.map(m=>((m.fontBoundingBoxAscent??110)+(m.fontBoundingBoxDescent??35))/100))};textMetrics.set(font+'|'+text,metrics);}
  let low=1,high=Math.min(48,height/1.08,width);
  for(let pass=0;pass<12;pass++){const size=(low+high)/2;let lines=1,line=0,valid=true;
   for(const advance of metrics.advances){const w=advance*size;if(w>width){valid=false;break;}if(line+w>width){lines++;line=0;}line+=w;}
   if(valid&&((lines-1)*1.04+metrics.glyphHeight)*size<=height)low=size;else high=size;
  }
  const result=Math.floor(low*10)/10;if(nameFits.size>2000)nameFits.clear();nameFits.set(key,result);return result;
 }
 // Keep the roll number legible while prioritising the student's full name.
 function denseNameSize(node,text,font,width,height){
  const parts=/^(\d{1,3}[.．、-]?)(\s+)(\S.*)$/u.exec(text);
  textContext.font=font;
  const whole=textContext.measureText(text);
  const units=parts?(textContext.measureText(parts[1]).width*.70+textContext.measureText(parts[3]).width)/100+.18:whole.width/100;
  const ink=((whole.actualBoundingBoxAscent||90)+(whole.actualBoundingBoxDescent||10))/100;
  const one=Math.max(1,Math.min(54,width/Math.max(.1,units),height/Math.max(1.06,ink+.06)));
  const wrapped=nameSize(text,font,width,height);
  const number=parts&&one>=wrapped;
  if(number&&!node.querySelector('.ch-seat-number')){
   const prefix=document.createElement('span'),label=document.createElement('span');
   prefix.className='ch-seat-number';label.className='ch-seat-name';prefix.textContent=parts[1]+parts[2];label.textContent=parts[3];node.replaceChildren(prefix,label);
  }else if(!number&&node.querySelector('.ch-seat-number'))node.textContent=text;
  return Math.floor(Math.max(one,wrapped)*10)/10;
 }
 const budgetWatched=new WeakSet(),budgetObserver=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
 const artBounds=new Map();
 function opaqueBounds(img){
  if(!img.complete||!img.naturalWidth){if(!img.__chSeatLoad){img.__chSeatLoad=true;img.addEventListener('load',schedule,{once:true});}return null;}
  if(artBounds.has(img.src))return artBounds.get(img.src);
  try{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,z=-1;
   const step=Math.max(1,Math.ceil(c.height/64)),bands=[];
   for(let y=0;y<c.height;y++){
    let left=c.width,right=-1;
    for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>8){if(left===c.width)left=x;right=x;}
    if(right<0)continue;
    l=Math.min(l,left);r=Math.max(r,right);t=Math.min(t,y);z=y;
    const i=Math.floor(y/step),row=bands[i]||(bands[i]={left,right:right+1});
    row.left=Math.min(row.left,left);row.right=Math.max(row.right,right+1);
   }
   const b=r<0?null:{x:l,y:t,r:r+1,b:z+1,step,bands};artBounds.set(img.src,b);return b;}catch(e){artBounds.set(img.src,null);return null;}
 }
 // Resolve each built-in URL once, not once per student on every resize.
 let artEntries=null;const artByUrl=new Map();
 function entryOf(img){const entries=window.CH_CHARACTER_ART_V1?.characters||{};
  if(entries!==artEntries){artEntries=entries;artByUrl.clear();for(const entry of Object.values(entries))if(entry.body)artByUrl.set(new URL(entry.src,document.baseURI).href,entry);}
  return artByUrl.get(img.src);
 }
 function bodyOf(img){const a=entryOf(img)?.body;return a?{cx:a.cx*img.naturalWidth,top:a.top*img.naturalHeight,feet:a.feet*img.naturalHeight}:null;}
 // A hat or weapon is drawn inside a square slot. The slot is not painted artwork.
 // Return the visible bounds in viewport pixels (including the weapon's rotation/flip).
 const svgInk=new WeakMap();
 function gearBounds(node){
  if(node instanceof SVGSVGElement){
   const matrix=node.getScreenCTM();if(!matrix)return node.getBoundingClientRect();
   let boxes=svgInk.get(node);
   if(!boxes){
    boxes=[];const inv=matrix.inverse();
    for(const part of node.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line,use,image,text')){
     if(part.closest('defs,clipPath,mask,symbol'))continue;
     const bounds=part.getBBox(),ctm=part.getScreenCTM();if(!ctm)continue;
     const st=getComputedStyle(part);if(st.display==='none'||st.visibility==='hidden'||st.opacity==='0')continue;
     const pad=st.stroke==='none'?0:(parseFloat(st.strokeWidth)||1)/2;
     if(!bounds.width&&!bounds.height&&!pad)continue;
     const relative=inv.multiply(ctm),xs=[bounds.x-pad,bounds.x+bounds.width+pad],ys=[bounds.y-pad,bounds.y+bounds.height+pad];
     for(const x of xs)for(const y of ys)boxes.push(new DOMPoint(x,y).matrixTransform(relative));
    }
    svgInk.set(node,boxes);
   }
   if(!boxes.length)return node.getBoundingClientRect();
   let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
   for(const point of boxes){const x=matrix.a*point.x+matrix.c*point.y+matrix.e,y=matrix.b*point.x+matrix.d*point.y+matrix.f;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
   return {left,right,top,bottom};
  }
  const r=node.getBoundingClientRect(),ink=opaqueBounds(node);if(!ink)return r;
  const css=getComputedStyle(node),w=parseFloat(css.width),h=parseFloat(css.height);
  if(!(w>0&&h>0))return r;
  const transform=getComputedStyle(node.parentElement).transform,m=transform==='none'?new DOMMatrixReadOnly():new DOMMatrixReadOnly(transform);
  const padScale=Math.min(w/node.naturalWidth,h/node.naturalHeight),dw=node.naturalWidth*padScale,dh=node.naturalHeight*padScale;
  const pos=css.objectPosition.split(/\s+/),fraction=v=>v==='left'||v==='top'?0:v==='right'||v==='bottom'?1:v?.endsWith('%')?parseFloat(v)/100:.5;
  const px=(w-dw)*fraction(pos[0]),py=(h-dh)*fraction(pos[1]);
  const left0=Math.min(0,m.a*w)+Math.min(0,m.c*h),top0=Math.min(0,m.b*w)+Math.min(0,m.d*h);
  const sx=r.width/(Math.abs(m.a*w)+Math.abs(m.c*h)),sy=r.height/(Math.abs(m.b*w)+Math.abs(m.d*h));
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const x of [px+ink.x*padScale,px+ink.r*padScale])for(const y of [py+ink.y*padScale,py+ink.b*padScale]){
   const xx=r.left+(m.a*x+m.c*y-left0)*sx,yy=r.top+(m.b*x+m.d*y-top0)*sy;
   left=Math.min(left,xx);right=Math.max(right,xx);top=Math.min(top,yy);bottom=Math.max(bottom,yy);
  }
  return {left,right,top,bottom};
 }
 // Project the same body at the same size, with or without equipment.
 // No changes here affect inventory, the character editor or non-seat artwork.
 const seatHeadwear={"h10": ["character-equipment-v1/worn-h10.webp?v=936d023d4037", 0.48696], "h10m": ["character-equipment-v1/worn-h10m.webp?v=14de7c8dc4c8", 0.43089], "h11m": ["character-equipment-v1/worn-h11m.webp?v=79864e25976e", 0.24294], "h12": ["character-equipment-v1/worn-h12.webp?v=f15ebdfb03c5", 0.46667], "h12m": ["character-equipment-v1/worn-h12m.webp?v=e5af8d849a2a", 0.48221], "h13": ["character-equipment-v1/worn-h13.webp?v=e70ffb69b289", 0.44487], "h1m": ["character-equipment-v1/worn-h1m.webp?v=f217c3b08803", 0.27658], "h2": ["character-equipment-v1/worn-h2.webp?v=dc435173f6f3", 0.40161], "h3": ["character-equipment-v1/worn-h3.webp?v=d270a2b33f04", 0.43843], "h4": ["character-equipment-v1/worn-h4.webp?v=2e16339ccebe", 0.52063], "h4m": ["character-equipment-v1/worn-h4m.webp?v=39e3f763eec6", 0.56592], "h5": ["character-equipment-v1/worn-h5.webp?v=a79d21b110e3", 0.35084], "h5m": ["character-equipment-v1/worn-h5m.webp?v=9698eb02dd64", 0.25424], "h6": ["character-equipment-v1/worn-h6.webp?v=ee5666c8a176", 0.57051], "h6m": ["character-equipment-v1/worn-h6m.webp?v=99f72ea328f3", 0.5565], "h7": ["character-equipment-v1/worn-h7.webp?v=7620bef062d2", 0.38168], "h8": ["character-equipment-v1/worn-h8.webp?v=df46447f31f1", 0.41231], "h8m": ["character-equipment-v1/worn-h8m.webp?v=e7f9b586905c", 0.25345], "h9": ["character-equipment-v1/worn-h9.webp?v=a9d385e38ff4", 0.36007]};
 const visibleSpans={"fl1":[0.113208,0.828841],"fl2":[0.213471,0.789245],"fl3":[0.206953,0.794677],"fl4":[0.145278,0.818402],"fl5":[0.219388,0.8],"fl1_m":[0.146226,0.854447],"fl2_m":[0.200809,0.857817],"fl3_m":[0.15119,0.832738],"fl4_m":[0.157682,0.834232],"fl5_m":[0.219388,0.84],"st1":[0.23,0.775],"st2":[0.157143,0.854286],"st3":[0.180714,0.793571],"st4":[0.194286,0.793571],"st5":[0.265306,0.801656],"st1_m":[0.215,0.807143],"st2_m":[0.2,0.81],"st3_m":[0.177857,0.817143],"st4_m":[0.213571,0.791429],"st5_m":[0.280612,0.781417],"bf1":[0.18,0.830714],"bf2":[0.174286,0.823571],"bf3":[0.165714,0.835714],"bf4":[0.194286,0.805714],"bf5":[0.290816,0.771702],"bf1_m":[0.12218,0.871554],"bf2_m":[0.181429,0.826429],"bf3_m":[0.2,0.802143],"bf4_m":[0.197143,0.805],"bf5_m":[0.298469,0.761088],"ic1":[0.2,0.802143],"ic2":[0.21,0.792143],"ic3":[0.192143,0.805714],"ic4":[0.232143,0.800714],"ic5":[0.244898,0.761088],"ic1_m":[0.195,0.810714],"ic2_m":[0.229286,0.795],"ic3_m":[0.203571,0.802143],"ic4_m":[0.200714,0.796429],"ic5_m":[0.257653,0.761088],"kn1":[0.184286,0.818571],"kn2":[0.167857,0.843571],"kn3":[0.136792,0.849057],"kn4":[0.204178,0.78841],"kn5":[0.187398,0.776209],"kn1_m":[0.147143,0.857143],"kn2_m":[0.194286,0.808571],"kn3_m":[0.121968,0.830863],"kn4_m":[0.160714,0.827381],"kn5_m":[0.141071,0.830357],"dr1":[0.166071,0.813095],"dr2":[0.189286,0.817262],"dr3":[0.182143,0.833929],"dr4":[0.143452,0.861905],"dr5":[0.119048,0.844643],"dr1_m":[0.090296,0.923854],"dr2_m":[0.199461,0.833558],"dr3_m":[0.132738,0.863095],"dr4_m":[0.155948,0.837792],"dr5_m":[0.181122,0.899423],"novice_f_1":[0.00565,0.99435],"novice_f_2":[0.006494,0.992208],"novice_f_3":[0.009485,0.99187],"novice_f_4":[0.007958,0.992042],"novice_m_1":[0.006749,0.994376],"novice_m_2":[0.006502,0.992198],"novice_m_3":[0.005195,0.992208],"novice_m_4":[0.006536,0.992157]};
 function projectBodies(grid) {
   const rect = el => el.getBoundingClientRect();
   const gridTop = rect(grid).top;
   const gutter = Math.max(0,(parseFloat(getComputedStyle(grid).rowGap)||0)-.5);
   const items = [];
   for (const seat of grid.querySelectorAll('.seat:not(.empty)')) {
     const box = seat.querySelector('.sav');
     const img = box?.querySelector('.chx>img.chb') || box?.querySelector(':scope>img');
     const ink = img && opaqueBounds(img);
     if (!ink) continue;
     const group = img.classList.contains('chb') ? img.parentElement : img;
     const sr = rect(seat), br = rect(box), label = rect(seat.querySelector('.snm'));
     const top = Math.max(gridTop,sr.top-gutter)+.5;
     const bottom = Math.min(label.top,sr.bottom)-1;
     const left = sr.left+.65, right = sr.right-.65;
     const width=right-left, height=bottom-top;
     if (width<1 || height<1) continue;
     const a = bodyOf(img);
     const naturalH = ink.b-ink.y, naturalW = ink.r-ink.x;
     const cx = a ? a.cx : (ink.x+ink.r)/2;
     const body = a ? a.feet-a.top : naturalH;
     const head = a ? entryOf(img).body.headWidth*img.naturalWidth : naturalW;
     const whole = Math.min(width/naturalW,height/naturalH);
     // Measure the painted silhouette separately from the anatomical anchors.
     // Equipment still uses the original hand, skull and shoulder coordinates.
     const key=seat.__st&&a?artKey(seat.__st):null;
     const span=key&&visibleSpans[key];
     const targetHeight=Math.min(height,width*1.56);
     const k=span ? targetHeight/((span[1]-span[0])*img.naturalHeight)
                   : a ? Math.max(whole,Math.min(height/(body*1.125),
                    width/Math.max(body*.83,head*1.22))) : whole;
     const mid = (left+right)/2;
     const x = naturalW*k <= width+.01
       ? Math.max(left-ink.x*k,Math.min(right-ink.r*k,mid-cx*k)) : mid-cx*k;
     const y = bottom - (span?span[1]*img.naturalHeight:a?Math.min(ink.b,a.feet+body*.018):ink.b)*k;
     const frame={left:Math.max(ink.x,(left-x)/k),right:Math.min(ink.r,(right-x)/k),
                  top:Math.max(ink.y,(top-y)/k,span?span[0]*img.naturalHeight-1/k:0),bottom:Math.min(ink.b,(bottom-y)/k)};
     const st=seat.__st;
     const pets=[];
     const sources={};
     for(const layer of box.querySelectorAll('.eqo')){
       layer.style.display='none';
       const icon=layer.querySelector('img,svg');
       if(!icon)continue;
       if(layer.classList.contains('eqp'))pets.push(icon.cloneNode(true));
       else sources[layer.classList.contains('eqh')?'hat':layer.classList.contains('eqw')?'wep':'cape']=icon;
     }
     function equipped(slot){
       if(sources[slot])return sources[slot].cloneNode(true);
       const id=st?.eq?.[slot];
       if(!id||typeof eqPart!=='function')return null;
       const template=document.createElement('template');
       template.innerHTML=eqPart(id);
       return template.content.firstElementChild;
     }
     // Layer the cloak behind the body, and headwear and held item in front.
     const meta=entryOf(img),anchor=meta?.anchor||{};
     const H=body*k,W=img.naturalWidth*k,Y=img.naturalHeight*k;
     const hair=y+(a?a.top:ink.y)*k;
     const neck=x+cx*k;
     const target=group===img?box:group;
     const ox=target===box?br.left:x,oy=target===box?br.top:y;
     function wear(slot,cls,z,place){
       let layer=sources[slot]?.parentElement;
       if(!layer){
         const icon=equipped(slot);
         if(!icon)return;
         layer=document.createElement('div');layer.className='eqo '+cls;
         layer.append(icon);target.append(layer);
       }
       layer.classList.add('ch-worn');
       const icon=layer.firstElementChild;
       if(icon.tagName==='IMG'&&!icon.complete)opaqueBounds(icon);
       const ratio=icon.naturalWidth?icon.naturalHeight/icon.naturalWidth:1;
       const {l,t,w,h,transform='none',origin='center'}=place(ratio,layer);
       layer.style.cssText='position:absolute;display:block!important;pointer-events:none;z-index:'+z+';left:'+(l-ox)+'px;top:'+(t-oy)+'px;width:'+w+'px;height:'+h+'px;transform-origin:'+origin+';transform:'+transform;
       icon.style.objectFit='fill';
     }
     const clamp=(v,l,r)=>Math.max(l,Math.min(v,r));
     // A full skirt or spread wings can cover a back layer completely.
     // On those silhouettes only, let the outer folds curl forward at the sides.
     const wornRole=artKey(st);
     const broadCloak=/^(?:bf[345]|ic[345]|fl5|kn5|st[345])(?:_m)?$/.test(wornRole)||
       (wornRole==='fl3'&&st?.eq?.cape==='c6');
     wear('cape','eqc',broadCloak?2:0,(ratio,layer)=>{
       const w=Math.min(width*.99,H*(broadCloak?1.33:1.16));
       const h=Math.min(H*.61,w*ratio);
       const icon=layer.firstElementChild;
       icon.style.maskImage=broadCloak?'linear-gradient(90deg,#000 13%,transparent 26%,transparent 74%,#000 87%)':'none';
       return {w,h,l:clamp(neck-w/2,left,right-w),t:Math.min(bottom-h,hair+H*.44)};
     });
     wear('hat','eqh',3,(ratio,layer)=>{
       const id=st?.eq?.hat;
       const custom=typeof DB!=='undefined'&&DB.artIt?.[id];
       const fitted=!custom&&seatHeadwear[id];
       const icon=layer.firstElementChild;
       if(fitted&&icon.tagName==='IMG'){
         if(icon.getAttribute('src')!==fitted[0])icon.src=fitted[0];
         ratio=fitted[1];
       }
       const [span,depth,bias=0]=(!custom&&({
         h1:[.35,.21,.28],h1m:[1,.25],h2:[.97,.22],h3:[1.14,.235],
         h4:[.96,.235],h4m:[.94,.23],h5:[.95,.225],h5m:[.94,.225],
         h6:[.74,.19],h6m:[.77,.19],h7:[.97,.205],h8:[.88,.22],
         h8m:[1.06,.27],h9:[1.17,.218],h10:[.82,.20],h10m:[.96,.23],
         h11:[.36,.21,.27],h11m:[1,.25],h12:[.85,.215],h12m:[1,.225],h13:[1,.23]
       })[id])||[.63,.21];
       const skull=clamp(head*k,H*.54,H*.73);
       const center=anchor.hx?x+anchor.hx*W:neck;
       const role=img.src.split('/').pop().split('?')[0].replace(/^guest_/,'').split(/_lossless|_ice|\./)[0];
       // Preserve the approved fit for the forelock and the flower crown.
       if(fitted&&((role==='bf2_m'&&id==='h8m')||(role==='fl2'&&id==='h10m'))){
         const band=id==='h8m';
         const w=Math.min(width*.94,H*(band ? .55 : .626));
         const h=w*ratio;
         const l=clamp(center-w/2+(band ? .018*H : 0),left,right-w);
         const t=Math.max(top,hair+H*(band ? .202 : -.024));
         return {w,h,l,t};
       }
       // Higher pupil centre in units of 1/128 body height, measured in qa/hat-eye-points.json.
       // Align to the head even if most of a narrow seat is empty space above it.
       const pupil=!custom&&({
         fl1:50,fl2:53,fl3:39,fl4:34,fl5:30,fl1_m:51,fl2_m:45,fl3_m:47,fl4_m:40,fl5_m:42,
         st1:51,st2:32,st3:27,st4:41,st5:30,st1_m:52,st2_m:36,st3_m:28,st4_m:44,st5_m:42,
         bf1:42,bf2:41,bf3:33,bf4:33,bf5:31,bf1_m:53,bf2_m:57,bf3_m:39,bf4_m:37,bf5_m:30,
         ic1:48,ic2:43,ic3:40,ic4:34,ic5:28,ic1_m:50,ic2_m:50,ic3_m:40,ic4_m:37,ic5_m:37,
         kn1:39,kn2:32,kn3:30,kn4:41,kn5:36,kn1_m:43,kn2_m:34,kn3_m:38,kn4_m:44,kn5_m:42,
         dr1:45,dr2:48,dr3:35,dr4:34,dr5:33,dr1_m:44,dr2_m:42,dr3_m:40,dr4_m:41,dr5_m:37,
         novice_f_1:53,novice_f_2:45,novice_f_3:36,novice_f_4:43,
         novice_m_1:53,novice_m_2:48,novice_m_3:48,novice_m_4:47
       })[role];
       const highHair=role==='kn2'||role==='ic2';
       const inset=highHair?(id==='h5m'?.115:.078):0;
       const headTop=Math.max(top,hair-H*.10);
       let edge=Math.max(top+H*.18,Math.min(hair+H*(depth-inset),headTop+H*(id==='h5m'?.213:.268)));
       const novice=role.startsWith('novice_');
       if(pupil){
         // Seat the lower rim against the forehead; leave a clear band above both eyes.
         const floor=highHair?0:Math.max(novice?.245:0,pupil/128*.70-.01);
         const limit=(pupil-10)/128;
         edge=Math.max(headTop+H*.09,Math.min(hair+limit*H,Math.max(edge,hair+floor*H)));
       }
       const breadth=highHair&&['h9','h2','h10m','h5m'].includes(id)?1.13:
         pupil&&(novice||role==='bf2_m'||role==='fl1_m')?.91:1;
       const w=Math.min(width*.96,skull*span*breadth,fitted?Infinity:(edge-top)/ratio);
       const h=Math.min(w*ratio,edge-headTop);
       const offset=pupil&&(novice||role==='bf2_m')?bias*.78:bias;
       return {w,h,l:clamp(center+skull*offset-w/2,left,right-w),t:edge-h};
     });

     wear('wep','eqw',4,(ratio,layer)=>{
       // The stock violet crystal is painted from top right to bottom left.
       const flipped=wornRole==='ic5'&&st?.eq?.wep==='w11'&&!(typeof DB!=='undefined'&&DB.artIt?.w11);
       const grip=flipped?[.60,.245]:layer.dataset.chGrip?.split(',').map(Number)||window.CH_CHARACTER_ART_V1?.weaponGrips?.[st?.eq?.wep]?.trimmed||[.22,.8];
       // Use the actual palm on every pose, including raised hands. The item
       // rotates about its painted grip, not the centre of its image.
       const handX=anchor.wx?x+anchor.wx*W:neck-H*.22;
       const handY=anchor.wy?y+anchor.wy*Y:hair+H*.68;
       const side=handX<neck?-1:1;
       const reach=Math.abs(handX-neck)/H;
       const room=side>0?right-handX:handX-left;
       const lean=clamp(34-118*reach,-12,32);
       const angle=side*Math.min(lean,clamp((room/H-.21)*125,-17,32));
       const w=Math.min(H*.287,width*.36,H*.337/ratio,Math.max(H*.18,room/(flipped?grip[0]:1-grip[0])));
       const h=w*ratio;
       return {w,h,l:handX-w*grip[0],t:handY-h*grip[1],origin:grip[0]*100+'% '+grip[1]*100+'%',transform:'rotate('+angle+'deg) scaleX('+side+')'+(flipped?' rotate(180deg)':'')};
     });
     const base=bottom-sr.top-seat.clientTop;
     const inset=1-seat.clientLeft;
     const petSize=Math.floor(Math.min(width*.39,height*.43,76));
     const badges=document.createDocumentFragment();
     function attach(icon,pet,side,sz,y){
       const badge=document.createElement('span');
       badge.className=pet?'ch-companion':'ch-trinket';
       badge.setAttribute('aria-hidden','true');
       badge.style.cssText='pointer-events:none;position:absolute;z-index:5;display:grid;place-items:center;box-sizing:border-box;width:'+sz+'px;height:'+sz+'px;top:'+y+'px;'+side+':'+inset+'px;';
       if(!pet)badge.style.cssText+='border:1px solid #8a512c;border-radius:32%;background:linear-gradient(#fffdf2,#ffdf9c);box-shadow:0 1px 2px #62391566;';
       icon.style.cssText='display:block;position:absolute;width:100%;height:100%;object-fit:contain;object-position:center bottom;max-width:none;max-height:none;'+(pet?'filter:drop-shadow(0 1px 1px #4b241780)':'');
       badge.append(icon);badges.append(badge);
     }
     pets.forEach((icon,i)=>attach(icon,true,i?'left':'right',petSize,base-petSize));
     items.push({seat,box,br,group,img,ink,badges,x,y,k,frame,top,bottom,left,right,mid,
                 body:body*k,head:head*k,cx:x+cx*k,hair:y+(a?a.top:ink.y)*k});
   }
   for (const t of items) {
     const {seat,box,br,group,img,ink,badges,x,y,k,frame,top,bottom,left,right}=t;
     const w=img.naturalWidth*k, h=img.naturalHeight*k;
     box.style.setProperty('overflow','visible','important');
     seat.style.setProperty('overflow','visible','important');
     const styles={position:'absolute',width:w+'px',height:h+'px',left:x-br.left+'px',
       top:y-br.top+'px','max-width':'none',margin:'0',
       'clip-path':'inset('+(top-y)+'px '+(x+w-right)+'px '+(y+h-bottom)+'px '+(left-x)+'px)'};
     for (const [prop,value] of Object.entries(styles)) group.style.setProperty(prop,value,'important');
     seatEdges(img,ink,frame);
     group.dataset.chSeatFit='body-first';
     group.dataset.chBodyHeight=t.body.toFixed(2);
     group.dataset.chBodyBounds=JSON.stringify({left:t.cx-t.head*.5,right:t.cx+t.head*.5,top:t.hair,bottom:t.hair+t.body});
     group.dataset.chArtBounds=JSON.stringify({left:x+frame.left*k,right:x+frame.right*k,top:y+frame.top*k,bottom:y+frame.bottom*k});
     seat.querySelectorAll(':scope>.ch-trinket,:scope>.ch-companion').forEach(el=>el.remove());
     seat.append(badges);
   }
 }



function seatEdges(img,b,frame){
  const fade=(dir,min,max,start,end,extent)=>{
    const p=start>min+.5?start:0,q=end<max-.5?end:extent;
    if(!p&&q===extent)return '';
    const span=(q-p)*(dir==='bottom' ? .014 : .078),at=x=>(100*x/extent).toFixed(3)+'%';
    return 'linear-gradient(to '+dir+', '+(p?'transparent '+at(p)+', #000 '+at(p+span):'#000 0%')+
      (q<extent?', #000 '+at(q-span)+', transparent '+at(q):', #000 100%')+')';
  };
  const masks=[fade('right',b.x,b.r,frame.left,frame.right,img.naturalWidth),
               fade('bottom',b.y,b.b,frame.top,frame.bottom,img.naturalHeight)].filter(Boolean);
  img.style.maskImage=masks.join(', ');
  img.style.maskComposite=masks.length>1?'intersect':'';
}

 // The seat opens details in its top-right corner. Keep that target inside
 // the seat, with an invisible margin, even when the status badges shrink.
 const seatActionStyle=document.createElement('style');
 seatActionStyle.textContent=`
 html.ch-seat-viewport .seat-avatar-preview,
 html.ch-seat-viewport.seatCinema body.fcC #v-seat :is(.seatbar,.seathint),
 html.ch-seat-viewport.seatCinema #seasonal-decor .season-festoon.top,
 html.ch-seat-viewport.seatCinema #seasonal-decor .season-lights:not(.bottom){display:none!important}
 html body.fcC #v-seat #sg.ch-projector.ch-narrow-seat .seat .slv>span:first-child{
   max-width:100%!important; white-space:nowrap; left:0; font-variant-numeric:tabular-nums
 }
 html body.fcC #v-seat #sg.ch-projector.ch-narrow-seat .seat .slv>span:last-child{display:none!important}
 html body.fcC #v-seat #sg.ch-projector .seat .sinfo {
   /* In portrait grids use spare space above the student's face. */
   --portrait:min(24px,calc(var(--cw)*.73),calc(var(--ch)*.24));
   --target:min(42px,max(var(--portrait),calc(var(--cw)*.45)),calc(var(--ch)*.45));
   --disc:min(30px,max(15px,calc(var(--target)*.76)),var(--target),calc(var(--cw)*.5));
   display:grid!important;place-items:start end;box-sizing:border-box;
   top:min(var(--fit-stat-height),calc(var(--ch)*.2))!important;right:0!important;left:auto!important;
   width:var(--target)!important;height:var(--target)!important;z-index:8!important;
   background:transparent!important;border:0!important;border-radius:4px!important;
   font-size:0!important;line-height:0!important;opacity:1!important;transform:none!important;
   cursor:pointer;touch-action:manipulation;user-select:none
 }
 html body.fcC #v-seat #sg.ch-projector .seat .sinfo::before {
   content:'i';display:grid;place-items:center;box-sizing:border-box;
   width:var(--disc);height:var(--disc);border-radius:50%;
   border:1px solid #fff9dd;background:#254667;color:#fff;box-shadow:0 1px 2px #1c182777;
   font:900 calc(var(--disc)*.74)/1 Georgia,serif
 }
 html body.fcC #v-seat #sg .seat .sinfo:is(:active,:hover,:focus-visible)::before {
   background:#025c53;outline:2px solid #ffe27a
 }
 #chSeatUndo{display:none}
 html.ch-seat-viewport body.fcC {--seat-award-w:104px;--seat-undo-w:82px;--seat-tools-w:106px;
   --notice-x:calc(var(--seat-award-w) + var(--seat-undo-w) + 18px);
   --notice-w:calc(100vw - var(--notice-x) - var(--seat-tools-w))}
 html.ch-seat-viewport body.fcC #nwUndo{display:none!important}
 html.ch-seat-viewport body.fcC #chAwardTab{width:var(--seat-award-w);padding-inline:1px}
 html.ch-seat-viewport body.fcC.chTabOn.chSeatDockCollapsed #chSeatUndo{
   display:flex;align-items:center;justify-content:center;position:fixed;z-index:44;bottom:6px;
   left:calc(12px + var(--seat-award-w));width:var(--seat-undo-w);height:34px;
   box-sizing:border-box;padding:0;white-space:nowrap;touch-action:manipulation;
   color:#432d1e;background:#fff9e8;border:2px solid #513723;border-radius:11px;
   box-shadow:0 2px #432d1e;cursor:pointer;font:800 14px/1.1 system-ui
 }
 #chSeatUndo:active{transform:translateY(2px)}
 #chSeatUndo:focus-visible{outline:3px solid #147acb;outline-offset:1px}
 html.ch-seat-viewport body.fcC :is(#seatNoticeSummary,#nqCs.seat-summary){
   left:var(--notice-x)!important;max-width:var(--notice-w)!important;text-overflow:ellipsis;overflow:hidden;
   box-sizing:border-box;min-width:0!important;padding-inline:3px!important
 }
 html.ch-seat-viewport body.fcC:has(#seatNoticeSummary):has(#nqCs.seat-summary) :is(#seatNoticeSummary,#nqCs.seat-summary){
   max-width:calc((var(--notice-w) - 4px)/2)!important
 }
 html.ch-seat-viewport body.fcC:has(#nqCs.seat-summary) #seatNoticeSummary{
   left:calc(var(--notice-x) + (var(--notice-w) + 4px)/2)!important
 }
 @media(max-width:480px){
   html.ch-seat-viewport body.fcC{--seat-award-w:82px;--seat-undo-w:62px;--seat-tools-w:72px}
   html.ch-seat-viewport body.fcC #chAwardTab,html.ch-seat-viewport body.fcC.chTabOn #chSeatUndo{font-size:12px}
 }`;
 document.head.append(seatActionStyle);
 const actionEnglish=()=>document.documentElement.classList.contains('i18n-en')||window.CH?.lang==='en';
 const seatUndo=document.createElement('button');
 seatUndo.id='chSeatUndo';seatUndo.type='button';
 function allowSeatUndo(){
   const last=typeof undoStack!=='undefined'&&undoStack.at(-1);
   if(document.body.classList.contains('chLockRO')||window.CH?.canWrite?.()===false)return false;
   if(last&&typeof S!=='undefined'&&last.rid===S.id)return true;
   toast(actionEnglish()?'Nothing to undo for this class.':'本班目前沒有可撤銷的操作。');
   return false;
 }
 seatUndo.onclick=()=>{
   if(!document.querySelector('#v-seat.on')||!allowSeatUndo())return;
   const native=document.getElementById('undoBtn');
   if(native)native.click();
   else if(undo())render();
 };
 // The browser may dispatch click to the parent seat if a finger drifts
 // off the info button between down and up. Never turn that press into points.
 let detailPress=null;
 function nearInfo(e,cell){
   if(!cell?.__st)return null;
   const info=cell.querySelector('.sinfo');
   if(!info)return null;
   const r=info.getBoundingClientRect(),s=cell.getBoundingClientRect();
   if(!r.width||!r.height)return null;
   const safeLeft=r.bottom+5<s.top+s.height*.48?s.left:s.left+s.width*.54;
   return e.clientX>=Math.max(safeLeft,r.left-5)&&e.clientX<=s.right&&
     e.clientY>=r.top-5&&e.clientY<=Math.min(r.bottom+5,s.top+s.height*.7)?info:null;
 }
 document.addEventListener('pointerdown',e=>{
   detailPress=null;
   if(e.button!==0)return;
   const cell=e.target.closest?.('#v-seat.on #sg .seat');
   const info=nearInfo(e,cell);
   if(!info)return;
   detailPress={info,x:e.clientX,y:e.clientY};
   e.stopPropagation();
 },true);
 document.addEventListener('pointercancel',()=>{detailPress=null},true);
 document.addEventListener('click',e=>{
   const press=detailPress;detailPress=null;
   if(e.target.closest?.('#undoBtn')&&document.querySelector('#v-seat.on')&&!allowSeatUndo()){
     e.preventDefault();e.stopImmediatePropagation();return;
   }
   if(e.detail===0)return;
   const cell=e.target.closest?.('#v-seat.on #sg .seat');
   if(!cell)return;
   const info=press?.info||nearInfo(e,cell);
   if(!info||e.target===info)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(cell.contains(info)&&(!press||Math.hypot(e.clientX-press.x,e.clientY-press.y)<14))info.click();
 },true);
 function detailKey(e){
   if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)e.currentTarget.click();}
 }
 function syncSeatActions(grid){
   if(!seatUndo.isConnected)document.body.append(seatUndo);
   const english=actionEnglish(),label=english?'↶ Undo':'↶ 撤銷';
   if(seatUndo.textContent!==label)seatUndo.textContent=label;
   seatUndo.title=english?'Undo the last action in this class':'撤銷本班上一次操作';
   for(const info of grid.querySelectorAll('.sinfo')){
     const student=info.closest('.seat')?.__st;
     info.setAttribute('role','button');info.tabIndex=0;
     info.setAttribute('aria-label',(english?'Student details':'學生詳細資料')+(student?.name?' · '+student.name:''));
     info.onkeydown=detailKey;
   }
 }

 // The viewport budget is owned here; readability must never enlarge a fitted row.
 let seatActive=false, compact=true;
 function syncProjection(active,forced=false){
   if(!active) compact=true;
   const maximized=active && compact && !forced;
   const root=document.documentElement;
   root.classList.toggle('seatCinema',maximized);
   const b=document.getElementById('seatCinema');
   if(!b)return;
   const en=actionEnglish(),title=maximized?(en?'Show toolbar':'顯示工具列'):(en?'Hide toolbar':'收起工具列');
   const label=maximized?(en?'Tools':'工具列'):(en?'Hide':'收起');
   if(b.textContent!==label)b.textContent=label;
   b.title=title;b.setAttribute('aria-label',title);
   b.setAttribute('aria-expanded',String(active&&!maximized));
   b.setAttribute('aria-pressed',String(active&&!maximized));
 }
 function fit(){
  queued=false;const active=!!document.querySelector('#v-seat.on');document.documentElement.classList.toggle('ch-seat-viewport',active);const grid=document.getElementById('sg');
  if(!active){
    if(seatActive)syncProjection(false);
    seatActive=false;
    return;
  }
  if(!grid||!grid.offsetWidth||typeof S==='undefined')return;
  seatActive=true;
  const editing=(typeof seatEdit!=='undefined'&&seatEdit)||document.querySelector('#seEdit.on');
  const forced=!!editing||!grid.querySelector('.seat:not(.empty)');
  const toggle=document.getElementById('seatCinema');
  if(toggle)toggle.style.setProperty('display',forced?'none':'','important');
  if(forced)compact=true;
  syncProjection(true,forced);
  syncSeatActions(grid);
  if(scrollY||scrollX)window.scrollTo(0,0);
  const wrap=grid.parentElement,cs=getComputedStyle(wrap),vp=window.visualViewport;

  const fullCols=Math.max(1,S.grid?.c||1),fullRows=Math.max(1,S.grid?.r||1);
  let columns=fullCols, rows=fullRows;
  // Project the occupied rectangle, preserving gaps and every saved coordinate.
  const cells=Array.from(grid.children);
  const taken=cells.flatMap((el,i)=>el.classList.contains('empty')?[]:[i]);
  if(!editing&&taken.length&&cells.length===rows*columns){
    const xs=taken.map(i=>i%fullCols),ys=taken.map(i=>Math.floor(i/fullCols));
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    columns=x1-x0+1;rows=y1-y0+1;
    cells.forEach((el,i)=>{
      const x=i%fullCols,y=Math.floor(i/fullCols);
      el.classList.toggle('seatRim',x<x0||x>x1||y<y0||y>y1);
    });
  }else for(const el of cells)el.classList.remove('seatRim');
  grid.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))';

  let bottom=Math.min(innerHeight,vp?vp.offsetTop+vp.height:innerHeight)-6-(document.body.classList.contains('chTabOn')?42:0);
  const dock=document.getElementById('dock');if(dock&&!document.body.classList.contains('chDockPop')&&!document.body.classList.contains('nwsheet')&&getComputedStyle(dock).display!=='none'){const r=dock.getBoundingClientRect();if(r.height&&r.top>0)bottom=Math.min(bottom,r.top-6);}
  let below=(parseFloat(cs.paddingBottom)||0)+(parseFloat(cs.marginBottom)||0);
  for(let e=wrap.nextElementSibling;e;e=e.nextElementSibling){if(budgetObserver&&!budgetWatched.has(e)){budgetWatched.add(e);budgetObserver.observe(e);}const s=getComputedStyle(e);if(s.display==='none'||s.position==='absolute'||s.position==='fixed')continue;below+=e.getBoundingClientRect().height+(parseFloat(s.marginTop)||0)+(parseFloat(s.marginBottom)||0);}
  const availableWidth=wrap.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
  const availableHeight=bottom-grid.getBoundingClientRect().top-below;
  const gap=Math.max(0,Math.min(3,Math.floor(Math.min(availableWidth/columns,availableHeight/rows)*.03)));
  const width=Math.max(1,Math.floor((availableWidth-gap*(columns-1))/columns));
  const height=Math.max(1,Math.floor((availableHeight-gap*(rows-1))/rows));
  const fitKey=[width,height,columns,rows,gap,document.documentElement.className,...[...grid.querySelectorAll('.sav img')].map(i=>i.src+':'+i.naturalWidth+':'+i.complete),...[...grid.querySelectorAll('.snm')].map(n=>n.textContent)].join('|');
  const fitNodes=[...grid.querySelectorAll('.sav img,.snm')];
  if(grid.style.getPropertyValue('--cw')===width+'px'&&grid.style.getPropertyValue('--ch')===height+'px'&&grid.style.gap===gap+'px'&&fittedGrid===grid&&fittedKey===fitKey&&fitNodes.length===fittedNodes.length&&fitNodes.every((n,i)=>n===fittedNodes[i]))return;
  fittedGrid=grid;fittedKey=fitKey;fittedNodes=fitNodes;
  grid.classList.remove('ch-readable');grid.classList.add('ch-projector');
  grid.classList.toggle('ch-narrow-seat',width<66);
  const dense=rows>=5;
  grid.classList.toggle('ch-seat-corners',dense);
  const deskHeight=Math.min((height-4)*.29,Math.max(21,Math.min(34,(width-4)*.29)));
  grid.style.setProperty('--desk-h',deskHeight*.85+'px');
  grid.style.setProperty('--desk-trim',Math.min(4,deskHeight*.10)+'px');
  grid.style.setProperty('--cw',width+'px');grid.style.setProperty('--ch',height+'px');grid.style.gap=gap+'px';
  grid.style.gridTemplateColumns='repeat('+columns+','+width+'px)';grid.style.gridTemplateRows='repeat('+rows+','+height+'px)';
  const level=Math.max(9,Math.min(14,height*.11,width/6.5)*.85);
  grid.style.setProperty('--read-level',level+'px');grid.style.setProperty('--fit-stat-height',(level*1.2+1)+'px');
  grid.style.setProperty('--read-name',Math.max(1,Math.min(48,height*.28,width*.5))+'px');
  // Keep large names on the original desk; solve wrapping without repeated layouts.
  const nameHeight=Math.max(1,deskHeight*.85);
  grid.style.setProperty('--fit-name-height',nameHeight+'px');
  const names=[...grid.querySelectorAll('.snm')];
  const font=names.length?getComputedStyle(names[0]).fontFamily:'sans-serif';
  const nameWidth=Math.max(1,(width-4)*.84-6),nameSpace=Math.max(1,nameHeight-6);
  for(const name of names){
   const text=name.textContent,fontKey='950 100px '+font;
   name.closest('.seat').style.setProperty('--fit-name-height',nameHeight+'px');
   name.title=text;name.style.fontSize='';
   if(!dense&&name.querySelector('.ch-seat-number'))name.textContent=text;
   const size=dense?denseNameSize(name,text,fontKey,Math.max(1,(width-4)*.78-3),Math.max(1,deskHeight*.79-2)):nameSize(text,fontKey,nameWidth,nameSpace);
   name.style.setProperty('--fit-name',size+'px');
  }
  projectBodies(grid);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 if(window.CH_SEAT_CONTROLS)window.CH_SEAT_CONTROLS.artMetrics={opaqueBounds,nameSize,gearBounds};
 const originalInstall=window.CH_SEAT_CONTROLS?.install;
 if(originalInstall)window.CH_SEAT_CONTROLS.install=function(){const result=originalInstall.apply(this,arguments);wrap();return result;};
 let wrapped=false;function wrap(){if(wrapped||typeof seatZoom!=='function')return;wrapped=true;const original=seatZoom;seatZoom=function(){if(document.querySelector('#v-seat.on')){schedule();return;}return original.apply(this,arguments);};schedule();}

 function seatProjection(){
   if(document.getElementById('seatCinema'))return;
   const root=document.documentElement,b=document.createElement('button');
   b.id='seatCinema';b.type='button';document.body.append(b);
   function change(on){
     compact=on;
     fittedGrid=null;schedule();
   }
   b.onclick=()=>change(!root.classList.contains('seatCinema'));
   document.addEventListener('keydown',e=>{
     if(e.key==='Escape' && root.classList.contains('seatCinema') &&
        !document.querySelector('#modal:not(.hide),dialog[open]'))change(false);
   });
 }

 if(document.body)seatProjection();else document.addEventListener('DOMContentLoaded',seatProjection,{once:true});
 function observeSeats(){new MutationObserver(records=>{wrap();if(records.some(r=>r.target.nodeType===1&&((!r.target.closest('#sg .slv,#sg .sbar')&&r.target.closest('#v-seat,#dock,header,#fcBar'))||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('#v-seat,#dock,#fcBar')||n.querySelector('#sg')))))){schedule();}}).observe(document.body,{childList:true,subtree:true});wrap();schedule();}
 if(document.body)observeSeats();else document.addEventListener('DOMContentLoaded',observeSeats,{once:true});
 addEventListener('resize',schedule);if(window.visualViewport){visualViewport.addEventListener('resize',schedule);visualViewport.addEventListener('scroll',schedule);}document.fonts?.ready.then(()=>{nameFits.clear();textMetrics.clear();fittedGrid=null;schedule();});wrap();schedule();
})();

/* Art release 215b3d2 */
