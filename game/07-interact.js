// Dungeon Lord, the level game: interact() (docs/design.md, "Die Kernregel: Interact"), the recipes of the tiles, the swing.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Interact =====
// One verb for everything. The target decides WHAT happens, the actor HOW WELL.
// Arbeitspunkte liegen am ZIEL, nicht am Akteur: zwei Imps an derselben Wand
// add up their work, and progress stays when someone walks away.

// Work points chosen so that a level 1 imp keeps about the usual pace.
// Higher levels are noticeably faster: that is intended.
// A swing lasts longer than a step: at tempo 1.0 a creature winds up
// for three ticks before the blow lands. Quick creatures strike more often.
const SWING_COST=3;
// a blow with a dagger comes quick, one with a war hammer slow: the weapon in hand scales the wind-up (work with tools keeps the plain cost)
function swingFactorOf(c){
  const inst=activeWeapon(c); if(!inst) return 1;
  const w=instDef(inst), p=partsOf(inst), strongF=Math.max(0.6,Math.min(1.8,DMath.pow(WIELDER_STR_REF/Math.max(1,wielderStrength(c)),WEAPON_WIELD_EXP)));
  return (w.swing||1)*(p?p.swingF:1)*(w.cat==='melee'?strongF:1);     // the wielder's strength: a strong arm swings the same weapon quicker
}
function swingCostOf(c){ return SWING_COST*((c.verb==='attack'||c.state==='fighting')?swingFactorOf(c)/giftMul(c,'atkSpeed'):1); }
const WORK_COST={ pickup:1, claim:3, rock:10, reinforce:60, build:8 };   // reinforcing is a long job: a wall is an investment, not a reflex

// How much force does the actor bring per hit? Level and strength count.
function actorPower(actor){
  return Math.max(1, Math.round(statStrength(actor)*1.5));
}

// Work points of a tile: made on the first touch
function tileWork(t, job, cost){
  if(!t.work || t.work.job!==job){
    t.work={ job, left:cost };
  }
  return t.work;
}

function clearTileWork(t){ t.work=null; }

