// Hostility (game/03-combat.js): a grudge makes two of one side foes, and only while it lasts; a hunt ends with its grudge (an aim alone keeps
// nothing alive: an ork hunted an imp through the dungeon for good); a blow in an arena duel leaves no grudge (the duel went on outside the arena),
// a blow outside it does.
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
    return { bad };
  });
  finish('hostility: grudges run out, the hunt with them; an arena duel leaves none', errs, r.bad.join('; '));
  await browser.close();
})();
