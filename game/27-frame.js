// Dungeon Lord, the level game: the camera, smooth movement, the held thing under the cursor, the render loop.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function updateCamera(dt){
  if(fpActive()){ possessed.fpYaw+=((keysDown['e']?1:0)-(keysDown['q']?1:0))*2.2*dt; return; }
  let dx=0, dy=0;
  if(keysDown['w']) dy-=1;
  if(keysDown['s']) dy+=1;
  if(keysDown['a']) dx-=1;
  if(keysDown['d']) dx+=1;
  if(view3dOn){ View3D.yaw += ((keysDown['q']?1:0)-(keysDown['e']?1:0))*1.4*dt; const c=Math.cos(View3D.yaw), s=Math.sin(View3D.yaw); const rdx=dx*c+dy*s, rdy=-dx*s+dy*c; dx=rdx; dy=rdy; }   // WASD follows the camera rotation
  if(dx||dy){
    const len=Math.hypot(dx,dy)||1;
    camX=clampCam(camX+dx/len*PAN_SPEED*dt, VIEW_COLS, WORLD_COLS);
    camY=clampCam(camY+dy/len*PAN_SPEED*dt, VIEW_ROWS, WORLD_ROWS);
  }
}

// Smooth movement (rewritten December 2026; user: "creature movements are jerky, sometimes they even skip tiles"). Cosmetic only, the logic stays on the grid.
// The logic moves in bursts: a move budget, tile costs (neutral ground, water, crowding), several steps in one tick for fast creatures. So the drawn figure
// does not chase the current tile in a straight line (that cut corners and jumped tiles, and stopped and went with every pause in the budget): it walks
// the tiles the logic stepped through, one after another, at the pace the creature has kept over the last ticks, a little faster when it falls behind
// and a little slower when it is about to run dry. A creature that steps every other tick glides at half speed instead of stopping and going.
const TICK_MS=350;
const MOTION=new WeakMap();        // entity -> { q: tiles still to walk, trail: tiles stepped since the last frame, pace: tiles per tick, tick, moved, lx, ly }
function noteStep(e,x,y){ const m=MOTION.get(e); if(m){ m.trail.push({ x, y }); if(m.trail.length>16) m.trail.shift(); } }       // stepAlong reports every tile
function updateRenderPositions(dt){
  if(!state) return;
  const tps=(1000/TICK_MS)*Math.max(1,gameSpeed);
  const ease=(e)=>{
    if(e===possessed && fpActive() && e.fx!==undefined) return;     // first person: fpMove drives the render position
    let m=MOTION.get(e);
    if(!m || e.renderX===undefined || e.renderY===undefined){ e.renderX=e.x; e.renderY=e.y; MOTION.set(e,{ q:[], trail:[], pace:0.8, tick:state.tickCount, moved:0, lx:e.x, ly:e.y }); return; }
    // the tiles entered since the last frame; a jump of more than one tile (teleport, the hand, loading) is not walked
    if(m.trail.length || e.x!==m.lx || e.y!==m.ly){
      const last=m.trail[m.trail.length-1], pts=(last&&last.x===e.x&&last.y===e.y)?m.trail.slice():[{ x:e.x, y:e.y }];
      let px=m.lx, py=m.ly;
      for(const p of pts){ if(Math.abs(p.x-px)+Math.abs(p.y-py)>2){ m.q=[]; e.renderX=p.x; e.renderY=p.y; } else m.q.push(p); m.moved++; px=p.x; py=p.y; }
      m.lx=e.x; m.ly=e.y; m.trail.length=0;
    }
    // the pace: tiles per tick while walking (standing still keeps the last pace, so the next walk starts at the right speed)
    if(state.tickCount!==m.tick){ const n=Math.max(1,state.tickCount-m.tick); m.tick=state.tickCount; if(m.moved||(e.path&&e.path.length)) m.pace=m.pace*0.85+0.15*Math.min(3,m.moved/n); m.moved=0; }
    if(!m.q.length){ e.renderX=e.x; e.renderY=e.y; m.v=undefined; return; }
    if(gameSpeed===0) return;       // paused: the figure holds where it is
    while(m.q.length>5){ const p=m.q.shift(); e.renderX=p.x; e.renderY=p.y; }       // far behind (a long pause of the page): skip ahead
    let backlog=Math.hypot(m.q[0].x-e.renderX,m.q[0].y-e.renderY); for(let i=1;i<m.q.length;i++) backlog+=Math.hypot(m.q[i].x-m.q[i-1].x,m.q[i].y-m.q[i-1].y);
    const want=Math.max(0.35,m.pace)*tps*Math.min(3,Math.max(0.6,0.8+0.25*backlog));
    m.v=m.v===undefined?want:m.v+(want-m.v)*Math.min(1,dt*5);       // the speed itself changes gently, no sudden spurts
    let step=Math.max(m.v,0.2*tps)*dt;
    while(step>0 && m.q.length){
      const p=m.q[0], dx=p.x-e.renderX, dy=p.y-e.renderY, d=Math.hypot(dx,dy);
      if(d<=step){ e.renderX=p.x; e.renderY=p.y; step-=d; m.q.shift(); }
      else { e.renderX+=dx/d*step; e.renderY+=dy/d*step; step=0; }
    }
  };
  state.imps.forEach(ease);
  state.creatures.forEach(ease);
}

