// Dungeon Lord, the level game: combat: factions, grudges, attacks, fainting and death, morale, fighting and strikes (blows and shots).
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Kampf =====
// Hostility is not a property but a question with three sources:
// faction (for good), grudge (runs out), task (ends with the job).
const GRUDGE_TICKS=220;          // so lange traegt eine Kreatur ihren Groll
const FAINT_OVERKILL_RATIO=0.5;  // Ueberschuss ueber halbe Max-HP toetet immer
const FAINT_BASE=0.15;           // Grundchance auf Bewusstlosigkeit
const FAINT_ARENA_BONUS=0.40;    // in the arena nobody fights to destroy
const FAINT_LUCK_WEIGHT=1.2;     // Glueck schlaegt spuerbar durch
const UNCONSCIOUS_TICKS=180;     // bis zum Erwachen, falls niemand eingreift

function factionOf(c){ return c.faction || 'evil'; }

// Does the creature bear a grudge against a target?
function hasGrudge(c, target){
  if(!c.grudges) return false;
  const g=c.grudges[target.id];
  return !!g && g>0;
}

function addGrudge(c, target, ticks){
  if(!c || !target || c===target) return;
  c.grudges=c.grudges||{};
  c.grudges[target.id]=Math.max(c.grudges[target.id]||0, ticks||GRUDGE_TICKS);
}

function tickGrudges(c){
  if(!c.grudges) return;
  for(const id of Object.keys(c.grudges)){
    c.grudges[id]--;
    if(c.grudges[id]<=0) delete c.grudges[id];
  }
}

// The central question: are these two hostile right now? notOwnAim: not counting a's own aim at b (whether a's target is still a foe: an aim
// alone keeps nothing alive, or a hunt for a grudge that ran out never ended)
function areHostile(a, b, notOwnAim){
  if(!a || !b || a===b) return false;
  if(a.captive || b.captive || a.dormant || b.dormant || a.imprisoned || b.imprisoned) return false;       // (prisoners only fight one another, over food: tickPrisoner)       // a prisoner and a sleeping dragon are left alone (sites)
  if(a.unconscious || b.unconscious){
    // the fallen Dungeon Lord stays vulnerable to the other side
    const lord=a.unconscious&&a.kind==='dungeonlord'?a:(b.unconscious&&b.kind==='dungeonlord'?b:null);
    if(!lord) return false;
    const other=lord===a?b:a;
    return !other.unconscious && factionOf(other)!==factionOf(lord);
  }
  if(factionOf(a)!==factionOf(b)){ if(!(state.arena&&arenaAllied(a,b))) return true; }    // faction (allies of an arena pact are not, while it holds)
  if(hasGrudge(a,b) || hasGrudge(b,a)) return true; // Groll
  if(b.fightTarget===a || (a.fightTarget===b && !notOwnAim)) return true;       // a task (the arena's duel), or one who goes for it
  return false;
}

