// Dungeon Lord, the level game: free time, drill and the guard post, the smelter's work.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Freizeit-Framework =====
// Jede Freizeitbeschaeftigung beschreibt, WO sie stattfindet, WIE lange sie dauert und
// was sie bringt. Kreaturen haben Vorlieben (appeal) - so fuehlt sich jede Art anders an.
// Neue Beschaeftigungen lassen sich hier einfach anhaengen.
const LEISURE_ACTIVITIES=[
  {
    id:'read', label:'liest ein Buch', icon:'📖', duration:24, happiness:14,
    locate:(c)=> bfsFindBeside(c, (x,y)=> !!state.libraryBooks[x+','+y] && !leisureSpotTaken(x,y,c))
  },
  {
    id:'watchChickens', label:'beobachtet die Hühner', icon:'🐔', duration:16, happiness:8,
    locate:(c)=> bfsFindBeside(c, (x,y)=>{
      const h=state.hatcheries[hatcheryKey(x,y)];
      return !!h && h.chickens.length>0 && !leisureSpotTaken(x,y,c);
    })
  },
  {
    id:'soak', label:'badet im Badehaus', icon:'♨️', duration:24, happiness:14,
    locate:(c)=>{ const pools=new Set(); bathRooms().forEach(r=>{ if(bathOf(r).heat>=BATH_WARM) bathLayout(r).pools.forEach(p=>pools.add(p.x+','+p.y)); });
      if(!pools.size) return null; return bfsFind(c.x, c.y, (x,y)=> pools.has(x+','+y) && !leisureSpotTaken(x,y,c)); }
  },
  {
    id:'bathe', label:'planscht im Wasser', icon:'💦', duration:20, happiness:10,
    locate:(c)=> bfsFind(c.x, c.y, (x,y)=> state.grid[y][x].type==='water' && !state.grid[y][x].lava && !leisureSpotTaken(x,y,c))
  },
  {
    id:'watchFight', label:'verfolgt den Kampf in der Arena', icon:'🎪', duration:22, happiness:14,
    locate:(c)=>{
      const seats=new Set();
      activeArenas().forEach(room=>{
        if(!arenaFightRunning(room)) return;
        arenaLayout(room).seats.forEach(s=> seats.add(s.x+','+s.y));
      });
      if(!seats.size) return null;
      return bfsFind(c.x, c.y, (x,y)=> seats.has(x+','+y) && !leisureSpotTaken(x,y,c));
    }
  },
  {
    id:'drink', label:'trinkt in der Taverne', icon:'🍺', duration:20, happiness:24, cost:2,
    locate:(c)=>{
      if((state.gold||0)<2 && !hasPerk('tavern_songs')) return null;
      const spots=new Set(); roomsOfType('tavern').forEach(r=>r.tiles.forEach(t=>spots.add(t.x+','+t.y)));
      if(!spots.size) return null;
      return bfsFind(c.x, c.y, (x,y)=> spots.has(x+','+y) && !leisureSpotTaken(x,y,c));
    }
  },
  {
    id:'pray', label:'betet im Tempel', icon:'🙏', duration:22, happiness:12, loyalty:3,
    locate:(c)=>{
      const sp=altarSpots(); if(!sp.length) return null;
      const set=new Set(sp.map(s=>s.x+','+s.y));
      return bfsFindBeside(c, (x,y)=> set.has(x+','+y) && !leisureSpotTaken(x,y,c));
    }
  },
  {
    id:'petHound', label:'krault den Höllenhund', icon:'🐶', duration:18, happiness:16,
    locate:(c)=>{
      const hounds=state.creatures.filter(o=>o.kind==='hound' && !o.held);
      if(!hounds.length) return null;
      const spots=new Set(hounds.map(o=> o.x+','+o.y));
      return bfsFindBeside(c, (x,y)=> spots.has(x+','+y) && !leisureSpotTaken(x,y,c));
    }
  },
  {
    id:'watchWork', label:'sieht den Imps bei der Arbeit zu', icon:'👀', duration:14, happiness:6,
    locate:(c)=> {
      const busy=state.imps.filter(i=> i.state!=='idle' && i.state!=='walking');
      if(!busy.length) return null;
      const spots=new Set(busy.map(i=> i.x+','+i.y));
      return bfsFindBeside(c, (x,y)=> spots.has(x+','+y) && !leisureSpotTaken(x,y,c));
    }
  },
  {       // the dungeon's own lava (where its ground touches it): what called the demon up
    id:'baskLava', label:'wärmt sich an der Lava', icon:'🔥', duration:24, happiness:16,
    locate:(c)=> bfsFind(c.x, c.y, (x,y)=>{ const t=state.grid[y][x]; return t.type==='floor' && t.owned && !leisureSpotTaken(x,y,c)
      && neighbors(x,y).some(([nx,ny])=>{ const n=state.grid[ny][nx]; return n.type==='water' && n.lava; }); })
  },
  {       // the throne room is the hoard (game/10-map.js): what drew the dragon down
    id:'hoard', label:'ruht auf dem Goldhort', icon:'💰', duration:30, happiness:18,
    locate:(c)=>{ if((state.gold||0)<=0) return null;
      return bfsFind(c.x, c.y, (x,y)=> state.grid[y][x].room==='throne' && !leisureSpotTaken(x,y,c)); }
  }
];

