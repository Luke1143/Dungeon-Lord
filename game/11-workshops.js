// Dungeon Lord, the level game: the workshops: smelter, arena room, forge, library, hatchery and their jobs.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Schmelze =====
// The room gets fixed work places: bloomery, bellows, anvil and a bench to wait on.
// Everything has its place in the room: the ore lies in the furnace, the bloom on the anvil.
// Shelves only come at tier 3: one per station for each kind of equipment
function forgeShelfSpots(room){
  if(roomTier(room)!==3) return [];
  
  const stations=forgeStations(room);
  const taken=new Set();
  stations.forEach(st=>{
    taken.add(st.fire.x+','+st.fire.y);
    st.bricks.forEach(b=> taken.add(b.x+','+b.y));
    taken.add(st.front.x+','+st.front.y);
  });
  const free=room.tiles.filter(t=> !taken.has(t.x+','+t.y));
  const spots=[];
  const types=['weapon','armor','shield'];
  stations.forEach((st,si)=>{
    types.forEach((type,ti)=>{
      const idx=si*3+ti;
      if(idx<free.length) spots.push({ x:free[idx].x, y:free[idx].y, type, station:si });
    });
  });
  return spots;
}

// What would this creature use itself? Exactly that is what it makes.
function preferredItemFor(c, type){
  const prefs=GEAR_PREFS[c.kind]||{};
  const families = type==='weapon' ? WEAPON_FAMILIES : type==='shield' ? SHIELD_FAMILIES : ARMOR_FAMILIES;
  const allowedCats=WEAPON_AFFINITY[c.kind]||[];
  let best=null, bestScore=-1;
  Object.entries(families).forEach(([id,fam])=>{
    if(type==='weapon' && !allowedCats.includes(fam.cat)) return;
    const tags=(fam.tags||[]).concat(WEIGHT_TAGS[fam.weight]||[]).concat(type==='weapon'?[fam.cat]:['guard']);
    const score=tags.reduce((s,t)=> s+(prefs[t]||0), 0);
    if(score>bestScore){ bestScore=score; best=id; }
  });
  if(!best || bestScore<=0) return null;
  // Die Gueteklasse haengt an der Erfahrung des Handwerkers
  const lvl=c.level||1;
  const tier = lvl>=TELEPORT_LEVEL ? 'fine' : lvl>=HASTE_LEVEL ? 'plain' : 'crude';
  return best+'_'+tier;
}

// Counts what the forge has: lying on the floor plus on the shelves
function forgeStock(room, type){
  const inRoom=new Set(room.tiles.map(t=>t.x+','+t.y));
  let n=(state.looseItems||[]).filter(it=>{
    if(it.kind!=='equipment' || !inRoom.has(it.x+','+it.y)) return false;
    const d=itemDef(it.itemId);
    return d && d.type===type;
  }).length;
  const f=getForge(room);
  Object.values(f.shelves||{}).forEach(list=>{
    (list||[]).forEach(inst=>{ const d=instDef(inst); if(d && d.type===type) n++; });
  });
  return n;
}

// Fehlt etwas? Dann gibt es Arbeit.
function forgeNeeds(room, worker){
  const f=getForge(room);
  const tier=roomTier(room);
  const types=['weapon','armor','shield'];
  for(const type of types){
    // At tier 1 there is no control: it simply produces
    const limit = tier===1 ? (type==='weapon'?1:0) : (f.limits[type]||0);
    if(limit<=0) continue;
    if(forgeStock(room,type)>=limit) continue;
    if(worker && !preferredItemFor(worker,type)) continue; // kann diese Art nicht herstellen
    return type;
  }
  return null;
}

function findForgeWork(c){
  if((state.iron||0)<FORGE_IRON_COST) return null;
  for(const room of activeForges()){
    const need=forgeNeeds(room, c);
    if(!need) continue;
    const stations=forgeStations(room);
    const f=getForge(room);
    for(let i=0;i<stations.length;i++){
      if((f.workers||[]).filter(w=>w.station===i).length>=STATION_CAPACITY) continue;
      const st=stations[i];
      const res=bfsFind(c.x, c.y, (x,y)=> x===st.front.x && y===st.front.y);
      if(res) return { room, key:forgeKey(room), station:i, type:need, path:res.path };
    }
  }
  return null;
}

function leaveForge(c){
  if(!c.forgeKey) return;
  const f=state.forges[c.forgeKey];
  if(f) f.workers=(f.workers||[]).filter(w=> w.id!==c.id);
  c.forgeKey=null; c.forgeStation=null; c.forgeType=null; c.forgeProgress=0;
}

