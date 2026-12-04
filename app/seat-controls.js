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
    if (!document.body.classList.contains('chDockPop')) return;
    const b = e.target && e.target.closest && e.target.closest('#dock .rchip,#dock #pickCur');
    if (b) setTimeout(() => setOpen(false), 0);
  }, true);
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

 html body.fcC #sg.ch-projector .seat{min-width:0!important;min-height:0!important}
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
 /* Fit the desk front to its label on tall, narrow seats. */
 html body.fcC #v-seat #sg.ch-projector .seat:not(.empty)::after{height:calc(var(--desk-h) - var(--desk-trim));bottom:0}
 html body.fcC #v-seat #sg.ch-projector .seat .sav{bottom:calc(var(--desk-h) - var(--desk-trim) + 1px)!important}
 html body.fcC #v-seat #sg.ch-projector .seat .snm{height:calc(var(--desk-h)*.79 + 12px)!important;bottom:calc(var(--desk-h)*.14 - 6px)!important}
 html body.fcC #v-seat #sg.ch-projector .seat .snm::after{top:6px!important;bottom:6px!important}
 /* A full-size multi-layer aura can be wider than the face at projector scale. */
 html body.fcC #v-seat #sg.ch-projector .sav{filter:none!important}
 html body.fcC #v-seat #sg.ch-projector .sav :is(.chb,img[style*="drop-shadow"],img[style*="auraPulse"]){filter:drop-shadow(0 1px 1px #41342150)!important;animation:none!important}
 /* Keep the earned aura as a static glow: animating bitmap filters repaints
    every high-level student on every frame, even when only one score changes. */
 html body.fcC #sg .sav img[style*="auraPulse"]{animation:none!important}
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
 // Fit the visible illustration, not its transparent canvas; move equipment as one group.
 function fitCharacterGroups(grid){for(const img of grid.querySelectorAll('.sav .chx>img.chb')){
  const b=opaqueBounds(img);
  if(!b)continue;const group=img.parentElement,box=group.parentElement,w=box.clientWidth,h=box.clientHeight;if(!w||!h)continue;
  const anatomy=bodyOf(img),centerX=anatomy?anatomy.cx:(b.x+b.r)/2;
  let scale=Math.min((w-8)/(2*Math.max(centerX-b.x,b.r-centerX)),(h-3)/(b.b-b.y));
  const place=()=>{for(const [key,value] of Object.entries({position:'absolute',width:img.naturalWidth*scale+'px',height:img.naturalHeight*scale+'px',left:(w/2-centerX*scale)+'px',top:(h-b.b*scale)+'px',margin:'0'}))group.style.setProperty(key,value,'important');};
  place();
  // Include equipped artwork above/beside the body before accepting the scale.
  // The body remains the contact anchor; a hat must not move it off the chair.
  const gr=group.getBoundingClientRect();let top=b.y,left=b.x,right=b.r;
  for(const gear of group.querySelectorAll('.eqo>img,.eqo>svg')){
   if(gear.tagName==='IMG'&&!gear.complete)continue;
   const r=gearBounds(gear);top=Math.min(top,(r.top-gr.top)/scale);left=Math.min(left,(r.left-gr.left)/scale);right=Math.max(right,(r.right-gr.left)/scale);
  }
  const center=centerX,span=2*Math.max(center-left,right-center);scale=Math.min(scale,(w-8)/span,(h-3)/(b.b-top));
  // Bottom alignment places the solid artwork on the chair seat; no bitmap is cropped.
  place();
  group.dataset.chSeatFit=anatomy?'anatomical-sole':'visible-bottom';
  const seat=box.closest('.seat'),bodyHeight=anatomy?anatomy.feet-anatomy.top:b.b-b.y,sole=anatomy?anatomy.feet:b.b,chairH=Math.max(1,bodyHeight*scale*1.08);seat.style.setProperty('--ch-chair-height',chairH+'px');seat.style.setProperty('--ch-chair-top',(box.offsetTop+h-(b.b-sole)*scale-chairH*.66)+'px');
 }}
 function fillArt(grid){
  const items=[];
  // Read each box once before resizing any artwork, then position all chairs.
  for(const img of grid.querySelectorAll('.seat .sav>img')){
   // Built-in illustrations are positioned by the anatomical pass below.
   // Fitting them here first forces a second layout of the entire class.
   if(entryOf(img))continue;
   const b=opaqueBounds(img);if(!b)continue;const box=img.parentElement,w=box.clientWidth,h=box.clientHeight;if(!w||!h)continue;
   const anatomy=bodyOf(img),centerX=anatomy?anatomy.cx:(b.x+b.r)/2;
   const scale=Math.min(w/(2*Math.max(centerX-b.x,b.r-centerX)),h/(b.b-b.y));
   items.push({img,b,box,w,h,anatomy,centerX,scale,seat:box.closest('.seat')});
  }
  for(const {img,b,box,w,h,centerX,scale} of items){box.style.overflow='hidden';img.__chTrim=true;
   for(const [key,value] of Object.entries({position:'absolute',width:img.naturalWidth*scale+'px',height:img.naturalHeight*scale+'px','max-width':'none',margin:'0',left:(w/2-centerX*scale)+'px',top:(h-b.b*scale)+'px'}))img.style.setProperty(key,value,'important');
  }
  const tops=items.map(item=>item.box.offsetTop);
  items.forEach(({b,h,anatomy,scale,seat},i)=>{const bodyHeight=anatomy?anatomy.feet-anatomy.top:b.b-b.y,sole=anatomy?anatomy.feet:b.b,chairH=Math.max(1,bodyHeight*scale*1.08);seat.style.setProperty('--ch-chair-height',chairH+'px');seat.style.setProperty('--ch-chair-top',(tops[i]+h-(b.b-sole)*scale-chairH*.66)+'px');});
 }

 // Let large effects use empty row space, while reserving every neighbour's body.
 // Bounds include all opaque artwork and equipment; anatomy is never used to crop.
 function expandApprovedBodies(grid){
  const seats=[...grid.querySelectorAll('.seat:not(.empty)')],items=[];
  for(const seat of seats){const box=seat.querySelector('.sav'),img=box?.querySelector('.chx>img.chb')||box?.querySelector(':scope>img');if(!img)continue;
   const b=opaqueBounds(img);if(!b)continue;
   const anatomy=bodyOf(img);
   const a=anatomy||{cx:(b.x+b.r)/2,top:b.y,feet:b.b};
   const entry=entryOf(img),group=img.classList.contains('chb')?img.parentElement:img,br=box.getBoundingClientRect();
   const gr=group!==img?group.getBoundingClientRect():null,oldScale=gr?gr.width/img.naturalWidth:0;
   let left=b.x,right=b.r,top=b.y,bottom=b.b;const equipment=[];
   if(group!==img&&oldScale>0)for(const gear of group.querySelectorAll('.eqo>img,.eqo>svg')){if(gear.tagName==='IMG'&&!gear.complete)continue;const r=gearBounds(gear),piece={left:(r.left-gr.left)/oldScale,right:(r.right-gr.left)/oldScale,top:(r.top-gr.top)/oldScale,bottom:(r.bottom-gr.top)/oldScale};
    equipment.push(piece);left=Math.min(left,piece.left);right=Math.max(right,piece.right);top=Math.min(top,piece.top);bottom=Math.max(bottom,piece.bottom);}
   const cx=br.left+br.width/2;
   // A low halo may trail behind a front desk, but the actual soles and equipped items stay above it.
   const lowestEquipment=equipment.reduce((v,g)=>Math.max(v,g.bottom),a.feet);
   const anchor=Math.max(lowestEquipment,bottom-Math.min(Math.max(0,bottom-a.feet),.16*(bottom-top)));
   const horizontal=Math.min((cx-1)/(a.cx-left),(innerWidth-1-cx)/(right-a.cx));
   const scaleFor=h=>Math.min(h/(a.feet-a.top),h/(anchor-top),horizontal);
   let k=scaleFor(br.height),previous=k;
   if(k>0){
    // Top corners hold level, coins and details. Fit the opaque scanlines
    // between their actual rectangles instead of reserving a full-width row.
    const sr=seat.getBoundingClientRect(),badges=[...seat.querySelectorAll('.slv>span,.sinfo')].map(el=>({r:el.getBoundingClientRect(),stat:!el.classList.contains('sinfo')})).filter(({r})=>r.width&&r.height);
    function clears(scale,foot=br.bottom,allowFringe=true){
     const ox=cx-a.cx*scale,oy=foot-anchor*scale;
     for(const {r:badge,stat} of badges){
      const y0=(badge.top-oy-1)/scale,y1=(badge.bottom-oy+1)/scale,x0=(badge.left-ox-1)/scale,x1=(badge.right-ox+1)/scale;
      for(const piece of equipment)if(piece.top<y1&&piece.bottom>y0&&piece.left<x1&&piece.right>x0)return false;
      // Only the top fringe and silhouette outside the head can tuck under a stat.
      const fringe=allowFringe&&stat&&entry?3:0,innerTop=(badge.top+fringe-oy)/scale,innerBottom=(badge.bottom-fringe-oy)/scale;
      const innerLeft=(badge.left+fringe-ox)/scale,innerRight=(badge.right-fringe-ox)/scale;
      const faceHalf=(entry?.body.headWidth||0)*img.naturalWidth*.48,faceTop=a.top+(a.feet-a.top)*.13;
      if(fringe&&x0<a.cx+faceHalf&&x1>a.cx-faceHalf&&y1>faceTop&&y0<a.top+(a.feet-a.top)*.5)return false;
      const end=Math.min(b.bands.length-1,Math.floor(y1/b.step));
      for(let band=Math.max(0,Math.floor(y0/b.step));band<=end;band++){const row=b.bands[band];if(!row||row.left>=x1||row.right<=x0)continue;
       if(!fringe||(band*b.step<innerBottom&&(band+1)*b.step>innerTop&&row.left<innerRight&&row.right>innerLeft))return false;}
     }
     return true;
    }
    // Recover the last centered layout's safe starting scale on crowded rows.
    if(sr.width<104){
     const trim=parseFloat(grid.style.getPropertyValue('--desk-trim')),delta=trim+seat.clientHeight*.01-1,foot=br.bottom-delta;
     const oldScale=h=>Math.min(h*.98/(a.feet-a.top),(h-2)/(anchor-top),horizontal);
     previous=oldScale(br.height-delta);
     for(let next=oldScale(foot-sr.top-2);next>previous;next*=.975){if(clears(next,foot,false)){previous=next;break;}}
    }
    const ceiling=scaleFor(br.bottom-sr.top-1);
    for(let next=ceiling;next>k;next*=.985){if(clears(next)){k=next;break;}}
   }
   if(!(k>0))continue;items.push({seat,box,img,group,a,b,equipment,previous,left,right,top,bottom,anchor,cx,k,bottomY:br.bottom,br,head:entry?.body.headWidth*img.naturalWidth||(b.r-b.x)*.72});
  }
  const rect=t=>({left:t.cx+(t.left-t.a.cx)*t.k,right:t.cx+(t.right-t.a.cx)*t.k,top:t.bottomY-(t.anchor-t.top)*t.k,bottom:t.bottomY+(t.bottom-t.anchor)*t.k});
  const core=t=>({left:t.cx-t.head*t.k*.6,right:t.cx+t.head*t.k*.6,top:t.bottomY-(t.anchor-t.a.top)*t.k,bottom:t.bottomY-(t.anchor-t.a.feet)*t.k});
  const overlaps=(a,b)=>a.left<b.right+1&&a.right>b.left-1&&a.top<b.bottom+1&&a.bottom>b.top-1;
  // Use painted rows for a neighbour: wide wings and floor glows have empty corners.
  function painted(t,region){
   const x=t.cx-t.a.cx*t.k,y=t.bottomY-t.anchor*t.k,cut=(left,right,top,bottom)=>left<region.right+1&&right>region.left-1&&top<region.bottom+1&&bottom>region.top-1;
   for(const e of t.equipment)if(cut(x+e.left*t.k,x+e.right*t.k,y+e.top*t.k,y+e.bottom*t.k))return true;
   const start=Math.max(0,Math.floor(((region.top-1-y)/t.k)/t.b.step)),end=Math.min(t.b.bands.length-1,Math.floor(((region.bottom+1-y)/t.k)/t.b.step));
   for(let i=start;i<=end;i++){const r=t.b.bands[i];if(r&&x+r.left*t.k<region.right+1&&x+r.right*t.k>region.left-1)return true;}
   return false;
  }
  const fixed=seats.filter(s=>!items.some(t=>t.seat===s)).map(s=>s.querySelector('.sav')?.getBoundingClientRect()).filter(Boolean);
  const neighbours=items.map(t=>items.filter(o=>o!==t&&overlaps(rect(t),core(o))));
  const blocked=(t,i)=>{const r=rect(t);return neighbours[i].some(o=>{const c=core(o);return overlaps(r,c)&&painted(t,c);})||fixed.some(c=>overlaps(r,c)&&painted(t,c));};
  if(items.some((t,i)=>blocked(t,i))){
   // Preserve the safe allocation of the previous centered layout, then share
   // only the remaining room. A wide wing must not shrink a neighbour's face.
   for(const t of items){t.limit=t.k;t.k=Math.min(t.k,t.previous);}
   for(const [i,t] of items.entries()){
    while(t.k>t.limit*.18){const r=rect(t);if(!neighbours[i].some(o=>overlaps(r,core(o)))&&!fixed.some(c=>overlaps(r,c)))break;t.k*=.97;}
   }
   const floors=items.map(t=>t.k),active=new Set(items.map((_,i)=>i).filter(i=>items[i].limit>floors[i]));
   for(let step=1;active.size&&step<=12;step++){
    const prior=items.map(t=>t.k);
    for(const i of active)items[i].k=floors[i]+(items[i].limit-floors[i])*step/12;
    for(let i=0;i<items.length;i++)if(blocked(items[i],i)){
     if(active.has(i)){items[i].k=prior[i];active.delete(i);}
     if(blocked(items[i],i))for(const o of neighbours[i]){const j=items.indexOf(o);if(active.has(j)&&painted(items[i],core(o))){o.k=prior[j];active.delete(j);}}
    }
   }
  }
  const boxTops=items.map(t=>t.box.offsetTop);
  const seatHeights=items.map(t=>t.seat.clientHeight);
  for(let index=0;index<items.length;index++){const t=items[index],{group,img,box,seat,a,k,br}=t;box.style.setProperty('overflow','visible','important');seat.style.setProperty('overflow','visible','important');
   const x=t.cx-a.cx*k-br.left,y=t.bottomY-t.anchor*k-br.top;
   for(const [key,value]of Object.entries({position:'absolute',width:img.naturalWidth*k+'px',height:img.naturalHeight*k+'px',left:x+'px',top:y+'px','max-width':'none',margin:'0'}))group.style.setProperty(key,value,'important');
   const bodyHeight=(a.feet-a.top)*k,footY=boxTops[index]+y+a.feet*k;
   const chairH=Math.min(bodyHeight*1.08,Math.max(1,(seatHeights[index]-footY-1)/.34));
   seat.style.setProperty('--ch-chair-height',chairH+'px');seat.style.setProperty('--ch-chair-top',(footY-chairH*.66)+'px');
   group.dataset.chSeatFit='anatomical-whitespace';group.dataset.chBodyHeight=bodyHeight.toFixed(2);group.dataset.chArtBounds=JSON.stringify(rect(t));group.dataset.chBodyBounds=JSON.stringify(core(t));
  }
 }

 // The viewport budget is owned here; readability must never enlarge a fitted row.
 function fit(){
  queued=false;const active=!!document.querySelector('#v-seat.on');document.documentElement.classList.toggle('ch-seat-viewport',active);const grid=document.getElementById('sg');if(!active||!grid||!grid.offsetWidth||typeof S==='undefined')return;if(scrollY||scrollX)window.scrollTo(0,0);
  const wrap=grid.parentElement,cs=getComputedStyle(wrap),vp=window.visualViewport;
  const columns=Math.max(1,S.grid?.c||1),rows=Math.max(1,S.grid?.r||1);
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
  const dense=rows>=5;
  grid.classList.toggle('ch-seat-corners',dense);
  const deskHeight=Math.min((height-4)*.33,Math.max(20,(width-4)*.30));
  grid.style.setProperty('--desk-h',deskHeight+'px');
  grid.style.setProperty('--desk-trim',Math.min(4,deskHeight*.10)+'px');
  grid.style.setProperty('--cw',width+'px');grid.style.setProperty('--ch',height+'px');grid.style.gap=gap+'px';
  grid.style.gridTemplateColumns='repeat('+columns+','+width+'px)';grid.style.gridTemplateRows='repeat('+rows+','+height+'px)';
  const level=Math.max(1,Math.min(14,height*.11,width/6.5));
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
  for(const info of grid.querySelectorAll('.sinfo')){info.setAttribute('role','button');info.tabIndex=0;info.setAttribute('aria-label',document.documentElement.classList.contains('i18n-en')?'Student details':'學生詳細資料');info.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();info.click();}};}
  fillArt(grid);fitCharacterGroups(grid);expandApprovedBodies(grid);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 if(window.CH_SEAT_CONTROLS)window.CH_SEAT_CONTROLS.artMetrics={opaqueBounds,nameSize,gearBounds};
 const originalInstall=window.CH_SEAT_CONTROLS?.install;
 if(originalInstall)window.CH_SEAT_CONTROLS.install=function(){const result=originalInstall.apply(this,arguments);wrap();return result;};
 let wrapped=false;function wrap(){if(wrapped||typeof seatZoom!=='function')return;wrapped=true;const original=seatZoom;seatZoom=function(){if(document.querySelector('#v-seat.on')){schedule();return;}return original.apply(this,arguments);};schedule();}
 function observeSeats(){new MutationObserver(records=>{wrap();if(records.some(r=>r.target.nodeType===1&&((!r.target.closest('#sg .slv,#sg .sbar')&&r.target.closest('#v-seat,#dock,header,#fcBar'))||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('#v-seat,#dock,#fcBar')||n.querySelector('#sg')))))){schedule();}}).observe(document.body,{childList:true,subtree:true});wrap();schedule();}
 if(document.body)observeSeats();else document.addEventListener('DOMContentLoaded',observeSeats,{once:true});
 addEventListener('resize',schedule);if(window.visualViewport){visualViewport.addEventListener('resize',schedule);visualViewport.addEventListener('scroll',schedule);}document.fonts?.ready.then(()=>{nameFits.clear();textMetrics.clear();fittedGrid=null;schedule();});wrap();schedule();
})();
