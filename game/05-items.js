// Dungeon Lord, the level game: items and equipment: the item table, instances, procedural gear, slots and stats.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Gegenstaende und Ausruestung =====
// The values are rough on purpose: the fine tuning comes with the forge.
// tags beschreiben den Charakter eines Stuecks; Kreaturen bevorzugen bestimmte Tags.
// Instead of keeping every piece by hand, all items are made from templates:
// 3 Gueteklassen x (9 Waffen + 3 Schilde + 3 Ruestungen).
const GEAR_TIERS=[
  { id:'crude',  label:'Krude',  mult:0.6, prefix:'Krude(r)' },
  { id:'plain',  label:'',       mult:1.0, prefix:'' },
  { id:'fine',   label:'Gute',   mult:1.5, prefix:'Meisterliche(r)' },
  { id:'epic',   label:'Epische', mult:2.2, prefix:'Epische(r)' }
];

// Waffen: Kategorie (melee/ranged/magic) x Tempoklasse (fast/medium/heavy)
// swing: how long a blow takes compared to a sword (1 = three ticks of wind-up, 0.55 = a flurry, 1.9 = a slow smash); reach: tiles a melee weapon strikes
const WEAPON_FAMILIES={
  dagger:   { cat:'melee',  weight:'fast',   label:'Dolch',        icon:'🔪', hands:1, strength:2,   tempo:-0.05, swing:0.65,
              names:['Stilett','Meuchler','Parierdolch','Rippenritzer'] },
  sword:    { cat:'melee',  weight:'fast',   label:'Schwert',      icon:'🗡️', hands:1, strength:5.5,  tempo:-0.10, swing:1,
              names:['Falchion','Bastardschwert','Claymore','Ork-Spalter'] },
  spear:    { cat:'melee',  weight:'medium', label:'Speer',        icon:'🔱', hands:2, strength:4.7, tempo:-0.15, swing:1.0, reach:2,
              names:['Kriegsspeer','Lanze','Pike','Eberspieß'] },
  mace:     { cat:'melee',  weight:'medium', label:'Streitkolben', icon:'⚒️', hands:1, strength:10.5, tempo:-0.30, swing:1.3,
              names:['Schädelknacker','Morgenstern','Dornenkeule','Knochenbrecher'] },
  axe:      { cat:'melee',  weight:'medium', label:'Axt',          icon:'🪓', hands:1, strength:12.5, tempo:-0.25, swing:1.4,
              names:['Streitaxt','Kriegsbeil','Schädelspalter','Doppelaxt'] },
  hammer:   { cat:'melee',  weight:'heavy',  label:'Kriegshammer', icon:'🔨', hands:2, strength:20, tempo:-0.45, swing:1.9,
              names:['Knochenbrecher','Morgenstern','Amboss-Faust','Erdspalter'] },
  javelin:  { cat:'ranged', weight:'fast',   label:'Wurfspeer',    icon:'🎯', hands:1, strength:4.5,  tempo:-0.05,
              names:['Wurfspieß','Harpune','Speerbündel'] },
  bow:      { cat:'ranged', weight:'medium', label:'Bogen',        icon:'🏹', hands:2, strength:4,  tempo:-0.20,
              names:['Kurzbogen','Langbogen','Hornbogen'] },
  crossbow: { cat:'ranged', weight:'heavy',  label:'Armbrust',     icon:'🎱', hands:2, strength:5.5,  tempo:-0.40,
              names:['Schwere Armbrust','Belagerungsarmbrust','Bolzenschleuder'] },
  wandFire: { cat:'magic',  weight:'fast',   label:'Feuerstab',    icon:'🔥', hands:1, strength:5.5,  tempo:-0.10,
              names:['Zunderrute','Flammenzepter','Aschenstab'] },
  wandBolt: { cat:'magic',  weight:'medium', label:'Blitzstab',    icon:'⚡', hands:1, strength:4.5,  tempo:-0.25,
              names:['Donnerrute','Sturmzepter','Funkenstab'] },
  wandIce:  { cat:'magic',  weight:'heavy',  label:'Eisstab',      icon:'❄️', hands:2, strength:5,  tempo:-0.45,
              names:['Frostzepter','Gletscherstab','Ewiger Winter'] }
};

