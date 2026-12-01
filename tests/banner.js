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
    // where the hand and spells work: on the enemy's ground the hand takes no gold and puts nothing down, but it does pick up one's own creatures,
    // and retreat (it acts only on one's own creatures) works there too
    const home=await p.evaluate(({x,y})=>{ const g=state.grid; let e=null; const busy=(xx,yy)=>state.creatures.concat(state.imps).some(c=>c.x===xx&&c.y===yy);
      for(let yy=1;yy<WORLD_ROWS-1&&!e;yy++) for(let xx=1;xx<WORLD_COLS-1&&!e;xx++){ const t=g[yy][xx]; if(t.type==='floor'&&!t.owned&&!busy(xx,yy)) e={x:xx,y:yy}; }
      Object.assign(g[e.y][e.x],{ enemy:true, goodRoom:'storage', goldPile:3, seen:true }); const gold0=state.gold;
      pickMode=true; heldEntity=null; handlePickClick(e.x,e.y); const took=!!heldEntity||g[e.y][e.x].goldPile<3;
      const imp=state.imps[0]; imp.x=e.x; imp.y=e.y; imp.renderX=e.x; imp.renderY=e.y; heldEntity=null;
      handlePickClick(e.x,e.y); const own=!!heldEntity&&heldEntity.obj===imp;
      handlePickClick(e.x,e.y); const dropped=!heldEntity;
      if(heldEntity){ heldEntity.obj.held=false; heldEntity=null; } pickMode=false;
      state.godCool={}; godSpell='retreat'; godCast(e.x,e.y); const cast=(state.godCool.retreat||0)>state.tickCount; godSpell=null;
      // on own ground the hand takes no foreign creature on its feet, but an unconscious one
      let o=null; for(let yy=1;yy<WORLD_ROWS-1&&!o;yy++) for(let xx=1;xx<WORLD_COLS-1&&!o;xx++){ const t=g[yy][xx]; if(t.type==='floor'&&t.owned&&!busy(xx,yy)&&!t.goldPile&&!state.corpses.some(c=>c.x===xx&&c.y===yy)) o={ x:xx, y:yy }; }
      const foe=createHero('knight',o.x,o.y); state.creatures.push(foe);
      pickMode=true; heldEntity=null; handlePickClick(o.x,o.y); const foeTaken=!!heldEntity; if(heldEntity){ if(heldEntity.obj) heldEntity.obj.held=false; heldEntity=null; }
      foe.unconscious=true; handlePickClick(o.x,o.y); const downTaken=!!heldEntity&&heldEntity.obj===foe; if(heldEntity){ heldEntity.obj.held=false; heldEntity=null; } pickMode=false;
      state.creatures=state.creatures.filter(c=>c!==foe);
      return { took, own, dropped, cast, foeTaken, downTaken, gold:state.gold-gold0 }; },r);
    if(home.foeTaken) fail+='the hand took a foreign creature on its feet; ';
    if(!home.downTaken) fail+='the hand did not take an unconscious foe; ';
    if(home.took) fail+='the hand took gold from the enemy\'s ground; ';
    if(!home.own) fail+='the hand did not pick up an own imp on the enemy\'s ground; ';
    if(home.dropped) fail+='the hand put something down on the enemy\'s ground; ';
    if(!home.cast) fail+='retreat was refused on the enemy\'s ground although an own imp stood there; ';
    console.log('  home advantage: '+JSON.stringify(home));
    await browser.close(); errs.forEach(e=>fail+=e+'; ');
  }
  { const browser=await chromium.launch(), p=await browser.newPage({ viewport:{ width:1440, height:900 } }), errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+GAME+'/index.html?agent&dev'); await p.waitForTimeout(600);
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
