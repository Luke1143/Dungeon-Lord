// A plain player for whole levels (roadmap stage 1, "a good level"; December 2026). The balance runs before put a fixed set of defenders into a
// throne room walled in for good: today the keep only attacks what it has seen, so nobody came, and creatures without a bed, food and wages left.
// This player plays a place from its start the way a plain player would, only through the player's own actions: dig marks (the imps do the rest),
// rooms paid by the tile, the imp button, the banner. It digs to the entrance (creatures come through it), to the nearest gold, lays out
// dormitory, hatchery, library and store (3x3 each, near the throne; a bigger library when an idea finds no shelf, another dormitory when
// creatures find no bed; then what the research opens), buys imps, then digs a tunnel to the enemy's portal (bridges once the library has
// the idea) and, when its army is ready, plants its banner in the portal: the last attack. Guards of the keep at the front of the way get
// the banner first, on its last ground before them; it is taken in once no hero has been near it nor at the front for a while. With no gold
// for a bridge the way needs and none coming, it tears down a room tile for it (the full cost comes back). It takes nothing else back, never
// retreats, never picks anything up, and it knows where bedrock and diamonds lie (a player sees them as soon as the imps get near).
// What it reports is the level's timeline: the first creature, the first recruit of the keep, its scout, the first contact, the enemy's banner,
// the throne's damage, the Dungeon Lord, the tunnel, the attack, the end; and the keep's attacks: tick:heroes, T when its banner reached
// the throne room, (n t > hp) when heroes stood in the throne room n ticks and brought it down to hp.
// Usage: node tools/autoplay.js [maxTicks=9000] [seeds, default Alpha,Beta,Gamma,Delta] [columns of the world map, default 0]
//   ARMY=n: fighters (no imps, flies or the Lord) before the banner goes up (default 6); TUNNEL=t: the tunnel starts at tick t at the earliest
//   (default 2000; it waits for the first three rooms too); CALM=t: its banner at the front is taken in after t ticks with no hero near it nor at
//   the front (default 500); ROUND=r and CONQUERED=n: the campaign's progress (default 0: the first levels);
//   CAMPAIGN=1: both follow the place's column instead (a player who took one place a column), and the Lord's level with them; POINTS=1 as well:
//   the skill points such a player has (one a column), spent as a run spends them (SKILLS, below); GATES=1: the gates and the capitals of these
//   columns instead of the ordinary places (the computer player digs to the boss there and plants its banner on him, as in a run);
//   DEFEND=1: it never digs to the portal nor plants its banner, it only builds and defends (how long the throne stands against the keep);
//   TUNE=memory.radius=6,measures.imp.dist=2: the desires' numbers (TUNING in game/13b-desires.js, a path into it) changed for this measurement;
//   DEATHS=1: what the imps were at when they died and who stood beside them (the summary counts them and their flights in any case);
//   TRACE=1: a line every 500 ticks for each level (WATCH=n as well: each imp's last choice of work and its way then, every n ticks); ONLY=name,name: only the places whose seed and name hold one of these. Every level plays without a browser in a page of its own, all cores at once
//   (tools/headless.js; JOBS=n limits them); BROWSER=1 plays in Chromium, one after another.
// RUN=1: whole runs instead (roadmap stage 2), one for each seed: the campaign from its first place on, through the buttons of the world map, until
//   the capital falls, a level is lost (the run is over) or a level is not over after maxTicks. Between the levels it reads the messages, spends
//   its skill points (SKILLS=id,id,...: the order, round after round; default the creatures' strength and life, then the Lord's) and goes forward:
//   the farthest column it reaches, a place not yet taken, one without an army, then the one where the fewest heroes wait, event places last.
//   In a gate and in the capital (the portal wins nothing there) it digs to the boss and plants its banner on him. MOVES=n: at most n moves (30).
const { open }=process.env.BROWSER ? require('../tests/lib') : require('./headless');
const { runJobs }=require('./headless');