// --- Schadensberechnung ---
// Reihenfolge: Ausweichen -> Glueck -> Verteidigung -> Mindestschaden
// The Dungeon Lord does not die at once: he falls unconscious in the throne room with a reserve of life. Heroes may strike him there;
// when the reserve is spent he is lost and the run is over (design: "Der Tod des Dungeon Lords").
const LORD_FAINT_TICKS=240;
function faintLord(c){
  const th=tilesOfRoom('throne')[0];
  if(possessed===c) endPossession();
  c.unconscious=true; c.unconsciousTimer=LORD_FAINT_TICKS; c.hp=0; c.path=[]; c.fightTarget=null; c.anim=null; c.state='unconscious';
  if(th){ c.x=th.x; c.y=th.y; c.renderX=th.x; c.renderY=th.y; }
  logEvent(`Der Dungeon Lord wurde niedergestreckt und liegt bewusstlos im Thronsaal. Reserve: ${Math.max(0,Math.round(state.war.lordPool||0))}.`, c.x, c.y);
}
// happiness is fighting spirit (docs/design.md, "Kampfwerte und Wert in Orks"): a content creature strikes with full force, an unhappy one up to a fifth weaker; beasts and the undead feel nothing (full force)
const MOOD_DAMAGE=0.2;
const moodMul=c=>c&&c.happiness!==undefined?1-MOOD_DAMAGE*(100-Math.max(0,Math.min(100,c.happiness)))/100:1;
function resolveAttack(attacker, defender, context){
  if(defender.removed) return { dodged:true, damage:0 };
  helpCall(defender, attacker);       // (struck at, hit or not: it calls for help)
  if(state.arena&&arenaAllied(attacker,defender)) arenaBetray(attacker,defender);       // striking an ally breaks the pact
  if(defender.kind==='dungeonlord' && defender.unconscious){          // the reserve takes the blow
    const w=state.war; let dmg=Math.max(MIN_DAMAGE, Math.round(statStrength(attacker)*(1-defenseReduction(defender))));
    w.lordPool=(w.lordPool||0)-dmg; defender.hitAt=Date.now();
    dbg('combat', `${actorLabel(attacker)} trifft den bewusstlosen Dungeon Lord für ${dmg}, Reserve ${Math.max(0,Math.round(w.lordPool))}`);
    hitFx(attacker, defender, dmg, false, false);
    if(w.lordPool<=0 && !w.over){ w.over='lost'; w.lostBy='lord'; logEvent('Der Dungeon Lord ist gefallen. Der Run ist vorbei.', defender.x, defender.y); }
    return { dodged:false, damage:dmg, outcome:'hit' };
  }
  // Ausweichen
  if(rand()*100 < statDex(defender)){
    defender.dodgeAt=Date.now();
    combatText(attacker,defender,'miss');
    return { dodged:true, damage:0 };
  }
  let dmg=statStrength(attacker)*moodMul(attacker);
  let crit=false, soaked=false;

  // Glueck des Angreifers: doppelter Schaden
  if(rand()*100 < statLuck(attacker)){ dmg*=2; crit=true; }
  // Glueck des Verteidigers: halbierter Schaden
  if(rand()*100 < statLuck(defender)){ dmg*=0.5; soaked=true; }

  // the blow is a vector of cut, pierce and blunt; each part meets the defence against its own kind, the species' and the size's factors
  const prof=attackProfile(attacker), shares=prof.map((s,i)=>{ const d=defenseVs(defender,DMG_KINDS[i]); return dmg*s*(1-d/(d+DEFENSE_K))*resistOf(defender,i); });
  const tires=sleepsLikeUs(defender) && defender.kind!=='dungeonlord';        // blunt force half bruises, half wears the victim out
  dmg = Math.max(MIN_DAMAGE, Math.round((shares[0]+shares[1]+shares[2]*(tires?1-BLUNT_FATIGUE:1))*giftMul(defender,'damageTaken')));
  const tiredBy=tires?shares[2]*BLUNT_FATIGUE/Math.max(1,statMaxHp(defender))*100*FATIGUE_WEIGHT*giftMul(defender,'fatigueTaken'):0;
  if(dmg>=defender.hp && factionOf(defender)==='good'){          // a guardian angel catches one deadly blow
    const ga=state.creatures.find(o=>o.kind==='guardian' && knows(o,'ward') && o!==defender && !o.wardUsed && !o.unconscious && factionOf(o)==='good' && Math.abs(o.x-defender.x)+Math.abs(o.y-defender.y)<=5);
    if(ga){ ga.wardUsed=true; dmg=Math.max(0,defender.hp-1); logEvent(`${actorLabel(ga)} fängt den tödlichen Schlag für ${actorLabel(defender)} ab!`, defender.x, defender.y); }
  }
  if(defender.kind==='herakles' && !state.war.peltTaken) dmg=Math.max(1,Math.round(dmg*0.25));      // the lion pelt

  if(dmg>=defender.hp && giftOn(defender,'cheatDeath') && !defender.cheatUsed){ defender.cheatUsed=true; dmg=Math.max(0,Math.round(defender.hp)-1); logEvent(`${actorLabel(defender)} entgeht knapp dem Tod!`, defender.x, defender.y); }
  const overkill = Math.max(0, dmg - defender.hp);
  defender.hp -= dmg;
  defender.hitAt=Date.now();          // for the hit feedback
  defender.hitHard=crit;

  { const ls=giftParam(attacker,'lifesteal'); if(ls>0 && attacker.hp>0) attacker.hp=Math.min(attacker.maxHp||statMaxHp(attacker), attacker.hp+Math.max(1,Math.round(dmg*ls))); }
  { const th=giftParam(defender,'thorns'); if(th>0 && attacker.hp>0 && attacker!==defender){ attacker.hp-=Math.max(1,Math.round(dmg*th)); attacker.hitAt=Date.now(); if(attacker.hp<=0){ attacker.hp=0; knockOutOrKill(attacker,0,defender,null); } } }
  if(attacker.kind==='vampire' && attacker.hp>0) attacker.hp=Math.min(attacker.maxHp, attacker.hp+Math.max(1,Math.round(dmg*(hasPerk('blood_pact')?0.65:0.4))));   // the bite heals
  let outcome='hit';
  if(defender.hp<=0){
    defender.hp=0;
    outcome = knockOutOrKill(defender, overkill, attacker, context);
  } else if(tiredBy>0){
    if(!Number.isFinite(defender.energy)) defender.energy=ENERGY_MAX;
    defender.energy=Math.max(0,defender.energy-tiredBy);
    if(defender.energy<=0){ if(state.arena&&state.arena.deathmatch){ killCreature(defender,attacker); outcome='killed'; } else { faintCreature(defender,true); outcome='fainted'; } }       // out of strength before out of life: falls asleep, never dies of it
  }
  if(outcome!=='hit' && attacker.hp>0){ const oh=giftParam(attacker,'onKillHeal'); if(oh>0) attacker.hp=Math.min(attacker.maxHp||statMaxHp(attacker), attacker.hp+Math.round((attacker.maxHp||statMaxHp(attacker))*oh)); if(giftOn(attacker,'onKillStamina')) attacker.stamina=STAMINA_MAX; }
  if(outcome==='hit') applyHitEffects(attacker,defender,shares,(activeWeapon(attacker)&&instDef(activeWeapon(attacker))||{}).family);
  dbg('combat', `${actorLabel(attacker)} trifft ${actorLabel(defender)} für ${dmg}${crit?' (kritisch)':''} → ${Math.max(0,Math.round(defender.hp))}/${defender.maxHp}${outcome!=='hit'?' · '+outcome:''}`);
  hitFx(attacker, defender, dmg, crit, outcome==='killed');
  return { dodged:false, damage:dmg, crit, soaked, outcome, profile:prof };
}

// Unconscious or dead? Decided by the damage over, luck and context.
function knockOutOrKill(victim, overkill, killer, context){
  if(victim.kind==='dungeonlord'){ faintLord(victim); return 'fainted'; }
  if(state&&state.arena&&state.arena.deathmatch){ killCreature(victim, killer); return 'killed'; }       // life or death
  if(state&&state.arena&&(state.arena.noDeath||(state.arena.mercy&&victim.arenaTeam===0))){ faintCreature(victim); return 'fainted'; }       // nobody dies in the pit; the first bouts of a Ludus run cannot kill the team
  const limit=statMaxHp(victim)*FAINT_OVERKILL_RATIO;
  if(overkill>=limit) { killCreature(victim, killer); return 'killed'; }

  let chance=FAINT_BASE;
  chance += (statLuck(victim)/100)*FAINT_LUCK_WEIGHT;
  chance += (1 - overkill/Math.max(1,limit))*0.25;   // knapp besiegt = bessere Chance
  if(context==='arena' || (state&&state.arena&&state.arena.hpWins)) chance+=FAINT_ARENA_BONUS;       // the Ludus's bouts are not fought to the death either (only a crushing blow kills)
  if(context==='portal') chance-=0.2;

  if(rand()<chance){ faintCreature(victim); return 'fainted'; }
  killCreature(victim, killer);
  return 'killed';
}

