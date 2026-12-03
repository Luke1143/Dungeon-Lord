// The keep of the good side (design: docs/design.md, "Die Wirtschaft der Guten im Level").
// The enemy portal is their entrance and throne room in one. The province reacts to the ancient evil that appeared underground:
// it lures heroes from its pool, builds rooms around the portal (same room types as the player, a blue skin) and sends trupps down.
// How it behaves is a personality (AI_PROFILES) taken from the region on the world map: a panicking village plays slow, scattered
// and defensive, a legendary hero like Oberon is hyper aggressive and reacts to what the player does.
// Everything here works on the game state (state.keep) and is called from tickWar().
const AI_PROFILES={
  panic:     { workers:1, label:'Unkoordiniert und panisch (der Bürgermeister packt lieber seinen Karren)', aggression:0.12, speed:0.55, coordination:0.15, patience:1.7, maxRooms:3,
               rooms:['hatchery','dormitory','storage'] },
  cautious:  { workers:2, label:'Vorsichtig und langsam', aggression:0.3, speed:0.8, coordination:0.5, patience:1.3, maxRooms:5,
               rooms:['hatchery','dormitory','forge','library','storage'] },
  drilled:   { workers:2, label:'Gedrillt und koordiniert', aggression:0.55, speed:1.0, coordination:0.9, patience:1.0, maxRooms:7,
               rooms:['dormitory','arena','hatchery','forge','library','dormitory','arena'] },
  aggressive:{ workers:1, label:'Aggressiv: schickt früh Trupps', aggression:0.9, speed:1.15, coordination:0.55, patience:0.8, maxRooms:6,
               rooms:['dormitory','arena','hatchery','dormitory','forge','library'] },
  fortified: { workers:3, label:'Verschanzt: wartet auf den Angriff', aggression:0.15, speed:0.9, coordination:0.9, patience:1.5, maxRooms:7,
               rooms:['dormitory','forge','hatchery','dormitory','storage','arena','library'] },
  hyper:     { workers:0, label:'Hyperaggressiv und reagiert auf dein Handeln', waves:true, aggression:1.0, speed:1.4, coordination:0.9, patience:0.6, maxRooms:0, reacts:true, rooms:[] },
  greedy:    { workers:3, label:'Geizig: bewacht seinen Schatz und baut aus', aggression:0.25, speed:0.9, coordination:0.7, patience:1.4, maxRooms:5,
               rooms:['storage','forge','dormitory','hatchery','storage'] }
};

const KEEP_ROOM_NAMES={ dormitory:'Kaserne', hatchery:'Vorratskammer', library:'Zauberschule', arena:'Übungsplatz', forge:'Schmiede', storage:'Lager' };

// What a region builds follows from what it is (REGION_TYPES[...].build: a village a farm and some beds, a fortress drill grounds and forges)
// and from the world's progress: the good side's stats (mods) unlock the matching rooms everywhere.
// Every region that recruits builds a hatchery: its garrison eats, and a hungry garrison marches at once (a camp, a forge, a mine and a fortress had none,
// so they attacked as soon as they knew the player and then sent each recruit alone; stage 1.3, docs/level-balancing.md).
function keepRoomPlan(rt, mods){
  const plan=(rt.build||['dormitory','hatchery']).slice(), prof=AI_PROFILES[rt.ai||'cautious'];
  if(!plan.length) return [];
  if(mods.gearTier>=2 && !plan.includes('forge')) plan.push('forge');
  if(mods.levelBonus>=2 && !plan.includes('arena')) plan.push('arena');
  if(mods.wizards>=1 && !plan.includes('library')) plan.push('library');
  if(mods.size>=2) plan.push('hatchery');
  return plan.slice(0, prof.maxRooms + (mods.waves>=5?1:0));
}

const KEEP_FOOD_CAP=12;           // the stock does not pile up forever
const KEEP_RECRUIT_BASE=130;      // ticks between two recruits at speed 1
const KEEP_BUILD_BASE=260;        // ticks between two new rooms at speed 1
const KEEP_FIRST_RECRUIT=1500;    // the province needs time to react: the player gets a real opening to dig in (about 9 minutes at normal speed)
const KEEP_PORTAL_GUARDS=1;       // a keep with forces has this many at the portal from the start, unless the place says how many (a settlement, a fortress). The design: the rush
                                  // with one imp is no longer free of risk; yet the portal stood empty until the first recruit and imps alone took it (stage 1.3, docs/level-balancing.md)

