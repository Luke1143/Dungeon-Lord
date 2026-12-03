// A plain player for whole levels (roadmap stage 1, "a good level"; December 2026). The balance runs before put a fixed set of defenders into a
// throne room walled in for good: today the keep only attacks what it has seen, so nobody came, and creatures without a bed, food and wages left.
// This player plays a place from its start the way a plain player would, only through the player's own actions: dig marks (the imps do the rest),
// rooms paid by the tile, the imp button, the banner. It digs to the entrance (creatures come through it), to the nearest gold, lays out
// dormitory, hatchery, library and store (3x3 each, near the throne; a bigger library when an idea finds no shelf, another dormitory when
// creatures find no bed; then what the research opens), buys imps, then digs a tunnel to the enemy's portal (bridges once the library has
// the idea) and, when its army is ready, plants its banner in the portal: the last attack. Guards of the keep at the front of the way get
// the banner first, on its last ground before them; it is taken in once no hero has been near it nor at the front for a while. It takes
// nothing else back, never retreats, never picks anything up, and it knows where bedrock and diamonds lie (a player sees them as soon as
// the imps get near).
// What it reports is the level's timeline: the first creature, the first recruit of the keep, its scout, the first contact, the enemy's banner,
// the throne's damage, the Dungeon Lord, the tunnel, the attack, the end; and the keep's attacks: tick:heroes, T when its banner reached
// the throne room, (n t > hp) when heroes stood in the throne room n ticks and brought it down to hp.
// Usage: node tools/autoplay.js [maxTicks=9000] [seeds, default Alpha,Beta,Gamma,Delta] [columns of the world map, default 0]
//   ARMY=n: fighters (no imps, flies or the Lord) before the banner goes up (default 6); TUNNEL=t: the tunnel starts at tick t at the earliest
//   (default 2000; it waits for the first three rooms too); CALM=t: its banner at the front is taken in after t ticks with no hero near it nor at
//   the front (default 500); ROUND=r and CONQUERED=n: the campaign's progress (default 0: the first levels);
//   CAMPAIGN=1: both follow the place's column instead (a player who took one place a column);
//   DEFEND=1: it never digs to the portal nor plants its banner, it only builds and defends (how long the throne stands against the keep);
//   TRACE=1: a line every 500 ticks for each level; ONLY=name,name: only the places whose seed and name hold one of these. Every level plays without a browser in a page of its own, all cores at once
//   (tools/headless.js; JOBS=n limits them); BROWSER=1 plays in Chromium, one after another.
const { open }=process.env.BROWSER ? require('../tests/lib') : require('./headless');
const { runJobs }=require('./headless');

