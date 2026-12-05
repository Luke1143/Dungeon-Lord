// Dungeon Lord, the level game: a creature's tick: needs, rally, bosses, own life and bonds, flies, beetles, hounds, perception, research, demolishing.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// What lasts a while on a creature, counted down each tick, and what happens when it runs out (code review, December 2026: a line each before).
// A new lasting effect is an entry here (and whatever reads it). The stun is not here: a stunned creature loses its whole tick (tickCreature).
const TIMED_EFFECTS=[
  { key:'rootedTicks' },       // held by roots (cannot walk)
  { key:'rallyTicks' },        // rallied by a war cry
  { key:'weakTicks' },         // weakened
  { key:'charmedTicks', end:c=>{ c.faction=c.charmedFrom||'good'; c.fightTarget=null; c.path=[]; } },       // charmed: back to its own side
  { key:'tempDefenseTicks', end:c=>{ c.tempDefense=0; } },       // a shield wall or the like
  { key:'hastedTicks' },       // hasted
  { key:'rageTicks' },         // in a rage
];
function tickCreature(c){
  if(c.removed) return;       // killed or eaten earlier in this tick: gone, though the tick's copy of the list still holds it
  perceive(c);       // looks around (the desires' memory, game/13b-desires.js)
  if(c.held) return;
  if(c.captive){ tickCaptive(c); return; }
  if(c.imprisoned){ tickPrisoner(c); return; }
  for(const T of TIMED_EFFECTS){ if(c[T.key]>0 && --c[T.key]===0 && T.end) T.end(c); }
  tickStamina(c);
  tickStatuses(c);
  if(c.stunTicks>0){ c.stunTicks--; return; }                // stunned: nothing happens this tick
  const px=c.x, py=c.y;
  if(BOSS_ABILITIES[c.kind]) runBossAbilities(c); else runAbilities(c, isPossessed(c));     // creatures.js: the table of abilities (levels 5 and 10, books, artifacts)     // bosses.js: summons, quake
  if(isPossessed(c)){ tickPossessed(c); bleedCheck(c,px,py); return; }
  const actions=actionCount(c);
  for(let i=0;i<actions;i++){
    if(c.dead || c.held) return;
    tickCreatureOnce(c);
  }
  bleedCheck(c,px,py);
}

function tickCreatureOnce(c){
  if(tickCombat(c)) return;
  if(state.arena) return;          // in the arena creatures only fight
  if(c.faction==='neutral'){ tickNeutral(c); return; }       // neutral: roams and attacks everyone (combat above)
  if(tickRally(c)) return;         // a banner of its side calls it (combat above: it fights whatever it meets on the way)
  const b=brainOf(c);
  if(FREE_MINDS.has(b) && LEFTOVER_STATES.has(c.state)){ c.state='wandering'; c.path=[]; }       // a fight or a rally that is over: free again
  const brain=BRAINS[b]; if(brain) brain(c);
}
// A fight or a rally leaves its state behind when it ends (the foe gone on the way to it, the banner taken down: neither combat nor the rally
// took the tick). The dungeon's own minds have no way out of such a state (the undead, who neither eat nor sleep, stood in it for good), so they
// take up their free state again; heroes, workers and bosses set theirs anew each time.
const LEFTOVER_STATES=new Set(['engaging','fighting','fleeing','idle','rallying','rallied']);
const FREE_MINDS=new Set(['horde','beast','hound','beetle','fly']);
// How a creature thinks, as a table (code review, December 2026; an if-chain by kind before): its kind's brain (SPECIES[kind].brain, see
// game/08-creature-make.js), else its category. Flies and the horde's beasts keep their own even when corrupted; any other corrupted creature
// thinks as the horde. A new kind of mind is an entry here and a brain on its kinds.
const BRAINS={ fly:c=>tickFly(c), beast:c=>tickHound(c), hound:c=>tickHound(c), beetle:c=>tickBeetle(c), horde:c=>tickWarlock(c),
  hero:c=>tickHero(c), worker:c=>keepTickWorker(c), boss:c=>tickBoss(c) };
function brainOf(c){
  const own=(SPECIES[c.kind]||{}).brain;
  if(own==='fly' || own==='beast') return own;
  if(c.corrupted) return 'horde';
  return own || c.category;
}

// Who answers a banner: a creature that wants to fight (it can fight, is no worker, keeps its courage, is not starving or worn out); not the Dungeon Lord
// (he keeps the throne), not one bound to a guard post or a root. The good side's heroes follow their banner by marching (tickHero), see keep.js.
function wantsRally(c){
  const sp=SPECIES[c.kind]||{};
  if(!sp.canFight||isLaborer(c)||c.kind==='dungeonlord'||c.unconscious||c.held||c.imprisoned||c.guardRoot) return false;
  if(c.post||c.guardPost) return false;
  if(c.needsFood&&c.hunger!==undefined&&c.hunger<HUNGER_MAX*0.2) return false;
  if(Number.isFinite(c.energy)&&c.energy<ENERGY_MAX*0.15) return false;
  return moraleOf(c)>=45;
}
function tickRally(c){
  const b=state.banners&&state.banners[factionOf(c)==='good'?'good':'evil'];
  if(!b||factionOf(c)==='good'||!wantsRally(c)) { if(c.state==='rallying'||c.state==='rallied'){ c.state='idle'; c.path=[]; } return false; }
  const d=Math.abs(c.x-b.x)+Math.abs(c.y-b.y);
  if(d<=2){ c.path=[]; c.state='rallied'; return true; }
  if(c.state==='rallying'&&c.path&&c.path.length&&c.rallyFor===b.tick){ stepAlong(c); return true; }
  if((c.rallyRetry||0)>state.tickCount&&c.rallyFor===b.tick) return false;
  const res=bfsFind(c.x,c.y,(x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)<=2&&!tileOccupied(x,y,c))||bfsFind(c.x,c.y,(x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)<=2);
  c.rallyFor=b.tick;
  if(!res||!res.path.length){ c.rallyRetry=state.tickCount+60; return false; }       // no way there (yet): back to its own life, a look again later
  c.path=res.path; c.state='rallying'; stepAlong(c); return true;
}