// Puts a finished piece down: preferably on the fitting shelf, else on the floor
function storeForgedItem(room, inst, atX, atY){
  const f=getForge(room);
  const d=instDef(inst);
  const spots=forgeShelfSpots(room).filter(s=> s.type===d.type);
  for(const s of spots){
    const key=s.x+','+s.y;
    f.shelves[key]=f.shelves[key]||[];
    if(f.shelves[key].length<SHELF_CAPACITY){
      f.shelves[key].push(inst);
      return {x:s.x, y:s.y, shelved:true};
    }
  }
  state.looseItems.push(looseOf(inst, atX, atY));
  return {x:atX, y:atY, shelved:false};
}

function tickForgeWork(c){
  if(c.state==='goingToForge'){
    stepAlong(c);
    if(!c.path.length) c.state='forgeWork';
    return true;
  }
  if(c.state!=='forgeWork') return false;

  const room=activeForges().find(r=> forgeKey(r)===c.forgeKey);
  if(!room){ leaveForge(c); c.state='wandering'; return true; }
  if((state.iron||0)<FORGE_IRON_COST){ leaveForge(c); c.state='wandering'; return true; }
  if(forgeStock(room, c.forgeType) >= (roomTier(room)===1 ? 1 : (getForge(room).limits[c.forgeType]||0))){
    leaveForge(c); c.state='wandering'; return true;
  }

  if(!swing(c,'forge')) return true;
  { const stn=forgeStations(room)[c.forgeStation]; if(stn) emitFx('sparks', c.x+(stn.fire.x-c.x)*0.45, c.y+(stn.fire.y-c.y)*0.45, { wait:strikeDelay(c) }); }
  c.forgeProgress=(c.forgeProgress||0)+1;
  if(c.forgeProgress>=FORGE_SWINGS_PER_ITEM){
    const itemId=preferredItemFor(c, c.forgeType);
    if(itemId && (state.iron||0)>=FORGE_IRON_COST){
      state.iron-=FORGE_IRON_COST;
      const inst=forgeItem(itemId, c);   // Guete haengt an Geschick, Glueck und Stufe
      const where=storeForgedItem(room, inst, c.x, c.y);
      logWork(c, 'Ausrüstung geschmiedet');
      const pd=instParts(inst);
      logEvent(`${actorLabel(c)} hat ${instLabel(inst)}${pd?' ('+pd+')':''} geschmiedet${inst.pp?' — Teile nach Maß gewählt':''}.`, where.x, where.y);
    }
    c.forgeProgress=0;
    leaveForge(c); c.state='wandering';
  }
  return true;
}

// ===== Arena =====
// Edge tiles are seats, the inside is the pit.
// Two pedestals lie at the top and bottom in the middle of the pit.
function arenaLayout(room){
  const xs=room.tiles.map(t=>t.x), ys=room.tiles.map(t=>t.y);
  const minX=Math.min(...xs), maxX=Math.max(...xs);
  const minY=Math.min(...ys), maxY=Math.max(...ys);
  const w=maxX-minX+1, h=maxY-minY+1;
  const edge=Math.min(w,h);
  if(edge<ARENA_MIN_EDGE) return null;

  
  const pit=[], seats=[];
  room.tiles.forEach(t=>{
    const onRim = t.x===minX || t.x===maxX || t.y===minY || t.y===maxY;
    (onRim ? seats : pit).push(t);
  });
  if(!pit.length) return null;

  const cx=Math.round((minX+maxX)/2);
  const pitMinY=Math.min(...pit.map(t=>t.y)), pitMaxY=Math.max(...pit.map(t=>t.y));
  const pick=(tx,ty)=> pit.find(t=>t.x===tx && t.y===ty) || pit[0];
  const podiums=[ pick(cx, pitMinY), pick(cx, pitMaxY) ];

  const tier = edge>=ARENA_TIER3_EDGE ? 3 : edge>=ARENA_TIER2_EDGE ? 2 : 1;
  const teamSize = tier===3 ? 3 : tier===2 ? 1 : 1;
  return { pit, seats, podiums, tier, teamSize, edge,
           label: tier===3?'Kolosseum':tier===2?'Arena':'Kampfgrube' };
}

function arenaKey(room){ const a=roomAnchor(room); return a.x+','+a.y; }

function getArena(room){
  const key=arenaKey(room);
  if(!state.arenas[key]) state.arenas[key]={ fighters:[null,null], waitTimer:0, cheer:0 };
  return state.arenas[key];
}
// what the drawing and a question read (peekArena, peekForge, peekSmelter): the room's record if it has one, else an empty one that is not kept.
// Only what plays may make the record: the picture made it, so a save differed by whether a frame had been drawn (found when the game first ran
// without a browser, December 2026)
function peekArena(room){ return state.arenas[arenaKey(room)]||{ fighters:[null,null], waitTimer:0, cheer:0 }; }

