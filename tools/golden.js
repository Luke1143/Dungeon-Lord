// Golden runs (code review, December 2026): the safety net for changes that must not change what happens. Fixed scenarios are played with
// fixed seeds (the simulation is deterministic: rand(), state.rng) and their end state is kept; after a change the same scenarios must end in the
// very same state. For refactoring (the same rules in a new shape); a change of the rules changes the end state on purpose.
//   node tools/golden.js record [dir]    plays the scenarios and writes their end states to dir (default tests/out/golden)
//   node tools/golden.js compare [dir]   plays them again and names the first difference of each
// (A scenario once ended differently about one run in four with no change at all: sorts with a random comparator, see shuffle in game/01-core.js;
// fixed in December 2026. A difference now is the change's.)
// The scenarios play without a browser (tools/headless.js: the same game bit for bit, in seconds); BROWSER=1 plays them in Chromium.
const { buildScene }=require('../tests/lib'); const fs=require('fs'), path=require('path');
const { open }=process.env.BROWSER ? require('../tests/lib') : require('./headless');
const { runJobs }=require('./headless');
const mode=process.argv[2]||'compare', dir=process.argv[3]||path.join(__dirname,'..','tests','out','golden');
// in the page: a scenario played to its end, its state as plain data (the save, what a creature only has for the look left out)
const SCENARIOS=[
  { name:'scene-fight', setup:'scene', ticks:900 },       // the test dungeon of tests/lib.js with a hero party walking in
  ...['col0','col1','col2','col3','col4'].map((c,i)=>({ name:'place-'+c, setup:'place', col:i, ticks:1500 })),       // a place of each of the first columns, played alone
];
// one scenario in a fresh page: its end state (the save)
async function job(sc){
  const { browser, page:p, errs }=await open();
  await p.evaluate(()=>{ newCampaign('Golden'); setSpeed(0); });
  let at=null;
  if(sc.setup==='scene') at=await p.evaluate(buildScene);
  const snap=await p.evaluate(({ sc, at })=>{
    setSpeed(0);
    if(sc.setup==='place'){ const n=world.nodes.find(n=>n.col===sc.col)||world.nodes[0]; startLevel(n.id); }
    else { state.creatures.push(createHero('knight', at.x+6, at.y), createHero('archer', at.x+7, at.y), createHero('wizard', at.x+8, at.y), createHero('barbarian', at.x+9, at.y)); }
    for(let i=0;i<sc.ticks;i++){ gameTick(); if(state.war&&state.war.over) break; }
    return saveSnapshot();
  }, { sc, at });
  await browser.close();
  return { snap, errs };
}
module.exports={ job };
if(require.main===module) (async()=>{
  const res=await runJobs(__filename,'job',SCENARIOS), out={}, errs=[];       // (all at once, each in a page of its own: nothing of one can reach the next)
  SCENARIOS.forEach((sc,i)=>{ out[sc.name]=res[i].snap; errs.push(...res[i].errs); });
  if(errs.length){ console.log('FAIL page errors:\n  '+errs.slice(0,5).join('\n  ')); process.exitCode=1; return; }
  if(mode==='record'){
    fs.mkdirSync(dir,{ recursive:true });
    for(const [k,v] of Object.entries(out)) fs.writeFileSync(path.join(dir,k+'.json'),v);
    console.log('recorded '+Object.keys(out).length+' scenarios to '+dir); return;
  }
  const diff=(a,b,at)=>{ if(a===b) return null; if(!a||!b||typeof a!=='object'||typeof b!=='object') return at+': '+JSON.stringify(a)+' / '+JSON.stringify(b);
    for(const k of new Set(Object.keys(a).concat(Object.keys(b)))){ const d=diff(a[k],b[k],at+'.'+k); if(d) return d; } return null; };
  let bad=0;
  for(const [k,v] of Object.entries(out)){
    const f=path.join(dir,k+'.json'); if(!fs.existsSync(f)){ console.log('missing '+k+' (record first)'); bad++; continue; }
    const A=JSON.parse(fs.readFileSync(f,'utf8')), B=JSON.parse(v), d=diff(A,B,k);
    console.log((d?'DIFF ':'same ')+k); if(d) bad++;
    if(d) for(const part of new Set(Object.keys(A.state).concat(Object.keys(B.state)))){ const e=diff(A.state[part],B.state[part],part); if(e) console.log('     '+e.slice(0,240)); }
  }
  process.exitCode=bad?1:0;
})();
