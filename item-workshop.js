// The figure workshop's objects (docs/design.md, "Die Figuren-Werkstatt"): every object as the game makes and draws it, with controls like the
// creatures' (the user, December 2026: "generell sollte die werkstatt mächtig sein und alle objekte darstellen können"; weapons and armour "so wie
// sie im spiel vorkommen, mit reglern wie bei den kreaturen"; and the potions). It draws through the game's own code: the item table and the parts of
// a weapon (game/05-items.js, TOOLGEN in sprites.js), the picture of a piece as the figures draw it (itemPicture, ui-panel.js; Rig3D.item), a creature in its
// gear as the level draws it (equipLook, SvgFigures.canvasFor), the props (spriteCanvas) and the potions (potion-look.js). Nothing here changes a game.
// A kind of object is one row of TYPES (its name, its controls); a new kind of object is a new row there and its pictures below.
const ItemWorkshop=(()=>{
  const CSS=`
.itemw-stage{ display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr); gap:10px }
@media (max-width:760px){ .itemw-stage{ grid-template-columns:minmax(0,1fr) } }
.itemw-pane{ margin:0; position:relative; border:1px solid var(--line); border-radius:6px; overflow:hidden; aspect-ratio:1/1; background:#120d0a }
.itemw-pane canvas{ position:absolute; inset:0; width:100%; height:100%; display:block }
.itemw-pane figcaption{ position:absolute; left:8px; top:6px; right:8px; color:var(--mute); font-size:12px; letter-spacing:0.04em; text-transform:uppercase; pointer-events:none }
.itemw-side{ display:flex; flex-direction:column; gap:8px; min-width:0 }
.itemw-info{ margin:0; white-space:pre-wrap; font:13px/1.5 "Inter",system-ui,sans-serif; color:var(--ink); background:var(--panel); border:1px solid var(--line); border-radius:6px; padding:10px 12px; overflow:auto; flex:1 }
.itemw-live{ margin:0; color:var(--mute); font-size:12px; font-variant-numeric:tabular-nums; min-height:1.4em }
.itemw-types button{ min-width:7em }
.orkv-row output{ color:var(--ink); font-size:13px; min-width:5.5em; font-variant-numeric:tabular-nums }
.itemw input[type=number]{ font:inherit; color:var(--ink); background:var(--panel); border:1px solid var(--line); border-radius:4px; padding:4px 6px }
.itemw-icons canvas{ background:#2a201a }`;
  const TYPES=[['weapon','Waffe'],['shield','Schild'],['armor','Rüstung'],['potion','Trank'],['prop','Einrichtung']];
  const MAT_NAME={ '':'nach Güte', bronze:'Bronze', eisen:'Eisen', stahl:'Stahl', schwarz:'Geschwärzt' };
  const SHAFT_NAME={ wood:'Holz', bone:'Knochen', iron:'Eisen' }, POMMEL_NAME=['kein Knauf','Knauf','großer Knauf'], HELM_NAME=['schlicht','Kamm','Hörner'];
  const MOTION_NAME={ stand:'steht', walk:'geht auf und ab', run:'rennt auf und ab' }, MOTION_SPEED={ stand:0, walk:1.4, run:3.2 };       // (body heights a second)
  const PROP_NAME={ bed:'Bett', throne:'Thron', candle:'Kerze', shelf:'Regal', book:'Buch', fire:'Feuerstelle', furnace:'Schmelzofen', kiln:'Brennofen', bellows:'Blasebalg', anvil:'Amboss', bench:'Bank', trough:'Futtertrog', grain:'Korn', chicken:'Huhn', chick:'Küken', torch:'Fackel', flame:'Flamme', pelt:'Fell', dummy:'Übungspuppe', altar:'Altar', barrel:'Fass', tomb:'Grab', banner:'Banner', excalibur:'Schwert im Stein', roundtable:'Runder Tisch', coin:'Gold', ore:'Erz', bloom:'Luppe, glühend', bloomcool:'Luppe, erkaltet', ingot:'Barren', corpse:'Gebeine' };
  const POTION_PX=[6,8,12,16,24,32,48];
  const esc=s=>String(s).replace(/[&<>"]/g,m=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));
  const opt=(v,label,cur)=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(label)}</option>`;
  const sel=(k,label,list,cur)=>`<label for="iw_${k.replace('.','_')}">${label}</label><select id="iw_${k.replace('.','_')}" data-k="${k}">${list.map(([v,n])=>opt(v,n,cur)).join('')}</select>`;
  const range=(k,label,min,max,cur,out)=>`<label class="orkv-slider" for="iw_${k.replace('.','_')}">${label}<input type="range" id="iw_${k.replace('.','_')}" data-k="${k}" min="${min}" max="${max}" value="${cur}"><output id="iwo_${k.replace('.','_')}">${esc(out)}</output></label>`;
  const hasGame=()=>typeof ITEMS!=='undefined'&&typeof TOOLGEN!=='undefined'&&typeof partsOf==='function';
  const TIERS=()=>GEAR_TIERS.map(t=>t.id), tierName=id=>{ const t=GEAR_TIERS.find(x=>x.id===id); return t&&t.label||'Normal'; };       // (the game's own names: Krude, Normal, Gute, Epische)
  let lastShop=null;

  function open(host){
    if(typeof SvgOrkViewer!=='undefined'&&SvgOrkViewer.css) SvgOrkViewer.css();
    if(!document.getElementById('itemw-css')){ const s=document.createElement('style'); s.id='itemw-css'; s.textContent=CSS; document.head.appendChild(s); }
    const root=document.createElement('div'); root.className='orkv itemw'; host.appendChild(root);
    // what is shown: one of each kind of object; the figure wears whichever of them are switched on
    const st={ type:'weapon',
      weapon:{ fam:'sword', tier:'plain', q:1, s:1009, pp:null, mk:'human', pf:null, on:true, two:false },
      shield:{ fam:'kite', tier:'plain', q:1, s:2003, mk:'human', pf:null, on:false },
      armor:{ fam:'mediumArmor', tier:'plain', q:1, s:3001, on:true },
      potion:{ kind:'heal', fill:0.8, px:16, glow:1, on:false },
      prop:{ key:'anvil' },
      wearer:'ork', look:1, motion:'walk', swing:false, yaw:1, dark:false, potionSeen:false };
    const wearers=typeof SvgFigures!=='undefined'&&typeof SPECIES!=='undefined'?Object.keys(SvgFigures.KINDS).filter(k=>SPECIES[k]&&SPECIES[k].usesEquipment&&!SvgFigures.KINDS[k].beast):[];
    if(!wearers.includes(st.wearer)) st.wearer=wearers[0]||'ork';
    root.innerHTML=`
<div class="orkv-row itemw-types" role="group" aria-label="Art des Gegenstands">${TYPES.map(([id,n])=>`<button data-type="${id}" aria-pressed="${id===st.type}">${n}</button>`).join('')}
  <button id="iwRollAll">Alles würfeln</button></div>
<div class="itemw-stage">
  <figure class="itemw-pane"><canvas id="iwBig"></canvas><figcaption id="iwBigCap">Der Gegenstand</figcaption></figure>
  <figure class="itemw-pane" id="iwFigPane"><canvas id="iwFig"></canvas><figcaption>Am Träger, wie im Spiel</figcaption></figure>
  <div class="itemw-side"><pre class="itemw-info" id="iwInfo"></pre><p class="itemw-live" id="iwLive"></p></div>
</div>
<div class="orkv-row" id="iwCtl"></div>
<div class="orkv-row" id="iwWear"></div>
<div class="orkv-sprites itemw-icons" id="iwIcons" aria-label="Die Bilder im Spiel"></div>
<p class="orkv-note">Jeder Gegenstand so, wie das Spiel ihn baut: dieselbe Tabelle, dieselben Teile, dasselbe Bild im Inventar und am Träger. Die Regler wählen, was das Spiel sonst aus dem Seed des Stücks würfelt (Kopf, Länge, Schaft und Knauf einer Waffe und ihre Formen, die Formen eines Schilds, die Helmform einer Rüstung); die Machart ist das Volk des Schmieds, sie gewichtet die Formen. „Wie gewürfelt“ nimmt wieder die Teile und Formen des Seeds. Tränke gibt es im Spiel noch nicht: Hier sieht man, wie sie aussehen werden und wie ihr Licht flackert, wenn ihr Träger sich bewegt.</p>`;
    const $=id=>root.querySelector('#'+id), ctl=$('iwCtl'), wear=$('iwWear'), big=$('iwBig'), fig=$('iwFig'), icons=$('iwIcons');
    if(!hasGame()){ ctl.textContent='Die Gegenstände brauchen das Spiel (index.html).'; return lastShop={ close(){ root.remove(); }, state:st }; }

    // ---- the game's items from the controls ----
    const instOf=k=>{ const o=st[k], inst={ id:o.fam+'_'+o.tier, q:o.q, s:o.s }; if(k==='weapon'&&o.pp) inst.pp=Object.assign({},o.pp);
      if(k==='weapon'||k==='shield'){ inst.mk=o.mk; if(o.pf&&Object.keys(o.pf).length) inst.pf=Object.assign({},o.pf); }       // (the make and the forms chosen by hand: gear-forms.js)
      return inst; };
    const formsOf=k=>k==='weapon'?wName():(k==='shield'?st.shield.fam:null), hasForms=k=>typeof GearForms!=='undefined'&&!!GearForms.SLOTS[formsOf(k||'weapon')];
    // the make and the forms of a weapon or a shield (gear-forms.js): each form as the seed rolls it, or one chosen by hand
    const formCtl=k=>{ const o=st[k], look=gearLookOf(Object.assign(instOf(k),{ pf:undefined })), rolled=look&&look.forms||{};
      let h=sel(k+'.mk','Machart',GearForms.STYLE_ORDER.map(s=>[s,GearForms.STYLES[s].n]),GearForms.styleOf(o.mk));
      GearForms.SLOTS[formsOf(k)].forEach(slot=>{ h+=sel(k+'.f_'+slot,GearForms.SLOT_NAME[slot],[['',`gewürfelt: ${GearForms.nameOf(slot,rolled[slot])}`]].concat(GearForms.OPTS[slot].map(([id,n])=>[id,n])),o.pf&&o.pf[slot]||''); });
      return h; };
    const wName=()=>WEAPON_SPRITE[st.weapon.fam], wInfo=()=>TOOLGEN.parts(wName());
    const lenName=(info,len)=>len>=info.lens?'extremlang':['kurz','mittel','lang'][Math.min(2,Math.round(len*2/Math.max(1,info.lens-1)))];
    const helmOf=inst=>(typeof gearLookOf==='function'&&gearLookOf(inst)||{}).hstyle||0;
    // a part chosen by hand: the weapon keeps the other parts it had (rolled or chosen), the choice goes into its pp like a smith's (smithParts)
    const choosePart=(key,v)=>{ const p=partsOf(instOf('weapon')); if(!p) return;
      const pp=Object.assign({ head:p.head, len:p.len, shaft:p.shaft, pommel:p.pommel },st.weapon.pp&&st.weapon.pp.mat?{ mat:st.weapon.pp.mat }:{});
      if(key==='mat'){ if(v) pp.mat=v; else delete pp.mat; } else pp[key]=key==='shaft'?v:+v;
      st.weapon.pp=pp; };

    // ---- the controls of the shown kind (one row, rebuilt when the kind or a family changes) ----
    const tierRange=k=>range(k+'.tier','Güte',0,3,TIERS().indexOf(st[k].tier),tierName(st[k].tier));
    const qRange=k=>range(k+'.q','Verarbeitung',85,115,Math.round(st[k].q*100),Math.round(st[k].q*100)+' %');
    const seedBox=k=>`<label for="iw_${k}_s">Seed</label><input id="iw_${k}_s" data-k="${k}.s" type="number" min="0" max="999999999" value="${st[k].s}" style="width:8em"><button data-act="roll" data-of="${k}">Würfeln</button>`;
    function controls(){
      const t=st.type; let h='';
      if(t==='weapon'){ const o=st.weapon, info=wInfo(), p=partsOf(instOf('weapon'));
        h+=sel('weapon.fam','Familie',Object.keys(WEAPON_FAMILIES).map(f=>[f,WEAPON_FAMILIES[f].label]),o.fam)+tierRange('weapon')+qRange('weapon');
        if(info&&p){
          h+=sel('weapon.head','Kopf',info.heads.map((hd,i)=>[i,hd.n+(hd.rare?' (selten)':'')]),p.head);
          h+=range('weapon.len','Länge',0,info.lensAll-1,p.len,lenName(info,p.len));
          h+=sel('weapon.shaft','Schaft',Object.keys(TOOLGEN.shafts).map(s=>[s,SHAFT_NAME[s]||s]),p.shaft);
          h+=range('weapon.pommel','Knauf',0,2,p.pommel,POMMEL_NAME[p.pommel]);
          h+=sel('weapon.mat','Metall',Object.keys(MAT_NAME).map(m=>[m,MAT_NAME[m]]),o.pp&&o.pp.mat||'');
          if(hasForms('weapon')) h+=formCtl('weapon');
          h+=`<button data-act="rolled" data-of="weapon" ${o.pp||o.pf?'':'disabled'}>Wie gewürfelt</button>`;
        } else h+='<span class="orkv-group">Bogen und Armbrust haben noch keine Teile</span>';
        h+=seedBox('weapon');
      } else if(t==='shield'){ h+=sel('shield.fam','Form',Object.keys(SHIELD_FAMILIES).map(f=>[f,SHIELD_FAMILIES[f].label]),st.shield.fam)+tierRange('shield')+qRange('shield');
        if(hasForms('shield')) h+=formCtl('shield')+`<button data-act="rolled" data-of="shield" ${st.shield.pf?'':'disabled'}>Wie gewürfelt</button>`;
        h+=seedBox('shield'); }
      else if(t==='armor'){ h+=sel('armor.fam','Art',Object.keys(ARMOR_FAMILIES).map(f=>[f,ARMOR_FAMILIES[f].label]),st.armor.fam)+tierRange('armor')+qRange('armor')+sel('armor.helm','Helmform',HELM_NAME.map((n,i)=>[i,n]),helmOf(instOf('armor')))+seedBox('armor'); }
      else if(t==='potion'){ const o=st.potion;
        h+=sel('potion.kind','Sorte',PotionLook.ORDER.map(k=>[k,PotionLook.KINDS[k].name]),o.kind)+range('potion.fill','Füllstand',0,100,Math.round(o.fill*100),Math.round(o.fill*100)+' %');
        h+=sel('potion.px','Pixelhöhe',POTION_PX.map(n=>[n,n+' px']),o.px)+range('potion.glow','Leuchtkraft',0,200,Math.round(o.glow*100),Math.round(o.glow*100)+' %');
        h+='<button data-act="jolt">Stoß</button>';
      } else if(t==='prop'){ h+=sel('prop.key','Ding',Object.keys(PROP_NAME).filter(k=>typeof ZOO!=='undefined'&&ZOO['prop_'+k]).map(k=>[k,PROP_NAME[k]]),st.prop.key); }
      ctl.innerHTML=h;
      // what the figure wears and how it moves
      const on=(k,n)=>`<button data-act="on" data-of="${k}" aria-pressed="${!!st[k].on}">${n}</button>`;
      wear.innerHTML=`<span class="orkv-group">Träger</span>`+sel('wearer','Art',wearers.map(k=>[k,SPECIES[k].label]),st.wearer)+`<button data-act="look">Anderes Aussehen</button>`
        +on('weapon','Waffe')+`<button data-act="two" aria-pressed="${st.weapon.two}">Zweite Waffe</button>`+on('shield','Schild')+on('armor','Rüstung')+on('potion','Trank')
        +sel('motion','Bewegung',Object.keys(MOTION_NAME).map(m=>[m,MOTION_NAME[m]]),st.motion)+`<button data-act="swing" aria-pressed="${st.swing}">Schlägt</button>`
        +range('yaw','Drehung',0,7,st.yaw,st.yaw*45+'°')+`<button data-act="dark" aria-pressed="${st.dark}">Dunkel</button>`;
      root.querySelectorAll('.itemw-types [data-type]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.type===st.type));
      $('iwFigPane').hidden=st.type==='prop'; wear.hidden=st.type==='prop';
      $('iwBigCap').textContent=st.type==='potion'?'Der Trank, sein Licht':(st.type==='prop'?'Das Ding':'Der Gegenstand');
      changed();
    }
    // a value changed: the state, the label beside a slider, the text and the small pictures
    function set(k,v,fromSlider){
      const [a,b]=k.split('.');
      if(k==='wearer'){ st.wearer=v; } else if(k==='motion'){ st.motion=v; } else if(k==='yaw'){ st.yaw=+v; }
      else if(b==='tier'){ st[a].tier=TIERS()[+v]; } else if(b==='q'){ st[a].q=+v/100; }
      else if(b==='s'){ st[a].s=Math.max(0,Math.floor(+v||0)); if(a==='weapon') st.weapon.pp=null; if(a==='weapon'||a==='shield') st[a].pf=null; }
      else if(b==='fam'){ st[a].fam=v; if(a==='weapon') st.weapon.pp=null; if(a==='weapon'||a==='shield') st[a].pf=null; }
      else if(a==='weapon'&&['head','len','shaft','pommel','mat'].includes(b)) choosePart(b,v);
      else if(b==='mk'&&(a==='weapon'||a==='shield')) st[a].mk=v;
      else if((a==='weapon'||a==='shield')&&b.startsWith('f_')){ const pf=Object.assign({},st[a].pf||{}); if(v) pf[b.slice(2)]=v; else delete pf[b.slice(2)]; st[a].pf=Object.keys(pf).length?pf:null; }
      else if(k==='armor.helm'){ let s=st.armor.s; for(let i=0;i<500&&helmOf(Object.assign(instOf('armor'),{ s }))!==+v;i++) s++; st.armor.s=s; }       // the helm comes from the piece's seed: the next seed with that helm
      else if(a==='potion'){ if(b==='kind') st.potion.kind=v; else if(b==='fill') st.potion.fill=+v/100; else if(b==='px') st.potion.px=+v; else if(b==='glow') st.potion.glow=+v/100; }
      else if(k==='prop.key') st.prop.key=v;
      if(fromSlider){ const o=root.querySelector('#iwo_'+k.replace('.','_')); if(o) o.textContent=sliderText(k); changed(); }
      else controls();
    }
    const sliderText=k=>{ const [a,b]=k.split('.');
      if(b==='tier') return tierName(st[a].tier); if(b==='q') return Math.round(st[a].q*100)+' %';
      if(k==='weapon.len'){ const p=partsOf(instOf('weapon')); return p?lenName(wInfo(),p.len):''; } if(k==='weapon.pommel'){ const p=partsOf(instOf('weapon')); return p?POMMEL_NAME[p.pommel]:''; }
      if(k==='potion.fill') return Math.round(st.potion.fill*100)+' %'; if(k==='potion.glow') return Math.round(st.potion.glow*100)+' %'; if(k==='yaw') return st.yaw*45+'°'; return ''; };
    const rollOf=k=>{ st[k].s=Math.floor(Math.random()*1e9); if(k==='weapon') st.weapon.pp=null; if(k==='weapon'||k==='shield') st[k].pf=null; };
    root.addEventListener('input',e=>{ const t=e.target, k=t.dataset&&t.dataset.k; if(!k||t.tagName==='SELECT') return; if(t.type==='range') set(k,t.value,true); });
    root.addEventListener('change',e=>{ const t=e.target, k=t.dataset&&t.dataset.k; if(!k||t.type==='range') return; set(k,t.value,false); });
    root.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!root.contains(b)) return;
      if(b.dataset.type){ st.type=b.dataset.type; if(st.type==='potion'&&!st.potionSeen){ st.potionSeen=true; st.potion.on=true; st.dark=true; } controls(); return; }       // (the first look at a potion: carried, in the dark, where its light shows)
      const act=b.dataset.act, of=b.dataset.of; if(!act&&b.id!=='iwRollAll') return;
      if(b.id==='iwRollAll'){ const pick=a=>a[Math.floor(Math.random()*a.length)];
        st.weapon.fam=pick(Object.keys(WEAPON_FAMILIES)); st.shield.fam=pick(Object.keys(SHIELD_FAMILIES)); st.armor.fam=pick(Object.keys(ARMOR_FAMILIES));
        ['weapon','shield','armor'].forEach(k=>{ st[k].tier=pick(TIERS()); st[k].q=Math.round(90+Math.random()*20)/100; rollOf(k); });
        st.potion.kind=pick(PotionLook.ORDER); st.wearer=pick(wearers); st.look=1+Math.floor(Math.random()*999); if(typeof GearForms!=='undefined'){ st.weapon.mk=pick(GearForms.STYLE_ORDER); st.shield.mk=pick(GearForms.STYLE_ORDER); } }
      else if(act==='roll') rollOf(of);
      else if(act==='rolled'){ if(of==='weapon') st.weapon.pp=null; st[of].pf=null; }
      else if(act==='on') st[of].on=!st[of].on;
      else if(act==='two') st.weapon.two=!st.weapon.two;
      else if(act==='swing') st.swing=!st.swing;
      else if(act==='dark') st.dark=!st.dark;
      else if(act==='look') st.look=1+Math.floor(Math.random()*999);
      else if(act==='jolt'){ PotionLook.kick(unrest,0.8); return; }
      controls(); });

    // ---- the text: what the game's inspector says of a piece (itemDescription), what a potion and a prop are ----
    function info(){
      const t=st.type;
      if(t==='weapon'||t==='shield'||t==='armor'){ const inst=instOf(t), d=instDef(inst); let s=typeof itemDescription==='function'?itemDescription(inst):instLabel(inst);
        if(t==='weapon'&&!st.weapon.pp) s+='\nTeile: gewürfelt aus dem Seed'; else if(t==='weapon') s+='\nTeile: gewählt, wie ein Schmied sie wählt';
        if((t==='weapon'||t==='shield')&&hasForms(t)) s+=st[t].pf?'\nFormen: zum Teil von Hand gewählt':'\nFormen: gewürfelt aus dem Seed, gewichtet nach der Machart';
        if(t==='armor') s+=`\nHelmform: ${HELM_NAME[helmOf(inst)]} (aus dem Seed)`;
        if(t==='weapon'&&d&&d.hands===2&&st.shield.on) s+='\nZweihändig: Der Schild bleibt im Gepäck.';
        return s; }
      if(t==='potion'){ const K=PotionLook.KINDS[st.potion.kind];
        return `${K.name}\nZutat: ${K.from} · Flasche: ${PotionLook.SHAPE_NAME[K.shape]}\nFarbe: ${K.colorName}, leuchtet\nNoch nicht im Spiel: So werden die Tränke aussehen.`; }
      if(t==='prop') return `${PROP_NAME[st.prop.key]||st.prop.key}\nEin Bild der Einrichtung, wie es im Spiel auf einem Feld steht (16 × 16 Pixel).`;
      return '';
    }
    // ---- the small pictures: the inventory's icon in the sizes the game uses, the bottle in its pixel heights, the prop's frames ----
    function iconStrip(){
      const t=st.type, items=[];
      if(t==='weapon'||t==='shield'||t==='armor'){ const inst=instOf(t); [[14,4],[20,3],[28,3],[40,2],[56,2]].forEach(([n,m])=>{ const c=itemIconCanvas(inst,n); if(c) items.push([c,m,n+' px']); }); }
      else if(t==='potion'){ const L=PotionLook.light(unrest,st.potion.kind);
        POTION_PX.forEach(n=>{ const src=PotionLook.canvas(st.potion.kind,n,st.potion.fill,L), m=n<=8?6:(n<=16?4:(n<=24?3:2)), c=document.createElement('canvas'); c.width=src.width*m+m*8; c.height=src.height*m+m*4;
          const g=c.getContext('2d'); g.fillStyle='#0e0b10'; g.fillRect(0,0,c.width,c.height); const P=src._potion, ox=m*4, oy=m*2;
          PotionLook.glow(g,st.potion.kind,ox+P.cx*m,oy+P.cy*m,P.r*m,L,st.potion.glow); g.imageSmoothingEnabled=false; g.drawImage(src,ox,oy,src.width*m,src.height*m); items.push([c,1,n+' px']); }); }
      else if(t==='prop'&&typeof spriteCanvas==='function'){ [0,1,2,3].forEach(f=>items.push([spriteCanvas('prop_'+st.prop.key,f*2,false,false),4,'Bild '+(f+1)])); }
      icons.innerHTML=''; items.forEach(([c,m,cap])=>{ const f=document.createElement('figure'), cv=document.createElement('canvas'); cv.width=c.width*m; cv.height=c.height*m; const g=cv.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(c,0,0,cv.width,cv.height);
        const fc=document.createElement('figcaption'); fc.textContent=cap; f.append(cv,fc); icons.appendChild(f); });
    }
    function changed(){ $('iwInfo').textContent=info(); iconStrip(); }

    // ---- the pictures, drawn every frame ----
    const unrest=PotionLook.create();
    const mot={ x:0, dir:1, v:0, wait:0, phase:0 };       // the wearer walking to and fro on its stage
    const fakes={}; const wearerOf=()=>{ const k=st.wearer+'|'+st.look; return fakes[k]||(fakes[k]={ kind:st.wearer, id:st.look, level:1, inventory:[] }); };
    const fit=cv=>{ const r=cv.getBoundingClientRect(), d=Math.min(2,window.devicePixelRatio||1), w=Math.max(1,Math.round(r.width*d)), h=Math.max(1,Math.round(r.height*d)); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } return cv.getContext('2d'); };
    const backdrop=(g,W,H)=>{ const dark=st.dark; g.fillStyle=dark?'#07060a':'#1c1511'; g.fillRect(0,0,W,H);
      const fl=g.createLinearGradient(0,H*0.72,0,H); fl.addColorStop(0,dark?'#120e10':'#3a2c22'); fl.addColorStop(1,dark?'#08070a':'#241a14'); g.fillStyle=fl; g.fillRect(0,H*0.72,W,H*0.28);
      if(!dark){ const l=g.createRadialGradient(W/2,H*0.25,0,W/2,H*0.25,W*0.6); l.addColorStop(0,'rgba(255,154,64,0.18)'); l.addColorStop(1,'rgba(255,154,64,0)'); g.fillStyle=l; g.fillRect(0,0,W,H); } };
    // what the last frame drew (for tests/workshop.js): the object's pixels in the big pane, the wearer's height in its sprite, the carried bottle's
    const drawn={ big:0, fig:0, bottle:0 }, opaque=new WeakMap();
    const opaqueOf=cv=>{ let n=opaque.get(cv); if(n===undefined){ const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; n=0; for(let i=3;i<a.length;i+=4) if(a[i]>0) n++; opaque.set(cv,n); } return n; };
    function drawBig(now,L){
      const g=fit(big), W=big.width, H=big.height; backdrop(g,W,H); g.imageSmoothingEnabled=false; drawn.big=0;
      if(st.type==='potion'){
        const o=st.potion, src=PotionLook.canvas(o.kind,o.px,o.fill,L), P=src._potion, k=Math.max(1,Math.floor(Math.min(W*0.42/src.width,H*0.5/src.height)));
        const sway=st.potion.on&&MOTION_SPEED[st.motion]?Math.round(Math.sin(mot.phase)*unrest.u*1.2)*k:0, ox=Math.round(W/2-src.width*k/2)+sway, floor=H*0.8, oy=Math.round(floor-src.height*k);
        PotionLook.pool(g,o.kind,W/2+sway,floor,src.width*k*2.6,L,o.glow); g.drawImage(src,ox,oy,src.width*k,src.height*k); PotionLook.glow(g,o.kind,ox+P.cx*k,oy+P.cy*k,P.r*k,L,o.glow);
        drawn.big=P.px.length; return;
      }
      if(st.type==='prop'){ if(typeof spriteCanvas!=='function') return; const sv=(st.prop.key==='chicken'||st.prop.key==='chick')&&typeof SvgFigures!=='undefined'&&SvgFigures.propCanvas?SvgFigures.propCanvas(st.prop.key,3,now):null;
        const src=sv||spriteCanvas('prop_'+st.prop.key,Math.floor(now/280),false,false), k=Math.max(1,Math.floor(Math.min(W*0.7/src.width,H*0.7/src.height)));
        g.drawImage(src,Math.round(W/2-src.width*k/2),Math.round(H*0.82-src.height*k),src.width*k,src.height*k); drawn.big=opaqueOf(src); return; }
      const pic=typeof itemPicture==='function'?itemPicture(instOf(st.type),64):null; if(!pic) return;       // a piece of gear: its picture as the game shows it, in whole pixels
      const k=Math.max(1,Math.floor(Math.min(W*0.8/pic.width,H*0.8/pic.height)));
      g.drawImage(pic,Math.round((W-pic.width*k)/2),Math.round((H-pic.height*k)/2),pic.width*k,pic.height*k); drawn.big=opaqueOf(pic);
    }
    // the wearer: the level's own picture of this creature in this gear (SvgFigures.canvasFor), walking on its stage; a carried potion at its belt,
    // its light on the figure and the floor
    const boxes=new WeakMap();
    const bboxOf=cv=>{ let b=boxes.get(cv); if(b) return b; const w=cv.width, h=cv.height, a=cv.getContext('2d').getImageData(0,0,w,h).data; let x0=w,x1=-1,y0=h,y1=-1;
      for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(a[(y*w+x)*4+3]>0){ if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; }
      b=x1<0?{ x0:0, x1:w-1, y0:0, y1:h-1 }:{ x0, x1, y0, y1 }; boxes.set(cv,b); return b; };
    const tmp=document.createElement('canvas'), lightCv=document.createElement('canvas');
    function drawFig(now,L){
      drawn.fig=0; drawn.bottle=0;
      if(st.type==='prop'||typeof SvgFigures==='undefined') return;
      const g=fit(fig), W=fig.width, H=fig.height; backdrop(g,W,H);
      const c=wearerOf(), inv=[];
      if(st.weapon.on){ const a=Object.assign(instOf('weapon'),{ pin:4 }); inv.push(a); if(st.weapon.two) inv.push(Object.assign(instOf('weapon'),{ s:st.weapon.s+1, pin:3 })); }
      if(st.shield.on) inv.push(Object.assign(instOf('shield'),{ pin:2 })); if(st.armor.on) inv.push(Object.assign(instOf('armor'),{ pin:1 }));
      c.inventory=inv; const moving=MOTION_SPEED[st.motion]>0&&Math.abs(mot.v)>0.05;
      c._moveAt=now; c.faceYaw=moving?(mot.dir>0?Math.PI/2:-Math.PI/2):st.yaw*Math.PI/4; c.state=st.swing&&!moving?'building':'idle';       // (it never glances about: the turn is the slider's)
      const extra=typeof equipLook==='function'?equipLook(c):null, src=SvgFigures.canvasFor(c,now,moving,extra,'front',0,null); if(!src) return;
      const box=bboxOf(src), figH=box.y1-box.y0+1, k=Math.max(1,Math.min(H*0.66/figH,W*0.8/(box.x1-box.x0+1))), floor=H*0.86;
      const cx=W/2+mot.x*W*0.26, dx=Math.round(cx-src.width*k/2), dy=Math.round(floor-(box.y1+1)*k);
      // the figure on its own canvas, so the potion's light falls on it alone
      tmp.width=src.width; tmp.height=src.height; const t=tmp.getContext('2d'); t.clearRect(0,0,src.width,src.height); t.drawImage(src,0,0);
      const carry=st.potion.on, pix=typeof OPTIONS!=='undefined'&&(OPTIONS.figPost||'smooth')!=='smooth'?1:2;       // (a smoothly grown figure: two of its pixels are one of the sprite's)
      if(st.dark){ t.globalCompositeOperation='source-atop'; t.fillStyle='rgba(6,4,10,0.62)'; t.fillRect(0,0,src.width,src.height); t.globalCompositeOperation='source-over'; }
      let bx=0, by=0;
      if(carry){ const side=moving?(mot.dir>0?0.16:-0.16):0.22; bx=(box.x0+box.x1)/2+(box.x1-box.x0)*side+Math.sin(mot.phase)*unrest.u*2; by=box.y0+figH*0.52;
        // its light falls on the figure: a layer of light, cut to the figure's shape, added on top (near the bottle bright, fading upwards and downwards)
        const [R,G2,B]=[1,3,5].map(i=>parseInt(L.color.slice(i,i+2),16)), lc=lightCv; lc.width=src.width; lc.height=src.height; const l=lc.getContext('2d'), lg=l.createRadialGradient(bx,by,0,bx,by,figH*0.55);
        lg.addColorStop(0,`rgba(${R},${G2},${B},${Math.min(0.9,0.6*L.k*st.potion.glow)})`); lg.addColorStop(0.45,`rgba(${R},${G2},${B},${Math.min(0.4,0.22*L.k*st.potion.glow)})`); lg.addColorStop(1,`rgba(${R},${G2},${B},0)`);
        l.fillStyle=lg; l.fillRect(0,0,lc.width,lc.height); l.globalCompositeOperation='destination-in'; l.drawImage(src,0,0);
        t.globalCompositeOperation='lighter'; t.drawImage(lc,0,0); t.globalCompositeOperation='source-over'; }
      if(carry) PotionLook.pool(g,st.potion.kind,dx+bx*k,floor,figH*k*0.55,L,st.potion.glow);
      g.imageSmoothingEnabled=false; g.drawImage(tmp,dx,dy,src.width*k,src.height*k); drawn.fig=figH;
      if(carry){ const b=PotionLook.canvas(st.potion.kind,Math.max(5,Math.round(figH/pix/9)),st.potion.fill,L), Pp=b._potion, bk=k*pix, px0=Math.round(dx+bx*k-b.width*bk/2), py0=Math.round(dy+by*k);
        g.drawImage(b,px0,py0,b.width*bk,b.height*bk); PotionLook.glow(g,st.potion.kind,px0+Pp.cx*bk,py0+Pp.cy*bk,Math.max(2,Pp.r*bk),L,st.potion.glow*0.8); drawn.bottle=b.height; }
    }
    let last=performance.now(), alive=true, liveT=0, iconT=0;
    const frame=now=>{ if(!alive||!root.isConnected){ alive=false; return; } requestAnimationFrame(frame);
      const dt=Math.min(0.05,(now-last)/1000); last=now;
      // the wearer's walk: to one end, a pause, back; it speeds up and slows down (that is what stirs a carried bottle)
      const sp=MOTION_SPEED[st.motion]; let target=0;
      if(sp>0){ if(mot.wait>0) mot.wait-=dt; else { target=mot.dir*sp; if((mot.dir>0&&mot.x>0.95)||(mot.dir<0&&mot.x<-0.95)){ mot.dir=-mot.dir; mot.wait=0.9; target=0; } } }
      const v0=mot.v; mot.v+=(target-mot.v)*Math.min(1,dt*7); mot.x=Math.max(-1,Math.min(1,mot.x+mot.v*dt*0.18)); mot.phase+=Math.abs(mot.v)*dt*5.5;
      const carried=st.potion.on&&st.type!=='prop', accel=carried?(mot.v-v0)/Math.max(dt,1e-3):0;
      PotionLook.stir(unrest,dt,carried?mot.v:0,accel);
      const L=PotionLook.light(unrest,st.potion.kind);
      drawBig(now,L); drawFig(now,L);
      if((liveT+=dt)>0.2){ liveT=0; $('iwLive').textContent=st.type==='potion'||carried?`Licht ${Math.round(L.k*100)} % · Unruhe ${Math.round(unrest.u*100)} %`:''; }
      if(st.type==='potion'&&(iconT+=dt)>0.15){ iconT=0; iconStrip(); }       // (the bottles' light changes; the other pictures stand still)
    };
    controls(); requestAnimationFrame(frame);
    return lastShop={ close(){ alive=false; root.remove(); }, state:st, unrest, get info(){ return $('iwInfo').textContent; }, get drawn(){ return Object.assign({},drawn); } };
  }
  return { open, get last(){ return lastShop; } };
})();