function keepRoomCounts(){
  const c={};
  for(const row of state.grid) for(const t of row) if(t.goodRoom) c[t.goodRoom]=(c[t.goodRoom]||0)+1;
  return c;
}
function keepTiles(){
  const out=[];
  state.grid.forEach((row,y)=>row.forEach((t,x)=>{ if(t.goodRoom || t.room==='portal') out.push({ x, y }); }));
  return out;
}
// the size of the n-th wave (the hero power's "Nachschub" is the heroes a wave); the pool is the sum of its waves
function keepWaveSize(mods,n){ return Math.min(WAVE_MAX_SIZE+4, 1+Math.floor(n*0.7)+mods.size); }
function keepPoolTotal(mods){
  let total=0;
  for(let n=1;n<=mods.waves;n++) total+=keepWaveSize(mods,n);
  return total;
}

// regionType: the REGION_TYPES entry; builder: grow rooms around the portal (normal levels), otherwise the structure is already there (gates)
// opt: what the place's traits make of the keep (places.js): builder false (no works), total (the pool), workers, prebuilt rooms, a garrison at the start,
// veterans, waves and aggression, untrained recruits, hurt recruits, speed, patience, defensive (never attacks), extra gold
function initKeep(rt, mods, builder, opt){
  opt=opt||{};
  const id=rt.ai||'cautious', prof=Object.assign({},AI_PROFILES[id]);
  if(opt.waves!==undefined){ prof.waves=opt.waves; prof.aggression=Math.max(prof.aggression,opt.aggression||0); }
  if(opt.workers!==undefined) prof.workers=opt.workers;
  if(opt.patience) prof.patience*=opt.patience;
  if(opt.builder===false) builder=false;
  const total=opt.total!==undefined?opt.total:keepPoolTotal(mods);
  state.war.poolTotal=total;
  const plan=keepRoomPlan(rt, mods);
  state.keep={ profileId:id, profile:prof, recruited:0, total, food:2+mods.size, gold:KEEP_START_GOLD+mods.size+(opt.gold||0), opt, timer:Math.round(KEEP_FIRST_RECRUIT/prof.speed),
    buildTimer:Math.round(KEEP_BUILD_BASE/(prof.speed*1.5)), builder:!!builder && plan.length>0, plan, roomsBuilt:0, rootGuards:0, boost:1, log:[] };
  // a developed region starts with part of its keep already standing
  if(opt.speed) state.keep.boost*=opt.speed;
  const pre=opt.prebuilt!==undefined?Math.min(plan.length,opt.prebuilt):Math.max(0,mods.waves-3);
  if(state.keep.builder) for(let i=0;i<Math.min(plan.length,pre);i++){ state.keep.gold+=6; if(keepPlanRoom()) keepFinishJob(state.keep.job); }       // (those cost nothing: the gold comes with them)
  if(opt.walls) keepFortify(opt);
  if(opt.noble) keepNoble();
  // a garrison that is there from the start (a settlement, a fortress; else the portal's guard), trained or veteran
  const tiles=heroSpawnTiles();
  const garrison=opt.garrison!==undefined?opt.garrison:KEEP_PORTAL_GUARDS;
  for(let i=0;i<garrison&&tiles.length&&state.keep.recruited<total;i++){
    const kind=keepPickKind(keepRoomCounts(),mods), lvl=Math.min(MAX_LEVEL,1+mods.levelBonus+1+(opt.veterans?2:0));
    const h=spawnHero(kind,lvl,false,i,mods); if(!h) break; state.keep.recruited++; state.war.wave=state.keep.recruited;
    h.post={ x:tiles[0].x+randInt(-1,1), y:tiles[0].y+randInt(-1,1) };
  }
}

