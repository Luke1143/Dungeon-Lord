// Dungeon Lord, the level game: occupied tiles, the cost of a step, walking along a way, lairs and food.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Kachelbelegung =====
// Jede Kachel bremst nach dem, was auf ihr liegt - ohne Unterscheidung zwischen
// Gegenstand und Kreatur. Der Malus stapelt mit der Anzahl.
const MOVE_COST_BASE=1;
const MOVE_COST_NEUTRAL=1.3;   // fremder Boden laesst sich zoegerlicher begehen
const MOVE_COST_WATER=3.0;
const MOVE_COST_PER_ITEM=0.35; // je Gegenstand auf der Kachel
const MOVE_COST_PER_BODY=0.5;  // je weiterer Kreatur auf der Kachel
const MOVE_COST_CAP=6;         // niemand bleibt voellig stecken

// Zaehlt alles Gegenstaendliche auf einer Kachel
function clutterOn(x,y){
  const t=state.grid[y][x];
  let n=(t.goldPile||0)+(t.orePile||0);
  if(state.libraryBooks[x+','+y]) n++;
  for(const it of state.looseItems) if(it.x===x && it.y===y) n++;
  for(const co of state.corpses) if(co.x===x && co.y===y) n++;
  return n;
}

// Zaehlt Kreaturen auf einer Kachel (ohne die, die gerade laeuft)
function bodiesOn(x,y,self){
  let n=0;
  for(const o of state.creatures) if(o!==self && !o.held && o.x===x && o.y===y) n++;
  for(const o of state.imps) if(o!==self && !o.held && o.x===x && o.y===y) n++;
  return n;
}

// Was kostet es diese Kreatur, diese Kachel zu betreten?
function tileMoveCost(x,y,entity){
  const t=state.grid[y][x];
  const sp=SPECIES[entity.kind]||{};
  if(sp.immuneToSlow) return MOVE_COST_BASE;   // Golem-Art: unbeirrbar

  let cost=MOVE_COST_BASE;

  if(t.type==='water'){
    if(!sp.ignoresWater) cost=MOVE_COST_WATER;
  } else if(!t.owned){
    cost=MOVE_COST_NEUTRAL;
    if(sp.nervousOnEnemyGround) cost+=MOVE_COST_NEUTRAL; // Hoellenhund wird fahrig
  }

  if(!sp.ignoresClutter)  cost+=clutterOn(x,y)*MOVE_COST_PER_ITEM;
  if(!sp.ignoresCrowding) cost+=bodiesOn(x,y,entity)*MOVE_COST_PER_BODY;

  return Math.min(MOVE_COST_CAP, cost);
}

// Bewegung mit Budget-Konto: erlaubt Bruchteile (0.6 Kacheln/Tick) und Werte ueber 1.
function stepAlong(entity, speedOverride){
  if(entity.rootedTicks>0){ entity.path=[]; return; }          // held fast by roots
  // Pro Aufruf genau 1 - die Tempo-Skalierung steckt bereits in actionCount(),
  // das diese Funktion bei schnellen Kreaturen mehrfach je Tick erreicht.
  const speed = speedOverride!==undefined ? speedOverride : 1;
  entity.moveBudget=(entity.moveBudget||0)+speed;
  while(entity.moveBudget>=1 && entity.path.length){
    const next=entity.path[0];
    const cost=tileMoveCost(next.x, next.y, entity);
    if(entity.moveBudget<cost) break;
    entity.moveBudget-=cost;
    const step=entity.path.shift();
    entity.x=step.x; entity.y=step.y; noteStep(entity,step.x,step.y);
  }
}

// Wie viele Handlungsgelegenheiten hat die Kreatur diesen Tick? Reines Tempo.
// Die Ausholzeit eines Schlags steckt in SWING_COST, nicht hier.
function actionCount(c){
  c.actionBudget=(c.actionBudget||0)+statTempo(c);
  let n=0;
  while(c.actionBudget>=1){ n++; c.actionBudget-=1; }
  return Math.min(n, 3); // Deckel gegen Ausreisser
}

