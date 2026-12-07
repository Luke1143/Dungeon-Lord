// Dungeon Lord, the level game: the warlock and the horde, spawning, tantrums, the neutral, sites, corpses, deaths, lures.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function tickWarlock(w){
  if(w.category==='undead'){ w.energy=ENERGY_MAX; w.hunger=HUNGER_MAX; }      // the dead neither sleep nor eat
  if(tickCreatureNeeds(w, WARLOCK_SPEED)){ leaveSmelter(w); leaveForge(w); leaveDrill(w); return; }
  if(tickDrill(w)) return;
  if(tickSmelterWork(w, WARLOCK_SPEED)) return;
  if(tickForgeWork(w)) return;

  if(w.state==='collectingWage'){
    stepAlong(w);
    if(!w.path.length){
      const owed=w.owedWages||0;
      const payable=Math.min(owed, state.gold);
      if(payable>0){
        state.gold-=payable;
        w.owedWages=owed-payable;
        w.happiness=Math.min(100, (w.happiness||0)+WAGE_PAID_HAPPINESS);
        if(w.owedWages<=0){
          logEvent(`${w.name} hat den Lohn (${gd(payable)} Gold) erhalten und ist zufrieden.`, w.x, w.y);
        } else {
          logEvent(`${w.name} bekam nur ${gd(payable)} Gold - ${gd(w.owedWages)} bleiben ausstehend.`, w.x, w.y);
        }
      } else {
        // The till is empty: the warlock grows ever more annoyed and will try again
        w.happiness=Math.max(0, (w.happiness||0)-WAGE_UNPAID_HAPPINESS);
        w.wageCheckCooldown=randInt(30,60);
      }
      w.state='wandering';
    }
    return;
  }

  if((w.owedWages||0)>0 && w.wageCheckCooldown>0) w.wageCheckCooldown--;       // (asked the till a while ago: waits before it asks again)
  else if(decide(w,'wage')) return;       // owed wages: go and get them (the desires, game/13b-desires.js)

  if(tickLeisure(w, WARLOCK_SPEED)) return;
  if(tickGraveyard(w)) return;       // the undead at the graveyard (game/14-leisure.js)

  if(w.state==='wandering'){ if(!decide(w,'free')) w.idle=(w.idle||0)+1; return; }       // what to do now: the desires (game/13b-desires.js, TUNING); idle: boredom grows

  if(w.state==='goingToArena'){
    stepAlong(w);
    if(w.path.length) return;
    const room=activeArenas().find(r=> arenaKey(r)===(w.arenaTarget||{}).room);
    if(room) enterArena(w, room, w.arenaTarget.slot);
    w.arenaTarget=null;
    w.state='wandering';
    return;
  }

  if(w.state==='fetchingGear'){
    stepAlong(w);
    if(w.path.length) return;
    const idx=(state.looseItems||[]).findIndex(i=> i.kind==='equipment' && i.x===w.gearTile.x && i.y===w.gearTile.y && i.reservedBy===w.id);
    if(idx>=0){
      const it=state.looseItems[idx];
      const inst=looseInst(it);
      if(!hasFreeSlot(w, inst)){
        // Platz schaffen: das schwaechere Stueck wandert zu Boden
        const swapIdx=worstCarried(w, inst);
        if(swapIdx>=0 && gearAppeal(w, w.inventory[swapIdx]) < gearAppeal(w, inst)){
          const old=dropItemAt(w, swapIdx, w.x, w.y);
          if(old) logEvent(`${w.name} legt ${instLabel(old)} beiseite.`, w.x, w.y);
        }
      }
      if(giveItem(w, inst)){
        state.looseItems.splice(idx,1);
        logEvent(`${w.name} hat ${instLabel(inst)} an sich genommen.`, w.x, w.y);
      } else {
        it.reservedBy=null;
      }
    }
    w.gearTile=null; w.state='wandering';
    return;
  }

  if(w.state==='headingToLibrary'){
    stepAlong(w);
    if(!w.path.length){
      if(w.pendingTopic){ w.state='writing'; w.writeProgress=0; }
      else { w.state='atLibrary'; w.lookTimer=randInt(LOOK_AROUND_TICKS_MIN,LOOK_AROUND_TICKS_MAX); }
    }
    return;
  }

  if(w.state==='atLibrary'){
    w.lookTimer--;
    if(w.lookTimer<=0){ w.state='seekingInspiration'; w.path=[]; }
    return;
  }

  if(w.state==='seekingInspiration'){
    if(!anyResearchLeft()){ w.state='wandering'; return; }
    const found=checkInspirationHere(w);
    if(found){
      // first a closer look: the idea does not come at once
      w.state='examining'; w.examineTopic=found.topic.id; w.examinePart=found.part; w.examineKey=found.key; w.examineTimer=randInt(6,12); w.path=[];
      return;
    }
    if(!w.path.length){
      const target=findInspirationTarget(w);
      if(target) w.path=target.path;
      else { const t=pickWanderTarget(w); if(t) w.path=t.path; }
    }
    stepAlong(w);
    return;
  }

  if(w.state==='examining'){
    w.examineTimer--;
    if(w.examineTimer<=0){
      const topic=RESEARCH_TOPICS.find(t=>t.id===w.examineTopic);
      if(topic && !isTopicClaimed(topic.id)){
        const st=state.studies||(state.studies={}), byT=st[topic.id]||(st[topic.id]={}), list=byT[w.examinePart]||(byT[w.examinePart]=[]);
        if(w.examineKey && !list.includes(w.examineKey)) list.push(w.examineKey);
        const parts=topicParts(topic), done=parts.every(p=>topicStudied(topic,p).length>=p.n);
        if(done){ w.pendingTopic=topic.id; logEvent(`${w.name} hat eine Idee: ${topic.label}!`, w.x, w.y); }
        else logEvent(`${w.name} hat etwas untersucht und grübelt darüber nach.`, w.x, w.y);       // (no word on which idea nor what it still needs: that is for the player to find out)
      }
      w.examineTopic=null; w.examinePart=null; w.examineKey=null;
      w.state='wandering';
    }
    return;
  }

  if(w.state==='writing'){
    if(!swing(w,'library')) return; // Fehlschlag beim Schreiben
    w.writeProgress++;
    if(w.writeProgress>=WRITE_TICKS){
      completeResearch(w);
    }
    return;
  }
}