// The player and the level, in the page (the function is sent there as text: it must not use any name from out here).
function playLevel(cfg){
  newCampaign(cfg.seed);
  const node=world.nodes.find(n=>n.id===cfg.node);
  campaign.round=cfg.round;
  campaign.conquered=world.nodes.filter(n=>n.id!==node.id&&n.type!=='capital'&&!OW.REGION_TYPES[n.type].gate).slice(0,cfg.conquered).map(n=>n.id);
  startLevel(node.id); setSpeed(0);
  const g=state.grid, W=WORLD_COLS, H=WORLD_ROWS, w=state.war, k0=state.keep;
  const ev={}, at=(name)=>{ if(ev[name]===undefined) ev[name]=state.tickCount; };
  const trace=[], built=[];
  // ---- what the player knows and does ----
  const inside=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;
  const ownFloor=t=>t.type==='floor'&&t.owned;
  const roomOpen=type=>{ const topic=RESEARCH_TOPICS.find(tp=>tp.unlocksRoom===type); return !topic||isTopicUnlocked(topic.id); };
  // the cost of a step on the way: own ground nearly free, open ground walked, rock dug (gold a little cheaper: it pays), water only with bridges
  const stepCost=(x,y,water)=>{
    if(!inside(x,y)) return Infinity;
    const t=g[y][x];
    if(t.type==='floor') return t.owned?0.5:1;
    if(t.type==='water'){ if(t.room==='bridge') return 0.5; if(water==='wade') return t.lava?Infinity:2; return water?(t.lava?9:6):Infinity; }       // (wade: imps walk through water to dig and fetch, but only a bridge makes it their ground)
    if(t.type==='rock'){ if(t.gem||(t.reinforced&&t.wallOwner==='good')) return Infinity; return t.gold?2:3; }
    return Infinity;       // bedrock
  };
  // the cheapest way from the player's ground to a tile that passes goal (Dijkstra; the tiles after the own ground, the goal last)
  function route(goal, water, limit){
    const N=W*H, dist=new Float64Array(N).fill(Infinity), prev=new Int32Array(N).fill(-1), heap=[];
    const push=(d,i)=>{ heap.push([d,i]); let j=heap.length-1; while(j>0){ const p=(j-1)>>1; if(heap[p][0]<=heap[j][0]) break; [heap[p],heap[j]]=[heap[j],heap[p]]; j=p; } };
    const pop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let j=0; for(;;){ const l=2*j+1, r=l+1; let m=j; if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===j) break; [heap[m],heap[j]]=[heap[j],heap[m]]; j=m; } } return top; };
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(ownFloor(g[y][x])){ dist[y*W+x]=0; push(0,y*W+x); }
    while(heap.length){
      const [d,i]=pop(); if(d>dist[i]) continue; if(limit&&d>limit) return null;
      const x=i%W, y=(i-x)/W;
      if(d>0&&goal(x,y)){ const path=[]; let j=i; while(j>=0&&dist[j]>0){ path.push({ x:j%W, y:Math.floor(j/W) }); j=prev[j]; } return path.reverse(); }
      for(const [nx,ny] of neighbors(x,y)){ const c=stepCost(nx,ny,water); if(c===Infinity) continue; const ni=ny*W+nx, nd=d+c; if(nd<dist[ni]){ dist[ni]=nd; prev[ni]=i; push(nd,ni); } }
    }
    return null;
  }
  const marks=()=>{ let n=0; for(const row of g) for(const t of row) if(t.marked) n++; return n; };
  // dig marks along a way (as a drag over each tile would); a bridge on its water, from the shore, once the library has the idea and the gold is there
  function markWay(path, most, wade){
    let n=0;
    for(const p of path){
      const t=g[p.y][p.x];
      if(t.type==='rock'&&isDiggable(t)&&!t.marked&&!isHidden(p.x,p.y)){ if(n>=most) break; t.marked=true; if(t.caveSensed) t.breakIn=true; n++; }
      else if(wade&&t.type==='water'&&!t.lava) continue;
      else if(t.type==='water'&&!t.room&&!t.queuedRoom&&roomOpen('bridge')){
        const shore=neighbors(p.x,p.y).some(([nx,ny])=>{ const q=g[ny][nx]; return ownFloor(q)||q.room==='bridge'||q.queuedRoom==='bridge'; });
        if(!shore||!roomCanPay(ROOM_TYPES.bridge)) break;
        roomPay(ROOM_TYPES.bridge); t.queuedRoom='bridge';
      } else if(t.type==='water'&&t.room!=='bridge'&&t.queuedRoom!=='bridge') break;       // (no bridge yet: dig up to the water, the warlocks get the idea from it)
    }
    return n;
  }
  // a hollow the imps heard: marked again, they break through (the player wants the way)
  function breakIn(){ for(const row of g) for(const t of row) if(t.caveSensed&&!t.marked&&t.type==='rock'&&isDiggable(t)){ t.marked=true; t.breakIn=true; } }
  // a site for a room: w x h tiles of seen rock or bare own ground, touching the player's ground, near the throne, little to dig.
  // walls: a library wants rock around it (a room tile next to open floor is a doorway and holds no shelf: a library among corridors had one shelf, the ideas waited for good)
  function findSite(wd,ht,maxFar,walls){
    let best=null;
    const tx=throneAt.x, ty=throneAt.y;
    for(let y0=2;y0+ht<=H-2;y0++) for(let x0=2;x0+wd<=W-2;x0++){
      const cx=x0+(wd-1)/2, cy=y0+(ht-1)/2, far=Math.abs(cx-tx)+Math.abs(cy-ty);
      if(far>(maxFar||16)) continue;
      let ok=true, rock=0, touch=false;
      for(let y=y0;y<y0+ht&&ok;y++) for(let x=x0;x<x0+wd;x++){
        const t=g[y][x];
        if(t.type==='rock'){ if(!fogSeen(t)||!isDiggable(t)||t.gem||isHidden(x,y)){ ok=false; break; } rock+=t.reinforced?2:1; }       // (its own reinforced walls it may dig: they take longer)
        else if(!(ownFloor(t)&&!t.room&&!t.queuedRoom)){ ok=false; break; }
        if(!touch&&(ownFloor(t)||neighbors(x,y).some(([nx,ny])=>ownFloor(g[ny][nx])))) touch=true;
      }
      if(!ok||!touch) continue;
      for(let y=y0-1;y<=y0+ht&&ok;y++) for(let x=x0-1;x<=x0+wd;x++){ const t=g[y]&&g[y][x]; if(t&&(t.room==='entrance'||t.room==='portal'||t.goodRoom)) ok=false; }       // (not against the entrance: the way in stays open)
      if(!ok) continue;
      let open=0;
      if(walls) for(let y=y0-1;y<=y0+ht;y++) for(let x=x0-1;x<=x0+wd;x++){ if(x>=x0&&x<x0+wd&&y>=y0&&y<y0+ht) continue; const t=g[y]&&g[y][x]; if(t&&t.type==='floor') open++; }
      const score=rock*2+far*3+open*4;
      if(!best||score<best.score) best={ x0, y0, w:wd, h:ht, score };
    }
    return best;
  }
  const siteTiles=s=>{ const out=[]; for(let y=s.y0;y<s.y0+s.h;y++) for(let x=s.x0;x<s.x0+s.w;x++) out.push({ x, y }); return out; };
  // the rooms it builds, in order (dormitory and store are free; hatchery and library a unit a tile), then what the research opens
  const plan=[ 'dormitory', 'hatchery', 'library', 'storage', 'dormitory', 'hatchery', 'library' ].map(type=>({ type }));
  const extras=[ 'training', 'arena', 'prison', 'tavern', 'temple', 'graveyard' ];
  let site=null, planned=0, extraDone=new Set();
  const roomCount=type=>computeRooms().filter(r=>r.type===type).length;
  function nextRoom(){
    // what the dungeon lacks first, as a player reads it in the log: a shelf for an idea (a bigger library has more), beds for the horde
    if(state.creatures.some(c=>c.kind==='warlock'&&!c.removed&&c.pendingTopic&&c.shelfWait>state.tickCount)&&roomCount('library')<5) return { type:'library', w:4, h:4, more:true };
    if(state.creatures.filter(c=>factionOf(c)==='evil'&&!c.removed&&c.bedWait>state.tickCount).length>=2&&roomCount('dormitory')<6) return { type:'dormitory', w:4, h:3, more:true };
    if(planned<plan.length) return plan[planned];
    const e=extras.find(type=>!extraDone.has(type)&&roomOpen(type)&&ROOM_TYPES[type]);
    return e?{ type:e, extra:true }:null;
  }
  function rooms(){
    if(!site){
      const want=nextRoom(); if(!want) return;
      const def=ROOM_TYPES[want.type], walls=want.type==='library';
      // the size it wants, else (another library for an idea without a shelf) a smaller one, near the throne, else farther
      const sizes=want.more&&walls?[[4,4],[4,3],[3,4],[3,3]]:[[want.w||3,want.h||3]];
      let s=null;
      for(const far of want.more?[16,26]:[16]){
        for(const [wd,ht] of sizes){
          const cost=def.costPerTile*wd*ht;
          if(state.gold<cost&&cost>0) continue;       // (the gold first: a site dug out for nothing lies idle)
          s=findSite(wd,ht,far,walls); if(s) break;
        }
        if(s) break;
      }
      if(!s) return;       // (no place yet: the dungeon grows and the fog lifts; it waits)
      site=Object.assign(s,{ type:want.type, extra:want.extra, more:want.more, since:state.tickCount });
    }
    const tiles=siteTiles(site);
    if(tiles.some(p=>{ const t=g[p.y][p.x]; return (t.room&&t.room!==site.type)||(t.queuedRoom&&t.queuedRoom!==site.type)||t.type==='water'||t.type==='bedrock'||(t.type==='floor'&&!t.owned&&t.goodRoom); })||state.tickCount-site.since>2500){
      site=null; return; }       // something else took the place (or it never got done): another site
    let rock=0, raw=0;
    tiles.forEach(p=>{ const t=g[p.y][p.x]; if(t.type==='rock'){ rock++; if(!t.marked&&isDiggable(t)){ t.marked=true; if(t.caveSensed) t.breakIn=true; } } else if(!t.owned) raw++; });
    if(rock||raw) return;
    const def=ROOM_TYPES[site.type];
    tiles.forEach(p=>{ const t=g[p.y][p.x]; if(!t.room&&!t.queuedRoom&&roomCanPay(def)){ roomPay(def); t.queuedRoom=site.type; } });
    if(tiles.every(p=>g[p.y][p.x].room===site.type)){
      built.push(site.type+'@'+state.tickCount); at('room_'+site.type);
      if(site.extra) extraDone.add(site.type); else if(!site.more) planned++;
      site=null;
    }
  }
  // gold: the nearest vein it sees, its tiles and the way to it (a limited number of marks at a time)
  function gold(){
    if(marks()>=cfg.maxMarks) return;
    const vein=(x,y)=>{ const t=g[y][x]; return t.type==='rock'&&t.gold&&!t.marked&&isDiggable(t)&&!t.gem; };
    const r=route(vein, false, 45)||route(vein, 'wade', 150);       // (the near ones first; then farther, through water too, as a player whose gold runs out would)
    if(!r){       // no vein left in reach: a diamond field (its gold never ends; the imps work it when there is nothing else to do)
      const gem=t=>t.type==='rock'&&t.gem&&isDiggable(t);
      let done=false;
      for(let y=1;y<H-1&&!done;y++) for(let x=1;x<W-1;x++){ const t=g[y][x]; if(gem(t)&&t.marked){ done=true; break; } }
      if(done) return;
      const r2=route((x,y)=>neighbors(x,y).some(([nx,ny])=>gem(g[ny][nx])), 'wade', 150);
      if(r2){ markWay(r2, cfg.maxMarks, true); const e=r2[r2.length-1]; neighbors(e.x,e.y).forEach(([nx,ny])=>{ const q=g[ny][nx]; if(gem(q)){ q.marked=true; at('diamond'); } }); }
      else for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const t=g[y][x]; if(gem(t)&&neighbors(x,y).some(([nx,ny])=>ownFloor(g[ny][nx]))){ t.marked=true; at('diamond'); return; } }
      return;
    }
    markWay(r, cfg.maxMarks, true);
    const end=r[r.length-1], seen=new Set([end.x+','+end.y]), q=[end]; let n=0;       // the vein around its end
    while(q.length&&n<12){ const p=q.shift(); for(const [nx,ny] of neighbors(p.x,p.y)){ const t=g[ny][nx], key=nx+','+ny; if(seen.has(key)) continue; seen.add(key);
      if(t.type==='rock'&&t.gold&&isDiggable(t)&&!t.gem&&!t.marked){ t.marked=true; n++; q.push({ x:nx, y:ny }); } } }
  }
  // the imps: one more while there is work for it and the gold to spare
  function imps(){
    const want=Math.min(cfg.maxImps, 4+Math.floor(built.length/2));       // (four early: digging is the start; more as the dungeon grows)
    if(state.imps.length>=want) return;
    const cost=summonCost(), next=nextRoom(), keep=site&&next?ROOM_TYPES[next.type].costPerTile*(next.w||3)*(next.h||3):0;
    if(state.gold>=cost+Math.min(keep,4)+1) document.getElementById('summonBtn').click();
  }
  const fighters=()=>state.creatures.filter(c=>factionOf(c)==='evil'&&!c.removed&&!c.unconscious&&c.kind!=='dungeonlord'&&c.kind!=='fly'&&!isLaborer(c)&&(SPECIES[c.kind]||{}).canFight);
  const portal=tilesOfRoom('portal'), portalMid=portal[Math.floor(portal.length/2)];
  let tunnelOn=false, bannerUp=false, calmSince=0;
  function attack(){
    const ready=planned>=3||state.tickCount>=cfg.tunnelAt*2;
    if(!tunnelOn&&state.tickCount>=cfg.tunnelAt&&ready){ tunnelOn=true; at('tunnel_start'); }
    if(!tunnelOn) return;
    const isPortal=(x,y)=>g[y][x].room==='portal', r=route(isPortal, false)||route(isPortal, true);       // (over water only where there is no other way)
    if(!r){ at('tunnel_blocked'); return; }
    const open=r.every(p=>{ const t=g[p.y][p.x]; return t.type==='floor'||t.room==='bridge'; });       // (the whole way dug, the water bridged: the imps can take it)
    if(open) at('tunnel_open');
    markWay(r, 80);
    // guards of the keep stand at the front of the way (the imps flee from them, the way never opens): the army goes there first, under the banner
    // on the last of the player's ground before them, as a player would; once the way is open the banner goes on into the portal
    const b=state.banners&&state.banners.evil, hero=(p,d)=>state.creatures.some(c=>c.category==='hero'&&!c.unconscious&&!c.removed&&!isLaborer(c)&&Math.abs(c.x-p.x)+Math.abs(c.y-p.y)<=d);
    // the fight at that banner over (no hero within 8 of it, and none at the front of the way, where the imps dig, for cfg.frontCalm ticks): it is taken in,
    // as a player would, and the creatures go back to their work. (It stood for good: in Goldstone every fighter stood at it for 3500 ticks after the guards
    // were dead, the warlocks too, and nobody studied the water the way crossed)
    if(bannerUp||!b||hero(b,8)||(r.length&&hero(r[0],6))) calmSince=state.tickCount;
    else if(state.tickCount-calmSince>=cfg.frontCalm){
      godSpellSet('banner'); godCast(b.x,b.y);
      if(!(state.banners&&state.banners.evil)){ at('front_banner_in'); return; }
      godSpellSet(null);
    }
    if(!bannerUp&&!open&&r.length){
      const front=r[0], near=(c,d)=>Math.abs(c.x-front.x)+Math.abs(c.y-front.y)<=d;
      const guards=hero(front,6);
      if(guards&&!(b&&near(b,8))&&fighters().length>=cfg.army&&state.gold>=GOD_SPELLS.banner.cost){       // (a banner still near the front stays where it is)
        const spot=neighbors(front.x,front.y).map(([x,y])=>({ x, y })).find(p=>ownFloor(g[p.y][p.x])&&spellGroundOk(p.x,p.y));
        if(spot){ godSpellSet('banner'); godCast(spot.x,spot.y); if(state.banners&&state.banners.evil) at('front_banner'); else godSpellSet(null); }
      }
    }
    if(!bannerUp&&open){
      const army=fighters();
      if(army.length>=cfg.army||state.tickCount>=cfg.bannerAt){
        if(state.gold<GOD_SPELLS.banner.cost) return;
        godSpellSet('banner'); godCast(portalMid.x,portalMid.y);
        if(state.banners&&state.banners.evil){ bannerUp=true; at('banner'); ev.armyAtBanner=army.length; ev.armyLevels=army.reduce((s,c)=>s+(c.level||1),0); ev.garrisonAtBanner=state.creatures.filter(c=>c.category==='hero'&&!c.unconscious&&!c.removed).length; }
        else godSpellSet(null);
      }
    }
  }
  // ---- what happens: the first time of each thing ----
  let lordDown=false, lordFalls=0, minThrone=w.throneHp, maxArmy=0, lastGood=null;
  const kinds=new Set(), attacks=[];       // the keep's attacks: when its banner went up, with how many, whether it reached the throne room
  function observe(){
    const ours=state.creatures.filter(c=>factionOf(c)==='evil'&&!c.removed&&c.kind!=='dungeonlord');
    if(ours.length) at('creature');
    ours.forEach(c=>kinds.add(c.kind));
    if(ours.some(c=>c.kind==='warlock')) at('warlock');
    maxArmy=Math.max(maxArmy,fighters().length);
    if(entranceFullyClaimed()) at('entrance');
    const k=state.keep;
    if(k&&k.recruited>=1) at('recruit');
    if(k&&k.recruited>=k.total) at('pool_spent');
    const heroes=state.creatures.filter(c=>c.category==='hero'&&!c.removed);
    if(heroes.some(c=>c.scout&&!c.unconscious)) at('scout');
    if(heroes.some(h=>!h.unconscious&&[-2,-1,0,1,2].some(dy=>[-2,-1,0,1,2].some(dx=>{ const q=g[h.y+dy]&&g[h.y+dy][h.x+dx]; return q&&q.owned; })))) at('contact');
    const gb=state.banners&&state.banners.good;
    if(gb){ at('enemy_banner'); if(g[gb.y][gb.x].room==='throne') at('enemy_banner_throne');
      if(!lastGood) attacks.push({ t:state.tickCount, n:heroes.filter(c=>!c.post&&!c.unconscious&&!c.guardRoot).length, throne:false });
      if(g[gb.y][gb.x].room==='throne') attacks[attacks.length-1].throne=true; }
    lastGood=gb;
    if(w.siege) at('siege');
  }
  window.__autoplay={ findSite, route, nextRoom, get site(){ return site; }, get planned(){ return planned; } };       // (for a look from a probe)
  // ---- the level ----
  for(let t=0;t<cfg.maxTicks&&!w.over;t++){
    gameTick();
    if(w.throneHp<minThrone) minThrone=w.throneHp;
    const att=attacks[attacks.length-1];
    if(att&&w.siege){ att.siege=(att.siege||0)+1; att.low=Math.min(att.low??100, Math.round(w.throneHp)); }       // (the ticks heroes stood in the throne room during this attack, the throne's lowest)
    const lord=state.creatures.find(c=>c.kind==='dungeonlord');
    const down=!!(lord&&lord.unconscious); if(down&&!lordDown){ lordFalls++; at('lord_down'); } lordDown=down;
    if(state.tickCount%cfg.every) continue;
    observe(); breakIn();
    if(!entranceFullyClaimed()){ const r=route((x,y)=>g[y][x].room==='entrance', false); if(r) markWay(r, 40); }
    imps(); rooms(); gold(); if(!cfg.defend) attack();
    if(cfg.trace&&state.tickCount%500===0){ const k=state.keep, isP=(x,y)=>g[y][x].room==='portal', r=tunnelOn&&(route(isP,false)||route(isP,true));
      const block=r&&r.find(p=>{ const t=g[p.y][p.x]; return !(t.type==='floor'&&t.owned)&&t.room!=='bridge'; });
      const bt=block&&g[block.y][block.x], why=!tunnelOn?'':!r?' no-way':!block?' all-own':` first-not-own ${block.x},${block.y}:${bt.type}${bt.lava?'(lava)':''}${bt.marked?'(marked)':''}${bt.queuedRoom?'(queued)':''}${bt.goodRoom?'(enemy room '+bt.goodRoom+')':''}${bt.room?'('+bt.room+')':''}${bt.enemy?'(enemy ground)':''} of ${r.length}, bridge ${roomOpen('bridge')?'known':'unknown'}`;
      trace.push(`  t${state.tickCount} gold ${state.gold} imps ${state.imps.length} rooms ${built.length} site ${site?site.type:'-'} marks ${marks()} army ${fighters().length} flies ${state.creatures.filter(c=>c.kind==='fly'&&!c.removed).length} keep ${k?k.recruited+'/'+k.total:'-'} heroes ${state.creatures.filter(c=>c.category==='hero'&&!c.removed&&!c.unconscious).length} throne ${Math.round(w.throneHp)} tunnel ${tunnelOn?'on':'-'}${why}${bannerUp?' BANNER':(state.banners&&state.banners.evil?' FRONT':'')}`); }
  }
  const k=state.keep;
  return { place:node.name, type:node.type, ai:k0?k0.profileId:'-', size:W+'x'+H, mods:`w${w.mods.waves} s${w.mods.size} l${w.mods.levelBonus} g${w.mods.gearTier} z${w.mods.wizards}`,
    over:w.over||'timeout', lostBy:w.lostBy||'', tick:state.tickCount, ev, minThrone:Math.round(minThrone), lordFalls, maxArmy, kinds:[...kinds].sort().join(','), built, gold:state.gold, imps:state.imps.length,
    pool:k0?k0.total:0, recruited:k?k.recruited:0, heroKills:w.heroKills||0, keepRooms:k?k.roomsBuilt:0, attacks, trace };
}