// The keep's gold (user, November 2026: the factions compete for gold and ground, and their growth brings them together): it starts with a little,
// pays for its rooms (a unit a tile, as the player) and its recruits, and its workers dig gold veins they have seen and carry the gold home to the portal.
// Knowing no vein, they dig into the unknown. So the keep grows towards the gold, and sooner or later towards the player.
const KEEP_START_GOLD=4, KEEP_RECRUIT_GOLD=1, KEEP_GOLD_STOCK=20;       // the workers dig until the keep holds this much
const KEEP_VEIN_RETRY=1500;       // a vein its workers found no way to (or only through the player's walls) is left alone this long
// a vein the keep's workers may go for: gold in plain rock they have seen (a diamond field never breaks; a worker stood before one for good)
function keepVeinOk(k,t,x,y){
  if(t.type!=='rock'||!t.gold||t.gem||!t.seenGood||t.reinforced) return false;
  const bad=k.badVeins&&k.badVeins[x+','+y];
  return bad===undefined||state.tickCount-bad>KEEP_VEIN_RETRY;
}
// what the keep wants gold for next: the next room of its plan, else the next recruit
function keepGoldNeed(){
  const k=state.keep; if(!k) return 0;
  if(k.builder&&!k.job&&k.roomsBuilt<k.plan.length) return 6;
  return k.recruited<k.total?KEEP_RECRUIT_GOLD:0;
}
// a worker's gold run: carry what it holds to the portal; else pick up loose gold off the player's ground; else dig the nearest vein its side has seen;
// else go and look. Returns true while it has something to do.
function keepGoldRun(c){
  const k=state.keep, g=state.grid, portal=heroSpawnTiles();
  if(c.carryGold){
    if(portal.some(p=>Math.abs(c.x-p.x)+Math.abs(c.y-p.y)<=1)){ k.gold+=c.carryGold; c.carryGold=0; c.state='idle'; return true; }
    const res=bfsFind(c.x,c.y,(x,y)=>portal.some(p=>Math.abs(x-p.x)+Math.abs(y-p.y)<=1));
    if(res&&res.path.length){ c.path=res.path; c.state='carrying'; stepAlong(c); return true; }
    return false;
  }
  if((k.gold||0)>=Math.max(KEEP_GOLD_STOCK,keepGoldNeed())){       // enough in hand: look for the next vein if none is known, else rest
    const known=g.some((row,y)=>row.some((t,x)=>keepVeinOk(k,t,x,y)));
    if(known){ c.scout=null; return false; }
    if(!c.scout) c.scout={}; c.state='scouting'; heroScout(c); return true;
  }
  const here=g[c.y][c.x];
  if(here.goldPile&&!here.owned&&!here.goodRoom&&!here.hoard){ const n=Math.min(here.goldPile,2); here.goldPile-=n; c.carryGold=n; c.scout=null; return true; }
  const pile=bfsFind(c.x,c.y,(x,y)=>{ const t=g[y][x]; return t.goldPile>0&&!t.owned&&!t.hoard&&!t.goodRoom&&t.room!=='portal'&&t.seenGood; });
  if(pile&&pile.path.length<60){ c.path=pile.path; c.state='fetching'; stepAlong(c); return true; }
  let vein=null;
  for(let y=1;y<WORLD_ROWS-1;y++) for(let x=1;x<WORLD_COLS-1;x++){ const t=g[y][x]; if(keepVeinOk(k,t,x,y)){ const d=Math.abs(x-c.x)+Math.abs(y-c.y); if(!vein||d<vein.d) vein={ x, y, d }; } }
  if(vein){
    c.scout=null; const goal=(x,y)=>x===vein.x&&y===vein.y; c.state='mining';
    if(!heroDig(c,goal)||c.siege){ c.siege=null; (k.badVeins=k.badVeins||{})[vein.x+','+vein.y]=state.tickCount; }       // no way there, or only through the player's walls: another vein (a worker stood still for good)
    return true;
  }
  if(!c.scout) c.scout={};
  heroScout(c); return true;
}

// choose a site for the next room next to the keep (rock only, never against the player's dungeon); the workers carve and build it
function keepPlanRoom(){
  const k=state.keep;
  if(k.roomsBuilt>=k.plan.length) return false;
  const type=k.plan[k.roomsBuilt];
  const [w,h]= (type==='storage'||type==='dormitory') ? [3,2] : [2,2];
  if((k.gold||0)<w*h) return false;       // the room is paid for when it is planned (a unit a tile)
  const seeds=keepTiles(); if(!seeds.length) return false;
  const g=state.grid;
  const free=(x,y)=>{
    if(x<2||y<2||x>=WORLD_COLS-2||y>=WORLD_ROWS-2) return false;
    const t=g[y][x];
    if(t.owned||t.room||t.goodRoom||t.gem||t.root||t.fixed||t.reinforced||t.hoard||t.tree||t.castle||t.grove) return false;
    if(t.type!=='rock' && !(t.type==='floor'&&t.natural)) return false;
    return !neighbors(x,y).some(([nx,ny])=>g[ny][nx].owned);
  };
  for(let attempt=0;attempt<80;attempt++){
    const s=seeds[randInt(0,seeds.length-1)], dir=[[1,0],[-1,0],[0,1],[0,-1]][randInt(0,3)];
    const x0 = dir[0]>0 ? s.x+1 : (dir[0]<0 ? s.x-w : s.x-randInt(0,w-1));
    const y0 = dir[1]>0 ? s.y+1 : (dir[1]<0 ? s.y-h : s.y-randInt(0,h-1));
    let ok=true;
    for(let y=y0;y<y0+h&&ok;y++) for(let x=x0;x<x0+w;x++) if(!free(x,y)){ ok=false; break; }
    if(!ok) continue;
    k.job={ x0, y0, w, h, type, progress:0 }; k.gold-=w*h;
    return true;
  }
  return false;
}
const KEEP_BUILD_WORK=36;      // worker swings needed to finish a room once the site is dug out
const KEEP_RECLAIM_WORK=18;    // swings to win back one conquered tile

