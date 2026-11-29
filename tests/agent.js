// The agent mode (agent.js): a program plays the way a player does, through window.DLAgent. Menu, world map, a level: marks dug by a drag, a room built,
// time stepped; the text it sees holds the map and the creatures, and a run written down with history() plays again to the same state with replay().
const { chromium }=require('playwright'); const path=require('path');
const { GAME, finish }=require('./lib');
(async()=>{
  const browser=await chromium.launch(), errs=[];
  const fresh=async()=>{ const p=await (await browser.newContext({ viewport:{ width:1440, height:900 } })).newPage(); p.on('pageerror',e=>errs.push('page: '+e.message));
    await p.goto('file://'+GAME+'/index.html?agent'); await p.waitForTimeout(600); return p; };
  const sig=p=>p.evaluate(()=>state.tickCount+'|'+state.gold+'|'+state.imps.map(i=>i.x+','+i.y+','+i.state).join(';')+'|'+state.grid.flat().filter(t=>t.owned).length+'|'+state.grid.flat().filter(t=>t.marked).length+'|'+world.seed);
  let fail='';
  const p=await fresh(), ev=s=>p.evaluate(s);
  if(!(await ev('DLAgent.on'))) fail+='the mode did not start from ?agent; ';
  await ev('DLAgent.press("New World")');
  const places=await ev('DLAgent.observe().places||[]'); const reach=places.find(s=>/erreichbar/.test(s));
  if(!reach) fail+='no reachable place on the map; ';
  await ev(`DLAgent.place(${parseInt(reach)})`); await ev('DLAgent.press("Attack")');
  if((await ev('screen'))!=='level') fail+='the attack did not open the level; ';
  const th=await ev('(()=>{ const t=tilesOfRoom("throne"); return [Math.min(...t.map(q=>q.x)),Math.min(...t.map(q=>q.y))]; })()');
  const r1=await ev(`DLAgent.drag(${th[0]-3},${th[1]},${th[0]-1},${th[1]+1})`);
  if(!/marked|markiert/.test(r1)) fail+='the drag marked nothing: '+r1+'; ';
  await ev('DLAgent.step(400)');
  const look=await ev('DLAgent.look()');
  ['Karte:','Eigene Wesen:','Knöpfe:'].forEach(k=>{ if(!look.includes(k)) fail+='look() lacks '+k+'; '; });
  await ev('DLAgent.press("Buildings")');
  const b=await ev('DLAgent.press("Dormitory")'); if(!/gedrückt/.test(b)) fail+='no dormitory button: '+b+'; ';
  await ev(`DLAgent.drag(${th[0]-3},${th[1]},${th[0]-2},${th[1]})`);
  await ev('DLAgent.step(200)');
  const s1=await sig(p), h=await ev('DLAgent.history()');
  // the same run again from its record
  const q=await fresh(); await q.evaluate(h=>DLAgent.replay(h),h); const s2=await sig(q);
  if(s1!==s2) fail+='replay differs: '+s1+' / '+s2+'; ';
  const tick=+s1.split('|')[0]; if(tick!==600) fail+='time moved outside step(): tick '+tick+'; ';
  console.log('  run: '+s1.slice(0,80));
  await browser.close(); finish('agent mode',errs,fail);
})();