// A creature's base symbol, for effects and the combat bar
function creatureEmoji(c){
  switch(c.kind){
    case 'imp': return '👹';
    case 'fly': return '🪰';
    case 'beetle': return '🪲';
    case 'hound': return '🐕';
    case 'warlock': return '🧙';
    case 'barbarian': return '🧔';
    case 'thief': return '🥷';
    case 'wizard': return '🧙‍♂️';
    case 'knight': return '🤺';
    case 'dwarfking': case 'arthur': return '👑';
    case 'herakles': return '🦁';
    case 'oberon': return '🧚';
    case 'archer': case 'monk': case 'paladin': case 'dwarf': case 'giant': case 'ork': case 'goblin': case 'troll': case 'skeleton': case 'ghoul': case 'priest': case 'darkelf': case 'vampire': case 'dryad': case 'golem': return SPECIES[c.kind].icon;
    case 'dungeonlord': return '👿';
    case 'elf': return '🧝';
    default: return (SPECIES[c.kind]&&SPECIES[c.kind].icon)||'❔';
  }
}

function faintCreature(c,asleep){
  c.unconscious=true;
  if(!asleep) c.scars=(c.scars||0)+1;       // knocked out: a scar for life (user; the SVG figures show them)
  c.unconsciousTimer=asleep?Math.round(UNCONSCIOUS_TICKS*0.5):UNCONSCIOUS_TICKS;
  c.asleep=!!asleep; c.stunTicks=0;
  if(!asleep) c.hp=0;
  c.path=[]; c.fightTarget=null;
  leaveSmelter(c); leaveForge(c);
  logEvent(asleep?`${actorLabel(c)} schläft vor Erschöpfung ein.`:`${actorLabel(c)} sinkt bewusstlos zu Boden.`, c.x, c.y);
}

// A fallen creature may drop what it wore; the rest is lost. Common pieces fall more often than rare ones.
const LOOT_CHANCE={ crude:0.6, plain:0.5, fine:0.35, epic:0.2 };
function dropLoot(c){
  if(c.faction==='good' && c.category==='hero' && rand()<0.3){          // a fallen hero may leave a scroll with one of its abilities
    const ids=knownAbilities(c).filter(id=>!ABILITIES[id].passive);
    if(ids.length){ const id=ids[Math.floor(rand()*ids.length)]; state.looseItems.push({ kind:'book', label:'Schriftrolle: '+ABILITIES[id].name, ability:id, x:c.x, y:c.y, reservedBy:null }); }
  }
  if(c.carryGold){ dropGold(c.x,c.y,c.carryGold); c.carryGold=0; }       // a worker of the other side drops the gold it was carrying home
  if(c.loot){ state.gold+=c.loot; logEvent(`${actorLabel(c)} lässt ${gd(c.loot)} gestohlenes Gold fallen.`, c.x, c.y); c.loot=0; }
  if(c.kind==='imp' || !c.inventory || !c.inventory.length) return;
  const kept=[];
  c.inventory.forEach(inst=>{
    const d=instDef(inst); if(!d) return;
    if(rand()<(LOOT_CHANCE[d.tier]||0.4)){ state.looseItems.push(looseOf(asInstance(inst), c.x, c.y)); kept.push(instLabel(inst)); }
  });
  c.inventory=[];
  if(kept.length) logEvent(`${actorLabel(c)} lässt ${kept.join(', ')} fallen.`, c.x, c.y);
}
function killCreature(c, killer){
  if(c.kind==='dungeonlord'){ if(!c.unconscious) faintLord(c); return; }
  if(c.removed) return;        // a creature dies once, however many blows were already on their way
  if(c.kind==='phoenix' && !c.reborn && knows(c,'rebirth')){ c.reborn=true; c.hp=Math.round(c.maxHp*0.6); c.unconscious=false; logEvent(`${actorLabel(c)} verbrennt und steigt aus der Asche wieder auf!`, c.x, c.y); emitFx('claim', c.x, c.y); return; }
  c.removed=true;
  if(c.carryingPrisoner) CARGO.prisoner.abandon(c);
  state.creatures.forEach(o=>{ if(o!==c && !o.removed && bondOf(o,c)>=BOND_FRIEND){ if(o.state!=='fighting'){ startAntic(o,'grief','😢',26); } if(o.happiness!==undefined) o.happiness=Math.max(0,o.happiness-20); if(killer) addGrudge(o, killer); logEvent(`${o.name} trauert um ${c.name}.`, o.x, o.y); } });
  dbg('kill', `${actorLabel(c)} stirbt${killer?' durch '+actorLabel(killer):''} bei ${c.x},${c.y}`);
  if(c.kind==='dungeonlord'){
    if(possessed===c) endPossession();
    state.creatures=state.creatures.filter(o=>o!==c);
    state.war.lordTimer=LORD_RESPAWN_TICKS;
    logEvent('Der Dungeon Lord wurde niedergestreckt. Er sammelt sich im Thronsaal neu.', c.x, c.y);
    return;
  }
  if(c.isBoss && c.faction==='good') state.war.bossDead=true;
  if(killer){ killer.kills=(killer.kills||0)+1; grantXp(killer, 3); }
  if(c.category==='hero'){ state.war.heroKills=(state.war.heroKills||0)+1; if(c.name==='Der Ritter') state.war.knightDead=true; }
  // a bounty only on the special ones (user, November 2026): the knight who leads the last of them, the named champions, the bosses; a common recruit
  // leaves only what it carried
  if(c.faction==='good'&&(c.name==='Der Ritter'||c.champion||c.isBoss)){
    const bounty=HERO_GOLD_REWARD*(c.level||1)*(c.isBoss?2:1);
    state.gold+=bounty;
    logEvent(`Kopfgeld: ${gd(bounty)} Gold für ${actorLabel(c)}.`, c.x, c.y);
  }
  dropLoot(c);
  state.creatures=state.creatures.filter(o=>o!==c);
  state.imps=state.imps.filter(o=>o!==c);
  state.corpses.push({ id: corpseIdCounter++, x:c.x, y:c.y, kind:c.kind, level:c.level, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null, byAlly:!!(killer && killer!==c && factionOf(killer)===factionOf(c)) });       // (killed by its own side: the arena's idea)
  logEvent(`${actorLabel(c)} wurde erschlagen.`, c.x, c.y);
}

