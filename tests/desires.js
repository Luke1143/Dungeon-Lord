// Desires (game/13b-desires.js): the curves give the urgency they draw; a deed's weight and a kind's factor decide the order the deeds are tried in;
// food is weighed with its way (what the rooms offer); rooms in sight are remembered, chats tell them on, a deed of an unknown room is passed over;
// a deed that finds nothing gives way to the next; the weighing is kept (c._why) and shown by the inspector. (That the defaults are the old
// rules was checked once with tools/golden.js; tests/determinism.js keeps the rest from drifting.)
// Usage: NODE_PATH=$(npm root -g) node tests/desires.js
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(400);
  await p.evaluate(buildScene);
  const r=await p.evaluate(()=>{
    setSpeed(0); const bad=[], keep=JSON.stringify({ deeds:TUNING.deeds, kinds:TUNING.kinds });
    const ork=state.creatures.find(c=>c.kind==='ork');
    // the hunger curve: a step at the threshold (eat at or below it, not above)
    ork.hunger=HUNGER_SEEK_THRESHOLD; if(urgency(ork,'hunger')!==1) bad.push('hunger at the threshold: urgency '+urgency(ork,'hunger'));
    ork.hunger=HUNGER_SEEK_THRESHOLD+1; if(urgency(ork,'hunger')!==0) bad.push('hunger above the threshold: urgency '+urgency(ork,'hunger'));
    // a curve of the ork's own, straight between its points
    TUNING.kinds.ork={ needs:{ hunger:{ curve:[[0,1],[1,0]] } } }; ork.hunger=HUNGER_MAX/4;
    if(Math.abs(urgency(ork,'hunger')-0.75)>1e-9) bad.push('own curve: urgency '+urgency(ork,'hunger')+' instead of 0.75');
    // the order: by weight; a kind's factor puts leisure before the arena for the ork
    TUNING.kinds={}; TUNING.memory.on=false; const tried=[]; const real=Object.assign({},DEEDS);       // (the order, with everyone knowing every room)
    for(const id of TUNING.points.free) DEEDS[id]=c=>{ tried.push(id); return id==='drill'; };       // (stand-ins: only drill can be done)
    ork.state='wandering'; decide(ork,'free');
    if(tried.join()!=='arena,gear,forge,smelter,drill') bad.push('order by weight (idea and research are for warlocks only): '+tried.join());
    if(!ork._why||ork._why.deed!=='drill') bad.push('the deed done is not kept: '+JSON.stringify(ork._why));
    tried.length=0; TUNING.kinds.ork={ deeds:{ leisure:4 } }; decide(ork,'free');
    if(tried[0]!=='leisure') bad.push('a kind\'s factor did not put leisure first: '+tried.join());
    Object.assign(DEEDS,real); TUNING.memory.on=true;
    // memory: rooms within sight are known, far ones not; a chat tells them on; a deed of a room it knows none of is passed over
    { const a=state.creatures.find(c=>c.kind==='ork'), b=state.creatures.find(c=>c.kind==='goblin');
      const lib=computeRooms().find(r=>r.type==='library'), t0=lib.tiles[0];
      a.mem={ rooms:{} }; a.x=t0.x; a.y=t0.y; a.mem.seen=undefined; perceive(a);
      if(!knowsKind(a,'library')) bad.push('memory: a library in sight is not known');
      b.mem={ rooms:{} }; b.x=Math.min(WORLD_COLS-1,t0.x+TUNING.memory.radius+12); b.mem.seen=state.tickCount;       // (far off, and it looked just now)
      if(knowsKind(b,'library')) bad.push('memory: a library out of sight is known');
      b.chatPartner=a; startAntic(b,'chat','💬',14);
      if(!knowsKind(b,'library')) bad.push('memory: a chat did not tell of the library');
      const c=state.creatures.find(o=>o.kind==='troll'); c.mem={ rooms:{} }; c.mem.seen=state.tickCount; c.state='wandering'; decide(c,'free');
      if(!c._why || !c._why.tried.some(t=>t[0]==='forge'&&t[2]==='unknown')) bad.push('memory: a forge it knows not of was not passed over ('+JSON.stringify(c._why)+')'); }
    // food is weighed with its way (the rooms offer it, ROOM_OFFERS): a chicken over a corpse at its feet by default, the corpse when carrion weighs more
    { const hungry=state.creatures.find(c=>c.kind==='ork'&&c!==ork)||ork; const chicken=state.hatcheries&&Object.values(state.hatcheries)[0];
      Object.values(state.hatcheries).forEach(h=>{ h.chickens=[{ id:900, stage:'adult', meals:9, mealCooldown:0 }]; });
      state.corpses.push({ id:950, x:hungry.x, y:hungry.y, kind:'barbarian', level:1, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null });
      const tryEat=()=>{ hungry.state='wandering'; hungry.hunger=HUNGER_SEEK_THRESHOLD-1; hungry.foodKind=null; nudgeEat(hungry); return hungry.foodKind; };
      if(chicken){ const k1=tryEat(); if(k1!=='chicken') bad.push('food: chose '+k1+' over a chicken ('+whyLine(hungry)+')');
        TUNING.deeds.carrion.weight=90; const k2=tryEat(); TUNING.deeds.carrion.weight=20; if(k2!=='corpse') bad.push('food: carrion weighing 90 was not chosen ('+whyLine(hungry)+')'); }
      else bad.push('no hatchery in the scene'); }
    // the inspector shows the weighing
    TUNING.kinds={}; Object.assign(TUNING,JSON.parse(keep));
    ork.state='wandering'; ork.hunger=HUNGER_MAX; ork.energy=ENERGY_MAX; decide(ork,'free');
    const line=whyLine(ork); if(!line.startsWith(Tr('Abwägung')+': ')) bad.push('no weighing for the inspector: '+line);
    selectCreature({ kind:'warlock', obj:ork });
    return { bad, line };
  });
  await p.waitForTimeout(300);
  const shown=await p.evaluate(()=>document.body.innerText.includes(Tr('Abwägung'))||document.body.innerText.includes('Weighing'));
  if(!shown) r.bad.push('the inspector does not show the weighing');
  console.log('  '+r.line);
  finish('desires: curves, weights, kinds, the weighing shown', errs, r.bad.join('; '));
  await browser.close();
})();
