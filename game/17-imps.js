// Dungeon Lord, the level game: the imps: hauling, choosing a job, abilities and their tick.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// Startet einen Transportauftrag
function beginHaul(imp, kind, target, path){
  imp.cargoKind=kind;
  imp.cargoTile=target;
  imp.task='haulTake';
  imp.path=path;
  imp.state=path.length?'walking':'haulTake';
}

// The imps' work as a table: weight (what it is worth), the finder (nearest target and the way), where it is, and how it starts. order: an order of
// the player (dig, build, bridge, and fetching what the digging freed: the dungeon's own gold and ore, goldOwn and oreOwn, findHaulJob); its way
// counts only so far that it still scores a point above the wall next door (IMP_ORDER_FLOOR, the weight of reinforcing and one;
// TUNING.deeds[id].maxWay): at a point a tile without end, a tunnel marked to a far boss, its bridge and a vein beyond the river lost for good to
// the next wall to reinforce (Iota's dwarf gate: digging -1 with a way of 59, reinforcing 22 next door, the gate never reached; December 2026,
// docs/design.md, "Ganze Läufe"). Everything else goes first as before, near work by its way (with a cap of 24 tiles instead, an order worth at least 34,
// the imps claimed the entrance later than before in 13 of 36 places, earlier in 9; with this rule as before). The imps' own work goes by its whole
// way: with a cap on every job they fetched prisoners and gold from 80 tiles off too, beside a waking dragon (Gamma Stonelookout: 34 imps killed
// one after another).
const IMP_DIST_W=1, IMP_CROWD_W=15, IMP_CROWD_R=4;
// (gem, a marked diamond field: it never runs dry, so it is the lowest dig, after building and claiming (user, November 2026), but before corpses,
// items and walls, as in the list before the weights; at 8 below the walls, autoplay found a treasury empty for 5000 ticks while the imps reinforced)
// a corpse to a hatchery or a grave (CARGO.corpse): the corpse is the imp's until it takes it up (the reservation sweep keeps it while corpseTile is set)
const startCorpseHaul=(imp,j)=>{ const corpse=state.corpses.find(c=>c.x===j.target.x && c.y===j.target.y && !c.reservedBy); if(!corpse) return false; corpse.reservedBy=imp.id; imp.corpseTile=j.target; beginHaul(imp,'corpse',j.target,j.path); return true; };
const IMP_JOBS=[
  { id:'prisoner', w:80, find:imp=>findPrisonerJob(imp), at:j=>j.target, start:(imp,j)=>{ const pr=state.creatures.find(c=>carriable(c,true,true) && Math.round(c.x)===j.target.x && Math.round(c.y)===j.target.y); if(!pr) return false; pr.reservedBy=imp.id; beginHaul(imp,'prisoner',j.target,j.path); return true; } },
  { id:'gold', w:60, find:imp=>findHaulJob(imp), at:j=>j.pileTile, start:(imp,j)=>{ state.grid[j.pileTile.y][j.pileTile.x].reserved=imp.id; beginHaul(imp,'gold',j.pileTile,j.path); return true; } },
  { id:'goldOwn', w:60, order:true, find:imp=>findHaulJob(imp,true), at:j=>j.pileTile, start:(imp,j)=>{ state.grid[j.pileTile.y][j.pileTile.x].reserved=imp.id; beginHaul(imp,'gold',j.pileTile,j.path); return true; } },
  { id:'dig', w:58, order:true, find:imp=>findDigJob(imp), at:j=>j.digTile, start:(imp,j)=>{ imp.task='dig'; imp.digTile=j.digTile; imp.path=j.path; imp.state=imp.path.length?'walking':'digging'; imp.digProgress=0; return true; } },
  { id:'build', w:52, order:true, find:imp=>findBuildJob(imp), at:j=>j.target, start:(imp,j)=>{ state.grid[j.target.y][j.target.x].reserved=imp.id; imp.task='build'; imp.path=j.path; imp.buildTile=j.target; imp.state=imp.path.length?'walking':'building'; imp.digProgress=0; return true; } },
  { id:'bridge', w:52, order:true, find:imp=>findBuildBridgeJob(imp), at:j=>j.target, start:(imp,j)=>{ state.grid[j.target.y][j.target.x].reserved=imp.id; imp.task='buildBridge'; imp.path=j.path; imp.buildTile=j.target; imp.state=imp.path.length?'walking':'buildingBridge'; imp.digProgress=0; return true; } },
  { id:'ore', w:48, find:imp=>findOreHaulJob(imp), at:j=>j.pileTile, start:(imp,j)=>{ state.grid[j.pileTile.y][j.pileTile.x].reserved=imp.id; beginHaul(imp,'ore',j.pileTile,j.path); return true; } },
  { id:'oreOwn', w:48, order:true, find:imp=>findOreHaulJob(imp,true), at:j=>j.pileTile, start:(imp,j)=>{ state.grid[j.pileTile.y][j.pileTile.x].reserved=imp.id; beginHaul(imp,'ore',j.pileTile,j.path); return true; } },
  { id:'iron', w:46, find:imp=>findIronPickupJob(imp), at:j=>j.target, start:(imp,j)=>{ imp.smelterKey=j.key; beginHaul(imp,'iron',j.target,j.path); return true; } },
  { id:'smelt', w:44, find:imp=>findSmelterSupplyJob(imp), at:j=>j.target, start:(imp,j)=>{ imp.smelterKey=j.key; beginHaul(imp,'oreToSmelter',j.target,j.path); return true; } },
  { id:'claim', w:42, find:imp=>{ const r=findClaimJob(imp); return r&&{ path:r.path, target:r.target }; }, at:j=>j.target, start:(imp,j)=>{ state.grid[j.target.y][j.target.x].reserved=imp.id; imp.task='claim'; imp.path=j.path; imp.claimTile=j.target; imp.state=imp.path.length?'walking':'claiming'; imp.digProgress=0; return true; } },
  // in a cursed land (places.js) a corpse rises as a neutral undead CURSE_RISE_TICKS after death unless it is carried off: there it goes before most
  // work (Epsilon Goldfarm, December 2026: at the weight of an ordinary corpse 50 of 60 corpses rose, and the risen struck the Lord down)
  { id:'corpseCursed', w:56, find:imp=>placeHas('cursed')?findCorpseHaulJob(imp):null, at:j=>j.target, start:startCorpseHaul },
  { id:'corpse', w:30, find:imp=>findCorpseHaulJob(imp), at:j=>j.target, start:startCorpseHaul },
  { id:'item', w:28, find:imp=>findLooseItemJob(imp), at:j=>j.target, start:(imp,j)=>{ const item=state.looseItems.find(it=>it.x===j.target.x && it.y===j.target.y && !it.reservedBy && (it.kind==='equipment'||it.kind==='book')); if(!item) return false; item.reservedBy=imp.id;
      beginHaul(imp,item.kind==='equipment'?'gear':'book',j.target,j.path); return true; } },
  { id:'reinforce', w:22, find:imp=>findReinforceJob(imp), at:j=>j.wallTile, start:(imp,j)=>{ state.grid[j.wallTile.y][j.wallTile.x].reserved=imp.id; imp.task='reinforce'; imp.wallTile=j.wallTile; imp.path=j.path; imp.state=imp.path.length?'walking':'reinforcing'; imp.digProgress=0; return true; } },
  { id:'gem', w:32, find:imp=>findDigJob(imp,true), at:j=>j.digTile, start:(imp,j)=>{ imp.task='dig'; imp.digTile=j.digTile; imp.path=j.path; imp.state=imp.path.length?'walking':'digging'; imp.digProgress=0; return true; } }
];
// how many other imps are at this kind of work near this spot
// the imps' work is a decision point of the desires (game/13b-desires.js): each job is a measured deed, weighed as the table says (TUNING.deeds,
// weight w here), less its way and the imps already at that kind of work nearby (TUNING.measures.imp)
const IMP_ORDER_FLOOR=IMP_JOBS.find(J=>J.id==='reinforce').w+1;
IMP_JOBS.forEach(J=>{ if(TUNING.deeds[J.id]) throw new Error('desires: the deed id '+J.id+' is taken twice'); TUNING.deeds[J.id]=Object.assign({ need:'drive', weight:J.w, only:['imp'] }, J.order?{ maxWay:J.w-IMP_ORDER_FLOOR }:{}); MEASURED[J.id]=J; });
TUNING.points.imp=IMP_JOBS.map(J=>J.id);
TUNING.measures.imp={ dist:IMP_DIST_W, crowd:IMP_CROWD_W, crowdRadius:IMP_CROWD_R, mode:'best', job:true, danger:true };       // (danger: what it fled from, TUNING.danger)
function chooseImpJob(imp){ return !!decide(imp,'imp'); }
// An imp without a job holds no tile (code review, December 2026): what it had reserved for its work (a wall to dig or reinforce, ground to
// claim or build on, a pile to fetch, a hatchery to feed) is freed at once when its job ends or breaks off. Before, those reservations stayed
// until sweepReservations found them (every 40 ticks). What it carries (a corpse, an item, a prisoner) has its own way and is left to the sweep.
function releaseImpTiles(imp){
  for(const at of [imp.digTile,imp.claimTile,imp.buildTile,imp.wallTile,imp.cargoTile,imp.targetPile,imp.feedTile]){
    const t=at&&state.grid[at.y]&&state.grid[at.y][at.x]; if(t && t.reserved===imp.id) t.reserved=null; }
  if(imp.feedTile){ const h=state.hatcheries[hatcheryKey(imp.feedTile.x,imp.feedTile.y)]; if(h && h.reservedBy===imp.id) h.reservedBy=null; }
}
function resetImp(imp){
  releaseImpTiles(imp);
  imp.jobKind=null; imp.jobAt=null;
  imp.state='idle'; imp.task=null; imp.path=[]; imp.digTile=null; imp.wallTile=null; imp.claimTile=null; imp.buildTile=null; imp.feedTile=null; imp.corpseTile=null; imp.shelfTile=null; imp.cargoKind=null; imp.cargoTile=null; imp.digRequired=null; imp.digProgress=0;
  imp.targetPile=null; imp.targetStorage=null;
}

