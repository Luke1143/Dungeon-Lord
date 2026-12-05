// Dungeon Lord, the level game: saving and loading a level.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Saving and loading =====
// The level is saved whole (save format 2): the state as it is, each tile only with what differs from plain rock. What points to another creature
// or imp (the foe it fights, the friend it talks to) is written as its id ({ $ref }) and pointed again on loading; sets, maps and typed arrays keep
// their kind; what points to a creature that is gone becomes null. Not saved: a creature's fields that are only for the look (SAVE_LOOK_FIELDS), what is worked out again (the light of the fog), what is only for the look (effects, the debug log, keys that begin
// with '_'). Before December 2026 a save was a list of chosen fields, and every kind of creature that was not listed came back without life,
// level and gear (docs/design.md, "Das Code-Review").
const SAVE_VERSION=2;
const SAVE_SKIP=new Set(['vis','dbg','effects','storageWarnings']);
// fields of a creature that are only for the look: clock times of the last hit, dodge, lunge and swing, the running animation, the drawn position
// and the way the drawn figure faces (svg-figures.js turns it as it draws)
const SAVE_LOOK_FIELDS=new Set(['anim','hitAt','dodgeAt','lungeAt','lastSwingAt','renderX','renderY','faceYaw','kbx','kby']);       // (kbx, kby: a hit's knockback, from where the figures were drawn)
function encodeTile(t,base){ const o={}; for(const k in t){ const v=t[k]; if(v!==undefined && v!==base[k]) o[k]=v; } return o; }
function saveSnapshot(){
  const ents=new Map(); state.creatures.forEach(c=>ents.set(c,'c')); state.imps.forEach(i=>ents.set(i,'i'));
  const base=emptyTile(), body={};
  for(const k of Object.keys(state)){ if(SAVE_SKIP.has(k)||k[0]==='_') continue; body[k]=k==='grid' ? state.grid.map(row=>row.map(t=>encodeTile(t,base))) : state[k]; }
  const payload={ version:SAVE_VERSION, state:body, counters:{ impIdCounter, creatureIdCounter, chickenIdCounter, corpseIdCounter, eventIdCounter } };
  return JSON.stringify(payload, function(k,v){
    if(k && (k[0]==='_' || SAVE_LOOK_FIELDS.has(k) && ents.has(this))) return undefined;
    if(!v || typeof v!=='object') return v;
    const t=ents.get(v);
    if(t && this!==state.creatures && this!==state.imps) return { $ref:t, id:v.id };       // a creature or imp somewhere else than in its own list
    if(!t && typeof v.id==='number' && 'faction' in v && 'category' in v && !Array.isArray(this)) return null;       // one that is gone (dead, taken off the map): no copy of it
    if(v instanceof Set) return { $set:[...v] };
    if(v instanceof Map) return { $map:[...v] };
    if(ArrayBuffer.isView(v)) return { $typed:v.constructor.name, a:Array.from(v) };
    return v;
  });
}
// the state of a save of format 2 (see saveSnapshot): tiles filled up, ids pointed at their creatures again
function reviveSnapshot(data){
  const st=data.state, refs={ c:new Map(), i:new Map() };
  st.grid=st.grid.map(row=>row.map(o=>Object.assign(emptyTile(),o)));
  (st.creatures||[]).forEach(c=>refs.c.set(c.id,c)); (st.imps||[]).forEach(i=>refs.i.set(i.id,i));
  const fix=v=>{
    if(!v || typeof v!=='object') return v;
    if(v.$ref) return (refs[v.$ref]&&refs[v.$ref].get(v.id))||null;
    if(v.$set) return new Set(v.$set.map(fix));
    if(v.$map) return new Map(v.$map.map(([a,b])=>[fix(a),fix(b)]));
    if(v.$typed){ const T={ Uint8Array, Int8Array, Uint16Array, Int16Array, Uint32Array, Int32Array, Float32Array, Float64Array }[v.$typed]; return T?T.from(v.a):v.a; }
    if(Array.isArray(v)){ for(let i=0;i<v.length;i++) v[i]=fix(v[i]); return v; }
    for(const k in v) v[k]=fix(v[k]);
    return v;
  };
  for(const k in st) if(k!=='grid') st[k]=fix(st[k]);
  st.creatures.concat(st.imps).forEach(e=>{ e.held=false; });       // the hand is not saved: what it held is set down where it was
  if(st.allowCorpseFeeding===false) Object.values(st.hatcheries||{}).forEach(h=>{ h.noCorpses=true; });       // (a save from before December 2026: one switch
  delete st.allowCorpseFeeding;                                                                                // for the whole dungeon, now each hatchery's own)
  return Object.assign({ effects:[], storageWarnings:{} }, st);
}
async function save(){
  if(state.arena) return;          // a creature arena match is never saved
  try{
    await STORE.set(STORAGE_KEY, saveSnapshot(), false);
  }catch(e){ console.error('Speichern fehlgeschlagen', e); }
}

