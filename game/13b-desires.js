// Dungeon Lord, the level game: desires, how a creature chooses what to do (a utility AI, code review stage 6, December 2026).
// (A file of game/: the files load one after another and share their names.)
//
// A creature feels NEEDS: each turns one of its values into an urgency from 0 to 1 by a CURVE (points [value, urgency], straight lines between;
// hunger: how full it is, 1 = full). It knows DEEDS: each eases one need and has a WEIGHT. At a decision point the deeds of that point get the
// score weight x urgency of their need; the creature tries them from the best score down, and the first that can be done is done (a deed that
// finds nothing to do, no food, no free pedestal, gives way to the next). A score of 0 is never tried.
// Every number is in TUNING; a kind may have its own (TUNING.kinds[kind]: a factor on a deed's weight, a curve of its own for a need).
// Each point joined the framework with the rules the game had before (tools/golden.js found them the same bit for bit); what changed after
// changed on purpose, and turning a number changes only what that number is about. tools/tune.js measures what a change does.
// Why a creature did what it did is kept on it (c._why, not saved) and shown by the inspector.
const BORED_TICKS=200;       // (the scale of boredom: so many idle ticks are value 0, the most bored)
const TUNING={
  needs:{
    // hunger and sleep are soft: below 70 % full (65 % rested) a creature would like to eat (sleep), the more the emptier; at the threshold
    // (HUNGER_SEEK_THRESHOLD, ENERGY_SEEK_THRESHOLD) the urgency is 1: it must. The point 'needs' acts only then (minUrgency); before, the
    // wish weighs in the free time (a laid table, its own bed, when they are near)
    hunger:{ value:c=>c.needsFood ? c.hunger/HUNGER_MAX : NaN, curve:[[0,1],[HUNGER_SEEK_THRESHOLD/HUNGER_MAX,1],[0.7,0],[1,0]] },
    sleep: { value:c=>c.energy/ENERGY_MAX, curve:[[0,1],[ENERGY_SEEK_THRESHOLD/ENERGY_MAX,1],[0.65,0],[1,0]] },
    drive: { value:()=>1, curve:[[0,1],[1,1]] },       // what a creature does of its own accord when nothing presses (its work, its pastimes)
    lost:  { value:c=>isLost(c)?0:1, curve:[[0,1],[1,0]] },       // hungry or tired and knowing no room for it (the memory)
    wage:  { value:c=>(c.owedWages||0)>0?0:1, curve:[[0,1],[1,0]] },       // wages owed to it
    // boredom: 1 = just did something, 0 = idle for BORED_TICKS (c.idle counts the idle ticks of the horde, tickWarlock); the urgency rises
    // after a while of idling (the default: 20 ticks) up to 1
    boredom:{ value:c=>1-Math.min(1,(c.idle||0)/BORED_TICKS), curve:[[0,1],[0.9,0],[1,0]] },
    wounds:{ value:c=>c.hp/Math.max(1,c.maxHp), curve:[[0,1],[0.5,1],[0.9,0],[1,0]] },       // hurt: from 90 % of its life down, at half and below fully
  },
  // the decision points and their deeds, best first (the order counts where scores are equal)
  points:{
    needs:['eat','sleep','explore'],                                                                  // a free, awake creature (tickCreatureNeeds)
    food:['meal','chicken','hunt','carrion'],                                                // what a hungry one eats: what the rooms offer (ROOM_OFFERS), corpses, a fly
    free:['idea','research','arena','gear','mend','forge','smelter','drill','vigil','leisure','meal','rest','stroll'],          // the horde when nothing else holds it (tickWarlock)
    wage:['wage'],                                                                  // the horde, owed wages (tickWarlock, before its free time)
    hero:['guard','garrison','scout','march'],                                      // a hero with no way to walk (tickHero)
    beast:['hunt','pack','home','lurk','roam'],                                     // a beast or a fly of the dungeon with no way to walk (tickFly, tickBeetle, tickHound)
    // antics: the small things a free creature does (ANTICS, game/13-creature-ai.js; they register below)
  },
  deeds:{
    eat:     { need:'hunger', weight:1 },
    meal:    { need:'hunger', weight:80 },        // a laid table in a tavern (it pleases too)
    chicken: { need:'hunger', weight:50 },        // a chicken from a hatchery
    carrion: { need:'hunger', weight:20 },        // a corpse, when nothing better is near (not 'corpse': that is the imps' hauling)
    sleep:   { need:'sleep',  weight:1 },
    rest:    { need:'sleep',  weight:60 },        // in the free time, a little tired: a nap in its own bed, when it is near
    explore: { need:'lost',   weight:0.5 },       // hungry or tired and knowing no room for it: go and look
    idea:    { need:'drive',  weight:100, only:['warlock'] },       // a warlock with an idea goes to write it down (only: the kinds it is for)
    research:{ need:'drive',  weight:90, only:['warlock'] },        // a warlock looks for something to study
    arena:   { need:'drive',  weight:80 },        // who loves fighting steps onto a free pedestal
    gear:    { need:'drive',  weight:70 },        // useful gear lying about is fetched
    forge:   { need:'drive',  weight:60 },        // work at the forge (not if the creature hates it)
    smelter: { need:'drive',  weight:50 },        // work at the smelter (likewise)
    drill:   { need:'drive',  weight:40 },        // training at a dummy, guarding a post
    leisure: { need:'drive',  weight:30 },        // a pastime
    mend:    { need:'wounds', weight:65 },        // the undead, hurt: rest on the graveyard until whole (only they: find asks; game/14-leisure.js)
    vigil:   { need:'drive',  weight:35 },        // the undead, free: keep watch beside a grave (their pastime, as it were)
    stroll:  { need:'boredom', weight:25 },       // bored: a walk to a room it knows, to see what goes on there
    wage:    { need:'wage',   weight:1 },         // to the till for the wages owed
    guard:   { need:'drive',  weight:4 },         // a hero bound to a root guards it (keepGuardRoot)
    garrison:{ need:'drive',  weight:3 },         // a hero with a post keeps it (keepGarrison)
    scout:   { need:'drive',  weight:2 },         // a scout looks about while no banner is up (heroScout)
    march:   { need:'drive',  weight:1 },         // to its side's banner, or back to the portal (heroMarch)
    hunt:    { need:'hunger', weight:60, only:['spider'] },       // the spider: a fly of the dungeon, when it would like to eat (and when it must)
    pack:    { need:'drive',  weight:4, only:['brood'] },         // the brood keeps together: to the nearest of the pack when it strayed
    home:    { need:'drive',  weight:3, only:['lizard','brood'] },       // beside the ground it keeps to (BEAST_HOMES: the lizard water, the brood lava)
    lurk:    { need:'drive',  weight:2, only:['spider'] },        // the spider waits in a dark corner
    roam:    { need:'drive',  weight:1 },         // a beast roams: a few tiles anywhere (pickWanderTarget)
  },
  // how a point weighs what it measures (mode 'best': every deed that finds a target is scored with its way and crowd, the best is done; without
  // a measure the deeds are tried by score and the first that can be done is done); the imps' work registers here (game/17-imps.js)
  // mode 'lottery': one deed is drawn, each with a chance as its score (and the draw happens at all with the chance `chance`)
  // (antics: `boost` raises the chance with a need's urgency, chance x (1 + factor x urgency): the bored do more of them)
  // minUrgency: a deed is only weighed at that point once its need is at least that urgent (needs: only what it must)
  measures:{ needs:{ minUrgency:1 }, food:{ mode:'best', dist:1, crowd:0 }, free:{ mode:'best', dist:1, crowd:0 },
    antics:{ mode:'lottery', chance:ANTIC_CHANCE, boost:{ need:'boredom', factor:3 } } },
  // what a creature of the horde knows: the rooms it has seen (within `radius` tiles, every `every` ticks) or been told of (`share`: when two
  // chat they tell each other). Food, beds and the deeds of rooms count only known rooms; who needs a room it knows of none goes exploring.
  // Imps know the whole dungeon (they work the player's marks), heroes have their own ways. on:false: everyone knows every room (as before).
  memory:{ on:true, radius:10, every:5, share:true, explore:15 },       // food: the weight less a point a tile of way
  // what an imp fled from (tickCombat, game/03-combat.js): a deed whose target lies within `radius` tiles of the spot, or whose way steps that
  // near and nearer than the imp stands, scores `weight` less until the scare is `ticks` old (other work goes first; with none, it goes all the
  // same); an imp keeps the last `keep` of them. (Zeta Bearfarm, December 2026: the imps fled from the risen dead and went straight back to the
  // same work, again and again, a few ticks apart, until the dead caught them)
  danger:{ radius:6, ticks:100, keep:3, weight:100 },
  // the help call (user, December 2026: "a creature that is attacked always calls for help"; docs/kampfsystem.md, "Das Kampf-Ökosystem"): who is
  // struck at or runs from a foe calls (helpCall, game/03-combat.js). Its side hears the call within `radius` tiles of where it was made, for
  // `ticks`. A fighting style answers with its weight in `answer`: the tiles of way it goes farther for the caller's attacker than for its nearest
  // foe (0: it does not answer; assassins keep to their own prey). At most `most` comrades answer one attacker; a caller calls anew at most every
  // `every` ticks (at once when another foe falls on it).
  help:{ radius:12, ticks:40, every:10, most:3, answer:{ fighter:12, support:6, assassin:0 } },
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
  if(M && M.mode==='lottery') return decideLottery(c,pointId,M);
  const ids=TUNING.points[pointId], scored=[], least=M && M.minUrgency;
  for(let i=0;i<ids.length;i++){ const s=deedScore(c,ids[i]); if(s>0 && !(least && urgency(c,TUNING.deeds[ids[i]].need)<least)) scored.push([ids[i],s,i]); }
  scored.sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
  const tried=[];
  for(const [id,s] of scored){
    const rooms=roomsOffering(id);
    if(rooms.length && !rooms.some(t=>knowsKind(c,t))){ tried.push([id,Math.round(s*100)/100,'unknown']); continue; }       // it knows no room for it
    const r=DEEDS[id] ? DEEDS[id](c) : tryMeasured(c,id);
    tried.push([id,Math.round(s*100)/100,r?'done':'-']);
    if(r){ c._why={ tick:state.tickCount, point:pointId, deed:id, tried }; if(c.idle) c.idle=0; return r===true?id:r; }
  }
  if(scored.length && (!c._why || c._why.point===pointId || !c._why.deed)) c._why={ tick:state.tickCount, point:pointId, deed:null, tried };       // (a weighing that did nothing does not hide a deed done at another point)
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
    const rooms=roomsOffering(id);
    if(rooms.length && !rooms.some(t=>knowsKind(c,t))){ tried.push([id,Math.round(base*100)/100,'unknown']); continue; }       // it knows no room for it
    const D=MEASURED[id], found=D.find(c); if(!found) continue;
    const at=D.at ? D.at(found) : (found.target || found.path[found.path.length-1] || { x:c.x, y:c.y }); if(!at) continue;
    const way=found.path?found.path.length:0, crowd=M.crowd?crowdAt(c,id,at,M.crowdRadius):0;
    const fear=M.danger && scaredOf(c,at,found.path) ? TUNING.danger.weight : 0;       // it fled from there a moment ago
    const far=TUNING.deeds[id].maxWay, score=base-M.dist*(far!==undefined?Math.min(way,far):way)-M.crowd*crowd-fear;       // (a deed's maxWay: a longer way counts no more; the player's orders to the imps, IMP_ORDER_FLOOR)
    tried.push([id,Math.round(score*100)/100,'-',way,crowd,fear>0]);
    if(score>bestScore){ bestScore=score; best={ id, found, at, k:tried.length-1 }; }
  }
  if(!best || !MEASURED[best.id].start(c,best.found)){ if(tried.length) c._why={ tick:state.tickCount, point:pointId, deed:null, tried }; return null; }
  tried[best.k][2]='done';
  if(M.job){ c.jobKind=best.id; c.jobAt={ x:best.at.x, y:best.at.y }; }       // (the imps: what they are at, for the crowd of others)
  c._why={ tick:state.tickCount, point:pointId, deed:best.id, tried }; if(c.idle) c.idle=0;
  return best.id;
}
// a draw: with the chance M.chance at all, then one deed by lot, each as likely as its score (the antics: what a free creature does for a while)
function decideLottery(c,pointId,M){
  if(M.chance!==undefined && rand()>M.chance*(M.boost ? 1+M.boost.factor*urgency(c,M.boost.need) : 1)) return null;
  const ids=TUNING.points[pointId], opts=[]; let sum=0;
  for(const id of ids){ const s=deedScore(c,id); if(s>0){ opts.push([id,s]); sum+=s; } }
  if(!opts.length) return null;
  let r=rand()*sum, pick=opts[0];
  for(const o of opts){ r-=o[1]; if(r<=0){ pick=o; break; } }
  const done=DEEDS[pick[0]](c);
  c._why={ tick:state.tickCount, point:pointId, deed:done?pick[0]:null, tried:[[pick[0],Math.round(100*pick[1]/sum)+' %',done?'done':'-']] };
  return done ? pick[0] : null;
}
// What the rooms offer: the deeds a room of that kind makes possible (a new room that eases a need: an entry here and its deeds). The desires
// read it for what a creature knows (game/13b, memory) and to tell which rooms a deed needs.
const ROOM_OFFERS={ tavern:['meal'], hatchery:['chicken'], dormitory:['sleep'], library:['idea','research'], arena:['arena'],
  forge:['forge'], smelter:['smelter'], training:['drill'], guardpost:['drill'], graveyard:['mend','vigil'] };