function totalChickens(){
  return Object.values(state.hatcheries||{}).reduce((n,h)=> n+(h.chickens||[]).length, 0);
}

function tickBeetleSpawning(){
  // Beetles only come to a well built dungeon: a reinforced dormitory,
  // ore in the store and a proper hatchery
  const rooms=computeRooms();
  const goodDorm=rooms.some(r=> r.type==='dormitory' && roomTier(r)===3);
  const goodHatch=rooms.some(r=> r.type==='hatchery' && r.tiles.length>=HATCHERY_MIN_SIZE && roomTier(r)>=2);
  if(!goodDorm || !goodHatch || (state.ore||0)<=0) return;
  if(state.creatures.filter(c=>c.kind==='beetle'&&factionOf(c)==='evil').length>=BEETLE_MAX_COUNT || !wildHas('beetle')) return;
  state.beetleSpawnTimer--;
  if(state.beetleSpawnTimer<=0){
    const spot=getEntranceSpawnTile();
    if(!spot) return;
    state.creatures.push(createBeetle(spot.x, spot.y)); wildTake('beetle');
    state.beetleSpawnTimer=randInt(80,140);
    logEvent('Ein gepanzerter Käfer ist durch den Eingang gekrabbelt.', spot.x, spot.y);
  }
}

function tickHoundSpawning(){
  if(totalChickens()<HOUND_CHICKEN_THRESHOLD) return;
  if(state.creatures.filter(c=>c.kind==='hound'&&factionOf(c)==='evil').length>=HOUND_MAX_COUNT || !wildHas('hound')) return;
  state.houndSpawnTimer--;
  if(state.houndSpawnTimer<=0){
    const spot=getEntranceSpawnTile();
    if(!spot) return;
    state.creatures.push(createHound(spot.x, spot.y)); wildTake('hound');
    state.houndSpawnTimer=randInt(90,160);
    logEvent('Der Geruch eures Federviehs hat einen Höllenhund angelockt!', spot.x, spot.y);
  }
}

function tickWarlockSpawning(){
  const rooms=computeRooms().filter(r=>r.type==='library' && r.tiles.length>=LIBRARY_MIN_SIZE);
  if(!rooms.length) return;
  const best=rooms.reduce((a,b)=> a.tiles.length>=b.tiles.length ? a : b);
  const cap=Math.min(WARLOCK_MAX_COUNT, libraryCapacity(best));
  const count=state.creatures.filter(c=>c.kind==='warlock').length;
  if(count>=cap || !wildHas('warlock')) return;
  state.warlockSpawnTimer--;
  if(state.warlockSpawnTimer<=0){
    const spot=getEntranceSpawnTile();
    if(!spot) return; // entrance not yet taken: waits
    const w=createWarlock(spot.x, spot.y);
    state.creatures.push(w); wildTake('warlock');
    state.warlockSpawnTimer=randInt(50,90);
    logEvent(`${w.name} (Warlock) ist durch den Eingang eingetroffen.`, spot.x, spot.y);
  }
}

// Checks whether a creature can no longer stand its frustration
function tickTantrums(){
  state.creatures.forEach(c=>{
    tickMood(c);
    if(c.state!=='forgeWork' && c.state!=='smelterWork') c.grumbleLogged=false;
    if(c.category==='beast' || c.happiness===undefined) return; // Bestien sind immer zufrieden
    if(c.happiness>TANTRUM_HAPPINESS_THRESHOLD){ c.tantrumTimer=0; return; }
    c.tantrumTimer=(c.tantrumTimer||0)+1;
    // The more loyal, the longer the creature puts up with it
    const patience=40+(c.loyalty||0);
    if(c.tantrumTimer<patience) return;
    c.tantrumTimer=0;
    const options=TANTRUM_TYPES.filter(t=>t.canDo(c));
    if(!options.length) return;
    const chosen=options[Math.floor(rand()*options.length)];
    chosen.run(c);
    // Katharsis: danach geht es der Kreatur besser, aber ihre Treue hat gelitten
    c.happiness=Math.min(100, c.happiness+TANTRUM_HAPPINESS_RECOVERY);
    c.loyalty=Math.max(0, (c.loyalty||0)-TANTRUM_LOYALTY_COST);
    c.lastTantrum=chosen.id;
  });
}