function activeArenas(){
  return computeRooms().filter(r=> r.type==='arena' && arenaLayout(r));
}

// is a fight going on in this arena?
function arenaFightRunning(room){
  const a=peekArena(room);
  const both=a.fighters.filter(Boolean);
  if(both.length<2) return false;
  return both.every(f=> !f.unconscious && state.creatures.includes(f));
}

function creatureLovesCombat(c){
  const prefs=JOB_PREFS[c.kind];
  return !!(prefs && prefs.kampf==='liebt');
}

// Puts a creature on a free pedestal
function enterArena(c, room, slot){
  const a=getArena(room);
  const lay=arenaLayout(room);
  if(!lay) return false;
  if(slot===undefined) slot = a.fighters[0] ? 1 : 0;
  if(a.fighters[slot]) return false;
  a.fighters[slot]=c;
  c.arenaKey=arenaKey(room);
  c.arenaSlot=slot;
  c.x=lay.podiums[slot].x; c.y=lay.podiums[slot].y;
  c.path=[];
  a.waitTimer=ARENA_WAIT_TICKS;
  return true;
}

function leaveArena(c){
  if(!c.arenaKey) return;
  const a=state.arenas[c.arenaKey];
  if(a) a.fighters=a.fighters.map(f=> f===c ? null : f);
  c.arenaKey=null; c.arenaSlot=null; c.fightTarget=null; c.combatContext=null;
}

// Haelt Kaempfe am Laufen, meldet Beginn und Ende
function tickArenas(){
  activeArenas().forEach(room=>{
    const a=getArena(room);
    const lay=arenaLayout(room);
    // Verschwundene Kaempfer austragen
    a.fighters=a.fighters.map(f=> (f && state.creatures.includes(f)) ? f : null);

    const both=a.fighters.filter(Boolean);
    if(both.length===2){
      if(!a.announced){
        a.announced=true;
        logEvent(`${lay.label}: ${actorLabel(both[0])} tritt gegen ${actorLabel(both[1])} an!`, both[0].x, both[0].y);
      }
      // A task instead of hatred: the arena assigns the opponents
      both[0].fightTarget=both[1]; both[1].fightTarget=both[0];
      both[0].combatContext='arena'; both[1].combatContext='arena';

      // Aufgeben: wer fliehen will, gibt auf
      both.forEach(f=>{
        if(f.unconscious || !shouldFlee(f)) return;
        const winner=both.find(o=>o!==f);
        logEvent(`${actorLabel(f)} gibt auf — ${actorLabel(winner)} gewinnt den Kampf.`, f.x, f.y);
        finishArena(room, winner, f);
      });
      // Sieg durch Bewusstlosigkeit
      const down=both.find(f=>f.unconscious);
      if(down) finishArena(room, both.find(o=>o!==down), down);
    } else if(both.length===1){
      a.waitTimer--;
      if(a.waitTimer<=0){
        logEvent(`${actorLabel(both[0])} wartet vergeblich auf einen Gegner.`, both[0].x, both[0].y);
        leaveArena(both[0]);
        a.announced=false;
      }
    } else {
      a.announced=false;
    }
    if(a.cheer>0) a.cheer--;
  });
}

function finishArena(room, winner, loser){
  const a=getArena(room);
  
  a.cheer=ARENA_CHEER_TICKS;
  a.announced=false;
  if(winner){
    if(winner.happiness!==undefined) winner.happiness=Math.min(100, winner.happiness+12);
    grantXp(winner, 5);
    leaveArena(winner);
  }
  if(loser){
    // Own creatures are spared, foes do not get out
    if(factionOf(loser)==='evil'){
      if(loser.happiness!==undefined) loser.happiness=Math.max(0, loser.happiness-6);
      leaveArena(loser);
    } else {
      loser.arenaHeld=true;   // bleibt liegen, bis ein Imp sie fortschafft
      leaveArena(loser);
    }
  }
}

