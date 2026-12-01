// A bridge over water (playtests: the land beyond a bridge stayed unclaimed): a whole bridge is queued in one drag (a tile may join one queued before it),
// a single click in the build mode queues one tile, the imps build it from the shore and claim the ground beyond.
const { chromium }=require('playwright');
const { GAME, finish }=require('./lib');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({ viewport:{ width:1440, height:900 } }), errs=[]; p.on('pageerror',e=>errs.push('page: '+e.message));
  await p.goto('file://'+GAME+'/index.html?agent'); await p.waitForTimeout(600);
  const ev=s=>p.evaluate(s); let fail='';
  await ev('DLAgent.press("New World")'); await ev('DLAgent.place(0)'); await ev('DLAgent.press("Attack")');
  const set=await ev(`(()=>{ const th=tilesOfRoom('throne'); const y=th[0].y, x0=Math.min(...th.map(t=>t.x))-1; const g=state.grid;
    for(let x=x0-8;x<=x0;x++){ Object.assign(g[y][x],{ type:'floor', owned:x>=x0-3, natural:false, gold:false, room:null, seen:true, discovered:true, reinforced:false }); }
    for(let x=x0-7;x<=x0-4;x++){ Object.assign(g[y][x],{ type:'water', owned:false, discovered:true, seen:true }); }
    state.gold=20; state.libraryBooks['0,0']={ topicId:'bridge', label:'Brücke' }; refreshRoomButtons(); return { y, a:x0-7, b:x0-4 }; })()`);       // (the bridge researched: its book on a shelf)
  await ev('DLAgent.press("Buildings")'); await ev('DLAgent.press("Bridge")');
  await ev(`DLAgent.drag(${set.b},${set.y},${set.a+1},${set.y})`);       // three tiles in one drag
  await ev('DLAgent.press("Buildings")'); await ev('DLAgent.press("Bridge")');
  await ev(`DLAgent.tile(${set.a},${set.y})`);       // and the last one by a single click
  const q=await ev(`[${set.a},${set.a+1},${set.a+2},${set.b}].map(x=>state.grid[${set.y}][x].queuedRoom||state.grid[${set.y}][x].room).join(',')`);
  if(q!=='bridge,bridge,bridge,bridge') fail+='the bridge was not queued whole: '+q+'; ';
  await ev('DLAgent.step(2000)');
  const done=await ev(`[${set.a},${set.a+1},${set.a+2},${set.b}].every(x=>state.grid[${set.y}][x].room==='bridge')`), beyond=await ev(`state.grid[${set.y}][${set.a-1}].owned`);
  if(!done) fail+='the imps did not build the whole bridge; ';
  if(!beyond) fail+='the ground beyond the bridge was not claimed; ';
  console.log('  bridge '+q+', built '+done+', beyond claimed '+beyond);
  await b.close(); finish('a bridge laid in one drag and by a click',errs,fail);
})();
