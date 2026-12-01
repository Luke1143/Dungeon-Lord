// Determinism (code review, December 2026): the simulation draws from its own stream (rand(), state.rng), a level is made from its place's seed.
// - the same place, started twice, comes out the same (map, creatures, the simulation's stream);
// - a saved level played on twice from the same save ends in the same state (nothing the simulation does may depend on Math.random, the clock
//   or the drawing).
// Usage: NODE_PATH=$(npm root -g) node tests/determinism.js
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{
    const out=[];
    const diff=(a,b,path)=>{
      if(a===b) return null;
      if(!a||!b||typeof a!=='object'||typeof b!=='object') return path+': '+JSON.stringify(a)+' / '+JSON.stringify(b);
      for(const k of new Set(Object.keys(a).concat(Object.keys(b)))){ const d=diff(a[k],b[k],path+'.'+k); if(d) return d; }
      return null;
    };
    setSpeed(0);
    const node=world.nodes.find(n=>n.col===0)||world.nodes[0];
    startLevel(node.id); const first=JSON.parse(saveSnapshot());
    for(let i=0;i<30;i++) gameTick();       // (some play between, so the second start does not simply find the first one's state)
    startLevel(node.id); const second=JSON.parse(saveSnapshot());
    const d1=diff(first.state,second.state,'place'); if(d1) out.push('the same place came out differently: '+d1);
    return { out };
  });
  const at=await p.evaluate(buildScene);
  const r2=await p.evaluate(async(at)=>{
    const out=[];
    const diff=(a,b,path)=>{
      if(a===b) return null;
      if(!a||!b||typeof a!=='object'||typeof b!=='object') return path+': '+JSON.stringify(a)+' / '+JSON.stringify(b);
      for(const k of new Set(Object.keys(a).concat(Object.keys(b)))){ const d=diff(a[k],b[k],path+'.'+k); if(d) return d; }
      return null;
    };
    setSpeed(0);
    state.creatures.push(createHero('knight', at.x+6, at.y), createHero('archer', at.x+7, at.y));       // in the scene's corridor
    for(let i=0;i<20;i++) gameTick();
    await save();
    const play=async()=>{ if(!await load()) return null; for(let i=0;i<300;i++){ gameTick(); if(i%50===0) draw(); } return JSON.parse(saveSnapshot()); };       // (drawing between ticks must change nothing)
    const a=await play(), b=await play();
    if(!a||!b) out.push('loading failed');
    else { const d=diff(a.state,b.state,'played'); if(d) out.push('two runs from the same save differ: '+d); }
    return { out, ticks:a&&a.state.tickCount };
  }, at);
  console.log('  '+JSON.stringify({ ticks:r2.ticks }));
  finish('determinism: a place from its seed, a run from a save', errs, r.out.concat(r2.out).join('; '));
  await browser.close();
})();
