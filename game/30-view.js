// Dungeon Lord, the level game: the view: board size, zoom, speed, 2D/3D, minimap, the game's clock, keys and init.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ---------- View: viewport size, zoom, minimap, game speed ----------
let gameSpeed=1;        // 0 = pause, otherwise ticks per normal tick
let minimapOn=true;
let panDrag=null;       // middle mouse drag: { x, y, camX, camY }
const viewportEl=document.getElementById('viewport');
const minimap=document.getElementById('minimap');
const mmCtx=minimap.getContext('2d');

function resizeBoard(){
  const w=viewportEl.clientWidth, h=viewportEl.clientHeight;
  if(!w || !h) return;
  viewDpr=window.devicePixelRatio||1;
  canvas.style.width=w+'px'; canvas.style.height=h+'px';
  canvas.width=Math.round(w*viewDpr); canvas.height=Math.round(h*viewDpr);
  if(View3D.ready) View3D.resize(w,h,viewDpr);
  updateViewTiles();
}
function updateViewTiles(){
  VIEW_COLS=canvas.clientWidth/(TILE*zoom);
  VIEW_ROWS=canvas.clientHeight/(TILE*zoom);
  camX=clampCam(camX, VIEW_COLS, WORLD_COLS);
  camY=clampCam(camY, VIEW_ROWS, WORLD_ROWS);
  document.getElementById('zoomReset').textContent=Math.round(zoom*100)+'%';
}
// Zoom keeps the point under (px,py) (css pixels inside the viewport) fixed
function setZoom(z, px, py){
  z=Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
  if(px===undefined){ px=canvas.clientWidth/2; py=canvas.clientHeight/2; }
  const wx=camX+px/(TILE*zoom), wy=camY+py/(TILE*zoom);
  zoom=z;
  updateViewTiles();
  camX=clampCam(wx-px/(TILE*zoom), VIEW_COLS, WORLD_COLS);
  camY=clampCam(wy-py/(TILE*zoom), VIEW_ROWS, WORLD_ROWS);
  try{ localStorage.setItem('dungeon-lord-zoom', String(zoom)); }catch(e){ /* storage blocked (a private window): the default stays */ }
}
function jumpToThrone(){
  const t=tilesOfRoom('throne');
  if(t.length) jumpCameraTo(t[0].x, t[0].y);
}
function setSpeed(n){
  gameSpeed=n;
  document.querySelectorAll('[data-speed]').forEach(b=> b.classList.toggle('active', Number(b.dataset.speed)===n));
  document.getElementById('pauseLabel').hidden = n!==0;
}
async function setView3d(on){
  if(on){
    try{
      if(!View3D.ready) await View3D.init(viewportEl, WORLD_COLS, WORLD_ROWS);
      View3D.resize(viewportEl.clientWidth, viewportEl.clientHeight, viewDpr);
    }catch(err){ console.warn('3D nicht verfuegbar', err); on=false; }
  }
  view3dOn=on;
  if(View3D.ready) View3D.setActive(on);
  canvas.style.background = on ? 'transparent' : '';
  canvas.style.position = on ? 'relative' : '';
  applyLook();
  if(!on){ realCtx.setTransform(1,0,0,1,0,0); }
  try{ localStorage.setItem('dungeon-lord-3d', on?'1':'0'); }catch(e){ /* storage blocked (a private window): the default stays */ }
}
function setMinimap(on){
  minimapOn=on;
  minimap.hidden=!on;
  document.getElementById('mapToggle').classList.toggle('active', on);
}

if(window.ResizeObserver) new ResizeObserver(resizeBoard).observe(viewportEl);
window.addEventListener('resize', resizeBoard);
try{ const z=parseFloat(localStorage.getItem('dungeon-lord-zoom')); if(z>=ZOOM_MIN && z<=ZOOM_MAX) zoom=z; }catch(e){ /* storage blocked (a private window): the default stays */ }

canvas.addEventListener('wheel', e=>{
  e.preventDefault();
  const r=canvas.getBoundingClientRect();
  if(view3dOn) setZoom(zoom*Math.pow(1.0015, -e.deltaY));
  else setZoom(zoom*Math.pow(1.0015, -e.deltaY), e.clientX-r.left, e.clientY-r.top);
}, { passive:false });