const SHIELD_FAMILIES={
  buckler: { label:'Buckler',        icon:'🟤', defense:10, speed:-0.05, weight:'fast' },
  kite:    { label:'Dreiecksschild', icon:'🛡️', defense:20, speed:-0.20, weight:'medium' },
  tower:   { label:'Turmschild',     icon:'🚪', defense:28, speed:-0.45, weight:'heavy' }
};

const ARMOR_FAMILIES={
  lightArmor:  { label:'Leichte Rüstung', icon:'🥋', defense:14, dex:-1,  weight:'fast' },
  mediumArmor: { label:'Kettenrüstung',   icon:'🧥', defense:26, dex:-3,  weight:'medium' },
  heavyArmor:  { label:'Plattenrüstung',  icon:'🦺', defense:42, dex:-6, weight:'heavy' }
};

// The tempo class decides the tags: the creatures' tastes follow them
const WEIGHT_TAGS={ fast:['light'], medium:['balanced'], heavy:['heavy'] };

function buildItems(){
  const out={};
  const addTier=(baseId, fam, tier, extra)=>{
    const id=baseId+'_'+tier.id;
    const scaled={};
    ['strength','defense','dex','speed','tempo'].forEach(k=>{
      if(fam[k]) scaled[k]= +(fam[k]*tier.mult).toFixed(2);
    });
    const flavour = fam.names ? fam.names[hashSeed(id)%fam.names.length] : fam.label;       // (from the item's id: the same name in every session; it was rolled anew on each page load)
    out[id]=Object.assign({
      label: (tier.prefix ? tier.prefix+' ' : '') + (fam.names ? flavour : fam.label),
      baseLabel: fam.label,
      icon: fam.icon,
      family: baseId,
      tier: tier.id,
      tierLabel: tier.label || 'Normal',
      tags: (fam.tags||[]).concat(WEIGHT_TAGS[fam.weight]||[])
    }, scaled, extra);
    return out[id];
  };

  Object.entries(WEAPON_FAMILIES).forEach(([id,fam])=>{
    GEAR_TIERS.forEach(tier=>{
      const it=addTier(id, fam, tier, { type:'weapon', cat:fam.cat, hands:fam.hands, swing:fam.swing||1, reach:fam.reach||0 });
      it.tags=it.tags.concat([fam.cat]);
    });
  });
  Object.entries(SHIELD_FAMILIES).forEach(([id,fam])=>{
    GEAR_TIERS.forEach(tier=> addTier(id, fam, tier, { type:'shield', hands:1, tags:['guard'] }));
  });
  Object.entries(ARMOR_FAMILIES).forEach(([id,fam])=>{
    GEAR_TIERS.forEach(tier=> addTier(id, fam, tier, { type:'armor', hands:0 }));
  });
  return out;
}

const ITEMS=buildItems();
// The seal of stasis: a legendary find. Imps carry it into a library; whatever the player's hand drops on it vanishes into the vault.
ITEMS.seal_stasis={ label:'Siegel der Stase', baseLabel:'Siegel', icon:'🔮', family:'seal', type:'seal', tier:'epic', tierLabel:'legendär', hands:0, tags:[] };

// Welche Waffenkategorien mag welche Art? Leer = gar keine Waffen.
const WEAPON_AFFINITY={
  warlock: ['magic'],           // cares only for wands
  ork: ['melee'], goblin: ['melee','ranged'], troll: ['melee'], skeleton: ['melee','ranged'], ghoul: ['melee'],
  priest: ['magic','melee'], darkelf: ['ranged','melee','magic'], vampire: ['melee','magic'],
  // no patience for magic or ranged combat
  // shadowElf: ['melee','ranged','magic']
};

// Tag-Vorlieben: bestimmt, welches Gewicht/welche Bauart eine Art bevorzugt
const GEAR_PREFS={
  warlock: { magic:12, light:8, balanced:4, heavy:0, guard:2 },
  ork:      { heavy:10, balanced:8, light:4, melee:6, guard:5 },
  goblin:   { light:10, balanced:4, ranged:8, melee:5, guard:2 },
  troll:    { heavy:12, balanced:6, melee:8, guard:3 },
  skeleton: { light:6, balanced:6, heavy:3, melee:5, ranged:4, guard:3 },
  ghoul:    { balanced:5, melee:5, light:3 },
  priest:   { magic:12, light:8, balanced:4, guard:1 },
  darkelf:  { ranged:12, light:10, magic:3, melee:3, balanced:3 },
  vampire:  { light:8, balanced:6, melee:6, magic:6, guard:2 }
};