// The recipes of the tiles as a table (docs/design.md, "Grundsätze": recipes belong to the target; code review, December 2026: two if-chains before, one for the offer and
// one for what is done). A tile offers an actor exactly one recipe or none: the entries are asked in order; `offer` answers undefined (not mine,
// ask the next), null (nothing to do here, ask no further) or the work it costs. `done` is what happens when the work is spent, after the sound and
// the effect; `first` what happens before them. A new thing to do with a tile is a new entry.
const ownedFloorNext=(x,y)=>neighbors(x,y).some(([nx,ny])=>state.grid[ny][nx].type==='floor' && state.grid[ny][nx].owned);
const RECIPES=[
  { id:'take', offer:(a,t)=> t.type==='floor'&&t.pelt ? (a.faction==='good'?null:24) : undefined,       // anybody on the player's side may lift the pelt
    done:(a,t,x,y)=>{ t.pelt=false; state.war.peltTaken=true; bossAlarm(`Das Löwenfell ist fort! {0} brüllt auf, und nun kann man ihn verwunden.`, x, y); for(let i=0;i<3;i++) emitFx('claim', x, y); }, early:true },
  { id:'pull', offer:(a,t)=> t.type==='floor'&&t.sword ? ((a.level>=5||a.isBoss)?24:null) : undefined,       // only the worthy can draw it
    done:(a,t,x,y)=>{ t.sword=false; state.war.swordPulled=true; bossAlarm(`Excalibur ist gezogen! {0} jagt die Frevler.`, x, y); for(let i=0;i<3;i++) emitFx('claim', x, y); }, early:true },
  { id:'build', offer:(a,t)=> t.type==='floor'&&t.queuedRoom&&!t.room&&t.owned ? WORK_COST.build : undefined, sound:'build', fx:()=>['build'],
    done:(a,t,x,y)=>{ t.room=t.queuedRoom; t.queuedRoom=null; t.reserved=null; roomsChanged();
      if(!state.grid.some(row=>row.some(rt=>rt.queuedRoom))) logEvent('Der Bau eurer Räume wurde abgeschlossen.', x, y); } },
  { id:'claim', offer:(a,t,x,y)=> t.type!=='floor' ? undefined : (!t.owned&&ownedFloorNext(x,y) ? WORK_COST.claim : null), sound:'claim', fx:()=>['claim'],
    done:(a,t,x,y,quiet)=>{ const wasEntrance=t.room==='entrance';
      t.owned=true; t.enemy=false; t.reserved=null;
      if(t.relic) claimRelic(t,x,y);
      if(t.goodRoom){ if(state.war.takenTiles) state.war.takenTiles[x+','+y]=t.goodRoom; t.room=t.goodRoom; t.goodRoom=null; roomsChanged(); if(!quiet) logEvent('Ein Raum der Gegner gehört nun euch.', x, y); }   // conquered structures switch to the player
      if(wasEntrance && entranceFullyClaimed()) logEvent('Ihr habt den Eingang erobert.', x, y); } },
  { id:'bridge', offer:(a,t)=> t.type==='water'&&t.queuedRoom==='bridge' ? WORK_COST.build : undefined, sound:'build', fx:()=>['build'],
    done:(a,t,x,y)=>{ t.type='floor'; t.owned=true; t.room='bridge'; t.queuedRoom=null; t.reserved=null; t.natural=false; roomsChanged(); logEvent('Ein Stück Brücke wurde fertiggestellt.', x, y); } },
  // rock: heroes tunnel through plain rock; a reinforced wall holds against them, as in the original game: it only falls back to rock when no
  // ground of its owner touches it any more (decayReinforcedWalls); its own walls (a fortress) it may open
  { id:'dig', offer:(a,t)=> isDiggable(t)&&a.faction==='good' ? ((t.gem || t.reinforced&&t.wallOwner!=='good') ? null : WORK_COST.rock*(t.reinforced?2:1)) : undefined, dig:true },
  // the player's side: the mark decides between digging out and reinforcing; reinforced walls hold twice as much
  { id:'dig', offer:(a,t)=> isDiggable(t)&&t.marked ? WORK_COST.rock*(t.reinforced?2:1)*(t.root?2:1) : undefined, dig:true },
  { id:'reinforce', offer:(a,t,x,y)=> isDiggable(t) ? (!t.reinforced&&!t.root&&ownedFloorNext(x,y) ? WORK_COST.reinforce : null) : undefined,
    done:(a,t,x,y)=>{ t.reinforced=true; t.reserved=null; if(!anyReinforceableExists()) logEvent('Das Dungeon wurde nun vollständig verstärkt.', x, y); } },
];
// what digging does (both entries 'dig'): a root of the world tree is cut first; then the rock opens (a diamond field only gives gold, it never runs dry)
const DIG={ sound:'break', fx:t=>['dig',{ color: t.root?'#6a4426':(t.gold?'#d4af37':(t.gem?'#9a6ad0':wallBaseSpec(t).color)) }],
  first:(a,t,x,y)=>{ if(!t.root) return;
    t.root=false; state.war.roots=(state.war.roots||0)+1;
    const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good');
    if(boss && !boss.alert){ boss.alert=true; logEvent(`${boss.name} spürt den Frevel an seinen Wurzeln! In seinem Hain jagt er nun jeden Eindringling.`, boss.x, boss.y); }
    logEvent(`Eine Wurzel des Weltenbaums wurde durchtrennt (${state.war.roots}/${state.war.rootsTotal||8}).`, x, y);
    if(state.keep) keepOnRootCut();
    else if(state.war.spawnAt==='grove' && !state.war.over) spawnSortie(2, 'Oberon schickt Krieger, um die Wurzeln zu rächen!');
    for(let i=0;i<2;i++) emitFx('claim', x, y); },
  done:(a,t,x,y)=>{
    if(t.gem){ const firstTime=!t.gemRevealed; t.gemRevealed=true; dropGold(a.x, a.y, 1, factionOf(a)==='evil');
      if(firstTime) logEvent('Ihr habt ein Diamantenfeld freigelegt - eine unerschoepfliche Goldquelle!', x, y); return; }
    const hadGold=t.gold, hadOre=t.ore;
    t.type='floor'; t.gold=false; t.ore=false; t.marked=false; t.reserved=null; t.owned=false; t.reinforced=false;
    t.enemy = a.faction==='good';   // ground dug by heroes is theirs
    t.dugBy = factionOf(a);       // (the player's own tunnels count as home even where they cannot be claimed, e.g. beyond water: nearHome)
    if(hadGold) t.goldPile=t.crystal?2:1;
    if(hadOre) t.orePile=1;
    if((hadGold||hadOre) && factionOf(a)==='evil') t.ownPile=true;       // the yield of the player's digging: his imps fetch it wherever it lies (findHaulJob)
    if(!state.grid.some(row=>row.some(rt=>rt.marked)) && a.faction!=='good') logEvent('Alle Grabaufgaben abgeschlossen.', x, y);
    const cave=neighbors(x,y).find(([nx,ny])=>hiddenCave(nx,ny));
    if(cave){ const wet=markCaveDiscovered(cave[0], cave[1]);
      if(factionOf(a)!=='good') logEvent(wet?'Höhle entdeckt: ihr seid in einen Hohlraum mit Wasser durchgebrochen.':'Höhle entdeckt: ihr seid in einen Hohlraum durchgebrochen.', x, y); } } };