// Gold-Stufen: 1 Muenze, 2 Geldsack, 3 Diamant

const GOLD_DISPLAY_FACTOR=100; // rein kosmetisch: 1 interne Einheit = 100 angezeigtes Gold
function gd(amount){ return (amount*GOLD_DISPLAY_FACTOR).toLocaleString(typeof LANG!=='undefined'&&LANG==='en'?'en-US':'de-DE'); }

const GOLD_PILE_MAX=3; // pro Kachel stapelbar - passt zu 🪙/💰/💎

// Puts gold down on a tile. When it is full, the rest flows over onto free neighbouring tiles, so that nothing is lost silently when
// diamonds are mined. own: it is the dungeon's own (its imps mined it or carried it, the hand put it down): the tiles it lands on are
// marked (t.ownPile) and the imps fetch it wherever it lies (findHaulJob)
function dropOre(x, y, amount, own){
  return dropResource(x, y, amount, 'orePile', own);
}

function dropGold(x, y, amount, own){
  return dropResource(x, y, amount, 'goldPile', own);
}

function dropResource(x, y, amount, field, own){
  let left=amount;
  const visited=new Set();
  const queue=[{x,y}];
  while(left>0 && queue.length){
    const cur=queue.shift();
    const key=cur.x+','+cur.y;
    if(visited.has(key)) continue;
    visited.add(key);
    if(cur.x<0||cur.x>=WORLD_COLS||cur.y<0||cur.y>=WORLD_ROWS) continue;
    const t=state.grid[cur.y][cur.x];
    if(t.type==='floor'){
      const space=GOLD_PILE_MAX-(t[field]||0);
      if(space>0){
        const put=Math.min(space, left);
        t[field]=(t[field]||0)+put;
        left-=put;
        if(own) t.ownPile=true;
      }
    }
    if(left>0 && visited.size<40){
      neighbors(cur.x,cur.y).forEach(([nx,ny])=> queue.push({x:nx,y:ny}));
    }
  }
  return amount-left;       // what was put down
}