function itemDef(id){ return ITEMS[id]; }

// ===== Gegenstands-Instanzen =====
// Every forged piece is one of a kind: q is a fine quality factor around 1.0.
// Older saves store only the id as a string: that stays readable.
function asInstance(v){
  if(typeof v === 'string') return { id:v, q:1 };
  return v;
}
function instDef(v){ return ITEMS[asInstance(v).id]; }
function instQuality(v){ return asInstance(v).q || 1; }

// ----- Procedural gear: a weapon is head + shaft + pommel, rolled from the item's seed `s` (docs/design.md, "Ausrüstung und Waffen") -----
function seededRng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// the seed of an item's parts and look: its own (s), or a fixed one from its kind when it was made without one (a boss's gear, an artifact).
// Never drawn while it is looked at: equipLook and partsOf drew a missing seed from rand() while the picture was drawn, so the drawing changed the
// simulation's stream (found by tools/golden.js, December 2026)
function instSeed(inst){ return inst.s!==undefined ? inst.s : hashSeed(String(inst.id)); }
// (mk: who made it, its maker's race; pf: forms chosen by hand: they shape only its look, docs/design.md, "Formen und Machart")
function looseInst(it){ return { id:it.itemId, q:it.q||1, s:it.s, pp:it.pp, mk:it.mk, pf:it.pf }; }
function looseOf(inst, x, y){
  if(inst.s===undefined) inst.s=Math.floor(rand()*1e9);
  return { kind:'equipment', itemId:inst.id, q:inst.q, s:inst.s, pp:inst.pp, mk:inst.mk, pf:inst.pf, x, y, reservedBy:null };
}
const PARTS_CACHE=new Map();
// parts = { head, len, shaft, pommel, mat } and the stat factors they give; null for items without parts (bows, shields, armour)
function partsOf(v){
  const inst=asInstance(v), d=instDef(inst);
  if(!d || d.type!=='weapon' || typeof TOOLGEN==='undefined') return null;
  const name=WEAPON_SPRITE[d.family], info=TOOLGEN.parts(name); if(!info) return null;
  const s=instSeed(inst), key=inst.id+'|'+s+'|'+(inst.pp?JSON.stringify(inst.pp):'');
  if(PARTS_CACHE.has(key)) return PARTS_CACHE.get(key);
  const r=seededRng(s), pick=a=>a[Math.floor(r()*a.length)];
  const rareP=d.tier==='epic'?0.2:(d.tier==='fine'?0.12:0.06), rareHeads=info.heads.length-info.commonHeads, rareLens=info.lensAll-info.lens;
  // mostly ordinary parts; now and then an extreme one (a giant blade, a boulder of a hammer, a very long shaft)
  const head=(rareHeads&&r()<rareP)?info.commonHeads+Math.floor(r()*rareHeads):Math.floor(r()*info.commonHeads);
  const len=(rareLens&&r()<rareP)?info.lens+Math.floor(r()*rareLens):Math.floor(r()*info.lens);
  const p={ head, len, shaft:pick(['wood','wood','bone','iron']), pommel:r()<rareP*0.5?2:(r()<0.5?1:0), mat:TOOLGEN.matOfTier(d.tier) };
  if(inst.pp) Object.assign(p, inst.pp);      // chosen by a smith (smithParts) instead of rolled
  const h=info.heads[p.head], sh=TOOLGEN.shafts[p.shaft];
  p.headName=h.n; p.shaftName=sh.n; p.lenName=p.len>=info.lens?'extremlanger':['kurzer','mittlerer','langer'][Math.min(2,Math.round(p.len*2/Math.max(1,info.lens-1)))];
  const m=weaponModel(name,p,WEAPON_MODE[d.family]||'blade');
  p.model=m; p.str=m.strengthF; p.swingF=m.swingF;
  p.pen=h.pen*sh.pen*(p.pommel?0.92:1);
  PARTS_CACHE.set(key,p); return p;
}
function instStat(v, key){
  const d=instDef(v);
  if(!d || !d[key]) return 0;
  let m=1;
  if(d.type==='weapon' && (key==='strength'||key==='tempo')){ const p=partsOf(v); if(p) m=key==='strength'?p.str:p.pen; }
  return d[key]*instQuality(v)*m;
}
function instParts(v){ const p=partsOf(v); return p?`${p.headName}, ${p.lenName} ${p.shaftName}${p.pommel?(p.pommel>1?', großer Knauf':', Knauf'):''}`:''; }

