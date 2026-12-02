// Dungeon Lord, the level game: debug tools and the bug report.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Debug-Werkzeuge =====
document.getElementById('debugToggle').addEventListener('click', ()=>{
  const p=document.getElementById('debugPanel');
  p.hidden=!p.hidden;
  document.getElementById('debugToggle').textContent = p.hidden ? '🐞 Debug ▸' : '🐞 Debug ▾';
});

// Setzt eine Kreatur/einen Imp direkt auf Stufe 10 samt passender Erfahrung
function makeMaxLevel(actor){
  actor.level=TABLE_LEVELS;
  actor.xp=xpForLevel(TABLE_LEVELS);
  actor.maxHp=(actor.maxHp||10)+2*(TABLE_LEVELS-1);
  actor.hp=actor.maxHp;
}

function debugSpawnTile(){
  const spot=getEntranceSpawnTile();
  if(spot) return spot;
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    if(state.grid[y][x].room==='throne') return {x,y};
  }
  return {x:1,y:1};
}

document.getElementById('cheatGold').addEventListener('click', ()=>{
  state.gold+=50;
  logEvent('[Debug] 50 Gold hinzugefügt.', 2, 2);
  draw(); updateUI(); markDirty();
});

document.getElementById('cheatOre').addEventListener('click', ()=>{
  state.ore=(state.ore||0)+20;
  state.iron=(state.iron||0)+20;
  logEvent('[Debug] 20 Erz und 20 Eisen hinzugefügt.', 2, 2);
  draw(); updateUI(); markDirty();
});

document.getElementById('cheatImp').addEventListener('click', ()=>{
  const spot=debugSpawnTile();
  const imp=createImp(spot.x, spot.y);
  makeMaxLevel(imp);
  state.imps.push(imp);
  logEvent(`[Debug] ${imp.name} als Stufe-10-Imp beschworen.`, spot.x, spot.y);
  jumpCameraTo(spot.x, spot.y);
  draw(); updateUI(); markDirty();
});

document.getElementById('cheatWarlock').addEventListener('click', ()=>{
  const spot=debugSpawnTile();
  const w=createWarlock(spot.x, spot.y);
  makeMaxLevel(w);
  state.creatures.push(w);
  logEvent(`[Debug] ${w.name} als Stufe-10-Warlock beschworen.`, spot.x, spot.y);
  jumpCameraTo(spot.x, spot.y);
  draw(); updateUI(); markDirty();
});

document.getElementById('cheatBeast').addEventListener('click', ()=>{
  const spot=debugSpawnTile();
  state.creatures.push(createBeetle(spot.x, spot.y));
  state.creatures.push(createHound(spot.x, spot.y));
  logEvent('[Debug] Käfer und Höllenhund beschworen.', spot.x, spot.y);
  jumpCameraTo(spot.x, spot.y);
  draw(); updateUI(); markDirty();
});

document.getElementById('cheatGear').addEventListener('click', ()=>{
  const spot=debugSpawnTile();
  // Eine Auswahl quer durch Kategorien und Gueteklassen
  const sample=['sword_crude','axe_plain','hammer_fine','bow_plain','crossbow_fine',
                'wandFire_crude','wandBolt_plain','wandIce_fine',
                'buckler_plain','kite_fine','tower_plain',
                'lightArmor_plain','mediumArmor_fine','heavyArmor_plain'];
  let placed=0;
  for(let r=0;r<5 && placed<sample.length;r++){
    for(let q=0;q<5 && placed<sample.length;q++){
      const x=Math.min(WORLD_COLS-1, spot.x+q), y=Math.min(WORLD_ROWS-1, spot.y+r);
      if(state.grid[y][x].type==='floor'){
        // Ein fiktiver Schmied wuerfelt die Guete aus
        const smith=state.creatures.find(cc=>cc.category==='humanoid') || state.imps[0];
        const forged=forgeItem(sample[placed], smith);
        state.looseItems.push(looseOf(forged, x, y));
        placed++;
      }
    }
  }
  logEvent('[Debug] Ausrüstung abgelegt.', spot.x, spot.y);
  jumpCameraTo(spot.x, spot.y);
  draw(); updateUI(); markDirty();
});