// Bosses guard their home; the boss of a level hunts the foes in its realm once alerted (a thief, a digger at its roots; the realm is its leash,
// offLeash in game/03-combat.js) and goes home when none is left there; a corrupted one stays near its home and fights.
function tickBoss(c){
  if(c.path && c.path.length){ stepAlong(c); return; }
  if(c.faction==='good' && c.alert){
    const foes=state.creatures.concat(state.imps).filter(o=>!o.held&&!o.unconscious&&areHostile(c,o)&&!offLeash(c,o));
    if(foes.length){       // the nearest by its way, in one search (the nearest as the crow flies may be behind a wall, and the thief beside it went free)
      const res=bfsFind(c.x,c.y,(x,y)=>foes.some(o=>Math.abs(x-o.x)+Math.abs(y-o.y)<=1), leashWay(c));
      if(res && res.path.length){ c.path=res.path; c.state='hunting'; stepAlong(c); return; }
    }
  }
  const hx=c.home.x, hy=c.home.y;
  if(Math.abs(c.x-hx)+Math.abs(c.y-hy)>2){
    const res=bfsFind(c.x,c.y,(x,y)=>x===hx&&y===hy);
    if(res && res.path.length){ c.path=res.path; c.state='returning'; stepAlong(c); return; }
  }
  c.state='guarding';
}

// a hungry creature looks for food: the desires weigh what there is (game/13b-desires.js, the decision point 'food': a laid table, a chicken,
// a corpse, each by its weight less its way)
function nudgeEat(c){
  if(!c.needsFood || c.hunger>=HUNGER_MAX) return false;
  return !!decide(c,'food');
}

function nudgeSleep(c){
  if(c.energy>=ENERGY_MAX) return false;
  const ownsLair = c.lairTile && state.grid[c.lairTile.y][c.lairTile.x].lairOwner===c.id;
  if(ownsLair){
    const res=bfsFind(c.x, c.y, (x,y)=> x===c.lairTile.x && y===c.lairTile.y);
    if(res){
      c.state='flyingHome'; c.path=res.path;
      if(!c.path.length) c.state='sleeping';
      return true;
    }
  }
  c.state='seekingLair'; c.path=[]; c.lairTargetTile=null;
  return true;
}

