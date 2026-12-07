// Dungeon Lord, the level game: war: the portal, heroes, reinforced walls, waves and sorties, winning and losing.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== War: waves, siege, victory and defeat =====
// The world portal is the heroes' home and always hostile. Once a walkable way
// leads from the portal to the throne room, heroes set out in waves. Whoever holds the throne room
// never loses; whoever takes the portal wins.
const THRONE_MAX_HP=100;
const SIEGE_DAMAGE_FACTOR=0.04;    // the throne's damage a tick: the strength of all besiegers in the throne room times this. Was 0.25: 7 to 10 heroes brought it down in 10 to 32 ticks,
                                   // a few seconds, before the fight in the room was decided (stage 1.3, docs/design.md, "Ein Level"). Now eight heroes alone in the room need about 40 ticks
                                   // (one hero of strength 8: 300), and the fight decides: the throne never fell in the measurement, the Dungeon Lord did when his side lost the room
const THRONE_REGEN=0.2;            // recovery a tick with no besieger
const WAVE_FIRST_TICKS=450;        // lead time from the start of the level until the first scouts appear
const WAVE_INTERVAL_BASE=340;
const WAVE_INTERVAL_MIN=180;
const WAVE_MAX_SIZE=10;
const WAR_CHECK_INTERVAL=5;

function newWar(){
  return { wave:0, timer:WAVE_FIRST_TICKS, throneHp:THRONE_MAX_HP, connected:false, siege:false, over:null };
}

function tilesOfRoom(room){
  const out=[];
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++) if(state.grid[y][x].room===room) out.push({x,y});
  return out;
}

// Alte Spielstaende ohne Portal bekommen nachtraeglich eins
function ensurePortal(){
  if(!state.war) state.war=newWar();
  if(!tilesOfRoom('portal').length) placeEntrance(state.grid, 30, 72, 'portal');
}

function createHero(kind, x, y, id){
  const h=applySpecies({ id: id!==undefined ? id : creatureIdCounter++, x, y, state:'marching', path:[], held:false, faction:'good',
    name: HERO_NAMES[randInt(0,HERO_NAMES.length-1)] }, kind);
  return h;
}

function tickHero(c){
  { const ft=state.grid[c.y][c.x]; if(ft.type==='floor' && !ft.owned && !ft.enemy && !ft.room) ft.enemy=true; }   // heroes take the ground they stand on
  if(c.path && c.path.length){ stepAlong(c); return; }
  decide(c,'hero');       // a root to guard, a post to keep, scouting, marching to the banner: the desires (game/13b-desires.js)
}
// a hero marches to its side's banner (the hero's last deed: it always does something)
function heroMarch(c){
  // the good side knows only what it has seen (user, November 2026): a hero marches to its side's banner, not to a throne room it never saw
  const b=state.banners&&state.banners.good;
  if(!b){ if(state.keep){ const t=heroSpawnTiles()[0]; if(t) c.post={ x:t.x+randInt(-1,1), y:t.y+randInt(-1,1) }; } c.state='returning'; return; }       // no banner: back to the portal
  const atThrone=state.grid[c.y][c.x].room==='throne', goal=(x,y)=> state.grid[b.y][b.x].room==='throne' ? state.grid[y][x].room==='throne' : Math.abs(x-b.x)+Math.abs(y-b.y)<=1;
  if(atThrone&&state.grid[b.y][b.x].room==='throne'){ c.state='besieging'; return; }
  if(goal(c.x,c.y)){ c.state='holding'; return; }
  const res=bfsFind(c.x, c.y, goal, (SPECIES[c.kind]||{}).flies?{ fly:true }:undefined);
  if(res && res.path.length){ c.path=res.path; c.state='marching'; stepAlong(c); return; }
  if(!res) heroDig(c,goal);
}
// A scout of the good side digs out into what its side has not seen yet, one far spot after another, until the keep knows where the player is
function heroScout(c){
  const t=c.scout;
  if(!t.x||Math.abs(c.x-t.x)+Math.abs(c.y-t.y)<=1||(t.until||0)<state.tickCount){
    let best=null;
    for(let i=0;i<40;i++){ const x=randInt(2,WORLD_COLS-3), y=randInt(2,WORLD_ROWS-3), q=state.grid[y][x];
      if(q.seenGood||q.type==='bedrock'||q.gem) continue; const d=Math.abs(x-c.x)+Math.abs(y-c.y); if(d<8) continue; if(!best||d<best.d) best={ x, y, d }; }
    if(!best){ c.scout=null; return; }
    c.scout={ x:best.x, y:best.y, until:state.tickCount+600 };
  }
  const s2=c.scout, goal=(x,y)=>Math.abs(x-s2.x)+Math.abs(y-s2.y)<=1;
  c.state='scouting';
  const res=bfsFind(c.x,c.y,goal);
  if(res&&res.path.length){ c.path=res.path.slice(0,12); stepAlong(c); return; }
  if(!heroDig(c,goal)) s2.until=0;       // no way to that spot (bedrock, diamonds, lava round it): another one next time
}

