// Dungeon Lord, the level game: the map: neighbours, walking, the fog of war, the search for ways, dig jobs, rooms and storage.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function neighbors(x,y){
  return [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([nx,ny])=>nx>=0&&nx<WORLD_COLS&&ny>=0&&ny<WORLD_ROWS);
}
const walkableTile=t=> t.type==='floor' || (t.type==='water' && (!t.lava || t.room==='bridge'));       // lava stops everyone but a bridge
function isWalkable(x,y){ return walkableTile(state.grid[y][x]); }
function isDiggable(t){ return t.type==='rock' && !(t.reinforced && t.wallOwner==='good'); }       // the good side's own reinforced walls are not the player's to mark
// ===== Fog of war =====
// Everything starts black. Conquered ground (radius 2) and the player's own units (radius 3) light up what is around them;
// what was seen stays drawn, but the enemy is only shown while it stands in light right now.
const FOG_TILE_RADIUS=2, FOG_UNIT_RADIUS=3;
function updateFog(){
  if(!state) return;
  const g=state.grid, N=WORLD_COLS*WORLD_ROWS;
  if(!state.vis || state.vis.length!==N) state.vis=new Uint8Array(N);
  const vis=state.vis; vis.fill(0);
  const see=(cx,cy,r)=>{ for(let y=Math.max(0,cy-r);y<=Math.min(WORLD_ROWS-1,cy+r);y++) for(let x=Math.max(0,cx-r);x<=Math.min(WORLD_COLS-1,cx+r);x++){ vis[y*WORLD_COLS+x]=1; g[y][x].seen=true; } };
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.type==='floor'&&t.owned) see(x,y,FOG_TILE_RADIUS); }
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.room==='portal'||t.room==='entrance'){ t.seen=true; vis[y*WORLD_COLS+x]=1; } }   // the way in is always in plain sight
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.type==='rock'&&t.gold) t.seen=true; }       // gold veins glitter through the dark: always seen (user, November 2026)
  state.imps.forEach(i=>see(Math.round(i.x),Math.round(i.y),FOG_UNIT_RADIUS));
  state.creatures.forEach(c=>{ if(factionOf(c)==='evil') see(Math.round(c.x),Math.round(c.y),FOG_UNIT_RADIUS); });
  // the good side sees for itself (seenGood): its units around them, its ground around it, the portal; its banner may only go where it has seen
  const seeG=(cx,cy,r)=>{ for(let y=Math.max(0,cy-r);y<=Math.min(WORLD_ROWS-1,cy+r);y++) for(let x=Math.max(0,cx-r);x<=Math.min(WORLD_COLS-1,cx+r);x++) g[y][x].seenGood=true; };
  state.creatures.forEach(c=>{ if(c.faction==='good'&&!c.unconscious&&!c.removed) seeG(Math.round(c.x),Math.round(c.y),FOG_UNIT_RADIUS); });
  if(state.tickCount%10===0) for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.type==='floor'&&(t.enemy||t.goodRoom||t.room==='portal')&&!t.owned) seeG(x,y,FOG_TILE_RADIUS); }
  // A cave that still looks like rock must not hide a body walking in it: a creature standing in a lit, undiscovered cave tile, or any
  // player unit or owned floor right next to one, reveals that cave (the whole connected cave, as when you dig into it).
  const near=[]; state.imps.forEach(i=>near.push([Math.round(i.x),Math.round(i.y)])); state.creatures.forEach(c=>{ if(factionOf(c)==='evil') near.push([Math.round(c.x),Math.round(c.y)]); });
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=g[y][x]; if(t.type==='floor'&&t.owned) near.push([x,y]); }
  const reveal=(x,y)=>{ if(x<0||y<0||x>=WORLD_COLS||y>=WORLD_ROWS) return;  if(hiddenCave(x,y)) markCaveDiscovered(x,y); };
  near.forEach(([x,y])=>{ reveal(x,y); reveal(x+1,y); reveal(x-1,y); reveal(x,y+1); reveal(x,y-1); });
  state.creatures.forEach(c=>{ if(c.faction==='good' && vis[Math.round(c.y)*WORLD_COLS+Math.round(c.x)]) reveal(Math.round(c.x),Math.round(c.y)); });
}
let debugNoFog=false;
function fogSeen(t){ return t.seen || debugNoFog; }
// true while something at tile position (x,y) must not be drawn; centered: x,y already point at a tile centre (particles, stains)
function fogHidden(x,y,centered,enemy){
  if(!state) return false;
  const tx=centered?Math.floor(x):Math.round(x), ty=centered?Math.floor(y):Math.round(y);
  if(tx<0||ty<0||tx>=WORLD_COLS||ty>=WORLD_ROWS) return false;
  if(!fogSeen(state.grid[ty][tx])) return true;
  return !!enemy && !!state.vis && !state.vis[ty*WORLD_COLS+tx];
}