// The needs shared by all creatures with hunger and energy (fly, warlock, ...).
// Returns true when a need "used up" the tick (the caller should then do nothing more),
// false when the creature is free and awake and may do its own (work) behaviour.
function tickCreatureNeeds(c, speed){
  if(c.needsFood && c.state!=='sleeping'){
    c.hungerTick=(c.hungerTick||0)+1;
    if(c.hungerTick>=HUNGER_DECAY_INTERVAL*(hasPerk('iron_stomach')?2:1)){
      c.hungerTick=0;
      c.hunger=Math.max(0, c.hunger-1);
    }

    if(c.hunger<=0){
      c.starveTick=(c.starveTick||0)+1;
      if(c.starveTick>=STARVE_DAMAGE_INTERVAL){
        c.starveTick=0;
        c.hp--;
        if(c.hp<=0){ c.dead=true; return true; }
      }
    } else {
      c.starveTick=0;
    }
  }

  if(c.state==='sleeping'){
    // Tier 3 (a reinforced, big dormitory): restful sleep that also heals
    let recovery=ENERGY_SLEEP_RECOVERY;
    const dormRoom=roomAt(c.x,c.y,'dormitory');
    if(dormRoom && roomTier(dormRoom)===3){
      recovery=Math.round(ENERGY_SLEEP_RECOVERY*1.8);
      if(state.tickCount%6===0 && c.hp<c.maxHp) c.hp++;
    }
    c.energy=Math.min(ENERGY_MAX, c.energy+recovery);
    if(c.energy>=ENERGY_MAX){ c.state='wandering'; }
    return true;
  }

  if(c.state!=='seekingLair' && c.state!=='claimingLair' && c.state!=='flyingHome'){
    c.energyTick=(c.energyTick||0)+1;
    if(c.energyTick>=ENERGY_DECAY_INTERVAL){
      c.energyTick=0;
      c.energy=Math.max(0, c.energy-1);
    }
  }

  if(c.state==='seekingLair'){
    if(c.lairTargetTile){
      stepAlong(c);
      if(!c.path.length) c.state='claimingLair';
      return true;
    }
    const dest=findFreeDormitoryTile(c);
    if(!dest){ c.state='wandering'; c.bedWait=state.tickCount+BED_RETRY_TICKS; if(!knowsKind(c,'dormitory')) exploreStep(c); return true; }       // no free bed it knows of: it goes and looks (desires, memory) or about its own business for a while (bedWait: autoplay found tired warlocks standing still for good, an idea never written down)
    c.path=dest.path; c.lairTargetTile=dest.target;
    if(!c.path.length) c.state='claimingLair';
    return true;
  }

  if(c.state==='claimingLair'){
    const tt=c.lairTargetTile;
    const t=state.grid[tt.y][tt.x];
    if(t.room!=='dormitory' || !isValidLairSpot(tt.x,tt.y) || (t.lairOwner && t.lairOwner!==c.id)){
      c.state='seekingLair'; c.lairTargetTile=null; c.path=[]; c.claimProgress=0;
      return true;
    }
    if(!swing(c)) return true;       // (a blow that did not land still takes the tick: the claim goes on, the creature stays at its bed)
    c.claimProgress++;
    if(c.claimProgress>=LAIR_CLAIM_TICKS){
      t.lairOwner=c.id;
      c.lairTile={x:tt.x, y:tt.y};
      c.lairTargetTile=null; c.claimProgress=0;
      c.state='wandering';
    }
    return true;
  }

  if(c.state==='flyingHome'){
    stepAlong(c);
    if(!c.path.length){ c.state='sleeping'; }
    return true;
  }

  if(c.state==='exploring' || c.state==='strolling'){ stepAlong(c); if(!c.path.length) c.state='wandering'; return true; }       // looking for a room it knows none of, or bored (game/13b-desires.js)

  if(c.state==='seekingFood'){
    stepAlong(c);
    if(!c.path.length){ c.state='eating'; c.eatProgress=0; }
    return true;
  }
  if(c.state==='stalking') return tickBeastDeed(c);       // a spider after a fly: its food on the wing (the beasts' own ways, below)

  if(c.state==='eating'){
    if(c.foodKind==='meal'){
      const m=mealAt(c.foodTile.x,c.foodTile.y);
      if(!m){ c.foodTile=null; c.foodKind=null; c.state='wandering'; return true; }
      c.eatProgress++;
      if(c.eatProgress>=EAT_TICKS*2){       // sitting at a table takes longer than a chicken on the run
        delete m.tv.meals[c.foodTile.x+','+c.foodTile.y]; c.hunger=HUNGER_MAX;
        if(c.happiness!==undefined) c.happiness=Math.min(100,c.happiness+MEAL_HAPPINESS);
        c.foodTile=null; c.foodKind=null; c.state='wandering';
      }
      return true;
    }
    if(c.foodKind==='corpse'){
      const idx=state.corpses.findIndex(cc=>cc.x===c.foodTile.x && cc.y===c.foodTile.y);
      if(idx<0){ c.foodTile=null; c.state='wandering'; return true; }
      c.eatProgress++;
      if(c.eatProgress>=EAT_TICKS){
        state.corpses.splice(idx,1);
        c.hunger=Math.min(HUNGER_MAX, c.hunger+CORPSE_FOOD_VALUE);
        c.foodTile=null; c.state='wandering';
      }
      return true;
    }
    const h=state.hatcheries[hatcheryKey(c.foodTile.x, c.foodTile.y)];
    if(!h || !h.chickens.some(cc=>cc.stage==='adult')){
      c.foodTile=null; c.state='wandering'; return true; // jemand anderes war schneller
    }
    c.eatProgress++;
    if(c.eatProgress>=EAT_TICKS){
      const idx=h.chickens.findIndex(cc=>cc.stage==='adult');
      if(idx>=0){ h.chickens.splice(idx,1); c.hunger=HUNGER_MAX; }
      c.foodTile=null; c.state='wandering';
    }
    return true;
  }

  // Free and awake: needs come before its own business (except at the guard post with the "keep" switch)
  if(c.state==='guarding' && c.keptAtPost) return false;
  if(decide(c,'needs')) return true;       // eat, sleep: the desires (game/13b-desires.js, TUNING)
  return tickAntics(c);
}

