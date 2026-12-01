// Smooth movement (user, December 2026: "creature movements are jerky, sometimes they even skip tiles"): the drawn figure walks the tiles the logic
// stepped through, one after another, and keeps gliding when the logic steps in bursts (two steps, a pause, two steps ...).
// The logic is played by hand here (steps reported as stepAlong reports them), the drawing runs frame by frame at 60 per second.
const { chromium }=require('playwright');
const { GAME, finish }=require('./lib');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({ viewport:{ width:1440, height:900 } }), errs=[]; p.on('pageerror',e=>errs.push('page: '+e.message));
  await p.goto('file://'+GAME+'/index.html?agent&dev'); await p.waitForTimeout(600);
  const ev=s=>p.evaluate(s); let fail='';
  await ev('DLAgent.press("New World")'); await ev('DLAgent.place(0)'); await ev('DLAgent.press("Attack")');
  const r=await ev(`(()=>{
    const speed0=gameSpeed, tick0=state.tickCount; gameSpeed=1;
    // an L-shaped walk: six tiles right, then six down; the logic steps in the rhythm 1,1,0 (a creature on costly ground), once two tiles in one tick
    const x0=10, y0=10, tiles=[]; for(let i=1;i<=6;i++) tiles.push({ x:x0+i, y:y0 }); for(let i=1;i<=6;i++) tiles.push({ x:x0+6, y:y0+i });
    const e={ kind:'imp', x:x0, y:y0, path:tiles.slice(), faction:'evil' }; state.imps.push(e);
    const F=21, dt=TICK_MS/1000/F, rhythm=[1,1,0,1,1,0,2,0,1,1,0,1,1,0,1,1];
    const frames=()=>{ for(let f=0;f<F;f++){ updateRenderPositions(dt); pos.push([e.renderX,e.renderY]); } };
    const pos=[]; updateRenderPositions(dt);
    for(let k=0;k<3;k++){ state.tickCount++; frames(); }       // standing still first
    for(let k=0;k<rhythm.length;k++){ state.tickCount++; for(let n=0;n<rhythm[k]&&e.path.length;n++){ const s=e.path.shift(); e.x=s.x; e.y=s.y; noteStep(e,s.x,s.y); } frames(); }
    for(let k=0;k<8;k++){ state.tickCount++; frames(); }       // arrived: the figure catches up and stands
    state.imps=state.imps.filter(q=>q!==e); state.tickCount=tick0; gameSpeed=speed0;
    // off the path: every drawn point lies on the L (on the row y0 or on the column x0+6)
    const off=pos.filter(([x,y])=>Math.abs(y-y0)>0.01&&Math.abs(x-(x0+6))>0.01).length;
    // gliding: from the first move to the arrival the figure never stands still for more than two frames in a row, and its speed varies at most threefold
    const sp=pos.slice(1).map((q,i)=>Math.hypot(q[0]-pos[i][0],q[1]-pos[i][1]));
    const first=sp.findIndex(v=>v>1e-6), lastMove=sp.length-1-sp.slice().reverse().findIndex(v=>v>1e-6), walk=sp.slice(first,lastMove+1);
    let still=0, run=0; walk.forEach(v=>{ run=v<1e-6?run+1:0; still=Math.max(still,run); });
    const mid=walk.slice(Math.floor(walk.length*0.1),Math.floor(walk.length*0.9)), ratio=Math.max(...mid)/Math.max(1e-9,Math.min(...mid));
    const end=pos[pos.length-1];
    // a jump (teleport) is not walked
    const t={ kind:'imp', x:5, y:5, path:[], faction:'evil' }; state.imps.push(t); updateRenderPositions(dt); t.x=30; t.y=20; updateRenderPositions(dt); const jumped=t.renderX===30&&t.renderY===20; state.imps=state.imps.filter(q=>q!==t);
    const perTick=[]; for(let i=0;i<sp.length;i+=F) perTick.push(+(sp.slice(i,i+F).reduce((a,v)=>a+v,0)).toFixed(2));
    return { frames:pos.length, off, still, ratio:+ratio.toFixed(2), end, jumped, perTick:perTick.join(" ") };
  })()`);
  if(r.off) fail+=r.off+' drawn positions left the path (a corner was cut); ';
  if(r.still>2) fail+='the figure stood still for '+r.still+' frames in the middle of the walk; ';
  if(r.ratio>3) fail+='its speed varied '+r.ratio+'-fold while walking; ';
  if(r.end[0]!==16||r.end[1]!==16) fail+='it did not arrive at the end of the path: '+r.end+'; ';
  if(!r.jumped) fail+='a teleport was walked instead of jumped; ';
  console.log('  motion '+JSON.stringify(r));
  await b.close(); finish('smooth movement along the stepped tiles',errs,fail);
})();
