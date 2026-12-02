// Dungeon Lord, the level game: tempo, stamina, status effects, equipment bonuses, experience and levels.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// Tempo ist EIN Wert: er steuert Bewegung und Handlungsrate gleichermassen.
// Bewegung nutzt ihn direkt, Handlungen werden gedaempft - sonst schlaegt ein Imp
// mehrmals pro Sekunde zu, was weder aussieht noch sich anfuehlt wie Arbeit.
// ===== Stamina (docs/kampfsystem.md): the short fighting resource next to the long one (energy = sleep) =====
// Every blow and every ability costs some, running away costs a little each step; it comes back quickly after a short pause, the faster the better rested the creature is.
// Below STAMINA_SOFT everything gets slower (down to 60 %), at 0 the creature is exhausted: no blows or abilities until STAMINA_RECOVER is back.
const STAMINA_MAX=100, STAMINA_REGEN=8, STAMINA_PAUSE=1, STAMINA_SPRINT_PAUSE=2, STAMINA_SPRINT_COST=7, SPRINT_SPEED=1.3, STAMINA_SOFT=30, STAMINA_RECOVER=15, ABILITY_STAMINA=12;
function staminaOf(c){ if(c.stamina===undefined) c.stamina=STAMINA_MAX; return c.stamina; }
function spendStamina(c,n,pause){ c.stamina=Math.max(0,staminaOf(c)-n); c.staminaPause=pause||STAMINA_PAUSE; if(c.stamina<=0) c.exhausted=true; }
function staminaTempoF(c){ const s=staminaOf(c); return s>=STAMINA_SOFT?1:0.6+0.4*s/STAMINA_SOFT; }
// ===== Status effects from the kind of damage (docs/kampfsystem.md): blunt stuns, cuts bleed, piercing slows; blunt also tires =====
// Bleeding is not damage over time: every action of a bleeding creature (a step, a blow, an ability) rolls to lose some health, so resting stops it.
const BLUNT_FATIGUE=0.5, FATIGUE_WEIGHT=2.0, STATUS_FACTOR={ bleed:1.6, slow:1.8, stun:0.8 }, STATUS_CAP=0.5;
const STATUS_IMMUNE={ skeleton:['bleed'], zombie:['bleed'], ghoul:['bleed'], lich:['bleed'], golem:['bleed','stun'], ghost:['bleed','stun','slow'], wisp:['bleed','stun','slow'], banshee:['bleed'] };
const immuneTo=(c,s)=>((STATUS_IMMUNE[c.kind]||[]).indexOf(s)>=0) || giftOn(c,s+'Immune');
const sleepsLikeUs=c=>!giftOn(c,'sleepImmune') && !(c.category==='undead' || c.kind==='golem' || c.kind==='ghost' || c.kind==='wisp' || c.kind==='imp' && false);
function tickStatuses(c){
  if(c.slowTicks>0) c.slowTicks--;
  if(c.stunImmune>0) c.stunImmune--;
  if(c.bleedStacks>0 && --c.bleedTicks<=0){ c.bleedStacks--; c.bleedTicks=18; }
}
function bleedCheck(c,px,py){
  if(!(c.bleedStacks>0) || c.unconscious || c.removed) return;
  if(c.x===px && c.y===py && c.lastActTick!==state.tickCount) return;       // standing still: no bleeding
  if(rand()<0.1*c.bleedStacks){
    const dmg=Math.max(1,Math.round(statMaxHp(c)*0.04)); c.hp-=dmg; c.hitAt=Date.now();
    if(typeof emitFx==='function') emitFx('claim',c.x,c.y,{ color:c.bleedKind==='burn'?'#ff7a20':'#b02020' });
    if(c.hp<=0){ c.hp=0; knockOutOrKill(c,0,null,null); }
  }
}
// what a landed blow does besides damage; `shares` = the damage that got through per kind
function applyHitEffects(attacker,defender,shares,weaponFamily){
  if(defender.unconscious || defender.removed || defender.hp<=0) return;
  const maxHp=Math.max(1,statMaxHp(defender)), say=(icon)=>{ defender.shout=icon; defender.shoutTicks=6; };
  const roll=(i,kind)=> !immuneTo(defender,kind) && rand()<Math.min(STATUS_CAP,shares[i]/maxHp*STATUS_FACTOR[kind]*giftMul(attacker,'procMul'));
  if(roll(0,'bleed')){ defender.bleedStacks=Math.min(3,(defender.bleedStacks||0)+1); defender.bleedTicks=18; defender.bleedKind=(weaponFamily==='wandFire')?'burn':'cut'; say(defender.bleedKind==='burn'?'🔥':'🩸'); }
  if(roll(1,'slow')){ defender.slowTicks=8; say('🐌'); }
  if(!(defender.stunImmune>0) && roll(2,'stun')){ defender.stunTicks=2+(shares[2]/maxHp>0.3?1:0); defender.stunImmune=defender.stunTicks+4; defender.path=[]; defender.swingBudget=0; say('💫'); }
}
function tickStamina(c){
  if(c.kind==='imp') return; staminaOf(c);
  if(c.staminaPause>0){ c.staminaPause--; return; }
  const rest=Number.isFinite(c.energy)?0.6+0.4*Math.max(0,Math.min(1,c.energy/ENERGY_MAX)):1;      // well rested: quick recovery
  c.stamina=Math.min(STAMINA_MAX,c.stamina+STAMINA_REGEN*giftMul(c,'staminaRegen')*rest*(c.bleedTicks>0?0.6:1)*(c.state==='fleeing'?0.25:1));      // running scared, the breath does not come back
  if(c.exhausted && c.stamina>=STAMINA_RECOVER) c.exhausted=false;
}
const attackStaminaCost=c=>Math.round((4+7*swingFactorOf(c))*giftMul(c,'staminaCost'));
function statTempo(c){
  return staminaTempoF(c)*(c.slowTicks>0?0.7:1)*(c.berserkTicks>0?BERSERK_TEMPO:1)*giftMul(c,'tempo')*statSpeed(c)*((!c.kind||c.kind==='imp')?skillMult('impTempo'):1)*(c.rallyTicks>0?1.3:1)*(c.hastedTicks>0?1.6:1);
}
function statLuck(c){ return Math.min(LUCK_CAP, c.luck||0); }

