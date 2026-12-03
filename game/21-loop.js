// Dungeon Lord, the level game: errors and guard, home distances, reservations, the game tick, wages and payday.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function reportError(where,e){
  const key=where+': '+(e&&e.message||e); errorCounts[key]=(errorCounts[key]||0)+1;
  if(errorCounts[key]===1 || errorCounts[key]%500===0){
    console.error('[Dungeon Lord] '+key+' (x'+errorCounts[key]+')\n'+(e&&e.stack||''));
    const t=document.getElementById('errToast');
    if(t){ t.textContent='⚠ Fehler im Spiel (läuft weiter): '+key+' · bitte melden'; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>{ t.hidden=true; },12000); }
  }
}
function guard(where,fn,arg){ try{ fn(arg); }catch(e){ reportError(where,e); if(DEV) throw e; } }
// The first of a kind in the dungeon says why it came (user, November 2026: "your dormitory has lured a fly", "the many flies have lured a spider");
// once per kind and level (state.kindsSeen is saved). What was there from the start (the Dungeon Lord, allies) is noted without a word.
const FIRST_LURE={ fly:'Euer Schlafsaal hat eine Fliege angelockt.', beetle:'Ein verstärkter Schlafsaal, Erz im Lager und eine Hühnerfarm haben einen Käfer angelockt.',
  hound:'Der Geruch eures Federviehs hat einen Höllenhund angelockt.', warlock:'Eure Bibliothek hat einen Warlock angelockt.', ork:'Eure Arena hat einen Ork angelockt.',
  goblin:'Das Gold in eurem Lager hat einen Goblin angelockt.', priest:'Euer Tempel hat einen Dunklen Priester angelockt.', darkelf:'Eure Trainingskammer hat einen Dunkelelfen angelockt.',
  vampire:'Euer großer Friedhof hat einen Vampir angelockt.', lizard:'Das Wasser an eurem Gebiet hat eine Echse angelockt.', spider:'Die vielen Fliegen haben eine Spinne angelockt.',
  brood:'Die Lava an eurem Gebiet hat Dämonenbrut angelockt.', darkknight:'Wachposten und Schmiede haben einen Dunklen Ritter angelockt.', succubus:'Taverne und Tempel haben eine Succubus angelockt.',
  demon:'Lava und Tempel haben einen Dämon angelockt.', banshee:'Friedhof und Tempel haben eine Banshee angelockt.', ghost:'Euer Friedhof hat einen Geist angelockt.',
  werewolf:'Die vielen Hühner haben einen Werwolf angelockt.', lich:'Bibliothek, Friedhof und Tempel haben einen Lich angelockt.', dragon:'Euer Goldhort hat einen Drachen angelockt.',
  troll:'Die Hitze von Esse und Schmelze hat einen Troll angelockt.', skeleton:'Aus einer Leiche hat sich ein Skelett erhoben.', zombie:'Aus einer Leiche ist ein Zombie auferstanden.' };