// Wo duerfen Betten stehen? Immer so, dass ein Gang frei bleibt.
function dormitoryLairSpots(room){
  const tier=roomTier(room);
  if(tier===1) return [roomAnchor(room)]; // private Schlafkammer: genau ein Bett
  const minX=Math.min(...room.tiles.map(t=>t.x));
  const minY=Math.min(...room.tiles.map(t=>t.y));
  const rows=room.tiles.filter(t=> (t.y-minY)%2===0);
  const cols=room.tiles.filter(t=> (t.x-minX)%2===0);
  return avoidDoorways(room, rows.length>=cols.length ? rows : cols);
}

function isValidLairSpot(x,y){
  const room=roomAt(x,y,'dormitory');
  if(!room) return false;
  return dormitoryLairSpots(room).some(s=> s.x===x && s.y===y);
}

function findFreeDormitoryTile(entity){
  return bfsFind(entity.x, entity.y, (x,y)=> state.grid[y][x].room==='dormitory' && !state.grid[y][x].lairOwner && isValidLairSpot(x,y));
}

const hasAdultChicken=(x,y)=>{ const h=state.hatcheries[hatcheryKey(x,y)]; return !!h && h.chickens.some(c=>c.stage==='adult'); };
// path to a spot next to (or on) a hatchery with an adult chicken; `source` is the hatchery tile itself (target is only where the creature stands)
function findFoodTile(entity){
  const res=bfsFindBeside(entity, hasAdultChicken);
  if(!res) return null;
  const spots=[[res.target.x,res.target.y]].concat(neighbors(res.target.x,res.target.y));
  const src=spots.find(([x,y])=>hasAdultChicken(x,y));
  if(!src) return null;
  res.source={ x:src[0], y:src[1] };
  return res;
}

function findCorpseFoodTile(entity){
  return bfsFind(entity.x, entity.y, (x,y)=> state.corpses.some(c=>c.x===x && c.y===y));
}

// Ist auf dieser Kachel schon jemand? Kreaturen sollen sich nicht stapeln.
function tileOccupied(x,y,self){
  return state.creatures.some(o=> o!==self && !o.held && o.x===x && o.y===y)
      || state.imps.some(o=> o!==self && !o.held && o.x===x && o.y===y);
}

// Sucht ein freies Feld, das AN ein passendes Objekt angrenzt - die Kreatur stellt sich
// davor statt darauf. Faellt auf das Objektfeld selbst zurueck, wenn nichts frei ist.
function bfsFindBeside(entity, test){
  const beside=(x,y)=>{
    if(tileOccupied(x,y,entity)) return false;
    return neighbors(x,y).some(([nx,ny])=> test(nx,ny));
  };
  const res=bfsFind(entity.x, entity.y, beside);
  if(res) return res;
  const relaxed=bfsFind(entity.x, entity.y, (x,y)=> neighbors(x,y).some(([nx,ny])=> test(nx,ny)));
  if(relaxed) return relaxed;
  return bfsFind(entity.x, entity.y, test); // notfalls direkt drauf
}

function pickWanderTarget(entity){
  const opts = entity.avoidsWater ? {avoidWater:true} : undefined;
  for(let tries=0;tries<10;tries++){
    const dx=randInt(-6,6), dy=randInt(-6,6);
    const tx=entity.x+dx, ty=entity.y+dy;
    if(tx<0||tx>=WORLD_COLS||ty<0||ty>=WORLD_ROWS) continue;
    if(!isWalkable(tx,ty)) continue;
    if(entity.avoidsWater && state.grid[ty][tx].type==='water') continue;
    if(tileOccupied(tx,ty,entity)) continue;
    const res=bfsFind(entity.x, entity.y, (x,y)=> x===tx && y===ty, opts);
    if(res && res.path.length) return res;
  }
  return null;
}