// Middle mouse button drags the map
canvas.addEventListener('mousedown', e=>{
  if(e.button!==1) return;
  e.preventDefault();
  panDrag={ x:e.clientX, y:e.clientY, camX, camY };
  canvas.style.cursor='grabbing';
});
window.addEventListener('mousemove', e=>{
  if(fpActive() && document.pointerLockElement===canvas){ possessed.fpYaw+=e.movementX*0.003; return; }
  if(!panDrag) return;
  let ddx=(e.clientX-panDrag.x)/(TILE*zoom), ddy=(e.clientY-panDrag.y)/(TILE*zoom);
  if(view3dOn){ const c=Math.cos(View3D.yaw), s=Math.sin(View3D.yaw); const rx2=ddx*c+ddy*s*1.2, ry2=-ddx*s+ddy*c*1.2; ddx=rx2; ddy=ry2; }
  camX=clampCam(panDrag.camX-ddx, VIEW_COLS, WORLD_COLS);
  camY=clampCam(panDrag.camY-ddy, VIEW_ROWS, WORLD_ROWS);
});
window.addEventListener('mouseup', e=>{ if(e.button===1 && panDrag){ panDrag=null; canvas.style.cursor=''; } });

document.querySelectorAll('[data-speed]').forEach(b=> b.addEventListener('click', ()=> setSpeed(Number(b.dataset.speed))));
document.getElementById('zoomIn').addEventListener('click', ()=> setZoom(zoom*1.25));
document.getElementById('zoomOut').addEventListener('click', ()=> setZoom(zoom/1.25));
document.getElementById('zoomReset').addEventListener('click', ()=> setZoom(1));
document.getElementById('homeBtn').addEventListener('click', jumpToThrone);
document.getElementById('mapToggle').addEventListener('click', ()=> setMinimap(!minimapOn));
function setPostLevel(n){ n=((n%6)+6)%6; View3D.setPost(n); try{ localStorage.setItem('dungeon-lord-post',String(n)); }catch(e){ /* storage blocked (a private window): the default stays */ } if(typeof optionsRender==='function') optionsRender(); }
{ let n=1; try{ const s=localStorage.getItem('dungeon-lord-post'); if(s!==null) n=+s; }catch(e){ /* storage blocked (a private window): the default stays */ } View3D.setPost(n); }
// what the options say reaches the 3D view (mood light, shadows) and the rim darkening over it
function applyLook(){ View3D.setMood(OPTIONS.mood); View3D.setShadows(OPTIONS.shadows); View3D.setRelief(OPTIONS.relief); View3D.setFigLook(OPTIONS.figLook,OPTIONS.outline,OPTIONS.figSmooth); if(typeof LudusHub!=='undefined') LudusHub.setLook({ relief:OPTIONS.relief, mood:OPTIONS.mood, shadows:OPTIONS.shadows, figLook:OPTIONS.figLook, outline:OPTIONS.outline, figSmooth:OPTIONS.figSmooth }); const v=document.getElementById('vignette'); if(v) v.classList.toggle('on',!!(view3dOn&&OPTIONS.mood)); }
function setOption(key,val){ OPTIONS[key]=val; try{ localStorage.setItem('dungeon-lord-options',JSON.stringify(OPTIONS)); }catch(e){ /* storage blocked (a private window): the default stays */ } if(key==='depth'){ Object.keys(SPRITE_CACHE).forEach(k=>delete SPRITE_CACHE[k]); ICON_CACHE.clear(); } applyLook(); if(screen==='level') draw(); }
View3D.onLost=()=>{ reportError('3D', new Error('Die Grafikkarte hat den 3D-Kontext verloren, ich wechsle zur 2D-Ansicht')); if(possessed) endPossession(); setView3d(false); };
function toggleMusic(){ SFX.ensure(); SFX.setMusic(!SFX.music); document.getElementById('musicBtn').style.opacity=SFX.music?1:0.45; }
document.getElementById('musicBtn').addEventListener('click', toggleMusic);
document.getElementById('musicBtn').style.opacity=SFX.music?1:0.45;
function toggleMute(){ SFX.ensure(); SFX.setMuted(!SFX.muted); document.getElementById('muteBtn').textContent=SFX.muted?'🔇':'🔊'; }
document.getElementById('muteBtn').addEventListener('click', toggleMute);
document.getElementById('muteBtn').textContent=SFX.muted?'🔇':'🔊';
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev, ()=>SFX.ensure(), { once:false, passive:true }));
function togglePanel(){ document.getElementById('levelScreen').classList.toggle('panelHidden'); }
document.getElementById('panelToggle').addEventListener('click', togglePanel);
document.getElementById('levelMenuBtn').addEventListener('click', async ()=>{ if(state.arena){ arenaLeave(); return; } await save(); showScreen('menu'); });