function isHidden(x,y){
  // Rock and gold are no secret: seen from the start and markable. Only undiscovered natural caves (open ground already) stay disguised as rock until
  // one digs next to them; their water too (user, November 2026: "I see a cave with water through the wall")
  const t=state.grid[y][x];
  if(t.owned) return false;
  if(t.type==='water') return !t.discovered && t.room!=='bridge' && !t.lava;
  return t.natural && !t.discovered;
}
// what the player cannot see as what it is, and so takes a dig mark for the look (a mark on it must not leave a telling gap): a hidden cave, or open
// ground under the fog (user, December 2026: a straight line of marks showed the village's tunnels by its gaps)
const disguised=(x,y)=>{ const t=state.grid[y][x]; return isHidden(x,y) || (!fogSeen(t) && !t.owned && t.type!=='rock' && t.type!=='bedrock'); };
// a tile of a cave nobody has found yet (its floor or its water)
const hiddenCave=(x,y)=>inBounds(x,y)&&(state.grid[y][x].type==='floor'||state.grid[y][x].type==='water')&&isHidden(x,y);

// The search for the nearest tile that passes a test, and the way there (breadth first, four neighbours in the order of neighbors(): right, left,
// down, up). Flat indices and typed arrays reused from call to call instead of "x,y" strings, a Set and an object (code review, December 2026:
// the search was a third of a tick); a search started inside a test gets buffers of its own. The same tiles in the same order as before.
// whether any tile of the map passes a test: asked before a search whose target must pass it. When nothing on the whole map could be the target,
// the search would walk every tile it can reach and find nothing, for every idle imp in every tick (most job searches ended so); a look over
// the tiles costs a small part of that, and the answer is the same
function anyTile(test){ for(const row of state.grid) for(const t of row) if(test(t)) return true; return false; }
const BFS_BUF=[];
let bfsDepth=0;
// opts: avoidWater, fly (crosses water and lava), within(x,y) (only these tiles are stepped on: a leash, offLeash in game/03-combat.js)
function bfsFind(sx,sy,targetTest,opts){
  const avoidWater = opts && opts.avoidWater, fly = opts && opts.fly, within = opts && opts.within;
  if(!isWalkable(sx,sy) && !fly) return null;
  if(targetTest(sx,sy)) return { target:{x:sx,y:sy}, path:[] };
  const W=WORLD_COLS, H=WORLD_ROWS, N=W*H, g=state.grid;
  let B=BFS_BUF[bfsDepth];
  if(!B || B.mark.length!==N){ B=BFS_BUF[bfsDepth]={ mark:new Uint32Array(N), from:new Int32Array(N), queue:new Int32Array(N), stamp:0 }; }
  if(++B.stamp>=0xFFFFFFFF){ B.mark.fill(0); B.stamp=1; }
  const mark=B.mark, from=B.from, queue=B.queue, stamp=B.stamp;
  const passable=(x,y)=>{ const t=g[y][x]; return (walkableTile(t) || (fly && t.type==='water')) && !(avoidWater && t.type==='water') && (!within || within(x,y)); };   // flyers cross water and lava
  const start=sy*W+sx; mark[start]=stamp;
  let head=0, tail=0; queue[tail++]=start;
  bfsDepth++;
  try{
    while(head<tail){
      const k=queue[head++], x=k%W, y=(k-x)/W;
      for(let d=0;d<4;d++){
        const nx= d===0 ? x+1 : d===1 ? x-1 : x, ny= d===2 ? y+1 : d===3 ? y-1 : y;
        if(nx<0||nx>=W||ny<0||ny>=H) continue;
        const nk=ny*W+nx;
        if(mark[nk]===stamp || !passable(nx,ny)) continue;
        mark[nk]=stamp; from[nk]=k;
        if(targetTest(nx,ny)){
          const path=[]; for(let c=nk; c!==start; c=from[c]){ const cx=c%W; path.push({ x:cx, y:(c-cx)/W }); }
          path.reverse();
          return { target:{x:nx,y:ny}, path };
        }
        queue[tail++]=nk;
      }
    }
  } finally { bfsDepth--; }
  return null;
}