// ===== Reinforced walls (the original game's rules, user November 2026) =====
// The other side cannot dig a reinforced wall at all. A wall only stays reinforced while ground of its owner touches it: whoever cuts it off from that
// ground (takes the floor behind it) turns it back into rock. (An earlier tug of war, the majority of the ground around a wall, is gone: too easy.)
// a reinforced wall only stays reinforced while claimed land touches it (original rule)
function decayReinforcedWalls(){
  for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++){
    const t=state.grid[y][x];
    if(t.type!=='rock' || !t.reinforced || t.fixed) continue;
    const anchored = t.wallOwner==='good'
      ? neighbors(x,y).some(([nx,ny])=>{ const n=state.grid[ny][nx]; return n.type==='floor' && !n.owned && (n.goodRoom || n.enemy || n.room==='portal'); })       // a wall of the good side: on their ground
      : neighbors(x,y).some(([nx,ny])=>{ const n=state.grid[ny][nx]; return n.type==='floor' && n.owned; });
    if(!anchored){ t.reinforced=false; t.wallOwner=null; }
  }
}

// No open way to the throne: dig. The route runs through rock but prefers weak walls
// (reinforced rock costs double), so scouts end up probing the dungeon for its weak spots.
function digRouteToThrone(c, allowReinforced, goal){
  goal = goal || ((x,y)=> state.grid[y][x].room==='throne');
  const cost=(x,y)=>{
    const t=state.grid[y][x];
    if(t.type==='floor') return 1;
    if(t.type==='water') return t.lava&&t.room!=='bridge' ? Infinity : 2;       // lava stops everyone but a bridge (a way through it was a hero standing before it for good)
    if(t.type==='rock'){ if(t.gem) return Infinity; return t.reinforced ? ((allowReinforced||(t.wallOwner==='good'&&factionOf(c)==='good')) ? 30 : Infinity) : 10; }   // a diamond field never breaks: heroes keep out
    return Infinity;   // bedrock
  };
  const key=(x,y)=>y*WORLD_COLS+x, dist=new Map([[key(c.x,c.y),0]]), prev=new Map();
  const heap=[[0,c.x,c.y]];
  const push=n=>{ heap.push(n); let i=heap.length-1; while(i>0){ const p=(i-1)>>1; if(heap[p][0]<=heap[i][0]) break; [heap[p],heap[i]]=[heap[i],heap[p]]; i=p; } };
  const pop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let i=0; for(;;){ let l=2*i+1, r=l+1, m=i; if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===i) break; [heap[m],heap[i]]=[heap[i],heap[m]]; i=m; } } return top; };
  while(heap.length){
    const [d,x,y]=pop();
    if(d>(dist.get(key(x,y))??Infinity)) continue;
    if(goal(x,y)){
      const route=[]; let k=key(x,y);
      while(prev.has(k)){ route.push({ x:k%WORLD_COLS, y:Math.floor(k/WORLD_COLS) }); k=prev.get(k); }
      return route.reverse();
    }
    for(const [nx,ny] of neighbors(x,y)){
      const w=cost(nx,ny); if(w===Infinity) continue;
      const nd=d+w, nk=key(nx,ny);
      if(nd<(dist.get(nk)??Infinity)){ dist.set(nk,nd); prev.set(nk,key(x,y)); push([nd,nx,ny]); }
    }
  }
  return null;
}
// Tug of war: against a wall that holds, the heroes dig out and take the ground around it until they hold more of it than the defenders.
function heroWiden(c, wall){
  const cand=(x,y)=>{
    for(const [qx,qy] of neighbors(x,y)){
      const q=state.grid[qy][qx];
      if(q.type==='rock' && !q.reinforced && !q.gem && !q.marked && Math.max(Math.abs(qx-wall.x),Math.abs(qy-wall.y))<=2 && !(qx===wall.x&&qy===wall.y)) return {x:qx,y:qy};
    }
    return null;
  };
  const here=cand(c.x,c.y);
  if(here){ c.state='digging'; interact(c, here.x, here.y); return true; }
  const res=bfsFind(c.x,c.y,(x,y)=>!!cand(x,y));
  if(res && res.path.length && res.path.length<40){ c.path=res.path; c.state='marching'; stepAlong(c); return true; }
  return false;
}
// digs (or walks, or besieges) towards goal; false when there is no way at all (bedrock, diamonds or lava all round it), or it is there
function heroDig(c,goal){
  // a siege in progress: stay with the wall that stopped us until it falls
  if(c.siege){
    const sw=state.grid[c.siege.y][c.siege.x];
    if(sw.type!=='rock' || !sw.reinforced) c.siege=null;
  }
  if(c.siege){
    if(digRouteToThrone(c,false,goal)) c.siege=null;      // another way opened up
  }
  if(!c.siege){
    // 1. a route that only needs plain rock (or walls that are neutralized right now)
    let route=digRouteToThrone(c,false,goal), blocked=false;
    // 2. none: the cheapest route through reinforced walls; the first wall on it becomes the siege target
    if(!route){ route=digRouteToThrone(c,true,goal); blocked=true; }
    if(!route || !route.length) return false;
    const walk=[];
    for(const st of route){ if(isWalkable(st.x,st.y)) walk.push(st); else break; }
    if(walk.length){ c.path=walk; c.state='marching'; stepAlong(c); return true; }
    const wall=state.grid[route[0].y][route[0].x];
    if(blocked && wall.reinforced){ c.siege={ x:route[0].x, y:route[0].y }; }
    else {
      c.state='digging';
      interact(c, route[0].x, route[0].y);
      return true;
    }
  }
  // siege: the wall holds; dig out the ground before it and wait there for a way (the wall cut off, or another way opened)
  const sx=c.siege.x, sy=c.siege.y;
  const adjacent=Math.abs(c.x-sx)+Math.abs(c.y-sy)===1;
  if(heroWiden(c, c.siege)) return true;
  c.state='probing';
  if(!adjacent && Math.abs(c.x-sx)+Math.abs(c.y-sy)>2){
    const res=bfsFind(c.x,c.y,(x,y)=>Math.abs(x-sx)+Math.abs(y-sy)===1);
    if(res && res.path.length){ c.path=res.path; c.state='marching'; stepAlong(c); }
  }
  return true;
}

