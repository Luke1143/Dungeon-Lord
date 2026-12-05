// Dungeon Lord, the level game: cargo, the added rooms (armory, prison, tavern, bath) and prisoners.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Frachtarten =====
// Jede Art beschreibt selbst: aufnehmen, Ziel finden, abliefern, notfalls fallenlassen.
// New resources need only an entry here: no new state, no new job.
// ===== Prisoners: fallen heroes are carried to a prison cell by imps and converted there =====
const PRISON_MIN_SIZE=4;
function prisonRoomsReady(){ return computeRooms().filter(r=>r.type==='prison' && r.tiles.length>=PRISON_MIN_SIZE); }
// ----- the added rooms: where their furniture stands (every second tile of a block) -----
const ROOM_MIN2=6;
function roomBlockSpots(room,step){
  const minX=Math.min(...room.tiles.map(t=>t.x)), minY=Math.min(...room.tiles.map(t=>t.y));
  return room.tiles.filter(t=>(t.x-minX)%step===0 && (t.y-minY)%step===0);
}
const roomsOfType=(type,min)=>computeRooms().filter(r=>r.type===type && r.tiles.length>=(min===undefined?ROOM_MIN2:min));
// ----- Rüstkammer: a store for equipment only, filterable by kind (docs/design.md, "Ausrüstung und Waffen": one tile holds three pieces) -----
const ARMORY_SLOTS=[ { id:'weapon', label:'Waffen', icon:'🗡️' }, { id:'armor', label:'Rüstungen', icon:'🦺' }, { id:'shield', label:'Schilde', icon:'🛡️' } ];
const ARMORY_PER_TILE=3;
function armoryFilter(room){
  const key='armory:'+storageKey(room);
  if(!state.storageFilters[key]) state.storageFilters[key]={ weapon:true, armor:true, shield:true };
  return state.storageFilters[key];
}
function armoryTiles(){ const out=[]; roomsOfType('armory',1).forEach(r=>r.tiles.forEach(t=>out.push({ x:t.x, y:t.y, room:r }))); return out; }
function itemsOnTile(x,y){ return state.looseItems.filter(it=>it.kind==='equipment' && it.x===x && it.y===y).length; }
// where an imp can put this piece: an armory tile whose room accepts the kind and still has room
function findArmoryTile(imp, inst){
  const d=instDef(inst); if(!d) return null;
  const ok=new Set(armoryTiles().filter(t=>armoryFilter(t.room)[d.type] && itemsOnTile(t.x,t.y)<ARMORY_PER_TILE).map(t=>t.x+','+t.y));
  return ok.size ? bfsFind(imp.x, imp.y, (x,y)=>ok.has(x+','+y)) : null;
}
function onArmoryTile(x,y){ return state.grid[y][x].room==='armory'; }
function renderArmoryPanel(room){
  const el=document.getElementById('storagePanel'); if(!el) return;
  el.hidden=false; el.innerHTML='';
  const title=document.createElement('div'); title.className='section-title'; title.textContent='Verwahrt hier'; el.appendChild(title);
  const f=armoryFilter(room);
  ARMORY_SLOTS.forEach(g=>{
    const row=document.createElement('label'); row.className='goodRow';
    const cb=document.createElement('input'); cb.type='checkbox'; cb.checked=!!f[g.id];
    cb.addEventListener('change', ()=>{ f[g.id]=cb.checked; markDirty(); draw(); });
    row.appendChild(cb); row.appendChild(document.createTextNode(`${g.icon} ${g.label}`)); el.appendChild(row);
  });
}
function dummySpots(){ const out=[]; roomsOfType('training').forEach(r=>roomBlockSpots(r,2).forEach(s=>out.push(s))); return out; }
function altarSpots(){ const out=[]; roomsOfType('temple').forEach(r=>{ const s=roomBlockSpots(r,3).map(t=>({ x:t.x+(r.tiles.some(q=>q.x===t.x+1&&q.y===t.y+1)?1:0), y:t.y+(r.tiles.some(q=>q.x===t.x+1&&q.y===t.y+1)?1:0) })); (s.length?s:[roomAnchor(r)]).forEach(a=>out.push(a)); }); return out; }
function graveSpots(){ const out=[]; roomsOfType('graveyard').forEach(r=>roomBlockSpots(r,2).forEach(s=>out.push(s))); return out; }
function freePrisonSpots(){
  const taken=new Set(state.creatures.filter(c=>c.imprisoned).map(c=>Math.round(c.x)+','+Math.round(c.y)));
  const spots=new Set();
  prisonRoomsReady().forEach(r=>r.tiles.forEach(t=>{ if((t.x+t.y)%2===0 && !taken.has(t.x+','+t.y)) spots.add(t.x+','+t.y); }));
  return spots;
}
// who a carrier fetches: a fallen hero for a cell (when one is free), or one of our own fallen for a bed (docs/design.md, "Bewusstlose sind Fracht")
function carriable(c,cells,beds){
  if(!c.unconscious || c.imprisoned || c.reservedBy || c.isBoss || c.kind==='dungeonlord') return false;
  if(c.faction==='good') return cells && c.category==='hero';
  return beds && factionOf(c)==='evil' && state.grid[Math.round(c.y)][Math.round(c.x)].room!=='dormitory';
}
function findPrisonerJob(imp){
  const cells=freePrisonSpots().size>0, beds=roomTiles('dormitory')>0;
  if(!cells && !beds) return null;
  if(!state.creatures.some(c=>carriable(c,cells,beds))) return null;       // (nobody to carry anywhere: no search over the whole map)
  const res=bfsFind(imp.x,imp.y,(x,y)=>state.creatures.some(c=>carriable(c,cells,beds) && Math.round(c.x)===x && Math.round(c.y)===y));
  return res?{ path:res.path, target:res.target }:null;
}
// prisons where a prisoner is hungry, no chicken lies and the last one was thrown in long enough ago (on purpose too few)
function prisonsToFeed(){
  return prisonRoomsReady().filter(r=>{ const fed=(state.prisonFed||{})[storageKey(r)];
    if(fed!==undefined && state.tickCount-fed<PRISON_FEED_GAP) return false;
    if(prisonChickenIn(r)) return false;
    return state.creatures.some(c=>c.imprisoned && c.hunger<PRISON_FEED_BELOW && r.tiles.some(t=>t.x===Math.round(c.x)&&t.y===Math.round(c.y))); });
}
// The tavern (user's room list, December 2026): its first block spot is the kitchen, the others are tables. Imps carry chickens from a hatchery to the
// kitchen and cook them there (work), a meal goes on a free table; a hungry creature sits down at a laid table before it goes to the hatchery: a meal
// fills it and pleases it.
const COOK_TICKS=16, MEAL_HAPPINESS=6, KITCHEN_STOCK=3;
function tavernLayout(room){ const spots=roomBlockSpots(room,2); return { kitchen:spots[0], tables:spots.slice(1) }; }
function tavernOf(room){ const T=state.taverns||(state.taverns={}), k=storageKey(room); return T[k]||(T[k]={ stock:0, meals:{} }); }
const tavernRooms=()=>roomsOfType('tavern').filter(r=>tavernLayout(r).tables.length>0);
const freeTables=room=>{ const tv=tavernOf(room); return tavernLayout(room).tables.filter(t=>!tv.meals[t.x+','+t.y]); };
function mealAt(x,y){ for(const r of tavernRooms()){ const tv=tavernOf(r); if(tv.meals[x+','+y]) return { room:r, tv }; } return null; }
// a kitchen that wants a chicken (its stock and the meals out are fewer than its tables), one at a time
function findKitchenHaulJob(imp){
  const want=tavernRooms().filter(r=>{ const tv=tavernOf(r); return tv.stock+Object.keys(tv.meals).length<Math.min(KITCHEN_STOCK+tavernLayout(r).tables.length,tavernLayout(r).tables.length+1) && !state.imps.some(o=>o!==imp && o.cargoKind==='fowl' && (o.task==='haulTake'||o.task==='haulDeliver')); });
  if(!want.length) return null;
  const res=bfsFind(imp.x,imp.y,(x,y)=>state.grid[y][x].room==='hatchery' && !!findChickenAt(x,y));
  return res?{ path:res.path, target:res.target }:null;
}
// a kitchen with a chicken in stock and a free table: cook
function findCookJob(imp){
  const rooms=tavernRooms().filter(r=>tavernOf(r).stock>0 && freeTables(r).length && !state.imps.some(o=>o!==imp && o.task==='cook' && o.kitchenKey===storageKey(r)));
  for(const r of rooms){ const k=tavernLayout(r).kitchen, res=bfsFindBeside(imp,(x,y)=>x===k.x&&y===k.y); if(res) return { path:res.path, room:r }; }
  return null;
}
// The bathhouse (user's room list, December 2026): its first block spot is the stove, the others are pools. An imp stokes the stove (work), the heat
// sinks by itself; while the bath is warm creatures come in their free time to soak: rest (energy), healing and contentment.
const BATH_STOKE_TICKS=12, BATH_HEAT_DECAY=0.15, BATH_WARM=40, BATH_HEAL=0.3;
function bathLayout(room){ const spots=roomBlockSpots(room,2); return { stove:spots[0], pools:spots.slice(1) }; }
function bathOf(room){ const B=state.baths||(state.baths={}), k=storageKey(room); return B[k]||(B[k]={ heat:0 }); }
const bathRooms=()=>roomsOfType('bathhouse').filter(r=>bathLayout(r).pools.length>0);
function tickBaths(){ bathRooms().forEach(r=>{ const b=bathOf(r); b.heat=Math.max(0,b.heat-BATH_HEAT_DECAY); }); }
function findStokeJob(imp){
  for(const r of bathRooms()){ const b=bathOf(r); if(b.heat>=BATH_WARM || state.imps.some(o=>o!==imp && o.task==='stoke' && o.bathKey===storageKey(r))) continue;
    const st=bathLayout(r).stove, res=bfsFindBeside(imp,(x,y)=>x===st.x&&y===st.y); if(res) return { path:res.path, room:r }; }
  return null;
}
function findPrisonFeedJob(imp){
  if(imp.carryingChicken || !prisonsToFeed().length) return null;
  if(state.imps.some(o=>o!==imp && (o.carryingChicken || (o.cargoKind==='chicken' && o.task==='haulTake')))) return null;       // one at a time
  const res=bfsFind(imp.x,imp.y,(x,y)=>state.grid[y][x].room==='hatchery' && !!findChickenAt(x,y));
  return res?{ path:res.path, target:res.target }:null;
}
function convertPrisoner(c){
  const fallen=c.category==='hero' && (c.level||1)>=5 && !c.isBoss;
  Object.assign(c,{ imprisoned:null, unconscious:false, corrupted:true, faction:'evil', category:'humanoid', needsFood:true, hunger:HUNGER_MAX, hungerTick:0, eatProgress:0, foodTile:null,
    energy:ENERGY_MAX, energyTick:0, leisureId:null, leisureTimer:0, earnedWage:false, owedWages:0, workLog:{}, happiness:50, loyalty:60, state:'seekingLair',
    lairTile:null, lairTargetTile:null, claimProgress:0, path:[], fightTarget:null, grudges:{}, post:null, guardRoot:null, hp:statMaxHp(c) });
  if(fallen){ c.fallen=true; c.baseHp*=1.3; c.baseStrength*=1.2; c.name='Gefallener '+c.name; c.maxHp=statMaxHp(c); c.hp=c.maxHp; }
  logEvent(`${c.name} (${(SPECIES[c.kind]||{}).label||c.kind}) wurde bekehrt und dient nun dem Dunkel${fallen?' — ein Gefallener Held!':'.'}`, c.x, c.y);
}
// The prison (user, December 2026; after the original, where prisoners starve and only torture converts): a prisoner is awake and has two values, his
// life and his mood. Hunger wears the mood down; with nothing to eat at all he also loses life. Mood at zero while alive: he comes over to us. Life at
// zero: he dies and is a corpse. The imps throw a chicken in now and then, on purpose too few; prisoners fight over it (a death among them is one killed
// by his own side). The player may throw chickens in too.
const PRISON_HUNGER_DECAY=0.34, PRISON_HUNGRY=50, PRISON_MEAL=45, PRISON_MOOD_LOSS=0.35, PRISON_STARVE=0.01, PRISON_FEED_BELOW=30, PRISON_FEED_GAP=90, PRISON_EAT_TICKS=12;
const prisonRoomAt=(x,y)=>prisonRoomsReady().find(r=>r.tiles.some(t=>t.x===x&&t.y===y));
const prisonChickenIn=room=>state.looseItems.find(it=>it.kind==='chicken' && room.tiles.some(t=>t.x===it.x&&t.y===it.y));
// the way from a prisoner to the nearest chicken lying in the prison, over prison tiles only: { food, path } (the path ends beside or on it)
function prisonWayToChicken(c){
  const g=state.grid, sx=Math.round(c.x), sy=Math.round(c.y), chickens=state.looseItems.filter(it=>it.kind==='chicken' && g[it.y][it.x].room==='prison');
  if(!chickens.length) return null;
  const near=(x,y)=>chickens.find(it=>Math.abs(it.x-x)+Math.abs(it.y-y)<=1);
  const prev=new Map([[sx+','+sy,null]]), q=[[sx,sy]];
  while(q.length){ const [x,y]=q.shift(), f=near(x,y);
    if(f){ const path=[]; let k=x+','+y; while(prev.get(k)){ path.unshift(k.split(',').map(Number)); k=prev.get(k); } return { food:f, path }; }
    for(const [nx,ny] of neighbors(x,y)){ const k=nx+','+ny; if(prev.has(k) || g[ny][nx].room!=='prison') continue; prev.set(k,x+','+y); q.push([nx,ny]); } }
  return null;
}
function tickPrisoner(c){
  const P=c.imprisoned; if(P.mood===undefined){ P.mood=100; c.hunger=HUNGER_MAX; }       // (a prisoner of an older save)
  const room=prisonRoomAt(Math.round(c.x),Math.round(c.y));
  if(!room){ c.imprisoned=null; c.unconscious=false; c.state='fleeing'; logEvent(`${actorLabel(c)} ist kein Gefangener mehr: das Gefängnis ist fort.`, c.x, c.y); return; }
  c.hunger=Math.max(0,(c.hunger===undefined?HUNGER_MAX:c.hunger)-PRISON_HUNGER_DECAY);
  const lvl=1+0.1*((c.level||1)-1);
  if(c.hunger<PRISON_HUNGRY) P.mood-=PRISON_MOOD_LOSS/lvl;
  if(c.hunger<=0){ c.hp-=statMaxHp(c)*PRISON_STARVE; if(c.hp<=0){ logEvent(`${actorLabel(c)} ist im Gefängnis verhungert.`, c.x, c.y); c.imprisoned=null; killCreature(c,null); return; } }
  if(P.mood<=0){ convertPrisoner(c); return; }
  if(c.unconscious){ if(--c.unconsciousTimer<=0){ c.unconscious=false; c.hp=Math.max(1,c.hp); } c.state='imprisoned'; return; }
  c.state='imprisoned';
  if(c.hunger>=HUNGER_MAX-PRISON_MEAL/2) return;
  const way=prisonWayToChicken(c); if(!way) return;
  const food=way.food;
  if(way.path.length){ if((state.tickCount+(c.id||0))%2) return;       // a step towards it, inside the cells
    const [nx,ny]=way.path[0]; c.faceYaw=Math.atan2(nx-c.x,ny-c.y); c.x=nx; c.y=ny; return; }       // eslint-disable-line no-restricted-syntax -- (faceYaw is only for the look)
  // at the chicken: another hungry prisoner beside it is a fight; alone, he eats
  const rival=state.creatures.find(o=>o!==c && o.imprisoned && !o.unconscious && o.hunger<HUNGER_MAX-PRISON_MEAL/2 && Math.abs(food.x-o.x)+Math.abs(food.y-o.y)<=1);
  if(rival){ P.eat=0; if((state.tickCount+(c.id||0))%3===0){ c.faceYaw=Math.atan2(rival.x-c.x,rival.y-c.y); c.state='brawling'; if(rand()<hitChance(c)) resolveAttack(c,rival); addGrudge(rival,c); } return; }       // eslint-disable-line no-restricted-syntax -- (faceYaw is only for the look)
  c.state='eating'; P.eat=(P.eat||0)+1; if(P.eat<PRISON_EAT_TICKS) return;       // eating takes a while: time for a rival to come
  P.eat=0; state.looseItems=state.looseItems.filter(it=>it!==food); c.hunger=Math.min(HUNGER_MAX,c.hunger+PRISON_MEAL);
}
const CARGO={
  // a chicken from a hatchery for a prison with a hungry prisoner (tickPrisoner): thrown in, it lies there as a loose chicken
  chicken: {
    icon: ()=> '🐔',
    label: 'ein Huhn',
    // (nobody left to feed: the chicken stays)
    take(imp,x,y){ const src=findChickenAt(x,y); if(!src || !state.creatures.some(c=>c.imprisoned)) return false; src.hatchery.chickens.splice(src.index,1); imp.carryingChicken=true; return true; },
    // (any prison with prisoners: the one it set out for may have been fed meanwhile)
    findDest(imp){ const rooms=prisonRoomsReady().filter(r=>state.creatures.some(c=>c.imprisoned && r.tiles.some(t=>t.x===Math.round(c.x)&&t.y===Math.round(c.y)))); if(!rooms.length) return null; const tiles=new Set(rooms.flatMap(r=>r.tiles.map(t=>t.x+','+t.y))); return bfsFind(imp.x,imp.y,(x,y)=>tiles.has(x+','+y)); },
    drop(imp,x,y){ if(!imp.carryingChicken) return; imp.carryingChicken=false; state.looseItems.push({ kind:'chicken', x, y, reservedBy:null });
      const r=prisonRoomAt(x,y); if(r){ (state.prisonFed||(state.prisonFed={}))[storageKey(r)]=state.tickCount; } },
    abandon(imp){ if(!imp.carryingChicken) return; imp.carryingChicken=false; state.looseItems.push({ kind:'chicken', x:imp.x, y:imp.y, reservedBy:null }); }
  },
  // a chicken from a hatchery for a tavern's kitchen (findKitchenHaulJob)
  fowl: {
    icon: ()=> '🐔',
    label: 'ein Huhn für die Küche',
    take(imp,x,y){ const src=findChickenAt(x,y); if(!src || !tavernRooms().length) return false; src.hatchery.chickens.splice(src.index,1); imp.carryingFowl=true; return true; },
    findDest(imp){ const ks=new Set(tavernRooms().map(r=>{ const k=tavernLayout(r).kitchen; return k.x+','+k.y; })); if(!ks.size) return null; return bfsFindBeside(imp,(x,y)=>ks.has(x+','+y)); },
    drop(imp,x,y){ if(!imp.carryingFowl) return; imp.carryingFowl=false;
      const r=tavernRooms().find(r=>{ const k=tavernLayout(r).kitchen; return Math.abs(k.x-x)+Math.abs(k.y-y)<=1; }) || tavernRooms()[0];
      if(r) tavernOf(r).stock++; else state.looseItems.push({ kind:'chicken', x, y, reservedBy:null }); },
    abandon(imp){ if(!imp.carryingFowl) return; imp.carryingFowl=false; state.looseItems.push({ kind:'chicken', x:imp.x, y:imp.y, reservedBy:null }); }
  },
  prisoner: {
    icon: ()=> '⛓️',
    label: 'Gefangenen',
    take(imp,x,y){
      const idx=state.creatures.findIndex(c=>c.unconscious && c.reservedBy===imp.id && Math.round(c.x)===x && Math.round(c.y)===y);
      if(idx<0) return false;
      imp.carryingPrisoner=state.creatures.splice(idx,1)[0];
      return true;
    },
    findDest(imp){
      const c=imp.carryingPrisoner;
      if(c && factionOf(c)==='evil') return bfsFind(imp.x,imp.y,(x,y)=>state.grid[y][x].room==='dormitory');     // our own go to bed
      const spots=freePrisonSpots(); return spots.size ? bfsFind(imp.x,imp.y,(x,y)=>spots.has(x+','+y)) : null; },
    drop(imp,x,y){
      const c=imp.carryingPrisoner; if(!c) return;
      if(factionOf(c)==='evil'){ imp.carryingPrisoner=null; Object.assign(c,{ x, y, renderX:x, renderY:y, reservedBy:null, unconsciousTimer:Math.ceil(UNCONSCIOUS_TICKS*0.4) }); state.creatures.push(c); logEvent(`${actorLabel(c)} wird ins Bett gebracht.`, x, y); return; }
      imp.carryingPrisoner=null;
      Object.assign(c,{ x, y, renderX:x, renderY:y, reservedBy:null, imprisoned:{ mood:100 }, unconscious:false, hunger:HUNGER_MAX, hp:Math.max(c.hp,Math.round(statMaxHp(c)*0.3)), path:[], fightTarget:null });
      state.creatures.push(c);
      logEvent(`${c.name} sitzt jetzt im Gefängnis.`, x, y);
    },
    abandon(imp){
      const c=imp.carryingPrisoner; if(!c) return;
      imp.carryingPrisoner=null;
      Object.assign(c,{ x:imp.x, y:imp.y, renderX:imp.x, renderY:imp.y, reservedBy:null, unconsciousTimer:UNCONSCIOUS_TICKS });
      state.creatures.push(c);
    }
  },
  gold: {
    icon: (imp)=> goldIcon(imp.carryAmount||1),
    label: 'Gold',
    take(imp,x,y){
      const t=state.grid[y][x];
      if(!t.goldPile) return false;
      const space=carryCapacity(imp)-(imp.carryAmount||0);
      const taken=Math.min(space, t.goldPile);
      if(taken<=0) return false;
      t.goldPile-=taken; if(t.goldPile<=0) t.goldPile=0;
      if(!t.goldPile&&!t.orePile) t.ownPile=false;       // (the mark of the dungeon's own pile goes with the last of it)
      t.reserved=null;
      imp.carryAmount=(imp.carryAmount||0)+taken;
      imp.carrying=true;
      if(t.hoard){            // loot from the king's hoard: counts for the heist once delivered, and wakes the guard
        imp.carryHoard=(imp.carryHoard||0)+taken;
        const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good');
        if(boss && !boss.alert){ boss.alert=true; logEvent(`${boss.name} bemerkt den Diebstahl und jagt eure Diener!`, boss.x, boss.y); }
      }
      return true;
    },
    findDest(imp){
      if(storageFreeSpace('gold')<=0){ warnStorageFull('gold'); return null; }
      clearStorageWarning('gold');
      return findStorageTile(imp,'gold');
    },
    drop(imp){
      state.gold+=(imp.carryAmount||1);
      if(imp.carryHoard){ state.war.stolen=(state.war.stolen||0)+imp.carryHoard; imp.carryHoard=0; }
      imp.carryAmount=0; imp.carrying=false;
    },
    abandon(imp){
      dropGold(imp.x, imp.y, imp.carryAmount||1, true);       // (the dungeon's own: its imps fetch it wherever it falls)
      imp.carryHoard=0;
      imp.carryAmount=0; imp.carrying=false;
    }
  },

  ore: {
    icon: (imp)=> null,   // wird als Haeufchen gezeichnet
    label: 'Erz',
    take(imp,x,y){
      const t=state.grid[y][x];
      if(!t.orePile) return false;
      const space=carryCapacity(imp)-(imp.carryOre||0);
      const taken=Math.min(space, t.orePile);
      if(taken<=0) return false;
      t.orePile-=taken; if(t.orePile<=0) t.orePile=0;
      if(!t.goldPile&&!t.orePile) t.ownPile=false;
      t.reserved=null;
      imp.carryOre=(imp.carryOre||0)+taken;
      return true;
    },
    findDest(imp){
      if(storageFreeSpace('ore')<=0){ warnStorageFull('ore'); return null; }
      clearStorageWarning('ore');
      return findStorageTile(imp,'ore');
    },
    drop(imp){ state.ore=(state.ore||0)+(imp.carryOre||1); imp.carryOre=0; },
    abandon(imp){ dropOre(imp.x, imp.y, imp.carryOre||1, true); imp.carryOre=0; }
  },

  oreToSmelter: {
    icon: (imp)=> null,
    label: 'Erz für die Schmelze',
    take(imp){ 
      if((state.ore||0)<1) return false;
      state.ore-=1; imp.carryOre=1; return true;
    },
    findDest(imp){
      for(const room of activeSmelters()){
        const s=getSmelter(room);
        if(s.ore>=Math.max(SMELTER_ORE_TARGET, smelterBatch(room))) continue;
        const st=smelterStations(room);
        if(!st) continue;
        const res=bfsFindBeside(imp,(x,y)=> x===st.kiln.x && y===st.kiln.y);
        if(res){ imp.smelterKey=smelterKey(room); return res; }
      }
      return null;
    },
    drop(imp){
      const s=state.smelters[imp.smelterKey];
      if(s) s.ore+=(imp.carryOre||1);
      else dropOre(imp.x, imp.y, imp.carryOre||1, true);
      imp.carryOre=0; imp.smelterKey=null;
    },
    abandon(imp){ dropOre(imp.x, imp.y, imp.carryOre||1, true); imp.carryOre=0; }
  },

  iron: {
    icon: ()=> INGOT_EMOJI,
    label: 'Eisen',
    take(imp){
      const s=state.smelters[imp.smelterKey];
      if(!s || (s.ironReady||0)<=0) return false;
      const take=Math.min(carryCapacity(imp), s.ironReady);
      s.ironReady-=take;
      imp.carryIron=take;
      imp.smelterKey=null;
      return true;
    },
    findDest(imp){
      if(storageFreeSpace('iron')<=0){ warnStorageFull('iron'); return null; }
      clearStorageWarning('iron');
      return findStorageTile(imp,'iron');
    },
    drop(imp){ state.iron=(state.iron||0)+(imp.carryIron||1); imp.carryIron=0; },
    abandon(imp){ imp.carryIron=0; }
  },

  gear: {
    icon: (imp)=>{ const i=(imp.inventory||[])[0]; const d=i&&instDef(i); return d?d.icon:'❔'; },
    label: 'Ausrüstung',
    take(imp,x,y){
      const idx=state.looseItems.findIndex(it=> it.kind==='equipment' && it.x===x && it.y===y && it.reservedBy===imp.id);
      if(idx<0) return false;
      const it=state.looseItems[idx];
      if(!giveItem(imp, looseInst(it))) return false;
      state.looseItems.splice(idx,1);
      return true;
    },
    findDest(imp){
      const first=(imp.inventory||[])[0], d=first&&instDef(first);
      if(d && d.type==='seal') return findSealSpot(imp);
      return findArmoryTile(imp,first) || findStorageTile(imp,'iron');
    },
    drop(imp){ while((imp.inventory||[]).length) dropItemAt(imp,0,imp.x,imp.y); },
    abandon(imp){ while((imp.inventory||[]).length) dropItemAt(imp,0,imp.x,imp.y); }
  },

  book: {
    icon: ()=> '📕',
    label: 'Buch',
    take(imp,x,y){
      const idx=state.looseItems.findIndex(it=> it.kind==='book' && it.x===x && it.y===y && it.reservedBy===imp.id);
      if(idx<0) return false;
      const it=state.looseItems[idx];
      state.looseItems.splice(idx,1);
      imp.carryingBook={ topicId:it.topicId, label:it.label, ability:it.ability };
      return true;
    },
    findDest(imp){ return findFreeShelfTile(imp); },
    drop(imp,x,y){
      if(!state.libraryBooks[x+','+y] && state.grid[y][x].room==='library'){
        state.libraryBooks[x+','+y]={ topicId:imp.carryingBook.topicId, label:imp.carryingBook.label, ability:imp.carryingBook.ability };
        refreshRoomButtons();
        logEvent(`Ein Imp hat „${imp.carryingBook.label}" sicher in der Bibliothek verstaut.`, x, y);
      } else {
        state.looseItems.push({ kind:'book', topicId:imp.carryingBook.topicId, label:imp.carryingBook.label, ability:imp.carryingBook.ability, x:imp.x, y:imp.y, reservedBy:null });
      }
      imp.carryingBook=null;
    },
    abandon(imp){
      if(imp.carryingBook){
        state.looseItems.push({ kind:'book', topicId:imp.carryingBook.topicId, label:imp.carryingBook.label, ability:imp.carryingBook.ability, x:imp.x, y:imp.y, reservedBy:null });
        imp.carryingBook=null;
      }
    }
  },

  corpse: {
    icon: ()=> CORPSE_ICON,
    label: 'Leiche',
    // (what it carries is the corpse itself: put down again, it is the same one, of its kind and level)
    take(imp,x,y){
      const idx=state.corpses.findIndex(c=> c.x===x && c.y===y && c.reservedBy===imp.id);
      if(idx<0) return false;
      imp.carryingCorpse=state.corpses.splice(idx,1)[0];
      return true;
    },
    findDest(imp){
      // with a graveyard every second corpse is buried (the dead rise from there), the rest feeds the chickens; with only one of the two, all go there
      state.graves=state.graves||{};
      const free=graveSpots().filter(s=>!state.graves[s.x+','+s.y]);
      const grave=()=>{ if(!free.length) return null; const set=new Set(free.map(s=>s.x+','+s.y)); return bfsFind(imp.x,imp.y,(x,y)=>set.has(x+','+y)); };
      state.burialToggle=!state.burialToggle;
      return state.burialToggle ? grave()||findCorpseHatcheryTile(imp) : findCorpseHatcheryTile(imp)||grave();
    },
    drop(imp,x,y){
      if(state.grid[y][x].room==='graveyard'){ state.graves[x+','+y]={ age:0 }; imp.carryingCorpse=false; logEvent('Eine Leiche wurde auf dem Friedhof bestattet.', x, y); return; }
      feedHatcheryAt(hatcheryKey(x,y), true);
      imp.carryingCorpse=false;
      logEvent('Eine Leiche wurde an die Hühner verfüttert - kräftiger Wachstumsschub!', x, y);
    },
    abandon(imp){
      const co=imp.carryingCorpse; if(!co) return;
      state.corpses.push(co.kind ? Object.assign(co, { x:Math.round(imp.x), y:Math.round(imp.y), reservedBy:null })
        : { id: corpseIdCounter++, x:Math.round(imp.x), y:Math.round(imp.y), kind:'imp', level:imp.level, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null });       // (a save from before: only that it carried one)
      imp.carryingCorpse=false;
    }
  }
};

