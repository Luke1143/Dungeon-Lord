// The original's wall rule: a reinforced wall holds against the other side. The banner (spells.js): the player's creatures that want to fight gather at it; imps do not come. The good side sends no waves by default: its recruits
// wait at the portal; a scout finds the player, then the keep plants its own banner, only on ground it has seen. A keep with waves goes once its next wave
// stands; a keep with forces starts with a guard at the portal; every region that recruits plans a hatchery.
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
  // the keep's numbers (stage 1.3, docs/design.md, "Ein Level"): a keep with waves goes once its next wave stands (as many as the pool counts for that wave),
  // not with each recruit; a keep with forces and no garrison of its own starts with a guard at the portal; every region that recruits plans a hatchery
  // (a hungry garrison marches at once)
  { const { browser, page:p, errs }=await open();
    await p.click('#menuNew'); await p.waitForTimeout(800);
    const r=await p.evaluate(()=>{
      const n=world.nodes.find(nd=>nd.place&&nd.place.civ==='village'&&LOCATION_TYPES[nd.type].playable&&!LOCATION_TYPES[nd.type].gate);
      startLevel(n.id); setSpeed(0);
      const k=state.keep, posted=()=>state.creatures.filter(c=>c.category==='hero'&&c.post&&!c.unconscious), guards=posted().length;
      state.war.mods=Object.assign({},waveMods(state.war),{ size:3 }); k.profile.waves=true; k.opt=Object.assign({},k.opt,{ defensive:false });
      tilesOfRoom('throne').forEach(t=>{ state.grid[t.y][t.x].seenGood=true; });       // the keep knows the player's throne room
      const need=Math.min(keepCap(keepRoomCounts(),k.profile),keepWaveSize(waveMods(state.war),1)), tiles=heroSpawnTiles();
      keepDirector(); const early=!!(state.banners&&state.banners.good);
      for(let i=posted().length;i<need;i++){ const h=spawnHero('barbarian',2,false,i,waveMods(state.war)); if(h) h.post={ x:tiles[0].x, y:tiles[0].y }; }
      keepDirector(); const went=!!(state.banners&&state.banners.good);
      const mods=[{ waves:3, size:1, levelBonus:0, gearTier:0, wizards:0 },{ waves:5, size:2, levelBonus:2, gearTier:2, wizards:1 }];
      const noHatchery=Object.keys(LOCATION_TYPES).filter(id=>{ const rt=LOCATION_TYPES[id]; return rt.playable&&!rt.gate&&rt.build&&rt.build.length&&mods.some(m=>!keepRoomPlan(rt,m).includes('hatchery')); });
      return { place:n.name, guards, need, early, went, marched:state.creatures.filter(c=>c.category==='hero'&&!c.post&&!c.scout).length, waves:k.wavesSent, next:keepWaveSize(waveMods(state.war),2), noHatchery };
    });
    if(r.guards!==1) fail+=`a village keep started with ${r.guards} heroes at the portal, not one guard; `;
    if(r.early) fail+='a keep with waves went before its wave stood; ';
    if(!r.went||r.marched<r.need||r.waves!==1) fail+=`a keep with waves did not go with its wave of ${r.need}; `;
    if(r.noHatchery.length) fail+='regions that plan no hatchery: '+r.noHatchery.join(', ')+'; ';
    console.log('  waves and the portal guard: '+JSON.stringify(r));
    await browser.close(); errs.forEach(e=>fail+=e+'; ');
  }
  finish('banner and the keep, with waves and without',[],fail);
})();
