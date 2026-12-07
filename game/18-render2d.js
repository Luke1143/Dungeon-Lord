// Dungeon Lord, the level game: drawing: tiles, sprites, creatures, effects, the 2D picture and what the 3D view takes from it.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// the drawn position (it follows the logical one smoothly, see updateRenderPositions), or the logical one
function rx(e){ return e.renderX!==undefined ? e.renderX : e.x; }
function ry(e){ return e.renderY!==undefined ? e.renderY : e.y; }
// ===== Darstellung =====
// Two layers for all creatures: a thought above the head, a swing on the tile.

// Three places to be seen: the same geometry for tiles and creatures.
// Kachelinhalte sitzen aussen, Getragenes enger und kleiner: so bleibt lesbar,
// what only lies about and what someone carries.
const SLOT_OFFSETS=[
  { x: 0.30, y: 0.14 },   // rechts  - Waffe
  { x:-0.30, y: 0.14 },   // links   - Schild
  { x: 0.00, y: 0.34 }    // mitte unten - Ruestung
];
const SLOT_TILE_SCALE=0.72, SLOT_TILE_SPREAD=1.0;
const SLOT_HELD_SCALE=0.55, SLOT_HELD_SPREAD=0.78;

// Draws up to three things into the places of a tile: an emoji, or a piece of gear (an item instance), which shows its own picture (drawItem)
function drawSlots(icons, x, y, held){
  const scale  = held ? SLOT_HELD_SCALE  : SLOT_TILE_SCALE;
  const spread = held ? SLOT_HELD_SPREAD : SLOT_TILE_SPREAD;
  icons.slice(0,3).forEach((ic,i)=>{
    if(!ic) return;
    const o=SLOT_OFFSETS[i], at={ scale, offsetX:o.x*TILE*spread, offsetY:o.y*TILE*spread };
    if(typeof ic==='object'){ if(drawItem(ic, x, y, Object.assign({ held }, at))) return; const d=instDef(ic); ic=d?d.icon:'❔'; }
    if(PROP_OF[ic] && drawProp(PROP_OF[ic], x, y, { scale:scale*1.15, offsetX:at.offsetX, offsetY:at.offsetY })) return;
    drawEmojiFx(ic, x, y, at);
  });
}

// What lies on this tile? A stack is a collection, not a state:
// drei Goldmuenzen statt eines Diamanten.
function tileSlotIcons(t, x, y){
  const icons=[];
  for(let i=0;i<(t.goldPile||0);i++) icons.push('🪙');
  for(let i=0;i<(t.orePile||0);i++)  icons.push(ORE_EMOJI);
  return icons;
}

// Was traegt diese Kreatur? Ausruestung zuerst in ihre festen Plaetze.
function heldSlotIcons(c, skipGear){
  const slots=[null,null,null];
  (skipGear?[]:(c.inventory||[])).forEach(inst=>{
    const d=instDef(inst);
    if(!d) return;
    const idx = d.type==='weapon' ? 0 : d.type==='shield' ? 1 : d.type==='armor' ? 2 : -1;
    if(idx>=0 && !slots[idx]) slots[idx]=inst;       // (the piece itself: drawn as its own picture, drawSlots)
  });
  // Cargo takes free places in turn. Imps show gold and ore only in the sack on the sprite (no second picture).
  const cargo=[], sack=c.kind==='imp';
  if(c.carrying && !sack)       for(let i=0;i<(c.carryAmount||1);i++) cargo.push('🪙');
  if(c.carryOre && !sack)       for(let i=0;i<c.carryOre;i++)         cargo.push(ORE_EMOJI);
  if(c.carryIron && !sack)      for(let i=0;i<c.carryIron;i++)        cargo.push(INGOT_EMOJI);
  if(c.carryingCorpse) cargo.push(CORPSE_ICON);
  if(c.carryingPrisoner) cargo.push('⛓️');
  if(c.carryingBook)   cargo.push('📕');
  cargo.forEach(ic=>{
    const free=slots.indexOf(null);
    if(free>=0) slots[free]=ic;
  });
  return slots;
}

// Welches Werkzeug schwingt die Kreatur gerade? Kontext entscheidet.

// The wind-up is already in the swing budget: no new state variable.

// Exactly ONE thought above the head, by a fixed order.
function thoughtOf(c){
  if(c.shout && c.shoutTicks>0) return c.shout;
  if(c.rootedTicks>0) return '🌿';
  if(c.imprisoned) return '⛓️';
  if(c.unconscious) return '💫';
  if(c._callTick!==undefined && state.tickCount-c._callTick<12) return '🆘';       // it calls for help (helpCall, game/03-combat.js)
  if(c.state==='fleeing') return '❗';
  if(c.state==='fighting' || c.state==='engaging') return '⚔️';
  if(c.happiness!==undefined && c.happiness<=TANTRUM_HAPPINESS_THRESHOLD) return '😡';
  if(c.needsFood && c.hunger<=HUNGER_SEEK_THRESHOLD) return '🍗';
  if(c.energy!==undefined && c.energy<=ENERGY_SEEK_THRESHOLD) return '💤';
  if(c.disgusted) return '🤢';
  const mood=moodEmoji(c);
  if(mood) return mood;
  if(c.state==='enjoying' || c.state==='goingToLeisure'){
    const act=leisureById(c.leisureId);
    if(act) return act.icon;
  }
  switch(c.state){
    case 'antic': case 'goingToChat': return c.anticIcon||'💬';
    case 'following': return '🐾';
    case 'writing': return '📖';
    case 'seekingInspiration':
    case 'examining': return '🔍';
    case 'forgeWork': return '🔨';
    case 'smelterWork': return '🔥';
    case 'sleeping': return '💤';
    case 'mending': return '⚰️';
    case 'vigil': return '🕯️';
    case 'stalking': return '🪰';
    case 'lurking': return '🕸️';
    default: return null;
  }
}