// The player and the level, in the page (the function is sent there as text: it must not use any name from out here).
function playLevel(cfg){
  if(!cfg.inRun){       // one level: a new campaign with the progress asked for (in a run, the run has entered the place already)
    newCampaign(cfg.seed);
    campaign.round=cfg.round;
    campaign.conquered=world.nodes.filter(n=>n.id!==cfg.node&&n.type!=='capital'&&!OW.REGION_TYPES[n.type].gate).slice(0,cfg.conquered).map(n=>n.id);
    campaign.skills=campaign.skills||{};
    for(let i=0;i<(cfg.points||0);i++){ const id=cfg.skills[i%cfg.skills.length]; campaign.skills[id]=(campaign.skills[id]||0)+1; }       // (spent as a run spends them)
    startLevel(cfg.node);
  }
  setSpeed(0);
  const node=world.nodes[campaign.levelNode];
  const g=state.grid, W=WORLD_COLS, H=WORLD_ROWS, w=state.war, k0=state.keep;
  const lord0=state.creatures.find(c=>c.kind==='dungeonlord');
  const ev={}, at=(name)=>{ if(ev[name]===undefined) ev[name]=state.tickCount; };
  const trace=[], built=[];
  // ---- what the player knows and does ----
  const inside=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;
  const ownFloor=t=>t.type==='floor'&&t.owned;
  const roomOpen=type=>{ const topic=RESEARCH_TOPICS.find(tp=>tp.unlocksRoom===type); return !topic||isTopicUnlocked(topic.id); };
  // where imps died to a beast or the dragon (an awake creature of neither side beside the spot): a player sees it and leaves its lair alone:
  // nothing marked within its reach (its leash, leashOf in game/03-combat.js, and 3 more), the marks there taken away, the ways around it where
  // they can (Gamma Stonelookout: 34 imps went one after another to the veins beside the sleeping dragon, 80 tiles off, and he killed each of them)
  const deadly=[], lastAt=new Map();
  const nearDeadly=(x,y)=>deadly.some(p=>Math.abs(x-p.x)+Math.abs(y-p.y)<=p.r);
  function mourn(){
    const alive=new Set(state.imps.map(i=>i.id));
    for(const [id,p] of lastAt){
      if(alive.has(id)) continue;
      lastAt.delete(id);
      const beast=state.creatures.find(o=>factionOf(o)==='neutral'&&!o.unconscious&&!o.removed&&!o.dormant&&Math.abs(o.x-p.x)+Math.abs(o.y-p.y)<=5);
      if(!beast) continue;
      const lair=beast.home||p, r=(leashOf(beast)||6)+3;       // (a beast keeps to its home: its lair and how far it goes from it)
      if(!deadly.some(d=>d.x===lair.x&&d.y===lair.y)) deadly.push({ x:lair.x, y:lair.y, r }); at('imp_lost_to_beast');
      for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const t=g[y][x]; if(t.marked&&nearDeadly(x,y)) t.marked=false; }
    }
    state.imps.forEach(i=>lastAt.set(i.id,{ x:Math.round(i.x), y:Math.round(i.y) }));
  }
  // the cost of a step on the way: own ground nearly free, open ground walked, rock dug (gold a little cheaper: it pays), water only with bridges
  const stepCost=(x,y,water)=>{
    if(!inside(x,y)) return Infinity;
    if(deadly.length&&nearDeadly(x,y)) return 30+baseCost(x,y,water);
    return baseCost(x,y,water);
  };
  const baseCost=(x,y,water)=>{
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
  function breakIn(){ for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const t=g[y][x]; if(t.caveSensed&&!t.marked&&t.type==='rock'&&isDiggable(t)&&!(deadly.length&&nearDeadly(x,y))){ t.marked=true; t.breakIn=true; } } }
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
  // gold: the nearest vein it sees, its tiles and the way to it (a limited number of marks at a time); goldRose: when the treasury last grew (seen each tick)
  let goldPrev=0, goldRose=0;
  function gold(){
    if(marks()>=cfg.maxMarks) return;
    const vein=(x,y)=>{ const t=g[y][x]; return t.type==='rock'&&t.gold&&!t.marked&&isDiggable(t)&&!t.gem&&!(deadly.length&&nearDeadly(x,y)); };
    // the near ones first; farther, through water too, and a diamond field last, only once no vein is marked any more, as a player whose gold
    // runs out would. (It marked veins 60 to 90 tiles off while the near ones were still dug, and the imps went there, once a far order counted
    // for them (game/17-imps.js): the entrance was claimed later in 25 of 36 levels. Then it marked the diamond field as soon as every near vein
    // was marked: in Iota's Wolftower two of four imps walked 50 tiles to it, the entrance was not claimed before the first attack, the level lost)
    const veinMarked=anyTile(t=>t.type==='rock'&&t.gold&&!t.gem&&t.marked)&&state.tickCount-goldRose<600;       // (or no gold came for 600 ticks: marked veins the imps never reached held it back for good at Iota's dwarf gate)
    const r=route(vein, false, 45)||(!veinMarked&&route(vein, 'wade', 150));
    if(!r&&veinMarked) return;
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
  // the target of the attack: the enemy's portal; in a level with goals of its own (a gate, the capital: there the portal wins nothing) its boss,
  // wherever he stands (the way leads to a tile beside him, the banner goes onto him)
  const enemyBoss=()=>w.goals?state.creatures.find(c=>c.isBoss&&c.faction==='good'&&!c.unconscious&&!c.removed):null;
  if(w.goals&&!enemyBoss()) at('no_boss');
  function target(){
    const b=enemyBoss();
    return b ? { at:b, boss:b, is:(x,y)=>Math.max(Math.abs(x-b.x),Math.abs(y-b.y))<=1 } : { at:portalMid, is:(x,y)=>g[y][x].room==='portal' };
  }
  const targetRoute=tg=>route(tg.is, false)||route(tg.is, true);       // (over water only where there is no other way)
  const planted=p=>{ const e=state.banners&&state.banners.evil; return !!e&&e.x===p.x&&e.y===p.y; };       // (a banner elsewhere, at the front, does not count)
  let tunnelOn=false, bannerUp=false, calmSince=0;
  // no gold for the bridge the way needs, and none coming (the treasury has not grown for a while): a tile of a room torn down for it, as a
  // player would (tearing down gives the full cost back); the least needed rooms first, a tile without a book or a hatchery's brood. (Iota's and
  // Omikron's dwarf gate stayed open for good: the near veins dug out, a river between the dungeon and Alberich's hall, the idea of the bridge
  // known, no gold. The veins it had marked lay 70 to 85 tiles from the imps, beyond what their work is worth to them against a wall nearby
  // (the way costs a point a tile, game/17-imps.js): a marked vein was no gold coming)
  const TEAR=[ 'arena', 'training', 'temple', 'graveyard', 'prison', 'tavern', 'library', 'hatchery' ];
  let brokeSince=0, torn=0, goldSeen=0;
  function broke(r, banner){
    const shore=p=>neighbors(p.x,p.y).some(([nx,ny])=>{ const q=g[ny][nx]; return ownFloor(q)||q.room==='bridge'||q.queuedRoom==='bridge'; });
    const water=r.find(p=>{ const t=g[p.y][p.x]; return t.type==='water'&&!t.lava&&t.room!=='bridge'&&t.queuedRoom!=='bridge'; });
    const coming=state.gold>goldSeen; goldSeen=state.gold;
    const bridge=water&&shore(water)&&roomOpen('bridge')&&!roomCanPay(ROOM_TYPES.bridge);
    if(!(bridge||(banner&&state.gold<GOD_SPELLS.banner.cost))||coming){ brokeSince=state.tickCount; return; }
    if(state.tickCount-brokeSince<300) return;
    const busy=key=>state.libraryBooks[key]||(state.hatcheries[key]&&(state.hatcheries[key].chickens||[]).length);
    for(const type of TEAR){
      let pick=null;
      for(let y=1;y<H-1&&!pick;y++) for(let x=1;x<W-1;x++){ const t=g[y][x];
        if(t.room===type&&t.owned&&!busy(x+','+y)){ pick={ x, y }; break; } }
      if(!pick) continue;
      handleDemolishClick(pick.x, pick.y); torn++; at('tear_down');
      brokeSince=state.tickCount-280; goldSeen=state.gold;       // (the next tile soon, while the gold is still short; what it gave back is no gold coming)
      return;
    }
  }
  function attack(){
    const ready=planned>=3||state.tickCount>=cfg.tunnelAt*2;
    if(!tunnelOn&&state.tickCount>=cfg.tunnelAt&&ready){ tunnelOn=true; at('tunnel_start'); }
    if(!tunnelOn) return;
    const tg=target(), r=targetRoute(tg);
    // the banner follows the boss when he leaves it (he comes out to fight, or flees)
    if(bannerUp&&tg.boss){ const b=state.banners&&state.banners.evil;
      if(b&&Math.abs(b.x-tg.at.x)+Math.abs(b.y-tg.at.y)>3&&bannerTargetOk(tg.at.x,tg.at.y)&&state.gold>=GOD_SPELLS.banner.cost){
        godSpellSet('banner'); godCast(tg.at.x,tg.at.y); if(planted(tg.at)) at('banner_follow'); else godSpellSet(null); } }
    if(!r){ at('tunnel_blocked'); return; }
    const open=r.every(p=>{ const t=g[p.y][p.x]; return t.type==='floor'||t.room==='bridge'; });       // (the whole way dug, the water bridged: the imps can take it)
    if(open) at('tunnel_open');
    markWay(r, 80);
    // guards of the other side (the keep's heroes, a boss and his guards) stand at the front of the way and the imps flee from them, the way never
    // opens: the army goes there first, under the banner next to them, as a player would; once the way is open the banner goes on to the target.
    // The front is the way's first tile beyond the player's ground or the first the imps must still dig or bridge (a gate's hall wall lies beyond
    // the enemy's ground: at Iota's dwarf gate Alberich waits behind it, and the army stands there when the imps break through)
    const b=state.banners&&state.banners.evil, hero=(p,d)=>state.creatures.some(c=>factionOf(c)==='good'&&!c.unconscious&&!c.removed&&!isLaborer(c)&&(SPECIES[c.kind]||{}).canFight&&Math.abs(c.x-p.x)+Math.abs(c.y-p.y)<=d);
    const dig=r.find(p=>{ const t=g[p.y][p.x]; return !(t.type==='floor'||t.room==='bridge'); });
    const front=!bannerUp&&!open&&[r[0], dig].find(p=>p&&hero(p,6)), near=(c,d)=>Math.abs(c.x-front.x)+Math.abs(c.y-front.y)<=d;
    const armed=fighters().length>=cfg.army, frontWanted=front&&!(b&&near(b,8));       // (a banner still near the front stays where it is)
    broke(r, !bannerUp&&armed&&(open||frontWanted));       // (no gold for the bridge, or for the banner the ready army needs)
    // the fight at that banner over (no hero within 8 of it, and none at the front of the way, where the imps dig, for cfg.frontCalm ticks): it is taken in,
    // as a player would, and the creatures go back to their work. (It stood for good: in Goldstone every fighter stood at it for 3500 ticks after the guards
    // were dead, the warlocks too, and nobody studied the water the way crossed)
    if(bannerUp||!b||hero(b,8)||(r.length&&hero(r[0],6))||front) calmSince=state.tickCount;
    else if(state.tickCount-calmSince>=cfg.frontCalm){
      godSpellSet('banner'); godCast(b.x,b.y);
      if(!(state.banners&&state.banners.evil)){ at('front_banner_in'); return; }
      godSpellSet(null);
    }
    if(frontWanted&&armed&&state.gold>=GOD_SPELLS.banner.cost){
      // next to the front: the player's own ground first, else any floor the banner may stand on (neutral, or the enemy's before a hall wall),
      // else the last such tile on the way before it
      const by=neighbors(front.x,front.y).map(([x,y])=>({ x, y })), ok=p=>bannerTargetOk(p.x,p.y);
      const spot=by.find(p=>ownFloor(g[p.y][p.x])&&spellGroundOk(p.x,p.y))||by.find(ok)||r.slice(0, r.indexOf(front)).reverse().find(ok);
      if(spot){ godSpellSet('banner'); godCast(spot.x,spot.y); if(state.banners&&state.banners.evil) at('front_banner'); else godSpellSet(null); }
    }
    if(!bannerUp&&open){
      const army=fighters();
      if(army.length>=cfg.army||state.tickCount>=cfg.bannerAt){
        if(state.gold<GOD_SPELLS.banner.cost) return;
        godSpellSet('banner'); godCast(tg.at.x,tg.at.y);
        if(planted(tg.at)){ bannerUp=true; at('banner'); ev.armyAtBanner=army.length; ev.armyLevels=army.reduce((s,c)=>s+(c.level||1),0); ev.garrisonAtBanner=state.creatures.filter(c=>c.category==='hero'&&!c.unconscious&&!c.removed).length; }
        else godSpellSet(null);
      }
    }
  }
  // the imps' flights and deaths, each tick: how often one ran, what it was at when it died and who stood beside it (DEATHS=1 prints them)
  const impLast=new Map(), impDeaths=[]; let impFlights=0;
  function watchImps(){
    const now=new Map();
    for(const i of state.imps){ const was=impLast.get(i.id); if(i.state==='fleeing'&&(!was||was.state!=='fleeing')) impFlights++;
      now.set(i.id,{ x:i.x, y:i.y, state:i.state, task:i.task||'', cargo:i.cargoKind||'' }); }
    for(const [id,b] of impLast) if(!now.has(id)){
      const near=state.creatures.filter(o=>!o.removed&&!o.unconscious&&factionOf(o)!=='evil'&&Math.abs(o.x-b.x)+Math.abs(o.y-b.y)<=2).map(o=>o.kind).sort().join('+');
      impDeaths.push({ t:state.tickCount, doing:b.state+(b.task?'/'+b.task:'')+(b.cargo?':'+b.cargo:''), near:near||'-' }); }
    impLast.clear(); for(const [k,v] of now) impLast.set(k,v);
  }
  // ---- what happens: the first time of each thing ----
  let lordDown=false, lordFalls=0, lordAt=null, minThrone=w.throneHp, maxArmy=0, lastGood=null;
  const lordLog=[];
  const kinds=new Set(), attacks=[];       // the keep's attacks: when its banner went up, with how many against how many of ours, whether it reached the throne room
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
    const heroes=state.creatures.filter(c=>c.category==='hero'&&!c.removed&&factionOf(c)==='good');       // (the keep's: a site's neutral guards of a hero kind are no contact)
    if(heroes.some(c=>c.scout&&!c.unconscious)) at('scout');
    if(heroes.some(h=>!h.unconscious&&[-2,-1,0,1,2].some(dy=>[-2,-1,0,1,2].some(dx=>{ const q=g[h.y+dy]&&g[h.y+dy][h.x+dx]; return q&&q.owned; })))) at('contact');
    const gb=state.banners&&state.banners.good;
    if(gb){ at('enemy_banner'); if(g[gb.y][gb.x].room==='throne') at('enemy_banner_throne');
      if(!lastGood) attacks.push({ t:state.tickCount, n:heroes.filter(c=>!c.post&&!c.unconscious&&!c.guardRoot).length, army:fighters().length, throne:false });
      if(g[gb.y][gb.x].room==='throne') attacks[attacks.length-1].throne=true; }
    lastGood=gb;
    if(w.siege) at('siege');
  }
  window.__autoplay={ findSite, route, nextRoom, get site(){ return site; }, get planned(){ return planned; } };       // (for a look from a probe)
  // ---- the level ----
  for(let t=0;t<cfg.maxTicks&&!w.over;t++){
    gameTick(); watchImps();
    if(w.throneHp<minThrone) minThrone=w.throneHp;
    const att=attacks[attacks.length-1];
    if(att&&w.siege){ att.siege=(att.siege||0)+1; att.low=Math.min(att.low??100, Math.round(w.throneHp)); }       // (the ticks heroes stood in the throne room during this attack, the throne's lowest)
    const lord=state.creatures.find(c=>c.kind==='dungeonlord');
    const down=!!(lord&&lord.unconscious);
    if(down&&!lordDown){ lordFalls++; at('lord_down');       // each fall: where he fought (tiles from the throne), the other side's fighters around him there, his reserve then and when he rose
      const near=o=>Math.abs(o.x-lord.x)+Math.abs(o.y-lord.y)<=3||(g[o.y][o.x].room==='throne');
      lordLog.push({ t:state.tickCount, from:lordAt?Math.abs(lordAt.x-lord.x)+Math.abs(lordAt.y-lord.y):0, foes:state.creatures.filter(o=>factionOf(o)==='good'&&!o.unconscious&&!o.removed&&near(o)).length, pool:Math.round(w.lordPool) }); }
    if(!down&&lordDown&&lordLog.length) lordLog[lordLog.length-1].rose=Math.round(w.lordPool);
    lordDown=down; lordAt=lord&&!down?{ x:lord.x, y:lord.y }:lordAt;
    if(state.gold>goldPrev) goldRose=state.tickCount; goldPrev=state.gold;
    if(cfg.watchImps&&state.tickCount%cfg.watchImps===0) trace.push(`  t${state.tickCount} imps: `+state.imps.map(im=>{ const y=im._why, d=y&&y.deed&&y.tried.find(t=>t[0]===y.deed);       // (each imp's last choice and its way then)
      return d?`${y.deed}(${d[3]})`:im.state; }).join(' '));
    if(state.tickCount%cfg.every) continue;
    mourn(); observe(); breakIn();
    if(!entranceFullyClaimed()){ const r=route((x,y)=>g[y][x].room==='entrance', false); if(r) markWay(r, 40); }
    imps(); rooms(); gold(); if(!cfg.defend) attack();
    if(cfg.trace&&state.tickCount%500===0){ const k=state.keep, r=tunnelOn&&targetRoute(target());
      const block=r&&r.find(p=>{ const t=g[p.y][p.x]; return !(t.type==='floor'&&t.owned)&&t.room!=='bridge'; });
      const bt=block&&g[block.y][block.x], why=!tunnelOn?'':!r?' no-way':!block?' all-own':` first-not-own ${block.x},${block.y}:${bt.type}${bt.lava?'(lava)':''}${bt.marked?'(marked)':''}${bt.queuedRoom?'(queued)':''}${bt.goodRoom?'(enemy room '+bt.goodRoom+')':''}${bt.room?'('+bt.room+')':''}${bt.enemy?'(enemy ground)':''} of ${r.length}, bridge ${roomOpen('bridge')?'known':'unknown'}`;
      trace.push(`  t${state.tickCount} gold ${state.gold} imps ${state.imps.length} rooms ${built.length} site ${site?site.type:'-'} marks ${marks()} army ${fighters().length} flies ${state.creatures.filter(c=>c.kind==='fly'&&!c.removed).length} keep ${k?k.recruited+'/'+k.total:'-'} heroes ${state.creatures.filter(c=>c.category==='hero'&&!c.removed&&!c.unconscious).length} throne ${Math.round(w.throneHp)} tunnel ${tunnelOn?'on':'-'}${why}${bannerUp?' BANNER':(state.banners&&state.banners.evil?' FRONT':'')}`); }
  }
  const k=state.keep;
  return { place:node.name, type:node.type, ai:k0?k0.profileId:'-', size:W+'x'+H, mods:`w${w.mods.waves} s${w.mods.size} l${w.mods.levelBonus} g${w.mods.gearTier} z${w.mods.wizards}`,
    over:w.over||'timeout', lostBy:w.lostBy||'', wonBy:w.wonBy||'', tick:state.tickCount, lordLevel:lord0?lord0.level:0, ev, minThrone:Math.round(minThrone), lordFalls, lordLog:lordLog.map(f=>Object.assign(f, f.rose===undefined?{ end:Math.round(w.lordPool) }:{})), torn, maxArmy, kinds:[...kinds].sort().join(','), built, gold:state.gold, imps:state.imps.length, impsLost:impDeaths.length, impFlights, impDeaths,
    pool:k0?k0.total:0, recruited:k?k.recruited:0, heroKills:w.heroKills||0, keepRooms:k?k.roomsBuilt:0, attacks, trace };
}