// The unconscious recover slowly if nobody steps in
function tickUnconscious(c){
  if(!c.unconscious) return true;
  if(c.imprisoned){ tickPrisoner(c); return true; }
  c.unconsciousTimer--;
  if(c.unconsciousTimer<=0){
    c.unconscious=false;
    if(c.asleep){ c.asleep=false; c.energy=45; c.hp=Math.max(1,c.hp); logEvent(`${actorLabel(c)} erwacht erholt.`, c.x, c.y); }
    else { c.hp=Math.max(1, Math.round(statMaxHp(c)*(c.kind==='dungeonlord'?0.5:0.25))); logEvent(`${actorLabel(c)} kommt wieder zu sich.`, c.x, c.y); }
  }
  return true;
}

// --- Moral ---
// No new value: morale comes from life, loyalty
// and contentment. Who is loyal and in good spirits holds out longer.
function moraleOf(c){
  const hpRatio=c.hp/Math.max(1,statMaxHp(c));
  let m=hpRatio*100;
  if(c.loyalty!==undefined) m += (c.loyalty-50)*0.4;      // treue Kreaturen bleiben
  if(c.happiness!==undefined) m += (c.happiness-50)*0.2;  // unzufriedene weniger
  return Math.max(0, Math.min(100, Math.round(m)));
}

// The workers of both sides (imps; the good side's craftsmen): they fight only the other side's workers and run from everything else (user, November 2026);
// berserk (the spell, or foes in the throne room) makes them stand against anyone
const isLaborer=c=>!!c&&(!c.kind||c.kind==='imp'||c.category==='worker');
const laborerAvoids=(c,o)=>isLaborer(c)&&!(c.berserkTicks>0)&&!isLaborer(o);       // c runs from o and does not pick it as a target
// When does a creature retreat?
function shouldFlee(c){
  if(c.berserkTicks>0) return false;       // berserk: to the death
  if(state&&state.arena&&state.arena.deathmatch) return false;       // a tournament bout is to the end: nobody runs
  const sp=SPECIES[c.kind]||{};
  if(!sp.canFight) return true;            // Imps fliehen immer
  if(c.category==='undead') return false;  // Untote kennen keine Furcht
  if(c.category==='hero') return false;    // Helden weichen nicht
  if(c.kind==='dungeonlord') return false;       // he holds the throne: beaten, he faints into it (below 40 % of his life he ran up to 42 tiles off, December 2026)
  if(giftOn(c,'fearless')) return false;
  return moraleOf(c) < 40;
}

function moraleLabel(c){
  const m=moraleOf(c);
  if(m>=75) return 'kampfeslustig';
  if(m>=50) return 'gefasst';
  if(m>=25) return 'angeschlagen';
  return 'fluchtbereit';
}