function portalConnected(){
  const portal=tilesOfRoom('portal');
  if(!portal.length) return false;
  return !!bfsFind(portal[0].x, portal[0].y, (x,y)=> state.grid[y][x].room==='throne');
}

// Every level has a fixed pool of enemies: a set number of waves, the last one led by the knight. No endless waves.
function waveTotal(w){ return w.poolTotal ? w.poolTotal : w.mods ? w.mods.waves : Math.max(3, Math.min(8, 3+Math.floor((w.difficulty||0)/2))); }
const TIER_IDS=['crude','plain','fine','epic'];
// What a hero brings along. The gear tier comes from the enemy economy (Rüstung stock and the region), the boss always carries at least fine gear.
// Made for its owner (the creature who will carry it): each piece has a seed of its own, from the owner's number and not from the game's random
// stream, and the make of the owner's race, so no two heroes carry the same sword (docs/design.md, "Formen und Machart"). Without an owner the
// pieces have no seed (every piece of an id the same: the arena gives them the seed of its entry).
function heroGear(kind, level, boss, tierIdx, owner){
  const idx = boss ? Math.max(2, Math.min(3, tierIdx+1)) : tierIdx;
  const tier = TIER_IDS[Math.max(0,Math.min(3,idx))];
  const items=[];
  const add=fam=>{ const id=fam+'_'+tier; if(ITEMS[id]) items.push({ id, q:1 }); };
  if(kind==='barbarian'){ add(level>=3?'axe':'sword'); add(level>=4?'mediumArmor':'lightArmor'); }
  else if(kind==='thief'){ add('sword'); add('lightArmor'); if(level>=2) add('buckler'); }
  else if(kind==='elf'){ add('bow'); add(level>=3?'mediumArmor':'lightArmor'); }
  else if(kind==='wizard'){ add(level>=5?'wandIce':(level>=3?'wandBolt':'wandFire')); if(level>=4) add('lightArmor'); }
  else if(kind==='knight'){ add(boss?'mace':'sword'); add('heavyArmor'); add(boss?'tower':'kite'); }
  else if(kind==='archer'){ add(level>=5?'crossbow':'bow'); add('lightArmor'); }
  else if(kind==='monk'){ add('javelin'); add('lightArmor'); }
  else if(kind==='paladin'){ add('mace'); add('heavyArmor'); add('kite'); }
  else if(kind==='dwarf'){ add('axe'); add(level>=4?'heavyArmor':'mediumArmor'); add('buckler'); }
  else if(kind==='giant'){ add('hammer'); }
  else if(kind==='dryad'){ add('wandBolt'); }
  else if(kind==='gnome'){ add('crossbow'); add('lightArmor'); }
  if(owner){ const mk=raceOf(owner); items.forEach((it,k)=>{ it.s=hashSeed('gear|'+owner.id+'|'+k); if(mk) it.mk=mk; }); }
  return items;
}