function keepSiteTiles(job){ const out=[]; for(let y=job.y0;y<job.y0+job.h;y++) for(let x=job.x0;x<job.x0+job.w;x++) out.push({ x, y }); return out; }
// a conquered enemy tile the workers want back: next to the keep, with no player unit near it
function keepReclaimTarget(c){
  const g=state.grid, units=state.imps.concat(state.creatures.filter(o=>factionOf(o)==='evil'));
  const ours=(x,y)=>{ const t=g[y][x]; return t.type==='floor' && !t.owned && (t.goodRoom || t.room==='portal'); };
  const test=(x,y)=>{
    const t=g[y][x];
    if(!(t.type==='floor' && t.owned && t.wasGood)) return false;
    if(!neighbors(x,y).some(([nx,ny])=>ours(nx,ny))) return false;
    return !units.some(u=>Math.abs(u.x-x)<=3&&Math.abs(u.y-y)<=3);
  };
  const res=bfsFind(c.x,c.y,(x,y)=>neighbors(x,y).some(([nx,ny])=>test(nx,ny)));
  if(!res) return null;
  const end=res.path.length?res.path[res.path.length-1]:{ x:c.x, y:c.y };
  const t=neighbors(end.x,end.y).find(([nx,ny])=>test(nx,ny));
  return t?{ x:t[0], y:t[1], path:res.path }:null;
}
function keepTickWorker(c){
  const k=state.keep, g=state.grid;
  if(c.path && c.path.length){ stepAlong(c); return; }
  if(!k){ return; }
  // 1. win back conquered rooms (shared ground: whoever holds it, uses it)
  const rt=keepReclaimTarget(c);
  if(rt){
    if(rt.path.length){ c.path=rt.path; c.state='marching'; stepAlong(c); return; }
    const t=g[rt.y][rt.x]; c.state='building';
    t.reclaim=(t.reclaim||0)+1;
    if(t.reclaim>=KEEP_RECLAIM_WORK){
      t.reclaim=0; t.owned=false; t.enemy=false; t.goodRoom=t.wasGood; t.room=null; t.reserved=null; t.queuedRoom=null; roomsChanged();
      logEvent('Die Gegner holen sich einen Raum zurück.', rt.x, rt.y);
      emitFx('build', rt.x, rt.y);
    }
    return;
  }
  // 2. the current building site: dig it out, then build; without one, gold
  const job=k.job; if(!job){ if(!keepGoldRun(c)) c.state='idle'; return; }
  if(c.carryGold&&keepGoldRun(c)) return;
  const sites=keepSiteTiles(job), isRock=p=>g[p.y][p.x].type==='rock';
  if(sites.some(isRock)){
    const adj=sites.find(p=>isRock(p)&&Math.abs(c.x-p.x)+Math.abs(c.y-p.y)===1);
    if(adj){ c.state='digging'; interact(c, adj.x, adj.y); return; }
    const res=bfsFind(c.x,c.y,(x,y)=>sites.some(p=>isRock(p) && Math.abs(x-p.x)+Math.abs(y-p.y)===1));
    if(res && res.path.length){ c.path=res.path; c.state='marching'; stepAlong(c); }
    else k.job=null;          // unreachable (walled in): plan something else
    return;
  }
  const near=sites.some(p=>Math.abs(c.x-p.x)+Math.abs(c.y-p.y)<=1);
  if(!near){
    const res=bfsFind(c.x,c.y,(x,y)=>sites.some(p=>Math.abs(x-p.x)+Math.abs(y-p.y)<=1));
    if(res && res.path.length){ c.path=res.path; c.state='marching'; stepAlong(c); } else k.job=null;
    return;
  }
  c.state='building'; job.progress++;
  if(job.progress>=KEEP_BUILD_WORK) keepFinishJob(job);
}
function keepFinishJob(job){
  const k=state.keep, g=state.grid;
  keepSiteTiles(job).forEach(p=>{ const t=g[p.y][p.x]; t.type='floor'; t.owned=false; t.gold=false; t.ore=false; t.marked=false; t.goodRoom=job.type; t.wasGood=job.type; t.enemy=false; emitFx('build', p.x, p.y); });
  k.roomsBuilt++; k.job=null;
  logEvent(`Die Gegner bauen: ${KEEP_ROOM_NAMES[job.type]||job.type}.`, job.x0, job.y0);
}
function keepWorkers(){ return state.creatures.filter(c=>c.kind==='worker'&&!c.unconscious); }
function keepSpawnWorker(){
  const tiles=heroSpawnTiles(); if(!tiles.length) return false;
  const h=createHero('worker', tiles[0].x, tiles[0].y);
  h.inventory=[]; h.maxHp=statMaxHp(h); h.hp=h.maxHp;
  state.creatures.push(h);
  return true;
}