function smelterStations(room){
  const tiles=room.tiles.slice().sort((a,b)=> a.y-b.y || a.x-b.x);
  if(tiles.length<3) return null;
  const inRoom=new Set(room.tiles.map(t=>t.x+','+t.y));
  const dist=(a,b)=> Math.abs(a.x-b.x)+Math.abs(a.y-b.y);

  const kiln=roomAnchor(room);
  const rest=tiles.filter(t=> !(t.x===kiln.x && t.y===kiln.y));
  if(!rest.length) return null;

  // Bellows right next to the furnace, if possible not in front of a doorway
  const doors=doorwayTiles(room);
  const adjacent=rest.filter(t=> dist(t,kiln)===1);
  const adjFree=adjacent.filter(t=> !doors.has(t.x+','+t.y));
  const bellows=adjFree[0] || adjacent[0] || rest[0];

  // Anvil at least 2 tiles away, so that nobody treads on anyone's feet
  let anvilCandidates=rest.filter(t=> t!==bellows && dist(t,kiln)>=2 && dist(t,bellows)>=2 && !doors.has(t.x+','+t.y));
  if(!anvilCandidates.length) anvilCandidates=rest.filter(t=> t!==bellows && dist(t,kiln)>=2 && dist(t,bellows)>=2);
  const anvil = anvilCandidates.length
    ? anvilCandidates.reduce((best,t)=> dist(t,kiln)>dist(best,kiln) ? t : best)
    : rest.filter(t=>t!==bellows).reduce((best,t)=> dist(t,kiln)>dist(best,kiln) ? t : best, rest.find(t=>t!==bellows)||bellows);

  // Baenke an den Rand - aber nicht vor einen Durchgang
  const benchCount = roomWallReinforcement(room)>=0.9 ? Math.floor(room.tiles.length/9) : 0;
  const isEdge=(t)=> neighbors(t.x,t.y).some(([nx,ny])=> !inRoom.has(nx+','+ny));
  const blocksDoorway=(t)=> neighbors(t.x,t.y).some(([nx,ny])=>{
    if(inRoom.has(nx+','+ny)) return false;
    const nt=state.grid[ny][nx];
    return nt && nt.type==='floor'; // it goes on behind: that is a doorway
  });
  const benchPool=rest.filter(t=> t!==bellows && t!==anvil && isEdge(t) && !blocksDoorway(t));
  const fallback=rest.filter(t=> t!==bellows && t!==anvil && isEdge(t));
  const bench=(benchPool.length ? benchPool : fallback).slice(0, benchCount);

  return { kiln, bellows, anvil, bench };
}

// ===== Schmiede =====
// Eine Schmiedestation steht immer an einer Wand: 🧱🔥🧱, davor der Arbeitsplatz.
function forgeStations(room){
  const inRoom=new Set(room.tiles.map(t=>t.x+','+t.y));
  const isWall=(x,y)=>{
    if(x<0||x>=WORLD_COLS||y<0||y>=WORLD_ROWS) return true;
    const t=state.grid[y][x];
    return t.type!=='floor';
  };
  const count=Math.max(1, Math.floor(room.tiles.length/FORGE_TILES_PER_STATION));
  const dirs=[[0,-1],[0,1],[-1,0],[1,0]]; // Richtung zur Wand
  const used=new Set();
  const stations=[];

  const sorted=room.tiles.slice().sort((a,b)=> a.y-b.y || a.x-b.x);
  for(const t of sorted){
    if(stations.length>=count) break;
    if(used.has(t.x+','+t.y)) continue;
    for(const [dx,dy] of dirs){
      if(!isWall(t.x+dx, t.y+dy)) continue;              // muss an einer Wand liegen
      const front={x:t.x-dx, y:t.y-dy};                   // Arbeitsplatz davor
      if(!inRoom.has(front.x+','+front.y)) continue;
      if(used.has(front.x+','+front.y)) continue;
      // The two bricks flank the fire along the wall
      const px=dy!==0?1:0, py=dx!==0?1:0;
      const bricks=[{x:t.x-px,y:t.y-py},{x:t.x+px,y:t.y+py}].filter(b=> inRoom.has(b.x+','+b.y));
      stations.push({ fire:{x:t.x,y:t.y}, front, bricks });   // front: where the smith stands
      used.add(t.x+','+t.y); used.add(front.x+','+front.y);
      bricks.forEach(b=> used.add(b.x+','+b.y));
      break;
    }
  }

  // Stufe 3: je Station drei Regale (Waffen, Ruestung, Schilde)
  if(roomTier(room)===3){
    const free=sorted.filter(t=> !used.has(t.x+','+t.y));
    stations.forEach(st=>{
      st.shelves={};
      ['weapon','armor','shield'].forEach(type=>{
        const spot=free.shift();
        if(spot){ st.shelves[type]=spot; used.add(spot.x+','+spot.y); }
      });
    });
  }
  return stations;
}

function forgeKey(room){ const a=roomAnchor(room); return 'f'+a.x+','+a.y; }

function getForge(room){
  const key=forgeKey(room);
  if(!state.forges[key]){
    state.forges[key]={ limits:{weapon:1, armor:1, shield:1}, shelves:{weapon:[], armor:[], shield:[]}, workers:[], progress:0 };
  }
  const f=state.forges[key];
  f.shelves=f.shelves||{weapon:[], armor:[], shield:[]};
  return f;
}
function peekForge(room){ return state.forges[forgeKey(room)]||{ limits:{weapon:1, armor:1, shield:1}, shelves:{weapon:[], armor:[], shield:[]}, workers:[], progress:0 }; }

