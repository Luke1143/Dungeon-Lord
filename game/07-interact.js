// Dungeon Lord, the level game: GODHAND: interact(), the recipes of the tiles, the swing.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== GODHAND =====
// Ein Verb fuer alles. Das Ziel bestimmt WAS passiert, der Akteur WIE GUT.
// Arbeitspunkte liegen am ZIEL, nicht am Akteur: zwei Imps an derselben Wand
// addieren ihre Arbeit, und Fortschritt bleibt erhalten, wenn jemand weggeht.

// Arbeitspunkte so gewaehlt, dass ein Stufe-1-Imp etwa das gewohnte Tempo haelt.
// Hoehere Stufen werden dadurch spuerbar schneller - das ist beabsichtigt.
// Ein Schwung dauert laenger als ein Schritt: bei Tempo 1.0 holt eine Kreatur
// drei Ticks lang aus, bevor der Schlag sitzt. Schnelle Kreaturen schlagen oefter.
const SWING_COST=3;
// a blow with a dagger comes quick, one with a war hammer slow: the weapon in hand scales the wind-up (work with tools keeps the plain cost)
function swingFactorOf(c){
  const inst=activeWeapon(c); if(!inst) return 1;
  const w=instDef(inst), p=partsOf(inst), strongF=Math.max(0.6,Math.min(1.8,Math.pow(WIELDER_STR_REF/Math.max(1,wielderStrength(c)),WEAPON_WIELD_EXP)));
  return (w.swing||1)*(p?p.swingF:1)*(w.cat==='melee'?strongF:1);     // the wielder's strength: a strong arm swings the same weapon quicker
}
function swingCostOf(c){ return SWING_COST*((c.verb==='attack'||c.state==='fighting')?swingFactorOf(c)/giftMul(c,'atkSpeed'):1); }
const WORK_COST={ pickup:1, claim:3, rock:10, reinforce:60, build:8 };   // reinforcing is a long job: a wall is an investment, not a reflex

// Wieviel Wucht bringt der Akteur pro Treffer auf? Stufe und Staerke zaehlen.
function actorPower(actor){
  return Math.max(1, Math.round(statStrength(actor)*1.5));
}

// Arbeitspunkte einer Kachel - werden beim ersten Zugriff angelegt
function tileWork(t, job, cost){
  if(!t.work || t.work.job!==job){
    t.work={ job, left:cost };
  }
  return t.work;
}

function clearTileWork(t){ t.work=null; }

// Welches Rezept bietet diese Kachel diesem Akteur? Immer genau eines oder keines.
function recipeFor(actor, x, y){
  if(x<0||x>=WORLD_COLS||y<0||y>=WORLD_ROWS) return null;
  const t=state.grid[y][x];

  // Boden: Bauauftrag hat Vorrang, sonst Erobern
  if(t.type==='floor'){
    if(t.pelt) return actor.faction==='good' ? null : { id:'take', cost:24, range:1 };          // anybody on the player's side may lift the pelt
    if(t.sword) return (actor.level>=5 || actor.isBoss) ? { id:'pull', cost:24, range:1 } : null;   // only the worthy can draw it
    if(t.queuedRoom && !t.room && t.owned) return { id:'build', cost:WORK_COST.build, range:1 };
    if(!t.owned && neighbors(x,y).some(([nx,ny])=> state.grid[ny][nx].type==='floor' && state.grid[ny][nx].owned)){
      return { id:'claim', cost:WORK_COST.claim, range:1 };
    }
    return null;
  }

  // Wasser mit Brueckenauftrag
  if(t.type==='water' && t.queuedRoom==='bridge'){
    return { id:'bridge', cost:WORK_COST.build, range:1 };
  }

  // Gestein: die Markierung entscheidet zwischen Abbauen und Verstaerken
  if(isDiggable(t)){
    // Verstaerkte Waende halten doppelt so viel aus
    if(actor.faction==='good'){
      if(t.gem) return null;
      // Heroes tunnel through plain rock. A reinforced wall holds against them, as in the original game: it only falls back to rock when no ground
      // of its owner touches it any more (decayReinforcedWalls); its own walls (a fortress) it may open
      if(t.reinforced && t.wallOwner!=='good') return null;
      return { id:'dig', cost:WORK_COST.rock*(t.reinforced?2:1), range:1 };
    }
    if(t.marked) return { id:'dig', cost:WORK_COST.rock*(t.reinforced?2:1)*(t.root?2:1), range:1 };
    if(!t.reinforced && !t.root && neighbors(x,y).some(([nx,ny])=> state.grid[ny][nx].type==='floor' && state.grid[ny][nx].owned)){
      return { id:'reinforce', cost:WORK_COST.reinforce, range:1 };
    }
    return null;
  }
  return null;
}

