// Dungeon Lord, the level game: making creatures: imps, flies, beetles, hounds, warlocks, bosses, the horde.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function emptyTile(){ return { type:'rock', gold:false, gem:false, gemRevealed:false, ore:false, goldPile:0, orePile:0, marked:false, fakeMarked:false, room:null, queuedRoom:null, owned:false, reinforced:false, natural:false, discovered:false, seen:false, reserved:null, lairOwner:null }; }

function createImp(x,y){
  return applySpecies({ id: impIdCounter++, x, y, state:'idle', task:null, path:[], digTile:null, wallTile:null, claimTile:null, buildTile:null, feedTile:null, corpseTile:null, itemTile:null, shelfTile:null, carryingBook:null, carryingCorpse:false, carryAmount:0, carryOre:0, carryIron:0, smelterKey:null, cargoKind:null, cargoTile:null, loiterCooldown:0, digRequired:null, digProgress:0, carrying:false, targetPile:null, targetStorage:null, waterStep:0, held:false,
    name: IMP_NAMES[randInt(0,IMP_NAMES.length-1)], flavor: IMP_FLAVORS[randInt(0,IMP_FLAVORS.length-1)], hasteTicks:0, hasteCooldown:0, teleportCooldown:0 }, 'imp');
}

function createFly(x,y){
  return applySpecies({ id: creatureIdCounter++, x, y, state:'seekingLair', path:[], claimProgress:0, lairTile:null, lairTargetTile:null, held:false,
    hunger:HUNGER_MAX, hungerTick:0, eatProgress:0, foodTile:null, energy:ENERGY_MAX, energyTick:0, leisureId:null, leisureTimer:0 }, 'fly');
}

function createFlyAt(id,x,y){ const f=createFly(x,y); f.id=id; return f; }

// Setzt alle Framework-Felder auf eine neue Kreatur
// Stellt gespeicherte Framework-Werte wieder her (fehlende bleiben auf dem Wuerfelergebnis)
function restoreStats(obj, data){
  ['baseHp','baseStrength','baseDefense','baseDex','baseSpeed','baseTempo','luck','loyalty','kills','goldEarned']
    .forEach(k=>{ if(data[k]!==undefined) obj[k]=data[k]; });
  if(Array.isArray(data.inventory)) obj.inventory=data.inventory;
  if(data.faction) obj.faction=data.faction;
  obj.maxHp=statMaxHp(obj);
  if(data.hp!==undefined) obj.hp=Math.min(data.hp, obj.maxHp);
  return obj;
}

// Three sizes (small, normal, large): imps and flies are small, people and skeletons normal, dragons, giants and trolls large.
const SIZE_SCALE={ small:0.7, normal:1, large:1.4 };
const SIZE_CLASS={ imp:'small', fly:'small', goblin:'small', brood:'small', fairy:'small', wisp:'small', yule:'small', gnome:'small',
  dragon:'large', giant:'large', troll:'large', golem:'large', demon:'large', griffin:'large', unicorn:'large', herakles:'large' };