// What a tile looks like: a full texture (conquered floors, room floors, room walls) or a flat colour with a speckle overlay.
// Walls take on the look of the room they face: a library wall is a bookcase, a throne room wall carries banners.
function wallBaseSpec(t){
  if(t.castle && t.type==='rock') return { full:'wall:castle', color:'#8d949c', kind:'rock', resource:true };
  if(t.root) return { full:'root', color:'#3a2616', kind:'rock', resource:true };
  const gem=t.gem&&t.gemRevealed;
  if(t.crystal && t.gold) return { color:COLORS.crystalRock, kind:'gold', resource:true };
  if(t.gem && !t.gemRevealed) return { color:COLORS.goldRock, kind:'gold', resource:true };       // (a diamond field not yet found looks like gold)
  return { color: gem?COLORS.gemRock:(t.gold?COLORS.goldRock:(t.ore?ORE_ROCK_COLOR:COLORS.rock)), kind: gem?'rock':(t.gold?'gold':(t.ore?'ore':'rock')), resource: !!(gem||t.gold||t.ore) };
}
function wallFaceSpec(base,nx,ny,reinforced){
  if(nx<0||ny<0||nx>=WORLD_COLS||ny>=WORLD_ROWS||base.resource) return base;
  const n=state.grid[ny][nx];
  if(n.type!=='floor' || isHidden(nx,ny)){ return (n.room==='bridge'&&TILEGEN.has('wall:bridge'))?{full:'wall:bridge'}:base; }
  if(!reinforced) return base;      // a plain wall keeps its rock look; only reinforcing dresses it
  if(n.look && TILEGEN.has('wall:'+n.look)) return { full:'wall:'+n.look };
  if(n.room && TILEGEN.has('wall:'+n.room)) return { full:'wall:'+n.room };
  if(n.owned) return { full:'brick' };
  return base;
}
function floorSpec(t){
  if(t.look && TILEGEN.has(t.look)) return { full:t.look };          // the creature arena wears the arena building's tiles
  if(t.grove && !t.owned && !t.room) return { full:'grove' };
  if(t.castle && !t.owned && !t.room) return { full:'castle' };
  if(t.room && TILEGEN.has(t.room)) return { full:t.room };
  if(t.goodRoom && !t.owned && TILEGEN.has(t.goodRoom)) return { full:t.goodRoom };   // the enemy's rooms: same textures, blue skin
  if(t.owned) return { full:'owned' };
  if(t.crystalFloor) return { color:'#34505e', kind:'floor' };
  return { color:COLORS.floorNeutral, kind:'floor' };
}
// top-down look of a tile for the 2D view
function tileLook2d(x,y,t){
  if(t.type==='floor') return floorSpec(t);
  if(t.type==='water') return t.room==='bridge'&&TILEGEN.has('bridge') ? { full:'bridge' } : null;
  if(t.type==='bedrock') return t.tree ? { full:'tree' } : (t.arenaWall&&TILEGEN.has('wall:arena') ? { full:'wall:arena' } : { full:'bedrock' });
  const base=wallBaseSpec(t);
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){ const f=wallFaceSpec(base,x+dx,y+dy,t.reinforced); if(f.full) return f; }
  return base;
}
// how far a wall is dug through: 0 (untouched) to 4 (about to break)
function crackStage(t){
  if(t.type!=='rock'||!t.work||t.work.job!=='dig') return 0;
  const total=WORK_COST.rock*(t.reinforced?2:1), prog=1-t.work.left/total;
  return prog>0 ? Math.min(4,1+Math.floor(prog*4)) : 0;
}
const CRACK_CANVAS={};
function crackCanvas(stage,x,y){
  const v=(x*7+y*13)%4, id=stage+'_'+v;
  if(CRACK_CANVAS[id]) return CRACK_CANVAS[id];
  const o=TILEGEN.crack(stage,v), cv=document.createElement('canvas'); cv.width=16; cv.height=16; const g=cv.getContext('2d');
  o.g.forEach((row,yy)=>row.forEach((ch,xx)=>{ if(ch==='.') return; g.fillStyle=o.pal[ch]; g.fillRect(xx,yy,1,1); }));
  return CRACK_CANVAS[id]=cv;
}
const FULL_TILES={};
function fullTileCanvas(kind,x,y){
  const v=(x*7+y*13)%4, id=kind+v;
  if(FULL_TILES[id]) return FULL_TILES[id];
  const o=TILEGEN.full(kind,v), cv=document.createElement('canvas'); cv.width=16; cv.height=16; const g=cv.getContext('2d');
  o.g.forEach((row,yy)=>row.forEach((col,xx)=>{ g.fillStyle=col; g.fillRect(xx,yy,1,1); }));
  return FULL_TILES[id]=cv;
}
// Speckle overlays over the flat tile colours (TILEGEN in sprites.js): 4 variants per kind, picked by position.
const TILE_OVERLAYS={};
function tileOverlay(kind,x,y){
  const v=(x*7+y*13)%4, id=kind+v;
  if(TILE_OVERLAYS[id]) return TILE_OVERLAYS[id];
  const o=TILEGEN.gen(kind,v+1), cv=document.createElement('canvas'); cv.width=16; cv.height=16;
  const g=cv.getContext('2d');
  o.g.forEach((row,yy)=>row.forEach((ch,xx)=>{ if(ch==='.') return; g.fillStyle=o.pal[ch]; g.fillRect(xx,yy,1,1); }));
  return TILE_OVERLAYS[id]=cv;
}
// Code-generated creature sprites (sprites.js). Falls back to the emoji for kinds without a sprite.
const SPRITE_CACHE={};
const SPRITE_FLAT=new Set(['wisp','ghost','banshee']);       // lights and spirits have no body to give depth to
const SPRITE_DEPTH=0.45;       // how dark the copy behind a figure is (1 = the figure's own colour)
function spriteDark(c){ const m=/^#([0-9a-f]{6})$/i.exec(c); if(!m) return '#000000'; const n=parseInt(m[1],16); return 'rgb('+[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.round(v*SPRITE_DEPTH)).join(',')+')'; }
// A creature's picture. Most are one cell (16x16); a figure with parts that reach beyond it (wings, tails, hats) comes on a bigger square
// with its cell in the bottom middle: spriteK(cv) says how many cells wide the picture is, spriteCell(cv) gives the cell alone (for icons).
// Graphics options (the options dialog, options.js): kept in the browser; the 3D view and its picture effect have keys of their own
const OPTIONS=Object.assign({ mood:true, shadows:true, depth:true, relief:1, figLook:1, outline:false, figSmooth:false, figures:'svg', hand:true },(()=>{ try{ return JSON.parse(localStorage.getItem('dungeon-lord-options')||'{}'); }catch(e){ return {}; } })());
const spriteK=cv=>cv._cells||cv.width/16;       // an SVG figure's picture says how many tiles it covers (svg-figures.js)
function spriteCell(cv){
  if(cv.width===16) return cv;
  if(!cv._cell){ const c=document.createElement('canvas'); c.width=c.height=16; c.getContext('2d').drawImage(cv,-(cv.width-16)/2,-(cv.height-16)); cv._cell=c; }
  return cv._cell;
}
function spriteCanvas(key,t,facingRight,moving,extra){
  const id=key+'|'+(t%4)+'|'+(facingRight?1:0)+'|'+(moving?1:0)+'|'+(extra?JSON.stringify(extra):'');
  if(SPRITE_CACHE[id]) return SPRITE_CACHE[id];
  const z=ZOO[key], f=z.frame(t,facingRight,moving,extra), H=f.g.length, W=f.g[0].length, cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const g=cv.getContext('2d'), pal=f.pal?{...z.pal,...f.pal}:z.pal;
  // depth: a dark copy of the figure lies one pixel behind it (away from where it looks), so it reads as a thick cut-out; props, lights and spirits stay flat
  if(OPTIONS.depth&&!z.prop&&!SPRITE_FLAT.has(key.replace('_ally',''))){ const back=facingRight?-1:1, solid=(x,y)=>x>=0&&x<W&&f.g[y][x]!=='.'&&f.g[y][x]!=='k';
    for(let y=0;y<H-1;y++) for(let x=0;x<W;x++) if(solid(x,y)&&!solid(x+back,y)&&x+back>=0&&x+back<W){ g.fillStyle=spriteDark(pal[f.g[y][x]]||'#000000'); g.fillRect(x+back,y,1,1); } }
  f.g.forEach((row,y)=>row.forEach((ch,x)=>{ if(ch==='.') return; g.fillStyle=pal[ch]||'#f0f'; g.fillRect(x,y,1,1); }));
  return SPRITE_CACHE[id]=cv;
}
// What a humanoid wears, as sprite rules: material and tier follow the armour weight and quality, weapons and shields map to one shared sprite each.
const WEAPON_SPRITE={ dagger:'dolch', spear:'speer', sword:'schwert', axe:'axt', hammer:'hammer', mace:'keule', javelin:'speer', bow:'bogen', crossbow:'bogen', wandFire:'stab', wandBolt:'stab', wandIce:'stab' };
// How one piece of gear looks, the same at a figure, in its picture and on the floor (user, December 2026: "alles sollte überall gleich aussehen"): a weapon its
// sprite, parts and metal, and its forms in the make of whoever forged it (gear-forms.js; docs/design.md, "Formen und Machart"); a shield its family, the
// metal of its quality and its forms in its maker's make (outline, boss, rim, cover, painting, sign); armour its weight, its material (a fine piece one better, a crude one worse)
// and its forms in its maker's make (helm, body, shoulders, arms, fittings; hstyle: the helm as the old pixel sprites know it, 0 plain, 1 crested, 2 horned). null for what is no gear.
const HELM_STYLES=['plain','crest','horns'];
function gearLookOf(inst){
  const d=instDef(inst); if(!d) return null;
  if(d.type==='weapon'){ const p=partsOf(inst), sprite=WEAPON_SPRITE[d.family], forms=typeof GearForms!=='undefined'?GearForms.roll(sprite,instSeed(inst),inst.mk,p&&p.headName,inst.pf):null;
    return { type:'weapon', sprite, parts:p?{ head:p.head, len:p.len, shaft:p.shaft, pommel:p.pommel, mat:p.mat }:undefined, mat:p?p.mat:TOOLGEN.matOfTier(d.tier), forms:forms||undefined }; }
  if(d.type==='shield'){ const forms=typeof GearForms!=='undefined'?GearForms.roll(d.family,instSeed(inst),inst.mk,null,inst.pf):null;
    return { type:'shield', family:d.family, mat:TOOLGEN.matOfTier(d.tier), forms:forms||undefined }; }
  if(d.type==='armor'){ const w=d.family==='heavyArmor'?3:(d.family==='mediumArmor'?2:1), step=d.tier==='epic'?2:(d.tier==='fine'?1:(d.tier==='crude'?-1:0));
    const forms=typeof GearForms!=='undefined'?GearForms.roll(d.family,instSeed(inst),inst.mk,null,inst.pf):null, hstyle=forms?({ kamm:1, hoerner:2 }[forms.helm]||0):Math.floor(seededRng(instSeed(inst))()*3);
    return { type:'armor', family:d.family, weight:w, mat:['leder','bronze','eisen','stahl'][Math.max(0,Math.min(3,w-1+step))], hstyle, helmStyle:forms?GearForms.HELM_STYLE[forms.helm]:HELM_STYLES[hstyle], forms:forms||undefined }; }
  return null;
}
function equipLook(c){
  const e={}; let any=false;
  wornItems(c).forEach(inst=>{
    const d=instDef(inst), L=gearLookOf(inst); if(!d||!L) return;
    if(d.type==='weapon' && e.weapon && !e.weapon2 && isDualWeapon(d)){ e.weapon2=L.sprite; if(L.parts) e.wparts2=L.parts; if(L.forms) e.wforms2=L.forms; any=true; }
    else if(d.type==='weapon' && !e.weapon){ e.weapon=L.sprite; if(L.parts) e.wparts=L.parts; if(L.forms) e.wforms=L.forms; e.wmat=L.mat; any=any||!!e.weapon; }
    else if(d.type==='shield' && !e.shield){ e.shield=L.family; e.smat=L.mat; if(L.forms) e.sforms=L.forms; any=true; }
    else if(d.type==='armor' && !e.chest){ e.chest=L.weight; e.helm=L.weight; e.legs=L.weight>=3?2:1; e.hstyle=L.hstyle; e.helmStyle=L.helmStyle; e.mat=L.mat; if(L.forms) e.aforms=L.forms; any=true; }
  });
  if(!e.mat) e.mat='eisen';
  return any?e:null;
}

// A creature as a small picture (for lists and the combat bar): its sprite, standing, facing left; cached per look. null when it has no sprite.
const ICON_CACHE=new Map();
function creatureIconURL(c){
  if(typeof ZOO==='undefined') return null;
  const baseKey=c.kind||'imp', key=(c.faction==='evil' && ZOO[baseKey+'_ally']) ? baseKey+'_ally' : baseKey, z=ZOO[key]; if(!z) return null;
  const extra=key==='imp'?null:(z.humanoid?equipLook(c):undefined), id=key+'|'+JSON.stringify(extra||null);
  const sid=typeof SvgFigures!=='undefined'&&SvgFigures.active(baseKey)?id+'|'+(c.id||0):id; if(ICON_CACHE.has(sid)) return ICON_CACHE.get(sid);       // (every SVG creature looks its own)
  const svg=typeof SvgFigures!=='undefined'&&SvgFigures.active(baseKey);       // an SVG figure: its own picture, cropped to itself
  const cv=svg?SvgFigures.iconCanvas(c,baseKey==='imp'?null:(z.humanoid?equipLook(c):undefined),40):spriteCell(spriteCanvas(key,0,false,false,extra)), url=cv.toDataURL(); ICON_CACHE.set(svg?id+'|'+(c.id||0):id,url); return url;
}
function creatureIconHTML(c,px){ const u=creatureIconURL(c); return u?`<img class="spIcon" src="${u}" width="${px}" height="${px}" alt="">`:escapeHtmlText(creatureEmoji(c)); }
function escapeHtmlText(s){ return String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m])); }
// Imps are drawn smaller than the other creatures (design decision); everything else keeps the full tile scale.
// white silhouette of a sprite canvas (for the hit flash)
const SILHOUETTES=new WeakMap();
function silhouetteOf(cv){
  let s=SILHOUETTES.get(cv);
  if(!s){ s=document.createElement('canvas'); s.width=cv.width; s.height=cv.height; const g=s.getContext('2d'); g.drawImage(cv,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#fff'; g.fillRect(0,0,s.width,s.height); SILHOUETTES.set(cv,s); }
  return s;
}
// Draws the sprite of creature c at tile position (px,py); facing and walking are derived from its render movement.
function drawCreatureSprite(c,px,py,opts){
  if(capture && c===possessed && fpActive()) return true;      // the camera sits inside
  if(fogHidden(px,py,false,factionOf(c)!=='evil')) return true;       // the good and the neutral only in the light
  const baseKey=c.kind||'imp', key=(typeof ZOO!=='undefined' && c.faction==='evil' && ZOO[baseKey+'_ally']) ? baseKey+'_ally' : baseKey, z=typeof ZOO!=='undefined'&&ZOO[key];
  if(!z) return false;
  const now=Date.now();
  const svgFig=typeof SvgFigures!=='undefined'&&SvgFigures.active(baseKey);
  if(c._sx!==undefined){ const dx=px-c._sx, dy=py-c._sy; if(Math.abs(dx)>0.004||Math.abs(dy)>0.004){ c._moveAt=now; const side=capture?View3D.sideOf(dx,dy):dx; if(Math.abs(side)>0.004) c._faceRight=side>0; if(svgFig) SvgFigures.viewOf(c,dx,dy,capture?View3D.yaw:undefined); } }
  c._sx=px; c._sy=py;
  const moving=now-(c._moveAt||0)<220, t=Math.floor(now/140)+(c.id||0);
  const extra=svgFig&&baseKey!=='imp' ? equipLook(c) : key==='imp' ? (c.carryAmount>0?'gold':((c.carryOre>0||c.carryIron>0)?'ore':null)) : (z.humanoid?((opts&&opts.noWeapon)?(()=>{ const eq=equipLook(c); return eq&&eq.weapon2&&c.lastHand?Object.assign({},eq,{ weapon2:undefined }):Object.assign({},eq,{ weapon:undefined }); })():equipLook(c)):undefined);
  const pose=opts&&opts.pose;       // an SVG figure swings what it holds itself (the action's pose), turned towards a target on its left
  const cv=svgFig?SvgFigures.canvasFor(c,now,moving,extra,moving?c._view:'front',c._turn,pose,!!pose&&!c._faceRight):spriteCanvas(key,t,!!c._faceRight,moving,extra);       // an SVG figure (svg-figures.js) or the legacy pixel sprite
  const k=spriteK(cv), sc=creatureScale(c);
  const fl=(opts&&opts.flash)||0;
  const lift=(opts&&opts.lift)||0;
  if(capture){ capture.push({ kind:'creature', canvas:cv, x:px, y:py, lift, scale:sc*k, cells:k, rotation:(opts&&opts.rotation)||0, alpha:opts&&opts.alpha, flash:fl, flashCanvas:fl>0?silhouetteOf(cv):null }); return true; }
  const size=TILE*sc, sx=(px-camX)*TILE+(TILE-size)/2, sy=(py-camY)*TILE+(TILE-size)-lift*TILE, o=opts||{};
  if(c.arenaTeam!==undefined){ ctx.save(); ctx.fillStyle=c.arenaTeam?'rgba(70,130,255,0.6)':'rgba(230,60,50,0.6)'; ctx.beginPath(); ctx.ellipse(sx+size/2, sy+size-2, size*0.34, size*0.11, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.save();
  ctx.imageSmoothingEnabled=!!cv._svg;       // an SVG figure's picture is read smoothly
  if(o.alpha!==undefined) ctx.globalAlpha=o.alpha;
  const big=size*k, bx=sx-(big-size)/2, by=sy-(big-size);       // a picture wider than one cell stands with its cell on the tile
  if(o.rotation){ ctx.translate(sx+size/2, sy+size/2); ctx.rotate(o.rotation); ctx.drawImage(cv,bx-sx-size/2,by-sy-size/2,big,big); }
  else ctx.drawImage(cv,bx,by,big,big);
  if(fl>0){ ctx.globalAlpha=Math.min(1,fl)*0.9; ctx.drawImage(silhouetteOf(cv),o.rotation?bx-sx-size/2:bx,o.rotation?by-sy-size/2:by,big,big); }
  ctx.restore();
  return true;
}

const HIT_FLASH_MS=260;

// What a creature holds: its weapon sprite, if it carries one. Nobody swings anything they do not hold; every swing still leaves an arc.
function weaponSpriteOf(c){ const e=equipLook(c); return e && e.weapon ? (c.lastHand&&e.weapon2?e.weapon2:e.weapon) : null; }
function drawSwing(c, px, py, pose, lift, noTool){
  const sign=c._faceRight?1:-1, fwd=0.3+pose.ox, a=pose.anim;
  const wcv=pose.held&&!noTool ? toolCanvas(weaponSpriteOf(c)) : null, alpha=slashAlpha(pose);       // an SVG figure holds its weapon in its own hand: only the arc
  const items=[]; if(wcv) items.push([wcv,1]); if(alpha>0.02) items.push([slashCanvas(a.tint),alpha*0.9]);
  items.forEach(([cv,al])=>{
    if(capture){ capture.push({ kind:'creature', canvas:cv, x:px, y:py, scale:TOOL_S/16, rotation:-sign*pose.angle, alpha:al, ox:sign*fwd*32, lift:0.42+lift+pose.oy, oy:3 }); return; }
    const k=TILE/16, pvx=(px+0.5+sign*fwd-camX)*TILE, pvy=(py+0.62-pose.oy-lift-camY)*TILE;
    ctx.save(); ctx.imageSmoothingEnabled=false; ctx.globalAlpha=al; ctx.translate(pvx,pvy); ctx.rotate(sign*pose.angle);
    if(sign<0) ctx.scale(1,1);
    ctx.drawImage(cv, -TOOL_S/2*k, -(TOOL_S-1)*k, TOOL_S*k, TOOL_S*k); ctx.restore();
  });
}

// Zeichnet Kreatur samt Schwung und Gedanke
function drawActor(c, baseIcon){
  if(capture && c===possessed && fpActive()) return;      // first person: nothing of the body (gear icons, thoughts) in front of the camera
  let px=rx(c), py=ry(c);

  // Treffer-Feedback: kurzes Zittern und rotes Aufblitzen
  const since=Date.now()-(c.hitAt||0);
  const hitPhase = since<HIT_FLASH_MS ? 1-since/HIT_FLASH_MS : 0;
  if(hitPhase>0){
    const amp=(c.hitHard?0.16:0.09)*hitPhase;
    const k=hitPhase*hitPhase, push=(c.hitHard?0.36:0.2)*k;   // knockback: a quick shove away from the attacker that eases back
    px += (c.kbx||0)*push + Math.sin(since/22)*amp*0.3;
    py += (c.kby||0)*push + Math.cos(since/17)*amp*0.15;
  }
  // Ausweichen: kurzes seitliches Wegducken
  const dsince=Date.now()-(c.dodgeAt||0);
  if(dsince<180) px += Math.sin(dsince/28)*0.12;
  if(c.unconscious){
    if(!drawCreatureSprite(c, px, py, { rotation:Math.PI/2, alpha:0.75 })) drawEmojiFx(baseIcon, px, py, { rotation:Math.PI/2, alpha:0.75 });
  } else {
    // action animation (anim.js): the body lunges or hops, the held tool (weapon, otherwise a fist) swings
    const pose=currentPose(c);
    let lift=0;
    if(pose){
      const a=pose.anim, L=Math.hypot(a.dx,a.dy);
      if(L){ px+=a.dx/L*pose.lunge; py+=a.dy/L*pose.lunge; const sv=capture?View3D.sideOf(a.dx,a.dy):a.dx; if(Math.abs(sv)>0.01) c._faceRight=sv>0; }
      lift=pose.hop;
    }
    if(!drawCreatureSprite(c, px, py, { flash: since<130 ? 1-since/130 : 0, lift, noWeapon:!!(pose&&pose.held), pose })) drawEmoji(baseIcon, px, py, false);   // the weapon in hand is drawn by the swing instead
    if(pose) drawSwing(c, px, py, pose, lift, typeof SvgFigures!=='undefined'&&SvgFigures.active(c.kind||'imp'));
  }
  if(hitPhase>0){
    // a red veil over the creature hit
    const sx=(px-camX)*TILE, sy=(py-camY)*TILE;
    ctx.save();
    ctx.globalAlpha=hitPhase*(c.hitHard?0.55:0.35);
    ctx.fillStyle='#c8342e';
    ctx.beginPath();
    ctx.arc(sx+TILE/2, sy+TILE/2, TILE*0.40, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  }

  drawSlots(heldSlotIcons(c, !!(typeof ZOO!=='undefined' && ZOO[c.kind||'imp'] && ZOO[c.kind||'imp'].humanoid)), px, py, true);   // worn gear is part of the sprite

  const th=thoughtOf(c);
  if(th) drawThought(th, px, py, { scale:0.5, offsetY:-TILE*(0.36+0.5*Math.max(0,creatureScale(c)-1)) });       // a big creature has its thought higher up
}

// Blood stains that stay on floors and walls for a while (fx.js)
function drawStains(){
  if(typeof FX==='undefined') return;
  if(capture){ FX.stains.forEach(st=>{ if(!fogHidden(st.x,st.y,true)) capture.push(Object.assign({ kind:'stain' }, FX.stainView(st))); }); return; }
  ctx.save();
  FX.stains.forEach(st=>{
    if(fogHidden(st.x,st.y,true)) return;
    const v=FX.stainView(st), sx=(v.x-camX)*TILE, sy=(v.y-camY)*TILE, r=Math.max(1.5, v.size*TILE*0.6);
    ctx.globalAlpha=Math.max(0,Math.min(1,v.alpha)); ctx.fillStyle=v.color;
    ctx.beginPath(); ctx.ellipse(sx, sy, r, r*(v.where==='wall'?0.8:0.7), 0, 0, Math.PI*2); ctx.fill();
  });
  ctx.restore();
}
// Particles (fx.js): drawn in 2D here, collected for the 3D view while capturing
function drawParticles(){
  if(typeof FX==='undefined') return;
  if(capture){ FX.particles.forEach(p=>{ if(!fogHidden(p.x,p.y,true)) capture.push(Object.assign({ kind:'particle' }, FX.view(p))); }); return; }
  ctx.save();
  FX.particles.forEach(p=>{
    if(fogHidden(p.x,p.y,true)) return;
    const v=FX.view(p), sx=(v.x-camX)*TILE, sy=(v.y-camY)*TILE - v.z*TILE*0.7, s=Math.max(1.5, v.size*TILE);
    ctx.globalAlpha=Math.max(0, Math.min(1, v.alpha)); ctx.fillStyle=v.color;
    if(v.shape==='puff'){ ctx.beginPath(); ctx.arc(sx, sy, s/2, 0, Math.PI*2); ctx.fill(); }
    else ctx.fillRect(Math.round(sx-s/2), Math.round(sy-s/2), Math.ceil(s), Math.ceil(s));
  });
  ctx.restore();
}
function emitFx(type,x,y,opts){ if(typeof FX!=='undefined') FX.emit(type,x,y,opts); }
if(typeof FX!=='undefined') FX.solidAt=(tx,ty)=>{ if(!state||tx<0||ty<0||tx>=WORLD_COLS||ty>=WORLD_ROWS) return true; const q=state.grid[ty]&&state.grid[ty][tx]; if(!q) return true; return q.type!=='floor' && q.type!=='water'; };       // (the grid can be smaller than WORLD_ROWS while a level switches)
// what comes out of a creature when it is hit: blood colour per kind (null = bone chips)
const BLOOD={ imp:'#7a2a12', hound:'#8a1212', beetle:'#6a9a2c', fly:'#a0b030', warlock:'#7a3a9a', skeleton:null, ghoul:'#4a6a2a', zombie:'#4a6a2a', banshee:null, ghost:null, lich:null, lizard:'#4a7a2a', spider:'#5a8a3a', brood:'#8a2a4a', demon:'#c43a1c', dragon:'#8a2a24', unicorn:'#e8e0f0', angel:'#f0e8c0', fairy:'#ffe27a', wisp:null, phoenix:'#ff8a30', griffin:'#a02828', kitsune:'#a02828', yule:'#a02828', gnome:'#a02828', guardian:'#f0e8c0', darkelf:'#7a1a1a', vampire:'#5a0a0a', dryad:'#8ab030', golem:null, priest:'#7a1a1a', barbarian:'#b01818', thief:'#b01818', worker:'#b01818', wizard:'#b01818', knight:'#b01818' };
function bloodOf(c){ const k=c.kind||'imp'; return k in BLOOD ? BLOOD[k] : '#b01818'; }
// ---- feedback on every blow: a number (or "daneben") over the one struck, a marker on the crosshair when you strike in first person, a red flash when you are hit ----
function combatText(att,def,kind,val,crit){ floatTexts.push([att,def,kind,val,crit]); if(floatTexts.length>40) floatTexts.shift(); }
function showCombatText(att,def,kind,val,crit){
  try{
    if(screen!=='level'||!state) return;
    const vp=document.getElementById('viewport'); if(!vp) return;
    if(att===possessed && fpActive()) fpMarker(kind,val,crit);
    if(def===possessed && fpActive() && kind==='hit') fpHurt(val,def);
    const wx=rx(def)+0.5, wy=ry(def)+0.5; let p;
    if(view3dOn && View3D.ready){ p=View3D.project(wx,wy,1.3); if(p.behind) return; } else p={ x:(wx-camX)*TILE*zoom, y:(wy-camY)*TILE*zoom-8 };
    if(p.x<0||p.y<0||p.x>vp.clientWidth||p.y>vp.clientHeight) return;
    if(vp.querySelectorAll('.cText').length>28) return;
    const el=document.createElement('div'); el.className='cText '+kind+(crit?' crit':'')+((att&&att.faction==='good')?' foe':' own');
    el.textContent=kind==='miss'?'daneben':String(Math.round(val)); el.style.left=(p.x+(Math.random()*14-7))+'px'; el.style.top=p.y+'px';
    vp.appendChild(el); setTimeout(()=>el.remove(),950);
  }catch(e){ /* a number that cannot be placed is left out */ }
}
function fpMarker(kind,val,crit){
  const el=document.getElementById('fpHit'); if(!el) return;
  el.className=''; void el.offsetWidth; el.textContent=kind==='miss'?'daneben':'✕ '+Math.round(val); el.className='on '+kind+(crit?' crit':'');
}
function fpHurt(dmg,def){
  const el=document.getElementById('fpHurt'); if(!el) return;
  el.style.setProperty('--hurt',Math.min(0.75,0.3+dmg/Math.max(1,def.maxHp)*2.5)); el.className=''; void el.offsetWidth; el.className='on';
}
function hitFx(attacker, defender, dmg, crit, killed){
  combatText(attacker,defender,'hit',dmg,crit);
  const ax=rx(attacker), ay=ry(attacker), dx=rx(defender)-ax, dy=ry(defender)-ay, L=Math.hypot(dx,dy)||1;
  defender.kbx=dx/L; defender.kby=dy/L;                    // visual knockback, away from the attacker
  const col=bloodOf(defender), px=rx(defender), py=ry(defender);
  if(typeof SFX!=='undefined') SFX.play(killed?'kill':(crit?'crit':'hit'),{ x:defender.x, y:defender.y });
  if(typeof FX==='undefined') return;
  if(col){ FX.blood(px, py, dx, dy, Math.min(24, 6+Math.round(dmg*1.3)+(crit?6:0)), col, { big:crit, power:crit?5:3.8 }); }
  else { for(let i=0;i<4;i++) FX.emit('chip', px, py, { color:'#e8dcc8' }); }
  if(killed) FX.gibs(px, py, col||'#c8c0b0', true, 9);
}

function blinkOn(periodMs){ return Math.floor(Date.now()/periodMs)%2===0; }

// ---- 3D view: terrain info, capture of the 2D draw calls, screen overlay ----
function fogTint3d(x,y){ const v=state.fogA?state.fogA[y*WORLD_COLS+x]:0; return v>=0.15?`rgba(5,4,3,${v>=0.8?0.9:(v>=0.45?0.6:0.3)})`:undefined; }
// what the player has not seen looks like plain rock, not black (user, December 2026): bedrock shows as bedrock, gold as gold, a diamond field as gold
// too; caves, water and the enemy's tunnels under the fog are rock to the eye
function fogLook(t){
  if(t.type==='bedrock') return { full:'bedrock', color:COLORS.bedrock, kind:null };
  return wallBaseSpec({ type:'rock', gold:t.type==='rock'&&!!(t.gold||t.gem) });
}
function fogLook3d(t){
  const base=fogLook(t);
  if(t.type==='bedrock') return { wall:true, fullWall:'bedrock', color:base.color, kind:null };
  return { wall:true, color:base.color, kind:base.kind, mass:true, rim:0, faces:[base,base,base,base] };
}
function tileInfo3d(x,y){
  const t=state.grid[y][x];
  if(!fogSeen(t)) return fogLook3d(t);
  if(isHidden(x,y)) return { wall:true, color:COLORS.rock, kind:'rock' };
  if(t.type==='floor'){ const sp=floorSpec(t); return { wall:false, full:sp.full, color:sp.color, kind:sp.kind, tint:fogTint3d(x,y)||(t.goodRoom&&!t.owned)?'rgba(60,110,220,0.32)':((t.enemy&&!t.owned)?'rgba(150,25,25,0.3)':undefined) }; }
  if(t.type==='water'){
    if(t.room==='bridge'&&TILEGEN.has('bridge')) return { wall:false, full:'bridge' };
    return { wall:false, water:true, lava:!!t.lava, color:t.lava?COLORS.lava:COLORS.water, kind:null };
  }
  if(t.type==='bedrock'){
    if(t.tree) return { wall:true, fullWall:'tree', color:'#4a3320', kind:null };
    if(t.arenaWall && TILEGEN.has('wall:arena')){
      // the arena's wall (and its low obstacles): dressed stone towards the yard, a cut-stone cap; the side away from the yard stays bare bedrock
      const open=(nx,ny)=>{ const n=state.grid[ny]&&state.grid[ny][nx]; return !!n&&(n.type==='floor'||n.type==='water')&&fogSeen(n); };
      const rim=(open(x+1,y)?1:0)|(open(x-1,y)?2:0)|(open(x,y+1)?4:0)|(open(x,y-1)?8:0), dressed={ full:'wall:arena' }, bare={ full:'bedrock' };
      const face=bit=>t.low?dressed:((rim&bit)?{ full:'wall:arena', face:true }:bare);
      return { wall:true, low:!!t.low, color:'#8a7650', kind:null, top:'#bca27a', cap:true, rim, faces:[face(1),face(2),face(4),face(8)] };
    }
    return { wall:true, fullWall:'bedrock', color:COLORS.bedrock, kind:null };
  }
  const base=wallBaseSpec(t);
  // which sides face open, seen ground (bit 1 +x, 2 -x, 4 +y, 8 -y): there the top gets a lit edge and the face a shaded foot; rock with no open side is a dark mass
  const open=(nx,ny)=>{ if(nx<0||ny<0||nx>=WORLD_COLS||ny>=WORLD_ROWS) return false; const n=state.grid[ny][nx]; return (n.type==='floor'||n.type==='water')&&fogSeen(n)&&!isHidden(nx,ny); };
  const rim=(open(x+1,y)?1:0)|(open(x-1,y)?2:0)|(open(x,y+1)?4:0)|(open(x,y-1)?8:0);
  const face=(f,bit)=>(rim&bit)?Object.assign({},f,{ face:true }):f;
  return { wall:true, crack:crackStage(t), color:base.color, kind:base.kind, fullWall:base.full, top: t.reinforced?'#6c6a68':undefined, cap:!!t.reinforced, rim, mass:!rim&&!t.reinforced,
    faces:[face(wallFaceSpec(base,x+1,y,t.reinforced),1), face(wallFaceSpec(base,x-1,y,t.reinforced),2), face(wallFaceSpec(base,x,y+1,t.reinforced),4), face(wallFaceSpec(base,x,y-1,t.reinforced),8)] };
}
const wallTorchSpot=(x,y)=>(((x*73856093)^(y*19349663))>>>0)%4===0;
// each arena team's banners: up to three on the yard's wall behind its camp (3D only), on spots without a torch
function arenaBannerItems(){
  const a=state.arena;
  if(!a.bannerSpots){
    a.bannerSpots=[];
    const wallOf=(x,y)=>{ for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]]){ const n=state.grid[y+dy]&&state.grid[y+dy][x+dx]; if(n&&n.arenaWall&&!n.low) return { dx, dy }; } return null; };
    const cand=[]; for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x]; if(t.type!=='floor'||t.room==='bridge'||wallTorchSpot(x,y)) continue; const w=wallOf(x,y); if(w) cand.push({ x, y, wall:w }); }
    a.anchors.forEach((an,ti)=>{ const picked=[];
      cand.slice().sort((p,q)=>(Math.abs(p.x-an.x)+Math.abs(p.y-an.y))-(Math.abs(q.x-an.x)+Math.abs(q.y-an.y))).forEach(c=>{
        if(picked.length<3 && picked.every(p=>Math.abs(p.x-c.x)+Math.abs(p.y-c.y)>=3) && a.bannerSpots.every(p=>Math.abs(p.x-c.x)+Math.abs(p.y-c.y)>=3)) picked.push(c); });
      picked.forEach(c=>a.bannerSpots.push(Object.assign({ team:ti },c))); });
  }
  return a.bannerSpots.filter(b=>fogSeen(state.grid[b.y][b.x])).map(b=>({ kind:'prop', key:'wallBanner'+b.team, x:b.x, y:b.y, wall:b.wall }));
}
// decorative torches on the walls next to conquered floor (3D only): a fixed pattern by tile position, each one a light source
function wallTorchItems(){
  const out=[], now=Math.floor(Date.now()/280);
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    const t=state.grid[y][x];
    if(t.type!=='floor'||!t.owned||isHidden(x,y)||!fogSeen(t)) continue;
    if(!wallTorchSpot(x,y)) continue;
    for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
      const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=WORLD_COLS||ny>=WORLD_ROWS) continue;
      const n=state.grid[ny][nx]; if(!((n.type==='rock'&&(n.reinforced||t.room))||(n.arenaWall&&!n.low))) continue;      // torches hang on reinforced walls, on any wall of a room and on the arena's wall
      out.push({ kind:'wallTorch', key:'torch', canvas:spriteCanvas('prop_flame',now,false,false), x, y, dx, dy, wx:x+0.5+dx*0.5, wz:y+0.5+dy*0.5, wy:0.7 });   // fixed to the wall face, leaning away from it
      break;
    }
  }
  if(state.arena) arenaBannerItems().forEach(it=>out.push(it));
  // the throne room glows, lava lights what lies next to it (light sources without a picture)
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x]; if(isHidden(x,y)) continue;
    if(t.room==='throne'&&(x+y)%3===0) out.push({ kind:'light', key:'throne', x, y });
    else if(t.type==='water'&&t.lava&&(((x*31)^(y*17))&3)===0) out.push({ kind:'light', key:'lava', x, y }); }
  return out;
}
function drawOverlay3d(){
  const g=realCtx;
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,canvas.width,canvas.height);
  g.setTransform(viewDpr,0,0,viewDpr,0,0);
  const quad=(x,y,w,h,hgt)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,b])=>View3D.project(a,b,hgt));
  const trace=pts=>{ g.beginPath(); if(pts.some(p=>p.behind)) return false; pts.forEach((p,i)=> i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); return true; };       // (a corner behind the camera projects anywhere: long stripes, user's picture)
  const WALLH=View3D.WALL;
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    const t=state.grid[y][x];
    if(t.marked||(t.fakeMarked&&disguised(x,y))){ if(!trace(quad(x+0.1,y+0.1,0.8,0.8,WALLH))) continue; g.strokeStyle=COLORS.mark; g.lineWidth=2; g.stroke(); g.fillStyle='rgba(212,175,55,0.25)'; g.fill(); }
    if(t.queuedRoom && ROOM_TYPES[t.queuedRoom]){ trace(quad(x+0.1,y+0.1,0.8,0.8,0.02)); g.setLineDash([4,3]); g.strokeStyle=ROOM_TYPES[t.queuedRoom].color; g.lineWidth=2; g.stroke(); g.setLineDash([]); g.fillStyle='rgba(255,255,255,0.12)'; g.fill(); }
  }
  if(selectedRoomTiles) selectedRoomTiles.forEach(t=>{ trace(quad(t.x,t.y,1,1,0.03)); g.fillStyle='rgba(212,175,55,0.22)'; g.fill(); g.strokeStyle='rgba(212,175,55,0.85)'; g.lineWidth=2; g.stroke(); });
  if(dragStart && dragCurrent){
    const x0=Math.min(dragStart.x,dragCurrent.x), x1=Math.max(dragStart.x,dragCurrent.x), y0=Math.min(dragStart.y,dragCurrent.y), y1=Math.max(dragStart.y,dragCurrent.y);
    trace(quad(x0,y0,x1-x0+1,y1-y0+1,WALLH)); g.strokeStyle = (dragMode==='unmark'||dragMode==='demolish') ? 'rgba(198,90,90,0.9)' : 'rgba(212,175,55,0.9)'; g.lineWidth=2; g.stroke();
  }
}
// a picture of the level (2D, or what the 3D view takes from it); `drawing` marks it, so that nothing drawn draws from the simulation's stream
function draw(){ drawing++; try{ return drawPicture(); } finally{ drawing--; } }
function drawPicture(){
  if(window.DLAgent&&DLAgent.noDraw&&!DLAgent.drawing) return;       // the agent mode draws only when asked (DLAgent.draw)
  if(!view3dOn || !View3D.ready){
    // in 2D the hand is the mouse cursor itself: a still picture of what a click would do (hand.js)
    if(typeof HandArt!=='undefined'&&!panDrag){ if(OPTIONS.hand!==false&&boardPointer){ const hc=handContext(Math.floor(boardPointer.x/(TILE*zoom)+camX),Math.floor(boardPointer.y/(TILE*zoom)+camY)), cur=HandArt.cursor(hc.pose,hc.color); if(canvas.style.cursor!==cur) canvas.style.cursor=cur; } else if(canvas.style.cursor.startsWith('url')) canvas.style.cursor=''; }
    return draw2d();
  }
  const saved={ camX, camY, VIEW_COLS, VIEW_ROWS };
  capture=[]; ctx=dummyCtx; camX=0; camY=0; VIEW_COLS=WORLD_COLS; VIEW_ROWS=WORLD_ROWS;
  try{ draw2d(); } finally { ctx=realCtx; ({ camX, camY, VIEW_COLS, VIEW_ROWS }=saved); }
  const items=capture; capture=null;
  wallTorchItems().forEach(it=>items.push(it));
  if(typeof SFX!=='undefined') SFX.listener(fpActive()?possessed.fx||possessed.x:camX+VIEW_COLS/2, fpActive()?possessed.fy||possessed.y:camY+VIEW_ROWS/2);
  fpPose=fpActive()?currentPose(possessed):null;
  View3D.setFirstPerson(fpActive()?{ x:rx(possessed), y:ry(possessed), yaw:possessed.fpYaw, kick:fpPose?fpPose.kick:0, hop:fpPose?fpPose.hop*0.6:0 }:null);
  View3D.setFog(fpActive()?5:26, fpActive()?15:70);       // through a creature's eyes nobody sees far
  const hand=OPTIONS.hand!==false&&boardPointer&&!fpActive()?View3D.pickPoint(boardPointer.x,boardPointer.y):null;
  View3D.setHand(hand,hand?Object.assign(handContext(Math.floor(hand.x),Math.floor(hand.z)),{ press:boardPress }):null); canvas.style.cursor=hand?'none':'';
  View3D.setSize(WORLD_COLS, WORLD_ROWS);       // (a new map of another size, e.g. an arena after a level: the old tile meshes go)
  View3D.render(tileInfo3d, items, camX+VIEW_COLS/2, camY+VIEW_ROWS/2, VIEW_ROWS);
  updateFpHud();
  drawOverlay3d();
}
function draw2d(){
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(zoom*viewDpr,0,0,zoom*viewDpr,0,0);
  const digTiles=new Set(state.imps.filter(i=>i.state==='digging' && i.digTile).map(i=>i.digTile.x+','+i.digTile.y));
  const reinforceTiles=new Set(state.imps.filter(i=>i.state==='reinforcing' && i.wallTile).map(i=>i.wallTile.x+','+i.wallTile.y));
  const buildTiles=new Set(state.imps.filter(i=>(i.state==='building'||i.state==='buildingBridge') && i.buildTile).map(i=>i.buildTile.x+','+i.buildTile.y));
  const claimTiles=new Set(state.imps.filter(i=>i.state==='claiming' && i.claimTile).map(i=>i.claimTile.x+','+i.claimTile.y));

  const startX=Math.max(0, Math.floor(camX));
  const endX=Math.min(WORLD_COLS-1, Math.floor(camX)+Math.ceil(VIEW_COLS));
  const startY=Math.max(0, Math.floor(camY));
  const endY=Math.min(WORLD_ROWS-1, Math.floor(camY)+Math.ceil(VIEW_ROWS));

  for(let y=startY;y<=endY;y++){
    for(let x=startX;x<=endX;x++){
      const t=state.grid[y][x];
      const px=(x-camX)*TILE, py=(y-camY)*TILE;

      // collecting for the 3D view: it takes the ground itself (tileInfo3d), so of a tile only what stands on it is collected (piles, beds,
      // props); the painting below went onto a hidden canvas for nothing (code review, December 2026)
      if(capture){ if(!fogSeen(t) || isHidden(x,y)) continue; }
      else {
      if(!fogSeen(t)){ const fl=fogLook(t); if(fl.full){ ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(fullTileCanvas(fl.full,x,y),px,py,TILE,TILE); ctx.restore(); } else { ctx.fillStyle=fl.color; ctx.fillRect(px,py,TILE,TILE); } ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.strokeRect(px+0.5,py+0.5,TILE-1,TILE-1); if(t.marked||(t.fakeMarked&&disguised(x,y))){ ctx.strokeStyle=COLORS.mark; ctx.lineWidth=2; ctx.strokeRect(px+3,py+3,TILE-6,TILE-6); ctx.lineWidth=1; } continue; }
      if(isHidden(x,y)){
        ctx.fillStyle=COLORS.fog;
        ctx.fillRect(px,py,TILE,TILE);
        ctx.strokeStyle='rgba(0,0,0,0.4)';
        ctx.strokeRect(px+0.5,py+0.5,TILE-1,TILE-1);
        if(t.fakeMarked){
          ctx.strokeStyle=COLORS.mark; ctx.lineWidth=2;
          ctx.strokeRect(px+3,py+3,TILE-6,TILE-6);
          ctx.lineWidth=1;
        }
        continue;
      }

      let color;
      if(t.type==='floor'){
        if(t.room && ROOM_TYPES[t.room]) color=ROOM_TYPES[t.room].color;
        else color = t.owned ? COLORS.floor : COLORS.floorNeutral;
      } else if(t.type==='water'){
        color = t.lava ? COLORS.lava : COLORS.water;
      } else if(t.type==='bedrock'){
        color = COLORS.bedrock;
      } else {
        color = (t.gem && t.gemRevealed) ? COLORS.gemRock : (t.crystal&&t.gold) ? COLORS.crystalRock : (t.gold||t.gem) ? COLORS.goldRock : t.ore ? ORE_ROCK_COLOR : COLORS.rock;
      }
      const look=tileLook2d(x,y,t);
      if(look && look.full){
        ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(fullTileCanvas(look.full,x,y),px,py,TILE,TILE); ctx.restore();
      } else {
        ctx.fillStyle=color;
        ctx.fillRect(px,py,TILE,TILE);
        if(typeof TILEGEN!=='undefined' && t.type!=='water' && t.type!=='bedrock'){
          const kind = t.type==='floor' ? 'floor' : (look?look.kind:'rock');
          ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(tileOverlay(kind,x,y),px,py,TILE,TILE); ctx.restore();
        }
      }
      if(t.type==='floor' && t.goodRoom && !t.owned){ ctx.fillStyle='rgba(60,110,220,0.3)'; ctx.fillRect(px,py,TILE,TILE); }
      else if(t.type==='floor' && t.enemy && !t.owned){ ctx.fillStyle='rgba(150,25,25,0.28)'; ctx.fillRect(px,py,TILE,TILE); }
      const cs=crackStage(t);
      if(cs>0){ ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(crackCanvas(cs,x,y),px,py,TILE,TILE); ctx.restore(); }
      ctx.strokeStyle='rgba(0,0,0,0.28)';
      ctx.strokeRect(px+0.5,py+0.5,TILE-1,TILE-1);
      if(t.type==='water'){
        const wavePhase = Math.floor((Date.now() + (x*137 + y*271)) / 700) % 2 === 0;
        ctx.strokeStyle=t.lava?'rgba(255,220,90,0.45)':'rgba(255,255,255,0.18)'; ctx.lineWidth=1;
        ctx.beginPath();
        if(wavePhase){
          ctx.moveTo(px+4, py+TILE/2);
          ctx.quadraticCurveTo(px+TILE/2, py+TILE/2-4, px+TILE-4, py+TILE/2);
        } else {
          ctx.moveTo(px+TILE-4, py+TILE/2);
          ctx.quadraticCurveTo(px+TILE/2, py+TILE/2+4, px+4, py+TILE/2);
        }
        ctx.stroke();
      }
      if(t.gem && t.gemRevealed){
        // wandernder Glanzpunkt - die Kachel soll deutlich wertvoller wirken als normales Erz
        const phase=Math.floor((Date.now() + (x*211 + y*97)) / 450) % 4;
        const spots=[[0.3,0.3],[0.7,0.35],[0.6,0.7],[0.35,0.65]];
        const [sx,sy]=spots[phase];
        ctx.fillStyle='rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(px+TILE*sx, py+TILE*sy, 2, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle='rgba(228,200,255,0.45)';
        ctx.beginPath();
        ctx.arc(px+TILE*(1-sx), py+TILE*(1-sy), 1.5, 0, Math.PI*2);
        ctx.fill();
      }
      if(t.reinforced){
        ctx.lineWidth=4; ctx.lineCap='square';
        const edges=[
          {dx:0,dy:-1, x1:px,      y1:py,      x2:px+TILE, y2:py},
          {dx:0,dy:1,  x1:px,      y1:py+TILE, x2:px+TILE, y2:py+TILE},
          {dx:-1,dy:0, x1:px,      y1:py,      x2:px,      y2:py+TILE},
          {dx:1,dy:0,  x1:px+TILE, y1:py,      x2:px+TILE, y2:py+TILE}
        ];
        edges.forEach(edge=>{
          const nx=x+edge.dx, ny=y+edge.dy;
          if(nx>=0&&nx<WORLD_COLS&&ny>=0&&ny<WORLD_ROWS){
            const nt=state.grid[ny][nx];
            if(nt.type==='floor' && nt.owned){
              const roomColor = nt.room && ROOM_TYPES[nt.room] ? ROOM_TYPES[nt.room].color : null;
              ctx.strokeStyle = roomColor ? lightenColor(roomColor, 70) : COLORS.reinforced;
              ctx.beginPath(); ctx.moveTo(edge.x1,edge.y1); ctx.lineTo(edge.x2,edge.y2); ctx.stroke();
            }
          }
        });
        ctx.lineWidth=1;
      }
      if(t.marked){
        ctx.strokeStyle=COLORS.mark; ctx.lineWidth=2;
        ctx.strokeRect(px+3,py+3,TILE-6,TILE-6);
        ctx.lineWidth=1;
      }
      if(t.queuedRoom){
        const def=ROOM_TYPES[t.queuedRoom];
        ctx.save();
        ctx.setLineDash([4,3]);
        ctx.strokeStyle = def ? def.color : COLORS.mark;
        ctx.lineWidth=2;
        ctx.strokeRect(px+3,py+3,TILE-6,TILE-6);
        ctx.restore();
      }
      const key=x+','+y;
      if(digTiles.has(key) && blinkOn(300)){ ctx.fillStyle='rgba(212,175,55,0.35)'; ctx.fillRect(px,py,TILE,TILE); }
      if(reinforceTiles.has(key) && blinkOn(300)){ ctx.fillStyle='rgba(157,180,201,0.4)'; ctx.fillRect(px,py,TILE,TILE); }
      if(buildTiles.has(key) && blinkOn(300)){ ctx.fillStyle='rgba(92,74,46,0.55)'; ctx.fillRect(px,py,TILE,TILE); }
      if(claimTiles.has(key) && blinkOn(300)){ ctx.fillStyle='rgba(232,220,200,0.3)'; ctx.fillRect(px,py,TILE,TILE); }
      }
      const pileIcons=tileSlotIcons(t, x, y);
      if(pileIcons.length) drawSlots(pileIcons, x, y, false);
      if(t.lairOwner!=null) drawEmoji('🛏️', x, y, false);
      if(t.table) drawProp('roundtable', x, y);
      if(t.sword) drawProp('excalibur', x, y);
      if(t.pelt) drawProp('pelt', x, y);
    }
  }

  if(state.grid[2] && state.grid[2][2] && state.grid[2][2].room==='throne'){
    drawEmoji('👑', 2, 2, false);
  }

  drawStains();
  const allRooms=computeRooms();
  allRooms.forEach(room=>{
    const def=ROOM_TYPES[room.type];
    if(def && def.icon){
      drawEmoji(def.icon, roomAnchor(room).x, roomAnchor(room).y, false);
    }
  });

  // the entrance and the portal: a big spiral (a fire ring) over their whole 3x3 area in 2D; in 3D a shaft and a standing gate
  allRooms.filter(r=>r.type==='entrance' || r.type==='portal').forEach(room=>{
    const minX=Math.min(...room.tiles.map(t=>t.x));
    const minY=Math.min(...room.tiles.map(t=>t.y));
    const w=Math.max(...room.tiles.map(t=>t.x))-minX+1;
    const h=Math.max(...room.tiles.map(t=>t.y))-minY+1;
    // Portal effect: turns step by step against the clock
    const spin=-(Math.floor(Date.now()/400)%4)*Math.PI/2;
    if(capture){ const gx=minX+(w-1)/2, gy=minY+(h-1)/2; if(!fogHidden(gx,gy)) capture.push({ kind:'gate', gate:room.type, x:gx, y:gy, w, h }); return; }       // in 3D: a shaft and a standing gate (view3d.js)
    drawFloorArt(portalArt(room.type==='portal', Math.floor(Date.now()/220)%2), minX+(w-1)/2, minY+(h-1)/2, { scale:Math.max(w,h)*1.9, alpha:room.type==='portal'?0.8:0.7, rotation:room.type==='portal' ? 0 : spin });
  });

  dormitoryTorchSpots().forEach(spot=> drawEmoji('🕯️', spot.x, spot.y, false));
  dummySpots().forEach(s=> drawProp('dummy', s.x, s.y));
  altarSpots().forEach(s=> drawProp('altar', s.x, s.y));
  graveSpots().forEach(s=>{ if(state.graves&&state.graves[s.x+','+s.y]) drawProp('tomb', s.x, s.y); });
  bathRooms().forEach(r=>{ const L=bathLayout(r), warm=bathOf(r).heat>=BATH_WARM; drawProp('furnace', L.stove.x, L.stove.y);       // the stove, the pools (steaming while warm)
    L.pools.forEach(p=>{ drawProp('trough', p.x, p.y); if(warm) drawEmoji('♨️', p.x, p.y, false); }); });
  roomsOfType('tavern').forEach(r=>{ const L=tavernLayout(r), tv=tavernOf(r); if(L.kitchen) drawProp('furnace', L.kitchen.x, L.kitchen.y);       // the kitchen's hearth, the tables, the meals on them
    L.tables.forEach(t=>{ drawProp('roundtable', t.x, t.y); if(tv.meals[t.x+','+t.y]) drawEmoji('🍗', t.x, t.y, false); }); });
  roomsOfType('armory',1).forEach(r=>roomBlockSpots(r,2).forEach(s=> drawProp('shelf', s.x, s.y)));
  roomsOfType('guardpost',1).forEach(r=>r.tiles.forEach(s=> drawProp('banner', s.x, s.y)));

  allRooms.filter(r=>r.type==='library' && r.tiles.length>=LIBRARY_MIN_SIZE).forEach(room=>{
    libraryShelfSpots(room).forEach(spot=> drawEmoji(state.libraryBooks[spot.x+','+spot.y] ? '📕' : '📚', spot.x, spot.y, false));
  });

  allRooms.filter(r=>r.type==='arena').forEach(room=>{
    const lay=arenaLayout(room);
    if(!lay) return;
    const a=peekArena(room);
    const running=arenaFightRunning(room);
    // seats as benches, pedestals marked
    lay.seats.forEach(s=> drawEmojiFx('🪑', s.x, s.y, { scale:0.6, alpha:0.5 }));
    lay.podiums.forEach((p,i)=>{
      const busy=!!a.fighters[i];
      drawEmojiFx(busy ? '⚔️' : '🔲', p.x, p.y, { scale:0.7, alpha:busy?0.9:0.35 });
    });
    if(running && blinkOn(400)) drawEmojiFx('⚔️', (lay.podiums[0].x+lay.podiums[1].x)/2, (lay.podiums[0].y+lay.podiums[1].y)/2, { scale:1.2 });
    if(a.cheer>0) drawEmojiFx('🎉', lay.podiums[0].x, lay.podiums[0].y-1, { scale:0.9 });
  });

  allRooms.filter(r=>r.type==='forge' && r.tiles.length>=FORGE_MIN_SIZE).forEach(room=>{
    const f=peekForge(room);
    forgeStations(room).forEach(st=>{
      st.bricks.forEach(b=> drawEmojiSeamTint(INGOT_EMOJI, b.x, b.y, SEAM_COLOR, INGOT_TINTS[0]));
      // Das Feuer lodert, solange dort jemand arbeitet
      const busy=(f.workers||[]).length>0;
      drawEmoji(busy && blinkOn(250) ? '🔥' : '🜂', st.fire.x, st.fire.y, false);
    });
    // Ausruestungsregale (Stufe 3): gestapelte Symbole
    forgeShelfSpots(room).forEach(s=>{
      const list=(f.shelves||{})[s.x+','+s.y]||[];
      const empty = s.type==='weapon' ? '🗡️' : s.type==='armor' ? '🧥' : '🛡️';
      if(!list.length){
        drawEmojiFx(empty, s.x, s.y, { alpha:0.25, scale:0.9 });
      } else {
        drawSlots(list.slice(0,SHELF_CAPACITY), s.x, s.y, false);       // each piece as its own picture
      }
    });
  });

  allRooms.filter(r=>r.type==='smelter' && r.tiles.length>=SMELTER_MIN_SIZE).forEach(room=>{
    const st=smelterStations(room);
    if(!st) return;
    const s=peekSmelter(room);
    // Bloomery: burns visibly while heat builds up
    drawEmoji(s.heatWindow>0 && blinkOn(250) ? '🔥' : '🗼', st.kiln.x, st.kiln.y, false);
    if(s.ore>0) drawSlots(Array(Math.min(3,s.ore)).fill(ORE_EMOJI), st.kiln.x, st.kiln.y, false);
    drawEmoji('💨', st.bellows.x, st.bellows.y, false);
    drawEmoji('🪵', st.anvil.x, st.anvil.y, false);
    st.bench.forEach(b=> drawEmoji('🪑', b.x, b.y, false));
    // The bloom lies visibly on the anvil and blinks when it is about to cool
    if(s.bloom){
      const cooling = s.bloom.heat < BLOOM_HEAT_TICKS*0.35;
      drawEmojiCluster(cooling && blinkOn(200) ? '🌑' : '🔴', st.anvil.x, st.anvil.y, Math.min(3, s.bloom.count||1));
    }
    if((s.ironReady||0)>0) drawEmojiSeamTint(INGOT_EMOJI, st.anvil.x, st.anvil.y, SEAM_COLOR, INGOT_TINTS[0]);
  });

  allRooms.filter(r=>r.type==='hatchery' && r.tiles.length>=HATCHERY_MIN_SIZE).forEach(room=>{
    const anchor=roomAnchor(room);
    drawEmoji('🥣', anchor.x, anchor.y, false);
    const h=state.hatcheries[hatcheryKey(anchor.x,anchor.y)];
    if(h){
      (h.feed||[]).forEach(f=> drawEmoji('🌾', f.x, f.y, false));
      const spots=chickenSpots(room, anchor, h.chickens.length);
      h.chickens.forEach((ch,i)=>{
        const sx = ch.x!==undefined ? ch.x : (spots[i]||anchor).x;
        const sy = ch.y!==undefined ? ch.y : (spots[i]||anchor).y;
        if(!drawProp(ch.stage==='adult'?'chicken':'chick', sx, sy, { seed:ch.id })) drawEmoji(ch.stage==='adult' ? '🐔' : '🐣', sx, sy, false);       // (each chicken its own look, by its id)
      });
    }
  });

  // Lagerbestand zeichnen: jedes Gut belegt eigene Kacheln, damit sich nichts ueberlagert
  const usedSlots=new Set();
  const storageContents=[]; // remembers what lies on which tile (for the inspector)

  const placeGood=(goodId, total, drawFn)=>{
    if(total<=0) return 0;
    let left=total;
    const slots=computeStorageSlots(goodId);
    for(const slot of slots){
      if(left<=0) break;
      const key=slot.x+','+slot.y;
      if(usedSlots.has(key)) continue;
      const amount=Math.min(slot.cap, left);
      left-=amount;
      usedSlots.add(key);
      storageContents.push({x:slot.x, y:slot.y, goodId, amount});
      drawFn(slot, amount);
    }
    return total-left; // tatsaechlich untergebrachte Menge
  };

  placeGood('gold', state.gold, (slot,amount)=> drawSlots(Array(amount).fill('🪙'), slot.x, slot.y, false));
  if(state.banners){ if(state.banners.evil) drawEmoji('🚩',state.banners.evil.x,state.banners.evil.y,false); if(state.banners.good) drawEmoji('🏳️',state.banners.good.x,state.banners.good.y,false); }       // the banners of both sides
  placeGood('ore', state.ore||0, (slot,amount)=> drawSlots(Array(amount).fill(ORE_EMOJI), slot.x, slot.y, false));
  placeGood('iron', state.iron||0, (slot,amount)=> drawSlots(Array(amount).fill(INGOT_EMOJI), slot.x, slot.y, false));
  state.storageContents=storageContents;

  if(selectedRoomTiles){
    selectedRoomTiles.forEach(t=>{
      if(t.x<startX||t.x>endX||t.y<startY||t.y>endY) return;
      const px=(t.x-camX)*TILE, py=(t.y-camY)*TILE;
      ctx.fillStyle='rgba(212,175,55,0.16)';
      ctx.fillRect(px,py,TILE,TILE);
      ctx.strokeStyle='rgba(212,175,55,0.85)'; ctx.lineWidth=2;
      ctx.strokeRect(px+1,py+1,TILE-2,TILE-2);
      ctx.lineWidth=1;
    });
  }

  state.imps.forEach(imp=>{
    if(imp.held) return;
    drawActor(imp, '👹');
    if(imp.hasteTicks>0 && blinkOn(200)) drawThought('⏩', rx(imp), ry(imp), { scale:0.5, offsetX:-TILE*0.3 });
  });

  state.creatures.forEach(c=>{
    if(c.held) return;
    drawActor(c, creatureEmoji(c));
  });

  state.corpses.forEach(c=> drawCorpse(c));

  // Feinde bekommen eine rote Markierung, damit sie sofort auffallen
  state.creatures.forEach(c=>{
    if(c.held || c.unconscious || factionOf(c)==='evil') return;
    const px=(rx(c)-camX)*TILE, py=(ry(c)-camY)*TILE;
    ctx.save();
    ctx.strokeStyle='rgba(200,60,50,0.9)';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(px+TILE/2, py+TILE/2, TILE*0.44, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
  });

  // Besessene Kreatur bekommt einen deutlich sichtbaren Ring
  if(possessed && !possessed.held && !(capture && fpActive())){
    const px=(rx(possessed)-camX)*TILE, py=(ry(possessed)-camY)*TILE;
    ctx.save();
    ctx.strokeStyle=blinkOn(400) ? 'rgba(212,175,55,0.95)' : 'rgba(255,255,255,0.8)';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(px+TILE/2, py+TILE/2, TILE*0.44, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
    drawThought('👁️', rx(possessed), ry(possessed), { scale:0.55, offsetY:-TILE*0.38 });
  }

  state.looseItems.forEach(it=>{
    let icon='🪙';
    if(it.kind==='book') icon='📕';
    else if(it.kind==='chicken') icon='🐔';
    else if(it.kind==='equipment'){ if(drawItem(looseInst(it), it.x, it.y)) return; const d=itemDef(it.itemId); icon=d?d.icon:'❔'; }       // a piece of gear: its own picture
    drawEmoji(icon, it.x, it.y, false);
  });

  // Short-lived effects, in the same blinking style as the rest of the game
  (state.effects||[]).forEach(e=>{
    if(e.kind==='levelup'){
      drawEmoji(blinkOn(160) ? '⭐' : '✨', e.x, e.y, false);
    } else if(e.kind==='teleportOut' || e.kind==='teleportIn'){
      drawEmoji(blinkOn(160) ? '🌀' : '✨', e.x, e.y, false);
    }
  });

  drawParticles();
  if(dragStart && dragCurrent){
    const x0=Math.min(dragStart.x,dragCurrent.x), x1=Math.max(dragStart.x,dragCurrent.x);
    const y0=Math.min(dragStart.y,dragCurrent.y), y1=Math.max(dragStart.y,dragCurrent.y);
    const rx=(x0-camX)*TILE, ry=(y0-camY)*TILE;
    const rw=(x1-x0+1)*TILE, rh=(y1-y0+1)*TILE;
    ctx.strokeStyle = (dragMode==='unmark'||dragMode==='demolish') ? 'rgba(198,90,90,0.9)' : 'rgba(212,175,55,0.9)';
    ctx.lineWidth=2;
    ctx.strokeRect(rx+1, ry+1, rw-2, rh-2);
  }

  // soft fog of war (the Ludus pit): explored ground that nobody sees is dimmed, what is seen fades out softly at the edge of sight
  if(state.fogA && !capture){
    const a=state.fogA; ctx.save();
    for(let y=Math.max(0,Math.floor(camY));y<=Math.min(WORLD_ROWS-1,Math.floor(camY)+Math.ceil(VIEW_ROWS));y++) for(let x=Math.max(0,Math.floor(camX));x<=Math.min(WORLD_COLS-1,Math.floor(camX)+Math.ceil(VIEW_COLS));x++){
      const v=a[y*WORLD_COLS+x]; if(v<0.04) continue; ctx.fillStyle=`rgba(5,4,3,${Math.min(0.97,v)})`; ctx.fillRect((x-camX)*TILE,(y-camY)*TILE,TILE+1,TILE+1);
    }
    ctx.restore();
  }
}

// Emojis that have a generated prop sprite (sprites.js). drawEmoji and drawSlots use the sprite instead; thoughts and effects stay emoji.
const PROP_OF={ '🛏️':'bed', '👑':'throne', '🕯️':'candle', '📚':'shelf', '📕':'book', '🔥':'fire', '🜂':'furnace', '🗼':'kiln', '💨':'bellows', '🪵':'anvil', '🪑':'bench', '🥣':'trough', '🌾':'grain', '🐔':'chicken', '🐣':'chick', '🪙':'coin', '🪨':'ore', '🧱':'ingot', '☠️':'corpse' };
// a prop with a back (shelf, bed) turns away from a wall next to it
const FACING_PROPS=new Set(['bed','shelf','altar','banner','tomb','throne','furnace','kiln','bellows','bench','trough']);
function propFacing(x,y){
  const tx=Math.round(x), ty=Math.round(y);
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const nx=tx+dx, ny=ty+dy; if(nx<0||ny<0||nx>=WORLD_COLS||ny>=WORLD_ROWS) continue;
    const n=state.grid[ny][nx]; if(n.type==='rock'||n.type==='bedrock') return { dx:-dx, dz:-dy };
  }
  return { dx:0, dz:1 };
}
function drawProp(key,x,y,o){
  if(fogHidden(x,y)) return true;
  if(typeof ZOO==='undefined' || !ZOO['prop_'+key]) return false;
  const sv=typeof SvgFigures!=='undefined'&&OPTIONS.figures!=='pixel'&&SvgFigures.propCanvas?SvgFigures.propCanvas(key,(o&&o.seed!==undefined)?o.seed*5+1:Math.round(x)*7+Math.round(y)*13,Date.now()):null;       // the chickens and chicks as figures
  const cv=sv||spriteCanvas('prop_'+key, Math.floor(Date.now()/280), false, false), op=o||{};
  if(capture){ capture.push({ kind:'prop', key, canvas:cv, x, y, ox:op.offsetX, oy:op.offsetY, scale:op.scale||1, face:FACING_PROPS.has(key)?propFacing(x,y):undefined }); return true; }
  const size=TILE*(op.scale||1), sx=(x-camX)*TILE+TILE/2-size/2+(op.offsetX||0), sy=(y-camY)*TILE+TILE/2-size/2+(op.offsetY||0);
  ctx.save(); ctx.imageSmoothingEnabled=!!cv._svg; ctx.drawImage(cv,sx,sy,size,size); ctx.restore();
  return true;
}
// a piece of gear in the world (user, December 2026: "icons sollen aussehen wie das objekt tatsächlich in der spielwelt"): its own picture, the one of the
// inventory, drawn by the figures' code (itemPicture, ui-panel.js), as big as an emoji of that scale; on the floor and on a shelf it stands there like a
// prop, carried (o.held) it floats beside its carrier like the emoji did. false where it has no picture (the caller draws its emoji)
const ITEM_WORLD_PX=64;       // (as fine as a figure: a sprite of 48 to 64 pixels to a tile)
function drawItem(inst,x,y,o){
  if(fogHidden(x,y)) return true;
  const cv=typeof itemPicture==='function'?itemPicture(inst,ITEM_WORLD_PX):null; if(!cv) return false;
  const op=o||{}, sc=op.scale||1;
  if(capture){ capture.push(op.held?{ kind:'emoji', canvas:cv, x, y, ox:op.offsetX, oy:op.offsetY, scale:sc }:{ kind:'prop', key:'item', canvas:cv, x, y, ox:op.offsetX, oy:op.offsetY, scale:sc*0.8 }); return true; }       // (a prop is drawn 0.78 of a tile big, an emoji 0.62)
  const size=TILE*0.525*sc, sx=(x-camX)*TILE+TILE/2-size/2+(op.offsetX||0), sy=(y-camY)*TILE+TILE/2+1-size/2+(op.offsetY||0);       // (an emoji's picture: 1.05 of its font of 16 pixels to the tile's 32)
  ctx.save(); ctx.imageSmoothingEnabled=true; ctx.drawImage(cv,sx,sy,size,size); ctx.restore();
  return true;
}
// a corpse: the fallen creature lying where it fell (its figure, svg-figures.js); the old skull and bones when it has none
function drawCorpse(co){
  const cv=typeof SvgFigures!=='undefined'&&co.kind?SvgFigures.corpseCanvas(co):null;
  if(!cv){ drawEmoji(CORPSE_ICON, co.x, co.y, false); return; }
  if(fogHidden(co.x,co.y)) return;
  const scale=(cv._cells||1)*creatureScale({ kind:co.kind });
  if(capture){ capture.push({ kind:'prop', key:'corpse', canvas:cv, x:co.x, y:co.y, scale }); return; }
  const size=TILE*scale, sx=(co.x-camX)*TILE+TILE/2-size/2, sy=(co.y-camY)*TILE+TILE-size;
  ctx.save(); ctx.imageSmoothingEnabled=true; ctx.drawImage(cv,sx,sy,size,size); ctx.restore();
}
function drawEmoji(char,x,y,isImp){
  if(fogHidden(x,y)) return;
  if(PROP_OF[char] && drawProp(PROP_OF[char], x, y)) return;
  if(capture){ capture.push({ kind:'emoji', emoji:char, x, y, scale:1 }); return; }
  const px=(x-camX)*TILE, py=(y-camY)*TILE;
  ctx.font=(isImp?'18px':'16px')+' serif';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(char, px+TILE/2, py+TILE/2+1);
}

// Several small symbols on a tile, e.g. 🪨 / 🪨🪨 / 🪨🪨🪨 for amounts of ore
const CLUSTER_LAYOUTS={
  1: [[0.50,0.50,1.00]],
  2: [[0.34,0.42,0.78],[0.66,0.60,0.78]],
  3: [[0.32,0.36,0.68],[0.66,0.42,0.68],[0.48,0.68,0.68]]
};
function drawEmojiCluster(char, x, y, count, tint){
  if(fogHidden(x,y)) return;
  if(char==='🔴'||char==='🌑'){
    const key=char==='🔴'?'bloom':'bloomcool';
    const lay=CLUSTER_LAYOUTS[Math.min(3,Math.max(1,count))];
    let done=true; lay.forEach(([fx,fy,sc])=>{ if(!drawProp(key,x,y,{ scale:0.75*sc, offsetX:(fx-0.5)*TILE, offsetY:(fy-0.5)*TILE })) done=false; });
    if(done) return;
  }
  if(capture){ for(let i=0;i<Math.min(3,count);i++) capture.push({ kind:'emoji', emoji:char, x, y, ox:(i-1)*7, oy:2, scale:0.8 }); return; }
  const layout=CLUSTER_LAYOUTS[Math.min(3, Math.max(1, count))];
  const px=(x-camX)*TILE, py=(y-camY)*TILE;
  ctx.save();
  if(tint) ctx.filter=tint;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  layout.forEach(([fx,fy,scale])=>{
    ctx.font=Math.round(16*scale)+'px serif';
    ctx.fillText(char, px+TILE*fx, py+TILE*fy);
  });
  ctx.restore();
}

// Tints the light parts of an emoji (e.g. the white joints in 🧱) towards a target colour.
// Multiply maps white exactly onto the target colour; then the alpha mask
// of the original is restored, so that the outline stays.
let seamCanvas=null;
function drawEmojiSeamTint(char, x, y, color, preFilter){
  if(drawProp('ingot', x, y, { scale:0.85 })) return;
  if(capture){ drawProp('ingot', x, y); return; }
  if(!seamCanvas){ seamCanvas=document.createElement('canvas'); seamCanvas.width=TILE; seamCanvas.height=TILE; }
  const s=seamCanvas.getContext('2d');
  s.clearRect(0,0,TILE,TILE);
  s.save();
  if(preFilter) s.filter=preFilter;
  s.font='16px serif'; s.textAlign='center'; s.textBaseline='middle';
  s.fillText(char, TILE/2, TILE/2+1);
  s.restore();
  s.globalCompositeOperation='multiply';
  s.fillStyle=color;
  s.fillRect(0,0,TILE,TILE);
  s.globalCompositeOperation='destination-in';
  s.font='16px serif'; s.textAlign='center'; s.textBaseline='middle';
  s.fillText(char, TILE/2, TILE/2+1);
  s.globalCompositeOperation='source-over';
  ctx.drawImage(seamCanvas, (x-camX)*TILE, (y-camY)*TILE);
}

// A variant with turn, size and transparency, for effects like teleport and level-up
// a thought over a creature: our own pixel icon in a bubble (icons.js), the emoji where none is drawn yet
function drawThought(char,x,y,o){
  const cv=typeof thoughtCanvas==='function'&&thoughtCanvas(char); if(!cv) return drawEmojiFx(char,x,y,o);
  if(fogHidden(x,y)) return;
  const sc=(o.scale||1)*1.25, ox=o.offsetX||0, oy=o.offsetY||0;
  if(capture){ capture.push({ kind:'emoji', canvas:cv, x, y, ox, oy:oy-TILE*0.32, scale:sc }); return; }       // in 3D the figures stand taller: the bubble floats above the head
  const size=TILE*sc*0.85, px=(x-camX)*TILE+TILE/2+ox-size/2, py=(y-camY)*TILE+TILE/2+oy-size/2;
  ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(cv,px,py,size,size*cv.height/cv.width); ctx.restore();
}
function drawEmojiFx(char,x,y,{rotation=0, scale=1, alpha=1, offsetY=0, offsetX=0}={}){
  if(fogHidden(x,y)) return;
  if(capture){ capture.push({ kind:'emoji', emoji:char, x, y, ox:offsetX, oy:offsetY, scale, alpha, rotation }); return; }
  const px=(x-camX)*TILE, py=(y-camY)*TILE;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(px+TILE/2+offsetX, py+TILE/2+1+offsetY);
  ctx.rotate(rotation);
  ctx.font=Math.round(16*scale)+'px serif';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(char, 0, 0);
  ctx.restore();
}

// the pictures on the floor of the entrance (a swirl with three arms) and of the heroes' portal (a ring of flames, two frames that flicker), 32 x 32
const PORTAL_ART={};
function portalArt(fire,frame){
  const key=(fire?'f':'s')+frame; if(PORTAL_ART[key]) return PORTAL_ART[key];
  const N=32, cv=document.createElement('canvas'); cv.width=cv.height=N; const g=cv.getContext('2d');
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const dx=x+0.5-N/2, dy=y+0.5-N/2, r=Math.hypot(dx,dy), a=Math.atan2(dy,dx);
    let col;
    if(!fire){
      if(r>15) continue;
      const arm=Math.sin(3*a+r*0.55);                       // three arms winding inwards
      if(r<2.2) col='#f4fcff'; else if(arm>0.55) col=r<8?'#bff0ff':'#6cc8f0'; else if(arm>0) col='#3a8ad0'; else if(arm>-0.5) col='#24508c'; else col=r>12?null:'#182c5a';
    } else {
      const tongue=12+2.6*Math.max(0,Math.sin(8*a+frame*0.8))+((x*7+y*13+frame*5)%5===0?1:0);   // flames licking outwards from a glowing ring
      if(r>tongue||r<6) continue;
      const t=(r-6)/(tongue-6);
      col=t<0.25?'#fff2a0':t<0.5?'#ffd23f':t<0.78?'#f08020':'#b8301a';
    }
    if(col){ g.fillStyle=col; g.fillRect(x,y,1,1); }
  }
  return PORTAL_ART[key]=cv;
}
// a picture lying flat on the floor (2D: drawn over the tiles; 3D: a decal); scale like drawEmojiFx (1 = half a tile)
function drawFloorArt(cv,x,y,{rotation=0, scale=1, alpha=1}={}){
  if(fogHidden(x,y)) return;
  if(capture){ capture.push({ kind:'emoji', canvas:cv, flat:true, x, y, scale, alpha, rotation }); return; }
  const px=(x-camX)*TILE, py=(y-camY)*TILE, size=TILE*0.5*scale;
  ctx.save(); ctx.globalAlpha=alpha; ctx.imageSmoothingEnabled=false;
  ctx.translate(px+TILE/2, py+TILE/2); ctx.rotate(rotation); ctx.drawImage(cv,-size/2,-size/2,size,size);
  ctx.restore();
}