// the good side's boss hears of it (the pelt, the sword): it wakes and may be hurt; {0} in the text is its name
function bossAlarm(text,x,y){ const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good'); if(boss){ boss.alert=true; logEvent(text.replace('{0}',boss.name), x, y); } }
// which recipe this tile offers this actor: exactly one or none
function recipeFor(actor, x, y){
  if(x<0||x>=WORLD_COLS||y<0||y>=WORLD_ROWS) return null;
  const t=state.grid[y][x];
  for(const R of RECIPES){ const cost=R.offer(actor,t,x,y); if(cost===undefined) continue; return cost===null ? null : { id:R.id, cost, range:1 }; }
  return null;
}

// Makes exactly one swing. Returns 'done' | 'hit' | 'miss' | null
function interact(actor, x, y){
  const rec=recipeFor(actor, x, y);
  if(!rec) return null;
  const dist=Math.abs(actor.x-x)+Math.abs(actor.y-y);
  if(dist>rec.range) return null;

  actor.verb=rec.id; actor.actTarget={ x, y };
  if(!swing(actor)) return 'miss';   // Fehlschlag bewirkt exakt nichts

  const t=state.grid[y][x];
  // an enemy room is taken as a whole (user, December 2026): one store of work for the room, as much as all its tiles would take, worked from its edge
  if(rec.id==='claim' && t.goodRoom){
    const room=enemyRoomTiles(x,y), key=room[0].join(','), W=state.roomClaims||(state.roomClaims={});
    const rw=W[key]||(W[key]={ left:rec.cost*room.length, total:rec.cost*room.length });
    rw.left-=actorPower(actor);
    if(rw.left>0){ emitFx('claim', x, y); return 'hit'; }
    delete W[key];
    const label=(ROOM_TYPES[t.goodRoom]||{}).label||t.goodRoom;
    room.forEach(([rx,ry])=>{ clearTileWork(state.grid[ry][rx]); applyRecipe(actor, rec, rx, ry, true); });
    logEvent(`Ein Raum der Gegner gehört nun euch: ${label} (${room.length} Felder).`, x, y);
    return 'done';
  }
  const w=tileWork(t, rec.id, rec.cost);
  w.left-=actorPower(actor);
  if(w.left>0){
    const face={ fx:actor.x-x, fy:actor.y-y, wait:strikeDelay(actor) };   // on the face towards the one at work, when the blow lands
    if(rec.id==='dig') emitFx('chip', x, y, Object.assign({ color:wallBaseSpec(t).color }, face));
    else if(rec.id==='reinforce') emitFx('reinforce', x, y, face);
    return 'hit';
  }

  clearTileWork(t);
  applyRecipe(actor, rec, x, y);
  return 'done';
}

// the tiles of the enemy room at (x,y): its kind of room, not yet ours, connected; sorted so that the first one names the room
function enemyRoomTiles(x,y){
  const kind=state.grid[y][x].goodRoom, seen=new Set([x+','+y]), out=[[x,y]];
  for(let i=0;i<out.length;i++){ const [qx,qy]=out[i]; for(const [nx,ny] of neighbors(qx,qy)){ const k=nx+','+ny, n=state.grid[ny][nx]; if(seen.has(k)||n.owned||n.type!=='floor'||n.goodRoom!==kind) continue; seen.add(k); out.push([nx,ny]); } }
  return out.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
}
function applyRecipe(actor, rec, x, y, quiet){
  const t=state.grid[y][x], R=rec.id==='dig' ? DIG : RECIPES.find(r=>r.id===rec.id);
  if(!R) return;
  if(R.early) R.done(actor,t,x,y,quiet);       // (the pelt and the sword: their own deed first, then the tap)
  if(R.first) R.first(actor,t,x,y);
  if(typeof SFX!=='undefined') SFX.play(R.sound||'tap',{ x, y });
  if(R.fx){ const [kind,opts]=R.fx(t); emitFx(kind, x, y, opts); }
  if(!R.early && R.done) R.done(actor,t,x,y,quiet);
}

// Ein Schwung: wuerfelt Erfolg, vergibt bei Treffer Erfahrung.
// Returns true = the swing landed, the caller may count progress.
// roomType gibt den Arbeitskontext an (optional). Jeder Schwung wirkt auf die
// Mood: a hit by taste, a failure always a little negative.
// the wind-up of a blow: the budget fills tick by tick and the weapon decides how much it takes; true when the blow is made (hit or not)
function windup(actor){
  const combat=actor.verb==='attack'||actor.state==='fighting';
  if(combat && actor.exhausted) return false;          // no breath left for a blow
  actor.swingBudget=(actor.swingBudget||0)+1;
  const cost=swingCostOf(actor);
  if(actor.swingBudget < cost) return false;
  actor.swingBudget-=cost;
  actor.lastActTick=state.tickCount;
  if(combat && actor.kind!=='imp') spendStamina(actor,attackStaminaCost(actor));
  startAnim(actor, gameSpeed);        // the blow is made (hit or miss): play the verb's animation
  actor.lastHand=actor.handTurn?1:0;
  return true;
}
function swing(actor, roomType){
  // Winding up: only when enough time has passed does the blow fall at all.
  if(!windup(actor)) return false;
  if(rand() > hitChance(actor)){
    applyWorkOpinion(actor, roomType, false);   // schlechter Tag
    return false;
  }
  applyWorkOpinion(actor, roomType, true);
  grantXp(actor, 1);
  return true;
}

const IMP_NAMES=['Klaus','Grotz','Fiesling','Mudda','Krix','Pockel','Sabbat','Grull','Zick','Morsch','Wuchel','Nasch'];
const IMP_FLAVORS=[
  'denkt, dass Ihr der schrecklichste Dungeon Lord seit Menschengedenken seid.',
  'liebt den Dungeon Lord mehr als die eigene Mutter.',
  'gräbt heimlich an einem Fluchttunnel.',
  'sammelt glänzende Steine als Andenken.',
  'hat Höhenangst, aber niemand hat ihn gefragt.',
  'träumt davon, eines Tages Lagerraum-Vorarbeiter zu werden.',
  'hasst Wasser, wird das aber niemandem verraten.',
  'ist überzeugt, der klügste Imp im ganzen Dungeon zu sein.',
  'zählt heimlich, wie viel Gold im Lager liegt.',
  'hat Angst vor der Dunkelheit - was angesichts des Berufs unpraktisch ist.'
];

let impIdCounter=0;
let creatureIdCounter=0;
let chickenIdCounter=0;
let corpseIdCounter=0;
let eventIdCounter=0;
let dirty=false;
let buildMode=null;
let pickMode=false;
let inspectMode=false; // Linksklick untersucht statt zu graben (wichtig fuer Touch-Geraete)
let possessMode=false;   // Zauber ausgewaehlt, wartet auf Ziel
let fpRestore2d=false, fpHeld=false;   // first person: switch back to the 2D view afterwards; primary button held (digs/attacks every tick)
let possessed=null;      // die gerade gesteuerte Kreatur
let demolishMode=false;
let heldEntity=null;
let camX=0, camY=0;
const keysDown={};
let dragStart=null, dragCurrent=null, dragMode=null;
let lastInspectTile=null, inspectIndex=0;
let selectedRoomTiles=null;