// Minimap: one pixel block per tile; click or drag to jump
let MM_SCALE=4;
function fitMinimap(){ MM_SCALE=Math.max(2,Math.min(4,Math.floor(200/WORLD_COLS))); minimap.width=WORLD_COLS*MM_SCALE; minimap.height=WORLD_ROWS*MM_SCALE; if(View3D.ready) View3D.setSize(WORLD_COLS,WORLD_ROWS); }
const MM_COLORS={ rock:'#2b2118', bedrock:'#14100c', floor:'#4a3b2d', water:'#2f5d8a', lava:'#d0561c' };
const MM_ROOMS={ bathhouse:'#5a9aaa', prison:'#6a6a78', armory:'#9a8a70', tavern:'#8a5a30', graveyard:'#4a5a3a', guardpost:'#8a8a98', training:'#c0a060', temple:'#e0dcd0', throne:'#8a4aa8', portal:'#3a8fd6', storage:'#a07a3c', dormitory:'#5c6fa0', library:'#4f8f7a', hatchery:'#c9b45a', arena:'#a04a3a', bridge:'#8a6d3f', smelter:'#b06a3a', forge:'#c0502a' };
function drawMinimap(){
  if(!minimapOn || !state) return;
  const g=mmCtx;
  g.fillStyle='#0f0b09'; g.fillRect(0,0,minimap.width,minimap.height);
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    const t=state.grid[y][x];
    if(!fogSeen(t)){ g.fillStyle='#000'; g.fillRect(x*MM_SCALE,y*MM_SCALE,MM_SCALE,MM_SCALE); continue; }
    let c=MM_COLORS[t.type]||MM_COLORS.rock;
    if(t.type==='water' && t.lava && fogSeen(t)) c=MM_COLORS.lava;
    if(t.type==='floor' && t.owned) c='#6a5640';
    if(t.room) c=MM_ROOMS[t.room]||'#8a7a5c';
    else if(t.root) c='#a0622a';
    else if(t.gold && !isHidden(x,y)) c='#d4af37';
    else if(t.type==='floor' && !t.owned && isHidden(x,y)) c=MM_COLORS.rock;
    g.fillStyle=c; g.fillRect(x*MM_SCALE,y*MM_SCALE,MM_SCALE,MM_SCALE);
  }
  state.imps.forEach(i=>{ g.fillStyle='#ff9a3c'; g.fillRect(i.x*MM_SCALE,i.y*MM_SCALE,MM_SCALE,MM_SCALE); });
  state.creatures.forEach(c=>{
    if(fogHidden(c.x,c.y,false,c.faction==='good')) return;
    g.fillStyle = c.faction==='good' ? '#ff4a4a' : '#7fe0ff';
    g.fillRect(c.x*MM_SCALE-1,c.y*MM_SCALE-1,MM_SCALE+2,MM_SCALE+2);
  });
  g.strokeStyle='#ffffff'; g.lineWidth=1;
  g.strokeRect(camX*MM_SCALE+0.5, camY*MM_SCALE+0.5, Math.min(VIEW_COLS,WORLD_COLS)*MM_SCALE-1, Math.min(VIEW_ROWS,WORLD_ROWS)*MM_SCALE-1);
}
let mmDrag=false;
function mmJump(e){
  const r=minimap.getBoundingClientRect();
  const x=(e.clientX-r.left)*minimap.width/r.width/MM_SCALE, y=(e.clientY-r.top)*minimap.height/r.height/MM_SCALE;
  jumpCameraTo(x,y);
}
minimap.addEventListener('mousedown', e=>{ if(e.button!==0) return; mmDrag=true; mmJump(e); e.stopPropagation(); });
window.addEventListener('mousemove', e=>{ if(mmDrag) mmJump(e); });
window.addEventListener('mouseup', ()=>{ mmDrag=false; });
minimap.addEventListener('contextmenu', e=>e.preventDefault());