// The neutral (user, November 2026: undead of a cursed land, beasts of the caves): no needs, no master; they roam near where they are and attack every side
const DRAGON_WAKE_RANGE=1;       // the sleeping dragon wakes when one of a side stands this close to it (or when it is hurt). It was 2: 25 of the 30 tiles of
                                 // its chamber, and imps claim free floor on their own, so they always woke it and the hoard could never be plundered without
                                 // waking it, as the design wants. Now the gold at the rim can be taken quietly (user, December 2026; docs/design.md, "Ein Level")
function makeNeutral(c){ c.faction='neutral'; c.neutral=true; c.home=c.home||{ x:c.x, y:c.y }; c.post=null; return c; }
function tickNeutral(c){
  if(c.hunger!==undefined) c.hunger=HUNGER_MAX; if(Number.isFinite(c.energy)) c.energy=ENERGY_MAX;       // nothing to eat, nowhere to sleep: they do not need it
  if(c.dormant){ c.state='sleeping';       // the sleeping dragon wakes when it is hurt or someone comes close
    if(c.hp<c.maxHp||state.creatures.concat(state.imps).some(o=>o!==c&&factionOf(o)!=='neutral'&&!o.unconscious&&Math.max(Math.abs(o.x-c.x),Math.abs(o.y-c.y))<=DRAGON_WAKE_RANGE)){ c.dormant=false; logEvent(`${actorLabel(c)} erwacht, und sein Zorn ist groß!`, c.x, c.y); }
    return; }
  if(c.asleep){ c.state='sleeping'; return; }
  if(c.path&&c.path.length){ stepAlong(c); return; }
  c.state='roaming';
  if((state.tickCount+(c.id||0))%15) return;
  const h=c.home||{ x:c.x, y:c.y };
  const res=bfsFind(c.x,c.y,(x,y)=>(x!==c.x||y!==c.y)&&Math.abs(x-h.x)+Math.abs(y-h.y)<=(c.roam||6)&&rand()<0.08);
  if(res&&res.path.length) c.path=res.path.slice(0,8);
}
// neutral beasts of the caves (a forest's, the underworld's): in natural caves far from the throne and the portal, each roaming its own cave,
// outside the home band (the home is the player's to build)
function spawnNeutralBeasts(b){
  const caves=[]; for(let y=1;y<WORLD_ROWS-1;y++) for(let x=1;x<WORLD_COLS-1;x++){ const t=state.grid[y][x]; if(t.type==='floor'&&t.natural&&!t.owned&&!t.room&&!t.goodRoom&&Math.abs(x-throneAt.x)+Math.abs(y-throneAt.y)>14&&!insideHomeBand(x,y)) caves.push({ x, y }); }
  const portal=tilesOfRoom('portal')[0];
  const far=portal?caves.filter(c=>Math.abs(c.x-portal.x)+Math.abs(c.y-portal.y)>8):caves;
  const n=randInt(b.n[0],b.n[1]);
  for(let i=0;i<n&&far.length;i++){ const at=far.splice(randInt(0,far.length-1),1)[0], kind=b.kinds[randInt(0,b.kinds.length-1)];
    const c=kind==='beetle'?createBeetle(at.x,at.y):kind==='hound'?createHound(at.x,at.y):createHorde(kind,at.x,at.y);
    makeNeutral(c); c.roam=4; c.level=randInt(1,3); c.maxHp=statMaxHp(c); c.hp=c.maxHp; state.creatures.push(c); }
}
const placeHas=id=>!!(state.war&&state.war.recipe&&state.war.recipe.mods.some(m=>m.id===id));
// Sites (places.js, placeholders for the civilisation and special traits): a chamber hidden in the rock, far from the throne and the portal, found the way
// every cave is (the imps sense it). It holds what its trait gives: gold piles, scrolls, gear, a relic (an artifact once its tile is claimed, paid on
// the win), prisoners of the player's side (they join when one of his reaches them and no guard is left), neutral guards, a sleeping dragon on its hoard.
function siteSpot(w,h,taken,wild){       // wild: a site with guards or a dragon
  const g=state.grid, portal=tilesOfRoom('portal')[0], ent=tilesOfRoom('entrance')[0];
  for(let tries=0;tries<2400;tries++){
    const far=tries<1200?16:11;       // (a crowded map: a little closer to the throne rather than no site)
    const x0=randInt(2,WORLD_COLS-w-3), y0=randInt(2,WORLD_ROWS-h-3), cx=x0+w/2, cy=y0+h/2;
    if(Math.abs(cx-throneAt.x)+Math.abs(cy-throneAt.y)<far) continue;
    if(portal&&Math.abs(cx-portal.x)+Math.abs(cy-portal.y)<10) continue;
    if(taken.some(o=>Math.abs(cx-o.x)+Math.abs(cy-o.y)<8)) continue;
    if(ent&&Math.abs(cx-ent.x)+Math.abs(cy-ent.y)<10) continue;       // the way to the creatures' entrance stays free (Beta Thornham, December 2026: guards beside it, no creature came)
    if(homeBandTouches(x0-1,y0-1,x0+w,y0+h,wild||tries<1200)) continue;       // the home band is solid rock (terrain.js); the home inside it is the player's: a site there only on a crowded map, and never one with guards
    let ok=true;
    for(let y=y0-1;y<=y0+h&&ok;y++) for(let x=x0-1;x<=x0+w&&ok;x++){ const t=g[y][x]; if(t.type!=='rock'&&t.type!=='bedrock'||t.reinforced||t.room||t.goodRoom||(t.type==='bedrock'&&y>=y0&&y<y0+h&&x>=x0&&x<x0+w)) ok=false; }
    if(ok) return { x0, y0, x:cx, y:cy };
  }
  return null;
}
function placeSites(list){
  const taken=[], area=s=>(s.size||[4,3])[0]*(s.size||[4,3])[1]; state.sites=[];
  (list||[]).slice().sort((a,b)=>area(b)-area(a)).forEach(s=>{       // the biggest first: on a crowded map the small ones still fit
    const [w,h]=s.size||[4,3], at=siteSpot(w,h,taken,!!(s.guards||s.dragon)); if(!at) return;
    taken.push(at);
    const tiles=[];
    for(let y=at.y0;y<at.y0+h;y++) for(let x=at.x0;x<at.x0+w;x++){ const t=state.grid[y][x];
      Object.assign(t,{ type:'floor', natural:true, discovered:false, owned:false, gold:false, gem:false, ore:false, marked:false, site:s.id }); tiles.push({ x, y }); }
    const site={ id:s.id, label:s.label, x0:at.x0, y0:at.y0, w, h, found:false }; state.sites.push(site);
    const spot=()=>tiles[randInt(0,tiles.length-1)];
    for(let left=s.gold||0;left>0;){ const p=spot(), t=state.grid[p.y][p.x], k=Math.min(3,left); t.goldPile=(t.goldPile||0)+k; left-=k; }
    const abil=Object.keys(ABILITIES).filter(id=>!ABILITIES[id].passive);
    for(let i=0;i<(s.books||0)&&abil.length;i++){ const p=spot(), id=abil[randInt(0,abil.length-1)]; state.looseItems.push({ kind:'book', label:'Schriftrolle: '+ABILITIES[id].name, ability:id, x:p.x, y:p.y, reservedBy:null }); }
    const tier=TIER_IDS[Math.min(3,1+((state.war.mods&&state.war.mods.gearTier)||0))], gear=Object.keys(ITEMS).filter(id=>ITEMS[id].tier===tier);
    for(let i=0;i<(s.gear||0)&&gear.length;i++){ const p=spot(); state.looseItems.push(looseOf({ id:gear[randInt(0,gear.length-1)], q:1 }, p.x, p.y)); }
    if(s.relic){ const p=tiles[Math.floor(tiles.length/2)]; state.grid[p.y][p.x].relic=true; }
    const lvl=1+((state.war.mods&&state.war.mods.levelBonus)||0);
    if(s.guards){ const n=randInt(s.guards.n[0],s.guards.n[1]); for(let i=0;i<n;i++){ const p=spot(), k=s.guards.kinds[randInt(0,s.guards.kinds.length-1)];
      const c=makeNeutral(SPECIES[k]&&SPECIES[k].category==='hero'?createHero(k,p.x,p.y):createHorde(k,p.x,p.y)); c.roam=2; c.level=lvl+1; c.maxHp=statMaxHp(c); c.hp=c.maxHp; c.siteGuard=s.id;
      if(c.category==='hero') c.inventory=heroGear(k,c.level,false,(state.war.mods&&state.war.mods.gearTier)||0,c);
      state.creatures.push(c); } }
    if(s.prisoners){ const n=randInt(s.prisoners.n[0],s.prisoners.n[1]); for(let i=0;i<n;i++){ const p=spot(), k=s.prisoners.kinds[randInt(0,s.prisoners.kinds.length-1)];
      const c=createHorde(k,p.x,p.y); c.faction='captive'; c.captive=s.id; c.level=lvl; c.maxHp=statMaxHp(c); c.hp=Math.round(c.maxHp*0.5); state.creatures.push(c); } }
    if(s.dragon){ const c=makeNeutral(createHorde('dragon',at.x0+Math.floor(w/2),at.y0+Math.floor(h/2))); c.name='Der schlafende Drache'; c.dormant=true; c.roam=8; c.level=lvl+4; c.maxHp=statMaxHp(c); c.hp=c.maxHp; c.isBoss=true; state.creatures.push(c); }
  });
}
// a site is found when its first tile is: the player learns what it is
function tickSites(){
  (state.sites||[]).forEach(s=>{ if(s.found) return;
    for(let y=s.y0;y<s.y0+s.h;y++) for(let x=s.x0;x<s.x0+s.w;x++) if(state.grid[y][x].discovered){ s.found=true; logEvent(`Eine verborgene Kammer: ${s.label}.`, x, y); return; } });
}
// a prisoner of the good: freed (and the player's) once one of the player's stands next to him and no guard of the site is left
function tickCaptive(c){
  c.state='captive'; c.path=[]; if(c.hunger!==undefined) c.hunger=HUNGER_MAX; if(Number.isFinite(c.energy)) c.energy=ENERGY_MAX;
  if((state.tickCount+(c.id||0))%5) return;
  if(state.creatures.some(o=>o.siteGuard===c.captive&&!o.dead&&!o.unconscious&&!o.removed)) return;
  const near=state.creatures.concat(state.imps).some(o=>factionOf(o)==='evil'&&!o.unconscious&&Math.max(Math.abs(o.x-c.x),Math.abs(o.y-c.y))<=1);
  if(!near) return;
  c.faction='evil'; c.captive=null; c.state='seekingLair';
  logEvent(`${actorLabel(c)} ist aus dem Kerker befreit und schließt sich euch an.`, c.x, c.y);
}
// a relic in a site: claimed, it is an artifact the win pays
function claimRelic(t,x,y){
  t.relic=false; const w=state.war; w.relics=w.relics||[];
  if(typeof campaign==='undefined'||!campaign||typeof rollArtifact!=='function'){ w.relics.push(null); logEvent('Ihr habt ein Relikt geborgen.', x, y); return; }
  const rng=mulberry32(hashSeed(campaign.seed+'|relic|'+x+','+y+'|'+campaign.round)), progress=(campaign.round||0)+(campaign.conquered.length||0)/2;
  let a=null; for(let i=0;i<6&&!a;i++){ const r=rollArtifact(rng,progress); if(!campaign.artifacts.includes(r.id)&&!w.relics.includes(r.id)) a=r; }
  if(!a) a=rollArtifact(rng,progress);
  w.relics.push(a.id); logEvent(`Ihr habt ein Relikt geborgen: ${a.name}. Es gehört euch, wenn ihr siegt.`, x, y);
}
// cursed (places.js): a corpse that is not buried or carried off in time rises as a neutral zombie or ghost
const CURSE_RISE_TICKS=100;       // (a corpse decays after CORPSE_DECAY_TICKS; it must rise before)
function tickCorpses(){
  if(placeHas('cursed')) state.corpses.slice().forEach(co=>{
    if(co.reservedBy||CORPSE_DECAY_TICKS-co.decayTimer<CURSE_RISE_TICKS||co.kind==='imp'&&rand()<0.5) return;
    state.corpses=state.corpses.filter(o=>o!==co);
    const u=makeNeutral(createHorde(rand()<0.7?'zombie':'ghost',co.x,co.y)); u.level=Math.max(1,co.level||1); u.maxHp=statMaxHp(u); u.hp=u.maxHp; u.name='Verfluchter '+u.name;
    state.creatures.push(u);
    if(fogSeen(state.grid[co.y][co.x])) logEvent(`Der Fluch: ${actorLabel(u)} erhebt sich aus einer Leiche, die niemand begraben hat!`, co.x, co.y);
  });
  state.corpses.forEach(c=> c.decayTimer--);
  state.corpses = state.corpses.filter(c=> c.decayTimer>0);
}

