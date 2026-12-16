// Shared live arena. Team turns and celebration are included by pack.cjs.
(() => {
'use strict';
const poses={"st2_m":[0,0,205,106,"d578be78c5a3"],"dr3":[0,1,205,106,"d578be78c5a3"],"ic2":[0,2,205,104,"d578be78c5a3"],"bf1_m":[0,3,205,104,"d578be78c5a3"],"kn1":[1,0,206,100,"5313feddb48d"],"fl3":[1,1,206,100,"5313feddb48d"],"bf2":[1,2,206,103,"5313feddb48d"],"st3_m":[1,3,206,103,"5313feddb48d"],"kn2_m":[2,0,194,114,"07adcee2b65a"],"dr1_m":[2,1,194,114,"07adcee2b65a"],"ic3_m":[2,2,193,111,"07adcee2b65a"],"fl1":[2,3,193,111,"07adcee2b65a"],"bf3":[3,0,193,111,"c8099986982e"],"dr2":[3,1,193,112,"c8099986982e"],"fl2_m":[3,2,200,108,"c8099986982e"],"st1":[3,3,200,106,"c8099986982e"],"bf1":[4,0,193,109,"63a2a845dc30"],"kn1_m":[4,1,193,109,"63a2a845dc30"],"fl3_m":[4,2,203,106,"63a2a845dc30"],"st2":[4,3,202,105,"63a2a845dc30"],"dr3_m":[5,0,206,96,"94aba2aa448e"],"ic2_m":[5,1,206,96,"94aba2aa448e"],"dr1":[5,2,206,107,"94aba2aa448e"],"ic3":[5,3,205,102,"94aba2aa448e"],"fl1_m":[6,0,207,93,"af87100e5583"],"bf2_m":[6,1,207,94,"af87100e5583"],"st3":[6,2,193,113,"af87100e5583"],"kn2":[6,3,193,113,"af87100e5583"],"st1_m":[7,0,200,107,"db3d934eb2f3"],"kn3_m":[7,1,200,107,"db3d934eb2f3"],"ic1":[7,2,200,112,"db3d934eb2f3"],"bf3_m":[7,3,197,104,"db3d934eb2f3"],"egg":[8,0,221,63,"75fe124eb41b"],"fairy":[8,1,221,65,"75fe124eb41b"],"novice":[8,2,210,100,"75fe124eb41b"],"fl2":[8,3,210,97,"75fe124eb41b"],"fl4":[9,0,194,112,"36054651f752"],"fl5":[9,1,194,112,"36054651f752"],"st4":[9,2,194,112,"36054651f752"],"st5":[9,3,194,111,"36054651f752"],"bf4":[10,0,194,108,"5fb8ba079e1a"],"bf5":[10,1,194,108,"5fb8ba079e1a"],"ic4":[10,2,184,119,"5fb8ba079e1a"],"ic5":[10,3,184,120,"5fb8ba079e1a"],"kn3":[11,0,195,104,"60ddf54bf43f"],"kn4":[11,1,195,105,"60ddf54bf43f"],"kn5":[11,2,200,110,"60ddf54bf43f"],"dr4":[11,3,200,109,"60ddf54bf43f"],"dr5":[12,0,201,102,"946d35cee3e6"],"novice_m":[12,1,201,103,"946d35cee3e6"],"fl4_m":[12,2,209,103,"946d35cee3e6"],"fl5_m":[12,3,209,103,"946d35cee3e6"],"st4_m":[13,0,202,102,"0cc764f392a1"],"st5_m":[13,1,202,102,"0cc764f392a1"],"bf4_m":[13,2,204,108,"0cc764f392a1"],"bf5_m":[13,3,204,104,"0cc764f392a1"],"ic1_m":[14,0,191,110,"4ed74b3b3544"],"ic4_m":[14,1,191,111,"4ed74b3b3544"],"ic5_m":[14,2,195,109,"4ed74b3b3544"],"kn4_m":[14,3,195,110,"4ed74b3b3544"],"kn5_m":[15,0,203,97,"88a2daece6fa"],"dr2_m":[15,1,203,96,"88a2daece6fa"],"dr4_m":[15,2,209,96,"88a2daece6fa"],"dr5_m":[15,3,209,99,"88a2daece6fa"],"novice_f_1":[16,0,191,116,"83955396583e"],"novice_f_2":[16,1,191,116,"83955396583e"],"novice_f_3":[16,2,192,117,"83955396583e"],"novice_f_4":[16,3,192,118,"83955396583e"],"novice_m_1":[17,0,194,115,"45824c7ae806"],"novice_m_2":[17,1,194,116,"45824c7ae806"],"novice_m_3":[17,2,196,115,"45824c7ae806"],"novice_m_4":[17,3,196,114,"45824c7ae806"],"egg_f_1":[18,0,199,103,"4979219d2ea6"],"egg_f_2":[18,1,199,102,"4979219d2ea6"],"egg_f_3":[18,2,218,85,"4979219d2ea6"],"egg_f_4":[18,3,218,83,"4979219d2ea6"],"egg_m_1":[19,0,202,93,"22368d6f2336"],"egg_m_2":[19,1,202,91,"22368d6f2336"],"egg_m_3":[19,2,186,90,"22368d6f2336"],"egg_m_4":[19,3,186,88,"22368d6f2336"],"fairy_f_1":[20,0,205,99,"6852dacd4c18"],"fairy_f_2":[20,1,205,100,"6852dacd4c18"],"fairy_f_3":[20,2,205,101,"6852dacd4c18"],"fairy_f_4":[20,3,205,100,"6852dacd4c18"],"fairy_m_1":[21,0,206,105,"519d72e29f74"],"fairy_m_2":[21,1,206,105,"519d72e29f74"],"fairy_m_3":[21,2,216,96,"519d72e29f74"],"fairy_m_4":[21,3,216,96,"519d72e29f74"]};
const root=new URL('./tug-art/',document.currentScript.src);
const cache=new Map();
let previous=null, running=0;
function load(key){
 const spec=poses[key]; if(!spec)return null;
 const [id,cell,anchor,foot,v]=spec;
 if(!cache.has(id)){
   const img=new Image();
   img.src=new URL('s'+id+'.webp?v='+v+'&r=6d490f9',root).href;
   cache.set(id,img.decode().then(()=>img).catch(()=>{cache.delete(id);return null}));
 }
 return cache.get(id).then(img=>img&&({img,cell,anchor,foot}));
}
const css=document.createElement('style');
css.textContent=`
#tgArena.tt-ready>svg{position:absolute!important;width:1px!important;visibility:hidden;pointer-events:none}
#tgArena .tt-field{overflow:hidden;max-width:1440px;margin:4px auto 8px;border-radius:18px;border:3px solid #352733;box-shadow:0 3px #382b2350;background:#87b85b}
#tgArena .tt-field canvas{width:100%;height:auto;display:block}
#tgArena .tt-actions{max-width:1440px;margin:0 auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#tgArena .tt-actions .nb{margin:0!important;color:#261a20!important;background:color-mix(in srgb,var(--team) 28%,white)!important;border-color:var(--team)!important;white-space:normal;overflow-wrap:anywhere;min-width:0;padding:8px 5px!important;font-size:clamp(13px,1.55vw,19px)!important}
#v-tug .center:has(>#tgArena.tt-ready)>h3,#v-tug .center:has(>#tgArena.tt-ready)>h3+div:not(#tgArena){display:none}
#v-tug:has(.tt-ready) .bact{position:static!important}
`;
document.head.append(css);
function makeRenderer(){
let canvas=document.createElement('canvas'),c=canvas.getContext('2d');
const tau=2*Math.PI,{sin,cos}=Math,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const ink='#34232e',cream='#fff9e7',colors=['#dd3946','#1973cf'],lights=['#ff7960','#51c4ff'],dark=['#922037','#163f8b'];
function path(fill,stroke,w){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,r,f,s,l=2){c.beginPath();c.roundRect(x,y,w,h,r);path(f,s,l)}
function oval(x,y,w,h,f,s,l=2){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);path(f,s,l)}
function poly(a,f,s,l=2){c.beginPath();c.moveTo(...a[0]);a.slice(1).forEach(p=>c.lineTo(...p));c.closePath();path(f,s,l)}
function line(a,s,w){c.beginPath();c.moveTo(...a[0]);a.slice(1).forEach(p=>c.lineTo(...p));path(null,s,w)}
function text(str,x,y,size,col,stroke=null,l=5,max=1900){c.font='900 '+size+'px "Microsoft JhengHei", sans-serif';c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.strokeText(str,x,y,max)}c.fillStyle=col;c.fillText(str,x,y,max)}
function grad(y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
function local(x,y,angle,sx,sy,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
let seed=43;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const back=document.createElement('canvas');back.width=1920;back.height=1080;
function stadium(){canvas.width=1920;canvas.height=1080;
 c.lineCap=c.lineJoin='round';
 box(0,0,1920,1080,0,grad(0,365,'#55b9f1','#9ce1fc','#fff5c9'));
 for(let i=0;i<26;i++){const x=rnd()*2000,y=80+rnd()*189;for(let j=-3;j<4;j++)oval(x+j*37,y,64,25+(3-Math.abs(j))*rnd()*28,'#fffdf0')}
 for(let i=0;i<70;i++){const x=i*29,y=220+rnd()*52;oval(x,y,55,60,'#3d9586');oval(x,y-14,44,48,'#75bb79');oval(x-7,y-30,28,27,'#a4d978')}
 for(let i=0;i<2;i++)local(i?1920:0,0,0,i?-1:1,1,()=>{
   line([[0,20],[154,74],[312,104],[500,110],[710,90]],'#534456',3);
   for(let j=0;j<12;j++){let x=j*54,y=21+0.397*x-.00043*x*x;poly([[x,y],[x+46,y+15-.033*x],[x+14,y+51]],['#ef4759','#ffd34d','#178be0',cream][j%4])}
   for(let j=0;j<4;j++){let x=110+211*j;line([[x,246],[x,137]],'#8d795b',5);poly([[x,140],[x+70,148],[x+56,161],[x+66,178],[x,171]],j%2?'#ffc742':colors[i]);oval(x,135,5,5,'#ffe590')}
 });
 box(0,235,1920,130,0,'#4b6979');
 for(let j=0;j<4;j++){let y=235+j*26;box(0,y+11,1920,5,0,'#93abb1');for(let i=0;i<95;i++){let x=(i+.5)*20.5+rnd()*5;oval(x,y+9,10,13,[colors[x<960?0:1],cream,lights[x<960?0:1],'#f5c75a'][Math.floor(rnd()*4)]);oval(x,y-3,8,8,'#614451');oval(x,y-1,7,6,'#ffce96')}}
 box(0,314,1920,55,0,'#fff4c9');for(let i=0;i<16;i++)box(i*120+3,320,114,37,5,i<8?'#f9695c':'#409be7');
 for(let i=0;i<16;i++)text(i%4===1?'CLASSHERO':'★   ★   ★',60+i*120,338,16,'#fff9e5',null,0,102);
 box(0,364,1920,716,0,grad(364,716,'#9ccd65','#6db667','#93c961'));
 for(let i=-6;i<7;i++)poly([[960+i*154,364],[1037+i*154,364],[1085+i*250,1080],[960+i*250,1080]],'#fffca815');
 for(let i=0;i<900;i++){let x=rnd()*1920,y=390+rnd()*650;line([[x,y],[x+5,y-3]],i%2?'#47825155':'#f3ff9144',2)}
 for(let y of [425,725]){box(0,y,1920,229,0,'#fff4a41f');line([[0,y],[1920,y]],'#ffffd3a6',4);line([[0,y+229],[1920,y+229]],'#ffffd3a6',4)}
 c.setLineDash([16,13]);line([[960,361],[960,1012]],cream,6);c.setLineDash([]);
 for(let x of [887,1033])line([[x,365],[x,1010]],'#ffffff80',3);
 box(0,1004,1920,76,0,'#c9674a');for(let y of [1004,1066])box(0,y,1920,6,0,'#ffebd0');
 for(let i=0;i<13;i++)line([[i*160,1005],[i*160-34,1069]],'#fff2d76b',3);
 back.getContext('2d').drawImage(canvas,0,0);
}

 stadium();
 const background=back;
 function paint(screen,state,seconds){
  const {teams,teamNames,teamColors,from,to,side,win,calm,english}=state;
  const cols=state.columns,rows=state.rows;
  const w=1920, mobile=state.mobile;
  const header=mobile?425:332;
  const slot=837/cols;
  const size=Math.min(mobile?269:191,slot*1.01);
  const font=mobile?Math.min(48,size*.23):Math.min(28,size*.236);
  const stride=Math.ceil(size*1.22+font*1.95);
  const h=header+stride*rows+68;
  if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
  c=screen.getContext('2d');
  c.lineJoin=c.lineCap='round';
  // Keep the stadium static between turns.
  c.drawImage(background,0,0,w,364,0,0,w,header);
  c.drawImage(background,0,364,w,640,0,header,w,h-header-53);
  c.drawImage(background,0,1004,w,76,0,h-53,w,53);
  const dt=calm||side<0?2:seconds*(win?1.75:1);
  const force=ease((dt-.075)/.20)-ease((dt-.34)/.37);
  const kick=force-.22*(ease(dt/.08)-ease((dt-.08)/.13));
  const dir=side===0?-1:1;
  const pos=from+(to-from)*ease((dt-.08)/.34);
  const center=960-pos*74;
  const travel=(dir*kick*.1-pos*.075)*size;
  const finish=win&&dt>.38;
  const red=teamColors[0],blue=teamColors[1];
  const caption=win?(english?'Victory!':'勝出！'):force>.05?(english?'Pull!':'齊心拉！'):state.title;
  box(184,36,1552,119,56,'#283548',ink,6);
  for(let j=0;j<2;j++){
    const tx=j?1208:197;
    box(tx,46,514,98,48,teamColors[j],cream,4);
    text(teamNames[j],tx+188,97,mobile?58:46,cream,ink,6,327);
    text(String(teams[j].length)+(english?'':' 人'),tx+426,98,mobile?51:39,cream,ink,6,137);
  }
  box(704,21,512,150,37,cream,'#edb545',7);
  text(caption,960,67,mobile?48:40,side>=0&&force>.05?dark[side]:ink,null,0,462);
  text(state.teamOnly?(english?'Lead ':'領先 ')+Math.abs(state.net)+' / '+state.goal:Math.round(Math.abs(pos)*state.max)+' / '+state.max,960,129,42,ink,null,0,450);
  box(466,191,988,32,16,ink,cream,3);
  box(474,198,486,18,9,red);box(960,198,486,18,9,blue);
  for(let x=534;x<1440;x+=71)line([[x,199],[x,207]],cream,3);
  local(960-473*pos,207,.785,1,1,()=>box(-15,-15,30,30,4,'#ffd44a',ink,4));
  text('86 STUDIO   •   CLASSHERO   /   SPORTS DAY',960,h-26,22,cream);
  function braid(a,b,depth){
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   local(...a,Math.atan2(b[1]-a[1],b[0]-a[0]),1,1,()=>{
    box(-2,-depth/2-1,len+4,depth+2,3,'#592f1a');
    box(-1,-depth/2,len+2,depth,2,'#ffca60');
    for(let k=travel%9;k<len-2;k+=9)if(k>0)line([[k,-depth*.37],[k+4,depth*.37]],'#a45e30',2);
   });
  }
  const mid=header+(rows-1)*stride/2+size*.83;
  for(let row=0;row<rows;row++){
   const y=header+row*stride+size*.83;
   for(let j=0;j<2;j++){
    const team=teams[j],face=j?-1:1,base=j?w:0;
    const players=team.slice(Math.round(row*team.length/rows),Math.round((row+1)*team.length/rows));
    if(!players.length)continue;
    const leading=j===side;
    const dy=force*(leading?.028:-.015)*size;
    const ry=y+dy,gripX=base+face*861+travel;
    braid([base,ry],[gripX,ry],size*.041);
    braid([gripX,ry],[center-face*11,mid],size*.056);
    oval(gripX,ry,size*.051,size*.051,'#eaab4e',ink,2);
    for(const [i,p] of players.entries()){
     const anchor=base+face*(444+(i-(players.length-1)*.5)*slot);
     const x=anchor+travel;
     const foot=ry+p.pose.foot/320*size;
     oval(x,foot+3,size*.39,size*.057,'#23462248');
     const lean=(leading?-1:1)*kick*.19;
     const {img,cell}=p.pose;
     local(x,ry,0,face*size/106,size/106,()=>{
      const sy=p.pose.anchor*106/320;
      function draw(){c.drawImage(img,(cell%2)*320,Math.floor(cell/2)*320,320,320,-53,-sy,106,106)}
      function limb(top,bt,angle,pivot){
       c.save();c.beginPath();c.rect(-70,top,140,bt-top);c.clip();
       c.translate(0,pivot);c.rotate(angle);c.translate(0,-pivot);
       if(angle){c.beginPath();c.rect(-70,pivot<0?-120:5,140,pivot<0?115:75);c.clip()}
       draw();c.restore();
      }
      if(Math.abs(lean)<.001)draw();
      else{limb(-110,-14.5,lean,-15);limb(-15,12,0,0);limb(11.5,75,lean*.42,12)}
     });
     if(force>.01){
      for(let n=0;n<4;n++){
       const q=clamp((dt-.13-n*.027-i*.004)/.46);
       if(!q||q===1)continue;
       c.globalAlpha=.85*(1-q);
       oval(x+dir*size*(.2+.35*q),foot-size*.13*sin(q*Math.PI),size*(.04+.04*q),size*.05,cream);
       c.globalAlpha=1;
      }
     }
     const labelY=y+size*.53;
     const active=leading&&(force>.04||finish);
     box(anchor-slot*.442,labelY,slot*.884,font*1.68,12,active?teamColors[j]:cream,active?'#ffd967':teamColors[j],4);
     text(p.name,anchor,labelY+font*.83,font,active?cream:ink,active?ink:null,3,slot*.79);
     if(active){
      const r=force*7+(finish?11:0);
      local(x+size*.29,ry-size*.69,0,r,r,()=>poly([[0,-1],[.23,-.23],[1,0],[.23,.23],[0,1],[-.23,.23],[-1,0],[-.23,-.23]],'#ffe741',cream,.13))
     }
    }
   }
  }
  braid([center-11,mid],[center+11,mid],11);
  local(center,mid,0,1,1,()=>{
   line([[0,-55],[0,8]],ink,6);
   poly([[0,-55],[42,-45],[33,-35],[43,-23],[0,-28]],'#f5314c','#812139',3);
   box(-12,-9,24,18,5,'#ffc556',ink,3);
  });
  if(finish){
   for(let i=0;i<65;i++)local((i*73+dt*59)%w,((dt-.38)*1.8+i*.097)%1*h,i+dt*6,1,1,()=>box(-6,-3,12,6,1,[red,blue,cream,'#ffd83e'][i%4]));
  }
 }
 return paint
}
// One team answer counts once, independently of class size. Individual pulls
// still use the engine's character stats, combos and first-turn rules.
function rounds(m){
 const level=TUGD.find(d=>m.df?.startsWith(d.ic));
 return level?.k||8;
}
function teamTurn(match,side,arena){
 if(!arena.isConnected||S.tug!==match)return;
 const roster=tugSide(match.t[side]);
 if(!roster.length)return;
 const k=rounds(match),old=match.teamNet||0,next=old+(side?-1:1);
 // Difference of rounded totals: no rounding drift or advantage when teams alternate.
 const distance=Math.round(next*match.max/k)-Math.round(old*match.max/k);
 match.teamTurns=(match.teamTurns||0)+1;
 match.teamNet=next;match.pos+=distance;match.n++;
 match.burst[side]=true;
 for(const st of roster){
   match.f[st.id]=1;
   match.c[st.id]=(match.c[st.id]||0)+Math.abs(distance)/roster.length;
   markJoin(st);
 }
 const won=Math.abs(match.pos)>=match.max;
 const animate=!DB.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 sHit();
 if(!won)save();
 if(!won||animate){tugScenePull={side};renderTug()}
 if(won)tugWin(animate?document.getElementById('tgArena'):null);
}
function noteGoal(){
 const list=document.querySelectorAll('#tgGoRow .dfb');
 list.forEach((button,i)=>{
  const hint=button.lastElementChild,d=TUGD[i];
  if(!d||!hint||hint.dataset.goal)return;
  hint.dataset.goal='1';
  const en=document.documentElement.lang.startsWith('en')||new URLSearchParams(location.search).get('lang')==='en';
  hint.textContent=en?'Team pulls: lead by '+d.k:'全隊拉繩需領先 '+d.k+' 次';
 });
}
// Celebration is presentation-only. The existing win dialog remains intact beneath it.
function celebrate(state){
 if(state.calm||document.getElementById('tt-party'))return;
 const winner=state.to>0?0:1, team=state.teams[winner],color=state.teamColors[winner];
 const originals=state.images||Array.from(document.querySelectorAll(winner?'#tgLB .mini-av':'#tgLA .mini-av'),
  e=>e.querySelector('.av img.chb,.av>img'));
 const pane=document.createElement('div'),film=document.createElement('canvas'),skip=document.createElement('button');
 pane.id='tt-party';pane.style.cssText='position:fixed;inset:0;z-index:2147483646;background:#10142cd9;display:grid;place-items:center;overflow:hidden;isolation:isolate';
 film.style.cssText='display:block;width:100%;max-height:100%;object-fit:contain;min-height:0';
 skip.type='button';skip.className='nb';skip.textContent=state.english?'See rewards →':'查看獎勵 →';
 skip.style.cssText='position:absolute;right:3%;bottom:4%;font-size:16px;background:#fff8df!important;color:#302039!important;border:2px solid #533825;border-radius:20px;padding:9px 18px';
 if(state.current)skip.textContent=state.english?'See results →':'查看結果 →';
 const title=state.teamNames[winner]+(state.english?' wins!':' 勝出！');
 film.setAttribute('role','img');film.setAttribute('aria-label',title);
 pane.append(film,skip);
 const room=S;
 setTimeout(()=>{
  const current=()=>room===S&&(state.current?state.current():!S.tug&&document.querySelector('#v-tug.on'));
  if(!current()||document.getElementById('tt-party'))return;
  const focus=document.activeElement;
  document.body.append(pane);
  const mobile=innerWidth<600,W=film.width=mobile?860:1600,H=film.height=mobile?1376:900;
  const g=film.getContext('2d'),cx=W/2,cy=H*.32,begin=performance.now(),r=Math.PI*2;
  const active=()=>pane.isConnected&&current();
  const close=()=>{pane.remove();if(focus?.isConnected)focus.focus({preventScroll:true});document.removeEventListener('keydown',escape,true)};
  function escape(e){if(e.key==='Escape'){e.stopPropagation();close()}}
  document.addEventListener('keydown',escape,true);skip.onclick=close;skip.focus({preventScroll:true});
  const cols=Math.max(1,Math.ceil(team.length/Math.max(1,Math.ceil(team.length/(mobile?5:10)))));
  const rows=Math.max(1,Math.ceil(team.length/cols)),step=H*.50/rows,gap=Math.min(W*.91/cols,step*.68,204);
  const palette=['#ffe558','#fff8d6','#85f7ff','#ff6da7','#ac8bff','#ff9e45'];
  const bg=g.createRadialGradient(cx,cy,30,cx,cy,H*.84);
  bg.addColorStop(0,color);bg.addColorStop(.48,'#46318b');bg.addColorStop(1,'#101535');
  const gold=g.createLinearGradient(0,-90,0,80);
  gold.addColorStop(0,'#fffbd5');gold.addColorStop(.3,'#ffdf42');gold.addColorStop(1,'#f28b18');
  g.lineCap=g.lineJoin='round';
  function label(str,x,y,font,fill,limit){
   g.textAlign='center';g.textBaseline='middle';g.font='900 '+font+'px "Microsoft JhengHei",sans-serif';
   g.strokeStyle='#341d52';g.lineWidth=Math.max(3,font*.13);g.strokeText(str,x,y+3,limit);
   g.fillStyle=fill;g.fillText(str,x,y,limit);
  }
  function cup(t){
   g.save();g.translate(cx,H*.15+7*Math.sin(t*5));g.rotate(.065*Math.sin(t*5));
   const s=Math.min(1,t*4)+.13*Math.sin(Math.min(Math.PI,t*10));g.scale(s,s);
   g.strokeStyle='#ffdf47';g.lineWidth=14;
   for(const d of [-1,1]){g.beginPath();g.moveTo(d*55,-56);g.bezierCurveTo(d*149,-87,d*95,15,d*42,8);g.stroke()}
   g.fillStyle=gold;g.fillRect(-14,13,28,60);
   g.lineWidth=5;g.strokeStyle='#a45216';g.beginPath();g.moveTo(-75,-77);g.lineTo(75,-77);g.bezierCurveTo(66,76,-66,76,-75,-77);g.fill();g.stroke();
   g.fillStyle='#ffe784';g.fillRect(-81,-83,162,13);
   g.fillStyle='#522449';g.beginPath();g.roundRect(-62,62,124,28,7);g.fill();
   g.fillStyle='#ffcb36';g.fillRect(-42,69,84,14);
   label('★',0,-26,56,'#fff6ab',79);g.restore();
  }
  function fireworks(t){
   for(let i=0;i<13;i++){
    const a=t-i*.268;if(a<0||a>1.15)continue;
    const x=W*(i%2?.69+.06*(i%4):.08+.072*(i%5)),y=H*(.11+.09*((i*7)%4));
    const rad=Math.min(190,W*.174)*(1-Math.exp(-a*3.2));
    g.globalAlpha=Math.min(1,(1.15-a)*1.5);
    for(let j=0;j<42;j++){
      const b=r*j/42+i,d=rad*(j%2?.62:1);
      g.strokeStyle=palette[(i+j%3)%6];g.lineWidth=j%2?3:5;g.beginPath();
      g.moveTo(x+Math.cos(b)*d*.8,y+Math.sin(b)*d*.8+a*a*72);
      g.lineTo(x+Math.cos(b)*d,y+Math.sin(b)*d+a*a*72);g.stroke();
    }
   }g.globalAlpha=1;
  }
  function frame(now){
   const t=(now-begin)/1000;if(t>=4.2||!active()){close();return}
   g.fillStyle=bg;g.fillRect(0,0,W,H);
   g.save();g.translate(cx,cy);g.rotate(t*.22);g.fillStyle='#fff5b81c';
   for(let i=0;i<18;i++){g.rotate(r/18);g.beginPath();g.moveTo(0,0);g.lineTo(1800,-153);g.lineTo(1800,153);g.fill()}g.restore();
   fireworks(t);cup(t);
   label(title,cx,H*.34,mobile?88:96,'#ffe668',W*.85);
   
   team.forEach((p,i)=>{
    const row=Math.floor(i/cols),n=Math.min(cols,team.length-row*cols);
    const x=cx+(i%cols-(n-1)/2)*gap,y=H*.415+step*(row+.79);
    const v=(t*1.65+i*.066)%1,jump=4*v*(1-v)*gap*.17;
    g.fillStyle='#10093373';g.beginPath();g.ellipse(x,y,.35*gap,.049*gap,0,0,r);g.fill();
    g.save();g.translate(x,y-jump);g.rotate(.09*Math.sin(r*v));
    const img=originals[i];
    if(img?.naturalWidth)g.drawImage(img,-gap*.455,-gap*1.12,gap*.91,gap*1.274);
    else if(p.pose){const a=p.pose;g.drawImage(a.img,a.cell%2*320,Math.floor(a.cell/2)*320,320,320,-gap*.49,-gap,gap*.98,gap*.98)}
    g.restore();
    label(p.name,x,y+gap*.18,Math.min(28,gap*.24),'#fff',gap*.95);
   });
   for(let i=0;i<170;i++){
    const v=(t*(.28+(i%5)*.037)+i*.167)%1;
    g.save();g.translate(((i*97)%W)+Math.sin(i+t*4)*34,v*H);g.rotate(i+t*5);
    g.fillStyle=palette[i%6];g.fillRect(-6,-3,12,6);g.restore()
   }
   requestAnimationFrame(frame);
  }
  if(DB.sound&&typeof bp==='function'){
   [523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>{
    if(active()&&DB.sound){bp(f,.18,'triangle',.085);bp(f/2,.22,'sine',.055)}
   },350+i*145));
  }
  requestAnimationFrame(frame);
 },420);
}


function boardParty(list,name,color,current){
 const images=list.map(st=>{
  const img=new Image(),src=artOf(artKey(st));
  if(src)img.src=src;
  return img;
 });
 celebrate({to:1,teams:[list.map(st=>({name:st.name}))],images,current,teamNames:[name],teamColors:[color],
  calm:matchMedia('(prefers-reduced-motion: reduce)').matches,
  english:document.documentElement.lang.startsWith('en')||new URLSearchParams(location.search).get('lang')==='en'});
}
document.addEventListener('ttt-victory',({detail:{list,team,mark}})=>{
 const ok=document.getElementById('ttt-reward-ok');
 if(ok)boardParty(list,team,mark==='X'?'#df436a':'#247bc2',()=>ok.isConnected&&ok.getClientRects().length);
});
// Only the transition caused by a legal drop counts, never a restored result.
document.addEventListener('click',e=>{
 if(!e.target.closest?.('#c4Board .c4-col'))return;
 const game=S.c4?.g;
 if(game?.ph!=='drop')return;
 queueMicrotask(()=>{
  if(game.ph!=='end'||game.draw||!game.line||S.c4?.g!==game)return;
  const w=game.win;
  boardParty(c4Mem(w),c4Nm(w),w?'#169d79':'#df436a',()=>S.c4?.g===game&&document.querySelector('#v-apple4.on .c4-res'));
 });
},true);

let paint,resize;
function mount(){
 const arena=document.getElementById('tgArena');
 if(!arena||arena.dataset.mounted||typeof tugSide!=='function'||typeof artKey!=='function'||typeof S==='undefined')return;
 const live=S.tug,match=live||previous?.match;
 if(!match||!match.t||!match.max)return;
 const teams=match.t.map(n=>tugSide(n).map(st=>({name:st.name,key:artKey(st)})));
 const buttons=['tgAllA','tgAllB'].map(id=>document.getElementById(id));
 if(buttons.some(b=>!b)||teams.some(t=>!t.length))return;
 const teamNames=match.t.map(n=>tugNm(n));
 const teamColors=buttons.map(b=>getComputedStyle(b.closest('.tugcol')).borderTopColor);
 const to=Math.max(-1,Math.min(1,match.pos/match.max));
 const from=previous?.match===match?previous.pos:to;
 const side=['A','B'].findIndex(k=>arena.querySelector('#tgActors'+k+' .tug-pulling'));
 const state={goal:rounds(match),net:match.teamNet||0,teamOnly:match.n===(match.teamTurns||0),teams,teamNames,teamColors,from,to,side,win:!live,max:match.max,title:arena.parentElement.querySelector('h3')?.textContent.trim()||'VS',
  calm:arena.classList.contains('tug-calm')||matchMedia('(prefers-reduced-motion: reduce)').matches,
  english:document.documentElement.lang.startsWith('en')||new URLSearchParams(location.search).get('lang')==='en'};
 previous={match,pos:to};
 if(live)buttons.forEach((button,i)=>{button.onclick=()=>teamTurn(match,i,arena)});
 if(state.win&&Math.abs(match.pos)>=match.max)celebrate(state);
 arena.dataset.mounted='busy';
 const people=teams.flat();
 Promise.all(people.map(p=>load(p.key))).then(images=>{
  if(!arena.isConnected)return;
  if(images.some(img=>!img)){arena.dataset.mounted='fallback';return}
  people.forEach((p,i)=>p.pose=images[i]);
  paint??=makeRenderer();
  cancelAnimationFrame(running);
  resize?.disconnect();
  const field=document.createElement('div'),screen=document.createElement('canvas'),actions=document.createElement('div');
  field.className='tt-field';actions.className='tt-actions';
  screen.setAttribute('role','img');
  screen.setAttribute('aria-label',teams.map((t,j)=>teamNames[j]+' '+t.map(p=>p.name).join(', ')).join(' / '));
  screen.dataset.teams=teams.map(t=>t.length).join(',');
  screen.dataset.keys=people.map(p=>p.key).join(',');
  screen.dataset.pull=String(side);
  field.append(screen);
  const start=performance.now();
  function frame(now){
   if(!arena.isConnected)return;
   const seconds=Math.max(0,(now-start)/1000);
   paint(screen,state,seconds);
   if(side>=0&&!state.calm&&seconds<.79)running=requestAnimationFrame(frame);
  }
  let width='';
  function fit(){
   const w=arena.clientWidth||1024;
   const top=document.querySelector('header')?.getBoundingClientRect().bottom||0;
   const dock=document.querySelector('#dock')?.getBoundingClientRect();
   const room=(dock?.height?dock.top:innerHeight)-Math.max(0,top)-actions.offsetHeight-38;
   const signature=[w,room].join(':');if(signature===width)return;width=signature;
   const n=Math.max(...teams.map(t=>t.length));
   state.mobile=w<560;
   state.rows=Math.ceil(n/(state.mobile?4:8));
   state.columns=Math.max(state.mobile?3:5,Math.ceil(n/state.rows));
   const size=Math.min(state.mobile?269:191,837/state.columns*1.01);
   const font=state.mobile?Math.min(48,size*.23):Math.min(28,size*.236);
   const virtualHeight=(state.mobile?425:332)+state.rows*Math.ceil(size*1.22+font*1.95)+68;
   field.style.maxWidth=Math.min(1440,Math.max(Math.min(state.mobile?380:630,w),Math.floor(room*1920/virtualHeight)))+'px';
   cancelAnimationFrame(running);frame(performance.now());
  }
  fit();
  buttons.forEach((button,i)=>{button.style.setProperty('--team',teamColors[i]);actions.append(button)});
  arena.append(field,actions);arena.classList.add('tt-ready');arena.dataset.mounted='ready';
  resize=new ResizeObserver(fit);resize.observe(arena);
  const dock=document.querySelector('#dock');if(dock)resize.observe(dock);
  fit();
  if(!state.win && (side>=0||state.from===state.to)){
    const header=document.querySelector('header')?.getBoundingClientRect().bottom||0;
    const rect=arena.getBoundingClientRect(),floor=dock?.getBoundingClientRect();
    if(rect.top<header||rect.bottom>(floor?.height?floor.top:innerHeight)){
     window.scrollBy({top:rect.top-Math.max(0,header)-5,behavior:'instant'});
    }
  }
 });
}
function init(){
 const view=document.getElementById('v-tug');if(!view)return;
 new MutationObserver(()=>{
   if(!view.querySelector('#tgArena')){resize?.disconnect();previous=null;noteGoal();return}
   mount();
 }).observe(view,{childList:true,subtree:true});noteGoal();mount();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