// Gesamtwert eines Stuecks - danach vergleichen Kreaturen, was "besser" ist
function instScore(v){
  const d=instDef(v);
  if(!d) return 0;
  const q=instQuality(v);
  return (Math.abs(d.strength||0) + Math.abs(d.defense||0)*0.35 + Math.abs(d.dex||0)*0.3) * q;
}

function instLabel(v){
  const d=instDef(v);
  if(!d) return '?';
  const q=instQuality(v);
  // Pieces clearly above or below average get an addition
  const mark = q>=1.07 ? ' ✦' : q<=0.94 ? ' ✧' : '';
  return `${d.icon} ${d.label}${mark}`;
}

// Beim Schmieden ausgewuerfelt: Geschick, Glueck und Stufe des Schmieds heben die Guete leicht an.
// A small span on purpose: this is flavour, not gambling.
// A smith picks the parts: heavy-handed kinds take the heavy head and a long iron shaft, light-fingered ones the quick head and a bone shaft.
// Skill decides whether the pick succeeds; a clumsy smith takes what lies at hand (the rolled parts). A practised smith adds a pommel.
function smithParts(smith, itemId){
  const d=ITEMS[itemId], name=d&&d.type==='weapon'&&WEAPON_SPRITE[d.family], info=name&&TOOLGEN.parts(name);
  if(!info) return null;
  const prefs=GEAR_PREFS[smith.kind]||{}, bias=(prefs.heavy||0)-(prefs.light||0);
  const skill=Math.min(1, 0.3+(statDex(smith)/DEX_CAP)*0.4+((smith.level||1)-1)*0.06);
  if(rand()>skill) return null;
  let head=0, best=-Infinity;
  info.heads.forEach((h,i)=>{ if(h.rare) return; const sc=bias>=0 ? h.str*h.pen : h.str/h.pen; if(sc>best){ best=sc; head=i; } });
  return { head, len:bias>0?info.lens-1:(bias<0?0:Math.floor(info.lens/2)), shaft:bias>0?'iron':(bias<0?'bone':'wood'), pommel:(smith.level||1)>=HASTE_LEVEL?1:(rand()<0.4?1:0) };
}
function forgeItem(itemId, smith){
  let q=0.92;
  if(smith){
    q += (statDex(smith)/DEX_CAP)*0.05;
    q += (statLuck(smith)/LUCK_CAP)*0.05;
    q += ((Math.min(smith.level||1,TABLE_LEVELS)-1)/(TABLE_LEVELS-1))*0.05;
  }
  q += rand()*0.04;
  const inst={ id:itemId, q:+Math.min(1.15, q).toFixed(3), s:Math.floor(rand()*1e9) };
  const pp=smith&&smithParts(smith,itemId); if(pp) inst.pp=pp;
  const mk=smith&&raceOf(smith); if(mk) inst.mk=mk;       // the smith's make: an ork forges as orks forge (gear-forms.js)
  return inst;
}

function gearAppeal(c, item){
  const def=instDef(item);
  const prefs=GEAR_PREFS[c.kind];
  if(!def || !prefs) return 0;
  // Weapons only if the kind touches this category at all
  if(def.type==='weapon'){
    const allowed=WEAPON_AFFINITY[c.kind]||[];
    if(!allowed.includes(def.cat)) return 0;
  }
  const base=(def.tags||[]).reduce((sum,t)=> sum + (prefs[t]||0), 0);
  if(base<=0) return 0;
  // Within what is allowed, simply: the stronger the piece, the more wanted
  return base + instScore(item);
}

// Welches getragene Stueck wuerde die Kreatur am ehesten hergeben?
function worstCarried(c, forItem){
  const def=instDef(forItem);
  if(!def || !c.inventory || !c.inventory.length) return -1;
  let worstIdx=-1, worstAppeal=Infinity;
  const want=new Set(slotsOfItem(forItem));
  c.inventory.forEach((inst,i)=>{
    const d=instDef(inst);
    if(!d) return;
    // only a piece that sits in the way (same slot) is traded
    if(!slotsOfItem(inst).some(s=>want.has(s))) return;
    const a=gearAppeal(c, inst);
    if(a<worstAppeal){ worstAppeal=a; worstIdx=i; }
  });
  return worstIdx;
}