// ===== Own life: small things creatures do when nothing needs them =====
// A table of idle antics (new one = new entry). They only start when a creature is free and wandering; any need, fight or job ends them.
// `kinds`: who does it (omit = everyone), `weight`: how often, `ticks`: how long, `icon`: the thought bubble, `join`: others of these kinds nearby answer.
const ANTICS=[
  { id:'look',    icon:'👀', ticks:8,  weight:5 },
  { id:'yawn',    icon:'🥱', ticks:7,  weight:3 },
  { id:'ponder',  icon:'🤔', ticks:12, weight:3, kinds:['warlock'] },
  { id:'hum',     icon:'🎵', ticks:12, weight:3, kinds:['warlock'], happiness:3 },
  { id:'howl',    icon:'🐺', ticks:10, weight:3, kinds:['hound'], join:['hound'], sound:true },
  { id:'sniff',   icon:'🐾', ticks:9,  weight:5, kinds:['hound'] },
  { id:'scuttle', icon:'💨', ticks:6,  weight:4, kinds:['beetle'] },
  { id:'polish',  icon:'✨', ticks:10, weight:3, kinds:['beetle'] },
  { id:'chat',    icon:'💬', ticks:14, weight:4, social:true, happiness:5, kinds:['warlock','hound','beetle','ork','goblin','troll','skeleton','ghoul','priest','darkelf','vampire','darkknight','succubus','demon','banshee','zombie','ghost','werewolf','lich','dragon','lizard','brood','spider'] },
  { id:'quarrel', icon:'💢', ticks:12, weight:2, social:true, quarrel:true, happiness:-4, kinds:['warlock','ork','goblin','troll'] },
  { id:'follow',  icon:'🐾', ticks:16, weight:3, follow:true, kinds:['warlock','hound','beetle','ork','goblin','troll','skeleton','ghoul','priest','darkelf','vampire','darkknight','succubus','demon','banshee','zombie','ghost','werewolf','lich','dragon','lizard','brood','spider'] },
  { id:'flex',    icon:'💪', ticks:8,  weight:3, kinds:['ork','troll'] },
  { id:'snicker', icon:'😈', ticks:7,  weight:4, kinds:['goblin'], happiness:2 },
  { id:'rattle',  icon:'🦴', ticks:7,  weight:4, kinds:['skeleton'] }
];
const ANTIC_CHANCE=0.025;
// ----- bonds: creatures who spend time together become friends, creatures who quarrel become rivals -----
const BOND_FRIEND=30, BOND_RIVAL=-30;
// who rubs whom the wrong way (docs/design.md, "Freundschaften und Rivalitäten": warlocks cannot stand hounds, skeletons loathe warlocks ...); the kind decides, not the individual
const DISLIKES={ ork:['warlock','goblin'], goblin:['troll','ork'], troll:['goblin'], skeleton:['warlock'], ghoul:['priest'], priest:['ghoul','ork'], succubus:['priest','darkknight'], darkknight:['succubus','goblin'], lizard:['hound'], werewolf:['hound','vampire'], darkelf:['ork','troll'], vampire:['ork','priest'], warlock:['skeleton','ork','hound'], hound:['warlock'] };
const dislikes=(a,b)=>(DISLIKES[a.kind]||[]).includes(b.kind)||(DISLIKES[b.kind]||[]).includes(a.kind);
function bondOf(a,b){ return (a.bonds&&a.bonds[b.id])||0; }
function addBond(a,b,d){
  [[a,b],[b,a]].forEach(([x,y])=>{
    x.bonds=x.bonds||{}; const before=x.bonds[y.id]||0, after=Math.max(-100,Math.min(100,before+d)); x.bonds[y.id]=after;
    if(x===a){
      if(before<BOND_FRIEND && after>=BOND_FRIEND) logEvent(`${a.name} und ${b.name} sind jetzt Freunde.`, a.x, a.y);
      if(before>BOND_RIVAL && after<=BOND_RIVAL) logEvent(`${a.name} und ${b.name} sind Rivalen geworden.`, a.x, a.y);
    }
  });
}
function friendsOf(c){ return state.creatures.filter(o=>o!==c && !o.removed && bondOf(c,o)>=BOND_FRIEND); }
function rivalsOf(c){ return state.creatures.filter(o=>o!==c && !o.removed && bondOf(c,o)<=BOND_RIVAL); }
function startAntic(o,id,icon,ticks){ if(id==='chat' && o.chatPartner) shareMemory(o,o.chatPartner); o.state='antic'; o.anticId=id; o.anticIcon=icon; o.anticTimer=ticks; o.path=[]; }
function tickAntics(c){
  if(c.bonds && state.tickCount%150===(c.id%150)){ Object.keys(c.bonds).forEach(k=>{ const v=c.bonds[k]; c.bonds[k]=v>0?v-1:(v<0?v+1:0); }); }      // bonds fade without company
  if(c.state==='goingToChat' || c.state==='following'){
    stepAlong(c);
    if(!c.path.length){
      const p=c.chatPartner, q=c.chatMode||'chat';
      const ok=p && !p.removed && !p.held && !p.unconscious && Math.abs(p.x-c.x)+Math.abs(p.y-c.y)<=1 && (p.state==='wandering'||p.state==='antic');
      if(!ok){ c.state='wandering'; return true; }
      if(c.state==='following'){ startAntic(c,'follow','🐾',16); c.chatPartner=null; return true; }
      const icon=q==='quarrel'?'💢':'💬';
      [c,p].forEach(o=>{ startAntic(o,q,icon,q==='quarrel'?12:14); if(o.happiness!==undefined) o.happiness=Math.max(0,Math.min(100,o.happiness+(q==='quarrel'?-4:5))); });
      addBond(c,p, q==='quarrel' ? -12 : (dislikes(c,p) ? -6 : (c.kind===p.kind ? 11 : 8)));
    }
    return true;
  }
  if(c.state==='antic'){
    c.anticTimer--; if(c.anticTimer<=0){ c.state='wandering'; c.anticIcon=null; }
    return true;
  }
  if(c.state!=='wandering' || (c.path&&c.path.length) || c.fightTarget) return false;
  return !!decide(c,'antics');       // now and then one is drawn by lot (the desires, game/13b-desires.js: TUNING.measures.antics)
}
// begins an antic (a deed of the desires): true when it began
function doAntic(c,pick){
  if(pick.follow){
    const fr=friendsOf(c).filter(o=>!o.held&&!o.unconscious&&Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=14&&(o.state==='wandering'||o.state==='antic'));
    if(!fr.length) return false;
    const mate=fr[Math.floor(rand()*fr.length)], res=bfsFindBeside(c,(x,y)=>x===mate.x&&y===mate.y);
    if(!res||!res.path.length) return false;
    c.chatPartner=mate; c.chatMode='follow'; c.path=res.path; c.state='following'; return true;
  }
  if(pick.social){
    const near=state.creatures.filter(o=>o!==c && !o.held && !o.unconscious && o.faction===c.faction && o.state==='wandering' && !(o.path&&o.path.length) && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=7);
    let mates;
    if(pick.quarrel){ mates=near.filter(o=>bondOf(c,o)<=10 && (dislikes(c,o) || bondOf(c,o)<0 || (c.happiness!==undefined && c.happiness<45))); }
    else { mates=near.filter(o=>bondOf(c,o)>BOND_RIVAL); }
    if(!mates.length) return false;
    // friends are preferred company
    let tw=0; const ws=mates.map(o=>{ const w=pick.quarrel?(dislikes(c,o)?4:1)+Math.max(0,-bondOf(c,o))/10:(dislikes(c,o)?0.3:1)+Math.max(0,bondOf(c,o))/15; tw+=w; return w; });
    let pr=rand()*tw, mate=mates[0]; for(let i=0;i<mates.length;i++){ pr-=ws[i]; if(pr<=0){ mate=mates[i]; break; } }
    const res=bfsFindBeside(c,(x,y)=>x===mate.x&&y===mate.y);
    if(!res) return false;
    c.chatPartner=mate; c.chatMode=pick.quarrel?'quarrel':'chat'; c.path=res.path; c.state=res.path.length?'goingToChat':'wandering';
    if(!res.path.length){
      const icon=pick.quarrel?'💢':'💬';
      [c,mate].forEach(o=>{ startAntic(o,c.chatMode,icon,14); if(o.happiness!==undefined) o.happiness=Math.max(0,Math.min(100,o.happiness+pick.happiness)); });
      addBond(c,mate, pick.quarrel?-12:(dislikes(c,mate)?-6:8));
    }
    return true;
  }
  startAntic(c,pick.id,pick.icon,pick.ticks);
  if(pick.happiness && c.happiness!==undefined) c.happiness=Math.min(100,c.happiness+pick.happiness);
  if(pick.join) state.creatures.forEach(o=>{ if(o!==c && pick.join.includes(o.kind) && o.state==='wandering' && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=9){ startAntic(o,pick.id,pick.icon,pick.ticks+4); } });
  if(pick.sound && typeof SFX!=='undefined') SFX.play('howl',{ x:c.x, y:c.y });
  return true;
}