// --- Zielwahl nach Kampfstil ---
// Kaempft die Kreatur gerade? Rueckgabe true = Tick verbraucht.
// Ranged attacks need a clear line: a wall between shooter and target stops arrows, bolts and spells (a Bresenham walk over the tiles in between).
function lineClear(x0,y0,x1,y1){
  const dx=Math.abs(x1-x0), dy=Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1; let err=dx-dy, x=x0, y=y0;
  while(true){
    const e2=2*err; if(e2>-dy){ err-=dy; x+=sx; } if(e2<dx){ err+=dx; y+=sy; }
    if(x===x1 && y===y1) return true;
    const t=state.grid[y]&&state.grid[y][x]; if(!t || t.type==='rock' || t.type==='bedrock') return false;
  }
}
// can `from` walk to `to` in at most `limit` steps (flyers: always)? It must get onto a walkable tile next to `to`: a foe behind a wall gets at
// nobody. (A tile next to `to` counted even when it was rock: the imps digging into Alberich's walled hall fled from him inside, at Iota's dwarf
// gate for 5000 ticks, and the hall was never opened; December 2026)
function canReach(from,to,limit){
  if((SPECIES[from.kind]||{}).flies || from.flying) return true;
  const seen=new Set([from.x+','+from.y]); let frontier=[[from.x,from.y]];
  for(let d=0;d<limit&&frontier.length;d++){ const next=[];
    for(const [x,y] of frontier) for(const [nx,ny] of neighbors(x,y)){ const k=nx+','+ny; if(seen.has(k)||!isWalkable(nx,ny)) continue; if(Math.abs(nx-to.x)+Math.abs(ny-to.y)<=1) return true; seen.add(k); next.push([nx,ny]); } frontier=next; }
  return Math.abs(from.x-to.x)+Math.abs(from.y-to.y)<=1;
}
function tickCombat(c){
  if(c.unconscious) return tickUnconscious(c);
  if(c.berserkTicks>0 && c.berserkTicks<1e8) c.berserkTicks--;
  tickGrudges(c);

  // Rueckzug: Imps immer, andere je nach Moral. A fighter runs (a sprint that costs stamina) towards the tile that is farthest from the threat; with nowhere to go it turns and fights.
  if(c.desperate>0) c.desperate--;
  else if(shouldFlee(c)){
    // a threat is one that can actually get at us: an intruder behind water or rock a few tiles away does not stop the work (the imps used to freeze for good)
    const threat=state.creatures.concat(state.imps).filter(o=> o!==c && !o.held && !o.unconscious && areHostile(o,c) && (!isLaborer(c)||laborerAvoids(c,o)) && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=5 && canReach(o,c,10))
      .sort((p,q)=>(Math.abs(p.x-c.x)+Math.abs(p.y-c.y))-(Math.abs(q.x-c.x)+Math.abs(q.y-c.y)))[0];
    if(threat){
      c.fightTarget=null;
      helpCall(c,threat);       // (who runs, calls)
      if(!(SPECIES[c.kind]||{}).canFight){            // imps and the like keep to the old way: any far tile
        rememberScare(c,threat);       // (and remember where: the imps leave the work there alone for a while, TUNING.danger in game/13b-desires.js)
        const away=bfsFind(c.x, c.y, (x,y)=> Math.abs(x-threat.x)+Math.abs(y-threat.y) >= 7 && !tileOccupied(x,y,c));
        if(away){ c.path=away.path; c.state='fleeing'; stepAlong(c); return true; }
        const any=pickWanderTarget(c);
        if(any){ c.path=any.path; c.state='fleeing'; stepAlong(c); return true; }
        return false;
      }
      // the run is committed to for a few steps (no shuffling back and forth); then the way is chosen anew
      if(!(c.path&&c.path.length&&c.fleeCool>0&&c.state==='fleeing'&&!tileOccupied(c.path[0].x,c.path[0].y,c))){ c.path=fleePlan(c,threat)||[]; c.fleeCool=5; } else c.fleeCool--;
      const plan=c.path.length?c.path:null;
      if(plan){ c.state='fleeing'; if(!c.exhausted && staminaOf(c)>0 && !giftOn(c,'noFlight')){ if(!giftOn(c,'sprintFree')) spendStamina(c,Math.round(STAMINA_SPRINT_COST*giftMul(c,'staminaCost')),STAMINA_SPRINT_PAUSE); stepAlong(c,SPRINT_SPEED); } else stepAlong(c); return true; }
      c.desperate=8;       // cornered: turn and fight
    } else { if(c.state==='fleeing') c.state='idle'; return false; }
  }

  // Ziel noch gueltig?
  if(c.fightTarget && (c.fightTarget.removed || (c.fightTarget.unconscious && c.fightTarget.kind!=='dungeonlord') || c.fightTarget.held
      || !areHostile(c, c.fightTarget, true) || offLeash(c, c.fightTarget))) c.fightTarget=null;

  if(!c.fightTarget) c.fightTarget=pickFightTarget(c);
  if(!c.fightTarget) return false;

  const t=c.fightTarget;
  let d=Math.abs(t.x-c.x)+Math.abs(t.y-c.y);
  const spec=strikeSpec(c), reach=spec.reach, stance=stanceOf(c);
  // combat stance (aggressive): a foe one tile out of reach is closed in with the blow itself, so a runner is still hit
  const way=leashWay(c);
  if(stance==='aggressive' && d===reach+1 && (c.swingBudget||0)+1>=swingCostOf(c)){
    const res=bfsFind(c.x, c.y, (x,y)=> canStrikeFrom(spec,x,y,t), way);
    if(res && res.path.length===1){ stanceMove(c,res.path[0]); d=Math.abs(t.x-c.x)+Math.abs(t.y-c.y); c.lungeAt=Date.now(); c.aim=null; }       // the lunge follows the runner: the blow is aimed where he is now
  }
  if(!canStrikeFrom(spec,c.x,c.y,t)){
    // Heranrücken (a shooter also steps up until no wall is in the way, a spear until the foe is in its line)
    // a free spot to strike from (a comrade already standing on the best one sends the others round it), else any
    const res=bfsFind(c.x, c.y, (x,y)=> canStrikeFrom(spec,x,y,t) && !tileOccupied(x,y,c), way) || bfsFind(c.x, c.y, (x,y)=> canStrikeFrom(spec,x,y,t), way);
    if(res){ c.path=res.path; c.state='engaging'; c.aim=null; stepAlong(c); return true; }       // whoever has to close in again aims anew when he gets there
    c.fightTarget=null;
    return false;
  }

  c.state='fighting';
  c.verb='attack'; c.actTarget={ x:t.x, y:t.y };
  // the target tile is fixed when the wind-up begins: a slow blow can be dodged by stepping away, a shot is aimed ahead of a runner
  if(!c.aim || c.aimFor!==t || state.tickCount-(c.aimTick||0)>14){ c.aim=aimTile(c,t,spec); c.aimFor=t; c.aimTick=state.tickCount; }
  if(!windup(c)) return true;                // still raising the weapon
  const out=doStrike(c,spec,c.aim); c.aim=null; c.aimFor=null;
  if(out.killedTarget) c.fightTarget=null;
  else if(stance==='kite' && reach>1 && d<=1) kiteBack(c,t);       // a caster with a foe at its throat gives a step
  return true;
}