async function load(){
  try{
    const res=await STORE.get(STORAGE_KEY, false);
    if(res && res.value){
      const data=JSON.parse(res.value);
      if(data.version>=2){
        const st=reviveSnapshot(data);
        if(!st.grid.length || !st.grid[0]) return false;
        WORLD_ROWS=st.grid.length; WORLD_COLS=st.grid[0].length;
        ({ impIdCounter, creatureIdCounter, chickenIdCounter, corpseIdCounter, eventIdCounter }=data.counters);
        state=st; roomsChanged(); heldEntity=null;
        { const th=tilesOfRoom('throne'); if(th.length) throneAt={ x:th[Math.floor(th.length/2)].x, y:th[Math.floor(th.length/2)].y }; }       // (not saved: found again from the map)
        updateFog();
        return true;
      }
      // a save of format 1 (before December 2026): chosen fields only
      if(!data.grid || !data.grid.length || !data.grid[0]) return false;
      WORLD_ROWS=data.grid.length; WORLD_COLS=data.grid[0].length;      // maps differ in size per region
      const grid=data.grid.map(row=>row.map(t=>({
        ...t,
        owned: t.owned!==undefined ? t.owned : (t.type==='floor'),
        reinforced: !!t.reinforced,
        queuedRoom: t.queuedRoom || null,
        natural: !!t.natural,
        discovered: !!t.discovered,
        seen: !!t.seen,
        lairOwner: t.lairOwner!==undefined ? t.lairOwner : null,
        reserved:null
      })));
      const imps=data.imps.map(i=> restoreStats(applySpecies({ id:i.id, scars:i.scars||0, x:i.x, y:i.y, state:'idle', task:null, path:[], digTile:null, wallTile:null, claimTile:null, buildTile:null, feedTile:null, digRequired:null, digProgress:0, carrying:!!i.carrying, targetPile:null, targetStorage:null, waterStep:0,
        name: i.name || IMP_NAMES[randInt(0,IMP_NAMES.length-1)], flavor: i.flavor || IMP_FLAVORS[randInt(0,IMP_FLAVORS.length-1)],
        level: i.level||1, xp: i.xp||0 }, 'imp'), i));
      const creatures=(data.creatures||[]).map(c=>{
        if(c.kind==='fly'){
          const fly=restoreStats(createCreature('fly', c.x, c.y, { id:c.id }), c);
          if(c.hp!==undefined) fly.hp=c.hp;
          if(c.maxHp!==undefined) fly.maxHp=c.maxHp;
          if(c.level!==undefined) fly.level=c.level;
          if(c.hunger!==undefined) fly.hunger=c.hunger;
          if(c.xp!==undefined) fly.xp=c.xp;
          if(c.energy!==undefined) fly.energy=c.energy;
          return fly;
        }
        if(c.kind==='warlock'){
          const w=restoreStats(createCreature('warlock', c.x, c.y, { id:c.id }), c);
          if(c.hp!==undefined) w.hp=c.hp;
          if(c.maxHp!==undefined) w.maxHp=c.maxHp;
          if(c.level!==undefined) w.level=c.level;
          if(c.hunger!==undefined) w.hunger=c.hunger;
          if(c.energy!==undefined) w.energy=c.energy;
          if(c.happiness!==undefined) w.happiness=c.happiness;
          if(c.earnedWage!==undefined) w.earnedWage=c.earnedWage;
          if(c.owedWages!==undefined) w.owedWages=c.owedWages;
          if(c.xp!==undefined) w.xp=c.xp;
          if(c.workLog) w.workLog=c.workLog;
          if(c.lastPayslip) w.lastPayslip=c.lastPayslip;
          if(c.name) w.name=c.name;
          return w;
        }
        if(HERO_KINDS.includes(c.kind)){
          const h=restoreStats(createHero(c.kind, c.x, c.y, c.id), c);
          if(c.level!==undefined) h.level=c.level;
          if(c.xp!==undefined) h.xp=c.xp;
          if(c.name) h.name=c.name;
          h.maxHp=statMaxHp(h);
          if(c.hp!==undefined) h.hp=Math.min(c.hp, h.maxHp);
          return h;
        }
        if(c.kind==='beetle' || c.kind==='hound'){
          const n = restoreStats(createCreature(c.kind, c.x, c.y, { id:c.id }), c);
          if(c.hp!==undefined) n.hp=c.hp;
          if(c.maxHp!==undefined) n.maxHp=c.maxHp;
          if(c.level!==undefined) n.level=c.level;
          if(c.xp!==undefined) n.xp=c.xp;
          if(c.faction) n.faction=c.faction;
          if(c.hunger!==undefined) n.hunger=c.hunger;
          if(c.energy!==undefined) n.energy=c.energy;
          return n;
        }
        if(SPECIES[c.kind]){       // every other kind (the horde, the Dungeon Lord, bosses): its saved values were in the save, the old reader dropped them
          const n=restoreStats(HORDE_KINDS.has(c.kind)||BEAST_KINDS.has(c.kind) ? createHorde(c.kind,c.x,c.y) : applySpecies({ id:c.id, x:c.x, y:c.y, state:'wandering', path:[], held:false }, c.kind), c);
          n.id=c.id;
          ['level','xp','hunger','energy','happiness','earnedWage','owedWages','workLog','lastPayslip','name'].forEach(k=>{ if(c[k]!==undefined && c[k]!==null) n[k]=c[k]; });
          n.maxHp=statMaxHp(n); if(c.hp!==undefined) n.hp=Math.min(c.hp, n.maxHp);
          return n;
        }
        return { id:c.id, kind:c.kind, x:c.x, y:c.y, state:'wandering', path:[] };
      });
      creatures.forEach((c,i)=>{ const d=data.creatures[i]||{}; ['captive','dormant','siteGuard','roam','home','isBoss','imprisoned'].forEach(k=>{ if(d[k]!=null) c[k]=d[k]; }); if(d.faction) c.faction=d.faction; if(c.faction==='neutral') c.neutral=true; });       // the neutral, prisoners and sleepers of the sites
      // Creatures that already had a bed of their own are linked to it again instead of looking anew
      for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
        const owner=grid[y][x].lairOwner;
        if(owner==null) continue;
        const owned=creatures.find(c=>c.id===owner);
        if(owned){ owned.lairTile={x,y}; owned.state='wandering'; }
        else grid[y][x].lairOwner=null; // verwaister Eintrag, Kreatur existiert nicht mehr
      }
      impIdCounter=data.impIdCounter || imps.length;
      creatureIdCounter=data.creatureIdCounter || creatures.length;
      chickenIdCounter=data.chickenIdCounter || 0;
      eventIdCounter=data.eventIdCounter || 0;
      const hatcheries={};
      Object.entries(data.hatcheries||{}).forEach(([k,v])=>{
        hatcheries[k]={ feedTimer: v.feedTimer!==undefined?v.feedTimer:HATCHERY_FEED_INTERVAL, chickens: v.chickens||[], feed: v.feed||[], reservedBy:null };
        if(data.allowCorpseFeeding===false) hatcheries[k].noCorpses=true;       // (the old switch for the whole dungeon: now each hatchery's own)
      });
      const corpses=(data.corpses||[]).map(c=>({ id:c.id, x:c.x, y:c.y, decayTimer: c.decayTimer!==undefined?c.decayTimer:CORPSE_DECAY_TICKS, reservedBy:null }));
      corpseIdCounter=data.corpseIdCounter || corpses.length;
      state={ grid, imps, creatures, gold:data.gold||0, eventLog: data.eventLog || [], flySpawnTimer: data.flySpawnTimer || randInt(30,60), hatcheries, tickCount: data.tickCount || 0, paydayTimer: data.paydayTimer || PAYDAY_INTERVAL, corpses, libraryBooks: data.libraryBooks || {}, warlockSpawnTimer: data.warlockSpawnTimer || randInt(40,70), looseItems: (data.looseItems||[]).map(it=>({...it, reservedBy:null})), effects:[], researchExhaustedLogged: !!data.researchExhaustedLogged, ore: data.ore||0, iron: data.iron||0, storageFilters: data.storageFilters||{}, banners: data.banners||null, kindsSeen: data.kindsSeen||{}, sites: data.sites||[], studies: data.studies||{}, taverns: data.taverns||{}, baths: data.baths||{}, prisonFed: data.prisonFed||{}, storageWarnings:{}, forges: data.forges||{}, arenas:{}, beetleSpawnTimer: data.beetleSpawnTimer||randInt(80,140), houndSpawnTimer: data.houndSpawnTimer||randInt(90,160), war: Object.assign(newWar(), data.war||{}),
        smelters: Object.fromEntries(Object.entries(data.smelters||{}).map(([k,v])=>[k,{...v, workers:{bellows:[], anvil:[], bench:[]}}])) };
      { const th=tilesOfRoom('throne'); if(th.length) throneAt={ x:th[Math.floor(th.length/2)].x, y:th[Math.floor(th.length/2)].y }; }       // (not saved: found again from the map)
      return true;
    }
  }catch(e){ console.error('Spielstand konnte nicht geladen werden, das Level beginnt neu.', e); }
  return false;
}