function clampCam(v,view,world){
  if(view3dOn) return Math.max(-view/2, Math.min(world-view/2, v));   // 3D: the view centre may reach the map edge
  return Math.max(0, Math.min(Math.max(0,world-view), v));
}

function jumpCameraTo(x,y){
  camX=clampCam(x-VIEW_COLS/2, VIEW_COLS, WORLD_COLS);
  camY=clampCam(y-VIEW_ROWS/2, VIEW_ROWS, WORLD_ROWS);
}

function markCaveDiscovered(x,y){
  const visited=new Set([x+','+y]);
  const queue=[[x,y]];
  state.grid[y][x].discovered=true;
  state.grid[y][x].fakeMarked=false;
  while(queue.length){
    const [cx,cy]=queue.shift();
    for(const [nx,ny] of neighbors(cx,cy)){
      const key=nx+','+ny;
      const nt=state.grid[ny][nx];
      if(!visited.has(key) && (nt.natural||nt.type==='water') && !nt.discovered && !nt.owned && nt.type!=='rock' && nt.type!=='bedrock'){
        visited.add(key); nt.discovered=true; nt.fakeMarked=false; queue.push([nx,ny]);
      }
    }
  }
  return [...visited].some(k=>{ const [vx,vy]=k.split(',').map(Number); return state.grid[vy][vx].type==='water'; });       // (whether the cave holds water)
}