function goldIcon(amount){
  return amount>=3 ? '💎' : amount===2 ? '💰' : '🪙';
}

function carryCapacity(imp){
  const lvl=imp.level||1;
  if(lvl>=TELEPORT_LEVEL) return 3;
  if(lvl>=HASTE_LEVEL) return 2;
  return 1;
}

function hasteBonus(actor){
  return HASTE_BASE_BONUS + (actor.level||1)*HASTE_PER_LEVEL;
}

// How much undone work lies in the dungeon? Decides whether an imp is in a hurry.
function pendingWorkload(){
  let count=0;
  for(const row of state.grid){
    for(const t of row){
      if(t.marked) count++;
      else if(t.queuedRoom) count++;
      else if(t.goldPile) count++;
    }
  }
  return count;
}

function tryImpAbilities(imp){
  if(imp.hasteCooldown>0) imp.hasteCooldown--;
  if(imp.teleportCooldown>0) imp.teleportCooldown--;
  if(imp.hasteTicks>0) imp.hasteTicks--;

  if(imp.state!=='walking' || !imp.path.length) return;

  // Teleport (level 10): crosses long distances, but only onto own territory
  if((imp.level||1)>=TELEPORT_LEVEL && !imp.teleportCooldown && imp.path.length>=TELEPORT_MIN_PATH){
    const dest=imp.path[imp.path.length-1];
    const dt=state.grid[dest.y][dest.x];
    if(dt.type==='floor' && dt.owned){
      spawnEffect('teleportOut', imp.x, imp.y);
      imp.x=dest.x; imp.y=dest.y;
      imp.renderX=dest.x; imp.renderY=dest.y; // Teleport springt bewusst hart
      imp.path=[];
      spawnEffect('teleportIn', imp.x, imp.y);
      imp.teleportCooldown=TELEPORT_COOLDOWN;
      return;
    }
  }

  // Haste (level 5): the imp only hurries when it has a reason to:
  // much undone work in the dungeon, or it hauls a full load.
  if((imp.level||1)>=HASTE_LEVEL && !imp.hasteCooldown && !imp.hasteTicks && imp.path.length>=HASTE_MIN_PATH){
    const busyDungeon = pendingWorkload() >= HASTE_WORKLOAD_THRESHOLD;
    const heavyLoad = (imp.carryAmount||0) >= carryCapacity(imp);
    if(busyDungeon || heavyLoad){
      imp.hasteTicks=HASTE_DURATION;
      imp.hasteCooldown=HASTE_COOLDOWN;
    }
  }
}