const roomsOffering=deed=>Object.keys(ROOM_OFFERS).filter(r=>ROOM_OFFERS[r].includes(deed));
// food, measured: a laid table, a grown chicken, a corpse; each with its way
Object.assign(MEASURED,{
  meal:{ find:c=>{ if(c.happiness===undefined) return null;       // (a laid table is for those it pleases: the horde, not the beasts)
      const meals=new Set(); tavernRooms().forEach(r=>{ if(!knowsRoom(c,r)) return; Object.keys(tavernOf(r).meals).forEach(k=>{ if(!state.creatures.some(o=>o!==c && o.foodKind==='meal' && o.foodTile && o.foodTile.x+','+o.foodTile.y===k)) meals.add(k); }); });
      if(!meals.size) return null; const res=bfsFindBeside(c,(x,y)=>meals.has(x+','+y)); if(!res) return null;
      const t=neighbors(res.target.x,res.target.y).concat([[res.target.x,res.target.y]]).find(([x,y])=>meals.has(x+','+y)); if(!t) return null;
      res.table={ x:t[0], y:t[1] }; return res; },
    at:f=>f.table, start:(c,f)=>beginEating(c,f.path,f.table,'meal') },
  chicken:{ find:c=>findFoodTile(c,(x,y)=>knowsRoomAt(c,x,y)), at:f=>f.source, start:(c,f)=>beginEating(c,f.path,f.source,'chicken') },
  hunt:{ find:c=>findHunt(c), start:(c,f)=>startHunt(c,f) },
  carrion:{ find:c=>findCorpseFoodTile(c), at:f=>f.target, start:(c,f)=>beginEating(c,f.path,f.target,'corpse') },
});
function beginEating(c,path,tile,kind){ c.state='seekingFood'; c.path=path; c.foodTile={ x:tile.x, y:tile.y }; c.foodKind=kind; if(!c.path.length){ c.state='eating'; c.eatProgress=0; } return true; }
// ===== Perception and memory =====
// The scares (TUNING.danger): where a creature that does not fight fled from a foe, with the tick. Only a measure with `danger` reads them (the imps).
function rememberScare(c,foe){
  const D=TUNING.danger, now=state.tickCount, S=c.scares||(c.scares=[]), x=Math.round(foe.x), y=Math.round(foe.y);
  for(let i=S.length-1;i>=0;i--) if(now-S[i].t>D.ticks) S.splice(i,1);       // the faded ones go
  const near=S.find(s=>Math.abs(s.x-x)+Math.abs(s.y-y)<=3);
  if(near){ near.x=x; near.y=y; near.t=now; return; }
  S.push({ x, y, t:now }); if(S.length>D.keep) S.shift();
}
// a fresh scare near the target, or on the way a step into its radius nearer than the creature stands now (a way that leads off is no fear)
function scaredOf(c,at,path){
  const S=c.scares; if(!S || !S.length) return false;
  const D=TUNING.danger, now=state.tickCount, r=D.radius;
  for(const s of S){
    if(now-s.t>D.ticks) continue;
    const here=Math.abs(c.x-s.x)+Math.abs(c.y-s.y);
    if(Math.abs(at.x-s.x)+Math.abs(at.y-s.y)<=r) return true;
    if(path) for(const p of path){ const k=Math.abs(p.x-s.x)+Math.abs(p.y-s.y); if(k<=r && k<here) return true; }
  }
  return false;
}
// A room is known by its first tile (its top left), the type with it: c.mem.rooms["x,y"]=type (saved with the creature).
const roomKeyOf=room=>room.tiles[0].x+','+room.tiles[0].y;
const remembers=c=> TUNING.memory.on && c.kind!=='imp' && c.faction==='evil' && c.category!=='hero';
function knowsRoom(c,room){ return !remembers(c) || !!(c.mem && c.mem.rooms[roomKeyOf(room)]); }
function knowsRoomAt(c,x,y){ const room=roomAt(x,y); return !room || knowsRoom(c,room); }
function knowsKind(c,type){ if(!remembers(c)) return true; if(!c.mem) return false; for(const k in c.mem.rooms) if(c.mem.rooms[k]===type) return true; return false; }
// looks around: the rooms within its radius are known (and a known room that is no longer there, where it looks, is forgotten)
function perceive(c){
  if(!remembers(c)) return;
  const M=TUNING.memory, mem=c.mem||(c.mem={ rooms:{} });
  if(mem.seen!==undefined && (state.tickCount+(c.id||0))%M.every) return;
  mem.seen=state.tickCount;
  const r=M.radius, cx=Math.round(c.x), cy=Math.round(c.y), here=new Set();
  for(let y=Math.max(0,cy-r);y<=Math.min(WORLD_ROWS-1,cy+r);y++) for(let x=Math.max(0,cx-r);x<=Math.min(WORLD_COLS-1,cx+r);x++){
    const room=roomAt(x,y); if(!room || !ROOM_OFFERS[room.type]) continue;
    const k=roomKeyOf(room); if(!here.has(k)){ here.add(k); mem.rooms[k]=room.type; } }
  for(const k in mem.rooms){ const [x,y]=k.split(',').map(Number);
    if(Math.abs(x-cx)<=r && Math.abs(y-cy)<=r && !here.has(k)) delete mem.rooms[k]; }       // gone (or grown into another shape): forgotten
}
// lost: hungry and knowing no place with food (and no corpse lies about), or tired with no bed and knowing no dormitory
function isLost(c){
  if(!remembers(c) || !c.mem) return false;
  return (urgency(c,'hunger')>=1 && !roomsOffering('meal').concat(roomsOffering('chicken')).some(t=>knowsKind(c,t)) && !state.corpses.length)
    || (urgency(c,'sleep')>=1 && !c.lairTile && !knowsKind(c,'dormitory'));
}
// two who chat tell each other what they know
function shareMemory(a,b){
  if(!TUNING.memory.share || !remembers(a) || !remembers(b)) return;
  const ma=a.mem||(a.mem={ rooms:{} }), mb=b.mem||(b.mem={ rooms:{} });
  Object.assign(ma.rooms,mb.rooms); Object.assign(mb.rooms,ma.rooms);
}
// going to look: a walkable tile of its own ground some way off, chosen from a few tries
function exploreStep(c){
  const R=TUNING.memory.explore;
  for(let i=0;i<12;i++){ const tx=Math.round(c.x)+randInt(-R,R), ty=Math.round(c.y)+randInt(-R,R);
    if(tx<0||ty<0||tx>=WORLD_COLS||ty>=WORLD_ROWS) continue; const t=state.grid[ty][tx];
    if(!t.owned || !isWalkable(tx,ty) || Math.abs(tx-c.x)+Math.abs(ty-c.y)<R/2) continue;
    const res=bfsFind(c.x,c.y,(x,y)=>x===tx&&y===ty); if(res && res.path.length){ c.path=res.path; c.state='exploring'; return true; } }
  return false;
}
// What each deed does: try it, and say whether it was done (true), holds the creature this tick ('held'), or found nothing (false).
const DEEDS={
  eat:c=> nudgeEat(c),
  sleep:c=> !(c.bedWait>state.tickCount) && nudgeSleep(c),       // (no free bed a moment ago: not yet again)
  explore:c=> exploreStep(c),
  wage:c=>{ const dest=findStorageWithGold(c); if(!dest){ c.wageCheckCooldown=randInt(30,60); return false; } c.state='collectingWage'; c.path=dest.path; return true; },
  guard:c=> !!c.guardRoot && keepGuardRoot(c),
  garrison:c=> !!c.post && keepGarrison(c),
  scout:c=>{ if(c.scout && state.banners && state.banners.good) c.scout=null;       // a banner is up: the scout joins the march
    if(!c.scout) return false; heroScout(c); return true; },
  march:c=>{ heroMarch(c); return true; },
  roam:c=>{ const t=pickWanderTarget(c); if(!t) return false; c.path=t.path; return true; },
  pack:c=>{ const f=findPack(c); if(!f) return false; c.path=f.path; return true; },
  home:c=>{ const f=findHome(c); if(!f) return false; c.path=f.path; return true; },
  lurk:c=>{ const f=findLurk(c); if(!f) return false; c.lurkTile=f.target; c.path=f.path; c.state='goingToLurk'; if(!c.path.length){ c.state='lurking'; c.lurkTimer=randInt(LURK_TICKS_MIN,LURK_TICKS_MAX); } return true; },
};
// the free time of the horde, measured: each deed finds its target and its way (find), and begins (start) when it is the best
Object.assign(MEASURED,{
  idea:{       // an idea in its head: back to a desk to write it down
    find:c=> c.kind==='warlock' && c.pendingTopic && !(c.shelfWait>state.tickCount) ? findAnyLibraryTile(c) : null,
    start:(c,f)=>{ c.state='headingToLibrary'; c.path=f.path; if(!c.path.length){ c.state='writing'; c.writeProgress=0; } return true; } },
  research:{       // anything left to research at all? (an idea waiting for a shelf stays in its head: no new one over it)
    find:c=> c.kind==='warlock' && anyResearchLeft() && !c.pendingTopic ? findAnyLibraryTile(c) : null,
    start:(c,f)=>{ c.state='headingToLibrary'; c.path=f.path; if(!c.path.length){ c.state='atLibrary'; c.lookTimer=randInt(LOOK_AROUND_TICKS_MIN,LOOK_AROUND_TICKS_MAX); } return true; } },
  arena:{       // a free pedestal, for who loves fighting
    find:c=>{ if(!creatureLovesCombat(c) || c.arenaKey) return null;
      for(const room of activeArenas()){
        const a=getArena(room); if(a.fighters[0] && a.fighters[1]) continue;
        const lay=arenaLayout(room), slot=a.fighters[0] ? 1 : 0;
        const res=bfsFind(c.x, c.y, (x,y)=> x===lay.podiums[slot].x && y===lay.podiums[slot].y);
        if(res) return { path:res.path, target:res.target, room:arenaKey(room), slot };
      }
      return null; },
    start:(c,f)=>{ c.path=f.path; c.state='goingToArena'; c.arenaTarget={ room:f.room, slot:f.slot }; return true; } },
  gear:{       // useful gear lying about
    find:c=>{ const gear=findGearPickup(c); if(!gear) return null;
      const it=state.looseItems.find(i=>i.x===gear.target.x && i.y===gear.target.y && i.kind==='equipment'); return it ? { path:gear.path, target:gear.target, it } : null; },
    start:(c,f)=>{ f.it.reservedBy=c.id; c.state='fetchingGear'; c.path=f.path; c.gearTile=f.target; return true; } },
  forge:{       // hated work is NOT taken on willingly: only by the pick-up spell
    find:c=> willWorkVoluntarily(c,'forge') ? findForgeWork(c) : null,
    start:(c,job)=>{ const f=getForge(job.room); f.workers=f.workers||[]; f.workers.push({ id:c.id, station:job.station });
      c.forgeKey=job.key; c.forgeStation=job.station; c.forgeType=job.type; c.forgeProgress=0;
      c.path=job.path; c.state=c.path.length ? 'goingToForge' : 'forgeWork'; return true; } },
  smelter:{
    find:c=> willWorkVoluntarily(c,'smelter') ? findSmelterWork(c) : null,
    start:(c,work)=>{ getSmelter(work.room).workers[work.station].push(c.id);
      c.smelterKey=work.key; c.smelterStation=work.station;
      c.path=work.path; c.state=c.path.length ? 'goingToSmelter' : 'smelterWork'; return true; } },
  drill:{ find:c=>findDrill(c), start:(c,f)=>startDrill(c,f) },
  leisure:{ find:c=>findLeisure(c), start:(c,f)=>startLeisure(c,f) },
  stroll:{ find:c=>findStroll(c), start:(c,f)=>{ c.path=f.path; c.state='strolling'; return true; } },
  mend:{ find:c=>findMend(c), start:(c,f)=>startAtGrave(c,f) },
  vigil:{ find:c=>findVigil(c), start:(c,f)=>startAtGrave(c,f) },
  rest:{       // its own bed only (a bed is claimed when it must sleep)
    find:c=>{ const L=c.lairTile; if(!L || !Number.isFinite(c.energy) || c.energy>=ENERGY_MAX || state.grid[L.y][L.x].lairOwner!==c.id) return null;
      return bfsFind(c.x,c.y,(x,y)=>x===L.x && y===L.y); },
    start:(c,f)=>{ c.path=f.path; c.state=c.path.length ? 'flyingHome' : 'sleeping'; return true; } },
});
// bored: a walk to a room it knows (or anywhere on its own ground), to see what goes on there
function findStroll(c){
  const here=roomAt(Math.round(c.x),Math.round(c.y)), rooms=computeRooms().filter(r=>r!==here && ROOM_OFFERS[r.type] && knowsRoom(c,r));
  if(rooms.length){ const room=rooms[Math.floor(rand()*rooms.length)], t=room.tiles[Math.floor(rand()*room.tiles.length)];
    if(isWalkable(t.x,t.y)){ const res=bfsFind(c.x,c.y,(x,y)=>x===t.x&&y===t.y); if(res && res.path.length) return res; } }
  const R=TUNING.memory.explore;
  for(let i=0;i<6;i++){ const tx=Math.round(c.x)+randInt(-R,R), ty=Math.round(c.y)+randInt(-R,R);
    if(tx<0||ty<0||tx>=WORLD_COLS||ty>=WORLD_ROWS || !state.grid[ty][tx].owned || !isWalkable(tx,ty)) continue;
    const res=bfsFind(c.x,c.y,(x,y)=>x===tx&&y===ty); if(res && res.path.length) return res; }
  return null;
}
// a deed that measures can also be tried the plain way (a point without mode 'best'): find it, and begin it if found
function tryMeasured(c,id){ const D=MEASURED[id], f=D.find(c); return !!f && D.start(c,f); }
// the antics (ANTICS, game/13-creature-ai.js) are the deeds of the point 'antics', drawn by lot with their weights
ANTICS.forEach(A=>{ if(TUNING.deeds[A.id]) throw new Error('antic '+A.id+': a deed of that name exists');
  TUNING.deeds[A.id]=A.kinds ? { need:'drive', weight:A.weight, only:A.kinds } : { need:'drive', weight:A.weight }; DEEDS[A.id]=c=>doAntic(c,A); });