// one level in a fresh page (a worker runs it: everything it needs comes in its argument)
async function job(c){
  const { browser, page:p, errs }=await open();
  if(c.tune) await p.evaluate(tune=>{ for(const [path,v] of tune){ const k=path.split('.'); let o=TUNING; for(const q of k.slice(0,-1)) o=o[q]; o[k[k.length-1]]=v; } }, c.tune);       // TUNE=: the desires' numbers changed
  const res=await p.evaluate(playLevel, c);
  await browser.close();
  return Object.assign(res, { errs });
}

// ---- a whole run (RUN=1): the campaign from its first place to the capital, on the world map through the player's own buttons ----
// One move on the world map (in the page): the messages read (the OK button), the skill points spent (the skill dialog, one button after
// another in the order cfg.skills, round after round), then the next place: forward (the farthest column it can reach), a place not yet taken,
// of those one without an army, then where the fewest heroes wait (event places last), and the attack button.
function runMove(cfg){
  const modal=document.getElementById('owModal'), read=()=>{ for(let i=0;i<50&&!modal.hidden;i++) document.getElementById('owModalOk').click(); };
  read();
  if(!campaign) return { end:'lost' };
  if((campaign.ng||0)>0) return { end:'capital' };
  if(campaign.skillPoints>0){
    owOpenSkills();
    while(campaign.skillPoints>0){
      const spent=Object.values(campaign.skills).reduce((s,v)=>s+v,0), id=cfg.skills[spent%cfg.skills.length];
      document.querySelector(`#owModalText button[data-skill="${id}"]`).click();
    }
    read();
  }
  const reach=owReachable().map(id=>world.nodes[id]);
  if(!reach.length) return { end:'stuck' };
  const fresh=reach.filter(n=>!owWasVisited(n.id)), pool=fresh.length?fresh:reach, col=Math.max(...pool.map(n=>n.col));
  const army=n=>(campaign.armies||[]).some(a=>a.at===n.id)?1:0, playable=n=>!!OW.REGION_TYPES[n.type].playable;
  const heroes=n=>playable(n)?keepPoolTotal(OW.levelMods(world,campaign,n)):Infinity;
  const pick=pool.filter(n=>n.col===col).sort((a,b)=>army(a)-army(b)||heroes(a)-heroes(b)||a.id-b.id)[0];
  const pw=OW.power(world,campaign).stats;
  const mv={ node:pick.id, place:pick.name, type:pick.type, col:pick.col, round:campaign.round, conquered:campaign.conquered.length, army:!!army(pick),
    skills:Object.assign({}, campaign.skills), artifacts:campaign.artifacts.length, allies:(campaign.allies||[]).length,
    power:OW.STAT_KEYS.map(k=>k.slice(0,4)+' '+Math.round(pw[k]*10)/10).join(', '), travel:owWasVisited(pick.id) };
  owSelected=pick.id; document.getElementById('owAttack').click();
  mv.level=screen==='level';
  return mv;
}
// the level over: the end screen as the player sees it (it settles the reward), and its button back to the world map
function runFinish(){
  updateWarUI();
  const reward=state.war.reward||null;
  document.getElementById('endBtn').click();
  return { reward, alive:!!campaign };
}
async function runJob(c){
  const { browser, page:p, errs }=await open();
  await p.evaluate(seed=>newCampaign(seed), c.seed);
  const steps=[]; let end='moves';
  try{
    for(let i=0;i<c.maxMoves;i++){
      const mv=await p.evaluate(runMove, c);
      if(mv.end){ end=mv.end; break; }
      steps.push(mv);
      if(!mv.level) continue;
      mv.lv=await p.evaluate(playLevel, Object.assign({}, c, { inRun:true }));
      if(mv.lv.over==='timeout'){ end='timeout'; break; }
      Object.assign(mv, await p.evaluate(runFinish));
    }
  }catch(e){ end='error'; errs.push(String(e.stack||e.message).split('\n').slice(0,6).join('\n    ')); }       // (with ?dev an error stops the game: the run ends there, the others go on)
  await browser.close();
  return { seed:c.seed, end, steps, errs };
}
module.exports={ job, runJob, playLevel, runMove, runFinish };

