// Saving and loading: a level saved and loaded again is the same level. Every creature, imp, tile and counter comes back as it was (the save of
// format 1 lost the life, level and gear of every kind it did not list); what points to another creature points to the same one again; the game
// plays on for a while without errors and without a life that is not a number. A save of format 1 still loads, its horde whole. Also: the cached rooms (computeRooms) match a fresh count.
// Usage: NODE_PATH=$(npm root -g) node tests/save.js
const { open, buildScene, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open();
  await p.click('#menuNew'); await p.waitForTimeout(500);
  await p.evaluate(buildScene);
  const r=await p.evaluate(async()=>{
    const out=[];
    // the first difference between two plain values, as a path (key order does not matter)
    const diff=(a,b,path)=>{
      if(a===b) return null;
      if(typeof a==='number'&&typeof b==='number'&&Number.isNaN(a)&&Number.isNaN(b)) return null;
      if(!a||!b||typeof a!=='object'||typeof b!=='object') return path+': '+JSON.stringify(a)+' / '+JSON.stringify(b);
      const ks=new Set(Object.keys(a).concat(Object.keys(b)));
      for(const k of ks){ const d=diff(a[k],b[k],path+'.'+k); if(d) return d; }
      return null;
    };
    const roomsOk=()=>{ const a=computeRooms(), b=computeRoomsRaw(); return a.length===b.length && a.every((r,i)=>r.type===b[i].type && r.tiles.length===b[i].tiles.length); };
    const lord=state.creatures.find(c=>c.kind==='dungeonlord'), ork=state.creatures.find(c=>c.kind==='ork');
    if(ork){ ork.level=4; ork.maxHp=statMaxHp(ork); ork.hp=ork.maxHp-3; }
    // a fight, so that creatures point at each other
    const hero=createHero('knight', ork.x+1, ork.y); state.creatures.push(hero);
    for(let i=0;i<40;i++) gameTick();
    if(!roomsOk()) out.push('cached rooms differ from a fresh count');
    const refs=state.creatures.filter(c=>c.fightTarget||c.chatPartner||c.aimFor).length;
    updateFog();       // (loading lights the fog again: what is in sight now counts as seen before the comparison too)
    const hen=Object.values(state.hatcheries)[0]; if(hen) hen.noCorpses=true; else out.push('the scene has no hatchery');       // (a room's own switch is saved with it)
    const before=JSON.parse(saveSnapshot()), stamp={ lordHp:lord&&lord.hp, lordInv:lord&&lord.inventory.length, orkHp:ork.hp, orkLevel:ork.level, orkInv:ork.inventory.length, n:state.creatures.length, imps:state.imps.length };
    await save(); const ok=await load();
    if(!ok){ out.push('load failed'); return { out }; }
    const after=JSON.parse(saveSnapshot());
    const d=diff(before,after,'save'); if(d) out.push('not the same after loading: '+d);
    // what points to a creature points to the very creature in the list again
    const ids=new Set(state.creatures);
    state.creatures.forEach(c=>['fightTarget','chatPartner','aimFor'].forEach(k=>{ if(c[k] && !ids.has(c[k]) && !state.imps.includes(c[k])) out.push(c.kind+'.'+k+' points to a copy, not the creature'); }));
    const l2=state.creatures.find(c=>c.kind==='dungeonlord'), o2=state.creatures.find(c=>c.id===ork.id);
    if(!o2) out.push('the ork is gone');
    else if(o2.hp!==stamp.orkHp||o2.level!==stamp.orkLevel||o2.inventory.length!==stamp.orkInv) out.push('the ork came back changed: hp '+o2.hp+' level '+o2.level+' gear '+o2.inventory.length);
    if(lord && (!l2||l2.hp!==stamp.lordHp||l2.inventory.length!==stamp.lordInv)) out.push('the Dungeon Lord came back changed');
    if(!roomsOk()) out.push('rooms after loading differ');
    for(let i=0;i<300;i++) gameTick();
    state.creatures.concat(state.imps).forEach(c=>{ if(typeof c.hp!=='number'||Number.isNaN(c.hp)) out.push(c.kind+' has life '+c.hp); });
    if(!roomsOk()) out.push('rooms after playing on differ');
    // a save of format 1 (before December 2026; its fields exactly as that save wrote them) still loads, and its horde keeps life, level and gear
    {
      const size2=localStorage.getItem(STORAGE_KEY).length;
      const o3=state.creatures.find(c=>c.kind==='ork'), want={ hp:o3&&o3.hp, level:o3&&o3.level, inv:o3&&o3.inventory.length };
      const payload={
        grid: state.grid.map(row=>row.map(t=>({
          type:t.type, lava:t.lava, crystal:t.crystal, crystalFloor:t.crystalFloor, castle:t.castle, gold:t.gold, gem:t.gem, gemRevealed:t.gemRevealed, ore:t.ore, goldPile:t.goldPile, orePile:t.orePile, marked:t.marked, room:t.room, queuedRoom:t.queuedRoom,
          owned:t.owned, reinforced:t.reinforced, natural:t.natural, discovered:t.discovered, seen:t.seen, seenGood:t.seenGood, goodRoom:t.goodRoom, wasGood:t.wasGood, enemy:t.enemy, lairOwner:t.lairOwner, fakeMarked:t.fakeMarked, relic:t.relic, site:t.site, dugBy:t.dugBy
        }))),
        imps: state.imps.map(i=>({id:i.id,x:i.x,y:i.y,carrying:i.carrying,name:i.name,flavor:i.flavor,hp:i.hp,maxHp:i.maxHp,level:i.level,scars:i.scars||0,xp:i.xp,baseHp:i.baseHp,baseStrength:i.baseStrength,baseDefense:i.baseDefense,baseDex:i.baseDex,baseSpeed:i.baseSpeed,baseTempo:i.baseTempo,luck:i.luck,loyalty:i.loyalty,kills:i.kills,goldEarned:i.goldEarned,inventory:i.inventory})),
        creatures: state.creatures.map(c=>({id:c.id,kind:c.kind,x:c.x,y:c.y,hp:c.hp,maxHp:c.maxHp,level:c.level,hunger:c.hunger,energy:c.energy,name:c.name,faction:c.faction,happiness:c.happiness,earnedWage:c.earnedWage,owedWages:c.owedWages,xp:c.xp,workLog:c.workLog,lastPayslip:c.lastPayslip,baseHp:c.baseHp,baseStrength:c.baseStrength,baseDefense:c.baseDefense,baseDex:c.baseDex,baseSpeed:c.baseSpeed,baseTempo:c.baseTempo,luck:c.luck,loyalty:c.loyalty,kills:c.kills,goldEarned:c.goldEarned,inventory:c.inventory,captive:c.captive,dormant:c.dormant,imprisoned:c.imprisoned,siteGuard:c.siteGuard,roam:c.roam,home:c.home,isBoss:c.isBoss})),
        gold: state.gold,
        impIdCounter,
        creatureIdCounter,
        chickenIdCounter,
        eventLog: state.eventLog,
        eventIdCounter,
        flySpawnTimer: state.flySpawnTimer,
        hatcheries: Object.fromEntries(Object.entries(state.hatcheries).map(([k,v])=>[k,{feedTimer:v.feedTimer, chickens:v.chickens, feed:v.feed}])),
        tickCount: state.tickCount,
        paydayTimer: state.paydayTimer,
        corpses: state.corpses,
        corpseIdCounter,
        libraryBooks: state.libraryBooks,
        warlockSpawnTimer: state.warlockSpawnTimer,
        allowCorpseFeeding: false,       // (the old switch for the whole dungeon: after loading each hatchery refuses corpses)
        looseItems: state.looseItems,
        researchExhaustedLogged: state.researchExhaustedLogged,
        ore: state.ore,
        iron: state.iron,
        storageFilters: state.storageFilters, banners: state.banners||null, kindsSeen: state.kindsSeen||{}, sites: state.sites||[], studies: state.studies||{}, taverns: state.taverns||{}, baths: state.baths||{}, prisonFed: state.prisonFed||{},
        smelters: state.smelters,
        forges: state.forges,
        beetleSpawnTimer: state.beetleSpawnTimer,
        houndSpawnTimer: state.houndSpawnTimer,
        war: state.war
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      if(!await load()) out.push('a save of format 1 did not load');
      else { const o4=state.creatures.find(c=>o3&&c.id===o3.id);
        if(!o4 || o4.hp!==want.hp || o4.level!==want.level || o4.inventory.length!==want.inv) out.push('format 1: the ork came back as hp '+(o4&&o4.hp)+' level '+(o4&&o4.level));
        const hs=Object.values(state.hatcheries); if(!hs.length || hs.some(h=>!h.noCorpses)) out.push('format 1: the old corpse switch did not carry over to the hatcheries ('+hs.length+')');
        for(let i=0;i<100;i++) gameTick();
        state.creatures.forEach(c=>{ if(typeof c.hp!=='number'||Number.isNaN(c.hp)) out.push('format 1: '+c.kind+' has life '+c.hp); }); }
      return { out:[...new Set(out)], refs, size:size2, stamp };
    }
  });
  console.log('  '+JSON.stringify({ refs:r.refs, size:r.size, stamp:r.stamp }));
  finish('saving and loading a level', errs, r.out.length?r.out.join('; '):'');
  await browser.close();
})();
