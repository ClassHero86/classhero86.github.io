/* Versioned built-in art only. User artwork, user anchors and classroom data stay authoritative. */
(function(){
 'use strict';
 if(window.CH_CHARACTER_RESTYLE)return;
 const ids=['egg','fairy','novice',...['fl','st','bf','ic','kn','dr'].flatMap(branch=>[1,2,3,4,5].map(stage=>branch+stage))];
 const canonical=[...ids,...ids.filter(id=>id!=='egg'&&id!=='fairy').map(id=>id+'_m')];
 const expected=[...canonical,...['egg','fairy','novice'].flatMap(form=>['f','m'].flatMap(g=>[1,2,3,4].map(n=>form+'_'+g+'_'+n)))];
 const anchorKeys=['hx','hy','wx','wy','bx','by','px','py','s'];
 let mapping={},weaponGrips={},installed=false,observer=null,revision=0,refreshUI=false;
 const gearIds='h1 h1m h5 h5m h2 h4 h4m h3 h7 h6 h6m h8 h8m h9 h10 h10m h11 h11m h12 h12m h13 w1 w1m w4 w2 w3 w5 w6 w6m w7 w8 w9 w10 w11 c1 c2 c4 c5 c5m c6 c6m c7'.split(' ');
 const stock=new Map(gearIds.map(id=>[id,'gear-art-v1/'+id+'.svg?v=cbe3f1f9fe13']));
 const petStages=new Map();
 for(let n=1;n<=8;n++){
  for(const stage of 'abc'){const key='p'+n+stage;petStages.set(key,'pet-art-v1/'+key+'.svg?v=cbe3f1f9fe13');}
  stock.set('p'+n,petStages.get('p'+n+'a'));
 }
 const petKeys=new Map([...petStages].map(([key,url])=>[url,key]));
 // Anatomical feet in the 512px source art (floating pets use their lower silhouette).
 const petFeet=[426,426,449,452,452,452,451,451,451,459,459,459,451,451,451,445,445,445,452,452,452,411,411,421];
 const builtIn=id=>stock.has(id)&&!(DB.artIt&&DB.artIt[id]);
 function gripOf(id){return id==='w4'||id==='w10'?[.61,.51]:id==='w9'?[.32,.74]:[.4,.78];}
 function imageSlot(cls,source,x,y,width,pivot,z,transform=''){
  const h=width/1.4,pc=v=>(v*100).toFixed(4)+'%';
  return '<div class="eqo '+cls+'" data-ch-grip="'+pivot.join(',')+'" style="left:'+pc(x-width*pivot[0])+';top:'+pc(y-h*pivot[1])+';width:'+pc(width)+';height:'+pc(h)+';z-index:'+z+';transform-origin:'+pc(pivot[0])+' '+pc(pivot[1])+';'+transform+'"><img src="'+source+'" decoding="async" alt=""></div>';
 }
 function fittedItem(slot,id,anchor,sized){
  const source=stock.get(id),body=anchor.__chBody,head=body?.headWidth||sized.s*.62;
  if(slot==='hat'){
   const clip=id==='h1'||id==='h11';
   const width=clip?head*.53:(anchor.__chRestyleHat?.width||head*1.12);
   const x=anchor.hx-(clip?head*.32:0),y=anchor.hy-(clip&&body?(body.feet-body.top)*.025:0);
   return imageSlot('eqh',source,x,y,width,[.5,.85],3);
  }
  if(slot==='wep'){
   const handLeft=anchor.wx<.5,grip=gripOf(id);
   // The bowstring is left of its grip; turn it outwards so it clears the eyes.
   const flip=id==='w4'||id==='w10'?!handLeft:handLeft;
   return imageSlot('eqw',source,anchor.wx,anchor.wy,sized.s*.55,grip,3,'transform:rotate('+(handLeft?-9:9)+'deg)'+(flip?' scaleX(-1)':''));
  }
  const wing=['c4','c5','c7'].includes(id),join=wing?.52:.25;
  const y=body?Math.min(anchor.by,body.top+(body.feet-body.top)*.52):anchor.by;
  const width=body?Math.min(head*(wing?2.12:1.87),(body.feet-y)*1.4/(.90-join)):sized.s*(wing?1.45:1.16);
  return imageSlot('eqc',source,anchor.bx,y,width,[.5,join],0);
 }
 function fittedPet(source,x,anchor,sized){
  const key=petKeys.get(source),body=anchor.__chBody,pivot=[.5,petFeet[(Number(key[1])-1)*3+'abc'.indexOf(key[2])]/512];
  const width=body?Math.max(.16,Math.min(.40,body.headWidth*.72)):Math.max(.22,sized.s*.45);
  return imageSlot('eqp',source,x,anchor.py,width,pivot,3);
 }
 function installItems(){
  Object.assign(BASEART.artIt||(BASEART.artIt={}),Object.fromEntries(stock));
  Object.assign(BASEART.artPet||(BASEART.artPet={}),Object.fromEntries(petStages));
  // Explicit vector avatars use the same artwork in their native 100-by-140 canvas.
  for(const it of ITEMS){
   if(!stock.has(it.id))continue;
   const mounted=(icon)=>{
    const source=esc(itArtOf(it.id)),slot=it.slot;
    if(icon)return '<image href="'+source+'" width="100" height="100"/>';
    const pivot=slot==='wep'?gripOf(it.id):slot==='hat'?[.5,.85]:slot==='pet'?[.5,.9]:[.5,['c4','c5','c7'].includes(it.id)?.52:.25];
    const width={hat:43,wep:39,cape:77,pet:30}[slot],xy={hat:[50,29],wep:[76,88],cape:[50,75],pet:[83,130]}[slot];
    return '<image href="'+source+'" x="'+(xy[0]-width*pivot[0])+'" y="'+(xy[1]-width*pivot[1])+'" width="'+width+'" height="'+width+'"/>';
   };
   it.ic=()=>mounted(true);it.on=()=>mounted(false);
  }
 }

 const originals={};
 const fingerprints=new Map(),gripFallbacks=new Set();
 function fingerprint(value){if(fingerprints.has(value))return fingerprints.get(value);let hash=2166136261;for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);const result=(hash>>>0).toString(16).padStart(8,'0');fingerprints.set(value,result);return result;}
 function weaponLayer(html,anchor,id){
  const meta=weaponGrips[id],source=BASEART.artIt&&BASEART.artIt[id];if(!meta||!source||(DB.artIt&&DB.artIt[id]))return html;
  if(meta.uriLength!==source.length||meta.uriFingerprint!==fingerprint(source)){gripFallbacks.add(id);return html;}
  const template=document.createElement('template');template.innerHTML=html;const box=template.content.querySelector('.eqw'),image=box?.querySelector('img');if(!box||!image)return html;
  const grip=image.getAttribute('src')===source?meta.raw:meta.trimmed;
  const width=Math.max(.2,Math.min(1,+anchor.s||.62))*.5;
  box.style.left=((anchor.wx-grip[0]*width)*100)+'%';box.style.top=((anchor.wy-grip[1]*width/1.4)*100)+'%';
  box.style.transformOrigin=(grip[0]*100)+'% '+(grip[1]*100)+'%';box.dataset.chGrip=grip.join(',');
  return template.innerHTML;
 }
 function customAnchor(key){return !!(DB.anch&&(DB.anch[key]||(/^novice_[fm]_[1-4]$/.test(key)&&DB.anch.novice)||(/_m$/.test(key)&&!CHARANCH[key]&&DB.anch[key.slice(0,-2)])));}
 function install(){
  if(typeof BASEART==='undefined'||typeof anchOf!=='function'||typeof eqLayer!=='function'||typeof DB==='undefined'||!DB)return false;
  if(!installed){
   installItems();
   const priorAnchor=anchOf,priorLayer=eqLayer;
   anchOf=function(key){const base=priorAnchor.apply(this,arguments),entry=mapping[key];if(!entry||(DB.art&&DB.art[key])||customAnchor(key))return base;return {...base,...entry.anchor,__chRestyle:true,__chBody:entry.body,__chRestyleSlots:entry.slotScale||null,__chRestyleHat:entry.hatFit||null};};
   eqLayer=function(anchor,parts){
    if(!anchor)return priorLayer.apply(this,arguments);const slots=anchor.__chRestyleSlots||{};
    let result='';
    for(const [slot,keys] of [['cape',['cape']],['hat',['hat']],['wep',['wep']],['pet',['pet','petSrc','pet2']]]){
     const selected={};for(const key of keys)if(parts[key])selected[key]=parts[key];
     if(!Object.keys(selected).length)continue;
     const sized={...anchor,s:slots[slot]??anchor.s};
     if(slot==='pet'){
      const source=selected.petSrc||(builtIn(selected.pet)?stock.get(selected.pet):null);
      if(petKeys.has(source)){result+=fittedPet(source,anchor.px,anchor,sized);delete selected.petSrc;delete selected.pet;}
      if(builtIn(selected.pet2)){result+=fittedPet(stock.get(selected.pet2),1-anchor.px,anchor,sized);delete selected.pet2;}
      if(!Object.keys(selected).length)continue;
     }else if(builtIn(selected[slot])){result+=fittedItem(slot,selected[slot],anchor,sized);continue;}
     let html=priorLayer.call(this,sized,selected);if(slot==='wep')html=weaponLayer(html,sized,selected.wep);result+=html;
    }
    return result;
   };
   installed=true;
  }
  for(const [key,old] of Object.entries(originals))BASEART.art[key]=old;
  for(const [key,entry] of Object.entries(mapping)){if(!(key in originals))originals[key]=BASEART.art[key]||'';BASEART.art[key]=entry.src;}
  observer?.disconnect();observer=null;
  if(refreshUI&&typeof render==='function'&&typeof S!=='undefined'&&S)requestAnimationFrame(()=>render());
  return true;
 }
 function apply(data,options={}){
  if(!data||data.version!==1||!data.characters||typeof data.characters!=='object')throw new Error('Invalid character art manifest');
  // Accept the previous explicit 64-map during cache rollover; new maps require all 88 identities.
  const required=data.count===64?canonical:expected;
  const keys=Object.keys(data.characters);if(!options.preview&&(keys.length!==required.length||required.some(id=>!keys.includes(id))))throw new Error('A complete '+required.length+'-character manifest is required');
  const next={};
  for(const key of keys){
   if(!expected.includes(key))throw new Error('Unknown character key: '+key);
   const entry=data.characters[key];if(!entry||typeof entry.src!=='string')throw new Error('Missing character image: '+key);
   const source=new URL(entry.src,options.baseURL||document.baseURI);if(source.origin!==location.origin)throw new Error('Character assets must share the app origin');
   if(!options.preview&&!/^character-art-v1\/[a-z0-9_]+\.(?:png|webp)(?:\?v=[a-f0-9]+)?$/.test(entry.src))throw new Error('Unexpected versioned image path: '+key);
   const anchor=entry.anchor||{};
   for(const field of anchorKeys){if(options.preview&&anchor[field]===undefined)continue;if(/^(egg|fairy)(?:_[fm]_[1-4])?$/.test(key)&&!['px','py','s'].includes(field)&&anchor[field]===undefined)continue;const value=anchor[field];if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1)throw new Error('Invalid '+field+' for '+key);}
   const slotScale=entry.slotScale||null;if(slotScale)for(const [slot,value] of Object.entries(slotScale))if(!['hat','wep','cape','pet'].includes(slot)||typeof value!=='number'||!Number.isFinite(value)||value<.2||value>1)throw new Error('Invalid equipment scale: '+key+'/'+slot);
   const hatFit=entry.hatFit||null;if(hatFit&&[hatFit.width,hatFit.baseY].some(value=>typeof value!=='number'||!Number.isFinite(value)||value<=0||value>1))throw new Error('Invalid wearable hat fit');
   next[key]={src:source.href,anchor,slotScale,hatFit,body:entry.body};
  }
  const nextGrips=data.weaponGrips||{};for(const [id,meta] of Object.entries(nextGrips)){if(!/^w\d+m?$/.test(id)||!meta||typeof meta.uriFingerprint!=='string'||typeof meta.uriLength!=='number')throw new Error('Invalid weapon metadata');for(const pair of [meta.raw,meta.trimmed])if(!Array.isArray(pair)||pair.length!==2||pair.some(value=>typeof value!=='number'||!Number.isFinite(value)||value<0||value>1))throw new Error('Invalid weapon grip');}
  mapping=next;weaponGrips=nextGrips;revision++;refreshUI=!options.preview;
  if(!install()&&!observer){observer=new MutationObserver(()=>install());observer.observe(document.documentElement,{childList:true,subtree:true});}
  return {installed,count:keys.length,revision};
 }
 window.CH_CHARACTER_RESTYLE={apply,status:()=>({installed,count:Object.keys(mapping).length,revision,gripFallbacks:[...gripFallbacks]})};
 if(window.CH_CHARACTER_ART_V1)apply(window.CH_CHARACTER_ART_V1);
})();