function heroSpawnTiles(){ const w=state.war; return (w.spawnTiles&&w.spawnTiles.length) ? w.spawnTiles : tilesOfRoom('portal'); }
function spawnHero(kind,lvl,boss,i,mods){
  const tiles=heroSpawnTiles(); if(!tiles.length) return null;
  const spot=tiles[i%tiles.length];
  const h=createHero(kind, spot.x, spot.y);
  h.level=lvl; h.maxHp=statMaxHp(h); h.hp=h.maxHp;
  h.inventory=heroGear(kind, lvl, boss, (mods.gearTier||0)+((state.keep&&state.keep.opt&&state.keep.opt.gearUp)||0), h);       // (an armory: better gear)
  if(boss) h.name='Der Ritter';
  state.creatures.push(h);
  return h;
}
function waveMods(w){ return w.mods||{ waves:waveTotal(w), size:Math.floor((w.difficulty||0)/2), levelBonus:Math.floor((w.difficulty||0)/2), gearTier:Math.min(3,Math.floor((w.difficulty||0)/2)), wizards:0 }; }
// an extra sortie (for example when Oberon's roots are cut): a few of the level's hero kinds appear at once
function spawnSortie(count, label){
  const w=state.war, mods=waveMods(w), pool=w.heroPool||['barbarian','thief'];
  const level=Math.min(MAX_LEVEL, 1+Math.floor(Math.max(0,w.wave-1)/3)+mods.levelBonus);
  for(let i=0;i<count;i++) spawnHero(pool[randInt(0,pool.length-1)], level, false, i, mods);
  const tiles=heroSpawnTiles(); if(tiles.length) logEvent(label||`Ein Trupp von ${count} Kriegern bricht auf!`, tiles[0].x, tiles[0].y);
}

function spawnWave(){
  const w=state.war;
  w.wave++;
  const n=w.wave;
  const mods=waveMods(w);
  const total=waveTotal(w), last=n>=total;
  const count=Math.min(WAVE_MAX_SIZE+4, 1+Math.floor(n*0.7)+mods.size);
  const level=Math.min(MAX_LEVEL, 1+Math.floor((n-1)/3)+mods.levelBonus);
  let pool;
  if(w.heroPool) pool=w.heroPool.slice();
  else { pool=['barbarian','thief'];
    if(n>=3||mods.wizards>0) for(let i=0;i<1+mods.wizards;i++) pool.push('wizard');
    if(n>=5||mods.gearTier>=2) pool.push('knight'); }
  const tiles=heroSpawnTiles();
  if(!tiles.length) return;
  for(let i=0;i<count;i++) spawnHero(pool[randInt(0,pool.length-1)], level, false, i, mods);
  if(last && !w.goals) spawnHero('knight', Math.min(MAX_LEVEL, level+2), true, count, mods);
  const src=w.spawnAt==='grove'?'aus Oberons Hain':(w.spawnAt==='castle'?'aus Camelot':'aus dem Weltportal');
  logEvent(last ? `Letzte Welle (${n}/${total}): ${count} Helden${w.goals?'':' und der Ritter'} strömen ${src}!` : `Welle ${n}/${total}: ${count} Helden strömen ${src}!`, tiles[0].x, tiles[0].y);
}

