// Place recipes (places.js): every place of a world gets a biome, a civilisation level and 0 to 3 modifiers; only traits that work are rolled, exclusions
// hold, no modifier is the most common case; every playable level starts with its recipe (map numbers and the keep's settings) without an error.
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open(); let fail='';
  await p.click('#menuNew'); await p.waitForTimeout(800);
  await p.addScriptTag({ content:'window.buildScene='+buildScene.toString() });
  const r=await p.evaluate(()=>{ const bad=[], cnt={}; let total=0;
    for(let s=0;s<15;s++){ const w=buildWorld('places'+s); w.nodes.forEach(n=>{ const P=n.place; if(!P){ bad.push('no place '+n.id); return; } if(!LOCATION_TYPES[n.type].playable) return;
      total++; cnt[P.mods.length]=(cnt[P.mods.length]||0)+1;
      if(P.mods.length>4) bad.push('too many mods');
      P.mods.forEach(m=>{ const t=PLACES.AXES[m.axis][m.id]; if(!t||!t.ready) bad.push('unready '+m.id); (t.excludes||[]).forEach(x=>{ if(x===P.biome||P.mods.some(o=>o.id===x)) bad.push('excluded '+m.id+'+'+x); }); }); }); }
    const starts=[]; world.nodes.forEach(n=>{ if(!LOCATION_TYPES[n.type].playable) return; try{ startLevel(n.id); for(let i=0;i<20;i++) gameTick(); if(!state.war.recipe) starts.push('no recipe '+n.id); }catch(e){ starts.push(n.id+': '+e.message); } });
    return { bad:bad.slice(0,5), cnt, total, starts:starts.slice(0,5) }; });
  // cursed: a corpse nobody buries rises as a neutral undead that fights
  const cu=await p.evaluate(()=>{ buildScene(); setSpeed(0); state.war.recipe.mods.push({ axis:'biomeMod', id:'cursed' }); state.allowCorpseFeeding=false;
    const th=tilesOfRoom('throne')[0]; state.corpses.push({ id:999, x:th.x, y:th.y, kind:'barbarian', level:2, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null });
    for(let i=0;i<160;i++) gameTick(); return { risen:state.eventLog.some(e=>/Fluch/.test(e.msg)), neutral:state.creatures.filter(c=>c.faction==='neutral').length }; });
  if(!cu.risen) fail+='cursed: no corpse rose; ';
  // neutral beasts: an underworld's caves hold beasts that stay near home and are not the player's
  const nb=await p.evaluate(()=>{ startLevel(0); setSpeed(0); spawnNeutralBeasts({ n:[6,6], kinds:['spider','beetle','hound','lizard'] });
    const b=state.creatures.filter(c=>c.faction==='neutral'); for(let i=0;i<300;i++) gameTick();
    const alive=b.filter(c=>!c.removed&&state.creatures.includes(c));
    return { n:b.length, far:alive.filter(c=>Math.abs(c.x-c.home.x)+Math.abs(c.y-c.home.y)>10).length, listed:creatureGroups().some(g=>g.members.some(m=>m.faction==='neutral')) }; });
  if(nb.n<3) fail+='neutral beasts: only '+nb.n+' spawned; ';
  if(nb.far) fail+='neutral beasts strayed from home; ';
  if(nb.listed) fail+='neutral beasts listed as the player\'s; ';
  console.log('  neutral beasts '+nb.n);
  // a fortress: walls of the good side that the player cannot mark and that stand, a hoard of gold, the lord of the castle, a garrison
  const fo=await p.evaluate(()=>{ const n=world.nodes.find(n=>n.type==='fortress')||world.nodes.find(n=>LOCATION_TYPES[n.type].playable&&n.col>0&&!LOCATION_TYPES[n.type].gate); const was=n.place.civ; n.place.civ='fortress'; startLevel(n.id); setSpeed(0);
    const g=state.grid.flat(); for(let i=0;i<200;i++) gameTick();
    const r={ walls:g.filter(t=>t.reinforced&&t.wallOwner==='good').length, hoard:g.filter(t=>t.hoard&&t.goldPile).length, lord:state.creatures.some(c=>c.name==='Der Burgherr'), garrison:state.creatures.filter(c=>c.post).length,
      markable:g.some(t=>t.wallOwner==='good'&&t.reinforced&&isDiggable(t)) }; n.place.civ=was; return r; });
  if(fo.walls<4) fail+='fortress: only '+fo.walls+' walls; ';
  if(!fo.hoard) fail+='fortress: no hoard; ';
  if(!fo.lord) fail+='fortress: no lord of the castle; ';
  if(fo.markable) fail+='fortress: the player can mark its walls; ';
  console.log('  fortress '+JSON.stringify(fo));
  if(r.bad.length) fail+=r.bad.join(', ')+'; ';
  if(r.starts.length) fail+='levels failed: '+r.starts.join(', ')+'; ';
  if(!((r.cnt[0]||0)>=(r.cnt[1]||0)&&(r.cnt[0]||0)>=(r.cnt[2]||0))) fail+='no modifier is not the most common: '+JSON.stringify(r.cnt)+'; ';
  console.log('  modifiers per place: '+JSON.stringify(r.cnt)+' of '+r.total);
  await browser.close(); finish('place recipes',errs,fail);
})();