// ===== Strikes: one rule for blows and shots (docs/design.md, "Ausrüstung und Waffen") =====
// A blow is a short strike over a few tiles in front of the wielder, a shot is a strike that flies on, tile by tile, over several ticks.
// Both are aimed at a tile, not at a creature: whoever stands on a tile the strike crosses is rolled for. Allies are never hit.
const PROJECTILES={ bow:{ speed:2, drop:0.03 }, crossbow:{ speed:3, drop:0.02 }, javelin:{ speed:1.5, drop:0.05 }, wandFire:{ speed:1.5, drop:0.04 }, wandBolt:{ speed:3, drop:0 }, wandIce:{ speed:1, drop:0.05 } };
function weaponInstOf(c){ return activeWeapon(c)||null; }
// what the creature strikes with right now: a blow (reach, breadth, mode) or a shot (range, speed, drop-off)
function strikeSpec(c){
  const inst=weaponInstOf(c), w=inst&&instDef(inst), reach=reachOf(c);
  if(!w) return { kind:'melee', reach:1, breadth:1, mode:'blade' };
  if(w.cat==='melee'){
    const mode=WEAPON_MODE[w.family]||'blade', pp=partsOf(inst), width=pp?pp.model.hw*creatureScale(c):2;
    const breadth=mode==='spear'?1:(mode==='axe'?(width>=5?5:3):(width>=5?3:1));
    return { kind:'melee', reach, breadth, mode };
  }
  return Object.assign({ kind:'shot', range:reach }, PROJECTILES[w.family]||{ speed:2, drop:0.04 }, { reach });
}
const sgn=v=>v>0?1:(v<0?-1:0);
// can a creature at (x,y) strike the foe? a blow needs the foe on its line (or next to it), a shot needs a clear line
function canStrikeFrom(spec,x,y,t){
  const dx=t.x-x, dy=t.y-y, d=Math.abs(dx)+Math.abs(dy);
  if(spec.kind==='shot') return d<=spec.range && lineClear(x,y,t.x,t.y);
  if(d>spec.reach) return false;
  return d<=1 || dx===0 || dy===0;
}
// where the strike goes: the foe's tile, led ahead for a shot by what the shooter's level can judge
function aimTile(c,t,spec){
  let ax=t.x, ay=t.y;
  if(spec.kind==='melee'){                     // a runner is struck where it is going: its next step, if that is within reach
    const nx=t.path&&t.path[0];
    if(nx && Math.abs(nx.x-c.x)+Math.abs(nx.y-c.y)<=spec.reach && rand()<Math.max(0.3,Math.min(0.95,0.3+0.05*((c.level||1)-1)+statDex(c)/250))){ ax=nx.x; ay=nx.y; }
  }
  if(spec.kind==='shot'){
    const skill=Math.max(0.2,Math.min(0.95,0.25+0.045*((c.level||1)-1)+statDex(c)/250));
    const d=Math.abs(t.x-c.x)+Math.abs(t.y-c.y);
    if(t.path && t.path.length && rand()<skill){
      const steps=Math.min(t.path.length, Math.max(1,Math.round(d/spec.speed*0.5)), 3), p=t.path[steps-1]; ax=p.x; ay=p.y;
    }
    if(rand()>skill+0.25){ const n=neighbors(ax,ay); if(n.length){ const q=n[Math.floor(rand()*n.length)]; ax=q[0]; ay=q[1]; } }     // a poor aim drifts a tile
  }
  return { x:ax, y:ay };
}
function strikeDir(c,aim){
  const dx=aim.x-c.x, dy=aim.y-c.y;
  if(!dx && !dy){       // aimed at its own tile: towards its foe, else a side of its own (it read _faceRight, which the drawing sets: a blow went
    const t=c.fightTarget;       // left or right by when the picture was drawn, found by tests/determinism.js)
    if(t && (t.x!==c.x || t.y!==c.y)) return strikeDir(c,{ x:t.x, y:t.y });
    return { ux:(c.id||0)%2?1:-1, uy:0 };
  }
  return Math.abs(dx)>=Math.abs(dy) ? { ux:sgn(dx), uy:0 } : { ux:0, uy:sgn(dy) };
}
// the tiles a blow covers: the line out to its reach, widened to the sides by its breadth; a wall ends the line
function blowTiles(c,spec,aim){
  const { ux, uy }=strikeDir(c,aim), out=[], px=-uy, py=ux, half=(spec.breadth-1)>>1;
  for(let k=1;k<=spec.reach;k++){
    const bx=c.x+ux*k, by=c.y+uy*k, t=state.grid[by]&&state.grid[by][bx];
    if(!t || t.type==='rock' || t.type==='bedrock') break;
    out.push({ x:bx, y:by });
    for(let s=1;s<=half;s++){ [[bx+px*s,by+py*s],[bx-px*s,by-py*s]].forEach(([x,y])=>{ const q=state.grid[y]&&state.grid[y][x]; if(q && q.type!=='rock' && q.type!=='bedrock') out.push({ x, y }); }); }
  }
  return out;
}
const strikeFoesAt=(c,x,y)=>state.creatures.concat(state.imps).filter(o=>o!==c && !o.held && !o.removed && o.x===x && o.y===y && (!o.unconscious || o.kind==='dungeonlord') && areHostile(c,o));
// a foe is struck: roll to hit, then the usual damage rules (dodge, defence ...)
function strikeFoe(c,o,res){
  if(rand()>hitChance(c)){ combatText(c,o,'miss'); return false; }
  const r=resolveAttack(c,o,c.combatContext); if(!(c.combatContext==='arena' && o===c.fightTarget)) addGrudge(o,c); res.hit=true;       // (a duel in the arena is a task, not hatred: it leaves no grudge to fight on outside)
  if(o===c.fightTarget && (r.outcome==='killed'||r.outcome==='fainted')) res.killedTarget=true;
  return true;
}
function doStrike(c,spec,aim){
  const res=doStrikeOnce(c,spec,aim);
  if(dualWielding(c)) c.handTurn=c.handTurn?0:1;       // the other hand strikes next
  return res;
}
function doStrikeOnce(c,spec,aim){
  const res={ hit:false, killedTarget:false };
  if(spec.kind==='melee'){
    blowTiles(c,spec,aim).forEach(t=>strikeFoesAt(c,t.x,t.y).forEach(o=>strikeFoe(c,o,res)));
    if(res.hit) grantXp(c,1);
    return res;
  }
  // a shot: the line from the shooter through the aim tile out to its range; it flies on whether or not anyone is there
  let dx=aim.x-c.x, dy=aim.y-c.y; if(!dx && !dy){ const u=strikeDir(c,aim); dx=u.ux; dy=u.uy; }
  const len=DMath.hypot(dx,dy), line=[], seen=new Set([c.x+','+c.y]);
  for(let s=0.5;s<=spec.range+0.01;s+=0.5){ const x=Math.round(c.x+dx/len*s), y=Math.round(c.y+dy/len*s), k=x+','+y; if(seen.has(k)) continue; seen.add(k); line.push({ x, y }); }
  if(!line.length) return res;
  (state.projectiles||(state.projectiles=[])).push({ owner:c, line, i:0, acc:1, speed:spec.speed, drop:spec.drop, from:{ x:c.x, y:c.y } });
  return res;
}
// every tick a shot flies on: each tile it crosses is rolled for a foe (hit or not) and for the shot giving out (it lands there)
function tickProjectiles(){
  const ps=state.projectiles; if(!ps || !ps.length) return;
  state.projectiles=ps.filter(p=>{
    p.acc+=p.speed;
    while(p.acc>=1 && p.i<p.line.length){
      p.acc-=1; const t=p.line[p.i++], g=state.grid[t.y]&&state.grid[t.y][t.x];
      if(!g || g.type==='rock' || g.type==='bedrock') return false;
      if(typeof FX!=='undefined') FX.emit('shot', p.from.x, p.from.y, { tx:t.x, ty:t.y });
      p.from={ x:t.x, y:t.y };
      const foes=strikeFoesAt(p.owner,t.x,t.y);
      for(const o of foes){ const res={}; if(strikeFoe(p.owner,o,res)){ if(res.killedTarget) p.owner.fightTarget=null; return false; } }
      if(rand()<p.drop) return false;
    }
    return p.i<p.line.length;
  });
}