function processDeaths(){
  const dead=state.creatures.filter(c=>c.dead);
  if(!dead.length) return;
  dead.forEach(c=>{
    if(c.lairTile){
      const t=state.grid[c.lairTile.y][c.lairTile.x];
      if(t.lairOwner===c.id) t.lairOwner=null;
    }
    state.corpses.push({ id: corpseIdCounter++, x:c.x, y:c.y, kind:c.kind, level:c.level, decayTimer:CORPSE_DECAY_TICKS });
    const label = c.kind==='fly' ? 'Eine Fliege' : 'Eine Kreatur';
    logEvent(`${label} ist verhungert.`, c.x, c.y);
  });
  state.creatures = state.creatures.filter(c=>!c.dead);
}

function bestDormitorySize(){
  return computeRooms().filter(r=>r.type==='dormitory').reduce((max,r)=>Math.max(max,r.tiles.length),0);
}

function getEntranceSpawnTile(){
  if(!entranceFullyClaimed()) return null;
  const tiles=[];
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    if(state.grid[y][x].room==='entrance') tiles.push({x,y});
  }
  if(!tiles.length) return null;
  return tiles[Math.floor(rand()*tiles.length)];
}

// What draws creatures into the dungeon (docs/design.md, "Vorlieben, Köder und Arbeit"). One row per kind; `cap()` is how many the dungeon can hold right now (0 = nothing lures them),
// `interval` the ticks between arrivals. Skeletons are not lured: they rise from corpses (see tickLures).
// The wild of a region (docs/design.md, "Die Wildnis", decided December 2026): a lure draws only on the creatures that live in the region of the
// level, and when they are gone none come any more. FAUNA: how many of a kind live in an ordinary region (n), what the biome and its modifiers
// make of it (more: a factor; less: FAUNA_LESS), and for a rare kind the chance that one lives there (rare, or more by chance). Rolled once a
// region from its own stream (rollFauna), kept by the campaign (campaign.fauna); in the level it is state.war.fauna. The game never says who
// lives where: the player finds it out (the user), only the end of the wild is told (wildTake). A kind without a row (the risen dead, the
// converted, the freed) comes as ever. A new kind is a new row.
const FAUNA={
  fly:     { n:8, more:{ swamp:1.5, lake:1.5 } },
  goblin:  { n:3, more:{ mountain:1.5, grassland:1.5 }, less:['forest'] },
  ork:     { n:3, more:{ grassland:1.5 }, less:['underworld'] },
  darkelf: { n:4, more:{ underworld:1.5, ancient:1.5 } },       // (the warlock draws on the dark elves too, FAUNA_OF)
  troll:   { n:2, more:{ mountain:2, volcano:1.5 }, less:['swamp','lake'] },
  lizard:  { n:2, more:{ swamp:3, lake:3 }, less:['mountain','volcano'] },
  spider:  { n:2, more:{ forest:2, underworld:2.5 }, less:['grassland'] },
  beetle:  { n:2, more:{ underworld:2.5, forest:1.5 } },
  hound:   { n:2, more:{ forest:2, volcano:2 } },
  brood:   { n:4, more:{ volcano:3 } },
  werewolf:{ n:1, more:{ forest:2 } },
  ghost:   { n:1, more:{ cursed:3, ancient:2 } },
  succubus:{ n:1 }, priest:{ n:1 }, darkknight:{ n:1 },
  banshee: { rare:0.05, chance:{ cursed:0.6 } },
  vampire: { rare:0.05, chance:{ cursed:0.6 } },
  demon:   { rare:0.05, chance:{ volcano:0.35 } },
  lich:    { rare:0.03, chance:{ cursed:0.3, ancient:0.3 } },
  dragon:  { rare:0.03, chance:{ mountain:0.3, volcano:0.3 } },
};
// FAUNA_SCALE: the table gives how the kinds stand to each other, the scale how many there are. Measured (December 2026, 36 places, attack and
// defend): at 1 the computer player won 22 and 15 levels instead of 27 and 19 (its warlocks ran out: 8 creatures came through the entrance a
// level instead of 20), at 2 it won 23 and 18, at 3 26 and 19. The wild is to be lowered when the following and the reserve bring their
// strength (docs/design.md, "Die Wildnis").
const FAUNA_OF={ warlock:'darkelf' }, FAUNA_SCALE=3, FAUNA_LESS=0.5, FAUNA_GONE=1/7, FAUNA_FIRST=1.5;       // a common kind is missing from about one region in seven
// the wild of a place: from the seed and the place alone, so it is the same every time it is rolled; the first column of the map gets a fixed,
// generous one (its places are plain: a calm start, and the measuring runs keep their footing)
function rollFauna(seed, nodeId, col, traits){
  return withRandom(mulberry32(hashSeed(String(seed)+'|fauna|'+nodeId)), ()=>{
    const out={};
    for(const [kind,f] of Object.entries(FAUNA)){
      if(f.rare!==undefined){ const p=traits.reduce((m,t)=> Math.max(m, (f.chance||{})[t]||0), f.rare); out[kind]= rand()<p && col>0 ? 1 : 0; continue; }
      if(col===0){ out[kind]=Math.ceil(f.n*FAUNA_SCALE*FAUNA_FIRST); continue; }
      let n=f.n*FAUNA_SCALE; traits.forEach(t=>{ if(f.more && f.more[t]) n*=f.more[t]; if(f.less && f.less.includes(t)) n*=FAUNA_LESS; });
      n=Math.round(n*(0.5+rand()));       // half to one and a half
      out[kind]= rand()<FAUNA_GONE ? 0 : n;
    }
    return out;
  });
}
const faunaKey=kind=> FAUNA_OF[kind]||kind;
// whether the wild of the level still holds one of this kind (a level without a wild, outside the campaign: as many as ever)
function wildHas(kind){ const f=state.war&&state.war.fauna, k=faunaKey(kind); return !f || f[k]===undefined || f[k]>0; }
// one of this kind leaves the wild for the dungeon (state.war.lured: what the player has taken from here); when the last one of all has come,
// the one message
function wildTake(kind){
  const f=state.war&&state.war.fauna, k=faunaKey(kind); if(!f || f[k]===undefined) return;
  f[k]=Math.max(0, f[k]-1);
  const got=state.war.lured||(state.war.lured={}); got[kind]=(got[kind]||0)+1;
  if(!state.war.wildGone && Object.values(f).every(v=> v<=0)){ state.war.wildGone=true; logEvent(`Die Wildnis von ${state.war.regionName} ist erschöpft: Alle Kreaturen, die hier lebten, dienen euch.`); }
}
const LURES=[
  { kind:'ork',    interval:[110,170], msg:'ist durch den Eingang gestampft, die Arena hat ihn angelockt.', cap:()=>Math.min(3, activeArenas().length*2) },
  { kind:'goblin', interval:[60,110],  msg:'ist hereingeschlichen, das Gold im Lager riecht gut.',           cap:()=>{ const st=computeRooms().filter(r=>r.type==='storage').reduce((n,r)=>n+r.tiles.length,0); return st>=4&&(state.gold||0)>=120 ? Math.min(5,Math.floor((state.gold||0)/150)) : 0; } },
  { kind:'priest', interval:[200,300], msg:'ist dem Ruf des Tempels gefolgt.', cap:()=>{ const n=computeRooms().filter(r=>r.type==='temple'&&r.tiles.length>=ROOM_MIN2).length; return Math.min(2,n); } },
  { kind:'darkelf', interval:[150,220], msg:'tritt aus dem Schatten, die Trainingskammer hat ihn angelockt.', cap:()=>Math.min(3, roomsOfType('training').length*2) },
  { kind:'vampire', interval:[300,420], msg:'ist der Gruft gefolgt und schwebt herein.', cap:()=>{ const n=roomsOfType('graveyard').reduce((s,r)=>s+r.tiles.length,0); return n>=24?2:(n>=12?1:0); } },
  { kind:'lizard',   interval:[120,200], msg:'kriecht aus der Feuchte herein.',                  cap:()=>Math.min(2,Math.floor(ownedEdgeCount(t=>t.type==='water'&&!t.lava)/6)) },
  { kind:'spider',   interval:[140,220], msg:'seilt sich von der Decke ab, die vielen Fliegen haben sie gelockt.', cap:()=>Math.min(2,Math.floor(state.creatures.filter(c=>c.kind==='fly'&&!c.removed).length/4)) },
  { kind:'brood',    interval:[70,120],  batch:2, msg:'quillt aus dem Feuer der Lava hervor.',     cap:()=>ownedEdgeCount(t=>t.type==='water'&&t.lava)>=3 ? 4 : 0 },
  { kind:'darkknight', interval:[220,320], msg:'schreitet in den Dienst, Wachposten und Schmiede haben ihn gerufen.', cap:()=>{ const g=roomTiles('guardpost'); return (roomTiles('forge')>=4 && g>=2) ? Math.min(2,Math.floor(g/2)) : 0; } },
  { kind:'succubus', interval:[250,350], msg:'ist dem Duft von Bier und Weihrauch gefolgt.',       cap:()=> (roomTiles('tavern')>=6 && roomTiles('temple')>=6) ? ((roomTiles('tavern')>=18&&roomTiles('temple')>=18)?2:1) : 0 },
  { kind:'demon',    interval:[400,520], msg:'steigt aus der Glut, Lava und Tempel haben ihn gerufen.', cap:()=> (ownedEdgeCount(t=>t.type==='water'&&t.lava)>=1 && roomTiles('temple')>=6) ? 1 : 0 },
  { kind:'banshee',  interval:[260,380], msg:'ist dem Ruf von Friedhof und Tempel gefolgt.',       cap:()=> (roomTiles('graveyard')>=12 && roomTiles('temple')>=6) ? 1 : 0 },
  { kind:'ghost',    interval:[200,300], msg:'schwebt aus dem Friedhof herein.',                   cap:()=> roomTiles('graveyard')>=36 ? 2 : (roomTiles('graveyard')>=18 ? 1 : 0) },
  { kind:'werewolf', interval:[280,380], msg:'hat den Geruch der vielen Hühner aufgenommen.',      cap:()=> totalChickens()>=16 ? 1 : 0 },
  { kind:'lich',     interval:[600,800], msg:'erwacht, Bibliothek, Friedhof und Tempel sind sein Ruf.', cap:()=> (roomTiles('library')>=18 && roomTiles('graveyard')>=12 && roomTiles('temple')>=6) ? 1 : 0 },
  { kind:'dragon',   interval:[700,900], msg:'senkt sich auf euren Goldhort herab.',               cap:()=> (state.gold||0)>=1500 ? 1 : 0 },
  { kind:'troll',  interval:[160,240], msg:'ist angelockt worden, Esse und Schmelze verströmen Hitze.',       cap:()=>{ const r=computeRooms().filter(r=>r.type==='forge'||r.type==='smelter'); return r.length&&((state.ore||0)+(state.iron||0))>0 ? Math.min(2,r.length) : 0; } }
];
// helpers for the lure rules: tiles of a room type, and owned tiles that touch some kind of terrain
function roomTiles(type){ let n=0; for(const r of computeRooms()) if(r.type===type) n+=r.tiles.length; return n; }
function ownedEdgeCount(test){ let n=0; for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x]; if(t.type==='floor' && t.owned && neighbors(x,y).some(([nx,ny])=>test(state.grid[ny][nx]))) n++; } return n; }
function tickLures(){
  state.lureTimers=state.lureTimers||{};
  // the caps look at rooms and terrain: work them out every tenth tick, on one map pass
  if(!state.lureCaps || state.tickCount%10===0){
    state.lureCaps={}; LURES.forEach(l=>{ state.lureCaps[l.kind]=l.cap(); });
  }
  LURES.forEach(l=>{
    const cap=state.lureCaps[l.kind]||0, n=state.creatures.filter(c=>c.kind===l.kind&&factionOf(c)==='evil').length;
    if(n>=cap || !wildHas(l.kind)){ return; }
    state.lureTimers[l.kind]=(state.lureTimers[l.kind]===undefined?randInt(l.interval[0],l.interval[1]):state.lureTimers[l.kind])-1;
    if(state.lureTimers[l.kind]<=0){
      const spot=getEntranceSpawnTile(); if(!spot) return;
      let c=null; for(let b=0;b<(l.batch||1) && wildHas(l.kind);b++){ c=createHorde(l.kind,spot.x,spot.y); state.creatures.push(c); wildTake(l.kind); }
      state.lureTimers[l.kind]=randInt(l.interval[0],l.interval[1]);
      logEvent(`${c.name} (${SPECIES[l.kind].label}) ${l.msg}`, spot.x, spot.y);
    }
  });
  // the dead rise: an old corpse may stand up as a skeleton (at most three)
  if(state.tickCount%5===0 && !placeHas('cursed') && state.creatures.filter(c=>c.kind==='skeleton').length<3){       // (in a cursed land the curse raises the dead instead)
    const old=state.corpses.find(c=>c.decayTimer<CORPSE_DECAY_TICKS-60 && !c.reservedBy);
    if(old && rand()<0.1){
      state.corpses=state.corpses.filter(c=>c!==old);
      if(rand()<0.4 && state.creatures.filter(c=>c.kind==='zombie').length<3){ const z=createHorde('zombie',old.x,old.y); state.creatures.push(z); logEvent(`${z.name} wankt als Zombie aus einer Leiche.`, old.x, old.y); }
      else { const sk=createHorde('skeleton',old.x,old.y); state.creatures.push(sk);
      logEvent(`${sk.name} erhebt sich als Skelett aus einer Leiche.`, old.x, old.y); }
    }
  }
  // graves: an old grave lets a ghoul climb out (at most one per two graves, three at most); an undead beside a grave stirs it (it ages faster,
  // VIGIL_STIR); the undead on a graveyard mend (game/14-leisure.js)
  tickGraveyardGround();
  if(state.tickCount%5===0 && state.graves){
    const keys=Object.keys(state.graves); keys.forEach(k=>{ state.graves[k].age+=1+(graveWatched(k)?VIGIL_STIR:0); });
    const gp=hasPerk('grave_whisper'), old=keys.find(k=>state.graves[k].age>(gp?40:80)), ghouls=state.creatures.filter(c=>c.kind==='ghoul').length;
    if(old && ghouls<Math.min(gp?5:3,Math.ceil(keys.length/2)) && rand()<0.1){
      const [gx,gy]=old.split(',').map(Number); delete state.graves[old];
      const g=createHorde('ghoul',gx,gy); state.creatures.push(g);
      logEvent(`${g.name} steigt aus einem Grab.`, gx, gy);
    }
  }
  // trolls mend, paladins bless the heroes around them
  const tb=hasPerk('troll_blood');
  if(state.tickCount%(tb?3:6)===0) state.creatures.forEach(c=>{
    if(c.kind==='troll' && !c.unconscious && c.hp<c.maxHp) c.hp=Math.min(c.maxHp,c.hp+(tb?2:1));
    const hl=HEALERS[c.kind];
    if(hl && !c.unconscious && !c.removed) state.creatures.forEach(o=>{ if(o!==c && o.faction===c.faction && !o.unconscious && o.hp<o.maxHp && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=hl.radius) o.hp=Math.min(o.maxHp,o.hp+hl.amount); });
    if(c.kind==='werewolf' && !c.unconscious && c.hp<c.maxHp && state.tickCount%12===0) c.hp=Math.min(c.maxHp,c.hp+1);
  });
}
function tickFlySpawning(){
  const bestSize=bestDormitorySize();
  if(bestSize<FLY_MIN_DORMITORY) return;
  const cap=Math.min(FLY_MAX_COUNT, Math.floor(bestSize/FLY_MIN_DORMITORY));
  const flyCount=state.creatures.filter(c=>c.kind==='fly').length;
  if(flyCount>=cap || !wildHas('fly')) return;
  state.flySpawnTimer--;
  if(state.flySpawnTimer<=0){
    const spot=getEntranceSpawnTile();
    if(!spot) return; // entrance not yet taken: waits
    state.creatures.push(createFly(spot.x, spot.y)); wildTake('fly');
    state.flySpawnTimer=randInt(40,80);
    logEvent('Eine Fliege ist durch den Eingang geschlüpft.', spot.x, spot.y);
  }
}

