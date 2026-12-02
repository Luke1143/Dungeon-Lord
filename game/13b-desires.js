// Dungeon Lord, the level game: desires, how a creature chooses what to do (a utility AI, code review stage 6, December 2026).
// (A file of game/: the files load one after another and share their names.)
//
// A creature feels NEEDS: each turns one of its values into an urgency from 0 to 1 by a CURVE (points [value, urgency], straight lines between;
// hunger: how full it is, 1 = full). It knows DEEDS: each eases one need and has a WEIGHT. At a decision point the deeds of that point get the
// score weight x urgency of their need; the creature tries them from the best score down, and the first that can be done is done (a deed that
// finds nothing to do, no food, no free pedestal, gives way to the next). A score of 0 is never tried.
// Every number is in TUNING; a kind may have its own (TUNING.kinds[kind]: a factor on a deed's weight, a curve of its own for a need).
// The defaults are the rules the game had before (thresholds and a fixed order: tools/golden.js found them the same bit for bit); turning a
// number changes only what that number is about. tools/tune.js measures what a change does (how the creatures spend their time).
// Why a creature did what it did is kept on it (c._why, not saved) and shown by the inspector.
const DESIRE_STEP=1e-9;       // (a step in a curve: the urgency jumps between t and t+DESIRE_STEP, so a threshold acts as it did: value <= t)
const TUNING={
  needs:{
    hunger:{ value:c=>c.needsFood ? c.hunger/HUNGER_MAX : NaN, curve:[[0,1],[HUNGER_SEEK_THRESHOLD/HUNGER_MAX,1],[HUNGER_SEEK_THRESHOLD/HUNGER_MAX+DESIRE_STEP,0],[1,0]] },
    sleep: { value:c=>c.energy/ENERGY_MAX, curve:[[0,1],[ENERGY_SEEK_THRESHOLD/ENERGY_MAX,1],[ENERGY_SEEK_THRESHOLD/ENERGY_MAX+DESIRE_STEP,0],[1,0]] },
    drive: { value:()=>1, curve:[[0,1],[1,1]] },       // what a creature does of its own accord when nothing presses (its work, its pastimes)
  },
  // the decision points and their deeds, best first (the order counts where scores are equal)
  points:{
    needs:['eat','sleep'],                                                                  // a free, awake creature (tickCreatureNeeds)
    food:['meal','chicken','carrion'],                                                       // what a hungry one eats: what the rooms offer (ROOM_OFFERS), and corpses
    free:['idea','research','arena','gear','forge','smelter','drill','leisure'],          // the horde when nothing else holds it (tickWarlock)
  },
  deeds:{
    eat:     { need:'hunger', weight:1 },
    meal:    { need:'hunger', weight:80 },        // a laid table in a tavern (it pleases too)
    chicken: { need:'hunger', weight:50 },        // a chicken from a hatchery
    carrion: { need:'hunger', weight:20 },        // a corpse, when nothing better is near (not 'corpse': that is the imps' hauling)
    sleep:   { need:'sleep',  weight:1 },
    idea:    { need:'drive',  weight:100, only:['warlock'] },       // a warlock with an idea goes to write it down (only: the kinds it is for)
    research:{ need:'drive',  weight:90, only:['warlock'] },        // a warlock looks for something to study
    arena:   { need:'drive',  weight:80 },        // who loves fighting steps onto a free pedestal
    gear:    { need:'drive',  weight:70 },        // useful gear lying about is fetched
    forge:   { need:'drive',  weight:60 },        // work at the forge (not if the creature hates it)
    smelter: { need:'drive',  weight:50 },        // work at the smelter (likewise)
    drill:   { need:'drive',  weight:40 },        // training at a dummy, guarding a post
    leisure: { need:'drive',  weight:30 },        // a pastime
  },
  // how a point weighs what it measures (mode 'best': every deed that finds a target is scored with its way and crowd, the best is done; without
  // a measure the deeds are tried by score and the first that can be done is done); the imps' work registers here (game/17-imps.js)
  measures:{ food:{ mode:'best', dist:1, crowd:0 } },       // food: the weight less a point a tile of way
  kinds:{},       // e.g. ork:{ deeds:{ arena:1.5 }, needs:{ hunger:{ curve:[...] } } }: a factor on a deed's weight, a curve of its own
};
// the urgency of a need for a creature: its value through the curve (no value, e.g. one who never eats: no urgency)
function urgency(c,needId){
  const N=TUNING.needs[needId]; if(!N) return 0;
  const own=TUNING.kinds[c.kind] && TUNING.kinds[c.kind].needs && TUNING.kinds[c.kind].needs[needId];
  const v=N.value(c), pts=(own&&own.curve)||N.curve;
  if(!Number.isFinite(v)) return 0;
  if(v<=pts[0][0]) return pts[0][1];
  for(let i=1;i<pts.length;i++){ const [x1,y1]=pts[i], [x0,y0]=pts[i-1]; if(v<=x1) return x1===x0 ? y1 : y0+(y1-y0)*(v-x0)/(x1-x0); }
  return pts[pts.length-1][1];
}
function deedScore(c,id){
  const D=TUNING.deeds[id], k=TUNING.kinds[c.kind], f=k && k.deeds && k.deeds[id];
  if(D.only && !D.only.includes(c.kind)) return 0;
  return D.weight*(f===undefined?1:f)*urgency(c,D.need);
}
// a decision: the deeds of the point by score, the first that can be done is done. Returns the deed done (or 'held', a deed that holds the
// creature without doing anything this tick), else null. The weighing is kept on the creature (c._why) for the inspector.
function decide(c,pointId){
  const M=TUNING.measures[pointId];
  if(M && M.mode==='best') return decideBest(c,pointId,M);
  const ids=TUNING.points[pointId], scored=[];
  for(let i=0;i<ids.length;i++){ const s=deedScore(c,ids[i]); if(s>0) scored.push([ids[i],s,i]); }
  scored.sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
  const tried=[];
  for(const [id,s] of scored){
    const r=DEEDS[id](c);
    tried.push([id,Math.round(s*100)/100,r?'done':'-']);
    if(r){ c._why={ tick:state.tickCount, point:pointId, deed:id, tried }; return r===true?id:r; }
  }
  if(scored.length) c._why={ tick:state.tickCount, point:pointId, deed:null, tried };
  return null;
}
// The deeds that measure: find(c) gives a target and its way (or null), at(found) the tile, start(c,found) begins the deed. Each one found is scored
// with its way and the others already at that deed nearby; the best is begun. (The imps' work, as chooseImpJob weighed it before; the deeds are
// asked from the highest weight down, and once a weight cannot beat the best score even with no way, the lighter ones are not asked.)
const MEASURED={};
function crowdAt(c,id,at,r){ return state.imps.filter(o=>o!==c && o.jobKind===id && o.jobAt && Math.abs(o.jobAt.x-at.x)+Math.abs(o.jobAt.y-at.y)<=r && o.state!=='idle').length; }
function decideBest(c,pointId,M){
  const ids=TUNING.points[pointId], order=[];
  for(let i=0;i<ids.length;i++){ const s=deedScore(c,ids[i]); if(s>0) order.push([ids[i],s,i]); }
  order.sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
  let best=null, bestScore=-Infinity; const tried=[];
  for(const [id,base] of order){
    if(base<=bestScore) break;
    const D=MEASURED[id], found=D.find(c); if(!found) continue;
    const at=D.at(found); if(!at) continue;
    const way=found.path?found.path.length:0, crowd=M.crowd?crowdAt(c,id,at,M.crowdRadius):0;
    const score=base-M.dist*way-M.crowd*crowd;
    tried.push([id,Math.round(score*100)/100,'-',way,crowd]);
    if(score>bestScore){ bestScore=score; best={ id, found, at, k:tried.length-1 }; }
  }
  if(!best || !MEASURED[best.id].start(c,best.found)){ if(tried.length) c._why={ tick:state.tickCount, point:pointId, deed:null, tried }; return null; }
  tried[best.k][2]='done';
  if(M.job){ c.jobKind=best.id; c.jobAt={ x:best.at.x, y:best.at.y }; }       // (the imps: what they are at, for the crowd of others)
  c._why={ tick:state.tickCount, point:pointId, deed:best.id, tried };
  return best.id;
}
// What the rooms offer: the deeds a room of that kind makes possible (a new room that eases a need: an entry here and its deeds). The desires
// read it for what a creature knows (game/13b, memory) and to tell which rooms a deed needs.
const ROOM_OFFERS={ tavern:['meal'], hatchery:['chicken'], dormitory:['sleep'], library:['idea','research'], arena:['arena'],
  forge:['forge'], smelter:['smelter'], training:['drill'], guardpost:['drill'] };