// RUN=1: one run for each seed, all at once; a line for each move and the end of the run
const SKILL_ORDER='creatureStr,creatureHp,lordHp,lordStr,lordReserve,impTempo,startGold';
async function runMain(base, seeds, env){
  const order=(env.SKILLS||SKILL_ORDER).split(',');
  const cases=seeds.map(seed=>Object.assign({}, base, { seed, skills:order, maxMoves:Number(env.MOVES)||30 })), t0=Date.now();
  const runs=await runJobs(__filename,'runJob',cases), errs=[];
  const T=v=>v===undefined?'    -':String(v).padStart(5), pts=s=>Object.values(s).reduce((a,v)=>a+v,0);
  runs.forEach(run=>{
    errs.push(...run.errs);
    const last=run.steps[run.steps.length-1], won=run.steps.filter(s=>s.lv&&s.lv.over==='won').length;
    console.log(`${run.seed}: ${run.end}${last?' at column '+last.col+' ('+last.type+')':''}, ${won} levels won, round ${last?last.round:0}`);
    console.log('  col type           place            round army heroes mods             lord pts art  end                  banner army throne attacks  power');
    run.steps.forEach(s=>{
      const head=`  ${String(s.col).padStart(3)} ${s.type.slice(0,14).padEnd(14)} ${s.place.slice(0,16).padEnd(16)} ${String(s.round).padStart(5)} ${s.army?'  yes':'    -'}`;
      if(!s.lv){ console.log(head+'   ('+(s.level?'the level ended in an error':s.travel?'travel':'event place')+')'); return; }
      const r=s.lv, e=r.ev;
      console.log(head+` ${String(r.pool).padStart(6)} ${r.mods.padEnd(16)} ${String(r.lordLevel).padStart(4)} ${String(pts(s.skills)).padStart(3)} ${String(s.artifacts).padStart(3)}  ${(r.over+(r.lostBy?'/'+r.lostBy:'')+(r.wonBy&&r.wonBy!=='standard'?'/'+r.wonBy:'')+' '+r.tick+' ('+Math.round(r.tick*0.35/60)+'m)').padEnd(20)} ${T(e.banner)} ${String(e.armyAtBanner??r.maxArmy).padStart(4)} ${String(r.minThrone).padStart(6)} ${String(r.attacks.length).padStart(7)}  ${s.power}${e.no_boss!==undefined?'  NO BOSS':''}${r.lordFalls?'  lord down '+r.lordFalls+'x: '+r.lordLog.map(f=>`t${f.t} ${f.from} out, ${f.foes} foes, ${f.pool}→${f.rose??f.end}${f.rose===undefined?'':' rose'}`).join('; '):''}${r.torn?'  torn down '+r.torn:''}`);
      if(base.trace){ console.log(`      rooms ${r.built.join(' ')} · kinds ${r.kinds} · keep ${r.recruited}/${r.pool} · heroes beaten ${r.heroKills}`); r.trace.forEach(l=>console.log('    '+l)); }
    });
  });
  const ends={}; runs.forEach(r=>{ ends[r.end]=(ends[r.end]||0)+1; });
  const levels=runs.flatMap(r=>r.steps.filter(s=>s.lv)), won=levels.filter(s=>s.lv.over==='won');
  console.log(`runs ${runs.length}: ${Object.keys(ends).map(k=>k+' '+ends[k]).join(', ')}; levels played ${levels.length}, won ${won.length}; ${Math.round(levels.reduce((s,l)=>s+l.lv.tick,0)*0.35/60)} minutes of play`);
  if(errs.length){ console.log('page errors:\n  '+[...new Set(errs)].slice(0,8).join('\n  ')); process.exitCode=1; }
  console.log(`(${runs.length} runs in ${((Date.now()-t0)/1000).toFixed(1)} s; times are ticks, about 0.35 s each at speed 1)`);
}