function keepPickKind(rooms,mods){
  const w=state.war, k=state.keep;
  if(w.heroPool) return w.heroPool[randInt(0,w.heroPool.length-1)];       // gates: the province's own pool
  const bag=['barbarian','barbarian','thief'];
  // technology: every kind needs the room that trains or arms it (and the stock the world gives the province)
  if((rooms.arena||0)>=2) bag.push('barbarian','barbarian');
  if((rooms.arena||0)>=1) bag.push('archer','archer');
  if((rooms.library||0)>=1) for(let i=0;i<1+mods.wizards;i++) bag.push('wizard');
  if((rooms.library||0)>=1) bag.push('monk');
  if((rooms.forge||0)>=1) bag.push('dwarf','gnome');
  if((rooms.library||0)>=2) bag.push('dryad');
  if((rooms.library||0)>=1) bag.push('fairy','wisp');
  if((rooms.dormitory||0)>=4) bag.push('kitsune');
  if((rooms.storage||0)>=1) bag.push('yule');
  if((rooms.library||0)>=2 && mods.levelBonus>=2) bag.push('unicorn');
  if((rooms.arena||0)>=3 && mods.gearTier>=2) bag.push('griffin');
  if((rooms.forge||0)>=2 && mods.gearTier>=2 && (rooms.dormitory||0)>=3) bag.push('guardian');
  if(mods.levelBonus>=4 && (rooms.library||0)>=2) bag.push('angel');
  if(mods.levelBonus>=5 && k.recruited>=8) bag.push('phoenix');
  if((rooms.forge||0)>=3 && mods.gearTier>=2) bag.push('golem');
  if((rooms.forge||0)>=1 && mods.gearTier>=1) bag.push('knight','knight');
  if((rooms.forge||0)>=2 && mods.gearTier>=2 && (rooms.dormitory||0)>=3) bag.push('paladin');
  if(mods.levelBonus>=3 && k.recruited>=6) bag.push('giant');
  if((rooms.dormitory||0)>=3) bag.push('thief');
  return bag[randInt(0,bag.length-1)];
}

function keepRecruit(){
  const k=state.keep, w=state.war, mods=waveMods(w), rooms=keepRoomCounts(), prof=k.profile;
  const tiles=heroSpawnTiles(); if(!tiles.length) return false;
  const alive=state.creatures.filter(c=>c.category==='hero'&&!c.unconscious&&!c.held).length;
  if(alive>=keepCap(rooms,prof)) return false;
  const last=(k.recruited>=k.total-1) && !w.goals;
  const kind=last?'knight':keepPickKind(rooms,mods);
  const arenaBonus=(rooms.arena||0)>=4?1:0;
  const level=Math.min(MAX_LEVEL, 1+Math.floor(k.recruited/6)+mods.levelBonus+arenaBonus+(last?2:0));
  const forge=rooms.forge||0, noBuild=!k.builder;
  const tier=Math.max(0,Math.min(3, mods.gearTier+(forge>=4?1:0)-((!noBuild&&forge===0&&mods.gearTier>0)?1:0)));
  const opt=k.opt||{};
  const h=spawnHero(kind, opt.untrained&&!last?1:level, last, k.recruited, Object.assign({}, mods, { gearTier:opt.untrained&&!last?0:tier }));       // a levy: no training, no gear
  if(!h) return false;
  if(opt.hurt){ h.hp=Math.max(1,Math.round(h.maxHp*opt.hurt)); if(h.happiness!==undefined) h.happiness=Math.min(h.happiness,25); }       // demoralised: they arrive hurt
  k.recruited++; w.wave=k.recruited;
  if(typeof SFX!=='undefined') SFX.play('horn',{ x:tiles[0].x, y:tiles[0].y });
  // champions sent by a legend join once about 60% of the pool is out: stronger, better armed, named
  if(w.champions && w.champions.length && k.recruited>=Math.ceil(k.total*0.6)){
    w.champions.splice(0).forEach((ch,i)=>{
      const c2=spawnHero(ch.kind, Math.min(MAX_LEVEL, level+3), false, i, Object.assign({}, mods, { gearTier:tier }));
      if(c2){ c2.name=ch.name; c2.champion=true; c2.maxHp=Math.round(statMaxHp(c2)*1.5); c2.hp=c2.maxHp; c2.inventory=heroGear(ch.kind, c2.level, true, tier); logEvent(`${ch.name} schickt einen Streiter: ${ch.name}!`, tiles[0].x, tiles[0].y); }
    });
  }
  // by default a recruit waits at the portal (user, November 2026: "by default the enemies send no waves, they play like the player"); only a profile
  // with waves (Oberon's hyper aggression) sends some at once, by its aggression
  if(!(prof.waves&&rand()<prof.aggression)){ h.post={ x:tiles[0].x+randInt(-1,1), y:tiles[0].y+randInt(-1,1) }; }
  else h.scout={};       // a wave goes out at once, but even it has to find the player first
  return true;
}
// how many heroes the keep can hold at once: its barracks
function keepCap(rooms,prof){ return 4+Math.floor(((rooms.dormitory||0))/2)+Math.round(prof.aggression*3); }