document.getElementById('cheatEnemy').addEventListener('click', ()=>{
  const spot=debugSpawnTile();
  const makers=[createBeetle, createHound, createWarlock, createFly];
  const offsets=[[0,0],[1,0],[0,1],[1,1]];
  let n=0;
  makers.forEach((make,i)=>{
    const [dx,dy]=offsets[i];
    const x=Math.min(WORLD_COLS-1, spot.x+dx), y=Math.min(WORLD_ROWS-1, spot.y+dy);
    if(!isWalkable(x,y)) return;
    const foe=make(x,y);
    foe.faction='good';                 // andere Fraktion = dauerhaft feindlich
    if(foe.name) foe.name='Eindringling '+foe.name;
    state.creatures.push(foe);
    n++;
  });
  logEvent(`[Debug] ${n} feindliche Kreatur(en) sind eingedrungen!`, spot.x, spot.y);
  jumpCameraTo(spot.x, spot.y);
  draw(); updateUI(); markDirty();
});

document.getElementById('dbgFog').addEventListener('click', ()=>{ debugNoFog=!debugNoFog; document.getElementById('dbgFog').textContent=debugNoFog?'Nebel einschalten':'Nebel ausschalten'; if(state) state.tickCount+=0; draw(); });
// A report the player can paste into a message: what happened lately, every error, the map and all creatures.
function buildReport(){
  const g=state.grid, rows=[];
  for(let y=0;y<WORLD_ROWS;y++){ let r=''; for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; const c=state.creatures.concat(state.imps).find(o=>Math.round(o.x)===x&&Math.round(o.y)===y);
    r+= c ? (c.faction==='good'?'H':(c.kind==='imp'?'i':'c')) : t.type==='bedrock'?'#' : t.type==='water'?'~' : t.type==='rock' ? (t.marked?'m':t.reinforced?'R':t.root?'r':t.gold?'g':'.') : (isHidden(x,y)?'?':t.owned?'o':t.goodRoom?'G':t.enemy?'e':t.room==='portal'?'P':t.room==='throne'?'T':' '); } rows.push(r); }
  const cr=state.creatures.concat(state.imps).map(c=>`#${c.id} ${c.kind||'imp'} ${c.faction||'evil'} (${c.x},${c.y}) lv${c.level||1} hp${Math.round(c.hp)}/${c.maxHp} ${c.state||''}${c.fightTarget?' →#'+c.fightTarget.id:''}${c.unconscious?' bewusstlos':''}${c.post?' Posten':''}${c.task?' Aufgabe:'+c.task:''}${c.path&&c.path.length?' Weg'+c.path.length:''}${c.state==='fleeing'?' Bedrohung:'+(state.creatures.concat(state.imps).filter(o=>o!==c&&!o.held&&!o.unconscious&&areHostile(o,c)&&Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=5).map(o=>'#'+o.id).join(',')||'keine'):''}`);
  const w=state.war;
  return ['# Dungeon Lord Fehlerbericht','Tick '+state.tickCount+' · Tempo '+gameSpeed+' · 3D '+view3dOn+' · '+(world&&campaign?'Runde '+campaign.round:''),
    'Krieg: '+JSON.stringify({ wave:w.wave, over:w.over, throneHp:Math.round(w.throneHp), goals:w.goals&&w.goals.length, mods:w.mods&&{ waves:w.mods.waves, size:w.mods.size, levelBonus:w.mods.levelBonus, gearTier:w.mods.gearTier, wizards:w.mods.wizards } }),
    'Burg: '+(typeof keepSummary==='function'?keepSummary():''),
    'Fehler: '+(Object.keys(errorCounts).length?JSON.stringify(errorCounts):'keine'),
    '','## Karte (#=Fels-Rand ~=Wasser .=Fels m=markiert R=verstärkt g=Gold ?=versteckte Höhle o=eigener Boden e=Feind-Boden G=Feind-Raum H=Held c=Kreatur i=Imp)',...rows,
    '','## Wesen',...cr,'','## Letzte Ereignisse (neueste zuletzt)',...(state.dbg||[]).slice(-120)].join('\n');
}
document.getElementById('dbgReport').addEventListener('click', async ()=>{
  const text=buildReport(), ta=document.getElementById('dbgReportText');
  try{ await navigator.clipboard.writeText(text); document.getElementById('dbgReport').textContent='Kopiert ✓'; setTimeout(()=>{ document.getElementById('dbgReport').textContent='Fehlerbericht kopieren'; },2000); }
  catch(e){ ta.hidden=false; ta.value=text; ta.select(); }
});
window.addEventListener('keydown', e=>{ if(e.key==='F8'){ document.getElementById('dbgReport').click(); e.preventDefault(); } });
document.getElementById('cheatReveal').addEventListener('click', ()=>{
  let n=0;
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    const t=state.grid[y][x];
    if(t.natural && !t.discovered){ t.discovered=true; n++; }
    if(t.gem) t.gemRevealed=true;
  }
  logEvent(`[Debug] Karte aufgedeckt (${n} Höhlenkacheln).`, 2, 2);
  draw(); updateUI(); markDirty();
});

