/* Presentation only: scoring, persistence and Undo remain owned by the app. */
(() => {
  'use strict';
  if (window.CH_AWARD_FEEDBACK) return;
  const DURATION = 3000, CASCADE = 2000, TAIL = 210;
  let installed = false, depth = 0, batchDepth = 0, sequence = null, context = null;
  let last = null, serial = 0, pendingGoodTails = [];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!DB.calm || !!S.quiet;
  const audible = () => DB.sound !== false && !S.quiet;
  function audioContext() {
    if (!audible()) return null;
    try {
      // Share the audio device with the core beeps and level-up sounds.
      context = context || (typeof AC !== 'undefined' && AC) || new (window.AudioContext || window.webkitAudioContext)();
      if (typeof AC !== 'undefined' || typeof bp === 'function') {
        try { AC = context; } catch (_) { /* Older embedding without a shared context. */ }
      }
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
    q.layer?.remove();q.performanceStyle?.remove();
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
  function celebrationFrequency(index, count) {
    const steps = [0,2,4,7,9];
    const step = Math.floor(index * 10 / Math.max(1,count-1));
    return 329.627557 * Math.pow(2,(12*Math.floor(step/5)+steps[step%5])/12);
  }
  function pluck(q, hz, delay, length, volume=.055) {
    const ac=audioContext(); if(!ac || ac.state==='closed')return;
    // One shared clock keeps all voices aligned, even with large classes.
    q.audioStart ??= ac.currentTime;
    const start=q.audioStart+delay/1000,end=start+length/1000;
    const osc=ac.createOscillator(),gain=ac.createGain(),filter=ac.createBiquadFilter();
    osc.type='triangle';osc.frequency.setValueAtTime(hz,start);
    filter.type='lowpass';filter.frequency.setValueAtTime(2400,start);filter.Q.value=.4;
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+.003);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(filter);filter.connect(gain);gain.connect(ac.destination);
    osc.start(start);osc.stop(end+.001);
    osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect()};q.nodes.push(osc);
  }
  function fireworks(layer, q) {
    const canvas=document.createElement('canvas');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const scale=Math.min(1.5,devicePixelRatio||1),width=innerWidth,height=innerHeight;
    canvas.width=width*scale;canvas.height=height*scale;layer.append(canvas);
    const ctx=canvas.getContext('2d');if(!ctx)return;ctx.scale(scale,scale);
    const bursts=[{x:.21,y:.32,t:0},{x:.79,y:.35,t:170},{x:.50,y:.27,t:480},
      {x:.12,y:.64,t:950},{x:.88,y:.64,t:1250},{x:.33,y:.38,t:1850},{x:.68,y:.35,t:2220}];
    const colors=['#ffe078','#83e8df','#ffa6c8'];
    function star(x,y,size,rotation,color,alpha) {
      ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.strokeStyle='#69442f';ctx.lineWidth=2.2;
      ctx.lineJoin='round';ctx.beginPath();
      for(let j=0;j<10;j++) {const a=rotation+j*Math.PI/5,r=j%2?size*.48:size;
        if(j===0)ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);else ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}
      ctx.closePath();ctx.stroke();ctx.fill();
      ctx.fillStyle='#fff8df';ctx.beginPath();ctx.arc(x-size*.15,y-size*.24,Math.max(1,size*.13),0,Math.PI*2);ctx.fill();
    }
    function draw(now) {
      if(sequence!==q)return;const elapsed=now-q.start;if(elapsed>=DURATION)return;
      ctx.clearRect(0,0,width,height);ctx.lineCap='round';
      for(const [bi,b] of bursts.entries()) {
        const t=(elapsed-b.t)/780;if(t<0||t>1)continue;
        const fade=Math.min(1,(1-t)*2.8),radius=Math.min(width*.22,height*.32)*Math.pow(t,.65);
        const cx=b.x*width,cy=b.y*height;
        // Soft halo and a star core: no opaque banner over student names.
        const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(1,radius*.65));
        halo.addColorStop(0,'#fff1ba99');halo.addColorStop(1,'#ffe9aa00');
        ctx.globalAlpha=fade;ctx.fillStyle=halo;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
        star(cx,cy,38*(1-t)+12,-Math.PI/2,colors[bi%3],fade);
        ctx.globalAlpha=fade*.7;ctx.strokeStyle='#fff4c9';ctx.lineWidth=4;
        ctx.beginPath();ctx.arc(cx,cy,Math.max(1,radius*.42),0,Math.PI*2);ctx.stroke();
        for(let n=0;n<14;n++) {
          const a=n*Math.PI*2/14+bi*.3,ring=n%2?1:.68;
          const dx=Math.cos(a)*radius*ring,dy=Math.sin(a)*radius*ring;
          const x=cx+dx,y=cy+dy+24*t*t,color=colors[(n+bi)%3];
          ctx.globalAlpha=fade*.65;ctx.strokeStyle=color;ctx.lineWidth=n%2?5:3;
          ctx.beginPath();ctx.moveTo(cx+dx*.66,cy+dy*.66+24*t*t);ctx.lineTo(x,y);ctx.stroke();
          star(x,y,(n%2?19:12)*(1-t*.25),a+t*1.1,color,fade);
          if(n%3===0){ctx.globalAlpha=fade*.8;ctx.strokeStyle='#fff0c4';ctx.lineWidth=2;
            const sx=cx+dx*1.2,sy=cy+dy*1.2;ctx.beginPath();ctx.moveTo(sx-3,sy);ctx.lineTo(sx+3,sy);ctx.moveTo(sx,sy-3);ctx.lineTo(sx,sy+3);ctx.stroke()}
        }
      }
      ctx.globalAlpha=1;q.frames=(q.frames||0)+1;last.frames=q.frames;last.lastFrameAt=elapsed;q.frame=requestAnimationFrame(draw);
    }
    draw(q.start);
  }
  function play(ids, whole, room, initiated) {
    stop();
    const q = sequence = {id:++serial,room,start:initiated,animations:[],nodes:[],frame:0,timer:0,layer:null};
    // Single awards acknowledge the successful mutation immediately, within the
    // trusted click stack; layout and the visual overlay must not gate audio.
    if(!whole)tone(q,523.25113,0,180,1);
    // Animated aura filters repaint every student each frame; temporarily use
    // the celebration's lightweight glow while it owns the visual feedback.
    if(whole){const style=document.createElement('style');style.textContent='html body #sg .sav,html body #sg .sav *,html body #grid .av,html body #grid .av *{animation:none!important;filter:none!important}';document.head.append(style);q.performanceStyle=style;}
    // Wait for the caller's synchronous render before finding the new cards.
    q.frame = requestAnimationFrame(() => {
      if (sequence !== q || S !== room || document.hidden) { stop(); return; }
      // The presentation starts after the scoring render, never
      // silently skips a large class just because its render took longer.
      const elapsed = 0;
      const list = targets(ids), gentle = reduced();
      // All geometry reads precede overlay insertion and animation writes.
      list.forEach(target=>{target.figure=target.element?.querySelector('.sav,.av');target.figureRect=target.figure?.getBoundingClientRect() || target.rect});
      const layer = document.createElement('div');q.layer=layer;
      layer.id='award-feedback-layer';layer.setAttribute('aria-hidden','true');
      layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:85;overflow:hidden;contain:strict';
      document.body.append(layer);
      // Let the score render and overlay layout reach a painted frame first.
      q.frame=requestAnimationFrame(()=>{
      if(sequence!==q || S!==room || document.hidden){stop();return}
      q.start=performance.now();
      const total = whole ? CASCADE-elapsed : Math.min(420,DURATION-elapsed);
      const span = whole ? Math.max(0,total-TAIL-12) : 0;
      const length = whole ? 75 : 110;
      last = {id:q.id,whole,ids:list.map(t=>t.id),started:q.start,renderDelay:q.start-initiated,duration:elapsed+total,fireworksDuration:whole&&!gentle?DURATION:0,
        notes:list.map((t,i)=>({id:t.id,delay:span*i/Math.max(1,list.length-1),frequency:whole?celebrationFrequency(i,list.length):523.25113})),muted:!audible(),reduced:gentle};
      list.forEach((target,index) => {
        const delay=span*index/Math.max(1,list.length-1), f=whole?celebrationFrequency(index,list.length):523.25113;
        if(whole)pluck(q,f,delay,Math.min(95,span/Math.max(1,list.length-1)*2.6),.045);
        // The single note was already scheduled before waiting for layout.
        if (!target.rect || !target.element) return;
        const figure=target.figure;
        const r=target.figureRect, glow=document.createElement('i');
        glow.dataset.student=target.id;
        glow.style.cssText=`position:absolute;left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px;border-radius:50%;box-sizing:border-box;pointer-events:none;background:radial-gradient(ellipse at 25% 25%,#ffaccf88,transparent 65%),radial-gradient(ellipse at 75% 30%,#a6e7ff88,transparent 65%),radial-gradient(ellipse at 45% 75%,#ffe396aa,transparent 70%);box-shadow:inset 0 0 9px #fff9,0 0 12px #ffdc8c99;opacity:0`;
        layer.append(glow);
        q.animations.push(glow.animate([{opacity:0},{opacity:gentle?.25:.72,offset:.25},{opacity:0}],{duration:TAIL,delay,fill:'none',easing:'ease-out'}));
        if (figure && !gentle) q.animations.push(figure.animate([{translate:'0 0'},{translate:'0 -5px',offset:.35},{translate:'0 0'}],{duration:TAIL,delay,easing:'ease-out'}));
      });
      if(whole) {
        // A warm major arpeggio resolves the cascade before the 2s musical cutoff.
        [659.255114,830.609395,987.766603].forEach((hz,i)=>pluck(q,hz,1880+i*32,115-i*32,.045));
      }
      if (whole && !gentle) fireworks(layer,q);
      q.timer=setTimeout(() => { if(sequence===q)stop(); },Math.max(0,(whole&&!gentle?DURATION:total)-(performance.now()-q.start)));
      });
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
    // Open the audio device after the teacher enters a scoring view and the
    // tab has painted. The first student click can then play its note immediately.
    document.addEventListener('click', event => {
      if (context || !event.isTrusted || !event.target.closest?.('[data-v="seat"],[data-v="class"]')) return;
      requestAnimationFrame(() => setTimeout(() => {
        if (!document.hidden && (view === 'seat' || view === 'class') && audible()) audioContext();
      }, 0));
    }, true);
    window.addEventListener('resize',stop);
    return true;
  }
  window.CH_AWARD_FEEDBACK={status:()=>({installed,active:!!sequence,last}),cancel:stop};
  if(!install()){const retry=setInterval(()=>{if(install())clearInterval(retry)},100);setTimeout(()=>clearInterval(retry),30000);}
})();
