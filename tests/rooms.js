// The rooms after the user's room list (December 2026): ideas that need several things studied (5 corpses for the graveyard, an unhappy creature and a
// chicken for the tavern, two warriors, a creature killed by its own side for the arena, an armed and armoured creature for the guard post), each
// object counted once; the costs per tile from the table, metal for the prison.
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open(); let fail='';
  await p.click('#menuNew'); await p.waitForTimeout(800);
  await p.addScriptTag({ content:'window.buildScene='+buildScene.toString() });
  await p.evaluate(buildScene);
  const r=await p.evaluate(()=>{ setSpeed(0); const w=state.creatures.find(c=>c.kind==='warlock'), out={};
    state.studies={}; w.pendingTopic=null;       // (a clean start: in the scene's first ticks the warlock may have studied things and have an idea of its own in hand)
    // a scholar studies what lies at (x,y) for the topic, the way tickWarlock finishes an examination
    const study=(id,x,y)=>{ const t=RESEARCH_TOPICS.find(t=>t.id===id), at=topicKeyAt(t,x,y); if(!at) return false;
      Object.assign(w,{ x, y, state:'examining', examineTopic:id, examinePart:at.part, examineKey:at.key, examineTimer:1, path:[], hunger:HUNGER_MAX, energy:ENERGY_MAX }); tickWarlock(w); return true; };
    const spot=state.grid.flatMap((row,y)=>row.map((t,x)=>({ t, x, y }))).filter(o=>o.t.type==='floor'&&o.t.owned&&!o.t.room).slice(0,8);
    // graveyard: one corpse twice is still one; five different ones give the idea
    spot.slice(0,5).forEach((s,i)=>state.corpses.push({ id:900+i, x:s.x, y:s.y, kind:'ork', level:1, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null }));
    study('graveyard',spot[0].x,spot[0].y); out.again=study('graveyard',spot[0].x,spot[0].y);
    for(let i=1;i<4;i++) study('graveyard',spot[i].x,spot[i].y);
    out.before=w.pendingTopic; study('graveyard',spot[4].x,spot[4].y); out.grave=w.pendingTopic; w.pendingTopic=null; state.libraryBooks['0,0']={ topicId:'graveyard' };
    // arena: a corpse killed by an ally
    const o=state.creatures.find(c=>c.kind==='ork'), o2=state.creatures.filter(c=>c.kind==='ork')[1]; killCreature(o2,o);
    const co=state.corpses[state.corpses.length-1]; out.byAlly=co.byAlly; study('arena',co.x,co.y); out.arena=w.pendingTopic; w.pendingTopic=null;
    // guard post: weapon and armour
    const dk=state.creatures.find(c=>c.kind==='troll'); dk.inventory=[{ id:'sword_plain', q:1 }]; out.unarmed=!!topicKeyAt(RESEARCH_TOPICS.find(t=>t.id==='guardpost'),Math.round(dk.x),Math.round(dk.y));
    dk.inventory.push({ id:'lightArmor_plain', q:1 }); study('guardpost',Math.round(dk.x),Math.round(dk.y)); out.guard=w.pendingTopic; w.pendingTopic=null;
    // bathhouse: a temple, a smelter and an unhappy creature
    const tile=room=>{ for(let y=0;y<state.grid.length;y++) for(let x=0;x<state.grid[0].length;x++) if(state.grid[y][x].room===room) return { x, y }; };
    const lib=tile('library'), fo=tile('forge'); state.grid[lib.y][lib.x].room='temple'; state.grid[fo.y][fo.x].room='smelter';
    const sad=state.creatures.find(c=>c.kind==='goblin'||c.kind==='darkelf'); sad.happiness=20;
    study('bathhouse',lib.x,lib.y); out.bathEarly=w.pendingTopic; study('bathhouse',fo.x,fo.y); study('bathhouse',Math.round(sad.x),Math.round(sad.y)); out.bath=w.pendingTopic; w.pendingTopic=null;
    // playtest run 6: a hatchery with grains and no chickens must still be fed; a finished book finds a shelf (over an ability book); gold far from home is left
    { const k=Object.keys(state.hatcheries)[0]; const h=state.hatcheries[k]; h.chickens=[]; h.feedTimer=0; h.reservedBy=null; h.feed=[1,2,3,4,5,6,7].map(i=>({x:i,y:i}));
      out.hatchNeeds=hatcheryNeedsFeeding(...k.split(',').map(Number)); h.reservedBy=12345; sweepReservations(); out.hatchFreed=h.reservedBy===null; }
    { const libR=computeRooms().find(r=>r.type==='library'); libraryShelfSpots(libR).forEach(sp=>{ state.libraryBooks[sp.x+','+sp.y]={ label:'Fähigkeitsbuch', ability:'fireball' }; });
      w.pendingTopic='tavern'; w.state='writing'; completeResearch(w); out.shelfOver=isTopicUnlocked('tavern'); }
    { let far=null; for(let y=1;y<state.grid.length-1&&!far;y++) for(let x=1;x<state.grid[0].length-1&&!far;x++){ const t=state.grid[y][x]; if(t.type==='floor'&&!t.owned&&!nearHome(x,y)) far={x,y}; }
      out.farLeft=!far || !nearHome(far.x,far.y); }
    // the dungeon's own gold is fetched wherever it lies (December 2026): a vein the imps dug beyond a cave wider than HOME_REACH leaves a pile of
    // its own, and they fetch it (goldOwn, an order); gold lying there that is not theirs stays (Gamma Moormarket's treasury stood at 4 for 4000
    // ticks while 60 units of mined gold lay beyond a cave). A way out of the dungeon's ground into the rock: 8 tiles of cave, then the vein
    { const g=state.grid, imp=state.imps[0], was={ x:imp.x, y:imp.y }, piles=[];
      g.forEach(row=>row.forEach(t=>{ if(t.goldPile){ piles.push([t,t.goldPile]); t.goldPile=0; } }));       // (only the test's pile)
      const free=(x,y)=>x>0&&y>0&&x<WORLD_COLS-1&&y<WORLD_ROWS-1&&g[y][x].type==='rock'&&!g[y][x].room;
      let way=null;
      for(let y=1;y<WORLD_ROWS-1&&!way;y++) for(let x=1;x<WORLD_COLS-1&&!way;x++){ if(!g[y][x].owned||g[y][x].type!=='floor') continue;
        for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
          const line=[]; for(let i=1;i<=10;i++) line.push({ x:x+dx*i, y:y+dy*i });
          const alone=p=>neighbors(p.x,p.y).every(([nx,ny])=>(nx===x&&ny===y)||line.some(o=>o.x===nx&&o.y===ny)||free(nx,ny)||g[ny][nx].type==='bedrock');       // (nothing open beside it: no shortcut home)
          if(line.every(p=>free(p.x,p.y)&&alone(p))){ way=line; break; } } }
      out.ownWay=!!way;
      if(way){
        way.slice(0,8).forEach(p=>Object.assign(g[p.y][p.x], { type:'floor', natural:true, owned:false, seen:true, discovered:true, gold:false, gem:false }));
        const v=way[8], vt=g[v.y][v.x]; Object.assign(vt, { gold:true, marked:true, seen:true, discovered:true });
        Object.assign(imp, { x:way[7].x, y:way[7].y, path:[] });
        DIG.done(imp, vt, v.x, v.y); homeDist=null;       // (the vein dug; the map of home anew)
        out.ownPile=vt.goldPile===1&&vt.ownPile===true&&!nearHome(v.x,v.y);
        const near=findHaulJob(imp), own=findHaulJob(imp,true);
        out.ownNear=!!near; out.ownFound=!!own&&own.pileTile.x===v.x&&own.pileTile.y===v.y;
        vt.ownPile=false; out.foreignFound=!!findHaulJob(imp,true)||!!findHaulJob(imp);
        vt.goldPile=0; way.slice(0,9).forEach(p=>Object.assign(g[p.y][p.x], { type:'rock', natural:false, dugBy:undefined, marked:false })); homeDist=null; }
      Object.assign(imp, was); piles.forEach(([t,n])=>{ t.goldPile=n; }); }
    // autoplay, December 2026: an idea dies with the warlock who had it, and what was studied for it is forgotten (else nobody could ever have it
    // again: the water counted as studied, the bridge never came); a tired creature that finds no free bed goes about its business (it stood still)
    { const tp=RESEARCH_TOPICS.find(t=>!t.parts&&!isTopicUnlocked(t.id)); state.studies={ [tp.id]:{ seen:['1,1'] } }; w.pendingTopic=tp.id; forgetLostIdeas();
      out.ideaKept=!!state.studies[tp.id]; w.pendingTopic=null; forgetLostIdeas(); out.ideaLost=!state.studies[tp.id]; }
    { const c=state.creatures.find(c=>c.kind==='ork'&&!c.removed); state.grid.forEach(row=>row.forEach(t=>{ if(t.room==='dormitory'&&!t.lairOwner) t.lairOwner=99999; }));
      Object.assign(c,{ lairTile:null, lairTargetTile:null, energy:10, state:'seekingLair', path:[] }); tickCreatureNeeds(c,1);
      out.bedWait=c.bedWait>state.tickCount; out.sleepAgain=DEEDS.sleep(c); }
    // costs: a tavern tile costs 2 units, a prison tile 2 units and a bar of metal; without metal the prison is refused
    out.cost={ tavern:ROOM_TYPES.tavern.costPerTile, temple:ROOM_TYPES.temple.costPerTile, prisonIron:ROOM_TYPES.prison.ironPerTile };
    state.gold=10; state.iron=0; out.prisonNoIron=roomCanPay(ROOM_TYPES.prison); state.iron=1; out.prisonIron=roomCanPay(ROOM_TYPES.prison); roomPay(ROOM_TYPES.prison); out.after={ gold:state.gold, iron:state.iron };
    out.label=document.querySelector('.roomBtn[data-room="prison"] .tc').textContent;
    return out; });
  if(r.again) fail+='the same corpse counted twice; ';
  if(r.before) fail+='the graveyard idea came before five corpses; ';
  if(r.grave!=='graveyard') fail+='five corpses gave no graveyard idea; ';
  if(!r.byAlly) fail+='a corpse killed by an ally is not marked; ';
  if(r.arena!=='arena') fail+='no arena idea from it; ';
  if(r.unarmed) fail+='a creature without armour counts for the guard post; ';
  if(r.guard!=='guardpost') fail+='no guard post idea from an armed creature; ';
  if(r.bathEarly) fail+='the bathhouse idea came from the temple alone; ';
  if(r.bath!=='bathhouse') fail+='no bathhouse idea from temple, smelter and an unhappy creature; ';
  if(!r.hatchNeeds) fail+='a hatchery with grains and no chickens is not fed; ';
  if(!r.ownWay) fail+='no way out of the throne room for the test of own gold; ';
  else if(!r.ownPile||r.ownNear||!r.ownFound||r.foreignFound) fail+=`own gold beyond a cave: a pile of its own ${r.ownPile}, found as near gold ${r.ownNear}, as own gold ${r.ownFound}, gold not ours found there ${r.foreignFound}; `;
  if(!r.hatchFreed) fail+='a hatchery reserved by a missing imp stays reserved; ';
  if(!r.shelfOver) fail+='a finished idea found no shelf over an ability book; ';
  if(!r.ideaKept) fail+='an idea a warlock holds was forgotten; ';
  if(!r.ideaLost) fail+='an idea nobody holds kept its studies (nobody could have it again); ';
  if(!r.bedWait||r.sleepAgain) fail+='a tired creature without a free bed does not go about its business; ';
  if(r.cost.tavern!==2||r.cost.temple!==5||r.cost.prisonIron!==1) fail+='costs not per the list '+JSON.stringify(r.cost)+'; ';
  if(r.prisonNoIron||!r.prisonIron||r.after.gold!==8||r.after.iron!==0) fail+='prison metal not charged '+JSON.stringify(r)+'; ';
  console.log('  '+JSON.stringify(r));
  // the tavern: imps carry chickens to the kitchen and cook, meals stand on the tables, a hungry creature sits down and eats one
  const tv=await p.evaluate(()=>{ let ok=false; for(let tries=0;tries<6&&!ok;tries++){ buildScene(); const i=state.imps[0]; ok=!!bfsFind(i.x,i.y,(x,y)=>state.grid[y][x].room==='forge') && !!bfsFind(i.x,i.y,(x,y)=>state.grid[y][x].room==='hatchery'); }
    setSpeed(0); while(state.imps.length<3) state.imps.push(createImp(state.imps[0].x,state.imps[0].y));
    state.grid.flat().forEach(t=>{ if(t.room==='forge') t.room='tavern'; });
    const keep=state.creatures.filter(c=>c.kind==='dungeonlord'||c.kind==='ork'); state.creatures=keep;
    state.creatures.filter(c=>c.kind==='ork').forEach(c=>{ c.hunger=HUNGER_MAX; });
    for(let i=0;i<3;i++) gameTick();
    Object.values(state.hatcheries).forEach(h=>{ h.chickens=[]; for(let i=0;i<12;i++) h.chickens.push({ id:700+i, stage:'adult', meals:9, mealCooldown:0 }); h.feedTimer=1e9; });
    let maxMeals=0, cooked=false; for(let i=0;i<500;i++){ gameTick(); state.war.over=null; state.creatures.filter(c=>c.kind==='ork').forEach(c=>{ c.hunger=HUNGER_MAX; });
      const m=Object.values(state.taverns||{}).reduce((a,t)=>a+Object.keys(t.meals).length,0); maxMeals=Math.max(maxMeals,m); if(state.imps.some(i=>i.state==='cooking')) cooked=true; }
    const ork=state.creatures.find(c=>c.kind==='ork'); const before=maxMeals; ork.hunger=HUNGER_SEEK_THRESHOLD-1; 
    let ate=false; for(let i=0;i<300&&!ate;i++){ gameTick(); state.war.over=null; if(ork.foodKind==='meal'&&ork.state==='eating') ate='eating'; }
    for(let i=0;i<40;i++){ gameTick(); state.war.over=null; }
    return { rooms:tavernRooms().length, cooked, maxMeals:before, ate, hunger:Math.round(ork.hunger), st:ork.state, fk:ork.foodKind, leis:ork.leisureId, meals:Object.values(state.taverns||{}).reduce((a,t)=>a+Object.keys(t.meals).length,0) }; });
  if(!tv.rooms) fail+='no tavern; ';
  if(!tv.cooked||!tv.maxMeals) fail+='no meal was cooked '+JSON.stringify(tv)+'; ';
  if(!tv.ate) fail+='a hungry creature did not sit down to a meal '+JSON.stringify(tv)+'; ';
  console.log('  tavern '+JSON.stringify(tv));
  // the bathhouse: an imp stokes the stove, a hurt creature soaks, rests and heals; a cold bath is not used
  const ba=await p.evaluate(()=>{ let ok=false; for(let tries=0;tries<6&&!ok;tries++){ buildScene(); const i=state.imps[0]; ok=!!bfsFind(i.x,i.y,(x,y)=>state.grid[y][x].room==='smelter'); }
    setSpeed(0); while(state.imps.length<3) state.imps.push(createImp(state.imps[0].x,state.imps[0].y));
    state.grid.flat().forEach(t=>{ if(t.room==='smelter') t.room='bathhouse'; });
    state.creatures=state.creatures.filter(c=>c.kind==='dungeonlord'||c.kind==='ork');
    const ork=state.creatures.find(c=>c.kind==='ork'); for(let i=0;i<3;i++) gameTick();
    const r=bathRooms()[0], cold=!LEISURE_ACTIVITIES.find(a=>a.id==='soak').locate(ork);
    let heated=0; for(let i=0;i<400&&!heated;i++){ gameTick(); state.war.over=null; if(bathOf(r).heat>=BATH_WARM) heated=state.tickCount; }
    ork.hp=Math.round(statMaxHp(ork)*0.3); ork.energy=ENERGY_MAX*0.6; ork.state='wandering'; ork.path=[]; ork.hunger=HUNGER_MAX; const hp0=ork.hp;
    let chose=false; for(let k=0;k<12&&chose!=='soak';k++){ ork.missed={}; ork.leisureId=null; ork.leisureTarget=null; ork.state='wandering'; ork.path=[]; chose=tryLeisure(ork,1)&&ork.leisureId; }       // (a creature may overlook something in passing: a few tries)
    for(let i=0;i<120&&ork.leisureId==='soak';i++){ gameTick(); state.war.over=null; ork.hunger=HUNGER_MAX; }
    return { cold, heated:!!heated, chose, healed:ork.hp>hp0, hp0, hp:ork.hp, energy:Math.round(ork.energy), heat:Math.round(bathOf(r).heat) }; });
  if(!ba.cold) fail+='a cold bath was offered; ';
  if(!ba.heated) fail+='no imp stoked the bath '+JSON.stringify(ba)+'; ';
  if(ba.chose!=='soak') fail+='a hurt creature did not go to soak '+JSON.stringify(ba)+'; ';
  if(!ba.healed) fail+='soaking did not heal '+JSON.stringify(ba)+'; ';
  console.log('  bath '+JSON.stringify(ba));
  // an enemy room is taken as a whole: no tile of it is ours until all are, and then all at once
  const cl=await p.evaluate(()=>{ buildScene(); setSpeed(0); state.creatures=state.creatures.filter(c=>c.kind==='dungeonlord');
    const g=state.grid, s=g.flatMap((row,y)=>row.map((t,x)=>({t,x,y}))).find(o=>{ for(let y=o.y;y<o.y+3;y++) for(let x=o.x;x<o.x+3;x++) if(!g[y]||!g[y][x]||g[y][x].room!=='storage') return false; return true; }); const tiles=[];       // (a 3x3 wholly inside the storeroom)
    for(let y=s.y;y<s.y+3;y++) for(let x=s.x;x<s.x+3;x++){ Object.assign(g[y][x],{ room:null, owned:false, goodRoom:'hatchery', enemy:true, seen:true }); tiles.push(g[y][x]); }
    roomsMemo=null; let partial=false, done=0;
    const edge=tiles.map(t=>{ const y=g.findIndex(r=>r.includes(t)), x=g[y].indexOf(t); return neighbors(x,y).find(([nx,ny])=>g[ny][nx].owned&&g[ny][nx].type==='floor'); }).find(Boolean);
    state.imps=[]; for(let i=0;i<3;i++) state.imps.push(createImp(edge[0],edge[1]));       // (imps beside it: the scene has claiming to do everywhere)
    for(let i=0;i<1500&&!done;i++){ gameTick(); state.war.over=null; const n=tiles.filter(t=>t.owned).length; if(n>0&&n<tiles.length) partial=true; if(n===tiles.length) done=state.tickCount; }
    return { partial, done, rooms:tiles.filter(t=>t.room==='hatchery').length }; });
  if(cl.partial) fail+='an enemy room was taken tile by tile; ';
  if(!cl.done||cl.rooms!==9) fail+='the enemy room was not taken '+JSON.stringify(cl)+'; ';
  console.log('  claim '+JSON.stringify(cl));
  await browser.close(); finish('rooms after the list (ideas, costs)',errs,fail);
})();
