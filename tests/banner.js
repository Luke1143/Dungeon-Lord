// The banner (spells.js): the player's creatures that want to fight gather at it; imps do not come. The good side sends no waves by default: its recruits
// wait at the portal until the keep plants its own banner in the player's throne room.
const { chromium }=require('playwright');
const { open, buildScene, GAME, finish }=require('./lib');
(async()=>{
  let fail='';
  { const { browser, page:p, errs }=await open();
    await p.click('#menuNew'); await p.waitForTimeout(800);
    const r=await p.evaluate(buildScene);
    const res=await p.evaluate(({x,y})=>{ setSpeed(0); state.gold=10;
      document.getElementById('bannerBtn').click(); godCast(x-9,y);
      const placed=!!(state.banners&&state.banners.evil), gold=state.gold;
      for(let i=0;i<150;i++) gameTick();
      const own=state.creatures.filter(c=>factionOf(c)==='evil'&&c.kind!=='dungeonlord'&&!c.unconscious);
      return { placed, gold, rallied:own.filter(c=>c.state==='rallied').length, n:own.length, impsThere:state.imps.filter(i=>Math.abs(i.x-x+9)+Math.abs(i.y-y)<=2).length }; },r);
    if(!res.placed) fail+='the banner was not placed; ';
    if(res.gold!==8) fail+='the banner did not cost 2 gold units; ';
    if(res.rallied<res.n*0.6) fail+=`only ${res.rallied}/${res.n} creatures gathered at the banner; `;
    console.log('  banner: '+JSON.stringify(res));
    await browser.close(); errs.forEach(e=>fail+=e+'; ');
  }
  { const browser=await chromium.launch(), p=await browser.newPage({ viewport:{ width:1440, height:900 } }), errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+GAME+'/index.html?agent'); await p.waitForTimeout(600);
    await p.evaluate('DLAgent.press("New World")'); await p.evaluate('DLAgent.place(0)'); await p.evaluate('DLAgent.press("Attack")');
    let early=null, banner=null;
    for(let i=0;i<25&&!banner;i++){ await p.evaluate('DLAgent.step(200)');
      const s=await p.evaluate(`({ t:state.tickCount, b:!!(state.banners&&state.banners.good), out:state.creatures.filter(c=>c.category==='hero'&&!c.post&&!c.unconscious&&!c.guardRoot&&Math.abs(c.x-heroSpawnTiles()[0].x)+Math.abs(c.y-heroSpawnTiles()[0].y)>8).length, over:state.war.over })`);
      if(s.b) banner=s.t; else if(s.out&&!early) early=s; if(s.over) break; }
    if(early) fail+='heroes marched before the keep planted its banner: '+JSON.stringify(early)+'; ';
    console.log('  keep banner at tick '+banner);
    await browser.close(); errs.forEach(e=>fail+=e+'; ');
  }
  finish('banner and the keep without waves',[],fail);
})();