TUNING.points.antics=ANTICS.map(A=>A.id);
// the weighing as a line for the inspector: "Arena 80 · Freizeit 30 ✓"
const DEED_LABELS={ rest:'Ausruhen', stroll:'Umherstreifen', roam:'Umherziehen', hunt:'Fliegen jagen', pack:'Zum Rudel', home:'Heimischer Grund', lurk:'Lauern', mend:'Grabesruhe', vigil:'Totenwache', wage:'Lohn holen', guard:'Wurzel bewachen', garrison:'Posten halten', scout:'Kundschaften', march:'Zum Banner',
  look:'Umschauen', yawn:'Gähnen', ponder:'Grübeln', hum:'Summen', howl:'Heulen', sniff:'Schnüffeln', scuttle:'Huschen', polish:'Polieren', chat:'Plaudern',
  quarrel:'Streiten', follow:'Folgen', flex:'Muskeln zeigen', snicker:'Kichern', rattle:'Klappern', explore:'Erkunden', meal:'Mahlzeit', chicken:'Huhn', carrion:'Aas', eat:'Essen', sleep:'Schlafen', idea:'Idee aufschreiben', research:'Forschen', arena:'Arena', gear:'Ausrüstung holen', forge:'Schmiede', smelter:'Schmelze', drill:'Üben und Wachen', leisure:'Freizeit',
  prisoner:'Gefangenen tragen', gold:'Gold holen', goldOwn:'Eigenes Gold holen', dig:'Graben', build:'Bauen', bridge:'Brücke bauen', ore:'Erz holen', oreOwn:'Eigenes Erz holen', iron:'Eisen holen', smelt:'Erz zur Schmelze', claim:'Erobern', corpseCursed:'Verfluchte Leiche fortschaffen', corpse:'Leiche tragen', item:'Gegenstand holen', reinforce:'Verstärken', gem:'Diamanten graben' };