const roomsOffering=deed=>Object.keys(ROOM_OFFERS).filter(r=>ROOM_OFFERS[r].includes(deed));
// food, measured: a laid table, a grown chicken, a corpse; each with its way
Object.assign(MEASURED,{
  meal:{ find:c=>{ const meals=new Set(); tavernRooms().forEach(r=>Object.keys(tavernOf(r).meals).forEach(k=>{ if(!state.creatures.some(o=>o!==c && o.foodKind==='meal' && o.foodTile && o.foodTile.x+','+o.foodTile.y===k)) meals.add(k); }));
      if(!meals.size) return null; const res=bfsFindBeside(c,(x,y)=>meals.has(x+','+y)); if(!res) return null;
      const t=neighbors(res.target.x,res.target.y).concat([[res.target.x,res.target.y]]).find(([x,y])=>meals.has(x+','+y)); if(!t) return null;
      res.table={ x:t[0], y:t[1] }; return res; },
    at:f=>f.table, start:(c,f)=>beginEating(c,f.path,f.table,'meal') },
  chicken:{ find:c=>findFoodTile(c), at:f=>f.source, start:(c,f)=>beginEating(c,f.path,f.source,'chicken') },
  carrion:{ find:c=>findCorpseFoodTile(c), at:f=>f.target, start:(c,f)=>beginEating(c,f.path,f.target,'corpse') },
});
function beginEating(c,path,tile,kind){ c.state='seekingFood'; c.path=path; c.foodTile={ x:tile.x, y:tile.y }; c.foodKind=kind; if(!c.path.length){ c.state='eating'; c.eatProgress=0; } return true; }
// What each deed does: try it, and say whether it was done (true), holds the creature this tick ('held'), or found nothing (false).
const DEEDS={
  eat:c=> nudgeEat(c),
  sleep:c=> nudgeSleep(c),
  idea:c=>{       // an idea in its head: back to the desk (and nothing else this tick, even when no desk is reached)
    if(c.kind!=='warlock' || !c.pendingTopic || c.shelfWait>state.tickCount) return false;
    const dest=findAnyLibraryTile(c);
    if(dest){ c.state='headingToLibrary'; c.path=dest.path; if(!c.path.length){ c.state='writing'; c.writeProgress=0; } }
    return 'held';
  },
  research:c=>{       // anything left to research at all? (an idea waiting for a shelf stays in its head: no new one over it)
    if(c.kind!=='warlock' || !anyResearchLeft() || c.pendingTopic) return false;
    const dest=findAnyLibraryTile(c); if(!dest) return false;
    c.state='headingToLibrary'; c.path=dest.path;
    if(!c.path.length){ c.state='atLibrary'; c.lookTimer=randInt(LOOK_AROUND_TICKS_MIN,LOOK_AROUND_TICKS_MAX); }
    return true;
  },
  arena:c=>{
    if(!creatureLovesCombat(c) || c.arenaKey) return false;
    for(const room of activeArenas()){
      const a=getArena(room); if(a.fighters[0] && a.fighters[1]) continue;
      const lay=arenaLayout(room), slot=a.fighters[0] ? 1 : 0;
      const res=bfsFind(c.x, c.y, (x,y)=> x===lay.podiums[slot].x && y===lay.podiums[slot].y);
      if(res){ c.path=res.path; c.state='goingToArena'; c.arenaTarget={ room:arenaKey(room), slot }; return true; }
    }
    return false;
  },
  gear:c=>{
    const gear=findGearPickup(c); if(!gear) return false;
    const it=state.looseItems.find(i=>i.x===gear.target.x && i.y===gear.target.y && i.kind==='equipment'); if(!it) return false;
    it.reservedBy=c.id; c.state='fetchingGear'; c.path=gear.path; c.gearTile=gear.target;
    return true;
  },
  forge:c=>{       // hated work is NOT taken on willingly: only by the pick-up spell
    const job=willWorkVoluntarily(c,'forge') ? findForgeWork(c) : null; if(!job) return false;
    const f=getForge(job.room); f.workers=f.workers||[]; f.workers.push({ id:c.id, station:job.station });
    c.forgeKey=job.key; c.forgeStation=job.station; c.forgeType=job.type; c.forgeProgress=0;
    c.path=job.path; c.state=c.path.length ? 'goingToForge' : 'forgeWork';
    return true;
  },
  smelter:c=>{
    const work=willWorkVoluntarily(c,'smelter') ? findSmelterWork(c) : null; if(!work) return false;
    getSmelter(work.room).workers[work.station].push(c.id);
    c.smelterKey=work.key; c.smelterStation=work.station;
    c.path=work.path; c.state=c.path.length ? 'goingToSmelter' : 'smelterWork';
    return true;
  },
  drill:c=> tryDrill(c),
  leisure:c=> tryLeisure(c, WARLOCK_SPEED),
};
// the weighing as a line for the inspector: "Arena 80 · Freizeit 30 ✓"
const DEED_LABELS={ meal:'Mahlzeit', chicken:'Huhn', carrion:'Aas', eat:'Essen', sleep:'Schlafen', idea:'Idee aufschreiben', research:'Forschen', arena:'Arena', gear:'Ausrüstung holen', forge:'Schmiede', smelter:'Schmelze', drill:'Üben und Wachen', leisure:'Freizeit',
  prisoner:'Gefangenen tragen', gold:'Gold holen', dig:'Graben', build:'Bauen', bridge:'Brücke bauen', ore:'Erz holen', iron:'Eisen holen', smelt:'Erz zur Schmelze', claim:'Erobern', corpse:'Leiche tragen', item:'Gegenstand holen', reinforce:'Verstärken', gem:'Diamanten graben' };
// the line with a line break before it, or nothing (for the inspector's texts)
const whyPart=c=>{ const l=whyLine(c); return l?'\n'+l:''; };
function whyLine(c){
  const w=c._why; if(!w || state.tickCount-w.tick>200) return '';
  // (translated piece by piece: the whole line fits no pattern of the dictionary)
  return Tr('Abwägung')+': '+w.tried.map(([id,s,r,way,crowd])=>Tr(DEED_LABELS[id]||id)+' '+s+(way!==undefined?' ('+Tr('Weg')+' '+way+(crowd?', '+crowd+' '+Tr('dort'):'')+')':'')+(r==='done'?' ✓':'')).join(' · ');
}