// gem: whether a marked diamond field counts (user, November 2026: it never runs dry, so it is the lowest dig: after building and claiming)
function findDigJob(imp,gem){
  // Keine Reservierung mehr: Arbeitspunkte liegen an der Wand, mehrere Imps
  // may work at it together. Only the place to stand must be free.
  // the Dungeon Lord (who stands about wherever the player leaves him) never blocks a place to work from: the imp simply stands next to him
  // the tiles someone else stands on, once per search (it was a look over every creature and imp for every tile the search passed)
  const W=WORLD_COLS, taken=new Set();
  for(const o of state.creatures) if(o!==imp && o.kind!=='dungeonlord' && !o.held) taken.add(o.y*W+o.x);
  for(const o of state.imps) if(o!==imp && !o.held) taken.add(o.y*W+o.x);
  const test=(x,y)=>{
    if(taken.has(y*W+x)) return false;
    return neighbors(x,y).some(([nx,ny])=>{
      const t=state.grid[ny][nx];
      return isDiggable(t) && t.marked && (gem || !t.gem);
    });
  };
  const res=bfsFind(imp.x,imp.y,test);
  if(!res) return null;
  const {x:fx,y:fy}=res.target;
  const dig=neighbors(fx,fy).find(([nx,ny])=>{
    const t=state.grid[ny][nx]; return isDiggable(t)&&t.marked&&(gem||!t.gem);
  });
  if(!dig) return null;
  if(senseHollow(imp,dig[0],dig[1])) return null;
  return { standTile:res.target, path:res.path, digTile:{x:dig[0],y:dig[1]} };
}
// Imps are seasoned diggers (user, November 2026, as when one digs towards water in a fortress of dwarves): before the last wall to a hollow nobody has
// found yet, an imp hears it and stops. The marks on the rock along that hollow are taken away and the player is told; marking there again breaks
// through (t.breakIn). The hollow itself stays unseen until someone opens it.
function senseHollow(imp,x,y){
  const t=state.grid[y][x];
  if(t.breakIn||!neighbors(x,y).some(([nx,ny])=>hiddenCave(nx,ny))) return false;
  let n=0;
  for(let yy=0;yy<WORLD_ROWS;yy++) for(let xx=0;xx<WORLD_COLS;xx++){ const q=state.grid[yy][xx];
    if(q.marked&&!q.breakIn&&neighbors(xx,yy).some(([nx,ny])=>hiddenCave(nx,ny))){ q.marked=false; q.caveSensed=true; if(q.reserved!==null){ q.reserved=null; } n++; } }
  state.imps.forEach(o=>{ if(o.digTile&&!state.grid[o.digTile.y][o.digTile.x].marked) resetImp(o); });
  logEvent(`${actorLabel(imp)} hört einen Hohlraum hinter der Wand und hört auf zu graben. Markiert die Stelle erneut, um durchzubrechen.`, x, y);
  for(let yy=0;yy<WORLD_ROWS;yy++) for(let xx=0;xx<WORLD_COLS;xx++){ const q=state.grid[yy][xx]; if(q.fakeMarked&&isHidden(xx,yy)) q.fakeMarked=false; }       // (the disguised marks go too: no gap may show the hollow's shape)
  return n>0;
}
let roomsMemo=null;      // set by the Ludus hub while it draws another map: those rooms instead of the level's
// The rooms (connected tiles of one kind of room) change only when a tile's room changes. They are worked out once per tick and per map, and at
// once again when a room is built, taken or torn down (roomsChanged, called where t.room is set). roomIndex maps a tile to its room.
// (Before: a flood fill over the whole map on each of dozens of calls per tick, 43 % of a tick in the test scene.)
let roomsCache=null, roomsCacheGrid=null, roomsCacheTick=-1, roomIndex=null;
function roomsChanged(){ roomsCache=null; }
function computeRooms(){
  if(roomsMemo) return roomsMemo;
  if(!roomsCache || roomsCacheGrid!==state.grid || roomsCacheTick!==state.tickCount){
    const out=computeRoomsRaw(true); roomsCache=out.rooms; roomIndex=out.index; roomsCacheGrid=state.grid; roomsCacheTick=state.tickCount;
  }
  return roomsCache;
}
// the room of this kind (or of any kind, type omitted) that holds tile (x,y), or null
function roomAt(x,y,type){
  if(x<0||y<0||x>=WORLD_COLS||y>=WORLD_ROWS) return null;
  if(roomsMemo){ const r=roomsMemo.find(r=>r.tiles.some(t=>t.x===x&&t.y===y)); return r&&(!type||r.type===type)?r:null; }
  const rooms=computeRooms(), i=roomIndex[y*WORLD_COLS+x], r=i>=0?rooms[i]:null;
  return r&&(!type||r.type===type)?r:null;
}
function computeRoomsRaw(withIndex){
  const W=WORLD_COLS, H=WORLD_ROWS, g=state.grid, index=new Int32Array(W*H).fill(-1), queue=new Int32Array(W*H);
  const rooms=[];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const t=g[y][x];
    if(!t.room || index[y*W+x]>=0) continue;
    const type=t.room, id=rooms.length, tiles=[]; let head=0, tail=0;
    queue[tail++]=y*W+x; index[y*W+x]=id;
    while(head<tail){
      const k=queue[head++], cx=k%W, cy=(k-cx)/W; tiles.push({x:cx,y:cy});
      if(cx+1<W && index[k+1]<0 && g[cy][cx+1].room===type){ index[k+1]=id; queue[tail++]=k+1; }
      if(cx>0 && index[k-1]<0 && g[cy][cx-1].room===type){ index[k-1]=id; queue[tail++]=k-1; }
      if(cy+1<H && index[k+W]<0 && g[cy+1][cx].room===type){ index[k+W]=id; queue[tail++]=k+W; }
      if(cy>0 && index[k-W]<0 && g[cy-1][cx].room===type){ index[k-W]=id; queue[tail++]=k-W; }
    }
    rooms.push({type,tiles});
  }
  return withIndex ? { rooms, index } : rooms;
}
// Was darf in diesem Lager liegen? Standard: alles.
const STORAGE_GOODS=[
  { id:'gold', label:'Gold', icon:'🪙' },
  { id:'ore',  label:'Erz',  icon:'🪨' },
  { id:'iron', label:'Eisen', icon:'🧱' }
];