// Idle imps gather at the throne and wander about there instead of freezing
const THRONE_LOITER_RADIUS=4;
function idleAtThrone(imp){
  if(imp.loiterCooldown>0){ imp.loiterCooldown--; return; }
  const throneTiles=[];
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    if(state.grid[y][x].room==='throne') throneTiles.push({x,y});
  }
  if(!throneTiles.length) return;
  const centre=throneTiles[Math.floor(throneTiles.length/2)];
  const far=Math.abs(imp.x-centre.x)+Math.abs(imp.y-centre.y) > THRONE_LOITER_RADIUS;

  let dest=null;
  if(far){
    // Zurueck zum Thron
    dest=bfsFind(imp.x, imp.y, (x,y)=> !tileOccupied(x,y,imp) && Math.abs(x-centre.x)+Math.abs(y-centre.y)<=1);
  } else {
    // In der Naehe gemuetlich umherwandern
    for(let tries=0;tries<8 && !dest;tries++){
      const tx=centre.x+randInt(-THRONE_LOITER_RADIUS,THRONE_LOITER_RADIUS);
      const ty=centre.y+randInt(-THRONE_LOITER_RADIUS,THRONE_LOITER_RADIUS);
      if(tx<0||tx>=WORLD_COLS||ty<0||ty>=WORLD_ROWS) continue;
      if(!isWalkable(tx,ty) || tileOccupied(tx,ty,imp)) continue;
      dest=bfsFind(imp.x, imp.y, (x,y)=> x===tx && y===ty);
    }
  }
  if(dest && dest.path.length){
    imp.task='loiter'; imp.path=dest.path; imp.state='walking';
  } else {
    imp.loiterCooldown=randInt(6,18); // kurz stehenbleiben, dann neuer Versuch
  }
}