// Summiert die Werte aller getragenen Ausruestungsstuecke
function equipmentBonus(c){
  const total={ strength:0, defense:0, dex:0, speed:0, tempo:0 };
  if(!usesEquipment(c) || !c.inventory) return total;
  const sl=wornSlots(c), act=activeWeapon(c);
  wornItems(c).forEach(inst=>{
    const def=instDef(inst);
    if(!def) return;
    if(def.type==='weapon' && inst!==act) return;          // only the weapon of the striking hand counts
    const off=def.type==='weapon' && sl.lh===inst && sl.rh!==inst && !DUAL_KINDS.has(c.kind) && !giftOn(c,'dualNoPenalty');
    ['strength','defense','dex','speed','tempo'].forEach(k=>{
      total[k]+=instStat(inst,k)*((off&&k==='strength')?OFFHAND_FACTOR:1);
    });
  });
  return total;
}

// --- Inventar-Werkzeuge ---
function hasFreeSlot(c, itemId){
  if(itemId && c.kind!=='imp' && inventorySlots(c)>0){
    const w=wornSlots(c), busy=new Set(); ['rh','lh','body'].forEach(k=>{ if(w[k]) busy.add(k); });
    const dd=instDef(itemId);
    if(isDualWeapon(dd) && w.rh && isDualWeapon(instDef(w.rh)) && !w.lh) return true;          // a second blade fits the free hand
    return slotsOfItem(itemId).every(s=>!busy.has(s));
  }
  const need = (itemId && c.kind!=='imp') ? itemSlotCost(itemId) : 1;       // an imp drags even a war hammer in one go
  return usedSlots(c)+need <= inventorySlots(c);
}

function giveItem(c, item){
  const inst=asInstance(item);
  if(!hasFreeSlot(c, inst)) return false;
  c.inventory=c.inventory||[];
  c.inventory.push(inst);
  return true;
}