// Fuehrt genau einen Schwung aus. Rueckgabe: 'done' | 'hit' | 'miss' | null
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
  const t=state.grid[y][x];
  if(rec.id==='take'){
    t.pelt=false; state.war.peltTaken=true;
    const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good');
    if(boss){ boss.alert=true; logEvent(`Das Löwenfell ist fort! ${boss.name} brüllt auf, und nun kann man ihn verwunden.`, x, y); }
    for(let i=0;i<3;i++) emitFx('claim', x, y);
  }
  if(rec.id==='pull'){
    t.sword=false; state.war.swordPulled=true;
    const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good');
    if(boss){ boss.alert=true; logEvent(`Excalibur ist gezogen! ${boss.name} jagt die Frevler.`, x, y); }
    for(let i=0;i<3;i++) emitFx('claim', x, y);
  }
  if(rec.id==='dig' && t.root){
    t.root=false; state.war.roots=(state.war.roots||0)+1;
    const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good');
    if(boss && !boss.alert){ boss.alert=true; logEvent(`${boss.name} spürt den Frevel an seinen Wurzeln und jagt eure Diener!`, boss.x, boss.y); }
    logEvent(`Eine Wurzel des Weltenbaums wurde durchtrennt (${state.war.roots}/${state.war.rootsTotal||8}).`, x, y);
    if(state.keep) keepOnRootCut();
    else if(state.war.spawnAt==='grove' && !state.war.over) spawnSortie(2, 'Oberon schickt Krieger, um die Wurzeln zu rächen!');
    for(let i=0;i<2;i++) emitFx('claim', x, y);
  }
  if(typeof SFX!=='undefined') SFX.play(rec.id==='dig'?'break':rec.id==='claim'?'claim':(rec.id==='build'||rec.id==='bridge')?'build':'tap',{ x, y });
  if(rec.id==='dig') emitFx('dig', x, y, { color: t.root?'#6a4426':(t.gold?'#d4af37':(t.gem?'#9a6ad0':wallBaseSpec(t).color)) });
  else if(rec.id==='claim') emitFx('claim', x, y);
  else if(rec.id==='build'||rec.id==='bridge') emitFx('build', x, y);
  if(rec.id==='dig'){
    if(t.gem){
      const firstTime=!t.gemRevealed;
      t.gemRevealed=true;
      dropGold(actor.x, actor.y, 1);
      if(firstTime) logEvent('Ihr habt ein Diamantenfeld freigelegt - eine unerschoepfliche Goldquelle!', x, y);
      return;
    }
    const hadGold=t.gold, hadOre=t.ore;
    t.type='floor'; t.gold=false; t.ore=false; t.marked=false; t.reserved=null; t.owned=false; t.reinforced=false;
    t.enemy = actor.faction==='good';   // ground dug by heroes is theirs
    t.dugBy = factionOf(actor);       // (the player's own tunnels count as home even where they cannot be claimed, e.g. beyond water: nearHome)
    if(hadGold) t.goldPile=t.crystal?2:1;
    if(hadOre) t.orePile=1;

    let anyMarked=false;
    digCheck: for(const row of state.grid){ for(const rt of row){ if(rt.marked){ anyMarked=true; break digCheck; } } }
    if(!anyMarked && actor.faction!=='good') logEvent('Alle Grabaufgaben abgeschlossen.', x, y);

    const cave=neighbors(x,y).find(([nx,ny])=>hiddenCave(nx,ny));
    if(cave){
      const wet=markCaveDiscovered(cave[0], cave[1]);
      if(factionOf(actor)!=='good') logEvent(wet?'Höhle entdeckt: ihr seid in einen Hohlraum mit Wasser durchgebrochen.':'Höhle entdeckt: ihr seid in einen Hohlraum durchgebrochen.', x, y);
    }
    return;
  }
  if(rec.id==='reinforce'){
    t.reinforced=true; t.reserved=null;
    if(!anyReinforceableExists()) logEvent('Das Dungeon wurde nun vollständig verstärkt.', x, y);
    return;
  }
  if(rec.id==='claim'){
    const wasEntrance=t.room==='entrance';
    t.owned=true; t.enemy=false; t.reserved=null;
    if(t.relic) claimRelic(t,x,y);
    if(t.goodRoom){ if(state.war.takenTiles) state.war.takenTiles[x+','+y]=t.goodRoom; t.room=t.goodRoom; t.goodRoom=null; roomsChanged(); if(!quiet) logEvent('Ein Raum der Gegner gehört nun euch.', x, y); }   // conquered structures switch to the player's skin
    if(wasEntrance && entranceFullyClaimed()) logEvent('Ihr habt den Eingang erobert.', x, y);
    return;
  }
  if(rec.id==='build'){
    t.room=t.queuedRoom; t.queuedRoom=null; t.reserved=null; roomsChanged();
    let anyQueued=false;
    buildCheck: for(const row of state.grid){ for(const rt of row){ if(rt.queuedRoom){ anyQueued=true; break buildCheck; } } }
    if(!anyQueued) logEvent('Der Bau eurer Räume wurde abgeschlossen.', x, y);
    return;
  }
  if(rec.id==='bridge'){
    t.type='floor'; t.owned=true; t.room='bridge'; t.queuedRoom=null; t.reserved=null; t.natural=false; roomsChanged();
    logEvent('Ein Stück Brücke wurde fertiggestellt.', x, y);
    return;
  }
}

// Ein Schwung: wuerfelt Erfolg, vergibt bei Treffer Erfahrung.
// Rueckgabe true = der Schwung sass, der Aufrufer darf Fortschritt anrechnen.
// roomType gibt den Arbeitskontext an (optional). Jeder Schwung wirkt auf die
// Stimmung: Treffer nach Vorliebe, Fehlschlag immer ein wenig negativ.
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
  // Ausholen: erst wenn genug Zeit vergangen ist, faellt der Schlag ueberhaupt.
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