// one level in a fresh page (a worker runs it: everything it needs comes in its argument)
async function job(c){
  const { browser, page:p, errs }=await open();
  const res=await p.evaluate(playLevel, c);
  await browser.close();
  return Object.assign(res, { errs });
}
module.exports={ job, playLevel };

if(require.main===module) (async()=>{
  const maxTicks=Number(process.argv[2])||9000;
  const seeds=(process.argv[3]||'Alpha,Beta,Gamma,Delta').split(',');
  const cols=(process.argv[4]||'0').split(',').map(Number);
  const env=process.env, num=(k,d)=>env[k]!==undefined?Number(env[k]):d;
  const base={ maxTicks, round:num('ROUND',0), conquered:num('CONQUERED',0), army:num('ARMY',6), tunnelAt:num('TUNNEL',2000), bannerAt:num('BANNER',7000),
    maxImps:num('IMPS',6), frontCalm:num('CALM',500), maxMarks:24, every:10, trace:!!env.TRACE, defend:!!env.DEFEND };
  // the places: in each seed's world, the ordinary places (no gate, not the capital) of the chosen columns
  const { browser, page }=await open();
  const places=await page.evaluate(({ seeds, cols })=>seeds.flatMap(seed=>{ const wd=buildWorld(seed); return wd.nodes.filter(n=>cols.includes(n.col)&&n.type!=='capital'&&!OW.REGION_TYPES[n.type].gate).map(n=>({ seed, node:n.id, name:n.name, col:n.col })); }), { seeds, cols });
  await browser.close();
  const cases=places.filter(pl=>!env.ONLY||env.ONLY.split(',').some(o=>(pl.seed+' '+pl.name).includes(o))).map(pl=>Object.assign({}, base, pl, env.CAMPAIGN?{ round:pl.col, conquered:pl.col }:{})), t0=Date.now();
  const rows=await runJobs(__filename,'job',cases), errs=[];
  const T=v=>v===undefined?'    -':String(v).padStart(5);
  console.log('place                    type        ai          mods             end                  creature entrance recruit scout contact e-banner siege lord tunnel open banner army  throne attacks');
  rows.forEach((r,i)=>{ errs.push(...r.errs); const e=r.ev;
    console.log(`${(cases[i].seed+' '+r.place).slice(0,24).padEnd(24)} ${String(r.type).slice(0,11).padEnd(11)} ${String(r.ai).padEnd(11)} ${r.mods.padEnd(16)} ${(r.over+(r.lostBy?'/'+r.lostBy:'')+' '+r.tick+' ('+Math.round(r.tick*0.35/60)+'m)').padEnd(20)} ${T(e.creature)}    ${T(e.entrance)}   ${T(e.recruit)} ${T(e.scout)}  ${T(e.contact)}    ${T(e.enemy_banner)} ${T(e.siege)} ${String(r.lordFalls).padStart(4)} ${T(e.tunnel_start)} ${T(e.tunnel_open)} ${T(e.banner)} ${String(e.armyAtBanner??r.maxArmy).padStart(4)} ${String(r.minThrone).padStart(6)} ${r.attacks.map(a=>a.t+':'+a.n+(a.throne?'T':'')+(a.siege?`(${a.siege}t>${a.low})`:'')).join(' ')}`);
    if(base.trace){ console.log(`  rooms ${r.built.join(' ')} · kinds ${r.kinds} · keep ${r.recruited}/${r.pool}, rooms ${r.keepRooms} · heroes beaten ${r.heroKills}`); r.trace.forEach(l=>console.log(l)); }
  });
  const by=o=>rows.filter(r=>r.over===o), med=a=>{ const v=a.map(r=>r.tick).sort((x,y)=>x-y); return v.length?v[Math.floor(v.length/2)]:'-'; };
  console.log(`won ${by('won').length} (median ${med(by('won'))}), lost ${by('lost').length} (median ${med(by('lost'))}), timeout ${by('timeout').length}; the keep attacked ${rows.reduce((s,r)=>s+r.attacks.length,0)} times, ${rows.reduce((s,r)=>s+r.attacks.filter(a=>a.throne).length,0)} into the throne room; the Lord fell ${rows.reduce((s,r)=>s+r.lordFalls,0)} times`);
  if(errs.length){ console.log('page errors:\n  '+[...new Set(errs)].slice(0,8).join('\n  ')); process.exitCode=1; }
  console.log(`(${cases.length} levels in ${((Date.now()-t0)/1000).toFixed(1)} s; times are ticks, about 0.35 s each at speed 1)`);
})();