function activeForges(){
  return computeRooms().filter(r=> r.type==='forge' && forgeStations(r).length>0);
}

function smelterKey(room){ const a=roomAnchor(room); return a.x+','+a.y; }

function getSmelter(room){
  const key=smelterKey(room);
  if(!state.smelters[key]){
    state.smelters[key]={ ore:0, heatProgress:0, heatWindow:0, bloom:null, ironReady:0, batchSize:1, workers:{bellows:[], anvil:[], bench:[]} };
  }
  return state.smelters[key];
}
function peekSmelter(room){ return state.smelters[smelterKey(room)]||{ ore:0, heatProgress:0, heatWindow:0, bloom:null, ironReady:0, batchSize:1, workers:{bellows:[], anvil:[], bench:[]} }; }

// how many pieces this smelter may work at once: its tier is the limit
function smelterMaxBatch(room){ return roomTier(room); }
function smelterBatch(room){
  const s=getSmelter(room);
  const max=smelterMaxBatch(room);
  if(!s.batchSize || s.batchSize>max) s.batchSize=Math.min(s.batchSize||1, max);
  return Math.max(1, Math.min(s.batchSize, max));
}

function activeSmelters(){
  return computeRooms().filter(r=> r.type==='smelter' && r.tiles.length>=SMELTER_MIN_SIZE);
}

// Findet eine Schmelze mit freiem Platz an einer Station, die gerade Arbeit braucht
// Sucht am Boden liegende Ausruestung, die dieser Kreatur zusagt
function findGearPickup(c){
  if(!usesEquipment(c)) return null;
  const candidates=(state.looseItems||[]).filter(it=>{
    if(it.kind!=='equipment' || it.reservedBy) return false;
    const inst=looseInst(it);
    const appeal=gearAppeal(c, inst);
    if(appeal<=0) return false;
    if(hasFreeSlot(c, inst)) return true;
    // No room? Only fetch it if it is better than the weakest piece of its kind
    const idx=worstCarried(c, inst);
    if(idx<0) return false;
    return gearAppeal(c, c.inventory[idx]) < appeal;
  });
  const seen=candidates.filter(it=> !((c.missed||{})['G'+it.x+','+it.y]>state.tickCount));
  if(!seen.length) return null;
  // Immer das beste erreichbare Stueck zuerst
  seen.sort((a,b)=> gearAppeal(c,looseInst(b)) - gearAppeal(c,looseInst(a)));
  const spots=new Set(seen.map(it=> it.x+','+it.y));
  const res=bfsFind(c.x, c.y, (x,y)=> spots.has(x+','+y));
  if(!res) return null;
  if(overlooks(c,'G'+res.target.x+','+res.target.y)) return null;        // it lay there and the creature had other things on its mind
  return { path:res.path, target:res.target };
}

function findSmelterWork(c){
  for(const room of activeSmelters()){
    const s=getSmelter(room);
    const st=smelterStations(room);
    if(!st) continue;
    // Amboss hat Vorrang: eine erkaltende Luppe waere sonst verloren
    if(s.bloom && s.workers.anvil.length<STATION_CAPACITY){
      const res=bfsFind(c.x, c.y, (x,y)=> x===st.anvil.x && y===st.anvil.y);
      if(res) return { room, station:'anvil', path:res.path, key:smelterKey(room) };
    }
    if(s.ore>0 && !s.bloom && s.workers.bellows.length<STATION_CAPACITY){
      const res=bfsFind(c.x, c.y, (x,y)=> x===st.bellows.x && y===st.bellows.y);
      if(res) return { room, station:'bellows', path:res.path, key:smelterKey(room) };
    }
  }
  // Nichts zu tun, aber eine Bank frei? Dann in Bereitschaft setzen (niedrigste Prioritaet).
  for(const room of activeSmelters()){
    const st=smelterStations(room);
    if(!st || !st.bench.length) continue;
    const s=getSmelter(room);
    if(s.workers.bench.length>=st.bench.length) continue;
    const spot=st.bench[s.workers.bench.length];
    const res=bfsFind(c.x, c.y, (x,y)=> x===spot.x && y===spot.y);
    if(res) return { room, station:'bench', path:res.path, key:smelterKey(room) };
  }
  return null;
}

// Is someone sitting on the bench who is needed right now? Then step in at once.
function benchTakeover(c, s, room){
  const st=smelterStations(room);
  if(!st) return false;
  if(s.bloom && s.workers.anvil.length<STATION_CAPACITY){
    s.workers.bench=s.workers.bench.filter(id=>id!==c.id);
    s.workers.anvil.push(c.id);
    c.smelterStation='anvil';
    c.x=st.anvil.x; c.y=st.anvil.y; // von der Bank direkt an den Amboss
    return true;
  }
  if(s.ore>0 && !s.bloom && s.workers.bellows.length<STATION_CAPACITY){
    s.workers.bench=s.workers.bench.filter(id=>id!==c.id);
    s.workers.bellows.push(c.id);
    c.smelterStation='bellows';
    c.x=st.bellows.x; c.y=st.bellows.y;
    return true;
  }
  return false;
}