// Wie sehr reizt welche Beschaeftigung welche Art? 0 = kein Interesse.
const LEISURE_PREFS={
  warlock: { read:20, watchWork:5, watchChickens:3, watchFight:8, petHound:0, drink:5, pray:8 }, // warlocks cannot stand dogs
  ork:     { watchFight:22, petHound:6, watchChickens:4, watchWork:3, drink:26, pray:3 },
  goblin:  { watchWork:14, watchChickens:12, petHound:3, watchFight:2, drink:22, pray:6 },
  troll:   { watchFight:12, watchWork:8, petHound:4, drink:18, pray:4 },
  priest:  { read:14, pray:30, watchWork:4, drink:4 },
  darkknight:{ watchFight:16, drink:16, pray:2 },
  succubus:{ read:8, drink:24, pray:10, watchWork:2 },
  darkelf: { read:10, drink:12, watchFight:10, pray:4 },
  demon:   { baskLava:26, watchFight:18, pray:8, drink:6 },      // called up by lava and temple
  dragon:  { hoard:30, read:10, watchFight:6 }                   // drawn down by the gold; it likes the mind's work (docs/design.md, "Untote, Bestien, Legendäre und Aufstiege")
};
// (The undead feel nothing, so no pastime pleases them: their free time is the graveyard's, below.)

function leisureAppeal(c, activityId){
  const prefs=LEISURE_PREFS[c.kind];
  if(!prefs) return 0;
  let appeal=prefs[activityId] || 0;
  if(activityId==='soak') appeal=(prefs.soak!==undefined?prefs.soak:10)+Math.round(25*(1-c.hp/Math.max(1,statMaxHp(c))))+(Number.isFinite(c.energy)?Math.round(15*(1-c.energy/ENERGY_MAX)):0);       // the warm bath: liked by all, the more the hurt or tired
  // Abwechslung: was man zuletzt getan hat, reizt deutlich weniger
  const recent=c.recentLeisure||[];
  const idx=recent.indexOf(activityId);
  if(idx>=0) appeal *= (idx===recent.length-1) ? 0.15 : 0.5;
  return appeal;
}

// Taken leisure objects: only one creature per object
function leisureSpotTaken(x, y, self){
  return state.creatures.some(o=> o!==self && o.leisureTarget && o.leisureTarget.x===x && o.leisureTarget.y===y);
}

function rememberLeisure(c, activityId){
  c.recentLeisure=c.recentLeisure||[];
  c.recentLeisure.push(activityId);
  if(c.recentLeisure.length>3) c.recentLeisure.shift();
}