function tickFly(fly){
  if(tickCreatureNeeds(fly, FLY_SPEED)) return;
  if(!fly.path.length) decide(fly,'beast');       // where to now: the desires (game/13b-desires.js, the point 'beast')
  stepAlong(fly);
}

function tickBeetle(b){
  if(tickCreatureNeeds(b, BEETLE_SPEED)) return;
  // the beetle crawls slowly about and keeps clear of all water
  if(!b.path.length) decide(b,'beast');       // where to now: the desires (game/13b-desires.js, the point 'beast')
  stepAlong(b);
}

// the hellhound, and the beasts the dungeon lures (lizard, spider, brood: BRAINS.beast)
function tickHound(h){
  if(tickCreatureNeeds(h, HOUND_SPEED)) return;
  if(tickBeastDeed(h)) return;       // stalking a fly, lurking (below)
  if(h.kind==='hound') distractWorkers(h);
  if(!h.path.length) decide(h,'beast');       // where to now: the desires (game/13b-desires.js, the point 'beast')
  stepAlong(h);
}
// the good boy romps about and keeps working humanoids from their work (only the hound: the other beasts once did it too, as they shared its mind)
function distractWorkers(h){
  const nearby=state.creatures.filter(o=> o!==h && o.category==='humanoid'
    && Math.abs(o.x-h.x)+Math.abs(o.y-h.y)<=1);
  nearby.forEach(o=>{
    if(rand()>=HOUND_DISTRACT_CHANCE) return;
    const working = o.state==='smelterWork' || o.state==='writing' || o.state==='seekingInspiration';
    if(!working) return;
    if(o.state==='smelterWork') leaveSmelter(o);
    o.state='wandering'; o.path=[];
    // warlocks cannot stand dogs
    if(o.kind==='warlock' && o.happiness!==undefined){
      o.happiness=Math.max(0, o.happiness-3);
      logEvent(`${o.name} wurde vom Höllenhund von der Arbeit abgelenkt!`, o.x, o.y);
    }
  });
}

