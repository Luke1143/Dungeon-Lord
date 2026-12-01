// A bridge over water (playtests: the land beyond a bridge stayed unclaimed): a whole bridge is queued in one drag (a tile may join one queued before it),
// a single click in the build mode queues one tile, the imps build it from the shore and claim the ground beyond.
const { chromium }=require('playwright');
const { GAME, finish }=require('./lib');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({ viewport:{ width:1440, height:900 } }), errs=[]; p.on('pageerror',e=>errs.push('page: '+e.message));
  await p.goto('file://'+GAME+'/index.html?agent&dev'); await p.waitForTimeout(600);
  const ev=s=>p.evaluate(s); let fail='';
  await ev('DLAgent.press("New World")'); await ev('DLAgent.place(0)'); await ev('DLAgent.press("Attack")');
  // a strip of land beside the throne towards the open side of the map: own ground, four tiles of water, land beyond (d: +1 right, -1 left)
  const set=await ev(`(()=>{ const th=tilesOfRoom('throne'), xs=th.map(t=>t.x), y=th[0].y, g=state.grid;
    const d=Math.min(...xs)-9>=1?-1:1, x0=d<0?Math.min(...xs)-1:Math.max(...xs)+1, at=k=>x0+d*k;
    for(let k=0;k<=8;k++) Object.assign(g[y][at(k)],{ type:'floor', owned:k<=3, natural:false, gold:false, room:null, seen:true, discovered:true, reinforced:false });
    for(let k=4;k<=7;k++) Object.assign(g[y][at(k)],{ type:'water', owned:false, discovered:true, seen:true });
    state.gold=20; state.libraryBooks['0,0']={ topicId:'bridge', label:'Brücke' }; refreshRoomButtons();       // (the bridge researched: its book on a shelf)
    return { y, near:at(4), w2:at(6), far:at(7), water:[4,5,6,7].map(at), beyond:at(8) }; })()`);
  await ev('DLAgent.press("Buildings")'); await ev('DLAgent.press("Bridge")');
  await ev(`DLAgent.drag(${set.near},${set.y},${set.w2},${set.y})`);       // three tiles in one drag
  await ev('DLAgent.press("Buildings")'); await ev('DLAgent.press("Bridge")');
  await ev(`DLAgent.tile(${set.far},${set.y})`);       // and the last one by a single click
  const W=JSON.stringify(set.water);
  const q=await ev(`${W}.map(x=>state.grid[${set.y}][x].queuedRoom||state.grid[${set.y}][x].room).join(',')`);
  if(q!=='bridge,bridge,bridge,bridge') fail+='the bridge was not queued whole: '+q+'; ';
  await ev('DLAgent.step(2000)');
  const done=await ev(`${W}.every(x=>state.grid[${set.y}][x].room==='bridge')`), beyond=await ev(`state.grid[${set.y}][${set.beyond}].owned`);
  if(!done) fail+='the imps did not build the whole bridge; ';
  if(!beyond) fail+='the ground beyond the bridge was not claimed; ';
  console.log('  bridge '+q+', built '+done+', beyond claimed '+beyond);
  await b.close(); finish('a bridge laid in one drag and by a click',errs,fail);
})();