// Game ticks run in a self-scheduling loop so the speed can change (and pause) at any time
// The next tick is scheduled first and a failing tick is reported instead of killing the loop (one exception used to freeze the whole game world).
// The game's clock: a fixed step with an accumulator (code review, December 2026). The time that has really passed is counted, and as many ticks are
// played as are due (one every TICK_MS at speed 1), so the pace holds however long a tick takes; before, the time of the tick itself came on top of
// the wait (at speed 4 the game ran a quarter slower than set). After a long pause of the page (a hidden tab) at most TICK_CATCHUP ticks are made
// up at once, the rest is dropped: time does not race.
const TICK_CATCHUP=8;
let tickAcc=0, tickLast=null;
function tickLoop(){
  const now=performance.now(), step=TICK_MS/Math.max(1,gameSpeed);
  const elapsed=tickLast===null?0:now-tickLast; tickLast=now;
  let wait=step;
  try{
    if(gameSpeed>0&&!(window.DLAgent&&DLAgent.on)){       // (in the agent mode only DLAgent.step moves time)
      tickAcc+=elapsed;
      let n=0;
      while(tickAcc>=step && n<TICK_CATCHUP){ tickAcc-=step; n++; try{ gameTick(); }catch(e){ reportError('tick',e); if(DEV) throw e; } }
      if(n===TICK_CATCHUP) tickAcc=Math.min(tickAcc,step);
      wait=step-tickAcc;
    } else tickAcc=0;
  } finally { setTimeout(tickLoop, Math.max(4,Math.min(step,wait))); }
}

// Comfort keys
window.addEventListener('keydown', e=>{
  if(screen!=='level' || (e.target && e.target.tagName==='INPUT')) return;
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  const k=e.key.toLowerCase();
  if(k===' '){ setSpeed(gameSpeed===0 ? 1 : 0); e.preventDefault(); }
  else if(k==='1'){ setSpeed(1); }
  else if(k==='2'){ setSpeed(2); }
  else if(k==='3'){ setSpeed(4); }
  else if(k==='+'||k==='='){ setZoom(zoom*1.25); }
  else if(k==='-'){ setZoom(zoom/1.25); }
  else if(k==='0'){ setZoom(1); }
  else if(k==='m'){ setMinimap(!minimapOn); }
  else if(k==='v'){ setView3d(!view3dOn); if(typeof optionsRender==='function') optionsRender(); }
  else if(k==='o'){ optionsOpen(); }
  else if(k==='f'){ setPostLevel((View3D.post||0)+1); }
  else if(e.key==='Tab'){ togglePanel(); e.preventDefault(); }
  else if(k==='n'){ toggleMute(); }
  else if(k==='b'){ toggleMusic(); }
  else if(k==='home'){ jumpToThrone(); }
});

async function init(){
  state=makeDefaultState();
  ensurePortal();
  vault=await loadVault();
  campaign=await loadCampaign();
  if(campaign) world=campaignWorld(campaign);       // (with the maker it was made with: see WORLD_GEN)
  drawMaterialPreview();
  showScreen('menu');
  setSpeed(1); setMinimap(true);
  { let on=true; try{ on=localStorage.getItem('dungeon-lord-3d')!=='0'; }catch(e){ /* storage blocked (a private window): the default stays */ } if(on) setView3d(true); else applyLook(); }       // 3D is the default view; 2D stays a choice in the options
  tickLoop(); requestAnimationFrame(renderLoop);       // (both start here, once every file of game/ has loaded: between two script files the browser may already draw a frame)
  setInterval(()=>{ if(dirty && screen==='level'){ dirty=false; save(); } }, 2000);
}
init();