// What the invisible hand holds hangs a little below the cursor, smaller than life, and swings after the movement like something with weight.
const heldGhost={ x:0, y:0, vx:0, vy:0, tx:0, ty:0, tilt:0, face:false, cv:null };
window.addEventListener('mousemove', e=>{ heldGhost.tx=e.clientX; heldGhost.ty=e.clientY; });
function heldGhostPicture(){
  const h=heldEntity; if(!h) return null;
  const o=h.obj;
  if(o && o.kind && typeof ZOO!=='undefined' && (ZOO[o.kind] || ZOO[o.kind+'_ally']) && (state.imps.includes(o)||state.creatures.includes(o))){
    const key=(o.faction==='evil' && ZOO[o.kind+'_ally'])?o.kind+'_ally':o.kind, z=ZOO[key];
    if(typeof SvgFigures!=='undefined'&&SvgFigures.active(o.kind)) return { sprite:SvgFigures.canvasFor(o,Date.now(),true,o.kind==='imp'?null:equipLook(o),'front',0), scale:creatureScale(o) };       // held up by the scruff, its legs still walking
    return { sprite:spriteCanvas(key, Math.floor(Date.now()/200), heldGhost.face, false, z.humanoid?equipLook(o):undefined), scale:creatureScale(o) };
  }
  if(h.kind==='corpse'&&o&&typeof SvgFigures!=='undefined'){ const cc=SvgFigures.corpseCanvas(o); if(cc) return { sprite:cc, scale:creatureScale(o) }; }
  if(h.kind==='equipment'&&o&&o.itemId&&typeof itemPicture==='function'){ const item=itemPicture(looseInst(o),64); if(item) return { item }; }       // a piece of gear: its own picture
  const icon=h.kind==='corpse'?'💀':(h.kind==='book'?'📖':(h.kind==='chicken'?'🐔':(h.kind==='gold'?'💰':((o&&o.itemId&&ITEMS[o.itemId]&&ITEMS[o.itemId].icon)||'🎁'))));
  return { icon };
}
function updateHeldGhost(dt){
  let cv=heldGhost.cv;
  if(!cv){ cv=heldGhost.cv=document.createElement('canvas'); cv.width=cv.height=96; cv.style.cssText='position:fixed;left:0;top:0;width:72px;height:72px;pointer-events:none;z-index:50;image-rendering:pixelated;filter:drop-shadow(0 10px 6px rgba(0,0,0,.5))'; document.body.appendChild(cv); }
  const pic=heldGhostPicture();
  cv.hidden=!pic; if(!pic) { heldGhost.vx=heldGhost.vy=0; return; }
  const g=heldGhost; if(g.x===0&&g.y===0){ g.x=g.tx; g.y=g.ty; }
  // a spring pulls the picture towards the cursor; the lag makes it trail and swing
  const k=90, damp=9, ax=(g.tx-g.x)*k-g.vx*damp, ay=(g.ty-g.y)*k-g.vy*damp;
  g.vx+=ax*dt; g.vy+=ay*dt; g.x+=g.vx*dt; g.y+=g.vy*dt;
  if(Math.abs(g.vx)>20) g.face=g.vx>0;
  const targetTilt=Math.max(-0.5,Math.min(0.5,g.vx*0.0009)); g.tilt+=(targetTilt-g.tilt)*Math.min(1,dt*10);
  const bob=Math.sin(Date.now()/260)*3, c=cv.getContext('2d'); c.clearRect(0,0,96,96); c.imageSmoothingEnabled=false;
  c.save(); c.translate(48,10); c.rotate(g.tilt); c.translate(-48,-10);          // hangs from the top, like held by the scruff
  if(pic.sprite){ const s=Math.round(70*Math.min(1,pic.scale||1)*0.85), k=spriteK(pic.sprite); c.drawImage(pic.sprite,(96-s*k)/2,10+bob-s*(k-1),s*k,s*k); }
  else if(pic.item){ c.imageSmoothingEnabled=true; c.drawImage(pic.item,20,24+bob,56,56); }       // (as big as the emoji was)
  else { c.font='44px serif'; c.textAlign='center'; c.fillText(pic.icon,48,62+bob); }
  c.restore();
  cv.style.transform=`translate(${Math.round(g.x+14)}px,${Math.round(g.y+10)}px)`;
}
let lastFrameTime=null, lastMinimap=0;
function renderLoop(now){
  requestAnimationFrame(renderLoop);      // first: a failing frame must not end the loop
  try{ renderFrame(now); }catch(e){ reportError('render',e); if(DEV) throw e; }
}
function renderFrame(now){ drawing++; try{ return renderFrameNow(now); } finally{ drawing--; } }       // (drawing: see rand)
function renderFrameNow(now){
  if(window.DLAgent&&DLAgent.noDraw) return;       // the agent mode draws only when asked (DLAgent.draw)
  flushUI();
  if(lastFrameTime===null) lastFrameTime=now;
  const dt=Math.min(0.1, (now-lastFrameTime)/1000);
  lastFrameTime=now;
  updateHeldGhost(dt);
  updateCamera(dt);
  fpMove(dt);
  updateRenderPositions(dt);
  if(typeof FX!=='undefined') FX.update(gameSpeed===0?0:dt);
  if(state && screen==='level'){ refreshInspect(); renderCombatBar(); draw(); if(now-lastMinimap>200){ lastMinimap=now; drawMinimap(); } }
  if(typeof SFX!=='undefined' && state && screen==='level' && now-lastMood>1000){ lastMood=now; SFX.setIntensity(moodLevel()); }
}
let lastMood=0;
// how dangerous it is right now for the music: 0 quiet, 1 heroes in the dungeon, 2 fighting
function moodLevel(){
  const heroes=state.creatures.filter(c=>c.category==='hero'&&!c.unconscious&&!c.post);
  if(!heroes.length) return 0;
  return state.creatures.some(c=>c.state==='fighting'||c.state==='engaging') ? 2 : 1;
}