if(require.main===module) (async()=>{
  const maxTicks=Number(process.argv[2])||9000;
  const seeds=(process.argv[3]||'Alpha,Beta,Gamma,Delta').split(',');
  const cols=(process.argv[4]||'0').split(',').map(Number);
  const env=process.env, num=(k,d)=>env[k]!==undefined?Number(env[k]):d;
  const base={ maxTicks, round:num('ROUND',0), conquered:num('CONQUERED',0), army:num('ARMY',6), tunnelAt:num('TUNNEL',2000), bannerAt:num('BANNER',7000),
    maxImps:num('IMPS',6), frontCalm:num('CALM',500), maxMarks:24, every:10, trace:!!env.TRACE, watchImps:num('WATCH',0), defend:!!env.DEFEND,
    tune:env.TUNE?env.TUNE.split(',').map(s=>{ const [k,v]=s.split('='); return [k, v==='true'?true:v==='false'?false:isNaN(+v)?v:+v]; }):undefined };
  if(env.RUN){ await runMain(base, seeds, env); return; }
  // the places: in each seed's world, the ordinary places (no gate, not the capital) of the chosen columns; GATES=1: the gates and the capital instead
  const { browser, page }=await open();
  const gates=!!env.GATES;
  const places=await page.evaluate(({ seeds, cols, gates })=>seeds.flatMap(seed=>{ const wd=buildWorld(seed); return wd.nodes.filter(n=>cols.includes(n.col)&&(n.type==='capital'||!!OW.REGION_TYPES[n.type].gate)===gates).map(n=>({ seed, node:n.id, name:n.name, col:n.col })); }), { seeds, cols, gates });
  await browser.close();
  const progress=pl=>env.CAMPAIGN?{ round:pl.col, conquered:pl.col, points:env.POINTS?pl.col:0, skills:(env.SKILLS||SKILL_ORDER).split(',') }:{};
  const cases=places.filter(pl=>!env.ONLY||env.ONLY.split(',').some(o=>(pl.seed+' '+pl.name).includes(o))).map(pl=>Object.assign({}, base, pl, progress(pl))), t0=Date.now();
  const rows=await runJobs(__filename,'job',cases), errs=[];
  const T=v=>v===undefined?'    -':String(v).padStart(5);
  console.log('place                    type        ai          mods             end                  creature entrance recruit scout contact e-banner siege lord tunnel open banner army  throne attacks');
  rows.forEach((r,i)=>{ errs.push(...r.errs); const e=r.ev;
    console.log(`${(cases[i].seed+' '+r.place).slice(0,24).padEnd(24)} ${String(r.type).slice(0,11).padEnd(11)} ${String(r.ai).padEnd(11)} ${r.mods.padEnd(16)} ${(r.over+(r.lostBy?'/'+r.lostBy:'')+' '+r.tick+' ('+Math.round(r.tick*0.35/60)+'m)').padEnd(20)} ${T(e.creature)}    ${T(e.entrance)}   ${T(e.recruit)} ${T(e.scout)}  ${T(e.contact)}    ${T(e.enemy_banner)} ${T(e.siege)} ${String(r.lordFalls).padStart(4)} ${T(e.tunnel_start)} ${T(e.tunnel_open)} ${T(e.banner)} ${String(e.armyAtBanner??r.maxArmy).padStart(4)} ${String(r.minThrone).padStart(6)} ${r.attacks.map(a=>a.t+':'+a.n+'v'+a.army+(a.throne?'T':'')+(a.siege?`(${a.siege}t>${a.low})`:'')).join(' ')}`);
    if(base.trace){ console.log(`  rooms ${r.built.join(' ')} · kinds ${r.kinds} · keep ${r.recruited}/${r.pool}, rooms ${r.keepRooms} · heroes beaten ${r.heroKills}`); r.trace.forEach(l=>console.log(l)); }
  });
  const by=o=>rows.filter(r=>r.over===o), med=a=>{ const v=a.map(r=>r.tick).sort((x,y)=>x-y); return v.length?v[Math.floor(v.length/2)]:'-'; };
  console.log(`won ${by('won').length} (median ${med(by('won'))}), lost ${by('lost').length} (median ${med(by('lost'))}), timeout ${by('timeout').length}; the keep attacked ${rows.reduce((s,r)=>s+r.attacks.length,0)} times, ${rows.reduce((s,r)=>s+r.attacks.filter(a=>a.throne).length,0)} into the throne room; the Lord fell ${rows.reduce((s,r)=>s+r.lordFalls,0)} times; ${rows.reduce((s,r)=>s+r.impsLost,0)} imps lost, ${rows.reduce((s,r)=>s+r.impFlights,0)} flights of imps`);
  if(env.DEATHS){       // what the imps were at when they died, and who stood beside them
    const all=rows.flatMap(r=>r.impDeaths), count=f=>{ const m={}; all.forEach(d=>{ const k=f(d); m[k]=(m[k]||0)+1; }); return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', '); };
    console.log('the imps died '+count(d=>d.doing)); console.log('beside them '+count(d=>d.near)); }
  if(errs.length){ console.log('page errors:\n  '+[...new Set(errs)].slice(0,8).join('\n  ')); process.exitCode=1; }
  console.log(`(${cases.length} levels in ${((Date.now()-t0)/1000).toFixed(1)} s; times are ticks, about 0.35 s each at speed 1)`);
})();