// where to run: the reachable tile (within 12 steps) farthest from the threat, a long detour counting against it; null when no tile is farther than where we stand
function fleePlan(c,threat){
  const dist=(x,y)=>Math.abs(x-threat.x)+Math.abs(y-threat.y), here=dist(c.x,c.y), seen=new Map([[c.x+','+c.y,null]]), q=[{ x:c.x, y:c.y, d:0 }];
  let best=null;
  for(let qi=0;qi<q.length;qi++){
    const n=q[qi];
    if(n.d>0){ const sc=dist(n.x,n.y)-0.3*n.d; if(dist(n.x,n.y)>=here+3 && (!best||sc>best.sc)) best={ sc, n }; }
    if(n.d>=12) continue;
    for(const [nx,ny] of neighbors(n.x,n.y)){
      const k=nx+','+ny; if(seen.has(k) || !isWalkable(nx,ny) || tileOccupied(nx,ny,c)) continue;
      seen.set(k,n); q.push({ x:nx, y:ny, d:n.d+1 });
    }
  }
  if(!best) return null;
  const path=[]; let cur=best.n; while(cur && !(cur.x===c.x&&cur.y===c.y)){ path.unshift({ x:cur.x, y:cur.y }); cur=seen.get(cur.x+','+cur.y); }
  return path.length?path:null;
}
// stance moves are free steps taken with the blow, no path and no move cost
function stanceMove(c,step){ c.x=step.x; c.y=step.y; c.path=[]; }
function kiteBack(c,t){
  let best=null, bd=Math.abs(t.x-c.x)+Math.abs(t.y-c.y);
  neighbors(c.x,c.y).forEach(([nx,ny])=>{ if(!isWalkable(nx,ny) || tileOccupied(nx,ny,c) || (state.grid[ny][nx].water && !(SPECIES[c.kind]||{}).flies)) return; const nd=Math.abs(t.x-nx)+Math.abs(t.y-ny); if(nd>bd && lineClear(nx,ny,t.x,t.y)){ bd=nd; best={x:nx,y:ny}; } });
  if(best) stanceMove(c,best);
}