// A goal was reached: the cunning way corrupts the boss, who then fights for the player.
function winByGoal(g){
  const w=state.war, boss=state.creatures.find(c=>c.isBoss), def=GOALS[g.id];
  if(def.corrupts && boss){
    boss.faction='evil'; boss.alert=false; boss.fightTarget=null; boss.path=[]; boss.state='guarding'; boss.grudges={};
    boss.home={ x:throneAt.x, y:throneAt.y };
    w.ally={ kind:boss.kind, name:boss.name, level:boss.level };
    w.wonText=def.corruptText(boss);
    logEvent(`${boss.name} ist korrumpiert und kämpft jetzt für euch!`, boss.x, boss.y);
  } else if(g.id==='defeat_boss'){
    w.wonText=`${g.bossName||'Der Boss'} ist im epischen Kampf gefallen.`;
    logEvent(`${g.bossName||'Der Boss'} ist gefallen!`, 2, 2);
  }
}

function tickWar(){
  const w=state.war;
  if(!w || w.over) return;

  if(state.tickCount%WAR_CHECK_INTERVAL===0){
    decayReinforcedWalls();
    w.connected=portalConnected();
    const portal=tilesOfRoom('portal');
    if(w.goals){
      // levels with their own goals (gates): any goal reached wins
      for(const g of w.goals){
        const r=GOALS[g.id].check(state,g);
        if(r.done){ w.over='won'; w.wonBy=g.way||'standard'; winByGoal(g); return; }
      }
    } else if(portal.length && portal.every(t=> state.grid[t.y][t.x].owned)){
      w.over='won';
      logEvent('Ihr habt das Weltportal erobert!', portal[0].x, portal[0].y);
      return;
    }
  }

  if(w.side && !w.sideDone && state.tickCount%WAR_CHECK_INTERVAL===0){
    const r=SIDE_GOALS[w.side.id].check(state,w.side);
    if(r.done){ w.sideDone=true; logEvent(`Nebenziel erfüllt: ${w.side.text}. Eine Beute wartet auf den Sieg.`, 2, 2); }
  }
  // The good side recruits on its own from the start of the level (keep.js); its heroes dig their way to the throne themselves.
  if(state.keep) tickKeep();
  else if(w.wave<waveTotal(w)){
    w.timer--;
    if(w.timer<=0){
      spawnWave();
      w.timer=Math.max(WAVE_INTERVAL_MIN, WAVE_INTERVAL_BASE-12*w.wave);
    }
  }

  // Belagerung: Helden im Thronsaal zermuerben ihn
  const sieging=state.creatures.filter(h=> h.category==='hero' && !h.unconscious && !h.held && state.grid[h.y][h.x].room==='throne');
  if(sieging.length){
    if(!w.siege){
      w.siege=true;
      const t=tilesOfRoom('throne')[0];
      logEvent('Der Thronsaal wird belagert!', t.x, t.y);
    }
    w.throneHp-=sieging.reduce((sum,h)=> sum+statStrength(h),0)*SIEGE_DAMAGE_FACTOR;
    if(w.throneHp<=0){
      w.throneHp=0; w.over='lost';
      const t=tilesOfRoom('throne')[0];
      logEvent('Der Thronsaal ist gefallen!', t.x, t.y);
    }
  } else {
    w.siege=false;
    w.throneHp=Math.min(THRONE_MAX_HP, w.throneHp+THRONE_REGEN);
  }
}