// ===== The beasts' own ways (their passives, game/02-species.js) =====
// Deeds of the point 'beast' (game/13b-desires.js), tried before roaming: the spider hunts the dungeon's flies when it would like to eat (they drew it
// in; a fly fills it a little) and lurks in dark corners (a corridor's corner or dead end, outside the rooms); the lizard keeps to damp ground (beside
// water), the brood to the lava's fire, and the brood keeps together as a pack.
const HUNT_RADIUS=12, HUNT_TICKS=90, CATCH_CHANCE=0.5, FLY_MEAL=35, LURK_RADIUS=10, LURK_TICKS_MIN=40, LURK_TICKS_MAX=90, HOME_RADIUS=8, PACK_GAP=4;
const BEAST_HOMES={ lizard:t=>t.type==='water' && !t.lava, brood:t=>t.type==='water' && !!t.lava };       // the ground a beast keeps beside
const wayOpts=c=> c.avoidsWater ? { avoidWater:true } : undefined;
const roundAt=o=>({ x:Math.round(o.x), y:Math.round(o.y) });
// a fly to hunt: one of the dungeon's own, in reach, not hunted by another; the nearest by way (it stands beside it)
function findHunt(c){
  if(c.kind!=='spider' || !c.needsFood) return null;
  const prey=state.creatures.filter(o=>o.kind==='fly' && !o.removed && !o.held && !o.unconscious && !isPossessed(o) && factionOf(o)===factionOf(c)
    && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=HUNT_RADIUS && !state.creatures.some(s=>s!==c && s.state==='stalking' && s.prey===o.id));
  if(!prey.length) return null;
  const at=new Map(prey.map(o=>{ const p=roundAt(o); return [p.x+','+p.y,o]; }));
  const res=bfsFind(c.x,c.y,(x,y)=>neighbors(x,y).some(([nx,ny])=>at.has(nx+','+ny)) || at.has(x+','+y), wayOpts(c));
  if(!res) return null;
  const end=res.path.length ? res.path[res.path.length-1] : roundAt(c);
  const k=[[end.x,end.y]].concat(neighbors(end.x,end.y)).map(([x,y])=>x+','+y).find(k=>at.has(k));
  return k ? { path:res.path, target:roundAt(at.get(k)), prey:at.get(k) } : null;
}
function startHunt(c,f){ c.prey=f.prey.id; c.huntTimer=HUNT_TICKS; c.path=f.path; c.state='stalking'; return true; }
// a dark corner to lurk in, one of those in reach (by lot), not taken by another
function isNook(x,y){
  const t=state.grid[y][x]; if(t.type!=='floor' || !t.owned || t.room) return false;
  const wall=(dx,dy)=>{ const nx=x+dx, ny=y+dy; return nx<0||ny<0||nx>=WORLD_COLS||ny>=WORLD_ROWS || !isWalkable(nx,ny); };
  return (wall(1,0)||wall(-1,0)) && (wall(0,1)||wall(0,-1));
}
function findLurk(c){
  if(c.kind!=='spider') return null;
  const cx=Math.round(c.x), cy=Math.round(c.y), spots=[];
  for(let y=Math.max(1,cy-LURK_RADIUS);y<=Math.min(WORLD_ROWS-2,cy+LURK_RADIUS);y++) for(let x=Math.max(1,cx-LURK_RADIUS);x<=Math.min(WORLD_COLS-2,cx+LURK_RADIUS);x++){
    if(Math.abs(x-cx)+Math.abs(y-cy)>LURK_RADIUS || !isNook(x,y) || tileOccupied(x,y,c)) continue;
    if(state.creatures.some(o=>o!==c && o.state==='lurking' && o.lurkTile && o.lurkTile.x===x && o.lurkTile.y===y)) continue;
    spots.push({ x, y }); }
  if(!spots.length) return null;
  const t=spots[Math.floor(rand()*spots.length)], res=bfsFind(c.x,c.y,(x,y)=>x===t.x && y===t.y, wayOpts(c));
  return res ? { path:res.path, target:t } : null;
}
// beside the ground it keeps to (water, lava), a tile in reach by lot
function findHome(c){
  const home=BEAST_HOMES[c.kind]; if(!home) return null;
  const cx=Math.round(c.x), cy=Math.round(c.y), spots=[];
  for(let y=Math.max(1,cy-HOME_RADIUS);y<=Math.min(WORLD_ROWS-2,cy+HOME_RADIUS);y++) for(let x=Math.max(1,cx-HOME_RADIUS);x<=Math.min(WORLD_COLS-2,cx+HOME_RADIUS);x++){
    const d=Math.abs(x-cx)+Math.abs(y-cy); if(d<3 || d>HOME_RADIUS) continue;       // (a few tiles on at least: a walk along the shore, not a shuffle)
    const t=state.grid[y][x]; if(t.type!=='floor' || tileOccupied(x,y,c)) continue;
    if(neighbors(x,y).some(([nx,ny])=>home(state.grid[ny][nx]))) spots.push({ x, y }); }
  if(!spots.length) return null;
  const t=spots[Math.floor(rand()*spots.length)], res=bfsFind(c.x,c.y,(x,y)=>x===t.x && y===t.y, wayOpts(c));
  return res && res.path.length ? { path:res.path, target:t } : null;
}
// the pack: the nearest of its kind, when it is more than PACK_GAP tiles away
function findPack(c){
  if(c.kind!=='brood') return null;
  const mates=state.creatures.filter(o=>o!==c && o.kind===c.kind && !o.removed && !o.held && !o.unconscious && factionOf(o)===factionOf(c));
  if(!mates.length) return null;
  const d=o=>Math.abs(o.x-c.x)+Math.abs(o.y-c.y), m=mates.reduce((a,b)=>d(a)<=d(b)?a:b);
  if(d(m)<=PACK_GAP) return null;
  const p=roundAt(m), res=bfsFind(c.x,c.y,(x,y)=>Math.abs(x-p.x)+Math.abs(y-p.y)<=2 && !tileOccupied(x,y,c), wayOpts(c));
  return res && res.path.length ? { path:res.path, target:p } : null;
}
// the states of these deeds. Returns true = the tick is used.
function tickBeastDeed(c){
  if(c.state==='stalking'){
    const fly=state.creatures.find(o=>o.id===c.prey);
    if(!fly || fly.removed || fly.held || fly.unconscious || isPossessed(fly) || --c.huntTimer<=0){ c.prey=null; c.state='wandering'; c.path=[]; return true; }       // gone, or it got away
    const p=roundAt(fly), here=roundAt(c);
    if(Math.max(Math.abs(p.x-here.x),Math.abs(p.y-here.y))<=1){ if(rand()<CATCH_CHANCE) catchFly(c,fly); return true; }
    if(!c.path.length || state.tickCount%5===0){ const res=bfsFind(c.x,c.y,(x,y)=>Math.max(Math.abs(x-p.x),Math.abs(y-p.y))<=1 && !(x===p.x && y===p.y), wayOpts(c)); c.path=res ? res.path : []; }
    stepAlong(c);
    return true;
  }
  if(c.state==='lurking'){ if(--c.lurkTimer<=0){ c.lurkTile=null; c.state='wandering'; } return true; }
  if(c.state==='goingToLurk'){ stepAlong(c); if(!c.path.length){ c.state='lurking'; c.lurkTimer=randInt(LURK_TICKS_MIN,LURK_TICKS_MAX); } return true; }
  return false;
}
function catchFly(c,fly){
  if(fly.lairTile){ const t=state.grid[fly.lairTile.y][fly.lairTile.x]; if(t.lairOwner===fly.id) t.lairOwner=null; }
  fly.removed=true; state.creatures=state.creatures.filter(o=>o!==fly);
  c.hunger=Math.min(HUNGER_MAX, c.hunger+FLY_MEAL); c.prey=null; c.state='wandering'; c.path=[];
  logEvent(`${actorLabel(c)} fängt eine Fliege.`, c.x, c.y);
}

