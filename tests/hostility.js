// Hostility (game/03-combat.js): a grudge makes two of one side foes, and only while it lasts; a hunt ends with its grudge (an aim alone keeps
// nothing alive: an ork hunted an imp through the dungeon for good); a blow in an arena duel leaves no grudge (the duel went on outside the arena),
// a blow outside it does. A foe behind a wall gets at nobody: an imp digging at the wall does not run from it.
// Usage: NODE_PATH=$(npm root -g) node tests/hostility.js
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(400);
  await p.evaluate(buildScene);
  const r=await p.evaluate(()=>{
    setSpeed(0); const bad=[];
    const a=state.creatures.find(c=>c.kind==='ork'), b=state.creatures.find(c=>c.kind==='goblin');
    const calm=()=>{ [a,b].forEach(c=>{ c.grudges={}; c.fightTarget=null; c.combatContext=null; c.state='wandering'; c.path=[]; }); };
    calm();
    if(areHostile(a,b)) bad.push('two of the horde are foes without a reason');
    // a grudge, and only while it lasts
    addGrudge(a,b,3); if(!areHostile(a,b)) bad.push('a grudge does not make foes');
    a.fightTarget=b; for(let i=0;i<3;i++) tickGrudges(a);
    if(areHostile(a,b,true)) bad.push('its aim alone keeps a hunt alive after the grudge ran out');
    tickCombat(a); if(a.fightTarget===b) bad.push('the hunt goes on after the grudge ran out');
    // the arena's duel: a blow at the foe it assigned leaves no grudge; the same blow outside the arena does
    const blow=()=>{ for(let i=0;i<200;i++){ b.hp=Math.max(b.hp,20); if(strikeFoe(a,b,{})) return true; } return false; };
    calm(); a.combatContext='arena'; a.fightTarget=b; b.fightTarget=a;
    if(!blow()) bad.push('no blow struck in 200 tries');
    if(hasGrudge(b,a)) bad.push('a blow in an arena duel left a grudge');
    calm(); addGrudge(a,b,50); a.fightTarget=b;
    if(!blow()) bad.push('no blow struck in 200 tries');
    if(!hasGrudge(b,a)) bad.push('a blow outside the arena left no grudge');
    calm();
    // a foe behind a wall gets at nobody (canReach): Alberich in his walled hall put to flight every imp that came to dig into it, at Iota's dwarf
    // gate for 5000 ticks. A corridor with the imp at its end, a wall, the foe walled in behind it; once the wall is dug, the foe gets at the imp
    const g=state.grid, x0=3, y0=3;
    for(let y=y0;y<=y0+2;y++) for(let x=x0-1;x<=x0+11;x++) Object.assign(g[y][x], { type:'rock', room:null, lava:false });
    for(let x=x0;x<=x0+8;x++) g[y0+1][x].type='floor';
    g[y0+1][x0+10].type='floor';
    const imp=state.imps[0], foe=createHero('knight', x0+10, y0+1); state.creatures.push(foe);
    Object.assign(imp, { x:x0+8, y:y0+1, path:[], state:'idle', desperate:0 });
    if(canReach(foe, imp, 10)) bad.push('a foe behind a wall can get at an imp');
    tickCombat(imp); if(imp.state==='fleeing') bad.push('an imp runs from a foe behind a wall');
    g[y0+1][x0+9].type='floor';
    if(!canReach(foe, imp, 10)) bad.push('a foe beside a dug wall cannot get at the imp');
    // ... then the imp runs, and remembers where (TUNING.danger: it leaves the work there alone for a while, tests/desires.js)
    imp.scares=[]; tickCombat(imp);
    if(imp.state!=='fleeing' || !(imp.scares||[]).some(s=>s.x===x0+10&&s.y===y0+1)) bad.push('an imp that runs from a foe: '+imp.state+', remembers '+JSON.stringify(imp.scares));
    imp.scares=[];
    state.creatures=state.creatures.filter(c=>c!==foe);
    return { bad };
  });
  finish('hostility: grudges run out, the hunt with them; an arena duel leaves none; a foe behind a wall gets at nobody', errs, r.bad.join('; '));
  await browser.close();
})();