// What the win pays: a gate gives its trophy (frontal) or its legendary (cunning); an ordinary level pays an artifact if its side goal was reached.
function planReward(w){
  if(!campaign||!world) return null;
  const n=world.nodes[campaign.levelNode];
  if(w.goals && GATE_REWARDS[n.type]) return GATE_REWARDS[n.type][w.wonBy==='cunning'?'cunning':'frontal'];
  if(!w.sideDone) return null;
  const rng=mulberry32(hashSeed(campaign.seed+'|reward|'+n.id+'|'+campaign.round));
  const progress=(campaign.round||0)+(campaign.conquered.length||0)/2;
  for(let i=0;i<6;i++){ const a=rollArtifact(rng,progress); if(!campaign.artifacts.includes(a.id)||i===5) return a.id; }
  return null;
}
function updateWarUI(){
  const w=state.war;
  if(!w) return;
  const waveEl=document.getElementById('waveVal');
  const throneEl=document.getElementById('throneVal');
  const hintEl=document.getElementById('warHint');
  if(!waveEl) return;
  waveEl.textContent=w.wave>0 ? `${w.wave}/${waveTotal(w)}` : '–';
  throneEl.textContent=Math.ceil(w.throneHp);
  throneEl.style.color=w.siege ? '#e06a5a' : '';
  { const lordEl=document.getElementById('lordVal'), lord=state.creatures.find(c=>c.kind==='dungeonlord');
    if(lordEl){ if(!lord) lordEl.textContent='–'; else if(lord.unconscious){ lordEl.textContent='bewusstlos · '+Math.max(0,Math.round(w.lordPool||0)); lordEl.style.color='#e06a5a'; } else { lordEl.textContent=`${Math.ceil(lord.hp)}/${lord.maxHp}`; lordEl.style.color=''; } } }
  const secs=Math.max(0,Math.ceil((state.keep?state.keep.timer:w.timer)*0.35/Math.max(1,gameSpeed)));
  { const box=document.getElementById('goalsBox');
    if(w.goals){
      box.hidden=false;
      box.innerHTML='<b>Wege durch die Pforte</b><br>'+w.goals.map(g=>{ const r=GOALS[g.id].check(state,g); return `<span class="${r.done?'goalDone':''}">${g.way==='cunning'?'Listig':'Direkt'}: ${GOALS[g.id].label(g)} <i>(${r.text})</i></span>`; }).join('<br>');
    } else if(w.side){
      const r=SIDE_GOALS[w.side.id].check(state,w.side);
      box.hidden=false; box.innerHTML=`<b>Nebenziel${w.sideDone?' ✓':''}</b><br><span class="${w.sideDone?'goalDone':''}">${SIDE_GOALS[w.side.id].label(w.side)} <i>(${r.text})</i></span><br><small>Belohnung: ein Artefakt</small>`;
    } else box.hidden=true; }
  const total=waveTotal(w), alive=state.creatures.filter(h=>h.category==='hero'&&!h.unconscious).length;
  const k=state.keep, gathering=state.creatures.filter(h=>h.category==='hero'&&h.post&&!h.unconscious).length;
  // the pieces apart, each its own text (so each is translated on its own)
  const hintParts=[w.wave>=total ? (alive>0 ? `🔥 Alle ${total} Rekruten sind angeworben, noch ${alive} Helden im Dungeon.` : '🔥 Der Nachschub der Gegner ist erschöpft. Erobert jetzt das Weltportal!')
    : (w.wave===0 ? `🔥 Die Provinz reagiert auf euch: erste Rekruten in ${secs} s.` : `🔥 Rekrut ${w.wave+1}/${total} in ${secs} s`)];
  if(k){ hintParts.push(...keepSummaryParts()); if(gathering) hintParts.push(`${gathering} sammeln sich`); }
  const hintKey=hintParts.join(' · ');
  if(hintEl._key!==hintKey){ hintEl._key=hintKey; hintEl.textContent=''; hintParts.forEach((t,i)=>{ if(i) hintEl.appendChild(document.createTextNode(' · ')); hintEl.appendChild(document.createTextNode(t)); }); }
  const overlay=document.getElementById('endOverlay');
  if(w.over){
    document.getElementById('endTitle').textContent = w.over==='won' ? 'Sieg!' : 'Niederlage';
    document.getElementById('endText').textContent = w.over==='won'
      ? (w.wonText || `Das Weltportal gehört euch. Die Gegner hatten ${w.wave} Rekruten ausgesandt.`)+(()=>{ if(w.reward===undefined) w.reward=planReward(w); const a=w.reward&&ARTIFACT_BY_ID[w.reward]; return a?`\n\nBeute: ${a.name} (${RARITY_LABEL[a.rarity]})`:''; })()
      : (w.lostBy==='lord' ? 'Der Dungeon Lord ist gefallen, die Helden haben seine Reserve aufgebraucht.' : `Die Helden haben euren Thronsaal eingenommen. Die Gegner hatten ${w.wave} Rekruten ausgesandt.`+(campaign&&world?'\n\n'+OW.explainDefeat(world,campaign,w).join('\n'):''));
    overlay.hidden=false;
  } else overlay.hidden=true;
}

// Errors never stop the game: each part of a tick is guarded on its own, the error is reported once (toast + console) and play goes on.
const errorCounts={};