const sizeClassOf=kind=> SIZE_CLASS[kind]||'normal';
const creatureScale=c=> SIZE_SCALE[sizeClassOf(c.kind||'imp')];
// Passives (godhand Teil 20): exceptions to the tile rules, named by flags that tileMoveCost reads. `flies` also lets a hero march over water and lava.
Object.assign(SPECIES.troll,   { ignoresCrowding:true, passive:'Regeneriert langsam, schiebt sich durch Gedränge, liebt Schmiede und Kampf' });
Object.assign(SPECIES.golem,   { immuneToSlow:true, passive:'Unbeirrbar — nichts bremst ihn, aber er ist von Natur aus langsam' });
Object.assign(SPECIES.ghost,   { flies:true, ignoresWater:true, ignoresClutter:true, ignoresCrowding:true, passive:'Körperlos — ignoriert Wasser, Gedränge und Gegenstände, schwer zu treffen' });
Object.assign(SPECIES.banshee, { flies:true, ignoresWater:true, ignoresClutter:true, ignoresCrowding:true });
Object.assign(SPECIES.dragon,  { flies:true, ignoresWater:true });
['fairy','griffin','angel','phoenix','wisp'].forEach(k=>Object.assign(SPECIES[k],{ flies:true, ignoresWater:true, ignoresCrowding:true }));
function applySpecies(obj, kind){
  const s=SPECIES[kind];
  Object.assign(obj, rollStats(kind));
  obj.kind=kind;
  obj.category=s.category;
  obj.needsFood=s.needsFood;
  obj.avoidsWater=s.avoidsWater;
  obj.intellectual=s.intellectual;
  obj.canFight=s.canFight;
  obj.level=obj.level||1;
  obj.xp=obj.xp||0;
  obj.maxHp=statMaxHp(obj);
  obj.hp=obj.maxHp;
  obj.inventory=[];
  obj.faction=obj.faction||'evil';
  obj.grudges={};
  obj.moveBudget=0;
  obj.actionBudget=0;
  if(s.category!=='beast') obj.happiness=100; // Bestien sind immer zufrieden
  return obj;
}

// Wie viele Inventarplaetze hat die Kreatur auf ihrer Stufe?
function inventorySlots(c){
  const base=(SPECIES[c.kind]||{inventoryBase:0}).inventoryBase;
  if(c.kind!=='imp' && base>0) return 3;       // armour, right hand, left hand
  if(c.kind==='imp'){
    // Imps schalten Platz 2 und 3 mit Stufe 5 und 10 frei
    return base + ((c.level>=HASTE_LEVEL)?1:0) + ((c.level>=TELEPORT_LEVEL)?1:0);
  }
  return base;
}

function createBeetle(x,y){
  return applySpecies({ id: creatureIdCounter++, x, y, state:'seekingLair', path:[], claimProgress:0,
    lairTile:null, lairTargetTile:null, held:false,
    hunger:HUNGER_MAX, hungerTick:0, eatProgress:0, foodTile:null, energy:ENERGY_MAX, energyTick:0, leisureId:null, leisureTimer:0 }, 'beetle');
}
function createBeetleAt(id,x,y){ const b=createBeetle(x,y); b.id=id; return b; }

function createHound(x,y){
  return applySpecies({ id: creatureIdCounter++, x, y, state:'seekingLair', path:[], claimProgress:0,
    lairTile:null, lairTargetTile:null, held:false,
    hunger:HUNGER_MAX, hungerTick:0, eatProgress:0, foodTile:null, energy:ENERGY_MAX, energyTick:0, leisureId:null, leisureTimer:0 }, 'hound');
}
function createHoundAt(id,x,y){ const h=createHound(x,y); h.id=id; return h; }

const WARLOCK_NAMES=['Malachar','Vexis','Ordanus','Thessaly','Grimwold','Nefaria','Ashkarion','Morvane'];

function createWarlock(x,y){
  return applySpecies({ id: creatureIdCounter++, x, y, state:'seekingLair', path:[], claimProgress:0, lairTile:null, lairTargetTile:null, held:false,
    hunger:HUNGER_MAX, hungerTick:0, eatProgress:0, foodTile:null, energy:ENERGY_MAX, energyTick:0, leisureId:null, leisureTimer:0,
    earnedWage:false, owedWages:0, wageTile:null, workLog:{}, lastPayslip:null,
    name: WARLOCK_NAMES[randInt(0,WARLOCK_NAMES.length-1)], pendingTopic:null, lookTimer:0, writeProgress:0 }, 'warlock');
}

// A boss: a strong named unit that guards a place (home). Good side = the level's boss; evil side = corrupted, fights for the player.
function createBoss(kind,x,y,opts){
  const o=opts||{};
  const b=applySpecies({ id:creatureIdCounter++, x, y, state:'guarding', path:[], held:false, faction:o.faction||'good', name:o.name||SPECIES[kind].label, isBoss:true,
    home:{ x, y }, alert:false, level:o.level||1 }, kind);
  if(o.guard){ b.isBoss=false; b.category='boss'; }   // a plain guard that stays at its post
  b.maxHp=statMaxHp(b)+(o.extraHp||0); b.hp=b.maxHp;
  b.inventory=(o.gear||[]).map(id=>({ id, q:1 }));
  return b;
}

