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
  await browser.close(); finish('rooms after the list (ideas, costs)',errs,fail);
})();
