// The tuning bench for the desires (game/13b-desires.js, TUNING): plays fixed scenes once with the defaults and once with your changes, and
// shows side by side how the horde spends its time (eating, sleeping, working, ...) and how often each deed was chosen.
//   node tools/tune.js                                   the defaults only
//   node tools/tune.js deed.arena=85 ork.arena=1.5       a deed's weight; a kind's factor on a deed
//   node tools/tune.js need.hunger=0:1,0.6:1,0.9:0,1:0   a need's curve (value:urgency points)
//   node tools/tune.js ork.need.hunger=0:1,0.8:0,1:0     a kind's own curve for a need
//   node tools/tune.js memory.on=false memory.radius=6   perception and memory (TUNING.memory)
//   node tools/tune.js measure.free.dist=2 measure.free.mode=first measure.antics.boost.factor=0   how a point weighs (TUNING.measures)
// Options: TICKS=3000 (per scene), SCENES=scene,col0,col1 (the test dungeon of tests/lib.js, places of the first columns), WORLD=Testwelt.
const { open, buildScene }=require('../tests/lib');
const changes=process.argv.slice(2), TICKS=+(process.env.TICKS||3000), SCENES=(process.env.SCENES||'scene,col0,col1').split(','), WORLD=process.env.WORLD||'Testwelt';
// what a creature's state counts as
const ACTIVITY={ eating:'eat', seekingFood:'eat', sleeping:'sleep', flyingHome:'sleep', seekingLair:'bed', claimingLair:'bed',
  goingToForge:'work', forgeWork:'work', goingToSmelter:'work', smelterWork:'work', drilling:'drill', training:'drill', guarding:'drill', goingToDrill:'drill',
  goingToArena:'arena', inArena:'arena', arenaFight:'arena', fighting:'fight', engaging:'fight', fleeing:'fight', brawling:'fight',
  headingToLibrary:'research', atLibrary:'research', seekingInspiration:'research', examining:'research', writing:'research',
  goingToLeisure:'leisure', enjoying:'leisure', collectingWage:'wage', wandering:'idle', fetchingGear:'gear', exploring:'explore', strolling:'stroll', antic:'antic', goingToChat:'antic', following:'antic' };
async function play(sets){
  const { browser, page:p, errs }=await open();
  const time={}, deeds={}; let samples=0;
  for(const sc of SCENES){
    await p.evaluate(w=>{ newCampaign(w); setSpeed(0); }, WORLD);
    if(sc==='scene') await p.evaluate(buildScene);
    const r=await p.evaluate(({ sc, sets, TICKS, ACTIVITY })=>{
      if(sc!=='scene'){ const n=world.nodes.find(n=>n.col===+sc.slice(3))||world.nodes[0]; startLevel(n.id); }
      setSpeed(0);
      // the changes (TUNING is global; a fresh page each run, so nothing stays)
      for(const s of sets){ const [key,val]=s.split('='), parts=key.split('.');
        const curve=v=>v.split(',').map(p=>p.split(':').map(Number));
        const v=val==='true'?true:val==='false'?false:isNaN(+val)?val:+val;
        if(parts[0]==='memory') TUNING.memory[parts[1]]=v;
        else if(parts[0]==='measure'){ let o=TUNING.measures; for(const q of parts.slice(1,-1)) o=o[q]; o[parts[parts.length-1]]=v; }
        else if(parts[0]==='deed') TUNING.deeds[parts[1]].weight=+val;
        else if(parts[0]==='need') TUNING.needs[parts[1]].curve=curve(val);
        else if(parts[1]==='need'){ const k=TUNING.kinds[parts[0]]||(TUNING.kinds[parts[0]]={}); (k.needs||(k.needs={}))[parts[2]]={ curve:curve(val) }; }
        else { const k=TUNING.kinds[parts[0]]||(TUNING.kinds[parts[0]]={}); (k.deeds||(k.deeds={}))[parts[1]]=+val; } }
      const time={}, deeds={}; let samples=0; const last=new Map();
      for(let i=0;i<TICKS;i++){ gameTick(); if(state.war&&state.war.over) state.war.over=null;
        for(const c of state.creatures){ if(c.faction!=='evil'||c.kind==='dungeonlord'||c.unconscious) continue;
          const a=c.state==='wandering'&&c.path&&c.path.length ? 'roam' : ACTIVITY[c.state]||c.state; time[a]=(time[a]||0)+1; samples++;       // (wandering on a path: roaming, as beasts do)
          const w=c._why; if(w&&w.deed&&w.tick===state.tickCount&&last.get(c.id)!==w.tick){ last.set(c.id,w.tick); deeds[w.deed]=(deeds[w.deed]||0)+1; } } }
      return { time, deeds, samples };
    }, { sc, sets, TICKS, ACTIVITY });
    for(const k in r.time) time[k]=(time[k]||0)+r.time[k]; for(const k in r.deeds) deeds[k]=(deeds[k]||0)+r.deeds[k]; samples+=r.samples;
  }
  await browser.close();
  if(errs.length) console.log('page errors:\n  '+errs.slice(0,4).join('\n  '));
  return { time, deeds, samples };
}
(async()=>{
  const base=await play([]), mine=changes.length?await play(changes):null;
  const pct=(r,k)=>r.samples?(100*(r.time[k]||0)/r.samples).toFixed(1)+' %':'-';
  const keys=[...new Set(Object.keys(base.time).concat(mine?Object.keys(mine.time):[]))].sort((a,b)=>(base.time[b]||0)-(base.time[a]||0));
  console.log(`time of the horde (${SCENES.join(', ')}; ${TICKS} ticks each; world ${WORLD})`+(mine?'   defaults -> '+changes.join(' '):''));
  for(const k of keys) console.log('  '+k.padEnd(12)+pct(base,k).padStart(8)+(mine?'  ->'+pct(mine,k).padStart(8):''));
  const dk=[...new Set(Object.keys(base.deeds).concat(mine?Object.keys(mine.deeds):[]))].sort();
  console.log('deeds chosen');
  for(const k of dk) console.log('  '+k.padEnd(12)+String(base.deeds[k]||0).padStart(8)+(mine?'  ->'+String(mine.deeds[k]||0).padStart(8):''));
})();
