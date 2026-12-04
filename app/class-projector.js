/* Fit the existing class cards to the projector without redrawing or reordering students. */
(() => {
  'use strict';
  if (window.CH_CLASS_PROJECTOR) return;
  window.CH_CLASS_PROJECTOR = true;
  const style = document.createElement('style');
  style.textContent = `
    body.cfit:not(.narrow):not(.chDockPop) #dock {display:flex;align-items:center;flex-wrap:nowrap;gap:4px;overflow-x:auto;overflow-y:hidden;max-height:48px;padding:4px 42px 4px 6px;box-sizing:border-box;scrollbar-width:thin}
    body.cfit:not(.narrow):not(.chDockPop) #dock>* {flex:0 0 auto;white-space:nowrap}
    body.cfit:not(.narrow) header nav {min-width:0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}
    body.cfit:not(.narrow) header nav>* {flex-shrink:0;white-space:nowrap}
    body.cfit #v-class .goal, body.cfit #v-class .slots {flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}
    body.cfit #v-class .goal>* , body.cfit #v-class .slots>* {flex-shrink:0}
    body.cfit #v-class .goal .gbar {min-width:70px}
    body.cfit #v-class #grid.ch-class-fit {display:grid;grid-template-columns:repeat(var(--cfc),minmax(0,1fr));grid-auto-rows:var(--cfh);gap:var(--cfg)}
    body.cfit #v-class #grid.ch-class-fit .card {display:block;box-sizing:border-box;position:relative;min-width:0;min-height:0;height:100%;padding:0;overflow:hidden;animation:none;transition:transform .1s}
    body.cfit #v-class #grid.ch-class-fit .card.done {opacity:1}
    body.cfit #v-class #grid.ch-class-fit .card .bd-cardb {top:var(--class-stat-line);right:16px}
    body.cfit #v-class #grid.ch-class-compact .card :is(.bd-cardb,.mg-ct,.mo-cardh,.qv-cq) {display:none}
    body.cfit #v-class #grid.ch-class-fit .card .avwrap {display:block!important;position:absolute;top:var(--class-stat-line);bottom:var(--class-name-line);left:2px;right:2px;width:auto;height:auto;margin:0}
    body.cfit #v-class #grid.ch-class-fit .card .av {position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none;max-height:none;margin:0;filter:none}
    body.cfit #v-class #grid.ch-class-fit .card .av > :is(img,.chx,svg) {position:absolute;left:50%;top:50%;transform:translate(var(--art-x,-50%),var(--art-y,-50%));width:var(--art-w,100%)!important;height:var(--art-h,100%)!important;max-width:none;max-height:none;margin:0!important;object-fit:contain;animation:none!important}
    body.cfit #v-class #grid.ch-class-fit .card .av>.chx>.chb {width:100%!important;height:100%!important;max-width:none;max-height:none;animation:none!important}
    body.cfit #v-class #grid.ch-class-fit .card .eqo {translate:var(--class-gear-x,0px) var(--class-gear-y,0px);scale:var(--class-gear-scale,1)}
    body.cfit #v-class #grid.ch-class-fit .card .nm {position:absolute;inset:auto 2px 1px;display:grid;place-content:center;width:auto;height:calc(var(--class-name-line) - 2px);margin:0;line-height:1.04;font-size:var(--class-name-size)!important;letter-spacing:0;white-space:normal;overflow-wrap:anywhere;text-overflow:clip}
    body.cfit #v-class #grid.ch-class-fit .card :is(.lv,.coin) {position:absolute;display:flex;align-items:center;gap:1px;top:0;margin:0;line-height:1.12;font-size:var(--cfs)!important;max-width:none;letter-spacing:0;color:#382c22;background:#fff9e9;border-radius:2px}
    body.cfit #v-class #grid.ch-class-fit .card .lv {left:2px}
    body.cfit #v-class #grid.ch-class-fit .card .coin {right:2px}
    body.cfit #v-class #grid.ch-class-fit .card .co {width:.83em;height:.83em}
    body.cfit #v-class #grid.ch-class-fit .card .stars {display:none}
    body.cfit #v-class #grid.ch-class-stars .card .lv {max-width:70%}
    body.cfit #v-class #grid.ch-class-stars .card .stars {display:inline;font-size:.65em;letter-spacing:0}
    body.cfit #v-class #grid.ch-class-fit .card .bar {position:absolute;display:block;left:4px;right:4px;bottom:0;width:auto;height:2px;border:0;margin:0}
    body.cfit #v-class #grid.ch-class-fit .card :is(.flag,.sinfo) {position:absolute;top:var(--class-stat-line);width:13px;height:13px;min-width:0;line-height:13px;font-size:9px;z-index:2}
    body.cfit #v-class #grid.ch-class-fit .card .flag {left:1px;right:auto}
    body.cfit #v-class #grid.ch-class-fit .card .sinfo {right:1px;left:auto}
  `;
  document.head.append(style);
  let installed = false;
  function install() {
    if (installed || typeof cfFit !== 'function' || !window.CH_SEAT_CONTROLS?.artMetrics) return;
    installed = true;
    const original = cfFit, metrics = window.CH_SEAT_CONTROLS.artMetrics;
    const font = '900 100px ';
    const measure=document.createElement('canvas').getContext('2d'), advances=new Map();
    function em(text){
      const key=measure.font+'|'+text;
      if(!advances.has(key)){if(advances.size>768)advances.clear();advances.set(key,measure.measureText(text).width/100);}
      return advances.get(key);
    }
    function choose(count,w,h,statWidth) {
      let best;
      for(let cols=1;cols<=count;cols++){
        const rows=Math.ceil(count/cols);
        // Adding columns without removing a row only steals room from each name.
        if(cols>1 && Math.ceil(count/(cols-1))===rows)continue;
        const gap=Math.max(1,Math.min(4,Math.floor(Math.min(w/cols,h/rows)*.025)));
        const width=(w-gap*(cols-1))/cols, height=Math.floor((h-gap*(rows-1))/rows);
        if(width<=0||height<=0)continue;
        const stat=Math.max(1,Math.min(22,height*.16,(width-10)/statWidth));
        const name=Math.max(1,Math.min(54,height*.27,(width-8)*.48));
        const statLine=Math.ceil(stat*1.16)+2,nameLine=Math.ceil(name*1.44)+3;
        const art=Math.max(0,Math.min(width-8,(height-4-statLine-nameLine)*.88));
        const score=art+name*.62+stat*.12;
        if(!best||score>best.score)best={cols,rows,gap,width,height,stat,nameLine,statLine,score};
      }
      return best;
    }
    cfFit = function () {
      const grid=document.getElementById('grid');
      if(!grid||!cfOn()||!grid.offsetParent){grid?.classList.remove('ch-class-fit','ch-class-stars','ch-class-compact');return original.apply(this,arguments);}
      const cards=[...grid.children].filter(el=>el.classList.contains('card'));
      if(!cards.length)return original.apply(this,arguments);
      document.body.classList.add('cfit','cf-L');
      document.body.classList.remove('cf-M','cf-S1','cf-S2');
      grid.classList.add('ch-class-fit');
      const rect=grid.getBoundingClientRect();
      let bottom=Math.min(innerHeight,window.visualViewport?.height||innerHeight)-5;
      for(const id of ['dock','chAwardTab']){
        const el=document.getElementById(id);
        if(!el)continue;
        const r=el.getBoundingClientRect();if(r.height&&r.top>0)bottom=Math.min(bottom,r.top-4);
      }
      const height=Math.max(1,bottom-rect.top-scrollY);
      measure.font=font+getComputedStyle(cards[0].querySelector('.lv')).fontFamily;
      let statWidth=1;
      for(const c of cards){
        const level=c.querySelector('.lv')?.firstChild?.textContent.trim()||'';
        const coins=String(c.__st?.coins??0);
        statWidth=Math.max(statWidth,em(level)+em(coins)+1.1);
      }
      const p=choose(cards.length,grid.clientWidth,height,statWidth);if(!p)return;
      const set=(el,k,v)=>{if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v);};
      for(const [k,v] of Object.entries({'--cfc':String(p.cols),'--cfh':p.height+'px','--cfg':p.gap+'px','--cfs':p.stat+'px','--class-stat-line':p.statLine+'px','--class-name-line':p.nameLine+'px'}))set(grid,k,v);
      grid.classList.toggle('ch-class-stars',p.width-8>=p.stat*(statWidth+2));
      grid.classList.toggle('ch-class-compact',p.width<96);
      const textFont=font+getComputedStyle(cards[0].querySelector('.nm')).fontFamily;
      const width=Math.max(1,p.width-8),artH=Math.max(1,p.height-4-p.statLine-p.nameLine);
      for(const card of cards){
        const name=card.querySelector('.nm'),av=card.querySelector('.av'),group=av?.firstElementChild;
        if(name)set(card,'--class-name-size',metrics.nameSize(name.textContent,textFont,width,Math.max(1,p.nameLine-4))+'px');
        if(!group)continue;
        const img=group.tagName==='IMG'?group:group.querySelector('.chb');
        // The character keeps the same scale with or without an equipment wrapper.
        // Transparent source margins are not part of the student's visible body.
        const b=img?metrics.opaqueBounds(img):null;
        const iw=img?.naturalWidth||100,ih=img?.naturalHeight||140;
        const x=b?.x||0,y=b?.y||0,r=b?.r||iw,z=b?.b||ih;
        const k=Math.min(width/(r-x),artH/(z-y));
        set(av,'--art-w',iw*k+'px');set(av,'--art-h',ih*k+'px');
        set(av,'--art-x',(-(r+x)*50/iw)+'%');set(av,'--art-y',(-(z+y)*50/ih)+'%');
      }
      // Keep a narrow card's accessories visible without shrinking its student.
      // Individual translate/scale retain eqLayer's weapon rotation and anchors.
      const gear=[...grid.querySelectorAll('.av .eqo')];
      for(const slot of gear){set(slot,'--class-gear-x','0px');set(slot,'--class-gear-y','0px');set(slot,'--class-gear-scale','1');}
      const adjustments=[];
      for(const slot of gear){
        const piece=slot.firstElementChild,av=slot.closest('.av');if(!piece||!av)continue;
        const box=av.getBoundingClientRect(),r=metrics.gearBounds?metrics.gearBounds(piece):piece.getBoundingClientRect();
        const w=r.right-r.left,h=r.bottom-r.top;if(!(w>0&&h>0))continue;
        const scale=Math.min(1,Math.max(1,box.width-2)/w,Math.max(1,box.height-2)/h);
        const sr=slot.getBoundingClientRect(),css=getComputedStyle(slot),origin=css.transformOrigin.split(' ').map(parseFloat);
        const matrix=new DOMMatrixReadOnly(css.transform==='none'?undefined:css.transform);
        const sw=slot.offsetWidth,sh=slot.offsetHeight;
        const cx=sr.left+matrix.a*origin[0]+matrix.c*origin[1]-Math.min(0,matrix.a*sw)-Math.min(0,matrix.c*sh);
        const cy=sr.top+matrix.b*origin[0]+matrix.d*origin[1]-Math.min(0,matrix.b*sw)-Math.min(0,matrix.d*sh);
        const left=cx+(r.left-cx)*scale,right=cx+(r.right-cx)*scale;
        const top=cy+(r.top-cy)*scale,bottom=cy+(r.bottom-cy)*scale;
        const dx=Math.max(box.left+1-left,Math.min(0,box.right-1-right));
        const dy=Math.max(box.top+1-top,Math.min(0,box.bottom-1-bottom));
        adjustments.push({slot,scale,dx,dy});
      }
      for(const {slot,scale,dx,dy} of adjustments){set(slot,'--class-gear-scale',String(scale));set(slot,'--class-gear-x',dx+'px');set(slot,'--class-gear-y',dy+'px');}
      if(scrollY)window.scrollTo(0,0);
    };
    document.addEventListener('load', e=>{if(e.target.matches?.('#grid .av img')&&cfOn())cfLater();},true);
    document.fonts?.ready.then(()=>{if(cfOn())cfLater();});
  }
  const controls=window.CH_SEAT_CONTROLS;
  if(controls){const prior=controls.install;controls.install=function(){const r=prior.apply(this,arguments);install();return r;};}
  install();
})();