// A tile reserved by an imp that no longer works on it (dead, carried off, run away, on another task) is freed again (playtests: a tunnel stayed unclaimed for
// 3000 ticks while seven imps stood idle: its tiles were held by reservations nobody would ever use)
// whether the player can see a creature now: his own always, the other side's only in the light
const playerSees=c=>factionOf(c)==='evil'||!state.vis||!!state.vis[Math.round(c.y)*WORLD_COLS+Math.round(c.x)];
// within reach of home (playtest run 6: imps fetched gold sixty tiles away, through caves and the enemy's land, and died): own ground, water and the
// player's own tunnels are home at no distance (imps wade through water, and tunnels beyond it cannot be claimed: run 7 left its gold lying there);
// caves and other open ground cost a tile each, up to HOME_REACH. A distance map over the walkable tiles, renewed every 20 ticks.
const HOME_REACH=3;
// The map is made anew at fixed points of the clock: at the start of the tick that begins each span of 20 ticks, and for a new map (gameTick,
// refreshHomeDistances). Before, the first one to ask in a span made it, so when it was made, and so what the imps did, hung on who asked first:
// a search less (a skipped search, a hover note) changed the game (code review, December 2026). Asked outside that plan, it is worked out and
// not kept.
let homeDist=null, homeDistSpan=-1, homeDistGrid=null;
const HOME_SPAN=20;
function homeDistances(){
  if(homeDist && homeDistGrid===state.grid && homeDistSpan===Math.floor(state.tickCount/HOME_SPAN) && homeDist.length===WORLD_ROWS*WORLD_COLS) return homeDist;
  return computeHomeDist();
}
function refreshHomeDistances(){
  if(homeDist && homeDistGrid===state.grid && homeDistSpan===Math.floor(state.tickCount/HOME_SPAN) && homeDist.length===WORLD_ROWS*WORLD_COLS) return;
  homeDist=computeHomeDist(); homeDistSpan=Math.floor(state.tickCount/HOME_SPAN); homeDistGrid=state.grid;
}
function computeHomeDist(){
  const homeDist=new Int16Array(WORLD_ROWS*WORLD_COLS).fill(99), dq=[];
  for(let yy=0;yy<WORLD_ROWS;yy++) for(let xx=0;xx<WORLD_COLS;xx++) if(state.grid[yy][xx].owned){ homeDist[yy*WORLD_COLS+xx]=0; dq.push([xx,yy]); }
  const free=t=>t.owned||t.dugBy==='evil'||(t.type==='water'&&!t.lava)||t.room==='bridge';
  while(dq.length){ const [qx,qy]=dq.shift(), d=homeDist[qy*WORLD_COLS+qx];
    for(const [nx,ny] of neighbors(qx,qy)){ if(!isWalkable(nx,ny)) continue; const n=state.grid[ny][nx];
      if(enemyGround(n)&&!n.owned) continue;
      const nd=d+(free(n)?0:1), k=ny*WORLD_COLS+nx; if(nd>HOME_REACH||homeDist[k]<=nd) continue;
      homeDist[k]=nd; if(nd===d) dq.unshift([nx,ny]); else dq.push([nx,ny]); } }
  return homeDist;
}
function nearHome(x,y){ return homeDistances()[y*WORLD_COLS+x]<=HOME_REACH; }
function sweepReservations(){
  const busy=new Map(state.imps.map(i=>[i.id,i]));
  const uses=(i,x,y)=>[i.digTile,i.claimTile,i.buildTile,i.wallTile,i.feedTile,i.cargoTile,i.targetPile,i.corpseTile,i.itemTile].some(t=>t&&t.x===x&&t.y===y);
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x]; if(t.reserved===null||t.reserved===undefined) continue;
    const i=busy.get(t.reserved); if(!i||i.held||!uses(i,x,y)) t.reserved=null; }
  // the same for what is not a tile (playtest run 6: a hatchery stayed reserved by an imp that was gone, and never got fed again)
  Object.entries(state.hatcheries||{}).forEach(([k,h])=>{ if(h.reservedBy==null) return; const i=busy.get(h.reservedBy);
    if(!i||i.held||i.task!=='feedHatchery'||!i.feedTile||hatcheryKey(i.feedTile.x,i.feedTile.y)!==k) h.reservedBy=null; });
  state.corpses.forEach(c=>{ if(c.reservedBy==null) return; const i=busy.get(c.reservedBy)||state.creatures.find(o=>o.id===c.reservedBy); if(!i||!i.corpseTile&&!i.carryingCorpse&&!i.foodTile) c.reservedBy=null; });
  state.looseItems.forEach(it=>{ if(it.reservedBy==null) return; const i=busy.get(it.reservedBy)||state.creatures.find(o=>o.id===it.reservedBy); if(!i) it.reservedBy=null; });
  state.creatures.forEach(c=>{ if(c.reservedBy==null) return; const i=busy.get(c.reservedBy); if(!i||i.cargoKind!=='prisoner') c.reservedBy=null; });
}
function noteArrivals(){
  const seen=state.kindsSeen||(state.kindsSeen={}), quiet=state.tickCount<10;
  state.creatures.forEach(c=>{ if(c._noted||factionOf(c)!=='evil'||!c.kind) return; c._noted=true;
    if(seen[c.kind]) return; seen[c.kind]=true;
    if(!quiet&&FIRST_LURE[c.kind]) logEvent('Neu im Dungeon: '+FIRST_LURE[c.kind], c.x, c.y); });
}
function gameTick(){
  if(screen!=='level') return;
  if(state.arena){ arenaTick(); return; }       // arena.js: the creature arena has its own, lean tick
  if(state.war && state.war.over){ uiDirty.hud=true; return; }
  state.tickCount++;
  refreshHomeDistances();       // (at a fixed point of the tick, see homeDistances)
  state.imps.slice().forEach(i=>guard('imp '+(i.state||''),tickImp,i));
  state.creatures.slice().forEach(c=>guard('creature '+(c.kind||'')+' '+(c.state||''),tickCreature,c));
  if(state.tickCount%5===0) guard('arrivals',noteArrivals);
  if(state.tickCount%40===0) guard('reservations',sweepReservations);
  if(state.tickCount%20===0) guard('ideas',forgetLostIdeas);
  guard('projectiles',tickProjectiles);
  [processDeaths,tickLures,tickArenas,tickTantrums,tickCorpses,tickEffects,tickFlySpawning,tickWarlockSpawning,tickBeetleSpawning,tickHoundSpawning,tickHatcheries,tickSmelters,pruneEventLog,tickPayday,tickWar,tickSites,tickBaths].forEach(f=>guard(f.name,f));
  guard('impBerserk',tickImpBerserk);
  if(state.tickCount%2===0 || !state.vis) guard('fog',updateFog);
  uiDirty.hud=true; markDirty();       // (no drawing and no page here: the frame draws and brings the panels up to date, flushUI)
}