function findAnyLibraryTile(entity){
  return bfsFind(entity.x, entity.y, (x,y)=> state.grid[y][x].room==='library');
}

// ----- Perception (docs/design.md, "Wahrnehmung"): a creature sees everything in reach, but an unprompted opportunity can slip past it.
// The roll falls at the moment the opportunity would trigger; a miss marks this one object as overlooked for this one creature for a while.
// What a creature chases on purpose (hunger, a target it walks to) is never rolled. The chance depends on dexterity.
function missChance(c){ return Math.max(3, 24-statDex(c)*0.6); }
function overlooks(c,key){
  c.missed=c.missed||{};
  if(c.missed[key]>state.tickCount) return true;
  if(rand()*100<missChance(c)){ c.missed[key]=state.tickCount+randInt(25,60); return true; }
  return false;
}
function checkInspirationHere(w){
  for(const topic of RESEARCH_TOPICS){
    if(isTopicClaimed(topic.id)) continue;
    const at=[[w.x,w.y]].concat(neighbors(w.x,w.y)).map(([x,y])=>topicKeyAt(topic,x,y)).find(Boolean);
    if(at && !overlooks(w,'T'+topic.id)) return Object.assign({ topic },at);
  }
  return null;
}

function findInspirationTarget(w){
  const openTopics=RESEARCH_TOPICS.filter(t=>!isTopicClaimed(t.id));
  if(!openTopics.length) return null;
  return bfsFind(w.x, w.y, (x,y)=> openTopics.some(t=> topicKeyAt(t,x,y) || neighbors(x,y).some(([nx,ny])=>topicKeyAt(t,nx,ny))));
}

// A scribe sometimes writes down what it can do (one of its known abilities) and rarely a new idea that fits its kind: an ability book for the shelf.
function maybeWriteAbilityBook(w){
  const known=knownAbilities(w).filter(id=>!ABILITIES[id].passive); let id=null;
  if(known.length && rand()<0.35) id=known[Math.floor(rand()*known.length)];
  else if(rand()<0.08) id=rollNewAbility(w);
  if(!id) return;
  for(const room of computeRooms().filter(r=>r.type==='library' && r.tiles.length>=LIBRARY_MIN_SIZE)){
    const free=libraryShelfSpots(room).find(s=> !state.libraryBooks[s.x+','+s.y]);
    if(free){ state.libraryBooks[free.x+','+free.y]={ label:'Fähigkeitsbuch: '+ABILITIES[id].name, ability:id }; logEvent(`${actorLabel(w)} schreibt ein Fähigkeitsbuch: ${ABILITIES[id].name}.`, free.x, free.y); return; }
  }
}
// reading one teaches it (not always: 40 %)
function readAbilityBook(c){
  for(const [nx,ny] of [[c.x,c.y]].concat(neighbors(c.x,c.y))){ const b=state.libraryBooks[nx+','+ny]; if(b && b.ability && !knows(c,b.ability) && rand()<0.4){ learnAbility(c,b.ability); return; } }
}
function completeResearch(w){
  const topic=RESEARCH_TOPICS.find(t=>t.id===w.pendingTopic);
  const libRooms=computeRooms().filter(r=>r.type==='library' && r.tiles.length>=LIBRARY_MIN_SIZE);
  // a free shelf, else one with an ability book on it (an idea for a room counts more; playtest run 6: a small library has one shelf, the warlock wrote for ever)
  const shelfFor=room=>libraryShelfSpots(room).find(s=> !state.libraryBooks[s.x+','+s.y]) || libraryShelfSpots(room).find(s=>{ const b=state.libraryBooks[s.x+','+s.y]; return b && !b.topicId; });
  for(const room of libRooms){
    const free=shelfFor(room);
    if(free){
      state.libraryBooks[free.x+','+free.y]={ topicId:w.pendingTopic, label: topic?topic.label:w.pendingTopic };
      logEvent(`Neues Wissen erforscht: ${topic?topic.label:w.pendingTopic}! Das Buch liegt jetzt in der Bibliothek.`, free.x, free.y);
      w.pendingTopic=null;
      logWork(w, 'Forschung');
      maybeWriteAbilityBook(w);
      if(!anyResearchLeft() && !state.researchExhaustedLogged){
        state.researchExhaustedLogged=true;
        logEvent('Es gibt nichts mehr zu erforschen - eure Gelehrten widmen sich nun der Muße.', free.x, free.y);
      } // real work done: shows on the payslip
      w.state='wandering';
      uiDirty.rooms=true;
      return;
    }
  }
  // no shelf at all: he stops writing, says so once, and tries again later (the idea stays in his head)
  w.state='wandering'; w.writeProgress=0; w.shelfWait=state.tickCount+300;
  if(!state.shelfWarned){ state.shelfWarned=true; logEvent(`${w.name} hat ein Buch fertig im Kopf, aber in der Bibliothek ist kein Regal frei. Eine größere oder verstärkte Bibliothek hat mehr Regale.`, w.x, w.y); }
}

// An idea dies with the one who had it in his head (autoplay, December 2026: a warlock fell with the idea of the bridge; the water counted as studied,
// so nobody could have that idea again, and a level that needed a bridge was locked for good). What was studied for it is forgotten: it can be
// studied anew. (Who is carried, by an imp to its bed or in the player's hand, still has it.)
function forgetLostIdeas(){
  const st=state.studies; if(!st) return;
  let held=null;
  for(const topic of RESEARCH_TOPICS){
    if(!st[topic.id] || isTopicUnlocked(topic.id) || !topicParts(topic).every(p=>topicStudied(topic,p).length>=p.n)) continue;
    held=held || new Set(state.creatures.concat(state.imps.map(i=>i.carryingPrisoner), state.creatures.map(c=>c.carryingPrisoner), [heldEntity])
      .filter(c=>c && c.pendingTopic).map(c=>c.pendingTopic));
    if(held.has(topic.id)) continue;
    delete st[topic.id];
    logEvent(`Die Idee „${topic.label}“ ist verloren: wer sie hatte, ist nicht mehr da. Sie muss neu erforscht werden.`);
  }
}