function storageKey(room){
  const a=roomAnchor(room);
  return a.x+','+a.y;
}

function storageFilter(room){
  const key=storageKey(room);
  if(!state.storageFilters[key]) state.storageFilters[key]={ gold:true, ore:true, iron:true };
  return state.storageFilters[key];
}

function storageAccepts(room, goodId){
  return !!storageFilter(room)[goodId];
}

// Einheitliches Drei-Stufen-System fuer alle Raeume:
// 1 = funktionstuechtig, 2 = mindestens 9 Kacheln, 3 = 9 Kacheln UND groesstenteils verstaerkt
// A tile counts as a doorway if walkable ground outside the room lies behind it.
// Solche Kacheln bleiben frei, damit Moebel keine Eingaenge blockieren.
function doorwayTiles(room){
  const inRoom=new Set(room.tiles.map(t=>t.x+','+t.y));
  return new Set(room.tiles.filter(t=>
    neighbors(t.x,t.y).some(([nx,ny])=>{
      if(inRoom.has(nx+','+ny)) return false;
      const nt=state.grid[ny][nx];
      return nt && nt.type==='floor';
    })
  ).map(t=>t.x+','+t.y));
}

// Filters furniture spots that would block a doorway, with a fallback,
// falls dadurch gar nichts uebrig bliebe.
function avoidDoorways(room, spots){
  const doors=doorwayTiles(room);
  const free=spots.filter(t=> !doors.has(t.x+','+t.y));
  return free.length ? free : spots;
}

function roomTier(room){
  if(room.tiles.length<9) return 1;
  return roomWallReinforcement(room)>=0.9 ? 3 : 2;
}

function storageRoomTier(room){
  if(room.tiles.length<9) return 1; // 🪙 - kleiner als 3x3
  return roomWallReinforcement(room)>=0.9 ? 3 : 2; // 💎 when mostly reinforced, else 💰
}

// The throne room is the Dungeon Lord's hoard (user, November 2026: "every dark lord is glad of gold in his hoard"): it keeps gold, nothing else, before any storeroom
const THRONE_GOLD_CAP=3;
const isGoldStore=t=>!!t&&(t.room==='storage'||t.room==='throne');
function computeStorageSlots(goodId){
  const slots=[];
  if(!goodId||goodId==='gold') computeRooms().filter(r=>r.type==='throne').forEach(room=>{
    room.tiles.slice().sort((a,b)=> a.y-b.y || a.x-b.x).forEach(t=> slots.push({ x:t.x, y:t.y, cap:THRONE_GOLD_CAP, room, hoard:true }));
  });
  computeRooms().filter(r=>r.type==='storage').forEach(room=>{
    if(goodId && !storageAccepts(room, goodId)) return;
    const tier=storageRoomTier(room);
    const sorted=room.tiles.slice().sort((a,b)=> a.y-b.y || a.x-b.x);
    sorted.forEach(t=> slots.push({x:t.x, y:t.y, cap:tier, room}));
  });
  return slots;
}