function leaveSmelter(c){
  if(!c.smelterKey) return;
  const s=state.smelters[c.smelterKey];
  if(s){
    ['bellows','anvil','bench'].forEach(st=>{
      s.workers[st]=s.workers[st].filter(id=> id!==c.id);
    });
  }
  c.smelterKey=null; c.smelterStation=null;
}

// Laeuft jeden Tick: Hitze verfaellt, Luppen kuehlen aus
function tickSmelters(){
  Object.values(state.smelters||{}).forEach(s=>{
    if(s.heatWindow>0){
      s.heatWindow--;
      if(s.heatWindow<=0){
        // Time is up: the ore has gone cold again
        s.heatProgress=0;
      }
    }
    if(s.bloom){
      s.bloom.heat--;
      if(s.bloom.heat<=0){
        // Luppe(n) erkaltet - die ganze Charge faellt zu Roherz zurueck
        s.ore+=(s.bloom.count||1);
        s.bloom=null;
      }
    }
  });
}

// Shelves in rows, always a free walkway between them. Both directions are
// tried and the one with more shelves is taken: so the room is used best.
function libraryShelfSpots(room){
  const tier=roomTier(room);
  const minX=Math.min(...room.tiles.map(t=>t.x));
  const minY=Math.min(...room.tiles.map(t=>t.y));

  // Stufe 1: Privatstudierzimmer - genau ein Regal
  if(tier===1) return [roomAnchor(room)];

  const rows=room.tiles.filter(t=> (t.y-minY)%2===0);
  const cols=room.tiles.filter(t=> (t.x-minX)%2===0);
  const best = rows.length>=cols.length ? rows : cols;
  const horizontal = rows.length>=cols.length;

  // Stufe 2: zusaetzlich Luecken innerhalb der Reihe
  if(tier===2){
    return avoidDoorways(room, best.filter(t=> (horizontal ? (t.x-minX) : (t.y-minY))%2===0));
  }
  // Stufe 3: dicht gepackte Reihen
  return avoidDoorways(room, best);
}

// Wie viele Gelehrte darf die Bibliothek beherbergen?
function libraryCapacity(room){
  return roomTier(room)===1 ? 1 : libraryShelfSpots(room).length+1;
}

function hatcheryKey(x,y){ return x+','+y; }

function feedHatcheryAt(key, boosted){
  const h=state.hatcheries[key];
  if(!h) return;
  h.feedTimer=HATCHERY_FEED_INTERVAL;
  h.reservedBy=null;

  // The imp scatters until almost the whole pen is covered
  const [ax,ay]=key.split(',').map(Number);
  const feedRoom=roomAt(ax,ay,'hatchery');
  if(feedRoom){
    h.feed=h.feed||[];
    const target=Math.max(1, Math.floor(feedRoom.tiles.length*(boosted?1.0:0.85)));
    const shuffled=shuffle(feedRoom.tiles.slice());
    for(const t of shuffled){
      if(h.feed.length>=target) break;
      if(!h.feed.some(f=>f.x===t.x && f.y===t.y)) h.feed.push({x:t.x, y:t.y});
    }
  }
  if(boosted){
    // A corpse is a feast: all chicks grow up at once
    h.chickens.forEach(c=>{ if(c.stage==='chick'){ c.meals=CHICK_MEALS_NEEDED; c.stage='adult'; } });
  }
  const room=feedRoom;
  if(room){
    const tier=roomTier(room);
    // Stufe 3 haelt deutlich mehr Tiere je Kachel
    const perTiles = tier===3 ? 2 : 3;
    const capacity=Math.max(1, Math.floor(room.tiles.length/perTiles));
    // Eine Leiche bringt gleich drei neue Kueken hervor, normale Fuetterung eines
    const newChicks = boosted ? 3 : 1;
    for(let i=0;i<newChicks && h.chickens.length<capacity;i++){
      h.chickens.push({ id: chickenIdCounter++, stage:'chick', meals:0, mealCooldown:0 });
    }
  }
}