// A small preview of materials: shows ore heaps and the tinted stages of bars
function drawMaterialPreview(){
  const cv=document.getElementById('matCanvas');
  if(!cv) return;
  const g=cv.getContext('2d');
  g.clearRect(0,0,cv.width,cv.height);
  const cell=48;
  const layouts=CLUSTER_LAYOUTS;
  // Erz 1/2/3 als Haeufchen, rostig eingefaerbt
  for(let n=1;n<=3;n++){
    const ox=(n-1)*cell;
    g.save();
    g.filter=ORE_TINT;
    g.textAlign='center'; g.textBaseline='middle';
    layouts[n].forEach(([fx,fy,scale])=>{
      g.font=Math.round(24*scale)+'px serif';
      g.fillText(ORE_EMOJI, ox+cell*fx, cell*fy);
    });
    g.restore();
  }
  // Barren: Fugen auf Lagerhaus-Braun gezogen, drei Metall-Toenungen
  const tmp=document.createElement('canvas'); tmp.width=cell; tmp.height=cell;
  const t=tmp.getContext('2d');
  INGOT_TINTS.forEach((tint,i)=>{
    t.clearRect(0,0,cell,cell);
    t.save();
    t.filter=tint;
    t.font='26px serif'; t.textAlign='center'; t.textBaseline='middle';
    t.fillText(INGOT_EMOJI, cell/2, cell/2);
    t.restore();
    t.globalCompositeOperation='multiply';
    t.fillStyle=SEAM_COLOR;
    t.fillRect(0,0,cell,cell);
    t.globalCompositeOperation='destination-in';
    t.font='26px serif'; t.textAlign='center'; t.textBaseline='middle';
    t.fillText(INGOT_EMOJI, cell/2, cell/2);
    t.globalCompositeOperation='source-over';
    g.drawImage(tmp, (3+i)*cell, 0);
  });
}