// Looks for the most attractive pastime in reach. Returns true = the creature is busy.
// (In two steps for the desires, game/13b-desires.js: findLeisure finds the pastime and its way, startLeisure begins it.)
function tryLeisure(c){ const f=findLeisure(c); return !!f && startLeisure(c,f); }
function findLeisure(c){
  // Beasts know no contentment: they need (and seek) no entertainment
  if(c.happiness===undefined) return null;

  const options=LEISURE_ACTIVITIES
    .map(a=> ({ activity:a, appeal:leisureAppeal(c, a.id) }))
    .filter(o=> o.appeal>0)
    .sort((a,b)=> b.appeal-a.appeal);

  for(const opt of options){
    const found=opt.activity.locate(c);
    if(!found) continue;
    if(overlooks(c,'L'+opt.activity.id+':'+found.target.x+','+found.target.y)) continue;      // walked past it
    return { activity:opt.activity, path:found.path, target:found.target };
  }
  return null;
}
function startLeisure(c,f){
  c.leisureId=f.activity.id;
  c.leisureTimer=f.activity.duration;
  c.leisureTarget={ x:f.target.x, y:f.target.y };       // takes the object
  c.path=f.path;
  c.state=c.path.length ? 'goingToLeisure' : 'enjoying';
  return true;
}

function leisureById(id){
  return LEISURE_ACTIVITIES.find(a=>a.id===id);
}

// Drill and watch: training dummies sharpen a fighter (xp), guard posts make a creature stand watch and see further.
// Rooms are foremen: the room offers the spot, the creature takes it when it likes that kind of work (willWorkVoluntarily).
const GUARD_TICKS=220, GUARD_NOTICE_RADIUS=14;
function leaveDrill(c){ c.postTile=null; c.dummyTile=null; }
// (In two steps for the desires, game/13b-desires.js: findDrill finds a dummy or a post and its way, startDrill goes there.)
function tryDrill(c){ const f=findDrill(c); return !!f && startDrill(c,f); }
function findDrill(c){
  if(c.drillCd>0){ c.drillCd--; return null; }
  c.drillCd=randInt(25,60);
  if(c.kind==='priest' || c.category==='worker') return null;
  const dummies=dummySpots().filter(s=>!state.creatures.some(o=>o!==c && o.dummyTile && o.dummyTile.x===s.x && o.dummyTile.y===s.y));
  if(dummies.length && willWorkVoluntarily(c,'training') && rand()<0.5){
    const set=new Set(dummies.map(s=>s.x+','+s.y));
    const res=bfsFindBeside(c,(x,y)=>set.has(x+','+y));
    if(res){ const nb=neighbors(res.target.x,res.target.y).find(([nx,ny])=>set.has(nx+','+ny)); if(!nb) return null; return { path:res.path, target:{ x:nb[0], y:nb[1] }, dummy:true }; }
  }
  const posts=[]; roomsOfType('guardpost',1).forEach(r=>r.tiles.forEach(t=>{ if(!state.creatures.some(o=>o!==c && o.postTile && o.postTile.x===t.x && o.postTile.y===t.y)) posts.push(t); }));
  if(posts.length && willWorkVoluntarily(c,'guardpost') && rand()<0.5){
    const set=new Set(posts.map(s=>s.x+','+s.y));
    const res=bfsFind(c.x,c.y,(x,y)=>set.has(x+','+y));
    if(res) return { path:res.path, target:{ x:res.target.x, y:res.target.y }, dummy:false };
  }
  return null;
}
function startDrill(c,f){
  if(f.dummy){ c.dummyTile={ x:f.target.x, y:f.target.y }; c.state='goingToTraining'; }
  else { c.postTile={ x:f.target.x, y:f.target.y }; c.state='goingToPost'; }
  c.path=f.path; return true;
}
// The guard post's switch "keep creatures": the room does not dismiss its guard when a need calls; the guard stays at the post with every consequence.
function guardKeepOn(room){ return !!(state.guardKeep && state.guardKeep[storageKey(room)]); }
function refreshKeep(c){ const room=roomAt(c.postTile.x,c.postTile.y,'guardpost'); c.keptAtPost=!!(room && guardKeepOn(room)); }
function renderGuardPanel(room){
  const el=document.getElementById('storagePanel'); if(!el) return;
  el.hidden=false; el.innerHTML='';
  const title=document.createElement('div'); title.className='section-title'; title.textContent='Wachposten'; el.appendChild(title);
  const row=document.createElement('label'); row.className='goodRow';
  const cb=document.createElement('input'); cb.type='checkbox'; cb.checked=guardKeepOn(room);
  cb.addEventListener('change', ()=>{ state.guardKeep=state.guardKeep||{}; state.guardKeep[storageKey(room)]=cb.checked; markDirty(); });
  row.appendChild(cb); row.appendChild(document.createTextNode('Kreaturen behalten (auch wenn sie hungrig oder müde sind)')); el.appendChild(row);
}
// Rueckgabe true = Tick verbraucht.
function tickDrill(c){
  if(c.state==='goingToTraining' || c.state==='goingToPost'){
    stepAlong(c);
    if(!c.path.length){ c.state=c.state==='goingToTraining'?'training':'guarding'; c.drillTimer=c.state==='training'?randInt(40,70):GUARD_TICKS; if(c.state==='guarding') refreshKeep(c); }
    return true;
  }
  if(c.state==='training'){
    if(!c.dummyTile){ c.state='wandering'; return true; }
    c.actTarget={ x:c.dummyTile.x, y:c.dummyTile.y };
    if(swing(c,'training')) grantXp(c,hasPerk('drill_sergeant')?3:1);
    if(--c.drillTimer<=0){ leaveDrill(c); c.state='wandering'; }
    return true;
  }
  if(c.state==='guarding'){
    if(state.tickCount%10===0) refreshKeep(c);
    if(c.keptAtPost){ c.drillTimer=Math.max(c.drillTimer,5); if(state.tickCount%10===0 && c.happiness!==undefined && ((c.needsFood&&c.hunger<=HUNGER_SEEK_THRESHOLD)||c.energy<=ENERGY_SEEK_THRESHOLD)) c.happiness=Math.max(0,c.happiness-2); }
    if(--c.drillTimer<=0){ leaveDrill(c); c.state='wandering'; }
    return true;
  }
  if(c.postTile||c.dummyTile) leaveDrill(c);
  return false;
}