document.getElementById('endBtn').addEventListener('click', ()=>finishLevel());
let resetArmed=false;
let resetArmTimer=null;
const resetBtn=document.getElementById('resetBtn');
resetBtn.addEventListener('click', async ()=>{
  if(!resetArmed){
    resetArmed=true;
    resetBtn.textContent='Sicher? Nochmal klicken';
    resetArmTimer=setTimeout(()=>{ resetArmed=false; resetBtn.textContent='Level neu starten'; }, 4000);
    return;
  }
  clearTimeout(resetArmTimer);
  resetArmed=false;
  resetBtn.textContent='Level neu starten';
  try{ await window.storage.delete(STORAGE_KEY, false); }catch(e){ /* nothing to delete */ }
  startLevel(campaign.levelNode);
});

window.addEventListener('keydown', e=>{
  if(screen!=='level' || (e.target && e.target.tagName==='INPUT' && e.target.type==='text')) return;
  const k=ARROW_ALIAS[e.key.toLowerCase()]||e.key.toLowerCase();
  if(e.key==='Escape' && (possessed||possessMode)){ endPossession(); e.preventDefault(); return; }
  // Besessen: WASD bewegt die Kreatur selbst, nicht die Kamera
  if(fpActive() && /^[2-6]$/.test(k)){ fpUseAbility(+k-2); e.preventDefault(); return; }
  if(fpActive() && (k==='w'||k==='a'||k==='s'||k==='d')){ keysDown[k]=true; e.preventDefault(); return; }   // first person: smooth movement, see fpMove
  if(possessed && (k==='w'||k==='a'||k==='s'||k==='d')){
    const fa=fpActive()?fpAxis(possessed.fpYaw):null;
    const d=fa ? { w:[fa.x,fa.y], s:[-fa.x,-fa.y], a:[fa.y,-fa.x], d:[-fa.y,fa.x] }[k] : {w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]}[k];
    const nx=possessed.x+d[0], ny=possessed.y+d[1];
    if(nx>=0&&nx<WORLD_COLS&&ny>=0&&ny<WORLD_ROWS){
      possessed.possessTarget=null;
      if(isWalkable(nx,ny) && !tileOccupied(nx,ny,possessed)){
        possessed.path=[{x:nx,y:ny}];
      } else {
        // In eine Wand laufen heisst: daran arbeiten
        possessedCommand(nx,ny);
      }
      jumpCameraTo(possessed.x, possessed.y);
    }
    e.preventDefault();
    return;
  }
  if(k==='w'||k==='a'||k==='s'||k==='d'||((k==='q'||k==='e')&&view3dOn)){ keysDown[k]=true; e.preventDefault(); }
});
const ARROW_ALIAS={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
window.addEventListener('keyup', e=>{
  const k=ARROW_ALIAS[e.key.toLowerCase()]||e.key.toLowerCase();
  if(k==='w'||k==='a'||k==='s'||k==='d'||k==='q'||k==='e'){ keysDown[k]=false; }
});

