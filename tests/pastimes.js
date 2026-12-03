// The free time of the kinds without preferences (game/14-leisure.js): the undead (no happiness, so no pastime) mend on a graveyard (a hurt one
// goes there and its wounds close; it leaves when whole) and keep vigil beside a grave (one with a dead in it first; a watched grave ages faster,
// so its dead rise sooner); the living take neither; the demon warms itself at the dungeon's lava, the dragon rests on the hoard (the throne room).
// Usage: NODE_PATH=$(npm root -g) node tests/pastimes.js
const { open, buildScene, extendToTown, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(400);
  const at=await p.evaluate(buildScene); await p.evaluate(extendToTown, at);
  const r=await p.evaluate(at=>{
    setSpeed(0); const bad=[];
    const yard=computeRooms().find(r=>r.type==='graveyard'); if(!yard) return { bad:['no graveyard in the town'] };
    TUNING.memory.on=false;       // (everyone knows every room: what is checked here is the graveyard, not the memory)
    const freeDeeds=TUNING.points.free; TUNING.points.free=['mend','vigil'];       // (the graveyard's deeds alone: tools/tune.js weighs them against the rest)
    const free=c=>{ c.state='wandering'; c.path=[]; c.fightTarget=null; c.graveTile=null; };
    const stand=(c,t)=>{ c.x=t.x; c.y=t.y; free(c); };
    const quiet=c=>{ state.creatures.filter(o=>o!==c && o.category==='undead').forEach(o=>{ o.x=at.x; o.y=at.y; free(o); }); };       // (the others away from the yard)
    const firstLiked=c=>LEISURE_ACTIVITIES.map(a=>[a.id,leisureAppeal(c,a.id)]).sort((a,b)=>b[1]-a[1])[0][0];       // (findLeisure takes it unless it walks past it, overlooks)
    const tile=yard.tiles.find(t=>isWalkable(t.x,t.y) && !graveSpots().some(s=>s.x===t.x&&s.y===t.y));
    // a hurt undead mends: the deed 'mend', its wounds close on the graveyard's ground, it leaves when whole
    const sk=state.creatures.find(c=>c.kind==='skeleton'||c.kind==='zombie'); quiet(sk); stand(sk,tile);
    sk.hp=Math.round(sk.maxHp*0.3); const d=decide(sk,'free');
    if(d!=='mend' || sk.state!=='mending') bad.push('a hurt undead on a graveyard: '+d+', '+sk.state+' ('+whyLine(sk)+')');
    const hp0=sk.hp; for(let i=0;i<MEND_EVERY*6;i++){ state.tickCount++; tickGraveyardGround(); tickGraveyard(sk); }
    if(sk.hp!==hp0+6) bad.push('mending: '+hp0+' -> '+sk.hp+' in '+(MEND_EVERY*6)+' ticks (one every '+MEND_EVERY+')');
    sk.hp=sk.maxHp; tickGraveyard(sk); if(sk.state!=='wandering') bad.push('whole, it still mends ('+sk.state+')');
    // ... and nowhere else: off the graveyard no wound closes
    stand(sk,{ x:at.x, y:at.y }); sk.hp=Math.round(sk.maxHp*0.5); { const h=sk.hp; for(let i=0;i<MEND_EVERY*4;i++){ state.tickCount++; tickGraveyardGround(); } if(sk.hp!==h) bad.push('an undead off the graveyard mended'); }
    // a free undead keeps vigil beside a grave, one with a dead in it first; the watched grave ages faster than one nobody watches
    const spots=graveSpots(); state.graves={}; const full=spots[spots.length-1], lone=spots[0];
    state.graves[full.x+','+full.y]={ age:0 }; state.graves[lone.x+','+lone.y]={ age:0 };
    stand(sk,tile); sk.hp=sk.maxHp; const v=decide(sk,'free');
    if(v!=='vigil') bad.push('a free undead at the graveyard: '+v+' ('+whyLine(sk)+')');
    else { state.graves={}; state.graves[full.x+','+full.y]={ age:0 };
      free(sk); decide(sk,'free');
      if(!sk.graveTile || sk.graveTile.x!==full.x || sk.graveTile.y!==full.y) bad.push('the vigil is not kept at the grave with a dead in it: '+JSON.stringify(sk.graveTile)+' (it is at '+full.x+','+full.y+')');
      for(let i=0;i<400 && sk.state==='goingToGrave';i++){ stepAlong(sk); if(!sk.path.length) tickGraveyard(sk); }
      if(sk.state!=='vigil') bad.push('it did not get to the grave ('+sk.state+')');
      state.graves[lone.x+','+lone.y]={ age:0 };
      if(!graveWatched(full.x+','+full.y)) bad.push('the grave it keeps vigil at is not watched');
      if(graveWatched(lone.x+','+lone.y) && Math.abs(lone.x-full.x)+Math.abs(lone.y-full.y)>3) bad.push('a grave nobody stands beside counts as watched');
      const watchedOnly=!graveWatched(lone.x+','+lone.y);
      state.tickCount=Math.ceil((state.tickCount+1)/5)*5; tickLures();       // (the graves age on every fifth tick)
      const a=state.graves[full.x+','+full.y], b=state.graves[lone.x+','+lone.y];
      if(!a || a.age!==1+VIGIL_STIR) bad.push('the watched grave aged by '+(a&&a.age)+', not '+(1+VIGIL_STIR));
      if(watchedOnly && (!b || b.age!==1)) bad.push('the grave nobody watches aged by '+(b&&b.age)+', not 1');
      for(let i=0;i<VIGIL_TICKS_MAX+1 && sk.state==='vigil';i++) tickGraveyard(sk);
      if(sk.state!=='wandering') bad.push('the vigil does not end ('+sk.state+')'); }
    // the living take neither, hurt or not
    const ork=state.creatures.find(c=>c.kind==='ork'); stand(ork,tile); ork.hp=Math.round(ork.maxHp*0.3);
    if(findMend(ork) || findVigil(ork)) bad.push('a living ork was offered the graveyard\'s deeds');
    ork.hp=ork.maxHp;
    // the demon warms itself at the dungeon's lava; the dragon rests on the hoard
    const g=state.grid, lava=(()=>{ for(let x=at.x-8;x<=at.x+8;x++) for(const y of [at.y-1,at.y+1]){ const t=g[y]&&g[y][x], o=g[y+(y<at.y?-1:1)]&&g[y+(y<at.y?-1:1)][x];
        if(t && t.type==='floor' && !t.room && o && o.type==='rock' && !o.room) return { x, y:y+(y<at.y?-1:1) }; } return null; })();
    if(!lava) bad.push('no rock beside the corridor to make lava of');
    else { const t=g[lava.y][lava.x]; t.type='water'; t.lava=true;
      const dm=createHorde('demon',at.x,at.y); state.creatures.push(dm);
      if(firstLiked(dm)!=='baskLava') bad.push('the demon likes '+firstLiked(dm)+' best, not the lava');
      const f=leisureById('baskLava').locate(dm); if(!f) bad.push('the demon finds no lava to warm itself at');
      else if(!neighbors(f.target.x,f.target.y).some(([x,y])=>g[y][x].lava)) bad.push('the demon warms itself away from the lava'); }
    state.gold=2000; const dr=createHorde('dragon',at.x,at.y); state.creatures.push(dr);
    if(firstLiked(dr)!=='hoard') bad.push('the dragon likes '+firstLiked(dr)+' best, not the hoard');
    { const f=leisureById('hoard').locate(dr); if(!f) bad.push('the dragon finds no hoard'); else if(g[f.target.y][f.target.x].room!=='throne') bad.push('the dragon rests off the hoard'); }
    state.gold=0; if(leisureById('hoard').locate(dr)) bad.push('the dragon rests on an empty hoard');
    TUNING.memory.on=true; TUNING.points.free=freeDeeds;
    return { bad };
  }, at);
  finish('pastimes: the undead at the graveyard, the demon, the dragon', errs, r.bad.join('; '));
  await browser.close();
})();