function dropItemAt(c, index, x, y){
  if(!c.inventory || index<0 || index>=c.inventory.length) return null;
  const inst=asInstance(c.inventory.splice(index,1)[0]);
  state.looseItems.push(looseOf(inst, x, y));
  return inst;
}

function inventoryLine(c){
  const slots=inventorySlots(c);
  if(slots<=0) return 'Kein Inventar (Bestie).';
  const items=(c.inventory||[]).map(inst=> instLabel(inst)+(instParts(inst)?` (${instParts(inst)})`:''));
  const label=`Inventar ${usedSlots(c)}/${slots}`;
  if(!items.length) return label+': leer';
  const note = usesEquipment(c) ? '' : ' (wird nur transportiert)';
  return `${label}: ${items.join(', ')}${note}`;
}

const BEETLE_SPEED=1;          // schwerfaellig, aber gut gepanzert
const BEETLE_MAX_COUNT=4;
const HOUND_SPEED=3;           // flink wie ein Windhund
const HOUND_MAX_COUNT=2;
const HOUND_CHICKEN_THRESHOLD=10; // so viele Huehner locken einen Hoellenhund an
const HOUND_DISTRACT_CHANCE=0.18; // Chance, einen arbeitenden Humanoiden abzulenken

const WARLOCK_SPEED=1;
const WARLOCK_MAX_COUNT=4;
const WARLOCK_PICKUP_PENALTY=10;
const WRITE_TICKS=4*SPEED_FACTOR;
const LOOK_AROUND_TICKS_MIN=8, LOOK_AROUND_TICKS_MAX=16;
const HATCHERY_FEED_INTERVAL=45; // Ticks zwischen nötigen Fütterungen
const FEED_TICKS=2*SPEED_FACTOR;
const CHICK_MEALS_NEEDED=4;     // so oft muss ein Kueken fressen, um erwachsen zu werden
const CHICK_MEAL_COOLDOWN=18;   // Pause zwischen zwei Mahlzeiten
const CHICK_MEAL_COOLDOWN_T3=10;// Stufe 3: die Tiere gedeihen schneller

const EVENT_TTL_TICKS=350; // ca. 2 Minuten bei 350ms/Tick
const PAYDAY_INTERVAL=320;

const STARVE_DAMAGE_INTERVAL=40; // Verhungern ist ein langsamer Tod, kein Sofort-Kollaps
const CORPSE_DECAY_TICKS=250;
const CORPSE_FOOD_VALUE=60; // eine Leiche sättigt schlechter als ein frisches Huhn

const CHICKEN_HEAL_AMOUNT=3; // wie im Original heilt ein verfüttertes Huhn spürbar
const CHICKEN_HAPPINESS_BONUS=8;
const CHICKEN_FULL_THRESHOLD=85; // ab hier gilt die Kreatur als (fast) satt -> Heilung statt Sättigung
const GOLD_HAPPINESS_BONUS=35; // Humanoide freuen sich sehr über Gold

 // Grundlohn je Stufe - bewusst niedrig, damit es nicht explodiert
const WAGE_PAID_HAPPINESS=12; // Freude über den erhaltenen Lohn
const WAGE_UNPAID_HAPPINESS=8; // stapelnder Malus, solange Lohn aussteht
const WAGE_NOTHING_EARNED_HAPPINESS=2; // kleiner Dämpfer, wenn es nichts zu verdienen gab

// ===== Erfahrung, Stufen und Aktionen =====
// Jede Arbeit ist ein "Schwung": eine Aktion gegen ein Objekt. Nur ein erfolgreicher
// Schwung bringt Fortschritt UND Erfahrung - so zaehlt Arbeit, nicht der letzte Treffer.
const TABLE_LEVELS=10;   // levels with a hand-made experience table
const MAX_LEVEL=Infinity;   // no ceiling (design: scaling without a cap); beyond the table the cost per level doubles
// Verdopplung je Stufe - Stufe 10 ist damit eine echte Rarität
const XP_THRESHOLDS=[0, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600]; // Index = Level-1
const HIT_CHANCE_BASE=0.60;      // Stufe 1 patzt noch oft
const HIT_CHANCE_PER_LEVEL=0.045; // Stufe 10 trifft praktisch immer

