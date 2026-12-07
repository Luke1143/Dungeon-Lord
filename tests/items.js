// Every piece of gear looks the same everywhere (user, December 2026: "alles sollte überall gleich aussehen", "icons sollen aussehen wie das objekt
// tatsächlich in der spielwelt"; docs/design.md, "Gegenstände überall gleich"): its picture in the inventory is drawn by the figures' own code
// (Rig3D.item), in the colours a figure that wears it shows (the armour's metal, the shield's wood and boss, the weapon's metal); the figure and the
// picture read their look from one place (gearLookOf); a piece on the floor, on a shelf and in an imp's hands shows that picture, in 2D and in the 3D
// view; the first person's hand holds the same weapon and shield, the shield seen from behind (its straps, which its front does not show); the old
// separate art (the armour's pixel rows) is gone.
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
  await browser.close();
  finish('items (every piece of gear looks the same in the inventory, on a figure, in the world in 2D and 3D, and in the first person\'s hand)',errs,fails.join('; '));
})();
