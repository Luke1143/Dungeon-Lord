// The beasts' own ways (game/13-creature-ai.js, the point 'beast' of the desires): a spider that would like to eat hunts a fly of the dungeon and
// eats it (the eaten fly is not ticked again); a full one lurks in a dark corner (a corridor's corner or dead end); a beast claiming its bed stays
// at it; a lizard keeps beside water, the brood beside lava and close to its pack; a laid table in the tavern is for the horde, not for beasts.
// Usage: NODE_PATH=$(npm root -g) node tests/beasts.js
const { open, buildScene, extendToTown, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(400);
  const at=await p.evaluate(buildScene); await p.evaluate(extendToTown, at);
  const r=await p.evaluate(at=>{
    setSpeed(0); const bad=[], g=state.grid;
    const free=c=>{ c.state='wandering'; c.path=[]; c.fightTarget=null; };
    const walk=(x,y)=>{ for(let d=0;d<12;d++) for(const [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d]]) if(g[y+dy]&&g[y+dy][x+dx]&&isWalkable(x+dx,y+dy)&&!tileOccupied(x+dx,y+dy,null)) return { x:x+dx, y:y+dy }; return null; };
    const put=(c,x,y)=>{ const q=walk(x,y); c.x=q.x; c.y=q.y; free(c); return c; };
    state.creatures.filter(c=>c.faction==='evil' && c.category==='beast').forEach(c=>{ c.x=at.x; c.y=at.y-1; free(c); });       // (the scene's own beasts out of the way)
    state.creatures=state.creatures.filter(c=>c.kind!=='fly');       // (and its flies: a spider would hunt them, December 2026: with the home band two flew in the scene)
    // the spider, a little hungry, hunts a fly a few tiles off and eats it (only the spider moves here)
    const sp=put(createHorde('spider',at.x-8,at.y),at.x-8,at.y); state.creatures.push(sp);
    const fly=put(createFly(at.x-3,at.y),at.x-3,at.y); state.creatures.push(fly);
    sp.hunger=60; sp.energy=ENERGY_MAX; const d=decide(sp,'beast');
    if(d!=='hunt' || sp.state!=='stalking' || sp.prey!==fly.id) bad.push('a hungry spider near a fly: '+d+', '+sp.state+' ('+whyLine(sp)+')');
    else { let h0=sp.hunger; for(let i=0;i<200 && sp.state==='stalking';i++){ h0=sp.hunger; state.tickCount++; tickHound(sp); }
      if(state.creatures.includes(fly) || !fly.removed) bad.push('the fly was not caught ('+sp.state+')');
      else if(sp.hunger<Math.min(HUNGER_MAX,h0-1+FLY_MEAL) || sp.hunger>Math.min(HUNGER_MAX,h0+FLY_MEAL)) bad.push('the caught fly filled the spider from '+h0+' to '+sp.hunger+', not by '+FLY_MEAL); }       // (its hunger may fall by one in the same tick)
    // the eaten fly is not ticked again in the tick it was caught (the loop runs over a copy of the list: a fly caught while claiming its bed claimed
    // it once more, for nobody)
    if(fly.removed){ const x0=fly.x, y0=fly.y, st=fly.state; fly.path=[{ x:Math.round(fly.x)+1, y:Math.round(fly.y) }]; tickCreature(fly);
      if(fly.x!==x0 || fly.y!==y0 || fly.state!==st) bad.push('an eaten fly was ticked once more'); }
    // a fly in the hand, or one the player is in, is not hunted
    { const f2=put(createFly(at.x-5,at.y),at.x-5,at.y); state.creatures.push(f2); f2.held=true; free(sp); sp.hunger=60;
      if(findHunt(sp)) bad.push('a spider hunts a fly in the hand'); f2.held=false; state.creatures=state.creatures.filter(o=>o!==f2); }
    // full, it lurks in a dark corner (the scene's corridor is three wide and opens into its rooms, so it has hardly a corner: an alcove is dug off it)
    const alcove=(()=>{ for(let x=at.x-6;x<=at.x+6;x++) for(const s of [-1,1]){ const t=g[at.y+s][x], y=at.y+2*s, o=g[y]&&g[y][x], wall=(x,y)=>!g[y]||!g[y][x]||!isWalkable(x,y);
        if(t.type!=='floor' || t.room || !o || o.type!=='rock' || o.room || !wall(x,y+s) || !(wall(x-1,y)||wall(x+1,y))) continue;
        Object.assign(o,{ type:'floor', owned:true, owner:'evil', natural:false, gold:false, ore:false, gem:false, discovered:true, seen:true }); return { x, y }; } return null; })();
    if(!alcove || !isNook(alcove.x,alcove.y)) bad.push('no alcove to dig off the corridor');
    { free(sp); sp.hunger=HUNGER_MAX; const d2=decide(sp,'beast');
      if(d2!=='lurk') bad.push('a full spider: '+d2+' ('+whyLine(sp)+')');
      else { for(let i=0;i<300 && sp.state==='goingToLurk';i++) tickBeastDeed(sp);
        if(sp.state!=='lurking' || !isNook(Math.round(sp.x),Math.round(sp.y))) bad.push('the spider does not lurk in a corner ('+sp.state+' at '+sp.x+','+sp.y+')');
        for(let i=0;i<LURK_TICKS_MAX+1 && sp.state==='lurking';i++) tickBeastDeed(sp);
        if(sp.state!=='wandering') bad.push('the lurking does not end'); } }
    // a beast claiming its bed stays at it until the bed is its own (a blow that did not land used to hand the tick to the beast's own ways: it went
    // lurking or roaming, and a spider that had found its corner never slept)
    { const s2=createHorde('spider',at.x,at.y); state.creatures.push(s2); s2.hunger=HUNGER_MAX; s2.energy=ENERGY_MAX;
      const bed=computeRooms().filter(r=>r.type==='dormitory').flatMap(r=>r.tiles).find(t=>isValidLairSpot(t.x,t.y) && !g[t.y][t.x].lairOwner && !tileOccupied(t.x,t.y,null));
      if(!bed) bad.push('no free bed in the dormitories');
      else { Object.assign(s2,{ x:bed.x, y:bed.y, state:'claimingLair', lairTargetTile:{ x:bed.x, y:bed.y }, path:[], claimProgress:0 }); let off=null;
        for(let i=0;i<LAIR_CLAIM_TICKS*20 && !s2.lairTile;i++){ state.tickCount++; tickHound(s2); if(!s2.lairTile && (s2.state!=='claimingLair' || Math.round(s2.x)!==bed.x || Math.round(s2.y)!==bed.y)){ off=s2.state+' at '+s2.x+','+s2.y; break; } }
        if(off) bad.push('a spider claiming its bed went off ('+off+')'); else if(!s2.lairTile || g[bed.y][bed.x].lairOwner!==s2.id) bad.push('the spider did not get its bed'); }
      state.creatures=state.creatures.filter(o=>o!==s2); if(bed && g[bed.y][bed.x].lairOwner===s2.id) g[bed.y][bed.x].lairOwner=null; }
    // a pool of water and one of lava by the corridor: the lizard walks to the water's edge, the brood to the lava's
    const pool=(x0,y0,lava)=>{ for(let y=y0;y<y0+2;y++) for(let x=x0;x<x0+3;x++){ const q=g[y]&&g[y][x]; if(q && q.type==='rock' && !q.room){ q.type='water'; q.lava=!!lava; } } };
    pool(at.x-4,at.y-3,false); pool(at.x+3,at.y+2,true);
    const beside=(c,test)=>{ const e=c.path.length ? c.path[c.path.length-1] : { x:Math.round(c.x), y:Math.round(c.y) }; return neighbors(e.x,e.y).some(([x,y])=>test(g[y][x])); };
    const lz=put(createHorde('lizard',at.x,at.y),at.x,at.y); state.creatures.push(lz);
    if(decide(lz,'beast')!=='home' || !beside(lz,t=>t.type==='water'&&!t.lava)) bad.push('the lizard does not keep to the water ('+whyLine(lz)+')');
    const b1=put(createHorde('brood',at.x+2,at.y),at.x+2,at.y); state.creatures.push(b1);
    if(decide(b1,'beast')!=='home' || !beside(b1,t=>t.type==='water'&&t.lava)) bad.push('the brood alone does not keep to the lava ('+whyLine(b1)+')');
    // the pack: a brood far from the other goes to it
    const b2=put(createHorde('brood',at.x+14,at.y),at.x+14,at.y); state.creatures.push(b2); free(b1);
    if(decide(b2,'beast')!=='pack') bad.push('a brood far from its pack: '+(b2._why&&b2._why.deed)+' ('+whyLine(b2)+')');
    else { const e=b2.path[b2.path.length-1]; if(Math.abs(e.x-b1.x)+Math.abs(e.y-b1.y)>2) bad.push('the brood does not go to its pack'); }
    // a laid table is for the horde: an ork finds it, a hungry beast does not
    { const room=computeRooms().find(r=>r.type==='tavern'), t=room && tavernLayout(room).tables[0];
      if(!t) bad.push('no tavern table in the town');
      else { tavernOf(room).meals[t.x+','+t.y]=true; const ork=state.creatures.find(c=>c.kind==='ork'); TUNING.memory.on=false;
        if(!MEASURED.meal.find(ork)) bad.push('an ork finds no laid table');
        if(MEASURED.meal.find(lz)) bad.push('a lizard sits down at a laid table');
        TUNING.memory.on=true; delete tavernOf(room).meals[t.x+','+t.y]; } }
    return { bad };
  }, at);
  finish('beasts: the spider hunts and lurks, the lizard and the brood keep to their ground', errs, r.bad.join('; '));
  await browser.close();
})();