// the other humanoids of the horde: the same body of needs as the warlock (lair, food, wages, free time), their own kind and taste
const HORDE_NAMES={ ork:['Gruk','Brak','Mogor','Ulzak','Dreg','Hakka'], goblin:['Snik','Pip','Nix','Rattl','Zib','Grubb'], troll:['Bruno','Klotz','Moss','Brocken','Grumm'], skeleton:['Kn. Albert','Rasseln','Gebein','Klapper','Staub'], ghoul:['Moder','Krypta','Schlurf','Fäule','Grabbe'], priest:['Bruder Nacht','Mortis','Vesper','Cinis','Umbra'], darkelf:['Syl','Vael','Nyx','Thalia','Orrin'], vampire:['Graf Vlad','Lilith','Morbus','Sanguin','Carmilla'],
  lizard:['Schuppe','Zisch','Moorfuß','Glibber','Kriech'], spider:['Webe','Achtbein','Seide','Knirps','Lauer'], brood:['Funke','Brandt','Zünd','Glut','Ruß'], darkknight:['Ser Mortain','Ser Grimm','Ser Vael','Ser Ostrik'], succubus:['Lilitha','Nyssa','Sorrel','Velvet'], demon:['Azrakul','Baal-Dor','Morzug','Ignaros'], banshee:['Klage','Wehe','Moira','Keen'], zombie:['Modrig','Fauler','Schlurfi','Matsch','Brocken'], ghost:['Hauch','Nebel','Irrlicht-Nick','Flüster'], werewolf:['Fenrir','Graufell','Lykos','Zahn'], lich:['Vorlag der Alte','Mortigan','Kelthar','Ossuar'], dragon:['Smaragdor','Glutschwinge','Vyrnax','Sengrath'] };
const HORDE_KINDS=new Set(['ork','goblin','troll','skeleton','ghoul','priest','darkelf','vampire','darkknight','succubus','demon','banshee','zombie','ghost','werewolf','lich','dragon']);
const BEAST_KINDS=new Set(['lizard','brood','spider']);       // beasts of the horde: they roam like hounds and take no work
const HORDE_START_GEAR={ darkknight:['sword_plain','heavyArmor_plain','kite_plain'], lich:['wandIce_plain'], zombie:['sword_crude'], ork:['axe_crude'], goblin:['sword_crude'], troll:['hammer_crude'], skeleton:['sword_crude'], priest:['wandBolt_crude'], darkelf:['bow_plain'], vampire:['sword_plain'] };
function createHorde(kind,x,y){
  const names=HORDE_NAMES[kind];
  const c=applySpecies({ id: creatureIdCounter++, x, y, state:(SPECIES[kind].category==='undead')?'wandering':'seekingLair', path:[], claimProgress:0, lairTile:null, lairTargetTile:null, held:false,
    hunger:HUNGER_MAX, hungerTick:0, eatProgress:0, foodTile:null, energy:ENERGY_MAX, energyTick:0, leisureId:null, leisureTimer:0,
    earnedWage:false, owedWages:0, wageTile:null, workLog:{}, lastPayslip:null, name:names[randInt(0,names.length-1)] }, kind);
  if(SPECIES[kind].category==='undead' || BEAST_KINDS.has(kind)){ delete c.happiness; }
  const sg=HORDE_START_GEAR[kind]; if(sg) c.inventory=sg.map(id=>({ id, q:+(0.92+rand()*0.12).toFixed(3), s:Math.floor(rand()*1e9) }));
  return c;
}
function createWarlockAt(id,x,y){ const w=createWarlock(x,y); w.id=id; return w; }

