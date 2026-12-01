// The prison (user, December 2026): prisoners are awake with hunger and a mood. Without food a prisoner starves and is a corpse; with the imps throwing
// in a chicken now and then (too few on purpose) he stays alive and hungry until his mood breaks and he comes over; two hungry prisoners fight over
// one chicken.
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open(); let fail='';
  await p.click('#menuNew'); await p.waitForTimeout(800);
  await p.addScriptTag({ content:'window.buildScene='+buildScene.toString() });
  // a scene with the storeroom turned into a prison, a prisoner put in the way an imp drops one; feed: adult chickens in the hatchery
  const setup=(feed,n)=>p.evaluate(({feed,n})=>{ for(let tries=0;tries<6;tries++){ buildScene(); const i=state.imps[0];       // (a scene whose hatchery the imps cannot reach is built again)
      if(bfsFind(i.x,i.y,(x,y)=>state.grid[y][x].room==='hatchery') && bfsFind(i.x,i.y,(x,y)=>state.grid[y][x].room==='storage')) break; }
    setSpeed(0);
    state.creatures=state.creatures.filter(c=>c.kind==='dungeonlord'); while(state.imps.length<3) state.imps.push(createImp(state.imps[0].x,state.imps[0].y));       // nobody else, no recruits: the scene is about the prison
    const cells=state.grid.flatMap((row,y)=>row.map((t,x)=>({ t, x, y }))).filter(o=>o.t.room==='storage'); cells.forEach(o=>{ o.t.room='prison'; });
    const hk=Object.keys(state.hatcheries); state.hatcheries={}; for(let i=0;i<3;i++) gameTick();
    Object.values(state.hatcheries).forEach(h=>{ h.chickens=[]; if(feed) for(let i=0;i<20;i++) h.chickens.push({ id:500+i, stage:'adult', meals:9, mealCooldown:0 }); h.feedTimer=1e9; });
    const ps=[]; for(let i=0;i<n;i++){ const h=createHero('barbarian',cells[0].x,cells[0].y); h.hp=0; h.unconscious=true; const imp=state.imps[0]; imp.carryingPrisoner=h;
      const spot=[...freePrisonSpots()][0].split(',').map(Number); CARGO.prisoner.drop(imp,spot[0],spot[1]); ps.push(h.id); }
    window.__ps=ps; return { cells:cells.length, prisoners:ps.length, hatcheries:Object.keys(state.hatcheries).length }; },{feed,n});
  const run=(ticks)=>p.evaluate(t=>{ state.eventLog=[]; let brawl=0, fed=0; const ids=window.__ps;
    const last={}; let starved=false;
    for(let i=0;i<t;i++){ gameTick(); state.war.over=null;       // (the scene's level may end on its own: the prison is what counts here)
      state.creatures.forEach(c=>{ if(c.state==='brawling') brawl++; }); if(state.looseItems.some(it=>it.kind==='chicken')) fed++;
      ids.forEach(id=>{ const c=state.creatures.find(c=>c.id===id); if(c) last[id]={ hp:Math.round(c.hp), hunger:Math.round(c.hunger), mood:c.imprisoned&&Math.round(c.imprisoned.mood), f:factionOf(c), imp:!!c.imprisoned };
        else if(last[id]&&!last[id].gone){ last[id].gone=state.tickCount; if(last[id].imp&&last[id].hunger===0) starved=true; } });
 }
    const ps=ids.map(id=>state.creatures.find(c=>c.id===id));
    return { alive:ps.filter(Boolean).length, converted:ps.filter(c=>c&&factionOf(c)==='evil').length, still:ps.filter(c=>c&&c.imprisoned).length,
      starved, last, errs:Object.keys(errorCounts).slice(0,3), brawl, fed, mood:ps.filter(c=>c&&c.imprisoned).map(c=>Math.round(c.imprisoned.mood)), hunger:ps.filter(c=>c&&c.imprisoned).map(c=>Math.round(c.hunger)), t:state.tickCount }; },ticks);
  // no food: dies before his mood breaks
  const a0=await setup(false,1); const a=await run(700);
  if(a.alive||!a.starved) fail+='a prisoner without food did not starve '+JSON.stringify(a)+'; ';
  // fed by the imps: lives and comes over
  await setup(true,1); let b=await run(1400);
  if(!b.converted){ await setup(true,1); b=await run(1400); }       // (a random scene can hide the hatchery from the imps: one more scene)
  if(!b.fed) fail+='the imps threw no chicken in; ';
  if(!b.converted) fail+='a fed prisoner did not come over '+JSON.stringify(b)+'; ';
  // two prisoners, too few chickens: they fight
  await setup(true,2); const c=await run(500);
  if(!c.brawl) fail+='two hungry prisoners did not fight over a chicken '+JSON.stringify(c)+'; ';
  console.log('  setup '+JSON.stringify(a0)+'\n  starve '+JSON.stringify(a)+'\n  fed '+JSON.stringify(b)+'\n  two '+JSON.stringify(c));
  await browser.close(); finish('prison: hunger, mood, chickens',errs,fail);
})();
