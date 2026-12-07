// The level screen's menu, in the manner of Dungeon Keeper: the minimap on top, resources, tabs (overview, buildings, spells, traps, creatures), a grid of tiles
// and a strip with the explanation of what is hovered or selected. Events fall in as icons and pile up next to the menu; a click on one shows where and what.
// Tiles are plain buttons (the old ids and classes stay, so the game logic does not care); this file only draws and wires the looks.
const UI_HINTS={
  storage:['Lagerraum','Hier lagern Gold, Erz und Eisen. Imps bringen alles hierher.'],
  dormitory:['Schlafsaal','Betten für die Kreaturen: wer ausgeschlafen ist, arbeitet besser.'],
  library:['Bibliothek','Warlocks erforschen hier Ideen: neue Räume und Zauber.'],
  hatchery:['Hühnerfarm','Hühner sind das Futter für die Kreaturen.'],
  bridge:['Brücke','Eine Brücke über Wasser oder Lava. Erst erforscht, dann bauen.'],
  smelter:['Schmelze','Schmilzt Erz und alte Ausrüstung zu Barren.'],
  forge:['Schmiede','Schmiedet aus Barren Waffen, Rüstungen und Schilde.'],
  arena:['Arena','Kreaturen kämpfen hier gegeneinander und lernen dabei.'],
  prison:['Gefängnis','Hier sitzen gefangene Helden.'],
  armory:['Rüstkammer','Lager nur für Ausrüstung. Kreaturen holen sich, was sie mögen.'],
  tavern:['Taverne','Kreaturen entspannen sich hier und werden zufriedener.'],
  graveyard:['Friedhof','Hier ruhen die Gefallenen.'],
  guardpost:['Wachposten','Wer hier angestellt ist, bewacht den Posten und greift Eindringlinge an.'],
  training:['Trainingskammer','Kreaturen üben hier und sammeln Erfahrung.'],
  temple:['Tempel','Ein Ort der Andacht für die Kreaturen.'],
  bathhouse:['Badehaus','Ein Imp heizt den Ofen ein; im warmen Bad erholen sich die Kreaturen, heilen und werden zufriedener.'],
  retreat:['Rückzug','Teleportiert deine Kreaturen in Reichweite 3 in den Thronsaal. Wartezeit 300 Ticks. Wirkt überall, auch im Feindgebiet.'],
  banner:['Banner','Pflanzt für 200 Gold einen Banner auf gesehenen Boden. Kreaturen, die kämpfen wollen, laufen hin und greifen unterwegs alles an. Im Weltportal ist er der letzte Angriff. Ein Klick auf den Banner holt ihn ein.'],
  berserk:['Berserk','Betroffene Kreaturen in Reichweite 2 kämpfen bis in den Tod und ziehen sich nicht zurück. Wartezeit 200 Ticks. Stehen Feinde im Thronsaal, werden alle Imps von selbst berserk. Wirkt nur auf eigene Kreaturen, dafür überall.'],
  demolish:['Abreißen','Reißt einen Raum ab. Die Kosten werden voll erstattet.'],
  summon:['Imp beschwören','Ein neuer Imp gräbt, baut und trägt. Jeder weitere kostet mehr.'],
  pick:['Aufheben','Hebt eigene Imps und Kreaturen, Bewusstlose oder Leichen auf und setzt sie anderswo ab. Eigene Kreaturen überall, alles andere und das Absetzen nur auf eigenem oder neutralem Boden.'],
  possess:['Besessenheit','Übernimm ein Wesen und steuere es selbst, auch in der Ich-Perspektive.']
};
function uiTab(name){
  document.querySelectorAll('.dkPane').forEach(p=>{ p.hidden=(p.id!=='menu-'+name); });
  document.querySelectorAll('.dkTab').forEach(b=>b.classList.toggle('active',b.dataset.menu===name));
  if(name==='creatures' && typeof renderCreatureList==='function') renderCreatureList();
}
// the hover text of a tile (what it is, what it costs) in the strip at the foot of the menu
function uiHintWire(){
  const box=document.getElementById('dkHint'); if(!box) return;
  document.querySelectorAll('.tile[data-hint]').forEach(b=>{
    const h=UI_HINTS[b.dataset.hint]; if(!h) return;
    const show=()=>{ const cost=b.querySelector('.tc'); box.innerHTML=`<b>${h[0]}</b>${cost&&cost.textContent?` · <span>${cost.textContent}</span>${b.dataset.room&&cost.textContent==='100'?' <span>Gold je Kachel</span>':''}`:''}<br>${h[1]}`; box.hidden=false; };
    b.addEventListener('mouseenter',show); b.addEventListener('focus',show);
    b.addEventListener('mouseleave',()=>{ box.hidden=true; }); b.addEventListener('blur',()=>{ box.hidden=true; });
  });
}
// ---- events as falling icons ----
const UI_EVENT_KINDS=[
  [/aufgestiegen/i,'evLevel','Stufenaufstieg'], [/gefallen|stirbt|getötet|niedergestreckt|verhungert|gestorben/i,'evDeath','Tod'], [/eingedrungen|Welle|Helden|Angriff|Held/i,'evDanger','Gefahr'],
  [/Lager ist voll|nicht mehr eingelagert/i,'evFull','Lager voll'], [/Bau|gebaut|fertiggestellt/i,'evBuild','Bau'], [/Grabaufgaben|gegraben|vorgegraben/i,'evDig','Graben'],
  [/Gold|Lohn|Beute/i,'evGold','Gold'], [/Idee|erforscht|Forschung/i,'evIdea','Idee'], [/Debug/i,'evDebug','Debug']
];
const uiEventKind=msg=>{ for(const [re,ic,name] of UI_EVENT_KINDS) if(re.test(msg)) return { ic, name }; return { ic:'evMessage', name:'Meldung' }; };
const uiSeenEvents=new Set(); let uiEventDismissed=new Set();
function uiRenderEvents(){
  const box=document.getElementById('eventStack'); if(!box||typeof state==='undefined'||!state) return;
  const list=(state.eventLog||[]).filter(e=>!uiEventDismissed.has(e.id)&&state.tickCount-e.tick<1500).slice(0,9);      // the newest at the bottom of the pile
  const keep=new Set(list.map(e=>e.id));
  [...box.children].forEach(el=>{ if(!keep.has(+el.dataset.id)) el.remove(); });
  list.slice().reverse().forEach(e=>{
    let el=box.querySelector(`[data-id="${e.id}"]`);
    const k=uiEventKind(e.msg);
    if(!el){
      el=document.createElement('button'); el.className='evIcon'; el.dataset.id=e.id; el.innerHTML=`${uiIconImg(k.ic,3)}<i></i>`;
      el.addEventListener('click',()=>uiOpenEvent(e.id));
      if(!uiSeenEvents.has(e.id)){ uiSeenEvents.add(e.id); el.classList.add('drop'); }
      box.appendChild(el);
    }
    el.title=Tr(e.msg)+(e.n>1?`  ×${e.n}`:'');       // (the message translated first, then the count: the message with the count fitted no pattern)
    const badge=el.querySelector('i'); badge.textContent=e.n>1?e.n:'';
  });
  // order: the newest on top of the pile, the oldest at the bottom
  [...box.children].sort((a,b)=>+b.dataset.id-+a.dataset.id).forEach(el=>box.appendChild(el));
}
// a message unfolded: kind, how often, how long ago, the whole text; look (jump there), dismiss, page to older or newer ones
let uiEvOpen=null;
function uiEventList(){ return (state.eventLog||[]).filter(e=>!uiEventDismissed.has(e.id)); }
function uiOpenEvent(id){
  const panel=document.getElementById('evPanel'); if(!panel||!state) return;
  const e=(state.eventLog||[]).find(e=>e.id===id); if(!e){ panel.hidden=true; uiEvOpen=null; return; }
  uiEvOpen=id; const k=uiEventKind(e.msg), ago=Math.max(0,Math.round((state.tickCount-e.tick)*0.35));
  panel.querySelector('.evPic').innerHTML=uiIconImg(k.ic,2);
  panel.querySelector('.evName').textContent=k.name;
  panel.querySelector('.evMeta').textContent=(e.n>1?`${e.n}× · `:'')+(ago<2?'gerade eben':`vor ${ago} s`);
  panel.querySelector('.evText').textContent=e.msg;
  const list=uiEventList(), i=list.findIndex(x=>x.id===id);
  panel.querySelector('.evPrev').disabled=i<0||i>=list.length-1; panel.querySelector('.evNext').disabled=i<=0;
  panel.querySelector('.evEye').disabled=!(e.x>=0&&e.y>=0);
  panel.hidden=false;
  document.querySelectorAll('#eventStack .evIcon').forEach(b=>b.classList.toggle('open',+b.dataset.id===id));
}
function uiDismissEvent(id){
  uiEventDismissed.add(id); const el=document.querySelector(`#eventStack [data-id="${id}"]`); if(el){ el.classList.add('gone'); setTimeout(()=>el.remove(),200); }
  const list=uiEventList(); if(list.length) uiOpenEvent(list[0].id); else { document.getElementById('evPanel').hidden=true; uiEvOpen=null; }
}
(()=>{ const panel=document.getElementById('evPanel'); if(!panel) return;
  panel.querySelector('.evX').addEventListener('click',()=>{ panel.hidden=true; uiEvOpen=null; document.querySelectorAll('#eventStack .evIcon.open').forEach(b=>b.classList.remove('open')); });
  panel.querySelector('.evEye').addEventListener('click',()=>{ const e=(state.eventLog||[]).find(e=>e.id===uiEvOpen); if(e) jumpCameraTo(e.x,e.y); });
  panel.querySelector('.evOk').addEventListener('click',()=>{ if(uiEvOpen!=null) uiDismissEvent(uiEvOpen); });
  const page=d=>{ const list=uiEventList(), i=list.findIndex(x=>x.id===uiEvOpen), n=list[i+d]; if(n) uiOpenEvent(n.id); };
  panel.querySelector('.evPrev').addEventListener('click',()=>page(1)); panel.querySelector('.evNext').addEventListener('click',()=>page(-1));
})();
// ---- creatures as portraits ----
// A kind drawn with an SVG figure shows one of its own (sample: a member of the group), pixel-scaled like in the world; the legacy pixel sprite only for kinds without one
const UI_PORTRAITS=new Map();
function uiPortrait(kind,size,sample){
  const c=document.createElement('canvas'); c.width=c.height=size; c.className='portrait';
  if(sample&&typeof SvgFigures!=='undefined'&&SvgFigures.active(kind)){
    try{ const extra=kind==='imp'?null:(typeof ZOO!=='undefined'&&ZOO[kind]&&ZOO[kind].humanoid?equipLook(sample):undefined), key=kind+'|'+(sample.id||0)+'|'+JSON.stringify(extra||null)+'|'+size;
      let src=UI_PORTRAITS.get(key); if(!src){ src=SvgFigures.iconCanvas(sample,extra,size*2); UI_PORTRAITS.set(key,src); if(UI_PORTRAITS.size>200) UI_PORTRAITS.delete(UI_PORTRAITS.keys().next().value); }
      const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.drawImage(src,0,0,size,size); return c; }catch(e){ /* no picture: the fallback below */ }
  }
  try{ const cv=spriteCell(spriteCanvas(kind,0,true,true)); const g=c.getContext('2d'); g.imageSmoothingEnabled=false; const s=Math.min(size/cv.width,size/cv.height); g.drawImage(cv,(size-cv.width*s)/2,(size-cv.height*s)/2,cv.width*s,cv.height*s); }catch(e){ const g=c.getContext('2d'); g.font=(size*0.7)+'px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText((SPECIES[kind]||{}).icon||'❔',size/2,size/2); }
  return c;
}

uiHintWire(); uiTab('info');

// ---- item pictures (user, December 2026: "icons sollen aussehen wie das objekt tatsächlich in der spielwelt"): drawn by the code that draws the item at a
// figure (Rig3D.item, svg-rig.js; its look from gearLookOf, game/18-render2d.js): the weapon as in the hand, the shield's face, the armour as a man wears it ----
const ITEM_TIER_COLOR={ crude:'#7a6a58', plain:'#cfc3a8', fine:'#4a8ad8', epic:'#b060e0' };
const ITEM_ICON_CACHE=new Map(), ITEM_PIC_CACHE=new Map();
const itemArtReady=()=>typeof Rig3D!=='undefined'&&!!Rig3D.item&&typeof gearLookOf==='function';       // (the figures' code loads after this file)
const itemIconKey=(inst,px)=>inst.id+'|'+instSeed(inst)+'|'+(inst.pp?JSON.stringify(inst.pp):'')+'|'+(inst.mk||'')+'|'+(inst.pf?JSON.stringify(inst.pf):'')+'|'+px;       // (the maker and forms chosen by hand change the look too)
// the bare picture of one item as a canvas of `px` pixels a side; null if there is no art. view: 'up' a weapon with its head straight up, 'back' a shield
// from behind (both as the first person holds them), otherwise as the inventory shows it
function itemIconCanvas(v,px,view){ const inst=asInstance(v); return itemArtReady()&&instDef(inst)?Rig3D.item(gearLookOf(inst),px,view==='up'?{ upright:true }:(view==='back'?{ back:true }:undefined)):null; }
// the same, kept: the one canvas for each item and size (the world draws it every frame, the 3D view keeps a texture per canvas)
function itemPicture(v,px,view){
  const inst=asInstance(v), key=itemIconKey(inst,px)+(view?'|'+view:''); if(ITEM_PIC_CACHE.has(key)) return ITEM_PIC_CACHE.get(key);
  if(!itemArtReady()) return null;
  const cv=itemIconCanvas(inst,px,view); if(cv) cv._svg=true;       // (read smoothly, like the figures)
  ITEM_PIC_CACHE.set(key,cv);
  if(ITEM_PIC_CACHE.size>400){ const old=ITEM_PIC_CACHE.keys().next().value, oc=ITEM_PIC_CACHE.get(old); ITEM_PIC_CACHE.delete(old); if(oc&&typeof VIEW3D_ALL!=='undefined') VIEW3D_ALL.forEach(v=>v.dropCanvas&&v.dropCanvas(oc)); }       // (the oldest goes, and its texture with it)
  return cv;
}
function itemIconURL(v,px){
  const inst=asInstance(v), key=itemIconKey(inst,px);
  if(ITEM_ICON_CACHE.has(key)) return ITEM_ICON_CACHE.get(key);
  if(!itemArtReady()) return '';       // (not kept: asked again once the figures' code is there)
  let url=''; try{ const cv=itemIconCanvas(inst,px); url=cv?cv.toDataURL():''; }catch(e){ if(DEV) throw e; /* no picture: the fallback */ }
  ITEM_ICON_CACHE.set(key,url); return url;
}
const itemTierColor=v=>ITEM_TIER_COLOR[(instDef(v)||{}).tier]||ITEM_TIER_COLOR.plain;

// the tiles and tabs wear the game's own pixel icons (icons.js) instead of emoji
function uiIconsWire(){
  document.querySelectorAll('.tile[data-hint]').forEach(b=>{ const id=b.dataset.hint, sp=b.querySelector('.ti'); if(sp&&UI_ICON_SHAPES[id]){ const im=document.createElement('img'); im.className='ti pxIcon'; im.src=uiIconURL(id,2); im.alt=''; sp.replaceWith(im); } });
  const tabs={ info:'info', rooms:'tabRooms', spells:'tabSpells', traps:'tabTraps', creatures:'tabCreatures' };
  document.querySelectorAll('.dkTab').forEach(b=>{ const id=tabs[b.dataset.menu]; if(id) b.innerHTML=uiIconImg(id,2); });
}
uiIconsWire();
