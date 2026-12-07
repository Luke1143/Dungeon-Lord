// Every piece of gear looks the same everywhere (user, December 2026: "alles sollte überall gleich aussehen", "icons sollen aussehen wie das objekt
// tatsächlich in der spielwelt"; docs/design.md, "Gegenstände überall gleich"): its picture in the inventory is drawn by the figures' own code
// (Rig3D.item), in the colours a figure that wears it shows (the armour's metal, the shield's wood and boss, the weapon's metal); the figure and the
// picture read their look from one place (gearLookOf); a piece on the floor, on a shelf and in an imp's hands shows that picture, in 2D and in the 3D
// view; the first person's hand holds the same weapon and shield, the shield seen from behind (its straps, which its front does not show); the old
// separate art (the armour's pixel rows) is gone. A weapon's forms (docs/design.md, "Formen und Machart"): rolled from the piece's own seed, never
// from the game's stream, weighed by the make of whoever forged it, a head's own shape kept; the figure holds the forms its picture shows; every form
// of every slot draws, differently from the others; a dropped piece keeps its make and forms, the horde's, a smith's and a hero's get theirs (a
// hero's pieces their own seed, from the hero's number); the inspector names them, in English too.
// Usage: NODE_PATH=$(npm root -g) node tests/items.js
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open({ viewport:{ width:1200, height:800 } });
  await p.click('#menuNew'); await p.waitForTimeout(1000);
  const at=await p.evaluate(buildScene);
  const fails=[];
  // 1. the pictures and the figures: the same colours, from one look
  const looks=await p.evaluate(()=>{
    const out=[], hex=(r,g,b)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
    const colours=cv=>{ const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data, n=new Map(); for(let i=0;i<a.length;i+=4) if(a[i+3]===255){ const h=hex(a[i],a[i+1],a[i+2]); n.set(h,(n.get(h)||0)+1); } return n; };
    const norm=c=>{ const x=document.createElement('canvas').getContext('2d'); x.fillStyle=c; return x.fillStyle; };       // (a palette's colour as the canvas writes it)
    // a colour is there when a pixel has it, give or take a little (a thin line's pixels lose a step or two to the canvas's rounding)
    const near=(a,b)=>[1,3,5].every(i=>Math.abs(parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16))<=8), has=(set,c)=>[...set.keys()].some(k=>near(k,c));
    const figure=(inst,yaw)=>{ const c={ kind:'ork', id:7, level:1, inventory:[Object.assign({},inst,{ pin:1 })], faceYaw:yaw, state:'idle', _moveAt:0 };
      return SvgFigures.canvasFor(c,0,false,equipLook(c),'front',0,null); };
    const tiers=GEAR_TIERS.map(t=>t.id);
    if(typeof ARMOR_ICON_ROWS!=='undefined'||typeof ARMOR_ICON_PAL!=='undefined') out.push('the armour\'s old pixel rows are still there');
    for(const id of Object.keys(ITEMS)){ const d=ITEMS[id]; if(!['weapon','shield','armor'].includes(d.type)) continue;
      const inst={ id, q:1, s:1009 }, L=gearLookOf(inst), e=equipLook({ kind:'ork', inventory:[inst] }), ic=itemIconCanvas(inst,40);
      if(!ic){ out.push(id+': no picture'); continue; }
      const ci=colours(ic); if(ci.size<3) out.push(id+': an empty picture');
      // the figure's look and the picture's are one: the same material
      const em=d.type==='weapon'?e.wmat:(d.type==='shield'?e.smat:e.mat);
      if(em!==L.mat) out.push(id+': the figure wears '+em+', the picture shows '+L.mat);
      if(!tiers.includes(d.tier)) continue;
      if(d.type==='armor'){       // the armour's metal: in the picture and on the figure
        const want=norm(SvgRig.plan({ kind:'human', gear:{ helmet:true, chest:true, mat:L.mat } }).pal.iron), cf=colours(figure(inst,Math.PI/4));
        if(!has(ci,want)) out.push(id+': the picture lacks the armour\'s colour '+want);
        if(!has(cf,want)) out.push(id+': the figure lacks the armour\'s colour '+want);
      } else if(d.type==='shield'){       // the shield's wood and the metal of its make: in the picture and on the figure that turns its face to us
        const pal=SvgRig.plan({ kind:'human', gear:{ shield:d.family, shieldMat:L.mat } }).pal, cf=colours(figure(inst,-Math.PI/4));
        [['wood',norm(pal.shieldWood)],['metal',norm(pal.shieldMetal)]].forEach(([what,c])=>{ if(!has(ci,c)) out.push(id+': the picture lacks the shield\'s '+what+' '+c); if(!has(cf,c)&&(what==='wood'||d.family!=='buckler')) out.push(id+': the figure lacks the shield\'s '+what+' '+c); });
        // from behind (the first person): its straps or its grip, which the front does not show
        const strap=norm(Rig3D.SHIELD_STRAP), cb=colours(itemIconCanvas(inst,64,'back')), cf2=colours(itemIconCanvas(inst,64));
        if(!has(cb,strap)) out.push(id+': from behind no straps ('+strap+')'); if(has(cf2,strap)) out.push(id+': the straps show from the front');
      } else if(L.sprite!=='bogen'){       // a weapon: the colour most of its head is painted in, on the figure too
        const line=norm(SvgRig.plan({ kind:'human' }).pal.line), plain=[...ci.entries()].filter(([c])=>!near(c,line)).sort((a,b)=>b[1]-a[1]), cf=colours(figure(inst,Math.PI/4));
        if(plain.length&&!plain.slice(0,3).some(([c])=>has(cf,c))) out.push(id+': none of the picture\'s main colours ('+plain.slice(0,3).map(x=>x[0]).join(' ')+') on the figure');
      }
    }
    return out;
  });
  fails.push(...looks.slice(0,12));
  // 2. in the world: on the floor, on a shelf, in an imp's hands; in 2D and in the 3D view the piece's own picture
  const world=await p.evaluate(at=>{
    const out=[], ids=['sword_epic','kite_fine','heavyArmor_crude','axe_plain'], asked=new Set(), was=itemPicture;
    ids.forEach((id,i)=>state.looseItems.push({ kind:'equipment', itemId:id, q:1, s:300+i, x:at.x-2+i, y:at.y, reservedBy:null }));
    const imp=state.imps[0]; imp.inventory=[{ id:'buckler_epic', q:1, s:77 }]; imp.x=at.x+3; imp.y=at.y; imp.renderX=imp.x; imp.renderY=imp.y;
    itemPicture=(v,px,view)=>{ const inst=asInstance(v); asked.add(inst.id+'|'+px+(view?'|'+view:'')); return was(v,px,view); };
    try{ setView3d(false); jumpCameraTo(at.x,at.y); draw(); } finally { itemPicture=was; }
    ids.concat(['buckler_epic']).forEach(id=>{ if(!asked.has(id+'|'+ITEM_WORLD_PX)) out.push('2D: '+id+' not drawn with its picture'); });
    return out;
  },at);
  fails.push(...world);
  // the 3D view: what the level hands it holds the pieces' pictures, standing on the floor (the imp's floats beside it, as its emoji did)
  await p.evaluate(()=>{ const r=View3D.render; window.__items=null; View3D.render=function(t,items,...a){ window.__items=items; return r.call(View3D,t,items,...a); }; setView3d(true); });
  await p.waitForTimeout(2500);
  const in3d=await p.evaluate(()=>{ const out=[], items=window.__items||[];
    if(!window.__items) return ['the 3D view drew nothing'];
    state.looseItems.filter(i=>i.kind==='equipment').forEach(it=>{ const cv=itemPicture(looseInst(it),ITEM_WORLD_PX);
      if(!items.some(x=>x.kind==='prop'&&x.key==='item'&&x.canvas===cv&&x.x===it.x&&x.y===it.y)) out.push('3D: '+it.itemId+' not on the floor with its picture'); });
    const held=itemPicture({ id:'buckler_epic', q:1, s:77 },ITEM_WORLD_PX); if(!items.some(x=>x.kind==='emoji'&&x.canvas===held)) out.push('3D: the imp\'s buckler not beside it');
    return out; });
  fails.push(...in3d);
  // 3. the first person: the possessed ork holds its sword and its shield as the figures draw them
  const fp=await p.evaluate(()=>{ const o=state.creatures.find(c=>c.kind==='ork'); if(!o) return ['no ork'];
    o.inventory=[{ id:'sword_fine', q:1, s:5, pin:4 },{ id:'tower_epic', q:1, s:6, pin:2 }]; window.__asked=new Set(); const was=itemPicture;
    itemPicture=(v,px,view)=>{ window.__asked.add(asInstance(v).id+(view?'|'+view:'')); return was(v,px,view); }; window.__restore=()=>{ itemPicture=was; };
    startPossession(o); return []; });
  await p.waitForTimeout(1500);
  fails.push(...fp, ...await p.evaluate(()=>{ const out=[], a=window.__asked; window.__restore();
    if(!fpActive()) out.push('the possession did not start');
    if(!a.has('sword_fine|up')) out.push('first person: the sword not drawn upright with its picture');
    if(!a.has('tower_epic|back')) out.push('first person: the shield not drawn from behind with its picture');
    return out; }));
  // 4. a weapon's forms (docs/design.md, "Formen und Machart")
  fails.push(...await p.evaluate(()=>{
    const out=new Set(), G=GearForms, sig=x=>JSON.stringify(x), rng0=sig(state.rng), miss0=I18N_MISSES.size;
    const colourCount=cv=>{ const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data, n=new Set(); for(let i=0;i<a.length;i+=4) if(a[i+3]===255) n.add(a[i]<<16|a[i+1]<<8|a[i+2]); return n.size; };
    const fams=Object.keys(WEAPON_FAMILIES).filter(f=>G.SLOTS[WEAPON_SPRITE[f]]), bySprite=new Map();
    fams.forEach(f=>{ if(!bySprite.has(WEAPON_SPRITE[f])) bySprite.set(WEAPON_SPRITE[f],f); });
    if(bySprite.size<6) out.add('forms for only '+[...bySprite.keys()].join(', '));
    // a. one seed, one look; forty seeds, many looks
    fams.forEach(fam=>{ const id=fam+'_plain', seen=new Set();
      for(let s=1;s<=40;s++) seen.add(sig(gearLookOf({ id, q:1, s }).forms));
      if(seen.size<25) out.add(fam+': forty seeds, only '+seen.size+' looks');
      if(sig(gearLookOf({ id, q:1, s:7 }).forms)!==sig(gearLookOf({ id, q:1, s:7 }).forms)) out.add(fam+': one seed, two looks'); });
    // b. the make weighs the forms: an ork's blades are hooked, sawn or falchions more often than a man's, an elf's fittings silver, the skull
    // pommel is the crypt's (a form of weight 0 belongs to the makes that name it); kin share a make
    const count=(mk,slot,ids)=>{ let n=0; for(let s=1;s<=400;s++) if(ids.includes(G.roll('schwert',s,mk,null)[slot])) n++; return n; };
    const orkish=['hackmesser','falchion','saege'];
    if(!(count('ork','blade',orkish)>2*count('human','blade',orkish))) out.add('an ork\'s blades are no more often hooked, sawn or falchions than a man\'s');
    if(!(count('elf','fit',['silber'])>3*count('human','fit',['silber']))) out.add('an elf\'s fittings are no more often silver than a man\'s');
    if(count('skeleton','pommel',['schaedel'])<40||count('human','pommel',['schaedel'])>0) out.add('the skull pommel is not the crypt\'s');
    if(G.styleOf('gnome')!=='dwarf'||G.styleOf('vampire')!=='darkelf'||G.styleOf('lich')!=='undead'||G.styleOf(undefined)!=='human') out.add('a race has the wrong make');
    // c. a head with a shape of its own keeps it, whoever made it
    Object.entries(G.HEAD_BOUND).forEach(([head,b])=>Object.keys(G.SLOTS).forEach(sp=>{ const slots=Object.keys(b).filter(k=>G.SLOTS[sp].includes(k)); if(!slots.length) return;
      for(let s=1;s<=30;s++) G.STYLE_ORDER.forEach(mk=>{ const f=G.roll(sp,s,mk,head); slots.forEach(k=>{ if(!b[k].includes(f[k])) out.add(head+' ('+G.STYLES[mk].n+'): '+k+' '+f[k]); }); }); }));
    // d. the figure holds the forms the picture shows, the chosen ones before the rolled; and they change how its sword looks
    const inst={ id:'sword_fine', q:1, s:4711, mk:'ork', pf:{ blade:'flamme', guard:'dornen' } }, L=gearLookOf(inst), e=equipLook({ kind:'ork', inventory:[Object.assign({},inst)] });
    if(!L.forms||L.forms.blade!=='flamme'||L.forms.guard!=='dornen'||L.forms.style!=='ork') out.add('the chosen forms are not the piece\'s: '+sig(L.forms));
    if(sig(e.wforms)!==sig(L.forms)) out.add('the figure holds other forms than the picture shows');
    const fig=pf=>{ const c={ kind:'ork', id:7, level:1, inventory:[{ id:'sword_epic', q:1, s:5, pin:1, pf }], faceYaw:Math.PI/4, state:'idle', _moveAt:0 };
      return SvgFigures.canvasFor(c,0,false,equipLook(c),'front',0,null).toDataURL(); };
    if(fig({ blade:'flamme', guard:'fluegel' })===fig({ blade:'gerade', guard:'keine' })) out.add('the figure\'s sword looks the same whatever its forms');
    // e. every form of every slot draws, and differently from the others of its slot (in a piece where its slot shows: a fuller in a straight
    // blade, the ends on a bar, a pommel of the largest size, the family's first head: an axe's back on a single bit), in the picture of the world (64 px)
    const shows={ fuller:{ blade:'gerade' }, ends:{ guard:'gerade' } };
    bySprite.forEach((fam,sp)=>G.SLOTS[sp].forEach(slot=>{ const pics=new Map();
      G.OPTS[slot].forEach(([id])=>{ const cv=itemIconCanvas({ id:fam+'_fine', q:1, s:11, pp:{ pommel:2, head:0 }, pf:Object.assign({},shows[slot],{ [slot]:id }) },64);
        if(!cv||colourCount(cv)<3){ out.add(fam+' '+slot+' '+id+': no picture'); return; }
        const url=cv.toDataURL(); if(pics.has(url)) out.add(fam+' '+slot+': '+id+' looks like '+pics.get(url)); else pics.set(url,id); }); }));
    if(sig(state.rng)!==rng0) out.add('the forms drew from the game\'s random stream');
    // the heroes' gear is made for its owner: each piece its own seed (from the owner's number, not from the game's stream), the make of its race
    const g1=heroGear('dwarf',3,false,1,{ id:901, kind:'dwarf' }), g2=heroGear('dwarf',3,false,1,{ id:902, kind:'dwarf' });
    if(!g1.length||g1.some(i=>i.s===undefined||i.mk!=='dwarf')) out.add('a dwarf hero\'s gear has no seed or no dwarven make: '+sig(g1));
    if(sig(g1.map(i=>i.s))===sig(g2.map(i=>i.s))) out.add('two heroes carry the same pieces');
    if(sig(heroGear('dwarf',3,false,1,{ id:901, kind:'dwarf' }))!==sig(g1)) out.add('the same hero, other gear');
    if(heroGear('knight',3,false,1,{ id:903, kind:'knight' }).some(i=>i.mk!=='human')) out.add('a knight\'s gear is not human work');
    if(sig(state.rng)!==rng0) out.add('the heroes\' gear drew from the game\'s random stream');
    // f. a piece keeps its make and its forms on the floor; the horde's ork carries orkish work, and forges it
    const back=looseInst(looseOf(Object.assign({},inst),0,0));
    if(back.mk!=='ork'||!back.pf||back.pf.blade!=='flamme') out.add('a dropped piece lost its make or forms: '+sig(back));
    const h=createHorde('ork',1,1);
    if(!(h.inventory||[]).length||h.inventory.some(i=>i.mk!=='ork')) out.add('the horde\'s ork does not carry orkish work: '+sig(h.inventory));
    if(forgeItem('axe_plain',h).mk!=='ork') out.add('an ork smith\'s axe is not orkish work');
    // g. the inspector names the make and the forms, and every make and form has its English
    const text=itemDescription(inst); if(!text.includes('Orkwerk')||!text.includes('Flammenklinge')) out.add('the inspector does not name the make and forms: '+text.split('\n').pop());
    G.STYLE_ORDER.forEach(mk=>{ Tr(G.STYLES[mk].n); fams.forEach(fam=>{ for(let s=1;s<=8;s++) Tr(itemDescription({ id:fam+'_fine', q:1, s, mk, pp:{ pommel:2 } })); }); });
    Object.keys(G.OPTS).forEach(slot=>{ Tr(G.SLOT_NAME[slot]); G.OPTS[slot].forEach(([,n])=>Tr(n)); });
    const miss=[...I18N_MISSES].slice(miss0); if(miss.length) out.add('missing translations: '+miss.slice(0,6).join(' | '));
    return [...out].slice(0,12);
  }));
  await browser.close();
  finish('items (every piece of gear looks the same in the inventory, on a figure, in the world in 2D and 3D, and in the first person\'s hand; a weapon\'s forms and make)',errs,fails.join('; '));
})();
