// The game without a browser (tools/headless.js, for the measuring tools) is the same game as in Chromium, bit for bit: the world maps of a few
// seeds, the numbers of DMath (dmath.js), and the saves after a fight in the test dungeon and after a place played alone; in the browser frames
// are drawn between the steps (a pause of the game's clock), here never. A difference names its first place. Where to look: Math.pow, cos and
// the like in the simulation (the engines differ in the last digit; ESLint keeps them out of the simulation's files: DMath), a sort with a random
// comparator (shuffle), the drawing writing the game's state (peekForge and the like), a field only for the look that is saved (SAVE_LOOK_FIELDS).
// Usage: NODE_PATH=$(npm root -g) node tests/headless.js
const lib=require('./lib'), headless=require('../tools/headless');
const { buildScene, finish }=lib;
async function play(open){
  const { browser, page:p, errs }=await open(), out={};
  out.worlds=await p.evaluate(()=>['Testwelt','Golden','Moorhafen','Nebelfurt'].map(s=>{ const w=buildWorld(s); return JSON.stringify({ terrain:w.terrain, nodes:w.nodes, edges:w.edges }); }));
  out.dmath=await p.evaluate(()=>{       // many values of each function, hashed bit for bit
    let a=7, h=0; const rnd=()=>{ a=(a*1103515245+12345)%2147483648; return a/2147483648; }, dv=new DataView(new ArrayBuffer(8));
    for(let i=0;i<5000;i++) for(const v of [DMath.exp((rnd()-0.5)*60), DMath.log(rnd()*1e4), DMath.pow(rnd()*8,(rnd()-0.3)*4), DMath.pow(rnd()*3,Math.floor(rnd()*12)), DMath.hypot(rnd()*50,rnd()*50)]){
      dv.setFloat64(0,v); h=(Math.imul(h,31)+dv.getUint32(0))|0; h=(Math.imul(h,31)+dv.getUint32(4))|0; }
    return h; });
  // a fight: the test dungeon, a hero party walking in
  await p.evaluate(()=>{ newCampaign('Golden'); setSpeed(0); });
  const at=await p.evaluate(buildScene);
  await p.evaluate(at=>{ setSpeed(0); state.creatures.push(createHero('knight',at.x+6,at.y), createHero('archer',at.x+7,at.y), createHero('wizard',at.x+8,at.y), createHero('barbarian',at.x+9,at.y));
    for(let i=0;i<250;i++){ gameTick(); if(state.war&&state.war.over) break; } }, at);
  await p.waitForTimeout(300);       // (frames drawn in the browser: the picture must not touch the game)
  out.fight=await p.evaluate(()=>{ for(let i=0;i<250;i++){ gameTick(); if(state.war&&state.war.over) break; } return saveSnapshot(); });
  // a place of the third column, played alone
  await p.evaluate(()=>{ const n=world.nodes.find(n=>n.col===2)||world.nodes[0]; startLevel(n.id); setSpeed(0); for(let i=0;i<300;i++) gameTick(); });
  await p.waitForTimeout(300);
  out.place=await p.evaluate(()=>{ for(let i=0;i<300;i++){ gameTick(); if(state.war&&state.war.over) break; } return saveSnapshot(); });
  await browser.close();
  return { out, errs };
}
// the first place where two values differ
const diff=(a,b,at)=>{ if(a===b) return null; if(!a||!b||typeof a!=='object'||typeof b!=='object') return at+': '+JSON.stringify(a)+' / '+JSON.stringify(b);
  for(const k of new Set(Object.keys(a).concat(Object.keys(b)))){ const d=diff(a[k],b[k],at+'.'+k); if(d) return d; } return null; };
(async()=>{
  const t0=Date.now(), C=await play(lib.open), t1=Date.now(), N=await play(headless.open), t2=Date.now(), bad=[];
  N.out.worlds.forEach((w,i)=>{ if(w!==C.out.worlds[i]){ const d=diff(JSON.parse(C.out.worlds[i]),JSON.parse(w),'world'+i); bad.push('a seed\'s world map: '+(d||'').slice(0,160)); } });
  if(N.out.dmath!==C.out.dmath) bad.push('DMath gives other numbers in Node than in Chromium');
  for(const k of ['fight','place']) if(N.out[k]!==C.out[k]){ const d=diff(JSON.parse(C.out[k]),JSON.parse(N.out[k]),k); bad.push('the save after the '+k+' (Chromium / Node): '+(d||'').slice(0,200)); }
  console.log(`  Chromium ${((t1-t0)/1000).toFixed(1)} s, without a browser ${((t2-t1)/1000).toFixed(1)} s`);
  finish('headless: the game without a browser plays as in Chromium, bit for bit', C.errs.concat(N.errs), bad.join('; '));
})();