// Three slots: body (armour), right hand (weapon), left hand (shield). A two-handed weapon takes both hands.
function slotsOfItem(v){
  const d=instDef(v); if(!d) return [];
  if(d.type==='seal') return [];
  if(d.type==='armor') return ['body'];
  if(d.type==='shield') return ['lh'];
  return d.hands===2 ? ['rh','lh'] : ['rh'];
}
// Two hands: one-handed melee weapons may fill both (a second weapon instead of a shield, the thief's way); `pin` marks what the player put on last
const DUAL_KINDS=new Set(['thief','darkelf','goblin','kitsune']);   // two-blade artists: no penalty for the off hand, and they prefer a second weapon to a shield
const OFFHAND_FACTOR=0.8;
const isDualWeapon=d=>!!d && d.type==='weapon' && d.hands===1 && d.cat==='melee';
function wornSlots(c){
  const s={ rh:null, lh:null, body:null }, dual=DUAL_KINDS.has(c.kind);
  const key=i=>instScore(i)+(dual&&(instDef(i)||{}).type==='weapon'?500:0);
  (c.inventory||[]).filter(inst=>!inst.off).sort((a,b)=>((b.pin||0)-(a.pin||0))||(key(b)-key(a))).forEach(inst=>{
    const d=instDef(inst); if(!d||d.type==='seal') return;
    const hands=(d.hands===2&&giftOn(c,'twoHandOne'))?1:d.hands;
    if(d.type==='armor'){ if(!s.body && !giftOn(c,'noArmor')) s.body=inst; }
    else if(d.type==='shield'){ if(!s.lh && !giftOn(c,'noShield')) s.lh=inst; }
    else if(hands===2){ if(!s.rh && !s.lh){ s.rh=inst; s.lh=inst; } }
    else if(!s.rh) s.rh=inst;
    else if(!s.lh && isDualWeapon(d) && isDualWeapon(instDef(s.rh))) s.lh=inst;
  });
  return s;
}
// what a creature really wields: per slot the best piece wins, whatever else it carries is baggage
function wornItems(c){ const s=wornSlots(c), out=[]; [s.rh,s.lh,s.body].forEach(i=>{ if(i && !out.includes(i)) out.push(i); }); return out; }
// the weapon of the hand that strikes next (the hands alternate when both hold one)
function activeWeapon(c){
  const s=wornSlots(c), w=i=>i&&(instDef(i)||{}).type==='weapon'?i:null, a=w(s.rh), b=s.lh!==s.rh?w(s.lh):null;
  return (a&&b)?(c.handTurn?b:a):(a||b);
}
const dualWielding=c=>{ const s=wornSlots(c); return !!(s.rh&&s.lh&&s.rh!==s.lh&&(instDef(s.rh)||{}).type==='weapon'&&(instDef(s.lh)||{}).type==='weapon'); };
// Zweihandwaffen belegen zwei Inventarplaetze
function itemSlotCost(v){
  const d=instDef(v);
  return (d && d.hands===2) ? 2 : 1;
}
function usedSlots(c){
  return (c.inventory||[]).reduce((n,inst)=> n+itemSlotCost(inst), 0);
}

// Only creatures with usesEquipment benefit from worn equipment.
// Imps duerfen Ausruestung tragen (liefern, einlagern), profitieren aber nicht davon.
function usesEquipment(c){
  const s=SPECIES[c.kind];
  return !!((s && s.usesEquipment) || c.corrupted || c.gearUser);     // gearUser: in the Ludus every fighter profits from what it wears (gear is the progression there)
}

function levelScale(level){ return 1 + LEVEL_SCALE_PER_LEVEL*((level||1)-1); }

// Rolls the individual deviation: no two creatures are exactly alike
function rollVariance(){ return 0.9 + rand()*0.2; }

// Rohwerte einer neuen Kreatur aus ihrer Art ableiten
function rollStats(kind){
  const s=SPECIES[kind];
  return {
    baseHp: Math.max(1, Math.round(s.hp*rollVariance())),
    baseStrength: Math.max(1, +(s.strength*rollVariance()).toFixed(2)),
    baseDefense: Math.round(s.defense*rollVariance()),
    baseDex: Math.max(1, Math.round(s.dex*rollVariance())),
    baseSpeed: +(s.speed*rollVariance()).toFixed(2),
    baseTempo: +(s.tempo*rollVariance()).toFixed(2),
    luck: Math.round(rand()*LUCK_CAP),   // Luck is rolled once and never grows
    loyalty: s.loyalty,
    kills: 0,
    goldEarned: 0
  };
}