// The keep plays as the player does, by the player's rules (user, November 2026): it gathers its army at the portal (training while it waits); when the
// barracks are full and it has waited its patience out (or the pool is spent, or hunger drives it) it plants its banner, but only on ground it has seen
// (tile.seenGood): in the player's throne room once it has found it, else at the nearest of the player's ground it knows. Knowing nothing, it sends a scout
// out to dig into the unknown. The banner moves on to the throne room when that is found; beaten back, the keep takes it in and gathers again.
const KEEP_FULL_WAIT=300;       // ticks a full garrison trains before it goes (times the profile's patience)
function keepBannerTarget(){
  const th=tilesOfRoom('throne').filter(t=>state.grid[t.y][t.x].seenGood);
  if(th.length) return th[Math.floor(th.length/2)];
  const from=heroSpawnTiles()[0]; if(!from) return null; let best=null;
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x];
    if(t.type==='floor'&&t.owned&&t.seenGood){ const d=Math.abs(x-from.x)+Math.abs(y-from.y); if(!best||d<best.d) best={ x, y, d }; } }
  return best;
}
function keepDeepest(){
  const from=heroSpawnTiles()[0]; if(!from) return null; let best=null;
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x];
    if(t.type==='floor'&&t.owned&&t.seenGood){ const d=Math.abs(x-from.x)+Math.abs(y-from.y); if(!best||d>best.d) best={ x, y, d }; } }
  return best;
}
function keepDirector(){
  const k=state.keep, prof=k.profile, b=state.banners&&state.banners.good;
  if(b){
    const out=state.creatures.some(c=>c.category==='hero'&&!c.post&&!c.scout&&!c.unconscious&&!c.removed&&!c.guardRoot);
    if(!out){ state.banners.good=null; logEvent('Der Angriff der Gegner ist zurückgeschlagen, sie holen ihr Banner ein.', b.x, b.y); return; }
    const t=keepBannerTarget();
    if(t&&state.grid[t.y][t.x].room==='throne'&&state.grid[b.y][b.x].room!=='throne'){ placeBanner('good',t.x,t.y); logEvent('Die Gegner haben euren Thronsaal entdeckt und tragen ihr Banner hinein!', t.x, t.y); return; }
    // holding at the edge of the player's land for a while: the banner goes on, to the deepest of the player's ground they have seen
    const holders=state.creatures.filter(c=>c.category==='hero'&&c.state==='holding').length;
    if(state.grid[b.y][b.x].room!=='throne'&&holders&&state.tickCount-b.tick>200){ const d=keepDeepest(); if(d&&(d.x!==b.x||d.y!==b.y)){ placeBanner('good',d.x,d.y); logEvent('Die Gegner rücken mit ihrem Banner tiefer in euer Gebiet vor!', d.x, d.y); } }
    return;
  }
  const garrison=state.creatures.filter(c=>c.category==='hero'&&c.post&&!c.unconscious);
  if(!garrison.length) return;
  const cap=keepCap(keepRoomCounts(),prof), full=garrison.length>=cap, spent=k.recruited>=k.total;
  k.fullFor=(full||spent)?(k.fullFor||0)+20:k.fullFor>=1e6?k.fullFor:0;
  if(k.opt&&k.opt.defensive) return;       // fortified: they only defend
  const t=keepBannerTarget();
  // a profile with waves (a large or huge force, Oberon) goes as soon as it knows a target and its next wave stands: as many as the pool counts for that wave,
  // at most what the barracks hold. (Before, each recruit went alone: Alpha Mistmist's keep sent seven of its eight attacks with a single hero;
  // stage 1.3, docs/level-balancing.md)
  const wave=prof.waves&&t&&garrison.length>=Math.min(cap,keepWaveSize(waveMods(state.war),(k.wavesSent||0)+1));
  if(!wave&&k.fullFor<KEEP_FULL_WAIT*prof.patience*(spent&&!full?0.5:1)) return;
  if(!t){       // nothing of the player seen yet: one scout goes out (one at a time)
    if(!state.creatures.some(c=>c.scout&&!c.unconscious&&!c.removed)){ const sc=garrison[0]; sc.post=null; sc.scout={}; logEvent('Die Gegner schicken einen Späher aus.', sc.x, sc.y); }
    return;
  }
  placeBanner('good',t.x,t.y); k.fullFor=0; k.wavesSent=(k.wavesSent||0)+1;
  garrison.forEach(c=>{ c.post=null; });
  const throne=state.grid[t.y][t.x].room==='throne';
  logEvent(throne?`Die Gegner pflanzen ihr Banner in euren Thronsaal und greifen mit ${garrison.length} Mann an!`:`Die Gegner pflanzen ihr Banner an den Rand eures Gebiets und rücken mit ${garrison.length} Mann vor!`, t.x, t.y);
}