function pruneEventLog(){
  const before=state.eventLog.length;
  state.eventLog=state.eventLog.filter(ev=> ev.tick===undefined || (state.tickCount-ev.tick)<EVENT_TTL_TICKS);
  if(state.eventLog.length!==before) uiDirty.log=true;
}

function retainerWage(c){
  const lvl=c.level||1;
  if(lvl>=10) return RETAINER_LEVEL_10;
  if(lvl>=5) return RETAINER_LEVEL_5;
  return 0; // newcomers work for board and lodging
}

function creatureWage(c){
  const tasks=Object.values(c.workLog||{}).reduce((s,n)=>s+n, 0);
  return Math.round((retainerWage(c) + tasks)*(hasPerk('thrifty_dead')?0.7:1));
}

function wageBreakdown(c){
  const parts=[];
  const retainer=retainerWage(c);
  if(retainer>0) parts.push(`Grundgehalt ${retainer}`);
  Object.entries(c.workLog||{}).forEach(([label,count])=>{
    parts.push(count>1 ? `${label} ×${count}` : label);
  });
  return parts.length ? parts.join(' · ') : 'nichts geleistet';
}

// Keeps WHAT a creature has done: the payslip should tell a story
function logWork(c, label){
  if(!c || c.category!=='humanoid') return;
  c.workLog=c.workLog||{};
  c.workLog[label]=(c.workLog[label]||0)+1;
  c.earnedWage=true;
}

function pendingPaydayCost(){
  return state.creatures
    .filter(c=> c.category==='humanoid' && c.earnedWage)
    .reduce((sum,c)=> sum + creatureWage(c), 0);
}

function totalOwedWages(){
  return state.creatures.reduce((sum,c)=> sum + (c.owedWages||0), 0);
}

function tickPayday(){
  state.paydayTimer--;
  if(state.paydayTimer>0) return;
  state.paydayTimer=PAYDAY_INTERVAL;

  const humanoids=state.creatures.filter(c=> c.category==='humanoid' && factionOf(c)==='evil');
  if(!humanoids.length) return;

  let billed=0, idlers=0;
  humanoids.forEach(c=>{
    if(c.earnedWage){
      c.owedWages=(c.owedWages||0)+creatureWage(c);
      c.lastPayslip=wageBreakdown(c); // Beleg aufheben, damit der Spieler nachvollziehen kann warum
      c.workLog={};
      c.earnedWage=false;
      billed++;
    } else {
      // Who did nothing asks for nothing, but is a little downcast to see no gold
      c.happiness=Math.max(0, (c.happiness||0)-WAGE_NOTHING_EARNED_HAPPINESS);
      idlers++;
    }
  });

  if(billed>0){
    const owed=totalOwedWages();
    logEvent(`Zahltag! ${billed} Kreatur(en) wollen ihren Lohn (${gd(owed)} Gold ausstehend).`, 2, 2);
  } else if(idlers>0){
    logEvent('Zahltag - doch niemand hat diese Runde etwas geleistet.', 2, 2);
  }
}