// --- Abgeleitete Werte (Stufe, Ausruestung) ---
// Skill points (spent on the world map) make the player's side stronger by a percentage per point: the Dungeon Lord and the dungeon's creatures.
const SKILLS=[
  { id:'lordHp',      group:'Dungeon Lord', label:'Leben',          step:1.06, text:'+6 % Leben pro Punkt' },
  { id:'lordStr',     group:'Dungeon Lord', label:'Stärke',         step:1.06, text:'+6 % Stärke pro Punkt' },
  { id:'lordReserve', group:'Dungeon Lord', label:'Lebensreserve',  step:1.10, text:'+10 % Reserve im bewusstlosen Zustand pro Punkt' },
  { id:'creatureHp',  group:'Dungeon',      label:'Kreaturen: Leben',  step:1.05, text:'+5 % Leben für alle Kreaturen pro Punkt' },
  { id:'creatureStr', group:'Dungeon',      label:'Kreaturen: Stärke', step:1.05, text:'+5 % Stärke für alle Kreaturen pro Punkt' },
  { id:'impTempo',    group:'Dungeon',      label:'Imps: Eifer',       step:1.04, text:'+4 % Tempo der Imps pro Punkt' },
  { id:'startGold',   group:'Dungeon',      label:'Startgold',         step:null, gold:2, text:'+200 Gold zu Levelbeginn pro Punkt' }       // (gold: units, shown ×100; whole units, a store holds whole coins)
];
function skillRank(id){ return ((typeof campaign!=='undefined' && campaign && campaign.skills && campaign.skills[id]) || 0) + (typeof artifactRanks==='function'&&typeof campaign!=='undefined'?artifactRanks(campaign,id):0); }
function skillMult(id){ const s=SKILLS.find(x=>x.id===id); return s&&s.step ? DMath.pow(s.step, skillRank(id)) : 1; }
// strength without equipment: what the arm brings (the weapon's own bonus comes on top)
function wielderStrength(c){ return Math.max(1,(c.baseStrength||1)*levelScale(c.level)); }
function statStrength(c){
  const eq=equipmentBonus(c);
  const m = c.kind==='dungeonlord' ? skillMult('lordStr') : (factionOf(c)==='evil' ? skillMult('creatureStr') : 1);
  return Math.max(1, Math.round(((c.baseStrength||1)*levelScale(c.level)+eq.strength)*m*(c.weakTicks>0?0.7:1)*(c.rageTicks>0?1.4:1)*(c.berserkTicks>0?BERSERK_STRENGTH:1)*(c.strMult||1)*giftMul(c,'strength')*(1+giftParam(c,'rage')*(1-Math.max(0,c.hp)/Math.max(1,c.maxHp||c.hp||1)))));
}
function statMaxHp(c){
  const m = c.kind==='dungeonlord' ? skillMult('lordHp') : (factionOf(c)==='evil' ? skillMult('creatureHp') : 1);
  return Math.max(1, Math.round((c.baseHp||1)*levelScale(c.level)*m*giftMul(c,'maxHp')*(c.hpMult||1)));
}
function statDefense(c){
  const eq=equipmentBonus(c);
  return Math.max(0,((c.baseDefense||0)+eq.defense+(c.tempDefense||0))*giftMul(c,'defense')*(giftOn(c,'frail')?0.5:1)); // skaliert NICHT mit Stufe
}
function defenseReduction(c){ const d=statDefense(c); return d/(d+DEFENSE_K);
}
function statDex(c){
  const s=SPECIES[c.kind]||{dexGrowth:0.05};
  const eq=equipmentBonus(c);
  const grown=(c.baseDex||0)*(1+s.dexGrowth*((c.level||1)-1));
  return Math.max(0, Math.min(DEX_CAP, Math.round((grown+eq.dex)*giftMul(c,'dodge'))));
}
function statSpeed(c){
  const eq=equipmentBonus(c);
  return Math.max(0.2, (c.baseSpeed||1)+eq.speed);
}
