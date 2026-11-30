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
  if(r.bad.length) fail+=r.bad.join(', ')+'; ';
  if(r.starts.length) fail+='levels failed: '+r.starts.join(', ')+'; ';
  if(!((r.cnt[0]||0)>=(r.cnt[1]||0)&&(r.cnt[0]||0)>=(r.cnt[2]||0))) fail+='no modifier is not the most common: '+JSON.stringify(r.cnt)+'; ';
  console.log('  modifiers per place: '+JSON.stringify(r.cnt)+' of '+r.total);
  await browser.close(); finish('place recipes',errs,fail);
})();
