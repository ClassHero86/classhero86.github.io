/*! © 2026 86 Studio. Teacher hall, weekly recap and class expedition. */
(() => {
  'use strict';
  if (window.CHTeacherWeek) return;
  const $ = id => document.getElementById(id);
  const en = () => document.documentElement.classList.contains('i18n-en') || window.CH?.lang === 'en';
  const t = (zh, english) => en() ? english : zh;
  const count = v => Number.isSafeInteger(v) && v > 0 ? v : 0;
  const real = r => !!r?.id && !r.demo && !r.isDemo && Array.isArray(r.students);
  function current() {
    if (window.CH_GUEST?.enabled || !window.CH?.profile?.user_id || typeof DB === 'undefined' ||
        (typeof seatDemo !== 'undefined' && seatDemo) || (typeof tugDemo !== 'undefined' && tugDemo) ||
        typeof S === 'undefined' || !real(S) || !DB?.rooms?.includes(S)) return null;
    return S;
  }
  function writable(room) {
    return room && room === current() && room.students.length && !document.body.classList.contains('chLockRO') &&
      !window.CH_EXPIRED?.() && window.CH.canWrite?.() !== false;
  }
  const event = name => { try { window.CHJourney?.event?.(name); } catch { /* Optional diagnostics. */ } };

  // Calendar days, including 23/25-hour days. Week keys match the game's ISO weeks.
  const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const pad = n => String(n).padStart(2, '0');
  const day = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function period(days) {
    const now = new Date(), monday = shift(now, -(now.getDay() + 6) % 7);
    const first = days ? shift(now, 1 - days) : monday;
    const thu = shift(monday, 3), year = thu.getFullYear();
    const week = Math.ceil(((Date.UTC(year, thu.getMonth(), thu.getDate()) - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
    return { start: +first, end: +shift(days ? now : monday, days ? 1 : 7),
      week: year + '-W' + pad(week), monday: day(monday), today: day(now), from: day(first) };
  }

  // No save()/DB/S writes. Keep daily totals on this device. Native attendance, help
  // and participation stay in the game. Scope keys also distinguish shared classes.
  function token(value) {
    let a = 0x811c9dc5, b = 5381;
    for (let i = 0; i < value.length; i++) {
      a = Math.imul(a ^ value.charCodeAt(i), 16777619);
      b = Math.imul(b, 33) ^ value.charCodeAt(i);
    }
    return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
  }
  const account = () => 'ch:week:1:' + token(String(window.CH.profile.user_id)) + ($('chLockIc') ? ':s:' : ':p:');
  const key = room => account() + token(String(room.id));
  const memory = new Map(), pending = new Map(), linked = new WeakMap();
  function read(k) {
    if (pending.has(k)) return pending.get(k);
    if (memory.has(k)) return memory.get(k);
    try { return JSON.parse(localStorage.getItem(k)) || {}; }
    catch { return memory.get(k) || {}; }
  }
  let flushing = false, volatile = false;
  function write(k, v) {
    pending.set(k, v);
    if (!flushing) { flushing = true; queueMicrotask(flush); }
  }
  function flush() {
    flushing = false;
    for (const [k,v] of pending) {
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch { volatile = true; memory.set(k,v); }
    }
    pending.clear();
  }
  function logFor(room) {
    const raw = read(key(room)), log = raw && typeof raw === 'object' ? raw : {};
    for (const k of ['days','wins','fix']) if (!log[k] || typeof log[k] !== 'object') log[k] = {};
    return log;
  }
  function storeLog(room, log) {
    const oldest = day(shift(new Date(), -29));
    for (const d in log.days) if (d < oldest) delete log.days[d];
    if (log.fixWeek && log.fixWeek !== period().week) { delete log.fixWeek; log.fix = {}; }
    for (const d in log.wins) if (d < oldest) {
      if (log.wins[d].cleared) log.regions = count(log.regions) + 1;
      delete log.wins[d];
    }
    write(key(room), log);
  }
  function start(room, log, dest) {
    const today = day(new Date()), first = log.opened !== today;
    log.opened = today;
    if (dest === 'seat' || dest === 'class') log.view = dest;
    write(account() + 'last', key(room));
    if (first) event('lesson_started');
  }
  // Only legacy multi-award undo leaves phantom week credits. Track the residual
  // against a week-scoped opaque key, never the child's name or raw identifier.
  const fixKey = (room, week, st) => token(key(room) + week + ':' + st.id);
  function studentWeek(room, log, p, st) {
    const wk = st.wk?.k === p.week ? st.wk : null;
    const fix = log.fixWeek === p.week && log.fix[fixKey(room,p.week,st)];
    const points = Math.max(0, count(wk?.e) - count(fix?.points));
    const joined = Math.max(0, count(wk?.d) - count(fix?.days));
    const recent = st.day >= p.monday && st.day <= p.today && count(st.dn) > count(fix?.[st.day]);
    return { points, joined: !!joined || recent, recent, helped: count(wk?.help) };
  }
  function report(room, days, log = logFor(room)) {
    const p = period(days), active = new Set(), present = new Set(), involved = [], helpers = [], missing = [];
    let awards = 0, awardDays = 0, points = 0, attendance = 0, marked = 0, cooperation = 0, nativePoints = 0;
    const inRange = d => d >= p.from && d <= p.today;
    for (const [d,x] of Object.entries(log.days)) if (x && inRange(d)) {
      if (x.awards || x.joins || x.help) active.add(d);
      if (count(x.awards)) awardDays++;
      awards += count(x.awards); points += count(x.points);
      if (days) cooperation += count(x.help);
    }
    for (const st of room.students) {
      const state = studentWeek(room,log,p,st);
      if (state.recent && inRange(st.day)) active.add(st.day);
      if (!days) {
        nativePoints += state.points;
        cooperation += state.helped;
        if (state.helped) helpers.push(st);
        if (state.joined) involved.push(st);
        else missing.push(st);
      }
      for (const [d,status] of Object.entries(st.att || {})) {
        if (!inRange(d) || !['p','l','a'].includes(status)) continue;
        active.add(d); marked++;
        if (status !== 'a') { attendance++; present.add(st); }
      }
    }
    const stats = { start:p.start, end:p.end, students:room.students.length,
      days:active.size || null, awardDays, awards:awards || null, points:(days ? points : nativePoints || points) || null,
      attendance:marked ? attendance : null, marked:marked || null,
      cooperation:cooperation || null, participants:involved.length || null };
    return { stats, p, active, helpers, involved, missing:missing.filter(st => present.has(st) || !marked) };
  }
  // summary() is the current local Monday–Sunday week. summary(n) covers the last
  // n calendar days including today (1–30). No names and no inferred zeroes.
  function summary(days) {
    const room = current();
    if (!room || (days !== undefined && (!Number.isInteger(days) || days < 1 || days > 30))) return null;
    return report(room,days).stats;
  }

  // One crest per week. Two teaching days and enough real awards/peer assists
  // clear the encounter. Undo can take a crest back, but cannot re-fire analytics.
  function expedition(room, log, r) {
    const { stats:s, p } = r;
    const need = Math.max(4, s.students), hits = count(s.awards) + count(s.cooperation);
    const left = Math.max(0, need - hits), done = !left && s.days >= 2;
    let region = count(log.regions);
    for (const d in log.wins) if (d < p.monday && log.wins[d].cleared) region++;
    return { need, hits, left, done, region };
  }
  function changed(room, log) {
    const r = report(room,undefined,log), goal = expedition(room,log,r), monday = r.p.monday;
    const win = log.wins[monday];
    if (goal.done && !win) event('weekly_goal_done');
    if (goal.done || win) log.wins[monday] = { cleared:goal.done };
    storeLog(room,log);
    schedule();
  }
  let queued = false;
  const dirty = new Map();
  function update(room, log) {
    write(key(room),log);
    dirty.set(key(room),room);
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      for (const [k,rm] of dirty) if (current() && key(rm) === k && DB.rooms.includes(rm)) changed(rm,logFor(rm));
      dirty.clear();
    });
  }
  function record(room, amounts, ref) {
    const log = logFor(room), d = day(new Date());
    const row = log.days[d] ||= {};
    for (const k of ['awards','points','joins','help']) if (amounts[k]) row[k] = count(row[k]) + amounts[k];
    if (ref) linked.set(ref,{ k:key(room), d, ...amounts });
    start(room,log,typeof view !== 'undefined' ? view : '');
    update(room,log);
  }
  function reverse(block) {
    const room = DB.rooms.find(r => r.id === block.rid);
    if (!room || !current()) return;
    const log = logFor(room), p = period();
    let modified = false;
    for (const ref of [block, ...(block.list || [])]) {
      const a = linked.get(ref);
      if (!a || a.k !== key(room) || !log.days[a.d]) continue;
      linked.delete(ref);
      const row = log.days[a.d];
      for (const k of ['awards','points','joins','help']) if (a[k]) row[k] = Math.max(0, count(row[k]) - a[k]);
      if (a.batch && !ref.snap && a.d >= p.monday && a.student.wk?.k === p.week) {
        const st = a.student;
        if (log.fixWeek !== p.week) { log.fixWeek = p.week; log.fix = {}; }
        const fix = log.fix[fixKey(room,p.week,st)] ||= {};
        fix.points = count(fix.points) + a.points;
        fix.days = count(fix.days) + a.newDay;
        fix[a.d] = count(fix[a.d]) + 1;
      }
      modified = true;
    }
    if (modified) update(room,log);
  }

  // Keep the source functions' return values, errors, and undo objects intact.
  // Item identity survives the teacher tools merging several single awards.
  let depth = 0;
  const top = () => typeof undoStack !== 'undefined' ? undoStack.at(-1) : null;
  function wrapAwards(name, batch) {
    const original = window[name];
    if (typeof original !== 'function') return;
    window[name] = function (target,base) {
      const room = current();
      if (depth || !(base > 0) || !writable(room)) return original.apply(this,arguments);
      const d = day(new Date()), prev = top(), before = new Map();
      for (const st of (batch ? target : [target])) if (st && room.students.includes(st)) {
        before.set(st.id,{ student:st, newDay:+(st.day !== d), today:st.day === d ? count(st.dn) : 0 });
      }
      depth++;
      let result;
      try { result = original.apply(this,arguments); } finally { depth--; }
      const block = top();
      if (block && block !== prev && block.rid === room.id) {
        for (const item of block.list || []) {
          const entry = before.get(item.id);
          if (!entry) continue;
          if (count(item.e)) record(room,{ ...entry, batch, awards:1, points:item.e },item);
          else if (entry.student.day === d && count(entry.student.dn) > entry.today)
            record(room,{ ...entry, batch, joins:1, points:0 },item);
        }
      }
      return result;
    };
  }
  function hooks() {
    wrapAwards('award',false); wrapAwards('awardMany',true);
    if (typeof undo === 'function') {
      const original = undo;
      undo = function () {
        const prev = top(), result = original.apply(this,arguments);
        if (result && prev && prev !== top()) reverse(prev);
        return result;
      };
    }
    if (typeof markJoin === 'function') {
      const original = markJoin;
      markJoin = function (st) {
        const result = original.apply(this,arguments), room = current();
        if (!depth && writable(room) && room.students.includes(st)) {
          const b = top();
          record(room,{ joins:1 },b?.bsnap && b.rid === room.id ? b : null);
        }
        return result;
      };
    }
    if (typeof wkBump === 'function') {
      const original = wkBump;
      wkBump = function (st,e,kind) {
        const result = original.apply(this,arguments);
        if (kind === 'help' && writable(current()) && S.students.includes(st))
          record(S,{ help:1 },typeof b90HelpRec === 'undefined' ? null : b90HelpRec);
        return result;
      };
    }
    document.addEventListener('click', e => {
      if (!e.target.closest?.('#rl,#rlAll,#rlClr')) return;
      const room = current();
      if (!writable(room)) return;
      const d = day(new Date()), marks = () => room.students.map(s => s.att?.[d] || '-').join('');
      const prev = marks();
      setTimeout(() => {
        if (!writable(room) || prev === marks()) return;
        const log = logFor(room);
        if (/[pla]/.test(marks())) start(room,log);
        changed(room,log);
      },0);
    },true);
  }

  const islands = [
    ['螢火森林','Firefly Forest'], ['珊瑚海灣','Coral Bay'], ['風車高原','Windmill Ridge'],
    ['星砂沙漠','Stardust Dunes'], ['水晶洞穴','Crystal Caves'], ['雲上城堡','Cloud Castle']
  ];
  // Follow the teacher's existing decoration preference (including Off).
  const festivals = {
    lunar:['燈籠小鎮','Lantern Town','請同學互送一句新年祝福，再分享一個學習目標。','Trade New Year wishes and share one learning goal.'],
    easter:['彩蛋花園','Egg Garden','兩人一組，把一道複習題藏在彩蛋紙條中，交換解題。','Hide a review question in a paper egg and swap with a partner.'],
    summer:['夏日小島','Summer Island','請大家畫一張夏日明信片，寫下一件新學會的事。','Draw a summer postcard and add one thing you learned.'],
    halloween:['南瓜古堡','Pumpkin Keep','請各組設計一道謎語，讓另一組找出答案。','Write a riddle for another team to solve.'],
    christmas:['聖誕雪村','Snow Village','邀請同學為幫過自己的人寫一張感謝卡。','Write a thank-you card to a classmate who helped you.']
  };
  function theme() {
    const state = window.CH_SEASONAL?.getState?.();
    if (state?.preference === 'off') return '';
    return state?.theme || document.documentElement.dataset.seasonalTheme || '';
  }
  function node(tag, cls, label) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (label != null) el.textContent = label;
    return el;
  }
  function button(cls, label, action) {
    const el = node('button',cls,label);
    el.type = 'button'; el.onclick = action;
    return el;
  }
  function dateLabel(d) {
    return d.toLocaleDateString(en() ? 'en-US' : 'zh-Hant',{month:'short',day:'numeric'});
  }
  function resume(room) {
    const source = current();
    if (!source || !room.students.length || !DB.rooms.includes(room) || !writable(source)) return;
    if (room !== source) {
      const sel = $('roomSel');
      if (!sel) return;
      sel.value = String(DB.rooms.indexOf(room));
      sel.dispatchEvent(new Event('change',{bubbles:true}));
      if (!writable(room)) return;
    }
    const log = logFor(room), dest = log.view === 'seat' || (!log.view && document.body.classList.contains('ch-lesson-simple')) ? 'seat' : 'class';
    // Go through the host's feature gate. A denied navigation isn't a lesson.
    window.hallGo(dest);
    if (!writable(room) || !$('v-' + dest)?.classList.contains('on')) return;
    start(room,log,dest);
    storeLog(room,log);
  }
  function trail(room, hall, log, r) {
    const { need,hits,left,done,region } = expedition(room,log,r);
    const stage = done ? 3 : !hits ? 0 : hits * 2 < need ? 1 : 2;
    const festival = festivals[theme()];
    const place = t(...islands[region % islands.length]);
    const next = t(...islands[(region + 1) % islands.length]);
    const wrap = node('div','tw-trail'), visual = node('div','tw-emblem'), copy = node('div','tw-copy');
    const art = hall.querySelector('[data-hk="' + (done ? 'worldmap' : 'boss') + '"] .hart img');
    visual.setAttribute('aria-hidden','true');
    if (art) { const image = node('img'); image.alt = ''; image.src = art.src; visual.append(image); }
    else visual.textContent = done ? '🏆' : '🐲';
    const title = node('strong','tw-place',place);
    const phase = [t('啟程','Set out'),t('集結','Team up'),t('挑戰魔王','Boss battle'),t('過關','Cleared')][stage];
    if (festival) title.append(node('span','tw-festival',t(festival[0],festival[1])));
    title.append(node('span','tw-stage',phase));
    const progress = node('progress','tw-meter');
    progress.setAttribute('aria-label',t('本週冒險進度','Weekly quest progress'));
    progress.max = need; progress.value = Math.min(need,hits);
    const clue = done ? t('已解鎖' + next + '，下週出發！',next + ' unlocked for next week!')
      : !left ? t('再上課一天，即可解鎖' + next,'One more class day unlocks ' + next)
      : !hits ? t('本週加分或互助 ' + need + ' 次，挑戰魔王','This week, earn ' + need + ' awards or assists to face the boss.')
      : stage === 2 ? t('魔王剩餘 ' + left + ' 點體力，每次加分或互助減 1 點','Boss HP ' + left + ' · Each award or assist takes 1 HP.')
      : t('本週加分或互助 ' + hits + '/' + need + ' 次，還差 ' + left + ' 次',
          'Awards or assists this week · ' + hits + '/' + need + ' (' + left + ' left)');
    copy.append(title,progress,node('span','tw-clue',clue));
    wrap.append(visual,copy);
    return wrap;
  }
  function review(room, box, log, r) {
    const s = r.stats;
    const periodText = dateLabel(new Date(s.start)) + ' – ' + dateLabel(new Date(s.end - 1));
    const details = node('div','tw-review');
    details.id = 'chWeekReview';
    const heading = node('h3','',t('本週班級回顧','Weekly class review'));
    heading.append(node('small','',periodText));
    const metrics = node('dl','tw-metrics');
    function metric(zh,english,v) {
      const pair = node('div'), label = node('dt','',t(zh,english)), value = node('dd','',v ?? '—');
      pair.append(label,value); metrics.append(pair);
    }
    metric('課堂活動日','Active days',s.days);
    metric('加分人次','Awards',s.awards);
    metric('本週得分','Points earned',s.points);
    metric('參與人數','Participating',s.participants && s.participants + '/' + s.students);
    metric('到課／已點名','Present / marked',s.marked && s.attendance + '/' + s.marked);
    metric('贈幣互助','Peer gifts',s.cooperation);
    details.append(heading,metrics);
    const { region, need, done } = expedition(room,log,r);
    const next = t(...islands[(region + 1) % islands.length]);
    const festival = festivals[theme()];
    if (!done) details.append(node('p','tw-rule',t(
      '本週有 2 天課堂活動，並累積 ' + need + ' 次加分或贈幣互助，就能打敗魔王，解鎖' + next + '。',
      'Log 2 class days and reach ' + need + ' awards or peer gifts this week to defeat the boss and unlock ' + next + '.')));
    if (festival) details.append(node('p','tw-idea',t(festival[2],festival[3])));
    const missing = r.missing.length, some = r.involved.length || r.helpers.length;
    const suggestion = !s.days && !some ? t('為同學加分或完成點名，這裡就會顯示本週記錄。','Give an award or mark attendance to start this week’s review.')
      : missing ? t('有 ' + missing + ' 位同學未有參與記錄。下次可以先讓他們兩人一組分享。',
          missing + (missing === 1 ? ' student has' : ' students have') + ' no participation record. Try a paired discussion next.')
      : s.participants === s.students ? t('全班都參與過！下次請大家分享一件同學幫上忙的事。','Everyone took part! Invite students to share how a classmate helped.')
      : t('下次可邀請剛到課的同學先分享一個想法。','Invite students who just arrived to share an idea.');
    details.append(node('p','tw-hint',suggestion));
    if ((missing && s.days) || some) {
      const names = node('div','tw-private');
      names.id = 'chWeekNames'; names.hidden = true;
      const show = t('查看名單（請先關閉投影）','Show names (stop projecting first)');
      const hide = t('隱藏名單','Hide names');
      const toggle = button('tw-privacy',show,() => {
        if (names.hidden && current() === room && document.hasFocus()) {
          const line = (label,list) => {
            if (!list.length) return;
            const p = node('p');
            p.append(node('b','',label),document.createTextNode(list.map(st => st.name).join(t('、',', '))));
            names.append(p);
          };
          line(t('值得鼓勵','Recognize'),r.helpers.length ? r.helpers : r.involved);
          line(t('可邀請參與','Invite next'),r.missing);
          names.hidden = false;
        } else { names.hidden = true; names.replaceChildren(); }
        toggle.textContent = names.hidden ? show : hide;
        toggle.setAttribute('aria-expanded',String(!names.hidden));
      });
      toggle.setAttribute('aria-controls',names.id);
      toggle.setAttribute('aria-expanded','false');
      details.append(toggle,names);
    }
    if (writable(room) && !window.CH.fpShared && !$('chLockIc') && window.fpFeedback?.openFromReview) {
      const family = node('div','tw-family');
      const free = window.CH.entitlement?.()?.kind === 'free';
      family.append(node('div','',free
        ? t('免費整理一位學生的家長摘要，也可預覽 Pro 全班範例。','Prepare one student’s update for free or preview the Pro class report.')
        : t('一次整理全班的家長摘要，逐份檢查後再分享。','Prepare updates for the whole class and review each one before sharing.')));
      family.append(button('tw-parents',t('開啟家長摘要','Open family updates'),() => {
        if (current() === room && writable(room) && details.isConnected && !window.CH.fpShared && !$('chLockIc')) {
          hideNames();
          window.fpFeedback?.openFromReview?.(room);
        }
      }), node('small','',t('會顯示學生姓名，請先關閉投影。','Student names will appear. Stop projecting first.')));
      details.append(family);
    }
    const note = t('「—」表示未有記錄。到課包括遲到，只計已點名人次。加分人次及冒險按此裝置記錄，每週一重新開始。',
      'A dash means no record. Attendance includes late arrivals and counts marked entries only. Awards and quest progress use this device and restart on Monday.');
    details.append(node('small','tw-note',note));
    if (volatile) details.append(node('small','tw-note',t('此瀏覽器無法儲存，關閉分頁後本機記錄會消失。','Storage is unavailable. Device-only progress lasts until this tab closes.')));
    box.append(details);
  }
  function hideNames() {
    const names = $('chWeekNames');
    if (names && !names.hidden) $('chTeacherWeek')?.querySelector('.tw-privacy')?.click();
  }
  let reviewing = null;
  function mount() {
    const hall = $('v-hall'), room = current();
    if (!room || !hall?.classList.contains('on')) {
      reviewing = null;
      $('chTeacherWeek')?.remove(); $('chTrialJourney')?.remove();
      return;
    }
    const before = hall.querySelector('.hgrp'), first = !$('chTrialJourney');
    if (first) {
      const trial = node('div'); trial.id = 'chTrialJourney';
      hall.insertBefore(trial,before);
    }
    const slot = $('chTrialJourney');
    if (!room.students.length || window.CH_EXPIRED?.()) {
      reviewing = null;
      $('chTeacherWeek')?.remove();
    } else {
      if (reviewing !== key(room)) reviewing = null;
      const box = node('section','tw-box'), bar = node('div','tw-bar');
      box.id = 'chTeacherWeek'; box.dataset.theme = theme();
      box.setAttribute('aria-label',t('今日課堂與本週冒險','Today’s lesson and weekly quest'));
      const log = logFor(room), r = report(room,undefined,log);
      const actions = node('div','tw-actions');
      if (writable(room)) {
        const label = log.opened === r.p.today ? t('繼續今日課堂','Resume lesson') : t('開始今日課堂','Start lesson');
        const go = button('tw-start',label,() => resume(room));
        actions.append(go);
        const last = read(account() + 'last');
        const prev = DB.rooms.find(x => x !== room && real(x) && x.students.length && key(x) === last);
        if (prev) actions.append(button('tw-last',t('回到上次班級 ','Resume ') + prev.name,() => resume(prev)));
      }
      const open = button('tw-open',t('本週回顧','Weekly review'),() => {
        const panel = $('chWeekReview');
        if (panel) { reviewing = null; panel.remove(); }
        else {
          if (current() !== room) return;
          reviewing = key(room);
          review(room,box,log,r);
          event('week_review_opened');
        }
        open.setAttribute('aria-expanded',String(!panel));
      });
      open.setAttribute('aria-expanded',String(!!reviewing));
      open.setAttribute('aria-controls','chWeekReview');
      if (actions.childElementCount) bar.append(actions);
      bar.append(trail(room,hall,log,r),open); box.append(bar);
      if (reviewing) review(room,box,log,r);
      if ($('chTeacherWeek')) $('chTeacherWeek').replaceWith(box);
      else hall.insertBefore(box,slot);
    }
    document.dispatchEvent(new Event('ch:week-mounted'));
  }
  let scheduled = false, installed = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => { scheduled = false; mount(); });
  }
  function install() {
    if (installed) return true;
    if (!$('v-hall') || !current() || typeof window.hallGo !== 'function' || typeof window.award !== 'function') return false;
    installed = true;
    hooks();
    const observer = new MutationObserver(changes => {
      if (changes.some(c => c.type === 'attributes' || [...c.addedNodes].some(n => n.matches?.('.hhead,.hgrp')))) schedule();
    });
    observer.observe($('v-hall'),{ childList:true, attributes:true, attributeFilter:['class'] });
    observer.observe(document.documentElement,{ attributes:true, attributeFilter:['class','data-seasonal-theme'] });
    let lastDay = day(new Date());
    function rollover() {
      const today = day(new Date());
      if (today !== lastDay) { lastDay = today; schedule(); }
    }
    setInterval(rollover,60000);
    window.addEventListener('focus',rollover);
    window.addEventListener('blur',hideNames);
    document.addEventListener('visibilitychange',() => document.hidden ? hideNames() : rollover());
    document.addEventListener('keydown',e => { if (e.key === 'Escape') hideNames(); });
    window.addEventListener('storage',e => { if (current() && e.key?.startsWith(account())) schedule(); });
    mount();
    return true;
  }
  function lessonKey() {
    const room = current();
    return writable(room) && !window.CH.fpShared && !$('chLockIc') ? key(room) : null;
  }
  window.CHTeacherWeek = Object.freeze({ install,summary,lessonKey });
  if (!install() && !window.CH_GUEST?.enabled) {
    const retry = setInterval(() => { if (install()) clearInterval(retry); },300);
    setTimeout(() => clearInterval(retry),45000);
  }
})();