// the lines with a line break before each, or nothing (for the inspector's texts): the weighing, and what it knows
const whyPart=c=>{ const l=whyLine(c), m=memoryLine(c); return (l?'\n'+l:'')+(m?'\n'+m:''); };
// "Kennt: Bibliothek, Schlafsaal ×2": the rooms it knows of (the desires' memory)
function memoryLine(c){
  if(!remembers(c) || !c.mem) return '';
  const n={}; for(const k in c.mem.rooms){ const t=c.mem.rooms[k]; n[t]=(n[t]||0)+1; }
  const parts=Object.keys(n).map(t=>Tr((ROOM_TYPES[t]||{label:t}).label)+(n[t]>1?' ×'+n[t]:''));
  return Tr('Kennt')+': '+(parts.length?parts.join(', '):Tr('noch keinen Raum'));
}
function whyLine(c){
  const w=c._why; if(!w || state.tickCount-w.tick>200) return '';
  // (translated piece by piece: the whole line fits no pattern of the dictionary)
  return Tr('Abwägung')+': '+w.tried.map(([id,s,r,way,crowd,fear])=>Tr(DEED_LABELS[id]||id)+' '+s+(way!==undefined?' ('+Tr('Weg')+' '+way+(crowd?', '+crowd+' '+Tr('dort'):'')+')':'')+(fear?' ('+Tr('fürchtet sich dort')+')':'')+(r==='done'?' ✓':r==='unknown'?' ('+Tr('kein Raum bekannt')+')':'')).join(' · ');
}