// A fortress (places.js): reinforced walls of the good side around its rooms and the portal (the player cannot dig them; they fall to rock when he takes
// the ground behind them), its storeroom full of gold (their hoard: the player's imps take it once the floor is conquered), a lord of the castle at the portal
function keepFortify(opt){
  const g=state.grid, ours=t=>t.type==='floor'&&!t.owned&&(t.goodRoom||t.room==='portal');
  for(let y=1;y<WORLD_ROWS-1;y++) for(let x=1;x<WORLD_COLS-1;x++){ const t=g[y][x]; if(t.type!=='rock'||t.gem||t.reinforced) continue;
    if(neighbors(x,y).some(([nx,ny])=>ours(g[ny][nx]))){ t.reinforced=true; t.wallOwner='good'; t.marked=false; } }       // (side by side, as a wall is anchored: one cannot walk past a corner anyway)
  if(opt.treasury){
    const st=[]; for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.type==='floor'&&t.goodRoom==='storage') st.push(t); }
    const spots=st.length?st:(()=>{ const a=[]; for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.type==='floor'&&t.goodRoom) a.push(t); } return a.slice(0,6); })();
    spots.forEach(t=>{ t.goldPile=(t.goldPile||0)+3; t.hoard=true; });
  }
  if(opt.lord){
    const tiles=heroSpawnTiles(); if(!tiles.length) return;
    const mods=waveMods(state.war), lvl=Math.min(MAX_LEVEL,4+mods.levelBonus);
    const b=createBoss('knight',tiles[0].x,tiles[0].y,{ faction:'good', name:'Der Burgherr', level:lvl, extraHp:40, gear:heroGear('knight',lvl,true,mods.gearTier).map(i=>i.id) });
    state.creatures.push(b);
  }
}

// Oberon's reaction: every root the player cuts speeds up his recruiting and sends guards to dig toward the remaining roots
function keepOnRootCut(){
  const k=state.keep; if(!k||!k.profile.reacts) return;
  k.boost=1+0.25*(state.war.roots||0);
  const roots=[];
  state.grid.forEach((row,y)=>row.forEach((t,x)=>{ if(t.root) roots.push({ x, y }); }));
  const mods=waveMods(state.war), lvl=Math.min(MAX_LEVEL,3+mods.levelBonus), tiles=heroSpawnTiles();
  if(!tiles.length) return;
  roots.forEach((r,i)=>{
    const have=state.creatures.filter(c=>c.guardRoot&&c.guardRoot.x===r.x&&c.guardRoot.y===r.y&&!c.unconscious).length;
    if(have>=2) return;
    const h=spawnHero('elf', lvl, false, i, Object.assign({}, mods));
    if(h) h.guardRoot={ x:r.x, y:r.y };
  });
  logEvent('Oberon schickt Wächter zu den übrigen Wurzeln!', tiles[0].x, tiles[0].y);
}

// a guard digs toward its root and stays next to it; returns true while it has something to do
function keepGuardRoot(c){
  const r=c.guardRoot, rt=state.grid[r.y][r.x];
  if(!rt.root){ c.guardRoot=null; return false; }
  if(Math.abs(c.x-r.x)+Math.abs(c.y-r.y)===1){ c.state='guarding'; return true; }
  const route=digRouteToThrone(c,false,(x,y)=>Math.abs(x-r.x)+Math.abs(y-r.y)===1);
  if(!route||!route.length) return false;
  const walk=[];
  for(const st of route){ if(isWalkable(st.x,st.y)) walk.push(st); else break; }
  if(walk.length){ c.path=walk; c.state='marching'; stepAlong(c); return true; }
  c.state='digging'; interact(c, route[0].x, route[0].y);
  return true;
}

