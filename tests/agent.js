// The agent mode (agent.js): a program plays the way a player does, through window.DLAgent. Menu, world map, a level: marks dug by a drag, a room built,
// time stepped; the text it sees holds the map and the creatures, and a run written down with history() plays again to the same state with replay().
const { chromium }=require('playwright'); const path=require('path');
const { GAME, finish }=require('./lib');
(async()=>{
  const browser=await chromium.launch(), errs=[];
  const fresh=async()=>{ const p=await (await browser.newContext({ viewport:{ width:1440, height:900 } })).newPage(); p.on('pageerror',e=>errs.push('page: '+e.message));
    await p.goto('file://'+GAME+'/index.html?agent&dev'); await p.waitForTimeout(600); return p; };
  const sig=p=>p.evaluate(()=>state.tickCount+'|'+state.gold+'|'+state.imps.map(i=>i.x+','+i.y+','+i.state).join(';')+'|'+state.grid.flat().filter(t=>t.owned).length+'|'+state.grid.flat().filter(t=>t.marked).length+'|'+world.seed);
  let fail='';
  const p=await fresh(), ev=s=>p.evaluate(s);
  if(!(await ev('DLAgent.on'))) fail+='the mode did not start from ?agent; ';
  await ev('DLAgent.press("New World")');
  const places=await ev('DLAgent.observe().places||[]'); const reach=places.find(s=>/erreichbar/.test(s));
  if(!reach) fail+='no reachable place on the map; ';
  await ev(`DLAgent.place(${parseInt(reach)})`); await ev('DLAgent.press("Attack")');
  if((await ev('screen'))!=='level') fail+='the attack did not open the level; ';
  // a frame of rock beside the throne, on the side towards the middle of the map
  const th=await ev('(()=>{ const t=tilesOfRoom("throne"), x0=Math.min(...t.map(q=>q.x)), x1=Math.max(...t.map(q=>q.x)); return [x0>WORLD_COLS/2?x0-3:x1+1, Math.min(...t.map(q=>q.y))]; })()');
  const r1=await ev(`DLAgent.drag(${th[0]},${th[1]},${th[0]+2},${th[1]+1})`);
  if(!/marked|markiert/.test(r1)) fail+='the drag marked nothing: '+r1+'; ';
  await ev('DLAgent.step(400)');
  const look=await ev('DLAgent.look()');
  ['Karte:','Eigene Wesen:','Knöpfe:'].forEach(k=>{ if(!look.includes(k)) fail+='look() lacks '+k+'; '; });
  await ev('DLAgent.press("Buildings")');
  const b=await ev('DLAgent.press("Dormitory")'); if(!/gedrückt/.test(b)) fail+='no dormitory button: '+b+'; ';
  await ev(`DLAgent.drag(${th[0]},${th[1]},${th[0]+1},${th[1]})`);
  await ev('DLAgent.step(200)');
  const s1=await sig(p), h=await ev('DLAgent.history()');
  // the same run again from its record
  const q=await fresh(); await q.evaluate(h=>DLAgent.replay(h),h); const s2=await sig(q);
  if(s1!==s2) fail+='replay differs: '+s1+' / '+s2+'; ';
  const tick=+s1.split('|')[0]; if(tick!==600) fail+='time moved outside step(): tick '+tick+'; ';
  console.log('  run: '+s1.slice(0,80));
  // a hollow: the imp hears it before the last wall and stops (the marks go, a message says so); marked again, it breaks through and the cave is found
  const c=await fresh(), ec=s=>c.evaluate(s);
  await ec('DLAgent.press("New World")'); await ec('DLAgent.place(0)'); await ec('DLAgent.press("Attack")');
  const pl=await ec(`(()=>{ const th=tilesOfRoom('throne'), cx=th[4].x, cy=th[4].y; let best=null;
    for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++) if(hiddenCave(x,y)&&x===cx){ const d=Math.abs(y-cy); if(!best||d<best.d) best={ x, y, d }; }
    if(!best||best.d>9){       // (no cave near enough to drag to on screen: one is made, five tiles off the throne towards the middle of the map)
      const dy=cy<WORLD_ROWS/2?1:-1, y=cy+dy*6; for(let k=0;k<3;k++){ const t=state.grid[y+dy*k][cx]; Object.assign(t,{ type:'floor', natural:true, discovered:false, seen:false, owned:false, gold:false, gem:false, room:null }); }
      best={ x:cx, y, d:6 }; }
    return { cx, cy, best }; })()`);
  if(pl.best){
    await ec(`DLAgent.drag(${pl.cx},${Math.min(pl.cy,pl.best.y)},${pl.cx},${Math.max(pl.cy,pl.best.y)})`);
    let heard=false, found=false;
    for(let i=0;i<15&&!heard;i++){ await ec('DLAgent.step(100)'); heard=(await ec('DLAgent.observe().events')).some(e=>/hollow|Hohlraum/.test(e)); }
    if(!heard) fail+='no imp heard the hollow; ';
    const st=await ec('state.grid.flat().map((t,i)=>t.caveSensed?[i%WORLD_COLS,Math.floor(i/WORLD_COLS)]:null).filter(Boolean)');
    if(heard&&!st.length) fail+='the marks by the hollow stayed; ';
    if(st.length){ await ec(`DLAgent.tile(${st[0][0]},${st[0][1]})`);
      for(let i=0;i<15&&!found;i++){ await ec('DLAgent.step(100)'); found=(await ec('DLAgent.observe().events')).some(e=>/Cave discovered|Höhle entdeckt/.test(e)); }
      if(!found) fail+='marked again, the imp did not break into the cave; '; }
  } else console.log('  (no cave in line with the throne in this world)');
  await browser.close(); finish('agent mode',errs,fail);
})();
