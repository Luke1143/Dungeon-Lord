// Determinism (code review, December 2026): the simulation draws from its own stream (rand(), state.rng), a level is made from its place's seed.
// - the same place, started twice, comes out the same (map, creatures, the simulation's stream);
// - a saved level played on twice from the same save ends in the same state (nothing the simulation does may depend on Math.random, the clock
//   or the drawing);
// - a tick touches no page (the panels follow the simulation once per picture, flushUI);
// - a place started after other levels were played in the same page comes out as in a fresh page.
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
    else { const d=diff(a.state,b.state,'played'); if(d) out.push('two runs from the same save differ: '+Object.keys(a.state).map(k=>diff(a.state[k],b.state[k],k)).filter(Boolean).map(x=>x.slice(0,200)).join(' | ')); }
    return { out, ticks:a&&a.state.tickCount };
  }, at);
  // a tick touches no page (the page follows the simulation, flushUI): every way into the page is watched while ticks run, with a fight going on
  const r3=await p.evaluate(async(at)=>{
    const hits=new Map(); let inTick=false;
    const note=what=>{ if(!inTick) return; const f=(new Error().stack.split('\n')[3]||'').trim(); hits.set(what+' '+f,(hits.get(what+' '+f)||0)+1); };
    const wrapM=(obj,name)=>{ const o=obj[name]; obj[name]=function(...a){ note(name); return o.apply(this,a); }; return ()=>{ obj[name]=o; }; };
    const wrapS=(proto,prop)=>{ const d=Object.getOwnPropertyDescriptor(proto,prop); Object.defineProperty(proto,prop,{ configurable:true, get:d.get, set(v){ note('set '+prop); d.set.call(this,v); } }); return ()=>Object.defineProperty(proto,prop,d); };
    const undo=[wrapM(Document.prototype,'getElementById'),wrapM(Document.prototype,'querySelector'),wrapM(Document.prototype,'querySelectorAll'),wrapM(Document.prototype,'createElement'),
      wrapM(Element.prototype,'querySelector'),wrapM(Element.prototype,'querySelectorAll'),wrapM(Node.prototype,'appendChild'),wrapS(Node.prototype,'textContent'),wrapS(Element.prototype,'innerHTML')];
    state.creatures.push(createHero('knight', at.x+6, at.y), createHero('wizard', at.x+7, at.y));
    try{ for(let i=0;i<300;i++){ inTick=true; try{ gameTick(); } finally{ inTick=false; } } } finally{ undo.forEach(u=>u()); }
    return [...hits.entries()].map(([k,v])=>v+'x '+k);
  }, at);
  if(r3.length) r2.out.push('a tick touched the page: '+r3.slice(0,4).join(' | '));
  // the same place after other levels in the same page comes out as in a fresh page: what ran before may not change a level. (Shuffling by
  // sort(()=>rand()-0.5) once broke this: after the scenes of T0, T1 and T2, Chrome's optimising compiler let that sort compare a different number
  // of times, and the place of T11 came out mirrored; shuffle() now.)
  const placeOf=pg=>pg.evaluate(()=>{ newCampaign('T11'); setSpeed(0); startLevel(0); return saveSnapshot(); });
  for(const s of [0,1,2]){
    await p.evaluate(s=>{ newCampaign('T'+s); setSpeed(0); }, s);
    await p.evaluate(buildScene);
    await p.evaluate(()=>{ for(let i=0;i<800;i++){ gameTick(); if(state.war&&state.war.over) break; } });
  }
  const after=JSON.parse(await placeOf(p));
  const fresh=await open(), freshPlace=JSON.parse(await placeOf(fresh.page)); await fresh.browser.close();
  errs.push(...fresh.errs);
  { const diff=(a,b,path)=>{ if(a===b) return null; if(!a||!b||typeof a!=='object'||typeof b!=='object') return path+': '+String(JSON.stringify(a)).slice(0,80)+' / '+String(JSON.stringify(b)).slice(0,80);
      for(const k of new Set(Object.keys(a).concat(Object.keys(b)))){ const d=diff(a[k],b[k],path+'.'+k); if(d) return d; } return null; };
    const d=diff(after.state,freshPlace.state,'place'); if(d) r2.out.push('a place after other levels differs from the same place in a fresh page: '+d); }
  console.log('  '+JSON.stringify({ ticks:r2.ticks }));
  finish('determinism: a place from its seed, a run from a save', errs, r.out.concat(r2.out).join('; '));
  await browser.close();
})();
