/* Presentation only: scoring, persistence and Undo remain owned by the app. */
(() => {
  'use strict';
  if (window.CH_AWARD_FEEDBACK) return;
  const DURATION = 1400, TAIL = 210;
  let installed = false, depth = 0, batchDepth = 0, sequence = null, context = null;
  let last = null, serial = 0, pendingGoodTails = [];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!DB.calm || !!S.quiet;
  const audible = () => DB.sound !== false && !S.quiet;
  function audioContext() {
    if (!audible()) return null;
    try {
      context = context || new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume().catch(() => {});
      return context;
    } catch (_) { return null; }
  }
  function stop() {
    if (!sequence) return;
    const q = sequence; sequence = null;
    cancelAnimationFrame(q.frame); clearTimeout(q.timer);
    q.animations.forEach(a => a.cancel());
    q.nodes.forEach(n => { try { n.stop(); n.disconnect(); } catch (_) {} });
    q.layer?.remove();
  }
  function targets(ids) {
    const wanted = new Set(ids), found = new Map();
    const selector = view === 'seat' ? '#sg .seat' : '#grid .card';
    for (const element of document.querySelectorAll(selector)) {
      const id = element.__st?.id;
      if (!wanted.has(id) || !element.getClientRects().length) continue;
      const rect = element.getBoundingClientRect();
      found.set(id, {id, element, rect, unseated: false});
    }
    if (view === 'seat') {
      const students = S.students.filter(s => !s.seat);
      [...document.querySelectorAll('#sn .mini-av')].forEach((element, index) => {
        const id = students[index]?.id;
        if (wanted.has(id)) found.set(id, {id, element, rect: element.getBoundingClientRect(), unseated: true});
      });
    }
    return ids.map(id => found.get(id) || {id, element: null, rect: null, unseated: true})
      .sort((a,b) => Number(a.unseated)-Number(b.unseated) ||
        (a.rect && b.rect ? a.rect.top-b.rect.top || a.rect.left-b.rect.left : 0));
  }
  function frequency(index, count) {
    const steps = [0,2,4,5,7,9,11];
    // C4..C7 is a comfortable ceiling. Large classes use smaller rising steps.
    const semitones = count <= 22 ? 12*Math.floor(index/7)+steps[index%7] : 36*index/Math.max(1,count-1);
    return 261.625565 * Math.pow(2,semitones/12);
  }
  function tone(q, frequency, delay, length, count) {
    const ac = audioContext(); if (!ac || ac.state === 'closed') return;
    const start = ac.currentTime + delay/1000, end = start + length/1000;
    const oscillator = ac.createOscillator(), gain = ac.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, start);
    // Keep overlapping notes quiet even in a 100-student cascade.
    const overlap = Math.max(1, length / (1190 / Math.max(1,count-1)));
    const volume = .038 / Math.sqrt(overlap);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start+.006);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    oscillator.connect(gain); gain.connect(ac.destination);
    oscillator.start(start); oscillator.stop(end+.002);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    q.nodes.push(oscillator);
  }
  function fireworks(layer, q) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const scale = Math.min(2,devicePixelRatio || 1), width = innerWidth, height = innerHeight;
    canvas.width = width*scale; canvas.height = height*scale; layer.append(canvas);
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.scale(scale,scale);
    const bursts = [{x:.24,y:.28,t:0},{x:.73,y:.32,t:160},{x:.5,y:.2,t:360}];
    const colors = ['#ffd565','#ff9cb7','#8ee2d0','#9ccaff','#d3aff4'];
    function draw(now) {
      if (sequence !== q) return;
      const elapsed = now-q.start;
      if (elapsed >= DURATION) return;
      ctx.clearRect(0,0,width,height);
      for (const b of bursts) {
        const t = (elapsed-b.t)/950;
        if (t<0 || t>1) continue;
        const radius = Math.min(width,height)*.19*Math.pow(t,.6);
        for (let n=0;n<22;n++) {
          const angle = n*Math.PI*2/22;
          ctx.globalAlpha = Math.pow(1-t,1.2);
          const x=b.x*width+Math.cos(angle)*radius,y=b.y*height+Math.sin(angle)*radius+35*t*t;
          const size=(n%3===0?7:4)*(1-t*.45);
          ctx.fillStyle=colors[n%colors.length];ctx.strokeStyle='#80603e';
          ctx.lineWidth=1.2;ctx.lineJoin='round';ctx.shadowColor='#ffeab3';ctx.shadowBlur=4;
          ctx.beginPath();
          if(n%3===0){
            for(let point=0;point<10;point++){
              const a=point*Math.PI/5-Math.PI/2,r=point%2?size*.48:size;
              if(!point)ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);else ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
            }
            ctx.closePath();
          }else ctx.arc(x,y,size,0,Math.PI*2);
          ctx.fill();ctx.stroke();
        }
      }
      q.frame = requestAnimationFrame(draw);
    }
    q.frame=requestAnimationFrame(draw);
  }
  function play(ids, whole, room, initiated) {
    stop();
    const q = sequence = {id:++serial,room,start:initiated,animations:[],nodes:[],frame:0,timer:0,layer:null};
    // Wait for the caller's synchronous render before finding the new cards.
    q.frame = requestAnimationFrame(() => {
      if (sequence !== q || S !== room || document.hidden) { stop(); return; }
      // The 1.4-second presentation starts after the scoring render, never
      // silently skips a large class just because its render took longer.
      q.start = performance.now();
      const elapsed = 0;
      const list = targets(ids), gentle = reduced();
      const layer = document.createElement('div');q.layer=layer;
      layer.id='award-feedback-layer';layer.setAttribute('aria-hidden','true');
      layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:85;overflow:hidden;contain:strict';
      (document.getElementById('app') || document.body).append(layer);
      const total = whole ? DURATION-elapsed : Math.min(420,DURATION-elapsed);
      const span = whole ? Math.max(0,total-TAIL-12) : 0;
      const length = whole ? 75 : 110;
      last = {id:q.id,whole,ids:list.map(t=>t.id),started:q.start,renderDelay:q.start-initiated,duration:elapsed+total,
        notes:list.map((t,i)=>({id:t.id,delay:span*i/Math.max(1,list.length-1),frequency:frequency(i,list.length)})),muted:!audible(),reduced:gentle};
      list.forEach((target,index) => {
        const delay=span*index/Math.max(1,list.length-1), f=frequency(index,list.length);
        tone(q,f,delay,length,list.length);
        if (!target.rect || !target.element) return;
        const figure=target.element.querySelector('.sav,.av');
        const r=figure?.getBoundingClientRect() || target.rect, glow=document.createElement('i');
        glow.dataset.student=target.id;
        glow.style.cssText=`position:absolute;left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px;border-radius:50%;box-sizing:border-box;pointer-events:none;background:radial-gradient(ellipse at 25% 25%,#ffaccf88,transparent 65%),radial-gradient(ellipse at 75% 30%,#a6e7ff88,transparent 65%),radial-gradient(ellipse at 45% 75%,#ffe396aa,transparent 70%);box-shadow:inset 0 0 9px #fff9,0 0 12px #ffdc8c99;opacity:0`;
        layer.append(glow);
        q.animations.push(glow.animate([{opacity:0},{opacity:gentle?.25:.72,offset:.25},{opacity:0}],{duration:TAIL,delay,fill:'none',easing:'ease-out'}));
        if (figure && !gentle) q.animations.push(figure.animate([{translate:'0 0'},{translate:'0 -5px',offset:.35},{translate:'0 0'}],{duration:TAIL,delay,easing:'ease-out'}));
      });
      if (whole && !gentle) fireworks(layer,q);
      q.timer=setTimeout(() => { if(sequence===q)stop(); },Math.max(0,DURATION-(performance.now()-q.start)));
    });
  }
  function changed(st, before) {
    return st && (Number(st.exp)>before.exp || Number(st.coins)>before.coins);
  }
  function install() {
    if (installed || typeof award!=='function' || typeof awardMany!=='function' || typeof DB==='undefined' || typeof S==='undefined' || !S) return false;
    installed=true;
    const oldBp=bp;bp=function(f,d=.08,t='square',v=.05){
      if(depth>0 && f===660 && d===.07){
        const token={};pendingGoodTails.push(token);
        // Expire in timer order, not wall time: a heavy synchronous render can
        // delay the original 70ms callback without making it a different beep.
        setTimeout(()=>{pendingGoodTails=pendingGoodTails.filter(t=>t!==token)},150);
        return;
      }
      if(pendingGoodTails.length && f===880 && d===.09 && t==='square'){pendingGoodTails.shift();return;}
      if(depth>0 && DB.calm && f===880 && d===.04)return;
      return oldBp.apply(this,arguments);
    };
    const oldConfetti=confetti;confetti=function(){if(batchDepth>0)return;return oldConfetti.apply(this,arguments)};
    const oldAward=award;award=function(st,base){
      if(!(base>0)||!st)return oldAward.apply(this,arguments);
      const before={exp:Number(st.exp),coins:Number(st.coins)},room=S,initiated=performance.now();
      audioContext();depth++;let result;
      try{result=oldAward.apply(this,arguments)}finally{depth--;}
      if(!batchDepth && changed(st,before))play([st.id],false,room,initiated);
      return result;
    };
    const oldMany=awardMany;awardMany=function(list,base){
      if(!(base>0)||!Array.isArray(list))return oldMany.apply(this,arguments);
      const students=[...new Set(list)].filter(Boolean),before=new Map(students.map(st=>[st.id,{exp:Number(st.exp),coins:Number(st.coins)}]));
      const room=S,initiated=performance.now();audioContext();depth++;batchDepth++;let result;
      try{result=oldMany.apply(this,arguments)}finally{depth--;batchDepth--;}
      const gained=students.filter(st=>changed(st,before.get(st.id))).map(st=>st.id);
      if(gained.length)play(gained,room.students.length>0&&room.students.every(st=>gained.includes(st.id)),room,initiated);
      return result;
    };
    const oldUndo=undo;undo=function(){stop();return oldUndo.apply(this,arguments)};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    window.addEventListener('resize',stop);
    return true;
  }
  window.CH_AWARD_FEEDBACK={status:()=>({installed,active:!!sequence,last}),cancel:stop};
  if(!install()){const retry=setInterval(()=>{if(install())clearInterval(retry)},100);setTimeout(()=>clearInterval(retry),30000);}
})();