// Behandelt die beiden Freizeit-Zustaende. Rueckgabe true = Tick verbraucht.
function tickLeisure(c, speed){
  if(c.state==='goingToLeisure'){
    stepAlong(c);
    if(!c.path.length) c.state='enjoying';
    return true;
  }
  if(c.state==='enjoying'){
    c.leisureTimer--;
    if(c.leisureTimer<=0){
      const act=leisureById(c.leisureId);
      if(act && c.happiness!==undefined){
        c.happiness=Math.min(100, c.happiness + act.happiness*(act.id==='drink'&&hasPerk('tavern_songs')?1.6:1));
      }
      if(act && act.cost && !hasPerk('tavern_songs')) state.gold=Math.max(0,state.gold-act.cost);
      if(act && act.loyalty && c.loyalty!==undefined) c.loyalty=Math.min(100,c.loyalty+act.loyalty);
      if(act && act.id==='read') readAbilityBook(c);
      if(act && act.id==='soak'){ if(Number.isFinite(c.energy)) c.energy=ENERGY_MAX; c.hp=Math.min(statMaxHp(c),c.hp+Math.round(statMaxHp(c)*BATH_HEAL)); }
      rememberLeisure(c, c.leisureId);
      c.leisureId=null; c.leisureTarget=null;
      c.state='wandering';
    }
    return true;
  }
  return false;
}