// Perception (no more "everyone charges at once"): a creature notices a foe that is near, that stands on its owner's ground, that is
// besieging the throne, or that is fighting a friend close by. Heroes spawning at a far portal go unnoticed.
const NOTICE_RADIUS=8, NOTICE_INTRUDER_RADIUS=16;
// How far a creature can strike: by the weapon it holds (a bow shoots, a wand casts), otherwise next to the foe.
function reachOf(c){
  const inst=activeWeapon(c), w=inst&&instDef(inst);
  if(!w) return 1;
  const pp=w.cat==='melee'?partsOf(inst):null;
  const base=w.cat==='ranged' ? (w.family==='javelin'?3:5) : (w.cat==='magic' ? 4 : (pp?weaponReachTiles(pp.model.R,creatureScale(c),WEAPON_MODE[w.family]):(w.reach||1)));
  return base+((base>1 && hasPerk('shadow_arrows') && factionOf(c)==='evil')?1:0);
}
function noticesFoe(c,o){
  if(state.arena) return true;          // the arena: everybody sees every foe
  const d=Math.abs(o.x-c.x)+Math.abs(o.y-c.y);
  if(d<=NOTICE_RADIUS) return true;
  if(c.state==='guarding' && c.postTile && d<=GUARD_NOTICE_RADIUS) return true;
  if(state.war && state.war.siege && o.category==='hero') return true;
  const t=state.grid[o.y]&&state.grid[o.y][o.x];
  if(t && t.owned && d<=NOTICE_INTRUDER_RADIUS) return true;
  if(o.fightTarget && o.fightTarget!==c && factionOf(o.fightTarget)===factionOf(c) && d<=(bondOf(c,o.fightTarget)>=BOND_FRIEND?NOTICE_RADIUS*3:NOTICE_RADIUS*2)) return true;   // a friend's cry carries further
  return false;
}
// The leash of the neutral (they roam near where they are, user, November 2026): a foe farther than their roaming plus 4 tiles from their home is not
// chased (the beasts of the caves ran after the keep's workers 35 tiles away, found by the GitHub run of tests/places.js).
// The good side's bosses and their guards keep to their realm the same way, BOSS_REALM tiles around their home: the frontal way storms their hall
// (docs/design.md, "Pforten und ihre Herren"). Unleashed, a boss followed a foe out of it to the throne and sank down there, and the gate was won without a fight
// (December 2026, docs/design.md, "Ganze Läufe").
// The Dungeon Lord holds the throne (docs/design.md, "Die Hand des Spielers": the banner leaves him there) on a leash of LORD_REALM tiles around his home in the throne room
// (and he does not run, shouldFlee).
// Unleashed, he followed foes 10 to 30 tiles out and sank down there; he lay unconscious in the throne room for 240 ticks, the heroes came after
// him and drained his reserve in one go: 9 of the 10 runs lost in the run measurement of December 2026 (docs/design.md, "Der Lord hält den Thron").
const BOSS_REALM=14, LORD_REALM=8;
const leashOf=c=> !c.home || state.arena ? 0 : (c.faction==='neutral' ? (c.roam||6)+4 : (c.category==='boss' && c.faction==='good' ? BOSS_REALM : (c.kind==='dungeonlord' ? LORD_REALM : 0)));
const offLeash=(c,o)=>{ const L=leashOf(c); return L>0 && Math.abs(o.x-c.home.x)+Math.abs(o.y-c.home.y)>L; };
// the way to a foe stays on the leash too: a foe inside the realm but reached only the long way round led Oberon 50 tiles out of it (December 2026)
const leashWay=c=>{ const L=leashOf(c); return L>0 ? { within:(x,y)=>Math.abs(x-c.home.x)+Math.abs(y-c.home.y)<=L } : undefined; };
// The help call (user, December 2026: "a creature that is attacked always calls for help"; docs/design.md, "Das Kampf-Ökosystem"): who is
// struck at (resolveAttack) or runs from a foe (tickCombat) calls. The call is a fact of the world (state.helpCalls, saved): its side hears it
// within TUNING.help.radius tiles of where it was made, for TUNING.help.ticks, and who answers takes the caller's attacker before other foes
// (pickFightTarget). Only a foe of another side is called against (a brawl among one's own calls nobody), and nobody calls in the arena (a duel
// is a task) or from a cell. The shout over the caller (🆘) is only its look.
function helpCall(c, foe){
  if(!c || !foe || c===foe || state.arena || c.unconscious || c.imprisoned || c.captive || c.held) return;       // (out cold: no voice)
  const side=factionOf(c);
  if((side!=='evil' && side!=='good') || factionOf(foe)===side) return;
  const H=TUNING.help, now=state.tickCount, own=(state.helpCalls||[]).find(k=>k.caller===c);
  if(own){
    if(own.foe===foe && now-own.t<H.every) return;
    if(own.foe!==foe) c._callTick=now;
    Object.assign(own, { foe, x:c.x, y:c.y, t:now });
    return;
  }
  state.helpCalls=(state.helpCalls||[]).filter(k=>k.foe && !k.foe.removed && now-k.t<=H.ticks);       // (the old calls go when a new one comes)
  state.helpCalls.push({ caller:c, foe, side, x:c.x, y:c.y, t:now });
  c._callTick=now;
}
// how strongly c answers a call of its side: the weight of its fighting style (TUNING.help.answer); a hero answers as well as its keep is
// coordinated (AI_PROFILES in keep.js: a panicking village hardly, a drilled camp nearly fully). Answering in full, the heroes of a cautious
// keep fell on the Lord together and won three levels they had lost before (December 2026, docs/design.md, "Das Kampf-Ökosystem").
function helpAnswer(c){
  const a=TUNING.help.answer[(SPECIES[c.kind]||{}).style || 'fighter']||0;
  return factionOf(c)==='good' && state.keep ? a*state.keep.profile.coordination : a;
}
// the foes of the calls a creature hears: its side's, made within earshot, not too old, against a foe still standing (not its own call)
function heardCallFoes(c){
  const calls=state.helpCalls; if(!calls || !calls.length || state.arena) return [];
  const H=TUNING.help, side=factionOf(c), out=[];
  for(const k of calls){
    if(k.side!==side || k.caller===c || !k.foe || k.foe.removed || state.tickCount-k.t>H.ticks) continue;
    if(Math.abs(k.x-c.x)+Math.abs(k.y-c.y)>H.radius || out.includes(k.foe)) continue;
    out.push(k.foe);
  }
  return out;
}
// How each fighting style weighs a foe, in tiles of way (the least wins); `f` brings what they look at. A new style is a new row.
const TARGET_STYLES={
  // the nearest foe, but not the same one for everybody: each fighter already set on a foe by a comrade makes that foe a little less attractive, so a team spreads over the enemy
  fighter:(c,o,f)=> f.dist(o)+2.5*f.crowd(o),
  // the vulnerable ones that strike hard first (their strength for their life, a twentieth of it a tile)
  assassin:(c,o,f)=> f.dist(o)-20*statStrength(o)/Math.max(1,o.hp),
  // who is pressing an ally, the nearest first; with none such, as a fighter
  support:(c,o,f)=> o.fightTarget && factionOf(o.fightTarget)===factionOf(c) ? f.dist(o) : 1e6+TARGET_STYLES.fighter(c,o,f),
};
function pickFightTarget(c){
  let foes=state.creatures.concat(state.imps)
    .filter(o=> !o.held && (!o.unconscious || o.kind==='dungeonlord') && areHostile(c,o) && !laborerAvoids(c,o) && !offLeash(c,o));
  const all=foes;
  if(state.arena){ /* in the arena everyone sees every foe */ }
  else if(c.category==='hero') foes=foes.filter(o=> Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=HERO_AGGRO_RADIUS);
  else if(c.category==='boss') foes=foes.filter(o=> Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=(c.alert?80:7));
  else foes=foes.filter(o=> noticesFoe(c,o));
  const style=(SPECIES[c.kind]||{}).style || 'fighter', answer=helpAnswer(c), H=TUNING.help;
  const crowd=o=> state.creatures.reduce((n,x)=> n+(x!==c && x.fightTarget===o && !x.removed && !x.unconscious && factionOf(x)===factionOf(c)?1:0),0);
  // the attackers of those who called: heard even when not seen, and taken first, by a few (TUNING.help.most): the others keep to their own foes
  const called=answer>0 ? heardCallFoes(c).filter(o=> all.includes(o) && crowd(o)<H.most) : [];
  called.forEach(o=>{ if(!foes.includes(o)) foes=foes.concat([o]); });
  if(!foes.length) return null;
  const f={ dist:o=> Math.abs(o.x-c.x)+Math.abs(o.y-c.y), crowd }, rate=TARGET_STYLES[style]||TARGET_STYLES.fighter;
  const score=o=> rate(c,o,f)-(called.includes(o)?answer:0);
  return foes.reduce((a,b)=> score(a)<=score(b)?a:b);
}

