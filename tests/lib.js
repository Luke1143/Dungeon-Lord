// Shared helpers for the browser tests: start Chromium, open the game, collect page errors, build a test dungeon.
// The game runs from this checkout (or $GAME); pictures go to tests/out (not in git).
const path=require('path'), fs=require('fs');
const GAME=process.env.GAME||path.resolve(__dirname,'..');
const OUT=process.env.OUT||path.join(__dirname,'out');
// the world every test plays in (the menu's seed field): a fixed one, so that a test that fails fails again the same way (the simulation is
// deterministic); SEED=... picks another world, to try a test in more of them
const SEED=process.env.SEED||'Testwelt';
const GL_ARGS=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];   // WebGL without a GPU, for the 3D view

// a browser with one page on the main menu; errs collects page errors and console errors
async function open(opts={}){
  const { chromium }=require('playwright');       // (here, not above: a tool that plays without a browser takes buildScene from here without Playwright)
  const browser=await chromium.launch({ args:GL_ARGS });
  const page=await (await browser.newContext({ viewport:opts.viewport||{ width:1440, height:900 }, deviceScaleFactor:opts.scale||1 })).newPage();
  // opts.seedRandom: Math.random from a seed, set before the page loads (only for tests of what still rolls with Math.random, the Ludus;
  // the level's simulation has its own stream and does not need it)
  if(opts.seedRandom!==undefined) await page.addInitScript(seed=>{ let a=seed>>>0; Math.random=()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^t>>>15,1|t); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }, opts.seedRandom);
  const errs=[]; page.on('pageerror',e=>errs.push('page: '+e.message)); page.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,200)); });
  await page.goto('file://'+GAME+'/index.html?dev'); await page.waitForTimeout(800);
  await page.evaluate(s=>{ const el=document.getElementById('seedInput'); if(el) el.value=s; }, SEED);
  return { browser, page, errs };
}
function shot(page,name,clip){ fs.mkdirSync(OUT,{ recursive:true }); const file=path.join(OUT,name+'.png'); return page.screenshot(clip?{ path:file, clip }:{ path:file }).then(()=>file); }