function refreshRoomButtons(){
  document.querySelectorAll('.roomBtn[data-room]').forEach(b=>{ const def=ROOM_TYPES[b.dataset.room], tc=b.querySelector('.tc'); if(def&&tc) tc.textContent=roomCostText(def); });       // the price from the table
  RESEARCH_TOPICS.forEach(topic=>{
    if(!topic.unlocksRoom) return;
    const btn=document.querySelector(`.roomBtn[data-room="${topic.unlocksRoom}"]`);
    if(btn) btn.hidden = !isTopicUnlocked(topic.id);
  });
}

// Abreißen also takes orders back (user, December 2026): a room's blueprint (the whole connected plan, refunded) and dig marks; a drag does it for a frame
function demolishOrder(x,y,whole){
  const t=state.grid[y][x];
  const free=(xx,yy)=>state.imps.forEach(imp=>{ const tt=[imp.digTile,imp.buildTile,imp.wallTile]; if(tt.some(q=>q&&q.x===xx&&q.y===yy)) resetImp(imp); });
  if(t.queuedRoom){
    const type=t.queuedRoom, def=ROOM_TYPES[type], seen=new Set([x+','+y]), q=[[x,y]]; let n=0;
    while(q.length){ const [qx,qy]=q.shift(), qt=state.grid[qy][qx]; free(qx,qy); qt.queuedRoom=null; qt.reserved=null; if(def) roomRefund(def); n++;
      if(whole) for(const [nx,ny] of neighbors(qx,qy)){ const k=nx+','+ny; if(!seen.has(k)&&state.grid[ny][nx].queuedRoom===type){ seen.add(k); q.push([nx,ny]); } } }
    return { plan:n, gold:def?n*def.costPerTile:0 };
  }
  if(t.marked||t.fakeMarked){ t.marked=false; t.fakeMarked=false; t.breakIn=false; free(x,y); t.reserved=null; return { mark:1 }; }
  return null;
}
function demolishArea(x0,y0,x1,y1){
  let plan=0, gold=0, mark=0, rooms=0;
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const t=state.grid[y][x];
    if(t.room && !['throne','entrance','portal'].includes(t.room) && t.owned){ gold+=demolishTile(x,y); rooms++; continue; }
    const r=demolishOrder(x,y,false); if(r){ plan+=r.plan||0; gold+=r.gold||0; mark+=r.mark||0; } }
  const parts=[]; if(rooms) parts.push(`${rooms} Feld(er) abgerissen`); if(plan) parts.push(`${plan} Feld(er) Bauplan zurückgenommen`); if(mark) parts.push(`${mark} Grabauftrag/-aufträge zurückgenommen`);
  setInspect(parts.length?parts.join(' · ')+(gold?` · ${gd(gold)} Gold zurück.`:'.'):'Hier gibt es nichts abzureißen.');
  draw(); updateUI(); markDirty();
}
function handleDemolishClick(x,y){
  const t=state.grid[y][x];
  if(!t.room){
    const r=demolishOrder(x,y,true);
    if(r&&r.plan) setInspect(`Bauplan zurückgenommen (${r.plan} Feld(er)). ${gd(r.gold)} Gold zurückerstattet.`);
    else if(r&&r.mark) setInspect('Grabauftrag zurückgenommen.');
    else setInspect('Hier steht kein Gebäude zum Abreißen.');
    if(r){ draw(); updateUI(); markDirty(); }
    return;
  }
  if(t.room==='throne' || t.room==='entrance' || t.room==='portal'){ setInspect('Thronsaal, Eingang und Weltportal können nicht abgerissen werden.'); return; }
  const refund=demolishTile(x,y);
  selectedRoomTiles=null;
  setInspect(refund>0 ? `Gebäude abgerissen. ${gd(refund)} Gold zurückerstattet.` : 'Gebäude abgerissen.');
  draw(); updateUI(); markDirty();
}
// one tile of a room taken down; returns the refund
function demolishTile(x,y){
  const t=state.grid[y][x];
  const def=ROOM_TYPES[t.room];
  const refund = def ? def.costPerTile : 0;
  const key=x+','+y;

  if(t.lairOwner!=null){
    const owner=state.creatures.find(c=>c.id===t.lairOwner);
    if(owner) owner.lairTile=null;
    t.lairOwner=null;
  }
  if(state.libraryBooks[key]){
    delete state.libraryBooks[key];
    refreshRoomButtons();
  }
  if(state.hatcheries[key]){
    delete state.hatcheries[key];
  }
  state.imps.forEach(imp=>{
    const targets=[imp.digTile, imp.wallTile, imp.claimTile, imp.buildTile, imp.feedTile, imp.corpseTile];
    if(targets.some(tt=> tt && tt.x===x && tt.y===y)) resetImp(imp);
  });

  if(t.room==='bridge'){ t.type='water'; t.owned=false; t.room=null; }
  else { t.room=null; }
  roomsChanged(); t.queuedRoom=null; t.reserved=null;
  state.gold+=refund; if(def&&def.ironPerTile) state.iron=(state.iron||0)+def.ironPerTile;
  return refund;
}

function findStorageWithGold(c){
  if(state.gold<=0) return null;
  return bfsFind(c.x, c.y, (x,y)=> isGoldStore(state.grid[y][x]));
}