// Does a smelter need supplies? Imps fetch ore from the store.
function findSmelterSupplyJob(imp){
  if((state.ore||0)<=0) return null;
  for(const room of activeSmelters()){
    const s=getSmelter(room);
    const need=Math.max(SMELTER_ORE_TARGET, smelterBatch(room));
    if(s.ore>=need) continue;
    const st=smelterStations(room);
    if(!st) continue;
    const res=bfsFindBeside(imp, (x,y)=> x===st.kiln.x && y===st.kiln.y);
    if(res) return { path:res.path, target:st.kiln, key:smelterKey(room) };
  }
  return null;
}

// Fertige Barren wollen ins Lager
function findIronPickupJob(imp){
  if(computeStorageSlots('iron').length===0) return null;
  if(storageFreeSpace('iron')<=0){ warnStorageFull('iron'); return null; }
  clearStorageWarning('iron');
  for(const room of activeSmelters()){
    const s=getSmelter(room);
    if((s.ironReady||0)<=0) continue;
    const st=smelterStations(room);
    if(!st) continue;
    const res=bfsFind(imp.x, imp.y, (x,y)=> x===st.anvil.x && y===st.anvil.y);
    if(res) return { path:res.path, target:st.anvil, key:smelterKey(room) };
  }
  return null;
}

// own: the dungeon's own ore wherever it lies (as findHaulJob)
function findOreHaulJob(imp, own){
  if(computeStorageSlots('ore').length===0) return null;       // no store takes ore
  if(storageFreeSpace('ore')<=0){ warnStorageFull('ore'); return null; }
  clearStorageWarning('ore');
  if(!findStorageTile(imp,'ore')) return null;   // no reachable store: leave the ore lying
  if(!anyTile(t=>t.orePile>0 && t.reserved===null && (!own||t.ownPile))) return null;
  const test=(x,y)=>{ const t=state.grid[y][x]; return t.orePile>0 && t.reserved===null && fogSeen(t) && !enemyGround(t) && (own ? t.ownPile : nearHome(x,y)); };
  const res=bfsFind(imp.x,imp.y,test);
  if(!res) return null;
  return { path:res.path, pileTile:res.target };
}

// the enemy's ground: their rooms, the floor they hold, their portal and their halls (the king's hoard is taken only once its floor is conquered)
const enemyGround=t=>!t.owned&&!!(t.goodRoom||t.enemy||t.room==='portal'||t.hoard||t.castle||t.grove);
// Gold to fetch: on own or neutral ground the player has seen, never on the enemy's (user, November 2026), and near home (nearHome); with own,
// the dungeon's own gold instead, wherever it lies: what its imps dug (a vein, a diamond field), what one of them dropped, what the hand put
// down (t.ownPile; the order that freed it took the imps there). Gold dug beyond a cave was left lying for good: in Gamma Moormarket the imps
// mined a vein and a diamond field 55 tiles off, past a river and a cave more than HOME_REACH wide, and 60 units lay there while the treasury
// stood at 4 for 4000 ticks (December 2026, docs/design.md, "Ganze Läufe").
function findHaulJob(imp, own){
  // Only take a pile if the gold can actually be delivered: a store that accepts gold, has room and can be reached.
  // Otherwise the imp picked it up, found nowhere to go, dropped it and picked it up again, forever.
  if(computeStorageSlots('gold').length===0) return null;
  if(storageFreeSpace('gold')<=0) return null;
  if(!findStorageTile(imp,'gold')) return null;
  if(!anyTile(t=>t.goldPile && t.reserved===null && (!own||t.ownPile))) return null;
  const test=(x,y)=>{ const t=state.grid[y][x]; return t.goldPile && t.reserved===null && fogSeen(t) && !enemyGround(t) && (own ? t.ownPile : nearHome(x,y)); };
  const res=bfsFind(imp.x,imp.y,test);
  if(!res) return null;
  return { path:res.path, pileTile:res.target };
}
function findStorageTile(imp, goodId){
  const test = goodId
    ? (x,y)=>{
        const t=state.grid[y][x];
        if(goodId==='gold'&&t.room==='throne') return true;       // the hoard
        if(t.room!=='storage') return false;
        const room=roomAt(x,y,'storage');
        return room && storageAccepts(room, goodId);
      }
    : (x,y)=> state.grid[y][x].room==='storage';
  return bfsFind(imp.x,imp.y,test);
}