function tickImp(imp){
  if(imp.held) return;
  if(isPossessed(imp)){ tickPossessed(imp); return; }
  tryImpAbilities(imp);
  const actions=actionCount(imp);
  for(let i=0;i<actions;i++){
    if(imp.held) return;
    tickImpOnce(imp);
  }
  // Haste: a chance of an extra action in the same tick (movement AND work)
  if(imp.hasteTicks>0 && !imp.held && rand() < hasteBonus(imp)) tickImpOnce(imp);
}

function tickImpOnce(imp){
  if(tickCombat(imp)) return;
  if(imp.held) return;
  if(imp.task==='dig' && imp.digTile){
    const t=state.grid[imp.digTile.y][imp.digTile.x];
    if(!t.marked || t.type==='floor'){
      resetImp(imp); return;
    }
    if(t.gem && (state.tickCount+imp.id)%10===0 && (findDigJob(imp)||findBuildJob(imp)||findClaimJob(imp))){ resetImp(imp); return; }       // a diamond field waits for other work
  }
  if(imp.task==='reinforce' && imp.wallTile){
    const t=state.grid[imp.wallTile.y][imp.wallTile.x];
    if(t.type==='floor' || t.reinforced || t.marked){
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp); return;
    }
    // reinforcing is the lowest work: digging and building come first, so a reinforcing imp looks up now and then (playtests: orders waited 500 to 1000 ticks)
    if((state.tickCount+imp.id)%10===0 && (findDigJob(imp)||findBuildJob(imp))){ if(t.reserved===imp.id) t.reserved=null; resetImp(imp); return; }
  }
  if(imp.task==='claim' && imp.claimTile){
    const t=state.grid[imp.claimTile.y][imp.claimTile.x];
    if(t.owned){
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp); return;
    }
  }
  if(imp.task==='build' && imp.buildTile){
    const t=state.grid[imp.buildTile.y][imp.buildTile.x];
    if(!t.queuedRoom || t.room){
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp); return;
    }
  }
  if(imp.task==='buildBridge' && imp.buildTile){
    const t=state.grid[imp.buildTile.y][imp.buildTile.x];
    if(t.queuedRoom!=='bridge' || t.type!=='water'){
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp); return;
    }
  }
  if(imp.task==='feedHatchery' && imp.feedTile){
    const h=state.hatcheries[hatcheryKey(imp.feedTile.x, imp.feedTile.y)];
    if(!h || (h.feedTimer>0 && h.reservedBy!==imp.id)){
      if(h && h.reservedBy===imp.id) h.reservedBy=null;
      resetImp(imp); return;
    }
  }
  if(imp.task==='haulTake' && imp.corpseTile){       // on its way to a corpse: it may have risen (a cursed land), rotted or been taken by the hand
    const still=state.corpses.some(c=>c.x===imp.corpseTile.x && c.y===imp.corpseTile.y && c.reservedBy===imp.id);
    if(!still){ resetImp(imp); return; }
  }

  if(imp.state==='idle'){
    // Traegt der Imp schon etwas? Dann erst abliefern.
    if(imp.carrying || imp.carryOre>0 || imp.carryIron>0 || imp.carryingCorpse || imp.carryingBook || imp.carryingPrisoner || imp.carryingChicken || imp.carryingFowl){
      const kind = imp.carrying ? 'gold' : imp.carryOre>0 ? 'ore' : imp.carryIron>0 ? 'iron'
                 : imp.carryingCorpse ? 'corpse' : imp.carryingPrisoner ? 'prisoner' : imp.carryingChicken ? 'chicken' : imp.carryingFowl ? 'fowl' : 'book';
      const def=CARGO[kind];
      const dest=def.findDest(imp);
      if(dest){
        imp.cargoKind=kind; imp.cargoTile=dest.target;
        imp.task='haulDeliver'; imp.path=dest.path;
        imp.state=imp.path.length?'walking':'haulDrop';
      } else {
        def.abandon(imp);
      }
      return;
    }
    let job=findPrisonFeedJob(imp);       // a hungry prisoner: a chicken now and then (rare by its own rule: one imp, one chicken a while), ahead of everything
    if(job){ beginHaul(imp,'chicken',job.target,job.path); return; }
    if(!state.imps.some(o=>o!==imp && (o.task==='cook' || (o.cargoKind==='fowl' && (o.task==='haulTake'||o.task==='haulDeliver'))))){       // the tavern: one imp at a time cooks or fetches
      job=findCookJob(imp);
      if(job){ imp.task='cook'; imp.kitchenKey=storageKey(job.room); imp.path=job.path; imp.state=imp.path.length?'walking':'cooking'; imp.digProgress=0; return; }
      job=findKitchenHaulJob(imp);
      if(job){ beginHaul(imp,'fowl',job.target,job.path); return; }
    }
    job=findFeedHatcheryJob(imp);       // food first: the hatchery's feeding is rare and short (playtest run 6: one imp hauling gold for ever, the creatures starved)
    if(job){
      state.hatcheries[hatcheryKey(job.feedTile.x, job.feedTile.y)].reservedBy=imp.id;
      imp.task='feedHatchery'; imp.path=job.path; imp.feedTile=job.feedTile;
      imp.state=imp.path.length?'walking':'feeding'; imp.digProgress=0;
      return;
    }
    job=findStokeJob(imp);       // a cold bath: stoke the stove (one imp per bath)
    if(job){ imp.task='stoke'; imp.bathKey=storageKey(job.room); imp.path=job.path; imp.state=imp.path.length?'walking':'stoking'; imp.digProgress=0; return; }
    // the rest is weighed, not listed (user, December 2026: "imps prefer work near them, and the fewer imps on a task the more it draws"): each kind of
    // work offers its nearest target; its worth is the kind's weight, less the way there, less the imps already at that kind of work close by
    if(chooseImpJob(imp)) return;
    idleAtThrone(imp);       // nothing to do: back to the throne room to loiter
    return;
  }

  if(imp.state==='walking'){
    stepAlong(imp);
    if(imp.path.length===0){
      if(imp.task==='dig') imp.state='digging';
      else if(imp.task==='loiter'){ imp.task=null; imp.state='idle'; imp.loiterCooldown=randInt(4,14); }
      else if(imp.task==='claim') imp.state='claiming';
      else if(imp.task==='reinforce') imp.state='reinforcing';
      else if(imp.task==='build') imp.state='building';
      else if(imp.task==='buildBridge') imp.state='buildingBridge';
      else if(imp.task==='feedHatchery') imp.state='feeding';
      else if(imp.task==='cook') imp.state='cooking';
      else if(imp.task==='stoke') imp.state='stoking';
      else if(imp.task==='haulTake') imp.state='haulTake';
      else if(imp.task==='haulDeliver') imp.state='haulDrop';
    }
    return;
  }

  if(imp.state==='digging'){
    const tx=imp.digTile.x, ty=imp.digTile.y;
    const res=interact(imp, tx, ty);

    if(res===null){ resetImp(imp); return; } // Wand weg oder Markierung aufgehoben

    if(res==='done'){
      if(!state.grid[ty][tx].gem) resetImp(imp); // a diamond field stays: it digs on there
      else { imp.digProgress=0; state.grid[ty][tx].reserved=null; resetImp(imp); }
    }
    return;
  }

  if(imp.state==='reinforcing'){
    const wx=imp.wallTile.x, wy=imp.wallTile.y;
    const res=interact(imp, wx, wy);
    if(res===null){
      const t=state.grid[wy][wx];
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp); return;
    }
    if(res==='done') resetImp(imp);
    return;
  }

  if(imp.state==='claiming'){
    const res=interact(imp, imp.claimTile.x, imp.claimTile.y);
    if(res===null || res==='done') resetImp(imp);
    return;
  }

  if(imp.state==='building'){
    const res=interact(imp, imp.buildTile.x, imp.buildTile.y);
    if(res===null || res==='done'){
      const t=state.grid[imp.buildTile.y][imp.buildTile.x];
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp);
    }
    return;
  }

  if(imp.state==='buildingBridge'){
    const res=interact(imp, imp.buildTile.x, imp.buildTile.y);
    if(res===null || res==='done'){
      const t=state.grid[imp.buildTile.y][imp.buildTile.x];
      if(t.reserved===imp.id) t.reserved=null;
      resetImp(imp);
    }
    return;
  }

  if(imp.state==='stoking'){
    const r=bathRooms().find(r=>storageKey(r)===imp.bathKey);
    if(!r){ imp.bathKey=null; resetImp(imp); return; }
    if(!swing(imp)) return;
    imp.digProgress++;
    if(imp.digProgress>=BATH_STOKE_TICKS){ bathOf(r).heat=100; logWork(imp,'Badehaus'); imp.bathKey=null; resetImp(imp); }
    return;
  }
  if(imp.state==='cooking'){
    const r=tavernRooms().find(r=>storageKey(r)===imp.kitchenKey), tv=r&&tavernOf(r), table=r&&freeTables(r)[0];
    if(!r || !tv.stock || !table){ imp.kitchenKey=null; resetImp(imp); return; }
    if(!swing(imp)) return;
    imp.digProgress++;
    if(imp.digProgress>=COOK_TICKS){ tv.stock--; tv.meals[table.x+','+table.y]=1; logWork(imp,'Küche'); imp.kitchenKey=null; resetImp(imp); }
    return;
  }
  if(imp.state==='feeding'){
    if(!swing(imp)) return; // Fehlschlag - dieser Schwung sass nicht
    imp.digProgress++;
    if(imp.digProgress>=FEED_TICKS){
      feedHatcheryAt(hatcheryKey(imp.feedTile.x, imp.feedTile.y), false);
      resetImp(imp);
    }
    return;
  }

  // ===== Generischer Transport =====
  // Aufheben, hinbringen, abliefern. Was genau getragen wird, steht in CARGO.
  if(imp.state==='haulTake'){
    const def=CARGO[imp.cargoKind];
    if(!def){ resetImp(imp); return; }
    const took=def.take(imp, imp.cargoTile.x, imp.cargoTile.y);
    if(!took){ resetImp(imp); return; }
    const dest=def.findDest(imp);
    if(!dest){
      def.abandon(imp);            // nichts aufnehmbar/abgebbar: Last wieder ablegen
      resetImp(imp);
      return;
    }
    imp.task='haulDeliver'; imp.path=dest.path; imp.cargoTile=dest.target;
    imp.state=imp.path.length?'walking':'haulDrop';
    return;
  }

  if(imp.state==='haulDrop'){
    const def=CARGO[imp.cargoKind];
    if(!def){ resetImp(imp); return; }
    def.drop(imp, imp.cargoTile.x, imp.cargoTile.y);
    imp.cargoKind=null; imp.cargoTile=null;
    resetImp(imp);
    return;
  }
}

