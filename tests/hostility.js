// Hostility (game/03-combat.js): a grudge makes two of one side foes, and only while it lasts; a hunt ends with its grudge (an aim alone keeps
// nothing alive: an ork hunted an imp through the dungeon for good); a blow in an arena duel leaves no grudge (the duel went on outside the arena),
// a blow outside it does. A foe behind a wall gets at nobody: an imp digging at the wall does not run from it.
// The help call (docs/kampfsystem.md, "Das Kampf-Ökosystem"): who is struck at or runs calls; a fighter of its side in earshot takes the attacker
// though it does not see it, an assassin keeps to its own prey; a few answer at most; a call is heard for a while and so far; a brawl among one's
// own calls nobody; the call is saved with the level.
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
    if(!(state.helpCalls||[]).some(k=>k.caller===imp && k.foe===foe)) bad.push('an imp that runs from a foe does not call for help');
    imp.scares=[];
    state.creatures=state.creatures.filter(c=>c!==foe);
    // the help call: a corridor of nobody's ground, the knight at its west end beside the imp, an ork 11 tiles east (it does not see the knight)
    const y1=8;
    for(let y=y1-1;y<=y1+1;y++) for(let x=2;x<=24;x++) Object.assign(g[y][x], { type:'rock', room:null, lava:false, owned:false });
    for(let x=3;x<=23;x++) g[y1][x].type='floor';
    const knight=createHero('knight', 3, y1), ork=createHorde('ork', 15, y1), killer=Object.keys(SPECIES).find(k=>HORDE_KINDS.has(k)&&SPECIES[k].style==='assassin');
    const sly=createHorde(killer, 14, y1), others=[20,21,22].map(x=>createHorde('ork', x, y1));
    state.creatures.push(knight, ork, sly, ...others);
    Object.assign(imp, { x:4, y:y1, path:[], state:'idle' });
    [knight, ork, sly, ...others].forEach(c=>{ c.fightTarget=null; c.grudges={}; c.path=[]; });
    state.helpCalls=[];
    if(pickFightTarget(ork)===knight) bad.push('the ork sees the knight without a call (the test needs it not to)');
    const hp=imp.hp; imp.hp=999; resolveAttack(knight, imp, null); imp.hp=hp;
    const call=(state.helpCalls||[]).find(k=>k.caller===imp);
    if(!call || call.foe!==knight || call.side!=='evil') bad.push('a blow at an imp makes no call: '+JSON.stringify((state.helpCalls||[]).map(k=>[k.side,k.x,k.y])));
    else {
      if(pickFightTarget(ork)!==knight) bad.push('a fighter in earshot does not answer the call');
      if(pickFightTarget(sly)===knight) bad.push('an assassin ('+killer+') answers the call');
      // a hero answers as well as its keep is coordinated (AI_PROFILES in keep.js), a creature of the horde in full
      const keep=state.keep; state.keep=Object.assign({}, keep, { profile:Object.assign({}, keep&&keep.profile, { coordination:0.5 }) });
      if(helpAnswer(knight)!==TUNING.help.answer.fighter*0.5 || helpAnswer(ork)!==TUNING.help.answer.fighter) bad.push('the answer to a call: a knight of a keep coordinated by half '+helpAnswer(knight)+', an ork '+helpAnswer(ork));
      state.keep=keep;
      others.forEach(o=>{ o.fightTarget=knight; });
      if(pickFightTarget(ork)===knight) bad.push('more than '+TUNING.help.most+' answer one call');
      others.forEach(o=>{ o.fightTarget=null; });
      ork.x=17; if(pickFightTarget(ork)===knight) bad.push('a call is heard beyond '+TUNING.help.radius+' tiles'); ork.x=15;
      const t0=call.t; call.t=state.tickCount-TUNING.help.ticks-1;
      if(pickFightTarget(ork)===knight) bad.push('a call is still heard after '+TUNING.help.ticks+' ticks');
      call.t=t0; helpCall(imp, knight); if(state.helpCalls.length!==1 || call.t!==t0) bad.push('a call is made anew at once');
      helpCall(ork, others[0]); if(state.helpCalls.length!==1) bad.push('a brawl among one\'s own makes a call');
      const saved=JSON.parse(saveSnapshot()).state.helpCalls;
      if(!saved || !saved[0] || !saved[0].foe || saved[0].foe.$ref!=='c' || saved[0].foe.id!==knight.id) bad.push('the call is not saved with the level: '+JSON.stringify(saved));
    }
    state.creatures=state.creatures.filter(c=>![knight, ork, sly, ...others].includes(c)); state.helpCalls=[];
    return { bad };
  });
  finish('hostility: grudges run out, the hunt with them; an arena duel leaves none; a foe behind a wall gets at nobody; the help call is answered', errs, r.bad.join('; '));
  await browser.close();
})();