// Fähigkeiten-Meilensteine
const HASTE_LEVEL=5;
const TELEPORT_LEVEL=10;
const HASTE_DURATION=45;      // Ticks, die der Effekt anhält
const HASTE_COOLDOWN=140;
const HASTE_BASE_BONUS=0.45;  // Grundchance auf eine zusätzliche Aktion pro Tick
const HASTE_PER_LEVEL=0.05;   // ... plus 5% je Stufe
const HASTE_MIN_PATH=6;       // lohnt sich erst ab einer gewissen Wegstrecke
const HASTE_WORKLOAD_THRESHOLD=8; // ab so viel offener Arbeit wird es dem Imp zu viel
const TELEPORT_COOLDOWN=200;
const TELEPORT_MIN_PATH=10;   // nur für wirklich weite Wege
const EFFECT_TICKS=8;         // Lebensdauer kurzlebiger Effekt-Sprites

// Milestone-Loehne: unter 5 arbeitet man fuer Kost und Logis
const RETAINER_LEVEL_5=1;
const RETAINER_LEVEL_10=2;


function hitChance(actor){
  const dexBonus=(statDex(actor)||0)/200; // bis zu +20 Prozentpunkte bei maximaler Geschicklichkeit
  return Math.min(1, HIT_CHANCE_BASE + ((actor.level||1)-1)*HIT_CHANCE_PER_LEVEL + dexBonus);
}

function xpForLevel(level){
  return level<=TABLE_LEVELS ? XP_THRESHOLDS[level-1] : XP_THRESHOLDS[TABLE_LEVELS-1]*Math.pow(2, level-TABLE_LEVELS);
}

function actorLabel(actor){
  if(actor.name) return actor.name;
  const sp=SPECIES[actor.kind];
  if(sp) return (factionOf(actor)==='evil' ? '' : 'Feindlicher ') + sp.label;
  return 'Eine Kreatur';
}

// Kurzlebige visuelle Effekte (Stufenaufstieg, Teleport) - rein kosmetisch, nicht gespeichert
function spawnEffect(kind, x, y){
  if(!state.effects) state.effects=[];
  state.effects.push({ kind, x, y, ticks:EFFECT_TICKS, maxTicks:EFFECT_TICKS });
}

function tickEffects(){
  if(!state.effects) { state.effects=[]; return; }
  state.effects.forEach(e=> e.ticks--);
  state.effects=state.effects.filter(e=> e.ticks>0);
}

function grantXp(actor, amount){
  if((actor.level||1)>=MAX_LEVEL) return;
  amount=Math.round(amount*giftMul(actor,'xp'));
  actor.xp=(actor.xp||0)+amount;
  while((actor.level||1)<MAX_LEVEL && actor.xp>=xpForLevel((actor.level||1)+1)){
    actor.level=(actor.level||1)+1;
    actor.maxHp=statMaxHp(actor);
    actor.hp=actor.maxHp; // Stufenaufstieg heilt vollstaendig
    spawnEffect('levelup', actor.x, actor.y);
    if(actor.category==='humanoid') logWork(actor, 'Stufenaufstieg'); // Aufstieg ist eine Leistung
    const gained=ABILITY_LEVELS.indexOf(actor.level)>=0 ? (SPECIES_ABILITIES[actor.kind]||[])[ABILITY_LEVELS.indexOf(actor.level)] : null;
    if(!playerSees(actor)){ /* not told */ }       // the enemy's growth out of sight is not told (playtests: messages from far beyond the player's sight)
    else if(gained && ABILITIES[gained]) logEvent(`${actorLabel(actor)} beherrscht nun "${ABILITIES[gained].name}"!`, actor.x, actor.y);
    else logEvent(`${actorLabel(actor)} ist auf Stufe ${actor.level} aufgestiegen!`, actor.x, actor.y);
  }
}

