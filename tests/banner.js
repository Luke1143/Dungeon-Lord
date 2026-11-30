// The original's wall rule: a reinforced wall holds against the other side. The banner (spells.js): the player's creatures that want to fight gather at it; imps do not come. The good side sends no waves by default: its recruits
// wait at the portal; a scout finds the player, then the keep plants its own banner, only on ground it has seen.
const { chromium }=require('playwright');
const { open, buildScene, GAME, finish }=require('./lib');
(async()=>{
  let fail='';
  { const { browser, page:p, errs }=await open();
    await p.click('#menuNew'); await p.waitForTimeout(800);
    const r=await p.evaluate(buildScene);
    const res=await p.evaluate(({x,y})=>{ setSpeed(0); state.gold=10;
      let bx=x-9; while(!bannerTargetOk(bx,y)&&bx<x+9) bx++;       // the scene's corridor skips bedrock
      document.getElementById('bannerBtn').click(); godCast(bx,y);
      const placed=!!(state.banners&&state.banners.evil), gold=state.gold;
      for(let i=0;i<150;i++) gameTick();
      const own=state.creatures.filter(c=>factionOf(c)==='evil'&&c.kind!=='dungeonlord'&&!c.unconscious);
      return { placed, gold, rallied:own.filter(c=>c.state==='rallied').length, n:own.length, impsThere:state.imps.filter(i=>Math.abs(i.x-bx)+Math.abs(i.y-y)<=2).length }; },r);
    // the original's wall rule: a reinforced wall holds against heroes even with their ground all around it
    const wall=await p.evaluate(({x,y})=>{ const g=state.grid; let w=null;
      for(let yy=1;yy<WORLD_ROWS-1&&!w;yy++) for(let xx=1;xx<WORLD_COLS-1&&!w;xx++){ const t=g[yy][xx]; if(t.type==='rock'&&!t.gem&&!t.room) w={x:xx,y:yy}; }
      const t=g[w.y][w.x]; t.reinforced=true;
      neighbors(w.x,w.y).concat([[w.x+1,w.y+1],[w.x-1,w.y-1],[w.x+1,w.y-1],[w.x-1,w.y+1]]).forEach(([nx,ny])=>{ const q=g[ny][nx]; if(q.type==='rock'&&!q.reinforced){ q.type='floor'; q.enemy=true; q.owned=false; } });
      const h=createHero('barbarian',w.x+1,w.y); return { held:recipeFor(h,w.x,w.y)===null }; },r);
    if(!wall.held) fail+='a reinforced wall gave way to a hero; ';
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
    for(let i=0;i<55&&!banner;i++){ await p.evaluate('DLAgent.step(200)');
      const s=await p.evaluate(`({ t:state.tickCount, b:!!(state.banners&&state.banners.good), out:state.creatures.filter(c=>c.category==='hero'&&!c.post&&!c.scout&&!c.unconscious&&!c.guardRoot&&Math.abs(c.x-heroSpawnTiles()[0].x)+Math.abs(c.y-heroSpawnTiles()[0].y)>8).length, over:state.war.over })`);
      if(s.b) banner=s.t; else if(s.out&&!early) early=s; if(s.over) break; }
    if(early) fail+='heroes marched before the keep planted its banner: '+JSON.stringify(early)+'; ';
    if(!banner) fail+='the keep never planted its banner (no scout found the player?); ';
    else { const seen=await p.evaluate(()=>{ const b=state.banners.good; return !!state.grid[b.y][b.x].seenGood; }); if(!seen) fail+='the keep planted its banner on ground it has not seen; '; }
    console.log('  keep banner at tick '+banner);
    await browser.close(); errs.forEach(e=>fail+=e+'; ');
  }
  finish('banner and the keep without waves',[],fail);
})();