function tickHatcheries(){
  const rooms=computeRooms().filter(r=>r.type==='hatchery' && r.tiles.length>=HATCHERY_MIN_SIZE);
  rooms.forEach(room=>{
    const anchor=roomAnchor(room);
    const key=hatcheryKey(anchor.x, anchor.y);
    if(!state.hatcheries[key]) state.hatcheries[key]={ feedTimer:HATCHERY_FEED_INTERVAL, chickens:[], feed:[] };
    const h=state.hatcheries[key];
    const tier=roomTier(room);
    if(h.feedTimer>0) h.feedTimer--;
    h.feed=h.feed||[];
    h.chickens.forEach(ch=>{
      // Every chicken has a place of its own and trots through the pen
      if(ch.x===undefined){
        const t=room.tiles[Math.floor(rand()*room.tiles.length)];
        ch.x=t.x; ch.y=t.y;
      }
      if(rand()<0.35){
        let target=null;
        if(ch.stage==='chick' && h.feed.length){
          // Kueken steuern das naechste Futter an
          target=h.feed.reduce((best,f)=>
            (Math.abs(f.x-ch.x)+Math.abs(f.y-ch.y)) < (Math.abs(best.x-ch.x)+Math.abs(best.y-ch.y)) ? f : best);
        }
        const step=(from,to)=> to>from ? 1 : to<from ? -1 : 0;
        let nx=ch.x, ny=ch.y;
        if(target){
          if(target.x!==ch.x) nx=ch.x+step(ch.x,target.x);
          else if(target.y!==ch.y) ny=ch.y+step(ch.y,target.y);
        } else {
          const d=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(rand()*4)];
          nx=ch.x+d[0]; ny=ch.y+d[1];
        }
        if(room.tiles.some(t=>t.x===nx && t.y===ny)){ ch.x=nx; ch.y=ny; }
      }
      // Futter aufpicken: jedes Kueken braucht mehrere Mahlzeiten mit Pause dazwischen
      if(ch.mealCooldown>0) ch.mealCooldown--;
      const fi=h.feed.findIndex(f=>f.x===ch.x && f.y===ch.y);
      if(fi>=0 && ch.stage==='chick' && !ch.mealCooldown){
        h.feed.splice(fi,1);
        ch.meals=(ch.meals||0)+1;
        ch.mealCooldown = tier===3 ? CHICK_MEAL_COOLDOWN_T3 : CHICK_MEAL_COOLDOWN;
        if(ch.meals>=CHICK_MEALS_NEEDED) ch.stage='adult';
      }
    });
  });
}

// Fed again only when hardly any grain is left, not on a steady beat
function hatcheryNeedsFeeding(x,y){
  const h=state.hatcheries[hatcheryKey(x,y)];
  if(!h || h.reservedBy) return false;
  const room=roomAt(x,y,'hatchery');
  if(!room) return false;
  const lowFeed=(h.feed||[]).length <= Math.max(1, Math.floor(room.tiles.length*0.15));
  return h.feedTimer<=0 && (lowFeed || !h.chickens.length);       // (no chickens: nobody eats the grains, and chicks only come with feeding; playtest run 6 waited forever)
}

function findFeedHatcheryJob(imp){
  const test=(x,y)=>{
    const t=state.grid[y][x];
    if(t.room!=='hatchery') return false;
    return hatcheryNeedsFeeding(x,y);
  };
  const res=bfsFindBeside(imp, test);
  if(!res) return null;
  // The target is the trough itself, the imp stands in front of it
  const trough=neighbors(res.target.x,res.target.y).find(([nx,ny])=> test(nx,ny)) || [res.target.x,res.target.y];
  return { path:res.path, feedTile:{x:trough[0], y:trough[1]} };
}

// a corpse for a hatchery or a grave (CARGO.corpse): only when there is one to take it to (else the imp picked it up, found nowhere to go and put it
// down, again and again), and on seen ground that is not the enemy's
function findCorpseHaulJob(imp){
  if(!state.corpses.some(c=>!c.reservedBy)) return null;
  if(!Object.values(state.hatcheries||{}).some(takesCorpses) && !graveSpots().some(s=>!(state.graves||{})[s.x+','+s.y])) return null;       // nowhere to take it
  const test=(x,y)=> !enemyGround(state.grid[y][x]) && fogSeen(state.grid[y][x]) && state.corpses.some(c=>c.x===x && c.y===y && !c.reservedBy);
  const res=bfsFind(imp.x,imp.y,test);
  if(!res) return null;
  return { path:res.path, target:res.target };
}