// A recruit waiting at the portal lives like the player's creatures do: it eats from the keep's stock (hatchery), rests in the dormitory
// and trains in the arena. Waiting makes heroes stronger but costs food; when the stock runs dry they march out hungry.
const KEEP_UPKEEP=0.004, KEEP_TRAIN_XP=0.05, KEEP_STARVE_TICKS=150;
function keepGarrison(c){
  const k=state.keep;
  if(Math.abs(c.x-c.post.x)+Math.abs(c.y-c.post.y)>1){
    const res=bfsFind(c.x,c.y,(x,y)=>x===c.post.x&&y===c.post.y);
    if(res&&res.path.length){ c.path=res.path; c.state='marching'; stepAlong(c); return true; }
  }
  c.state='guarding';
  if(!k) return true;
  const r=k.rooms||{};
  if(k.food>0){ k.food=Math.max(0,k.food-KEEP_UPKEEP); c.hungry=0; }
  else {
    c.hungry=(c.hungry||0)+1; c.state='hungry';
    if(c.hungry>KEEP_STARVE_TICKS&&!(state.banners&&state.banners.good)){ c.hungry=0; k.fullFor=1e6; logEvent('Der Hunger treibt die Gegner zum Angriff!', c.x, c.y); }       // hunger drives the whole garrison out under the banner (keepDirector), not one by one
  }
  if(r.dormitory && c.hp<c.maxHp) c.hp=Math.min(c.maxHp,c.hp+0.04*Math.min(3,r.dormitory/3));
  if(r.arena && k.food>0 && (c.level||1)<MAX_LEVEL){
    c.state='training';
    c.xp=(c.xp||0)+KEEP_TRAIN_XP*Math.min(3,r.arena/3);
    if(c.xp>=xpForLevel((c.level||1)+1)){ c.level=(c.level||1)+1; c.maxHp=statMaxHp(c); c.hp=c.maxHp; }
  }
  return true;
}

function tickKeep(){
  const k=state.keep; if(!k) return;
  const prof=k.profile, rooms=keepRoomCounts();
  k.rooms=rooms;
  // economy: a trickle plus the farms; the keep is only as strong as what is still standing
  k.food=Math.min(KEEP_FOOD_CAP, k.food+(0.004+0.012*(rooms.hatchery||0))*prof.speed*k.boost);
  if(k.builder){
    const workers=keepWorkers();
    if(workers.length<prof.workers){ k.workerTimer=(k.workerTimer===undefined?60:k.workerTimer)-1; if(k.workerTimer<=0){ keepSpawnWorker(); k.workerTimer=Math.round(240/prof.speed); } }
    if(!k.job && workers.length){ k.buildTimer--; if(k.buildTimer<=0){ keepPlanRoom(); k.buildTimer=Math.round(KEEP_BUILD_BASE/(prof.speed*(1+0.1*k.roomsBuilt))); } }
  }
  if(k.recruited<k.total){
    k.timer--;
    if(k.timer<=0){
      if(k.food>=1 && (k.gold||0)>=KEEP_RECRUIT_GOLD && keepRecruit()){ k.food-=1; k.gold-=KEEP_RECRUIT_GOLD; k.timer=Math.round(KEEP_RECRUIT_BASE/(prof.speed*k.boost)); }
      else k.timer=15;
    }
  }
  if(state.tickCount%20===0) keepDirector();
}

// what the player may learn about the enemy (hint line and defeat explanation)
function keepSummaryParts(){
  const k=state.keep; if(!k) return [];
  const r=keepRoomCounts();
  const names=KEEP_ROOM_NAMES;
  const parts=Object.keys(r).map(t=>`${names[t]||t} ${r[t]}`);
  const wk=keepWorkers().length, food=Math.floor(k.food);
  return [`${k.recruited}/${k.total} Rekruten`].concat(wk?[`Handwerker ${wk}`]:[],[`Nahrung ${food}`],[`Gold ${gd(k.gold||0)}`],parts);
}
const keepSummary=()=>keepSummaryParts().join(' · ');
// a noble house (places.js, placeholder): a champion of the good side at the portal (a champion: his bounty is the noble's gold)
function keepNoble(){
  const tiles=heroSpawnTiles(); if(!tiles.length) return;
  const mods=waveMods(state.war), lvl=Math.min(MAX_LEVEL,3+mods.levelBonus), t=tiles[tiles.length-1];
  const h=createHero('knight',t.x,t.y); h.level=lvl; h.maxHp=statMaxHp(h)+20; h.hp=h.maxHp; h.inventory=heroGear('knight',lvl,true,mods.gearTier);
  h.name='Der Adlige'; h.champion=true; h.post={ x:t.x, y:t.y };
  state.creatures.push(h);
}
