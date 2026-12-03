// Dungeon Lord, the level game: the state, random numbers, storage, room types and research topics, colours and the basic constants.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
let state=null;        // the level being played (or an arena match): everything the simulation knows, and all that is saved
// ===== Random numbers (code review, December 2026) =====
// Three streams. The simulation draws from rand(): a stream that lives in the state (state.rng, saved with it), so a saved level plays on the same
// way. While a level is made, rand() draws from the place's seed instead (withRandom in startLevel), so a place always comes out the same. What is
// only for the look (sparks, the jitter of numbers, blinking) keeps Math.random, and so never shifts the simulation. Nothing overrides Math.random
// any more, except the agent mode, which seeds the whole page for its replays (agent.js).
let rngOverride=null, drawing=0;       // drawing: inside draw() or a frame (the developer mode watches that nothing drawn draws from the simulation's stream)
function rand(){
  if(rngOverride) return rngOverride();
  if(drawing && DEV) reportError('rand', new Error('rand() while drawing: the picture would change the simulation (use Math.random for the look)'));
  if(state && typeof state.rng==='number'){
    let t=state.rng=(state.rng+0x6D2B79F5)>>>0;
    t=Math.imul(t^t>>>15,1|t); t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  }
  return Math.random();
}
// a seed from a word (FNV-1a) and a stream from a seed (mulberry32): the place's seed, an item's name, the world map
function hashSeed(str){
  let h=2166136261;
  for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); }
  return h>>>0;
}
function mulberry32(a){
  return function(){
    a|=0; a=a+0x6D2B79F5|0;
    let t=Math.imul(a^a>>>15,1|a);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
// mixes an array in place with the simulation's stream (or the stream rng, a function giving numbers in [0,1)) and returns it (Fisher-Yates). Never
// sort with a random comparator (sort(()=>rand()-0.5)): how often sort asks the comparator is up to the browser, and it asked a different number
// of times depending on what the page had run before, so the same place came out differently (the one non-determinism left, found December 2026;
// ESLint forbids it now). The world map had one too, under another name (its gates' order): Chrome 158 asks three times where Node asks two to
// four, so a seed made a different world in each (found when the game first ran in Node, tools/headless.js).
function shuffle(a,rng){ const r=rng||rand; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
// runs fn with rand() drawing from rng (a function giving numbers in [0,1)), then puts the stream back
function withRandom(rng,fn){ const keep=rngOverride; rngOverride=rng; try{ return fn(); } finally{ rngOverride=keep; } }
let throneAt={ x:2, y:2 };   // centre of the throne room (top-left unless the level was mirrored, see mirrorLevel)
let WORLD_COLS=48, WORLD_ROWS=32;   // set per level by setLevelDims (terrain.js)
const TILE=32;
let VIEW_COLS=22, VIEW_ROWS=14;     // visible tiles; recomputed from the viewport size and zoom
const canvas=document.getElementById('board');
let ctx=canvas.getContext('2d');
const realCtx=ctx, dummyCtx=document.createElement('canvas').getContext('2d');   // 3D mode: draw() runs on the dummy to capture what to draw
let capture=null, view3dOn=false;                                                  // capture: list of things for View3D while it is collecting
const ZOOM_MIN=0.5, ZOOM_MAX=3;
let zoom=1, viewDpr=1;
const STORAGE_KEY='dungeon-lord-v1';
// Developer mode (?dev in the address; every test runs with it): an error in the game stops it where it happened instead of being reported and
// played past (for players the game goes on, which can leave a half-done action behind: a reservation, a half-spent payment).
const DEV=/[?&]dev\b/.test(location.search);
// Where the game keeps its saves: the browser's localStorage behind a small async layer (get, set, delete), so that another store (IndexedDB, a
// file) could stand in later. (Until December 2026 the game used STORE, the store of a Claude artifact, with a stand-in for it.)
const STORE={
  async get(k){ try{ const v=localStorage.getItem(k); return v===null ? null : { value:v }; }catch(e){ return null; } },
  async set(k,v){ try{ localStorage.setItem(k,v); }catch(e){ /* storage blocked: nothing is kept */ } return { value:v }; },
  async delete(k){ try{ localStorage.removeItem(k); }catch(e){ /* storage blocked: nothing is kept */ } return {}; }
};
const SPEED_FACTOR=5;
const PAN_SPEED=14;

// costs per tile (user's room list, December 2026): gold in units of 100, some rooms also metal (iron bars from the store)
const roomCanPay=def=>state.gold>=def.costPerTile && (state.iron||0)>=(def.ironPerTile||0);
const roomPay=def=>{ state.gold-=def.costPerTile; state.iron=(state.iron||0)-(def.ironPerTile||0); };
const roomRefund=def=>{ state.gold+=def.costPerTile; state.iron=(state.iron||0)+(def.ironPerTile||0); };
const roomCostText=def=>(def.costPerTile?gd(def.costPerTile):(def.ironPerTile?'':'frei'))+(def.ironPerTile?(def.costPerTile?' + ':'')+def.ironPerTile+' Metall':'');
const ROOM_TYPES={
  throne:    { label:'Thronsaal',   costPerTile:0, color:'#4a1f3d', icon:null },
  entrance:  { label:'Eingang',     costPerTile:0, color:'#2f4d2f', icon:null },
  storage:   { label:'Lagerraum',   costPerTile:0, color:'#5c4a2e', icon:null },
  dormitory: { label:'Schlafsaal',  costPerTile:0, color:'#3a2e52', icon:null },
  library:   { label:'Bibliothek',  costPerTile:1, color:'#243b52', icon:null },
  hatchery:  { label:'Hühnerfarm',  costPerTile:1, color:'#5a5424', icon:null },
  bridge:    { label:'Brücke',      costPerTile:1, color:'#5c4530', icon:null },
  smelter:   { label:'Schmelze',    costPerTile:1, color:'#5c2f24', icon:null },
  forge:     { label:'Schmiede',    costPerTile:2, color:'#4a3520', icon:null },
  arena:     { label:'Arena',       costPerTile:5, color:'#5a2a2a', icon:null },
  prison:    { label:'Gefängnis',   costPerTile:2, ironPerTile:1, color:'#34343c', icon:null },
  armory:    { label:'Rüstkammer',  costPerTile:1, color:'#55504a', icon:null },
  tavern:    { label:'Taverne',     costPerTile:2, color:'#4a3220', icon:null },
  graveyard: { label:'Friedhof',    costPerTile:3, color:'#2e2a20', icon:null },
  guardpost: { label:'Wachposten',  costPerTile:0, color:'#46464e', icon:null },
  training:  { label:'Trainingskammer', costPerTile:3, color:'#6a5a38', icon:null },
  bathhouse: { label:'Badehaus',    costPerTile:4, color:'#3a5f6a', icon:null },
  temple:    { label:'Tempel',      costPerTile:5, color:'#7a766e', icon:null },
  portal:    { label:'Weltportal',  costPerTile:0, color:'#5a1a1a', icon:null }
};

// Research topics: each has a condition (trigger) a warlock must discover in the dungeon
// to get the idea for it. Open for future rooms and spells.
const RESEARCH_TOPICS=[
  { id:'bridge', label:'Brücke', unlocksRoom:'bridge', trigger:(x,y)=> state.grid[y][x].type==='water' },
  // The idea of the smelter comes from the sight of ore in the store
  { id:'smelter', label:'Schmelze', unlocksRoom:'smelter',
    trigger:(x,y)=> (state.storageContents||[]).some(s=>s.x===x && s.y===y && s.goodId==='ore') },
  // The sight of finished iron bars brings the idea of the forge
  { id:'forge', label:'Schmiede', unlocksRoom:'forge',
    trigger:(x,y)=> (state.storageContents||[]).some(s=>s.x===x && s.y===y && s.goodId==='iron') },
  // The sight of a fallen hero gives the idea of a prison
  // each idea comes from seeing a reason for the room
  { id:'armory', label:'Rüstkammer', unlocksRoom:'armory', trigger:(x,y)=> state.looseItems.some(it=>it.kind==='equipment' && it.x===x && it.y===y) },
  // a room may need several things studied (user's room list, December 2026): parts, each with a count of different objects; trigger gives the
  // studied object's key (one object counts once)
  { id:'graveyard', label:'Friedhof', unlocksRoom:'graveyard', parts:[ { id:'corpse', label:'Leichen', n:5, trigger:(x,y)=>keyOfCorpseAt(x,y,()=>true) } ] },
  { id:'tavern', label:'Taverne', unlocksRoom:'tavern', parts:[
    { id:'unhappy', label:'unzufriedene Kreatur', n:1, trigger:(x,y)=>keyOfCreatureAt(x,y,c=>c.faction==='evil' && c.category==='humanoid' && c.happiness!==undefined && c.happiness<45) },
    { id:'chicken', label:'Huhn', n:1, trigger:(x,y)=>keyOfChickenAt(x,y) } ] },
  { id:'training', label:'Trainingskammer', unlocksRoom:'training', parts:[ { id:'warrior', label:'Krieger der Horde', n:2, trigger:(x,y)=>keyOfCreatureAt(x,y,c=>c.faction==='evil' && WARRIOR_KINDS.has(c.kind)) } ] },
  { id:'arena', label:'Arena', unlocksRoom:'arena', parts:[ { id:'infight', label:'von Verbündeten Erschlagene', n:1, trigger:(x,y)=>keyOfCorpseAt(x,y,c=>c.byAlly) } ] },
  { id:'temple', label:'Tempel', unlocksRoom:'temple', trigger:(x,y)=> state.creatures.some(c=>c.faction==='evil' && c.loyalty!==undefined && c.loyalty<55 && Math.round(c.x)===x && Math.round(c.y)===y) },
  { id:'bathhouse', label:'Badehaus', unlocksRoom:'bathhouse', parts:[
    { id:'temple', label:'Tempel', n:1, trigger:(x,y)=>state.grid[y][x].room==='temple'?'temple':null },
    { id:'smelter', label:'Schmelze', n:1, trigger:(x,y)=>state.grid[y][x].room==='smelter'?'smelter':null },
    { id:'unhappy', label:'unzufriedene Kreatur', n:1, trigger:(x,y)=>keyOfCreatureAt(x,y,c=>c.faction==='evil' && c.happiness!==undefined && c.happiness<45) } ] },
  { id:'guardpost', label:'Wachposten', unlocksRoom:'guardpost', parts:[ { id:'armed', label:'Kreatur mit Waffe und Rüstung', n:1, trigger:(x,y)=>keyOfCreatureAt(x,y,c=>c.faction==='evil' && hasWeaponAndArmor(c)) } ] },
  { id:'prison', label:'Gefängnis', unlocksRoom:'prison',
    trigger:(x,y)=> state.creatures.some(c=>c.unconscious && c.faction==='good' && c.kind!=='dungeonlord' && Math.round(c.x)===x && Math.round(c.y)===y) }
];

const WARRIOR_KINDS=new Set(['ork','troll','darkknight','werewolf','demon','dungeonlord','skeleton','barbarian','knight']);       // who counts as a warrior for the training room's idea
const keyOfCreatureAt=(x,y,f)=>{ const c=state.creatures.find(c=>Math.round(c.x)===x && Math.round(c.y)===y && !c.unconscious && f(c)); return c?'k'+c.id:null; };
const keyOfCorpseAt=(x,y,f)=>{ const c=state.corpses.find(c=>c.x===x && c.y===y && f(c)); return c?'c'+c.id:null; };
const keyOfChickenAt=(x,y)=>{ for(const h of Object.values(state.hatcheries||{})) for(const ch of h.chickens||[]) if(ch.x===x && ch.y===y) return 'h'+ch.id; return null; };
const hasWeaponAndArmor=c=>{ const ds=(c.inventory||[]).map(instDef).filter(Boolean); return ds.some(d=>d.type==='weapon') && ds.some(d=>d.type==='armor'); };
const topicParts=t=>t.parts||[{ id:'seen', label:t.label, n:1, trigger:(x,y)=>t.trigger(x,y)?x+','+y:null }];
const topicStudied=(t,p)=>((state.studies||{})[t.id]||{})[p.id]||[];
// the key of something on this tile a scholar could still study for the topic (a part not yet complete, an object not yet counted), or null
function topicKeyAt(t,x,y){
  for(const p of topicParts(t)){ const done=topicStudied(t,p); if(done.length>=p.n) continue;
    const k=p.trigger(x,y); if(k && !done.includes(k)) return { part:p.id, key:k }; }
  return null;
}
// a room the player may build: one that needs no idea, or whose book stands in a library
const roomResearched=room=>{ const t=RESEARCH_TOPICS.find(t=>t.unlocksRoom===room); return !t || isTopicUnlocked(t.id); };
function isTopicUnlocked(id){
  return Object.values(state.libraryBooks).some(b=>b.topicId===id);
}

function isTopicClaimed(id){
  return isTopicUnlocked(id) || state.creatures.some(c=>c.kind==='warlock' && c.pendingTopic===id);
}

const COLORS={ rock:'#372c24', goldRock:'#8a6d1f', gemRock:'#6b3fa0', floorNeutral:'#4a4a46', floor:'#6e5a45', mark:'#d4af37', reinforced:'#9db4c9', water:'#2c5570', lava:'#c8461a', crystalRock:'#2f7fa8', bedrock:'#15100c' };
const ORE_ROCK_COLOR='#6b4a32'; // Erzader im Gestein - rostig-braun
// Raw ore is drawn as a little heap of 1-3 lumps (see drawEmojiCluster)
const ORE_EMOJI='🪨';
const ORE_TINT='sepia(0.6) saturate(2.2) hue-rotate(-12deg) brightness(0.95)'; // rostiger Braunton
// Verarbeitetes Erz: derselbe Ziegel, aber eingefaerbt - Eisen, Bronze, Stahlblau
const INGOT_EMOJI='🧱';
const SEAM_COLOR='#b9a487'; // helle Variante des Lagerhaus-Brauns - Multiply zieht Weiss genau hierher
const INGOT_TINTS=[
  'grayscale(0.95) brightness(1.15)',                 // Eisen
  'hue-rotate(-18deg) saturate(1.5) brightness(1.05)',// Bronze
  'hue-rotate(175deg) saturate(0.7) brightness(1.2)'  // Stahl
];

const CORPSE_ICON='☠️'; // Skull and bones: 💀 stays reserved for the later skeleton creature
const STARTER_GOLD=12;       // gold tiles always near the throne (100 gold each)
const GEM_SEAM_COUNT=1; // ein unerschoepfliches Diamantenfeld pro Karte
COLORS.fog=COLORS.rock; // Disguised caves look like plain rock: no visual hint

const FLY_SPEED=2; // Kacheln pro Tick - Fliegen sind deutlich schneller als Imps
const FLY_MIN_DORMITORY=9; // mindestens 3x3, um Fliegen anzulocken
const FLY_MAX_COUNT=4;
const LAIR_CLAIM_TICKS=2*SPEED_FACTOR;

const HUNGER_MAX=100;
const HUNGER_DECAY_INTERVAL=14; // a slow background process as in the original: hunger comes "in the course of work"
const HUNGER_SEEK_THRESHOLD=45; // ab hier sucht die Kreatur aktiv Nahrung
const HUNGER_CRITICAL=15; // ab hier "sehr hungrig und unzufrieden"
const EAT_TICKS=2*SPEED_FACTOR;

const ENERGY_MAX=100;
const ENERGY_DECAY_INTERVAL=4; // a creature loses 1 point of energy every 4 ticks
const ENERGY_SEEK_THRESHOLD=40; // from here on the creature looks for a place to sleep
const ENERGY_CRITICAL=15;
const ENERGY_SLEEP_RECOVERY=3; // energy regained per tick of sleep
const BED_RETRY_TICKS=50; // a tired creature that found no free bed goes about its business this long before it looks again

const HATCHERY_MIN_SIZE=9; // mindestens 3x3, sonst inaktiv
// Arena: here the SHAPE counts, not the area: a ring of seats
// around a pit. Hence its own tiers by edge length.
const ARENA_MIN_EDGE=4;      // Kampfgrube
const ARENA_TIER2_EDGE=5;    // Arena
const ARENA_TIER3_EDGE=6;    // Kolosseum
const ARENA_WAIT_TICKS=240;  // how long a fighter waits for an opponent
const ARENA_CHEER_TICKS=40;  // cheering after the fight

const FORGE_MIN_SIZE=9;
const FORGE_TILES_PER_STATION=9;   // je 9 Kacheln eine Schmiedestation
const FORGE_SWINGS_PER_ITEM=10;    // successful swings for one piece
const FORGE_IRON_COST=1;           // Eisen je Werkstueck
const SHELF_CAPACITY=3;            // Gegenstaende je Ausruestungsregal

const SMELTER_MIN_SIZE=9;
const STATION_CAPACITY=2;      // two creatures can share a station
const HEAT_REQUIRED=6;         // erfolgreiche Blasebalg-Schwuenge bis zur Luppe
const HEAT_WINDOW=12;          // ... die in diesem Zeitfenster erfolgen muessen
const BLOOM_HEAT_TICKS=14;     // so lange bleibt die Luppe warm
const HAMMER_REQUIRED=6;       // hits on the anvil until the bar
const SMELTER_ORE_TARGET=3;    // so viel Roherz halten Imps in der Schmelze vor

const LIBRARY_MIN_SIZE=9; // as in the original Dungeon Keeper: 9 tiles for the first warlock