function findLooseItemJob(imp){
  const canCarry=(it)=> it.kind!=='equipment' || (hasFreeSlot(imp, looseInst(it)) && (it.itemId!=='seal_stasis' || !!findSealSpot(imp)));
  const stored=(it)=> it.kind==='equipment' && (onArmoryTile(it.x,it.y) || state.grid[it.y][it.x].room==='storage' || (it.itemId==='seal_stasis' && state.grid[it.y][it.x].room==='library'));   // already put away
  // only what can be put somewhere (playtests: imps picked a sword up, found no store, dropped it and began again, for ever), on seen ground that is not the enemy's
  const hasStore=tilesOfRoom('storage').length>0||tilesOfRoom('armory').length>0, hasLib=tilesOfRoom('library').length>0;
  const placeable=it=> (it.kind==='equipment'&&(hasStore||it.itemId==='seal_stasis')) || (it.kind==='book'&&hasLib);
  if(!state.looseItems.some(it=>!it.reservedBy && !stored(it) && canCarry(it) && placeable(it))) return null;
  const test=(x,y)=> !enemyGround(state.grid[y][x]) && fogSeen(state.grid[y][x]) && nearHome(x,y) && state.looseItems.some(it=>it.x===x && it.y===y && !it.reservedBy && !stored(it) && canCarry(it) && placeable(it));
  const res=bfsFind(imp.x,imp.y,test);
  if(!res) return null;
  return { path:res.path, target:res.target };
}

function findFreeShelfTile(imp){
  const rooms=computeRooms().filter(r=>r.type==='library' && r.tiles.length>=LIBRARY_MIN_SIZE);
  const freeSpots=new Set();
  rooms.forEach(room=>{
    libraryShelfSpots(room).forEach(s=>{ if(!state.libraryBooks[s.x+','+s.y]) freeSpots.add(s.x+','+s.y); });
  });
  if(!freeSpots.size) return null;
  return bfsFind(imp.x, imp.y, (x,y)=> freeSpots.has(x+','+y));
}

// A hatchery takes corpses as feed unless the player switched it off in its panel (h.noCorpses; user, December 2026: the switch was one box
// for the whole dungeon under the map, it belongs to the room). Without one that takes them the imps carry corpses only to a graveyard.
const takesCorpses=h=>!!h && !h.noCorpses;
function findCorpseHatcheryTile(imp){
  return bfsFind(imp.x, imp.y, (x,y)=> takesCorpses(state.hatcheries[hatcheryKey(x,y)]));
}
function renderHatcheryPanel(room){
  const el=document.getElementById('storagePanel'); if(!el) return;
  const a=roomAnchor(room), h=state.hatcheries[hatcheryKey(a.x,a.y)];
  if(!h){ renderStoragePanel(null); return; }       // (too small to breed yet: nothing to set)
  el.hidden=false; el.innerHTML='';
  const title=document.createElement('div'); title.className='section-title'; title.textContent='Hühnerfarm'; el.appendChild(title);
  const row=document.createElement('label'); row.className='goodRow';
  const cb=document.createElement('input'); cb.type='checkbox'; cb.checked=takesCorpses(h);
  cb.addEventListener('change', ()=>{ if(cb.checked) delete h.noCorpses; else h.noCorpses=true; markDirty(); });
  row.appendChild(cb); row.appendChild(document.createTextNode('Leichen als Futter annehmen (eine Leiche gibt drei Küken)')); el.appendChild(row);
}

function dormitoryTorchSpots(){
  const spots=[];
  computeRooms().filter(r=>r.type==='dormitory').forEach(room=>{
    const blocks={};
    room.tiles.forEach(t=>{
      const key=Math.floor(t.x/3)+','+Math.floor(t.y/3);
      (blocks[key]=blocks[key]||[]).push(t);
    });
    Object.entries(blocks).forEach(([key,tiles])=>{
      if(tiles.length<6) return;
      const [bx,by]=key.split(',').map(Number);
      const cx=bx*3+1, cy=by*3+1;
      let best=tiles[0], bestDist=Infinity;
      tiles.forEach(t=>{ const d=Math.abs(t.x-cx)+Math.abs(t.y-cy); if(d<bestDist){ bestDist=d; best=t; } });
      spots.push(best);
    });
  });
  return spots;
}

function chickenSpots(room, anchor, count){
  const others=room.tiles.filter(t=> !(t.x===anchor.x && t.y===anchor.y));
  others.sort((a,b)=> (Math.abs(a.x-anchor.x)+Math.abs(a.y-anchor.y)) - (Math.abs(b.x-anchor.x)+Math.abs(b.y-anchor.y)));
  return others.slice(0, count);
}

function lightenColor(hex, amt){
  const num=parseInt(hex.slice(1),16);
  let r=(num>>16)+amt, g=((num>>8)&0xff)+amt, b=(num&0xff)+amt;
  r=Math.min(255,Math.max(0,r)); g=Math.min(255,Math.max(0,g)); b=Math.min(255,Math.max(0,b));
  return `rgb(${r},${g},${b})`;
}

function entranceFullyClaimed(){
  for(const row of state.grid) for(const t of row){ if(t.room==='entrance' && !t.owned) return false; }
  return true;
}