// runs in the page: a campaign level with a corridor and rooms next to the throne, creatures in it, 120 ticks played; returns the camera spot
function buildScene(){
  startLevel(0); setSpeed(0);       // (paused: between two steps of a test the game's own clock must not play a few ticks more or less, as the machine is quick or slow)
  const th=tilesOfRoom('throne'), cx=Math.round(th.reduce((a,t)=>a+t.x,0)/th.length), cy=Math.round(th.reduce((a,t)=>a+t.y,0)/th.length), g=state.grid;
  const carve=(x0,y0,x1,y1,room)=>{ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const t=g[y]&&g[y][x]; if(!t||t.type==='bedrock'||t.room==='throne') continue;
    t.type='floor'; t.owned=true; t.owner='evil'; t.natural=false; t.gold=false; t.ore=false; t.gem=false; t.discovered=true; t.seen=true; t.room=room||null; } };
  const W=WORLD_COLS, H=WORLD_ROWS, X=Math.max(3,Math.min(W-27,Math.round((cx+W/2)/2)-12)), Y=Math.max(9,Math.min(H-11,Math.round((cy+H/2)/2)));
  for(let x=Math.min(cx,X);x<=Math.max(cx,X+22);x++) carve(x,Y,x,Y,null);
  carve(cx,Math.min(cy,Y),cx,Math.max(cy,Y),null);
  carve(X,Y-1,X+22,Y+1,null); carve(X+1,Y-6,X+6,Y-2,'dormitory'); carve(X+9,Y-6,X+14,Y-2,'hatchery'); carve(X+1,Y+2,X+6,Y+6,'storage'); carve(X+9,Y+2,X+14,Y+6,'forge'); carve(X+17,Y-5,X+22,Y+5,'library'); carve(X+17,Y+6,X+22,Y+10,'smelter');
  state.creatures=state.creatures.filter(c=>c.faction!=='neutral');       // the place's neutral beasts would draw the scene's creatures into fights
  // each on a walkable tile of the corridor (the corridor keeps the bedrock it crosses: a creature put into it stood in the wall for ever, found when
  // the tavern test failed in some worlds)
  const walk=(x,y)=>{ for(let d=0;d<12;d++) for(const [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d]]) if(g[y+dy]&&g[y+dy][x+dx]&&isWalkable(x+dx,y+dy)) return [x+dx,y+dy]; return [x,y]; };
  ['ork','ork','goblin','troll','darkelf','vampire','spider','lizard','skeleton','demon'].forEach((k,i)=>state.creatures.push(createHorde(k,...walk(X+2+i*2,Y))));
  state.creatures.push(createWarlock(...walk(X+18,Y)));
  for(let i=0;i<120;i++) gameTick();
  jumpCameraTo(X+11,Y);
  return { x:X+11, y:Y, n:state.creatures.length };
}
// runs in the page, after buildScene (its result as `at`): a fuller dungeon for tools/tune.js. The corridor goes on to the side with more room,
// with a tavern, an arena and a temple on one side of it, a bathhouse, a training room, a second hatchery and a guard post on the other, a
// graveyard and a second dormitory (one has beds for nine) at its end; more of the horde (the kinds the scene lacks), three more imps (they cook
// and stoke), gold for drinks and wages; 120 ticks played.
function extendToTown(at){
  const X=at.x-11, Y=at.y, g=state.grid, dir=X-1>=WORLD_COLS-2-(X+22) ? -1 : 1;
  const xOf=u=>dir<0 ? X-u : X+22+u;       // u: tiles from the scene's edge
  const carve=(u0,y0,u1,y1,room)=>{ const xa=Math.min(xOf(u0),xOf(u1)), xb=Math.max(xOf(u0),xOf(u1));
    for(let y=y0;y<=y1;y++) for(let x=xa;x<=xb;x++){ const t=x>0&&x<WORLD_COLS-1&&y>0&&y<WORLD_ROWS-1&&g[y][x]; if(!t||t.type==='bedrock'||t.room) continue;
      t.type='floor'; t.owned=true; t.owner='evil'; t.natural=false; t.gold=false; t.ore=false; t.gem=false; t.discovered=true; t.seen=true; t.room=room||null; } };
  carve(1,Y-1,24,Y+1,null);
  carve(18,Y-6,23,Y-2,'tavern'); carve(10,Y-6,16,Y-2,'arena'); carve(3,Y-6,8,Y-2,'temple');
  carve(18,Y+2,23,Y+6,'bathhouse'); carve(11,Y+2,16,Y+6,'training'); carve(4,Y+2,9,Y+6,'hatchery'); carve(1,Y+2,2,Y+4,'guardpost');
  carve(25,Y-2,30,Y+2,'graveyard'); carve(25,Y+3,30,Y+7,'dormitory');
  roomsChanged();
  const walk=(x,y)=>{ for(let d=0;d<12;d++) for(const [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d]]) if(g[y+dy]&&g[y+dy][x+dx]&&isWalkable(x+dx,y+dy)) return [x+dx,y+dy]; return null; };
  const put=(u,make)=>{ const p=walk(xOf(u),Y); if(p) make(p); };
  ['priest','succubus','darkknight','zombie','ghoul','banshee','ork','goblin'].forEach((k,i)=>put(22-i*2,p=>state.creatures.push(createHorde(k,...p))));
  put(4,p=>state.creatures.push(createWarlock(...p)));
  [20,14,8].forEach(u=>put(u,p=>state.imps.push(createImp(...p))));
  state.gold=Math.max(state.gold||0,400);
  for(let i=0;i<120;i++) gameTick();
  return { x:xOf(12), y:Y, n:state.creatures.length };
}
// runs in the page: an arena match (layout: pit, caverns, ring, pillars, ...)
function startArena(layout){
  arenaStart({ teams:[{ name:'A', groups:[arenaGroup('ork',3,4),arenaGroup('troll',1,4),arenaGroup('warlock',1,4)] },{ name:'B', groups:[arenaGroup('knight',2,4),arenaGroup('wizard',1,4),arenaGroup('archer',2,4)] }],
    map:{ layout:layout||'pit', dims:'S', seed:'test', lava:0, water:0, crystal:0, near:1 }, fog:false, batch:1 });
}
// prints the errors and sets the exit code: a test fails on any page error
function finish(name,errs,extraFail){
  const fail=errs.length>0||!!extraFail;
  console.log((fail?'FAIL ':'ok   ')+name+(errs.length?'\n  '+errs.slice(0,8).join('\n  '):'')+(extraFail?'\n  '+extraFail:''));
  if(fail){ process.exitCode=1; console.log('  (world "'+SEED+'": SEED="'+SEED+'" node tests/'+name.split(' ')[0]+'... plays it again)'); }
}
module.exports={ open, shot, buildScene, extendToTown, startArena, finish, GAME, OUT, SEED };
