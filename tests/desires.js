// Desires (game/13b-desires.js): the curves give the urgency they draw, the needs point acts only on what a creature must; a deed's weight and a kind's factor decide the order the deeds are tried in;
// food is weighed with its way (what the rooms offer); rooms in sight are remembered, chats tell them on, a deed of an unknown room is passed over;
// the free time is weighed with its way, the imps' work too (an order of the player far off before the wall next door); boredom sends the idle strolling; antics are drawn by lot; wages owed are a need;
// a deed that finds nothing gives way to the next; the weighing is kept (c._why) and shown by the inspector. (That the defaults are the old
// rules was checked once with tools/golden.js; tests/determinism.js keeps the rest from drifting.)
// Usage: NODE_PATH=$(npm root -g) node tests/desires.js
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(400);
  await p.evaluate(buildScene);
  const r=await p.evaluate(()=>{
    setSpeed(0); const bad=[], keep=JSON.stringify({ deeds:TUNING.deeds, kinds:TUNING.kinds, measures:TUNING.measures });
    const ork=state.creatures.find(c=>c.kind==='ork');
    // the hunger curve is soft: 1 at the threshold (it must eat), a little above it (it would like to), 0 when 70 % full; the point 'needs'
    // acts only when it must (minUrgency)
    ork.hunger=HUNGER_SEEK_THRESHOLD; if(urgency(ork,'hunger')!==1) bad.push('hunger at the threshold: urgency '+urgency(ork,'hunger'));
    ork.hunger=HUNGER_SEEK_THRESHOLD+5; { const u=urgency(ork,'hunger'); if(!(u>0 && u<1)) bad.push('hunger a little above the threshold: urgency '+u+' (between 0 and 1)'); }
    ork.state='wandering'; ork.path=[]; ork.energy=ENERGY_MAX; { const d=decide(ork,'needs'); if(d) bad.push('the needs point acted on a wish ('+d+'), not only on what it must'); }
    ork.hunger=HUNGER_MAX*0.7; if(urgency(ork,'hunger')!==0) bad.push('hunger at 70 %: urgency '+urgency(ork,'hunger'));
    // a curve of the ork's own, straight between its points
    TUNING.kinds.ork={ needs:{ hunger:{ curve:[[0,1],[1,0]] } } }; ork.hunger=HUNGER_MAX/4;
    if(Math.abs(urgency(ork,'hunger')-0.75)>1e-9) bad.push('own curve: urgency '+urgency(ork,'hunger')+' instead of 0.75');
    // the order: by weight; a kind's factor puts leisure before the arena for the ork
    TUNING.kinds={}; TUNING.memory.on=false; TUNING.measures.free.mode='first'; const tried=[];       // (the order, tried one by one, with everyone knowing every room)
    for(const id of TUNING.points.free) DEEDS[id]=c=>{ tried.push(id); return id==='drill'; };       // (stand-ins: only drill can be done)
    ork.idle=0; ork.hunger=HUNGER_MAX; ork.energy=ENERGY_MAX; ork.state='wandering'; decide(ork,'free');       // (full and rested: no meal, no rest)
    if(tried.join()!=='arena,gear,forge,smelter,drill') bad.push('order by weight (idea and research are for warlocks only): '+tried.join());
    if(!ork._why||ork._why.deed!=='drill') bad.push('the deed done is not kept: '+JSON.stringify(ork._why));
    tried.length=0; TUNING.kinds.ork={ deeds:{ leisure:4 } }; decide(ork,'free');
    if(tried[0]!=='leisure') bad.push('a kind\'s factor did not put leisure first: '+tried.join());
    for(const id of TUNING.points.free) delete DEEDS[id]; TUNING.kinds={}; TUNING.measures.free.mode='best';
    // the free time weighed with the way (mode 'best'): a pastime next door over a pedestal far off, the pedestal when it is near
    { const real={}, began=[], at={ x:ork.x, y:ork.y };
      for(const id of TUNING.points.free){ real[id]=MEASURED[id]; MEASURED[id]={ find:()=>null, start:()=>{ began.push(id); return true; } }; }
      const way=n=>({ path:Array.from({ length:n },()=>at), target:at });
      MEASURED.leisure.find=()=>way(1); MEASURED.arena.find=()=>way(70); decide(ork,'free');
      MEASURED.arena.find=()=>way(10); decide(ork,'free');
      if(began.join()!=='leisure,arena') bad.push('free time with its way: began '+began.join()+' (leisure next door, then the arena when near)');
      Object.assign(MEASURED,real); }
    // the imps' work weighed with its way; an order of the player counts its way only so far that it stays a point above the wall next door
    // (IMP_ORDER_FLOOR): a tunnel the player marked far off goes before the wall to reinforce (it waited for good, December 2026), but after
    // ground to claim 10 tiles off (near work first, as before); the imps' own work far off (a diamond field, a prisoner to fetch) does not;
    // the gold the digging freed far off counts as the order (goldOwn: Gamma Moormarket's treasury stood at 4 for 4000 ticks), other gold not
    { const imp=state.imps[0], real={}, began=[], at={ x:imp.x, y:imp.y }, others=state.imps.filter(o=>o!==imp).map(o=>[o,o.jobKind]);
      others.forEach(([o])=>{ o.jobKind=null; });       // (no crowd of other imps at either kind of work)
      for(const id of TUNING.points.imp){ real[id]=MEASURED[id]; MEASURED[id]={ find:()=>null, at:()=>at, start:()=>{ began.push(id); return true; } }; }
      const way=n=>({ path:Array.from({ length:n },()=>at), target:at });
      MEASURED.reinforce.find=()=>way(0); MEASURED.dig.find=()=>way(85); decide(imp,'imp');
      MEASURED.claim.find=()=>way(10); decide(imp,'imp');
      MEASURED.claim.find=()=>null; MEASURED.dig.find=()=>null; MEASURED.gem.find=()=>way(85); decide(imp,'imp');
      MEASURED.gem.find=()=>null; MEASURED.prisoner.find=()=>way(85); decide(imp,'imp');
      MEASURED.prisoner.find=()=>null; MEASURED.goldOwn.find=()=>way(85); decide(imp,'imp');
      MEASURED.goldOwn.find=()=>null; MEASURED.gold.find=()=>way(85); decide(imp,'imp');
      Object.assign(MEASURED,real); others.forEach(([o,k])=>{ o.jobKind=k; }); imp.jobKind=null; imp.jobAt=null;
      if(began.join()!=='dig,claim,reinforce,reinforce,goldOwn,reinforce') bad.push('the imps\' work with its way: began '+began.join()+' (the tunnel 85 tiles off before the wall next door, ground to claim 10 tiles off before the tunnel, the wall before a diamond field or a prisoner 85 tiles off, the dug gold 85 tiles off before the wall, other gold there not)'); }
    // what an imp fled from (TUNING.danger, rememberScare in tickCombat): work beside the spot, or on a way that steps near it and nearer than
    // the imp stands, weighs TUNING.danger.weight less until the scare is TUNING.danger.ticks old: other work goes first, with none it goes all
    // the same; a way away from the spot is no fear; an imp keeps the last few spots, one close to a known spot moves it (Zeta Bearfarm,
    // December 2026: the imps fled from a barbarian, went straight back to the dig beside him and died there one after another)
    { const imp=state.imps[0], real={}, began=[], others=state.imps.filter(o=>o!==imp).map(o=>[o,o.jobKind]), D=TUNING.danger;
      others.forEach(([o])=>{ o.jobKind=null; });
      for(const id of TUNING.points.imp){ real[id]=MEASURED[id]; MEASURED[id]={ find:()=>null, at:j=>j.target, start:()=>{ began.push(id); return true; } }; }
      const X=Math.round(imp.x), Y=Math.round(imp.y), P=(dx)=>({ x:X+dx, y:Y });
      const way=(n,to)=>({ path:Array.from({ length:n },()=>to), target:to }), line=(a,b)=>{ const path=[]; for(let d=a;d<=b;d++) path.push(P(d)); return { path, target:P(b) }; };
      imp.scares=[]; MEASURED.dig.find=()=>way(2,P(18)); MEASURED.claim.find=()=>way(3,P(-10)); decide(imp,'imp');       // no scare: the dig
      rememberScare(imp,P(20)); decide(imp,'imp');       // a foe 2 tiles from the dig: the ground to claim
      const shown=whyLine(imp).includes(Tr('fürchtet sich dort'));
      MEASURED.claim.find=()=>null; decide(imp,'imp');       // nothing else: the dig all the same
      imp.scares=[]; rememberScare(imp,P(6)); MEASURED.claim.find=()=>way(3,P(-10)); MEASURED.dig.find=()=>line(1,14); decide(imp,'imp');       // a dig 8 tiles past the spot, the way through it
      imp.scares=[]; rememberScare(imp,P(3)); MEASURED.dig.find=()=>({ path:line(-8,-1).path.reverse(), target:P(-8) }); decide(imp,'imp');       // the imp beside the spot, the way away from it
      imp.scares=[]; rememberScare(imp,P(20)); imp.scares[0].t-=D.ticks+1; MEASURED.dig.find=()=>way(2,P(18)); decide(imp,'imp');       // the scare is old
      if(began.join()!=='dig,claim,dig,claim,dig,dig') bad.push('the imps\' scare: began '+began.join()+' (the dig, the ground to claim while the dig lies beside the spot it fled from, the dig when there is nothing else, the ground to claim while the way to the dig leads through the spot, the dig on a way away from it, the dig once the scare is old)');
      if(!shown) bad.push('the weighing does not show the scare: '+whyLine(imp));
      imp.scares=[]; for(let i=0;i<D.keep+1;i++) rememberScare(imp,P(10*i)); const n=imp.scares.length; rememberScare(imp,P(10*D.keep+2));
      if(n!==D.keep || imp.scares.length!==D.keep || imp.scares[D.keep-1].x!==X+10*D.keep+2) bad.push('the imps\' scare: kept '+n+' spots of '+(D.keep+1)+', then '+JSON.stringify(imp.scares)+' (the last '+D.keep+', a spot close to the last one moves it)');
      Object.assign(MEASURED,real); others.forEach(([o,k])=>{ o.jobKind=k; }); imp.jobKind=null; imp.jobAt=null; imp.scares=[]; }
    // boredom: no urgency at first, full after BORED_TICKS idle ticks; a bored one with nothing else to do goes strolling (and is no longer bored)
    { ork.idle=0; if(urgency(ork,'boredom')!==0) bad.push('boredom when just busy: '+urgency(ork,'boredom'));
      ork.idle=BORED_TICKS; if(urgency(ork,'boredom')!==1) bad.push('boredom after BORED_TICKS: '+urgency(ork,'boredom'));
      const real={}; for(const id of TUNING.points.free) if(id!=='stroll'){ real[id]=MEASURED[id]; MEASURED[id]={ find:()=>null, start:()=>true }; }
      ork.state='wandering'; ork.path=[]; const d=decide(ork,'free'); Object.assign(MEASURED,real);
      if(d!=='stroll' || ork.state!=='strolling' || ork.idle) bad.push('bored with nothing to do: '+d+', '+ork.state+', idle '+ork.idle);
      ork.state='wandering'; ork.path=[]; ork.idle=0; }
    // the antics, drawn by lot: with all other antics weighed 0 for the ork, flexing is drawn
    { const f={}; TUNING.points.antics.forEach(id=>{ f[id]=id==='flex'?1:0; }); TUNING.kinds.ork={ deeds:f }; TUNING.measures.antics.chance=1;
      ork.state='wandering'; ork.path=[]; const d=decide(ork,'antics');
      if(d!=='flex' || ork.state!=='antic') bad.push('antics by lot: '+d+', '+ork.state);
      TUNING.kinds={}; TUNING.measures.antics.chance=ANTIC_CHANCE; ork.state='wandering'; ork.anticTimer=0; }
    // wages owed are a need
    { ork.owedWages=0; const s0=deedScore(ork,'wage'); ork.owedWages=5; const s1=deedScore(ork,'wage'); ork.owedWages=0;
      if(s0!==0 || !(s1>0)) bad.push('wages owed: score '+s0+' without, '+s1+' with'); }
    TUNING.memory.on=true;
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
    // a fight that is over leaves no state behind: a skeleton on its way to a foe that is gone is free again (it stood there for good)
    { const sk=state.creatures.find(c=>c.kind==='skeleton'); sk.state='engaging'; sk.fightTarget=null; sk.path=[{ x:sk.x, y:sk.y }]; tickCreature(sk);
      if(sk.state==='engaging') bad.push('a skeleton stays in a fight that is over'); }
    // the inspector shows the weighing
    TUNING.kinds={}; const kept=JSON.parse(keep); Object.assign(TUNING.deeds,kept.deeds); TUNING.kinds=kept.kinds;
    for(const id in kept.measures) Object.assign(TUNING.measures[id],kept.measures[id]);
    ork.state='wandering'; ork.hunger=HUNGER_MAX; ork.energy=ENERGY_MAX; decide(ork,'free');
    const line=whyLine(ork); if(!line.startsWith(Tr('Abwägung')+': ')) bad.push('no weighing for the inspector: '+line);
    // ... where the player looks: a right click on the ork (the inspector once showed the warlocks alone, nothing for the rest of the horde and the beasts)
    lastInspectTile=null; const here=getInspectablesAt(ork.x,ork.y); for(let i=0;i<here.length && currentInspect?.obj!==ork;i++) handleInspectClick(ork.x,ork.y);
    const panel=document.getElementById('inspectPanel').innerText;
    if(!panel.includes(ork.name) || !panel.includes(Tr(whyLine(ork)).split(' · ')[0])) bad.push('a right click on an ork shows: '+panel.slice(0,120));
    for(const k of ['lizard','spider','skeleton']){ const c=state.creatures.find(o=>o.kind===k); if(!c) continue; selectCreature({ kind:k, obj:c });
      const t=document.getElementById('inspectPanel').innerText; if(!t.includes(Tr(SPECIES[k].label))) bad.push('the inspector shows nothing for a '+k+': '+t.slice(0,80)); }
    selectCreature({ kind:'ork', obj:ork });
    return { bad, line };
  });
  await p.waitForTimeout(300);
  const shown=await p.evaluate(()=>document.body.innerText.includes(Tr('Abwägung'))||document.body.innerText.includes('Weighing'));
  if(!shown) r.bad.push('the inspector does not show the weighing');
  console.log('  '+r.line);
  finish('desires: curves, weights, kinds, the weighing shown', errs, r.bad.join('; '));
  await browser.close();
})();