// How much room is left for a certain good?
function storageFreeSpace(goodId){
  const slots=computeStorageSlots(goodId);
  const capacity=slots.reduce((s,sl)=>s+sl.cap,0);
  // Other goods already take tiles: reckon roughly over the whole use
  const stored = goodId==='gold' ? (state.gold||0) : goodId==='ore' ? (state.ore||0) : (state.iron||0);
  const others = ['gold','ore','iron'].filter(g=>g!==goodId)
    .reduce((n,g)=> n + (g==='gold' ? (state.gold||0) : g==='ore' ? (state.ore||0) : (state.iron||0)), 0);
  const totalCap=computeStorageSlots().reduce((s,sl)=>s+sl.cap,0);
  return Math.min(capacity-stored, totalCap-stored-others);
}

// Reports once that there is no room left (not anew each tick)
function warnStorageFull(goodId){
  const key='full_'+goodId;
  if(state.storageWarnings && state.storageWarnings[key]) return;
  state.storageWarnings=state.storageWarnings||{};
  state.storageWarnings[key]=true;
  const names={gold:'Gold', ore:'Erz', iron:'Eisen'};
  const throne=(()=>{ for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++) if(state.grid[y][x].room==='throne') return {x,y}; return {x:2,y:2}; })();
  if(!computeStorageSlots(goodId).length) logEvent(`Kein Lager nimmt ${names[goodId]||goodId} an — baut einen Lagerraum.`, throne.x, throne.y);       // (none at all is not full)
  else logEvent(`Euer Lager ist voll - ${names[goodId]||goodId} kann nicht mehr eingelagert werden!`, throne.x, throne.y);
}

function clearStorageWarning(goodId){
  if(state.storageWarnings) delete state.storageWarnings['full_'+goodId];
}
function findClaimJob(imp){
  const test=(x,y)=>{
    const t=state.grid[y][x];
    if(t.type!=='floor' || t.owned || t.reserved!==null) return false;
    return neighbors(x,y).some(([nx,ny])=> state.grid[ny][nx].owned);
  };
  return bfsFind(imp.x,imp.y,test);
}
function findBuildJob(imp){
  if(!anyTile(t=>t.queuedRoom && t.owned && !t.room && t.reserved===null)) return null;
  const test=(x,y)=>{
    const t=state.grid[y][x];
    return !!t.queuedRoom && t.owned && !t.room && t.reserved===null;
  };
  return bfsFind(imp.x,imp.y,test);
}
function findBuildBridgeJob(imp){
  if(!anyTile(t=>t.queuedRoom==='bridge' && t.type==='water' && t.reserved===null)) return null;
  const test=(x,y)=>{
    const t=state.grid[y][x];
    return t.queuedRoom==='bridge' && t.type==='water' && t.reserved===null;
  };
  return bfsFind(imp.x,imp.y,test);
}
function findReinforceJob(imp){
  const test=(x,y)=>{
    if(!state.grid[y][x].owned) return false;
    return neighbors(x,y).some(([nx,ny])=>{
      const t=state.grid[ny][nx];
      return isDiggable(t) && !t.gold && !t.reinforced && !t.marked && t.reserved===null;
    });
  };
  const res=bfsFind(imp.x,imp.y,test);
  if(!res) return null;
  const {x:fx,y:fy}=res.target;
  const wall=neighbors(fx,fy).find(([nx,ny])=>{
    const t=state.grid[ny][nx];
    return isDiggable(t) && !t.gold && !t.reinforced && !t.marked && t.reserved===null;
  });
  return { path:res.path, wallTile:{x:wall[0], y:wall[1]} };
}
function anyReinforceableExists(){
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    const t=state.grid[y][x];
    if(t.type==='floor' && t.owned){
      if(neighbors(x,y).some(([nx,ny])=>{
        const nt=state.grid[ny][nx];
        return isDiggable(nt) && !nt.gold && !nt.reinforced && !nt.marked;
      })) return true;
    }
  }
  return false;
}

function roomAnchor(room){
  const sorted=room.tiles.slice().sort((a,b)=> a.y-b.y || a.x-b.x);
  return sorted[Math.floor(sorted.length/2)];
}