// ===== The undead's free time: the graveyard =====
// The dead neither eat, sleep nor enjoy anything (no happiness, so no pastime); their place is the graveyard. Its ground mends them (an undead
// of the horde standing on it heals, MEND_EVERY: the dead heal nowhere else), and the dead stir under their kin (a grave with an undead beside
// it ages faster by VIGIL_STIR, so its dead rise sooner; game/15-horde.js). Two deeds of the desires (game/13b-desires.js): 'mend', a hurt one
// rests there until whole; 'vigil', a free one keeps watch beside a grave for a while. Both are where they stand, so a possessed one does the same.
const MEND_EVERY=5, VIGIL_STIR=1, VIGIL_TICKS_MIN=50, VIGIL_TICKS_MAX=90;
const AT_GRAVE_STATES=new Set(['goingToGrave','mending','vigil']);
function graveSpotTaken(x,y,self){ return state.creatures.some(o=>o!==self && o.graveTile && o.graveTile.x===x && o.graveTile.y===y && AT_GRAVE_STATES.has(o.state)); }
// a free tile of a graveyard it knows (to rest on), the nearest
function findMend(c){
  if(c.category!=='undead' || !(c.hp<c.maxHp)) return null;
  const spots=new Set();
  roomsOfType('graveyard',1).forEach(r=>{ if(knowsRoom(c,r)) r.tiles.forEach(t=>{ if(!graveSpotTaken(t.x,t.y,c)) spots.add(t.x+','+t.y); }); });
  if(!spots.size) return null;
  const res=bfsFind(c.x,c.y,(x,y)=>spots.has(x+','+y));
  return res ? { path:res.path, target:res.target, deed:'mend' } : null;
}
// a grave to watch over (one with a dead in it first, else any grave of the yard), the nearest; it stands beside it
function findVigil(c){
  if(c.category!=='undead') return null;
  const full=new Set(), empty=new Set(), graves=state.graves||{};
  roomsOfType('graveyard',1).forEach(r=>{ if(knowsRoom(c,r)) roomBlockSpots(r,2).forEach(s=>{ const k=s.x+','+s.y; if(!graveSpotTaken(s.x,s.y,c)) (graves[k]?full:empty).add(k); }); });
  const spots=full.size ? full : empty; if(!spots.size) return null;
  const res=bfsFindBeside(c,(x,y)=>spots.has(x+','+y)); if(!res) return null;
  const end=res.path.length ? res.path[res.path.length-1] : { x:Math.round(c.x), y:Math.round(c.y) };
  const g=neighbors(end.x,end.y).find(([x,y])=>spots.has(x+','+y)); if(!g) return null;
  return { path:res.path, target:{ x:g[0], y:g[1] }, deed:'vigil' };
}
function startAtGrave(c,f){
  c.graveTile={ x:f.target.x, y:f.target.y }; c.graveDeed=f.deed; c.path=f.path; c.state='goingToGrave';
  if(!c.path.length) arriveAtGrave(c);
  return true;
}
function arriveAtGrave(c){
  if(c.graveDeed==='vigil'){ c.state='vigil'; c.graveTimer=randInt(VIGIL_TICKS_MIN,VIGIL_TICKS_MAX); }
  else c.state='mending';
}
function leaveGrave(c){ c.graveTile=null; c.graveDeed=null; c.state='wandering'; }
// Returns true = the tick is used.
function tickGraveyard(c){
  if(c.state==='goingToGrave'){ stepAlong(c); if(!c.path.length) arriveAtGrave(c); return true; }
  if(c.state==='mending'){       // until whole (or the ground is no graveyard any more)
    if(!(c.hp<c.maxHp) || state.grid[Math.round(c.y)][Math.round(c.x)].room!=='graveyard') leaveGrave(c);
    return true;
  }
  if(c.state==='vigil'){
    if(--c.graveTimer<=0 || !c.graveTile || state.grid[c.graveTile.y][c.graveTile.x].room!=='graveyard') leaveGrave(c);
    return true;
  }
  return false;
}
// the graveyard's ground and graves, each tick (game/15-horde.js): the undead on it mend; a grave with one of them beside it stirs
function undeadOfHorde(c){ return c.category==='undead' && factionOf(c)==='evil' && !c.unconscious && !c.held && !c.removed; }
function tickGraveyardGround(){
  if(state.tickCount%MEND_EVERY===0) state.creatures.forEach(c=>{ if(c.hp<c.maxHp && undeadOfHorde(c) && !c.fightTarget && state.grid[Math.round(c.y)][Math.round(c.x)].room==='graveyard') c.hp=Math.min(c.maxHp,c.hp+1); });
}
function graveWatched(k){
  const [gx,gy]=k.split(',').map(Number);
  return state.creatures.some(c=>undeadOfHorde(c) && Math.abs(Math.round(c.x)-gx)<=1 && Math.abs(Math.round(c.y)-gy)<=1);
}

