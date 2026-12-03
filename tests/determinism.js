// Determinism (code review, December 2026): the simulation draws from its own stream (rand(), state.rng), a level is made from its place's seed.
// - the same place, started again and again in one page with play between, comes out the same (map, creatures, the simulation's stream);
// - a saved level played on twice from the same save ends in the same state (nothing the simulation does may depend on Math.random, the clock
//   or the drawing);
// - a tick touches no page (the panels follow the simulation once per picture, flushUI);
// - a campaign and a Ludus run keep the world maker they began with (WORLD_GEN: a world is made from its seed again at every load, and a save made
//   before December 2026 has its places by the numbers of the old maker's map).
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
    // started again and again in the same page, with some play between (it once came out differently after a few starts: a sort with a random
    // comparator is asked a number of times that hangs on the page's history; shuffle() now)
    for(let k=1;k<=8;k++){ for(let i=0;i<(k%3)*20;i++) gameTick();
      startLevel(node.id); const again=JSON.parse(saveSnapshot());
      const d1=diff(first.state,again.state,'place'); if(d1){ out.push('the same place came out differently at start '+(k+1)+': '+d1); break; } }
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
  // the world maker: a new campaign takes today's (WORLD_GEN); one saved without worldGen (begun before December 2026) is shown the map of the maker
  // it was made with (1), also after the page is loaded again; the same for a Ludus run
  const g1=await p.evaluate(()=>{ const out=[];
    if(campaign.worldGen!==WORLD_GEN) out.push('a new campaign has the world maker '+campaign.worldGen+', not '+WORLD_GEN);
    const old=OW.initCampaign({ seed:'Testwelt', pos:0, levelNode:null, inLevel:false, conquered:[0] });
    localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(old));
    ludusNewRun('ork','Probe');
    if(ludus.worldGen!==WORLD_GEN) out.push('a new Ludus run has the world maker '+ludus.worldGen);
    if(JSON.stringify(ludusMapWorld().nodes)!==JSON.stringify(buildWorld('lm'+ludus.seed).nodes)) out.push('a new Ludus run is not shown the map of today\'s maker');
    delete ludus.worldGen;       // a run begun before
    if(JSON.stringify(ludusMapWorld().nodes)!==JSON.stringify(buildWorld('lm'+ludus.seed,1).nodes)) out.push('an old Ludus run is not shown the map of its maker');
    return out; });
  await p.reload(); await p.waitForTimeout(800);
  const g2=await p.evaluate(()=>{ const m=w=>JSON.stringify({ t:w.terrain, n:w.nodes, e:w.edges }), out=[];
    if(!campaign||campaign.worldGen!==undefined) out.push('the old campaign was not loaded as it was saved');
    else if(m(world)!==m(buildWorld('Testwelt',1))) out.push('an old campaign is not shown the map of its maker');
    return { out, differ:m(buildWorld('Testwelt',1))!==m(buildWorld('Testwelt')) }; });
  await p.click('#menuContinue'); await p.waitForTimeout(300);
  const g3=await p.evaluate(()=>screen==='overworld' ? [] : ['the old campaign does not open its world map']);
  console.log('  '+JSON.stringify({ ticks:r2.ticks, oldMapDiffers:g2.differ }));       // (in Chromium the two makers' maps of Testwelt differ: 18 places and 22)
  finish('determinism: a place from its seed, a run from a save, a campaign keeps its world', errs, r.out.concat(r2.out,g1,g2.out,g3).join('; '));
  await browser.close();
})();
