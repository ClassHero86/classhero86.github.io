/* Versioned built-in art only. User artwork, user anchors and classroom data stay authoritative. */
(function(){
 'use strict';
 if(window.CH_CHARACTER_RESTYLE)return;
 const ids=['egg','fairy','novice',...['fl','st','bf','ic','kn','dr'].flatMap(branch=>[1,2,3,4,5].map(stage=>branch+stage))];
 const canonical=[...ids,...ids.filter(id=>id!=='egg'&&id!=='fairy').map(id=>id+'_m')];
 const expected=[...canonical,...['egg','fairy','novice'].flatMap(form=>['f','m'].flatMap(g=>[1,2,3,4].map(n=>form+'_'+g+'_'+n)))];
 const anchorKeys=['hx','hy','wx','wy','bx','by','px','py','s'];
 let mapping={},weaponGrips={},installed=false,observer=null,revision=0,refreshUI=false;
 const originals={};
 const wearableHats=new Set(['h2','h5','h8','h10','h4m','h5m','h8m','h10m','h12m']);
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
   Object.assign(BASEART.artIt,{"c1":"character-equipment-v1/c1.webp?v=f5f5e0af5de5215b3d2","c2":"character-equipment-v1/c2.webp?v=abcd653808e5215b3d2","c4":"character-equipment-v1/c4.webp?v=2566d6a53135215b3d2","c5":"character-equipment-v1/c5.webp?v=ac0d305e440e215b3d2","c5m":"character-equipment-v1/c5m.webp?v=9811296d7d08215b3d2","c6":"character-equipment-v1/c6.webp?v=d79d4417afc7215b3d2","c6m":"character-equipment-v1/c6m.webp?v=b5e0a03f391e215b3d2","c7":"character-equipment-v1/c7.webp?v=f2b5c0111d32215b3d2","h1":"character-equipment-v1/h1.webp?v=e23f3d4089ab215b3d2","h10":"character-equipment-v1/h10.webp?v=6519ae6eb304215b3d2","h10m":"character-equipment-v1/h10m.webp?v=117dd78b2eb6215b3d2","h11":"character-equipment-v1/h11.webp?v=d837f2ec994d215b3d2","h11m":"character-equipment-v1/h11m.webp?v=b403300337e9215b3d2","h12":"character-equipment-v1/h12.webp?v=6cf01cad24b9215b3d2","h12m":"character-equipment-v1/h12m.webp?v=29372f2d68b0215b3d2","h13":"character-equipment-v1/h13.webp?v=46ce4ea9590e215b3d2","h1m":"character-equipment-v1/h1m.webp?v=448ec73090ed215b3d2","h2":"character-equipment-v1/h2.webp?v=44211342d4d0215b3d2","h3":"character-equipment-v1/h3.webp?v=b862a12f5318215b3d2","h4":"character-equipment-v1/h4.webp?v=2d16f9ed2d87215b3d2","h4m":"character-equipment-v1/h4m.webp?v=d8a0ed20556d215b3d2","h5":"character-equipment-v1/h5.webp?v=c2b37b3f00d8215b3d2","h5m":"character-equipment-v1/h5m.webp?v=44fdbf68ad85215b3d2","h6":"character-equipment-v1/h6.webp?v=1b79feca7c4f215b3d2","h6m":"character-equipment-v1/h6m.webp?v=15681b99c82d215b3d2","h7":"character-equipment-v1/h7.webp?v=f9353518e11b215b3d2","h8":"character-equipment-v1/h8.webp?v=7cdd40359f50215b3d2","h8m":"character-equipment-v1/h8m.webp?v=68157f88bddd215b3d2","h9":"character-equipment-v1/h9.webp?v=81d6e416eae8215b3d2","p1":"character-equipment-v1/p1.webp?v=51df4a018126215b3d2","p2":"character-equipment-v1/p2.webp?v=b75c3f1b0745215b3d2","p3":"character-equipment-v1/p3.webp?v=d48a4cdaee62215b3d2","p4":"character-equipment-v1/p4.webp?v=2f501603cd4a215b3d2","p5":"character-equipment-v1/p5.webp?v=c874757b8e52215b3d2","p6":"character-equipment-v1/p6.webp?v=8cb80641257a215b3d2","p7":"character-equipment-v1/p7.webp?v=14835c4c5421215b3d2","p8":"character-equipment-v1/p8.webp?v=bb8b69affc5f215b3d2","w1":"character-equipment-v1/w1.webp?v=6deb978bbdd5215b3d2","w10":"character-equipment-v1/w10.webp?v=39059ad9d06b215b3d2","w11":"character-equipment-v1/w11.webp?v=b6f1e3155b42215b3d2","w1m":"character-equipment-v1/w1m.webp?v=1a023166df4c215b3d2","w2":"character-equipment-v1/w2.webp?v=e8db76a00f2f215b3d2","w3":"character-equipment-v1/w3.webp?v=39c3c8e5e58d215b3d2","w4":"character-equipment-v1/w4.webp?v=fb3d4a462e21215b3d2","w5":"character-equipment-v1/w5.webp?v=4e461e78b60b215b3d2","w6":"character-equipment-v1/w6.webp?v=f9e8d4bd8330215b3d2","w6m":"character-equipment-v1/w6m.webp?v=f163fddc74e9215b3d2","w7":"character-equipment-v1/w7.webp?v=f16e2eeb09ca215b3d2","w8":"character-equipment-v1/w8.webp?v=e0748fe4ed03215b3d2","w9":"character-equipment-v1/w9.webp?v=e8bebdf19b8e215b3d2"});
   Object.assign(BASEART.artPet,{"p1a":"character-equipment-v1/p1a.webp?v=0322c4eaf7f2215b3d2","p1b":"character-equipment-v1/p1b.webp?v=3e3e0ed45ea1215b3d2","p1c":"character-equipment-v1/p1c.webp?v=19e5b49c011d215b3d2","p2a":"character-equipment-v1/p2a.webp?v=46c64eb7e9a2215b3d2","p2b":"character-equipment-v1/p2b.webp?v=6c99bde849aa215b3d2","p2c":"character-equipment-v1/p2c.webp?v=3292c668c163215b3d2","p3a":"character-equipment-v1/p3a.webp?v=b61ebc312da6215b3d2","p3b":"character-equipment-v1/p3b.webp?v=5d349b4d210b215b3d2","p3c":"character-equipment-v1/p3c.webp?v=7a6e7bdfb599215b3d2","p4a":"character-equipment-v1/p4a.webp?v=16df52343646215b3d2","p4b":"character-equipment-v1/p4b.webp?v=8d86881d8717215b3d2","p4c":"character-equipment-v1/p4c.webp?v=af6c738ec9dc215b3d2","p5a":"character-equipment-v1/p5a.webp?v=efc9b5cffcfd215b3d2","p5b":"character-equipment-v1/p5b.webp?v=e82caedfac87215b3d2","p5c":"character-equipment-v1/p5c.webp?v=09631fe039dc215b3d2","p6a":"character-equipment-v1/p6a.webp?v=29e92e196754215b3d2","p6b":"character-equipment-v1/p6b.webp?v=858e94753feb215b3d2","p6c":"character-equipment-v1/p6c.webp?v=bb2afc443f41215b3d2","p7a":"character-equipment-v1/p7a.webp?v=fbb58f4e7436215b3d2","p7b":"character-equipment-v1/p7b.webp?v=bd33c13ed459215b3d2","p7c":"character-equipment-v1/p7c.webp?v=634b5ac1459c215b3d2","p8a":"character-equipment-v1/p8a.webp?v=d925d6feefcb215b3d2","p8b":"character-equipment-v1/p8b.webp?v=114f69bd58d2215b3d2","p8c":"character-equipment-v1/p8c.webp?v=de295728f32a215b3d2"});
   const priorAnchor=anchOf,priorLayer=eqLayer;
   anchOf=function(key){const base=priorAnchor.apply(this,arguments),entry=mapping[key];if(!entry||(DB.art&&DB.art[key])||customAnchor(key))return base;return {...base,...entry.anchor,__chRestyle:true,__chRestyleSlots:entry.slotScale||null,__chRestyleHat:entry.hatFit||null};};
   eqLayer=function(anchor,parts){
    if(!anchor||!anchor.__chRestyle)return priorLayer.apply(this,arguments);const slots=anchor.__chRestyleSlots||{};
    let result='';
    for(const [slot,keys] of [['cape',['cape']],['hat',['hat']],['wep',['wep']],['pet',['pet','petSrc','pet2']]]){
     const selected={};for(const key of keys)if(parts[key])selected[key]=parts[key];
     if(Object.keys(selected).length){const sized={...anchor,s:slots[slot]??anchor.s};if(slot==='hat'&&anchor.__chRestyleHat&&wearableHats.has(selected.hat)&&!(DB.artIt&&DB.artIt[selected.hat])){sized.s=anchor.__chRestyleHat.width/.62;sized.hy=anchor.__chRestyleHat.baseY;}let html=priorLayer.call(this,sized,selected);if(slot==='wep')html=weaponLayer(html,sized,selected.wep);result+=html;}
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
   next[key]={src:source.href,anchor,slotScale,hatFit};
  }
  const nextGrips=data.weaponGrips||{};for(const [id,meta] of Object.entries(nextGrips)){if(!/^w\d+m?$/.test(id)||!meta||typeof meta.uriFingerprint!=='string'||typeof meta.uriLength!=='number')throw new Error('Invalid weapon metadata');for(const pair of [meta.raw,meta.trimmed])if(!Array.isArray(pair)||pair.length!==2||pair.some(value=>typeof value!=='number'||!Number.isFinite(value)||value<0||value>1))throw new Error('Invalid weapon grip');}
  mapping=next;weaponGrips=nextGrips;revision++;refreshUI=!options.preview;
  if(!install()&&!observer){observer=new MutationObserver(()=>install());observer.observe(document.documentElement,{childList:true,subtree:true});}
  return {installed,count:keys.length,revision};
 }
 window.CH_CHARACTER_RESTYLE={apply,status:()=>({installed,count:Object.keys(mapping).length,revision,gripFallbacks:[...gripFallbacks]})};
 if(window.CH_CHARACTER_ART_V1)apply(window.CH_CHARACTER_ART_V1);
})();