function anyResearchLeft(){
  return RESEARCH_TOPICS.some(t=> !isTopicClaimed(t.id));
}

// Arbeitet die Kreatur gerade in einer Schmelze? Rueckgabe true = Tick verbraucht.
function tickSmelterWork(c, speed){
  if(c.state==='goingToSmelter'){
    stepAlong(c);
    if(!c.path.length) c.state='smelterWork';
    return true;
  }
  if(c.state!=='smelterWork') return false;

  const s=state.smelters[c.smelterKey];
  if(!s){ leaveSmelter(c); c.state='wandering'; return true; }

  if(c.smelterStation==='bench'){
    // Bereitschaft: wartet, bis an einer Station Hilfe gebraucht wird
    const room=activeSmelters().find(r=> smelterKey(r)===c.smelterKey);
    if(!room){ leaveSmelter(c); c.state='wandering'; return true; }
    benchTakeover(c, s, room);
    return true;
  }

  if(c.smelterStation==='bellows'){
    const room=activeSmelters().find(r=> smelterKey(r)===c.smelterKey);
    if(!room){ leaveSmelter(c); c.state='wandering'; return true; }
    const batch=Math.min(smelterBatch(room), s.ore);
    if(s.bloom || s.ore<=0 || batch<smelterBatch(room)){
      // Not enough ore lies ready for the set batch yet
      if(s.bloom || s.ore<=0){ leaveSmelter(c); c.state='wandering'; }
      return true;
    }
    if(!swing(c,'smelter')) return true; // missed: the bellows give nothing
    { const ss=smelterStations(room); if(ss) emitFx('embers', ss.kiln.x, ss.kiln.y, { wait:strikeDelay(c) }); }
    if(s.heatWindow<=0) s.heatWindow=HEAT_WINDOW*batch; // the time window grows with the batch
    s.heatProgress++;
    if(s.heatProgress>=HEAT_REQUIRED*batch){
      // The ore has become a bloom and moves to the anvil
      s.ore-=batch;
      s.heatProgress=0; s.heatWindow=0;
      s.bloom={ heat:BLOOM_HEAT_TICKS*batch, hits:0, count:batch };
      logWork(c, 'Erz geschmolzen');
      logEvent(batch>1?`${batch} Luppen sind entstanden - sie müssen geschmiedet werden, bevor sie erkalten!`:'Eine Luppe ist entstanden - sie muss geschmiedet werden, bevor sie erkalten!', c.x, c.y);
    }
    return true;
  }

  if(c.smelterStation==='anvil'){
    if(!s.bloom){ leaveSmelter(c); c.state='wandering'; return true; }
    if(!swing(c,'smelter')) return true; // the blow missed
    emitFx('sparks', c.x, c.y, { wait:strikeDelay(c) });
    s.bloom.hits++;
    const count=s.bloom.count||1;
    if(s.bloom.hits>=HAMMER_REQUIRED*count){
      s.bloom=null;
      s.ironReady=(s.ironReady||0)+count;
      logWork(c, 'Eisen geschmiedet');
      logEvent(count>1?`${count} Eisenbarren sind fertig geschmiedet!`:'Ein Eisenbarren ist fertig geschmiedet!', c.x, c.y);
      leaveSmelter(c); c.state='wandering';
    }
    return true;
  }

  leaveSmelter(c); c.state='wandering';
  return true;
}

