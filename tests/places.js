// Place recipes (places.js): every place of a world gets a biome, a civilisation level and 0 to 3 modifiers; only traits that work are rolled, exclusions
// hold, no modifier is the most common case; every playable level starts with its recipe (map numbers and the keep's settings) without an error.
// The bosses keep to their realm and the Dungeon Lord to his throne.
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
    const starts=[]; world.nodes.forEach(n=>{ if(!LOCATION_TYPES[n.type].playable) return; try{ startLevel(n.id); for(let i=0;i<20;i++) gameTick(); if(!state.war.recipe) starts.push('no recipe '+n.id); }catch(e){ starts.push(n.id+': '+e.message+' @ '+(e.stack||'').split('\n').slice(1,7).join(' < ')); } });
    return { bad:bad.slice(0,5), cnt, total, starts:starts.slice(0,5) }; });
  // cursed: a corpse nobody buries rises as a neutral undead that fights
  const cu=await p.evaluate(()=>{ buildScene(); setSpeed(0); state.war.recipe.mods.push({ axis:'biomeMod', id:'cursed' }); tickHatcheries(); Object.values(state.hatcheries).forEach(h=>{ h.noCorpses=true; });       // (nowhere to take it)
    const th=tilesOfRoom('throne')[0]; state.corpses.push({ id:999, x:th.x, y:th.y, kind:'barbarian', level:2, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null });
    for(let i=0;i<160;i++) gameTick(); return { risen:state.eventLog.some(e=>/Fluch/.test(e.msg)), neutral:state.creatures.filter(c=>c.faction==='neutral').length }; });
  if(!cu.risen) fail+='cursed: no corpse rose; ';
  // ... unless an imp carries it off in time: to the chickens (its job 'corpse'; until December 2026 the imp walked to the corpse and stood there)
  const cf=await p.evaluate(()=>{ buildScene(); state.war.recipe.mods.push({ axis:'biomeMod', id:'cursed' });
    const imp=state.imps[0], ix=Math.round(imp.x), iy=Math.round(imp.y); resetImp(imp);
    const spot=[[2,0],[-2,0],[0,2],[0,-2],[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({ x:ix+dx, y:iy+dy })).find(s=>isWalkable(s.x,s.y));
    const co={ id:998, x:spot.x, y:spot.y, kind:'barbarian', level:2, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null }; state.corpses.push(co);
    const J=IMP_JOBS.find(j=>j.id==='corpse'), job=J.find(imp); if(job) J.start(imp,job);       // (the job itself; which work goes first is the desires' and tools/tune.js's)
    let carried=false; for(let i=0;i<160;i++){ gameTick(); if(state.imps.some(m=>m.carryingCorpse===co)) carried=true; }
    return { hatcheries:Object.keys(state.hatcheries).length, carried, left:state.corpses.includes(co)||state.imps.some(m=>m.carryingCorpse===co), risen:state.creatures.some(c=>c.faction==='neutral') }; });
  if(!cf.carried||cf.left||cf.risen) fail+=`cursed: a corpse beside an imp: carried ${cf.carried}, still there ${cf.left}, risen ${cf.risen} (hatcheries ${cf.hatcheries}); `;
  // ... to a hatchery only if it takes corpses: the switch in its panel (until December 2026 one box for the whole dungeon under the map, and with it
  // off the imps carried no corpse anywhere, not even to a graveyard)
  const sw=await p.evaluate(()=>{ buildScene(); setSpeed(0); tickHatcheries(); const room=roomsOfType('hatchery')[0], a=roomAnchor(room), h=state.hatcheries[hatcheryKey(a.x,a.y)];
    highlightRoomAt(state.grid[a.y][a.x], a.x, a.y);
    const panel=document.getElementById('storagePanel'), box=panel.querySelector('input[type=checkbox]'), shown=!!box && !panel.hidden && box.checked;
    if(!box) return { shown };
    const imp=state.imps[0], ix=Math.round(imp.x), iy=Math.round(imp.y); resetImp(imp);
    const spot=[[2,0],[-2,0],[0,2],[0,-2],[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({ x:ix+dx, y:iy+dy })).find(s=>isWalkable(s.x,s.y));
    state.corpses.push({ id:997, x:spot.x, y:spot.y, kind:'barbarian', level:2, decayTimer:CORPSE_DECAY_TICKS, reservedBy:null });
    box.click(); const off=h.noCorpses===true, job=!!findCorpseHaulJob(imp);
    box.click(); const on=!h.noCorpses, job2=!!findCorpseHaulJob(imp);
    return { shown, off, job, on, job2, hatcheries:Object.keys(state.hatcheries).length }; });
  if(!sw.shown||!sw.off||sw.job||!sw.on||!sw.job2) fail+=`hatchery switch: shown ${sw.shown}, off ${sw.off}, a corpse job with nowhere to go ${sw.job}, on again ${sw.on}, a job then ${sw.job2} (hatcheries ${sw.hatcheries}); `;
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
  // sites (placeholders): hidden chambers with what their trait gives; prisoners join once freed, the dragon wakes when one comes close, a relic is claimed
  const si=await p.evaluate(()=>{ startLevel(0); setSpeed(0); state.creatures=state.creatures.filter(c=>c.faction!=='neutral'); const before=state.looseItems.length;
    const specs=['library','armory','dungeon','crypt','ruin','dragon'].map(id=>{ const t=PLACES.CIV_MODS[id]||PLACES.SPECIALS[id]; return Object.assign({ id, label:t.label },t.site); });
    placeSites(specs); const g=state.grid.flat(), sites=state.sites.length;
    const hidden=state.sites.every(s=>isHidden(s.x0,s.y0)), items=state.looseItems.length-before;
    const caps=state.creatures.filter(c=>c.captive), guards=state.creatures.filter(c=>c.siteGuard), drake=state.creatures.find(c=>c.dormant);
    const r={ sites, hidden, items, gold:g.filter(t=>t.site&&t.goldPile).length, captives:caps.length, guards:guards.length, guardsNeutral:guards.every(c=>c.faction==='neutral'), dragon:!!drake };
    // free a prisoner: its guards gone, an imp beside it
    const cap=caps[0]; if(cap){ state.creatures=state.creatures.filter(c=>c.siteGuard!==cap.captive); const imp=state.imps[0]; imp.x=cap.x+1; imp.y=cap.y; imp.path=[]; for(let i=0;i<6;i++){ state.tickCount++; tickCaptive(cap); } r.freed=factionOf(cap)==='evil'; }
    // wake the dragon: not from two tiles away (the gold at its chamber's rim can be taken quietly; user, December 2026), only right beside it
    if(drake){ for(let i=0;i<20;i++) tickNeutral(drake); r.slept=drake.dormant; const o=state.creatures.find(c=>factionOf(c)==='evil'&&c.kind!=='dungeonlord')||state.imps[1];
      o.x=drake.x+2; o.y=drake.y; tickNeutral(drake); r.sleptNear=drake.dormant; o.x=drake.x+1; tickNeutral(drake); r.woke=!drake.dormant; }
    // claim the relic
    const rt=g.find(t=>t.relic); if(rt){ const y=state.grid.findIndex(row=>row.includes(rt)), x=state.grid[y].indexOf(rt); rt.discovered=true; rt.owned=true; claimRelic(rt,x,y); r.relics=(state.war.relics||[]).length; }
    tickSites(); return r; });
  if(si.sites<5) fail+='sites: only '+si.sites+' placed; ';
  if(!si.hidden) fail+='sites: a chamber is not hidden; ';
  if(si.items<5) fail+='sites: no scrolls or gear; ';
  if(!si.gold) fail+='sites: no gold; ';
  if(!si.captives||!si.freed) fail+='sites: no prisoner or not freed; ';
  if(!si.guards||!si.guardsNeutral) fail+='sites: guards missing or not neutral; ';
  if(!si.dragon||!si.slept||!si.woke) fail+='sites: the dragon did not sleep and wake; ';
  if(si.dragon&&!si.sleptNear) fail+='sites: the dragon woke with one two tiles away (only one beside it wakes it); ';
  if(!si.relics) fail+='sites: no relic claimed; ';
  console.log('  sites '+JSON.stringify(si));
  // the first place is plain (no modifiers, little water) and every level has gold near the throne
  const st=await p.evaluate(()=>{ const out={ vanilla:true, gold:[] }; for(let s=0;s<3;s++){ world=buildWorld('start'+s); campaign.seed='start'+s;
      world.nodes.filter(n=>n.col===0&&LOCATION_TYPES[n.type].playable).forEach(n=>{ if(!n.place.vanilla||n.place.mods.length) out.vanilla=false; });
      startLevel(0); let gold=0; for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){ const t=state.grid[y][x]; if(t.type==='rock'&&t.gold&&Math.abs(x-throneAt.x)+Math.abs(y-throneAt.y)<=12) gold++; } out.gold.push(gold); }
    return out; });
  // the entrance lies where the throne reaches it by digging alone (autoplay, December 2026: beyond water, lava, bedrock or diamonds nobody could ever
  // claim it, and the warlock who would bring the bridge comes through it); every playable place of two worlds (Alpha had a gate locked so).
  // A gate and the capital have their boss, and the throne reaches him by digging and bridging (Alpha's capital found no place for the hall
  // among its caves and lakes: no Herakles, and the level could not be won, December 2026).
  // The home band (user, December 2026: one dug quickly into a big cave that joined the own dungeon to the foe's): round the throne a ring of solid
  // rock where no cave, tunnel, river, lake, lava or hidden chamber opens; the entrance lies inside it, the bosses beyond it; the first place has no water.
  // The wild's beasts and the guards of hidden chambers live beyond it too, and no chamber lies beside the entrance (Beta Thornham, December 2026: a
  // chamber's barbarians beside the entrance, the imps fled from them, and no creature ever came)
  const reach=await p.evaluate(()=>{ const bad=[], boss=[], band={ open:[], entrance:[], boss:[], water:[], wild:[] }; let n=0, bosses=0, last=null;
    const make=makeHomeBand; window.makeHomeBand=a=>(last=make(a));
    try{
    for(const seed of ['Alpha','Delta']){ newCampaign(seed);
      for(const node of world.nodes.filter(nd=>LOCATION_TYPES[nd.type].playable)){ newCampaign(seed); last=null; startLevel(node.id); n++;
        const g=state.grid, W=WORLD_COLS, H=WORLD_ROWS, name=seed+' '+node.name;
        const fx=throneAt.x!==2, fy=throneAt.y!==2, zone=(x,y)=>last?last[(fy?H-1-y:y)*W+(fx?W-1-x:x)]:-1;       // (1 the band, 2 the home, 0 the world)
        let open=0, ent=0, water=0;
        for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const t=g[y][x], z=zone(x,y);
          if(z===1&&t.type!=='rock'&&t.type!=='bedrock') open++;
          if(t.room==='entrance'&&z!==2) ent++;
          if(t.type==='water'&&!t.lava) water++; }
        if(open||!last) band.open.push(name+(last?' '+open:' (no band)'));
        if(ent) band.entrance.push(name);
        if(node.col===0&&water) band.water.push(name+' '+water);
        if(LOCATION_TYPES[node.type].goals){ const b=state.creatures.find(c=>c.isBoss&&c.faction==='good'); if(b&&zone(b.x,b.y)!==0) band.boss.push(name+': '+b.name); }
        state.creatures.forEach(c=>{ if(!c.removed&&factionOf(c)==='neutral'&&zone(Math.round(c.x),Math.round(c.y))!==0) band.wild.push(name+': '+c.kind); });
        const e0=tilesOfRoom('entrance')[0];
        (state.sites||[]).forEach(st=>{ if(e0&&Math.abs(st.x0+st.w/2-e0.x)+Math.abs(st.y0+st.h/2-e0.y)<10) band.wild.push(name+': chamber '+st.id+' beside the entrance'); });
        const flood=wet=>{ const seen=new Uint8Array(W*H), q=[throneAt.x+throneAt.y*W]; seen[q[0]]=1;
          while(q.length){ const i=q.pop(), x=i%W, y=(i-x)/W;
            for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){ if(nx<1||ny<1||nx>=W-1||ny>=H-1) continue; const j=ny*W+nx, t=g[ny][nx];
              if(seen[j]||(t.type==='water'&&!wet)||t.type==='bedrock'||t.gem) continue; seen[j]=1; q.push(j); } }
          return seen; };
        const dry=flood(false); let ok=false;
        for(let y=0;y<H&&!ok;y++) for(let x=0;x<W;x++) if(dry[y*W+x]&&g[y][x].room==='entrance'){ ok=true; break; }
        if(!ok) bad.push(seed+' '+node.name);
        if(LOCATION_TYPES[node.type].goals){ const b=state.creatures.find(c=>c.isBoss&&c.faction==='good'); bosses++;
          if(!b) boss.push(seed+' '+node.name+': no boss'); else if(!flood(true)[b.y*W+b.x]) boss.push(seed+' '+node.name+': '+b.name+' out of reach'); } } }
    } finally { window.makeHomeBand=make; }
    return { n, bad, boss, bosses, band }; });
  if(!reach.n||reach.bad.length) fail+='an entrance the throne cannot reach by digging: '+reach.bad.join(', ')+'; ';
  if(!reach.bosses||reach.boss.length) fail+='gates and capital: '+reach.boss.join(', ')+'; ';
  console.log('  entrance in reach: '+(reach.n-reach.bad.length)+' of '+reach.n+' places; bosses in reach '+(reach.bosses-reach.boss.length)+' of '+reach.bosses);
  const hb=reach.band;
  if(hb.open.length) fail+='the home band is open (or missing): '+hb.open.join(', ')+'; ';
  if(hb.entrance.length) fail+='an entrance outside the home: '+hb.entrance.join(', ')+'; ';
  if(hb.boss.length) fail+='a boss inside the home band: '+hb.boss.join(', ')+'; ';
  if(hb.water.length) fail+='water on the first place: '+hb.water.join(', ')+'; ';
  if(hb.wild.length) fail+='the wild inside the home band: '+hb.wild.join(', ')+'; ';
  console.log('  home band: '+reach.n+' places, open in it '+hb.open.length+', entrance outside the home '+hb.entrance.length+', bosses inside '+hb.boss.length+', water on the first place '+hb.water.length+', the wild inside '+hb.wild.length);
  // a boss keeps to its realm (BOSS_REALM tiles around its home; the run measurement, December 2026: Alberich followed one foe 50 tiles to the
  // throne, Oberon alerted by a cut root and Artus alerted by his own war cry hunted through the whole map, and each sank down at the throne:
  // the gate was won without a fight). On a corridor out of its hall with a foe of the player held in place: a foe close by draws it out, but
  // it does not follow it past its realm; alerted, it leaves a foe beyond its realm alone and goes home, and hunts one inside it; Artus's war
  // cry speeds his knights and alerts nobody
  const realm=await p.evaluate(()=>{ const out=[];
    newCampaign('Alpha');
    for(const node of world.nodes.filter(n=>LOCATION_TYPES[n.type].goals)){ newCampaign('Alpha'); startLevel(node.id); setSpeed(0);
      const boss=state.creatures.find(c=>c.isBoss&&c.faction==='good'), g=state.grid, hx=boss.home.x, hy=boss.home.y, dir=hx<WORLD_COLS/2?1:-1, far=BOSS_REALM+6;
      for(let k=1;k<=far+1;k++) Object.assign(g[hy][hx+dir*k], { type:'floor', reinforced:false, fixed:false, tree:false, root:false, lava:false });
      const foe=createCreature('ork', hx+dir*5, hy); foe.maxHp=1e6; state.creatures.push(foe);
      const fromHome=()=>Math.abs(boss.x-hx)+Math.abs(boss.y-hy);
      let engaged=false;        // (the foe is held up again every tick; a blunt blow may still knock it out for that tick)
      const run=(k,n)=>{ let most=0; engaged=false; for(let i=0;i<n;i++){ Object.assign(foe, { x:hx+dir*k, y:hy, path:[], hp:foe.maxHp, energy:ENERGY_MAX, unconscious:false });
        state.tickCount++; tickCreature(boss); Object.assign(boss, { hp:boss.maxHp, energy:ENERGY_MAX, unconscious:false });
        most=Math.max(most, fromHome()); if(boss.fightTarget===foe&&boss.state==='fighting') engaged=true; } return most; };
      run(5, 60); const drawn=engaged, alerted=!!boss.alert, rallied=state.creatures.some(o=>o!==boss&&o.rallyTicks>0);
      const chased=run(far, 300);
      boss.alert=true; boss.fightTarget=null; boss.path=[];
      const alertFar=run(far, 300), home=fromHome();
      run(9, 200); const hunted=engaged;
      out.push({ boss:boss.name, limit:BOSS_REALM+1, drawn, alerted, rallied, chased, alertFar, home, hunted }); }
    return out; });
  realm.forEach(b=>{
    if(!b.drawn) fail+=b.boss+': did not fight a foe 5 tiles away; ';
    if(b.alerted) fail+=b.boss+': alerted by its own fight (its war cry?); ';
    if(b.chased>b.limit) fail+=b.boss+': followed a foe '+b.chased+' tiles from home; ';
    if(b.alertFar>b.limit||b.home>2) fail+=b.boss+': alerted, went '+b.alertFar+' tiles after a foe beyond its realm (ended '+b.home+' from home); ';
    if(!b.hunted) fail+=b.boss+': alerted, did not hunt a foe in its realm; ';
    if(b.boss==='Artus'&&!b.rallied) fail+='Artus: his war cry did not speed his knights; '; });
  console.log('  bosses in their realm: '+realm.map(b=>b.boss+' '+b.chased+'/'+b.alertFar).join(', '));
  // the Dungeon Lord holds the throne (LORD_REALM tiles around his home in the throne room; the run measurement, December 2026: he followed foes
  // 10 to 30 tiles out and sank down there, and the heroes drained his reserve in the throne room while he lay there). On a corridor out of the
  // throne room with a hero held in place: a hero close by draws him, but he does not follow it past his realm, and he goes home; badly hurt,
  // he stands (he ran up to 42 tiles off when his morale fell below 40)
  const lord=await p.evaluate(()=>{
    newCampaign('Alpha'); startLevel(world.nodes.find(n=>LOCATION_TYPES[n.type].playable&&!LOCATION_TYPES[n.type].goals).id); setSpeed(0);
    const L=state.creatures.find(c=>c.kind==='dungeonlord'), g=state.grid, hx=L.home.x, hy=L.home.y, dir=hx<WORLD_COLS/2?1:-1, far=LORD_REALM+6;
    for(let k=1;k<=far+1;k++) Object.assign(g[hy][hx+dir*k], { type:'floor', reinforced:false, fixed:false, tree:false, root:false, lava:false });
    const foe=createHero('barbarian', hx+dir*5, hy); foe.maxHp=1e6; state.creatures.push(foe);
    const fromHome=()=>Math.abs(L.x-hx)+Math.abs(L.y-hy);
    let engaged=false;
    let ran=false;
    const run=(k,n,life=1)=>{ let most=0; engaged=false; for(let i=0;i<n;i++){ Object.assign(foe, { x:hx+dir*k, y:hy, path:[], hp:foe.maxHp, energy:ENERGY_MAX, unconscious:false });
      state.tickCount++; tickCreature(L); if(L.state==='fleeing') ran=true; Object.assign(L, { hp:Math.max(1, Math.round(L.maxHp*life)), energy:ENERGY_MAX, unconscious:false });
      most=Math.max(most, fromHome()); if(L.fightTarget===foe&&L.state==='fighting') engaged=true; } return most; };
    run(5, 60); const drawn=engaged, chased=run(far, 300);
    L.hp=Math.max(1, Math.round(L.maxHp*0.05)); const hurt=run(3, 100, 0.05);
    state.creatures=state.creatures.filter(c=>c!==foe);
    return { drawn, chased, home:fromHome(), limit:LORD_REALM+1, hurt, ran }; });
  if(!lord.drawn) fail+='the Lord did not fight a hero 5 tiles from the throne; ';
  if(lord.chased>lord.limit||lord.home>2) fail+='the Lord followed a hero '+lord.chased+' tiles from the throne (ended '+lord.home+' from it); ';
  if(lord.ran||lord.hurt>lord.limit) fail+='the Lord ran from a hero, hurt ('+lord.hurt+' tiles from the throne); ';
  console.log('  the Lord holds the throne: '+JSON.stringify(lord));
  // the wild of a region (FAUNA in game/15-horde.js, docs/design.md, "Die Wildnis"): the same from the same seed; the biome shows in it (over 200 places a
  // swamp keeps far more lizards than a mountain); the first column is fixed and generous; a lure takes from it (the warlock from the dark elves)
  // until it is empty; the end of the wild is told once; the level keeps its wild in the save
  const wild=await p.evaluate(()=>{
    let sw=0, mo=0; for(let i=0;i<200;i++){ sw+=rollFauna('T', i, 1, ['swamp']).lizard; mo+=rollFauna('T', i, 1, ['mountain']).lizard; }
    const same=JSON.stringify(rollFauna('T', 7, 2, ['forest','cursed']))===JSON.stringify(rollFauna('T', 7, 2, ['forest','cursed']));
    const first=rollFauna('T', 3, 0, ['grassland']);
    newCampaign('Alpha'); const node=world.nodes.find(n=>LOCATION_TYPES[n.type].playable&&!LOCATION_TYPES[n.type].goals&&n.col>0); startLevel(node.id); setSpeed(0);
    const f=state.war.fauna, kept=JSON.stringify(f)===JSON.stringify(campaign.fauna[node.id]);
    Object.keys(f).forEach(k=>{ f[k]=0; }); f.ork=2; state.eventLog=[];
    const has=[wildHas('ork')]; wildTake('ork'); has.push(wildHas('ork')); wildTake('ork'); has.push(wildHas('ork'), wildHas('skeleton'));
    const told=state.eventLog.filter(e=>/erschöpft/.test(e.msg)).length;
    f.darkelf=1; has.push(wildHas('warlock')); wildTake('warlock'); has.push(wildHas('darkelf'));
    const told2=state.eventLog.filter(e=>/erschöpft/.test(e.msg)).length, saved=JSON.parse(saveSnapshot()).state.war;
    return { scale:FAUNA_SCALE, sw, mo, same, first:[first.fly, first.ork, first.dragon], kept, has, told, told2, lured:state.war.lured, saved:!!(saved.fauna&&saved.fauna.ork===0&&saved.lured) }; });
  const FAUNA_SCALE_T=wild.scale;
  if(!(wild.sw>3*wild.mo)) fail+='the wild: a swamp keeps no more lizards than a mountain ('+wild.sw+' and '+wild.mo+' over 200 places); ';
  if(!wild.same || !wild.kept) fail+='the wild of a place is not the same each time it is rolled, or the level does not keep it; ';
  if(wild.first.join()!==[Math.ceil(8*FAUNA_SCALE_T*1.5),Math.ceil(3*FAUNA_SCALE_T*1.5),0].join()) fail+='the wild of the first column is not fixed and generous: '+wild.first.join()+'; ';
  if(wild.has.join()!==[true,true,false,true,true,false].join()) fail+='the wild does not run out as it should: '+wild.has.join()+'; ';
  if(wild.told!==1 || wild.told2!==1) fail+='the end of the wild is told '+wild.told+' and then '+wild.told2+' times (once); ';
  if(!wild.lured || wild.lured.ork!==2 || wild.lured.warlock!==1 || !wild.saved) fail+='what was taken from the wild is not counted or not saved: '+JSON.stringify(wild.lured)+'; ';
  console.log('  the wild '+JSON.stringify(wild));
  if(!st.vanilla) fail+='a first place has modifiers; ';
  if(st.gold.some(g=>g<12)) fail+='too little gold near the throne: '+st.gold.join(',')+'; ';
  console.log('  start '+JSON.stringify(st));
  if(r.bad.length) fail+=r.bad.join(', ')+'; ';
  if(r.starts.length) fail+='levels failed: '+r.starts.join(', ')+'; ';
  if(!((r.cnt[0]||0)>=(r.cnt[1]||0)&&(r.cnt[0]||0)>=(r.cnt[2]||0))) fail+='no modifier is not the most common: '+JSON.stringify(r.cnt)+'; ';
  console.log('  modifiers per place: '+JSON.stringify(r.cnt)+' of '+r.total);
  await browser.close(); finish('place recipes',errs,fail);
})();
