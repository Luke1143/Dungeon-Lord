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
    const ork=state.creatures.find(c=>c.kind==='ork'); const before=maxMeals; ork.hunger=HUNGER_SEEK_THRESHOLD-1; const h0=ork.happiness;
    let ate=false; for(let i=0;i<300&&!ate;i++){ gameTick(); state.war.over=null; if(ork.foodKind==='meal'&&ork.state==='eating') ate='eating'; }
    for(let i=0;i<40;i++){ gameTick(); state.war.over=null; }
    return { rooms:tavernRooms().length, cooked, maxMeals:before, ate, hunger:Math.round(ork.hunger) }; });
  if(!tv.rooms) fail+='no tavern; ';
  if(!tv.cooked||!tv.maxMeals) fail+='no meal was cooked '+JSON.stringify(tv)+'; ';
  if(!tv.ate) fail+='a hungry creature did not sit down to a meal '+JSON.stringify(tv)+'; ';
  console.log('  tavern '+JSON.stringify(tv));
  await browser.close(); finish('rooms after the list (ideas, costs)',errs,fail);
})();
