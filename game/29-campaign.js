// Dungeon Lord, the level game: screens, the campaign's save, level set-ups, the vault, starting and finishing a level, New Game Plus.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function showScreen(name){
  screen=name;
  document.getElementById('menuScreen').hidden = name!=='menu';
  document.getElementById('overworldScreen').hidden = name!=='overworld';
  document.getElementById('levelScreen').hidden = name!=='level';
  document.getElementById('arenaScreen').hidden = name!=='arena';
  document.getElementById('ludusScreen').hidden = name!=='ludus';
  if(name==='menu'){ document.getElementById('menuContinue').hidden=!campaign; document.getElementById('vaultInfo').textContent=vault.length?('Stase: '+vault.map(vaultLabel).join(', ')):''; }
  if(name==='overworld'){ owRefresh(); }
  document.body.classList.toggle('inLevel', name==='level');
  if(name==='level'){ resizeBoard(); jumpToThrone(); draw(); updateUI(); renderEventLog(); refreshRoomButtons(); }
}

async function saveCampaign(){
  try{
    if(campaign) await STORE.set(CAMPAIGN_KEY, JSON.stringify(campaign), false);
    else await STORE.delete(CAMPAIGN_KEY, false);
  }catch(e){ console.error('Kampagne nicht gespeichert', e); }
}
async function loadCampaign(){
  try{
    const res=await STORE.get(CAMPAIGN_KEY, false);
    if(res && res.value){
      const c=JSON.parse(res.value);
      if(c && c.seed!==undefined) return OW.initCampaign(c);
    }
  }catch(e){ console.error('Kampagne konnte nicht geladen werden', e); }
  return null;
}

function newCampaign(seed){
  campaign=OW.initCampaign({ seed, worldGen:WORLD_GEN, pos:-1, levelNode:null, inLevel:false });
  world=campaignWorld(campaign); owTerrainCache=null; owSelected=null;
  saveCampaign();
  showScreen('overworld');
  offerVault(()=>{});
}

// The dwarf king's hoard: a walled hall far from the throne, full of gold, with the king himself inside.
const LORD_RESPAWN_TICKS=500;
function spawnDungeonLord(){
  const th=tilesOfRoom('throne')[0]; if(!th) return;
  const ag=lordArtifactGear(campaign);
  const lvl=2+Math.floor(((campaign&&campaign.conquered&&campaign.conquered.length)||0)/2)+3*((campaign&&campaign.ng)||0);
  const lord=createBoss('dungeonlord', th.x, th.y, { faction:'evil', name:'Der Dungeon Lord', level:lvl, extraHp:20, gear:[ag.weapon||'hammer_plain', ag.armor||'heavyArmor_plain'], guard:true });
  state.creatures.push(lord);
  state.war.lordPool=Math.round(statMaxHp(lord)*skillMult('lordReserve'));
}
const BOSS_GEAR={ herakles:['hammer_epic','mediumArmor_epic'], dwarfking:['mace_epic','heavyArmor_epic','tower_epic'], oberon:['wandBolt_epic','lightArmor_epic'], arthur:['sword_epic','heavyArmor_epic','kite_epic'] };
const LEVEL_SETUPS={ dwarf_hoard:()=>setupDwarfHoard(), elf_grove:()=>setupElfGrove(), camelot:()=>setupCamelot(), capital_hall:()=>setupCapitalHall() };
function setupDwarfHoard(){
  const g=state.grid, portal=tilesOfRoom('portal')[0]||{x:99,y:99};
  let spot=null;
  for(let attempt=0;attempt<600&&!spot;attempt++){
    const x0=randInt(10,WORLD_COLS-11), y0=randInt(2,WORLD_ROWS-9);   // 9 x 7 block
    // phases: solid rock far from everything, then solid rock anywhere, then also through caves (never water, bedrock, gems or rooms)
    const phase=attempt<300?0:(attempt<450?1:2), cx=x0+4, cy=y0+3;
    if(!structureFits(cx,cy,4,3,phase<2?0:1) || homeBandTouches(x0,y0,x0+8,y0+6,true)) continue;       // (in the world, beyond the home band: terrain.js)
    if(phase===0 && (Math.abs(cx-throneAt.x)+Math.abs(cy-throneAt.y)<18 || Math.abs(cx-portal.x)+Math.abs(cy-portal.y)<7)) continue;
    spot={ cx, cy };
  }
  spot=spot||structureFallback(4,3,18,7);
  if(!spot) return false;
  const { cx, cy }=spot, x0=cx-4, y0=cy-3;
  for(let y=y0+1;y<=y0+5;y++) for(let x=x0+1;x<=x0+7;x++){
    const t=g[y][x], inHall=(y>=y0+2&&y<=y0+4&&x>=x0+2&&x<=x0+6);
    if(inHall){ t.type='floor'; t.owned=false; t.natural=false; t.goldPile=3; t.hoard=true; t.gold=false; t.ore=false; }
    else { t.type='rock'; t.gold=false; t.ore=false; t.natural=false; t.reinforced=true; t.fixed=true; }
    if(t.lava) t.lava=false;       // (built over a lava lake: only when no other place was left)
  }
  const king=createBoss('dwarfking', cx, cy, { name:'Alberich', level:4, extraHp:40, gear:BOSS_GEAR.dwarfking });
  state.creatures.push(king);
  return true;
}

// ---- level setups of the gates (one function per boss; registered in LEVEL_SETUPS) ----
// Whether a walled structure (half sizes hx, hy around a centre) may stand there. loose 0: only solid plain rock; 1: caves and veins too;
// 2: water and bedrock too (the structure is built over them). Never over a room, a diamond field or another structure.
function structureFits(cx,cy,hx,hy,loose){
  const g=state.grid;
  for(let y=cy-hy;y<=cy+hy;y++) for(let x=cx-hx;x<=cx+hx;x++){
    if(y<1||x<1||y>=WORLD_ROWS-1||x>=WORLD_COLS-1) return false;
    const t=g[y][x];
    if(t.room||t.gem||t.hoard||t.grove||t.castle) return false;
    if(loose<2 && (t.type==='bedrock'||t.type==='water')) return false;
    if(loose<1 && (t.type!=='rock'||t.gold||t.ore||t.natural)) return false;
  }
  return true;
}
// Finds a block of the map (half sizes hx, hy around a centre) for a walled structure; returns { cx, cy } or null.
function findStructureSpot(hx,hy,minThrone,minPortal){
  const portal=tilesOfRoom('portal')[0]||{x:99,y:99};
  for(let attempt=0;attempt<700;attempt++){
    const cx=randInt(hx+3,WORLD_COLS-hx-4), cy=randInt(hy+2,WORLD_ROWS-hy-3);
    const phase=attempt<350?0:(attempt<550?1:2);
    if(!structureFits(cx,cy,hx,hy,phase<2?0:1) || homeBandTouches(cx-hx-4,cy-hy-4,cx+hx+4,cy+hy+4,true)) continue;       // (with its gate's path, in the world beyond the home band)
    if(phase===0 && (Math.abs(cx-throneAt.x)+Math.abs(cy-throneAt.y)<minThrone || Math.abs(cx-portal.x)+Math.abs(cy-portal.y)<minPortal)) continue;
    return { cx, cy };
  }
  return structureFallback(hx,hy,minThrone,minPortal);
}
// No place found at random (a map of halls, caves and lakes leaves few blocks: Alpha's capital had 46 of 6144, the hall was not built and
// the level could not be won, December 2026): every block in turn, first as the last random phase takes them, then over water and bedrock
// too; of those, one far enough from the portal, the farthest from the throne.
function structureFallback(hx,hy,minThrone,minPortal){
  const portal=tilesOfRoom('portal')[0]||{x:99,y:99};
  for(const loose of [1,2]){
    let best=null, bestScore=-1;
    for(let cy=hy+2;cy<=WORLD_ROWS-hy-3;cy++) for(let cx=hx+3;cx<=WORLD_COLS-hx-4;cx++){
      if(!structureFits(cx,cy,hx,hy,loose)) continue;
      const score=Math.abs(cx-throneAt.x)+Math.abs(cy-throneAt.y)+(Math.abs(cx-portal.x)+Math.abs(cy-portal.y)>=minPortal?1000:0);
      if(score>bestScore){ best={ cx, cy }; bestScore=score; }
    }
    if(best) return best;
  }
  return null;
}
// The side of a structure that faces the throne (where its gate goes): returns [dx,dy] of the outward direction.
function gateSide(cx,cy){ const dx=2-cx, dy=2-cy; return Math.abs(dx)>Math.abs(dy) ? [dx<0?-1:1,0] : [0,dy<0?-1:1]; }

// Roots of the world tree: single root tiles hidden in solid rock all over the map. Each must be dug out.
function placeRoots(count, avoid){
  const g=state.grid, placed=[];
  const far=(x,y,list,d)=>list.every(p=>Math.max(Math.abs(p.x-x),Math.abs(p.y-y))>=d);
  for(let attempt=0;attempt<2000 && placed.length<count;attempt++){
    const x=randInt(3,WORLD_COLS-4), y=randInt(3,WORLD_ROWS-4), t=g[y][x];
    if(t.type!=='rock'||t.gold||t.ore||t.gem||t.room||t.natural||t.reinforced||t.fixed||t.root) continue;
    if(!neighbors(x,y).every(([nx,ny])=>g[ny][nx].type==='rock')) continue;
    if(Math.max(Math.abs(x-2),Math.abs(y-2))<9) continue;
    if(!far(x,y,placed,7) || !far(x,y,avoid,8)) continue;
    t.root=true; placed.push({ x, y });
  }
  return placed;
}

// Oberon's grove: a walled clearing around the world tree with one gate facing the throne. Oberon holds it and sends his
// warriors out from there. The tree's roots are scattered over the whole map (placeRoots); cutting them is the cunning way.
function setupElfGrove(){
  const g=state.grid, spot=findStructureSpot(5,5,20,8);
  if(!spot) return false;
  const { cx, cy }=spot, [ox,oy]=gateSide(cx,cy);
  for(let dy=-5;dy<=5;dy++) for(let dx=-5;dx<=5;dx++){
    const t=g[cy+dy][cx+dx], d=Math.max(Math.abs(dx),Math.abs(dy));
    t.gold=false; t.ore=false; t.natural=false; t.marked=false; if(t.lava) t.lava=false;
    if(d===5){ t.type='rock'; t.reinforced=true; t.fixed=true; }
    else if(d<=1){ t.type='bedrock'; t.tree=true; }
    else { t.type='floor'; t.owned=false; t.grove=true; }
  }
  // the gate: an opening in the ring facing the throne and a short path out
  const gx=cx+ox*5, gy=cy+oy*5;
  for(let k=0;k<=3;k++){
    const x=gx+ox*k, y=gy+oy*k; if(x<1||y<1||x>=WORLD_COLS-1||y>=WORLD_ROWS-1) break;
    const t=g[y][x]; if(t.type==='bedrock') break;
    t.type='floor'; t.reinforced=false; t.fixed=false; t.owned=false; t.grove=true; t.natural=false; t.gold=false; t.ore=false;
  }
  const inner=[0,1,2].map(k=>({ x:gx-ox*k, y:gy-oy*k }));
  const king=createBoss('oberon', cx-ox*3, cy-oy*3, { name:'Oberon', level:4, extraHp:30, gear:BOSS_GEAR.oberon });
  state.creatures.push(king);
  state.war.spawnTiles=inner;
  const roots=placeRoots(8, [{ x:cx, y:cy }, ...tilesOfRoom('portal')]);
  state.war.rootsTotal=roots.length;
  return true;
}

// Camelot: a castle with a gate facing the throne, the Round Table, King Arthur, three guards and the sword in the stone at the far end.
// The finale: the capital's hall. A great walled hall with one gate, the world's hero at its heart, elite guards and, on an altar, the lion pelt that makes him
// nearly invulnerable (taking it is the cunning way; he fights on, but can be hurt, and then bows to you).
function setupCapitalHall(){
  const g=state.grid, spot=findStructureSpot(8,6,20,8);
  if(!spot) return false;
  const { cx, cy }=spot, [ox,oy]=gateSide(cx,cy);
  for(let dy=-6;dy<=6;dy++) for(let dx=-8;dx<=8;dx++){
    const t=g[cy+dy][cx+dx], wall=Math.abs(dx)===8||Math.abs(dy)===6;
    t.gold=false; t.ore=false; t.natural=false; t.marked=false; if(t.lava) t.lava=false; t.castle=true;
    if(wall){ t.type='rock'; t.reinforced=true; t.fixed=true; }
    else { t.type='floor'; t.owned=false; }
  }
  const gateX=ox?cx+ox*8:cx, gateY=oy?cy+oy*6:cy;
  for(let k=0;k<=3;k++){
    const x=gateX+ox*k, y=gateY+oy*k; if(x<1||y<1||x>=WORLD_COLS-1||y>=WORLD_ROWS-1) break;
    const t=g[y][x]; if(t.type==='bedrock') break;
    t.type='floor'; t.reinforced=false; t.fixed=false; t.owned=false; t.natural=false; t.gold=false; t.ore=false; t.castle=true;
  }
  const px=cx-ox*(ox?6:3), py=cy-oy*(oy?4:3);        // the altar: opposite the gate
  g[py][px].pelt=true;
  const hero=createBoss('herakles', cx, cy, { name:'Herakles', level:7, extraHp:60, gear:BOSS_GEAR.herakles });
  state.creatures.push(hero);
  [[-4,-3],[4,-3],[-4,3],[4,3]].forEach(([dx,dy])=>{
    state.creatures.push(createBoss('paladin', cx+dx, cy+dy, { name:'Wächter der Halle', level:5, guard:true, gear:['mace_fine','heavyArmor_fine','kite_fine'] }));
  });
  state.war.spawnTiles=[0,1,2].map(k=>({ x:gateX-ox*(k+1), y:gateY-oy*(k+1) }));
  return true;
}
function setupCamelot(){
  const g=state.grid, spot=findStructureSpot(7,5,20,8);
  if(!spot) return false;
  const { cx, cy }=spot, [ox,oy]=gateSide(cx,cy);
  for(let dy=-5;dy<=5;dy++) for(let dx=-7;dx<=7;dx++){
    const t=g[cy+dy][cx+dx], wall=Math.abs(dx)===7||Math.abs(dy)===5;
    t.gold=false; t.ore=false; t.natural=false; t.marked=false; if(t.lava) t.lava=false; t.castle=true;
    if(wall){ t.type='rock'; t.reinforced=true; t.fixed=true; }
    else { t.type='floor'; t.owned=false; }
  }
  const gateX=ox?cx+ox*7:cx, gateY=oy?cy+oy*5:cy;
  for(let k=0;k<=3;k++){
    const x=gateX+ox*k, y=gateY+oy*k; if(x<1||y<1||x>=WORLD_COLS-1||y>=WORLD_ROWS-1) break;
    const t=g[y][x]; if(t.type==='bedrock') break;
    t.type='floor'; t.reinforced=false; t.fixed=false; t.owned=false; t.natural=false; t.gold=false; t.ore=false; t.castle=true;
  }
  g[cy][cx].table=true;
  const sx=cx-ox*(ox?5:3), sy=cy-oy*(oy?3:3);   // the stone: opposite the gate
  g[sy][sx].sword=true;
  const arthur=createBoss('arthur', cx+1, cy+1, { name:'Artus', level:5, extraHp:30, gear:BOSS_GEAR.arthur });
  state.creatures.push(arthur);
  [[-3,-2],[3,-2],[0,3]].forEach(([dx,dy])=>{
    const kg=createBoss('knight', cx+dx, cy+dy, { name:'Ritter der Tafelrunde', level:3, guard:true, gear:['sword_fine','heavyArmor_fine','kite_fine'] });
    state.creatures.push(kg);
  });
  state.war.spawnTiles=[0,1,2].map(k=>({ x:gateX-ox*(k+1), y:gateY-oy*(k+1) }));
  return true;
}

// ===== The vault (docs/design.md, "Die Vault") =====
// Outside any campaign: what the player puts into stasis survives permadeath. In: drop a creature or a piece of gear on a seal in a library.
// Out: at the start of a new world the player picks what to take; gear goes to the Dungeon Lord, creatures appear at the entrance of the first level.
const VAULT_KEY='dungeon-lord-vault-v1';
let vault=[];
async function saveVault(){ try{ await STORE.set(VAULT_KEY, JSON.stringify(vault), false); }catch(e){ console.error('Stase nicht gespeichert', e); } }
async function loadVault(){ try{ const res=await STORE.get(VAULT_KEY, false); if(res&&res.value){ const v=JSON.parse(res.value); if(Array.isArray(v)) return v; } }catch(e){ console.error('Stase konnte nicht geladen werden', e); } return []; }
function vaultLabel(e){
  if(e.k==='item') return instLabel(e.inst);
  return `${e.name} (${(SPECIES[e.species]||{label:e.species}).label}, Stufe ${e.level||1})`;
}
function findSealSpot(imp){
  const taken=new Set(state.looseItems.filter(it=>it.itemId==='seal_stasis').map(it=>it.x+','+it.y));
  const tiles=new Set(); roomsOfType('library',1).forEach(r=>r.tiles.forEach(t=>{ if(!taken.has(t.x+','+t.y)) tiles.add(t.x+','+t.y); }));
  return tiles.size ? bfsFind(imp.x,imp.y,(x,y)=>tiles.has(x+','+y)) : null;
}
function sealAt(x,y){ return state.looseItems.find(it=>it.itemId==='seal_stasis' && it.x===x && it.y===y && state.grid[y][x].room==='library'); }
const VAULT_STATS=['baseHp','baseStrength','baseDefense','baseDex','baseSpeed','baseTempo','luck','loyalty','kills'];
function vaultEntryOf(c){
  const e={ k:'creature', species:c.kind||'imp', name:c.name, level:c.level||1, xp:c.xp||0, evilHero:c.category==='hero'||c.corrupted?!!c.corrupted:false, stats:{}, inventory:(c.inventory||[]).map(i=>{ const a=asInstance(i); return { id:a.id, q:a.q, s:a.s, pp:a.pp, mk:a.mk, pf:a.pf }; }) };
  VAULT_STATS.forEach(k=>{ if(c[k]!==undefined) e.stats[k]=c[k]; });
  return e;
}
// the held thing is dropped on a seal: it leaves the world. Returns true when the drop was used up.
// ----- Opfern (docs/design.md, "Eigenschaften statt Kombinationstabelle"): the temple asks "what is your offering value?" and everything answers.
// An enemy creature's value is its level (heroes count double), gear is worth its grade times its quality. The altar's reward: the dark side's mood and loyalty
// rise, and a great offering heals and spurs on every creature of ours for a while.
const OFFER_TIER={ crude:1, plain:2, fine:4, epic:8 };
function offeringValue(kind,o){
  if(kind==='equipment'){ const d=itemDef(o.itemId); return d&&d.type!=='seal' ? Math.round((OFFER_TIER[d.tier]||1)*(o.q||1)*10)/10 : 0; }
  if(o.kind==='dungeonlord' || o.isBoss || factionOf(o)==='evil') return 0;                 // only enemies go on the altar
  if(!o.unconscious && !o.imprisoned) return 0;                                              // and only the helpless
  return (o.level||1)*(o.category==='hero'?2:1)*(o.fallen?2:1);
}
function tryOffer(x,y){
  if(!heldEntity || state.grid[y][x].room!=='temple' || !altarSpots().some(s=>s.x===x&&s.y===y)) return false;
  const h=heldEntity, o=h.obj, v=h.kind==='equipment'?offeringValue('equipment',o):offeringValue('creature',o);
  if(v<=0){ setInspect('Der Altar verlangt ein Opfer von Wert: einen wehrlosen Feind oder ein Stück Ausrüstung.'); return true; }
  const what=h.kind==='equipment'?instLabel(looseInst(o)):actorLabel(o);
  if(h.kind!=='equipment'){ state.creatures=state.creatures.filter(c=>c!==o); }
  const mood=Math.min(30,Math.round(v*2)), loyal=Math.max(1,Math.round(v/2));
  state.creatures.forEach(c=>{ if(factionOf(c)!=='evil' || c.category==='beast' || c.kind==='imp') return;
    if(c.happiness!==undefined) c.happiness=Math.min(100,c.happiness+mood); if(c.loyalty!==undefined) c.loyalty=Math.min(100,c.loyalty+loyal);
    if(v>=10 && !c.unconscious){ c.hp=c.maxHp; c.rallyTicks=60; } });
  spawnEffect('teleportOut', x, y); emitFx('claim', x, y);
  logEvent(`${what} wird auf dem Altar dargebracht (Wert ${v}). ${v>=10?'Ein Beben geht durch den Dungeon: alle stehen gestärkt auf.':'Die Dunkelheit ist zufrieden.'}`, x, y);
  setInspect(`Opfer dargebracht: ${what} (Wert ${v}).`);
  heldEntity=null; exitPickMode(); draw(); updateUI(); markDirty();
  return true;
}
function tryStasis(x,y){
  const seal=sealAt(x,y); if(!seal || !heldEntity) return false;
  const h=heldEntity, o=h.obj;
  let entry;
  if(h.kind==='equipment'){
    if(o.itemId==='seal_stasis'){ setInspect('Das Siegel braucht etwas anderes, das es verschlingen kann.'); return true; }
    entry={ k:'item', inst:{ id:o.itemId, q:o.q||1, s:o.s, pp:o.pp, mk:o.mk, pf:o.pf } };
  } else if(h.kind==='imp' || SPECIES[h.kind]){
    if(o.kind==='dungeonlord' || o.isBoss || factionOf(o)!=='evil'){ setInspect('Das Siegel nimmt nur die Eurigen — nicht den Dungeon Lord, keinen Boss und keinen Feind.'); return true; }
    entry=vaultEntryOf(o);
    state.creatures=state.creatures.filter(c=>c!==o); state.imps=state.imps.filter(c=>c!==o);
    if(o.lairTile){ const lt=state.grid[o.lairTile.y][o.lairTile.x]; if(lt.lairOwner===o.id) lt.lairOwner=null; }
  } else { setInspect('Das Siegel kann das nicht in Stase nehmen.'); return true; }
  state.looseItems=state.looseItems.filter(it=>it!==seal);
  vault.push(entry); saveVault();
  spawnEffect('teleportOut', x, y);
  logEvent(`${vaultLabel(entry)} verschwindet in der Stase. Das Siegel zerfällt.`, x, y);
  setInspect(`${vaultLabel(entry)} liegt jetzt in der Vault und überdauert den Tod dieser Welt.`);
  heldEntity=null; exitPickMode(); draw(); updateUI(); markDirty();
  return true;
}
// a new world: choose what leaves stasis
function offerVault(then){
  if(!vault.length){ then(); return; }
  const rows=vault.map((e,i)=>`<label class="goodRow"><input type="checkbox" class="vaultPick" data-i="${i}" checked> ${vaultLabel(e)}</label>`).join('');
  owModal('Die Stase öffnet sich', `<p>Was nehmt Ihr in die neue Welt mit? Ausrüstung geht an den Dungeon Lord, Kreaturen erscheinen am Eingang des ersten Levels.</p>${rows}`, ()=>{
    const picked=[...document.querySelectorAll('.vaultPick')].filter(c=>c.checked).map(c=>+c.dataset.i);
    campaign.carry=picked.map(i=>vault[i]);
    vault=vault.filter((_,i)=>!picked.includes(i)); saveVault(); saveCampaign(); then();
  });
}
function restoreFromVault(e,x,y){
  const k=e.species; let c;
  if(k==='imp') c=createImp(x,y); else if(k==='warlock') c=createWarlock(x,y); else if(k==='hound') c=createHound(x,y);
  else if(k==='beetle') c=createBeetle(x,y); else if(k==='fly') c=createFly(x,y); else if(HORDE_KINDS.has(k)||BEAST_KINDS.has(k)) c=createHorde(k,x,y);
  else { c=createHero(k,x,y); convertPrisoner(c); }
  Object.assign(c, e.stats); c.name=e.name; c.level=e.level; c.xp=e.xp;
  c.maxHp=statMaxHp(c); c.hp=c.maxHp; c.inventory=e.inventory.slice();
  return c;
}
function applyCarry(){
  const carry=campaign&&campaign.carry; if(!carry||!carry.length) return;
  const lord=state.creatures.find(c=>c.kind==='dungeonlord');
  const ent=[]; for(let y=0;y<WORLD_ROWS;y++) for(let x=0;x<WORLD_COLS;x++) if(state.grid[y][x].room==='entrance') ent.push({x,y});
  carry.forEach(e=>{
    if(e.k==='item'){ if(lord){ lord.inventory=lord.inventory||[]; lord.inventory.push(e.inst); } return; }
    const at=ent.length?ent[Math.floor(rand()*ent.length)]:throneAt;
    const c=restoreFromVault(e,at.x,at.y);
    if(c.kind==='imp') state.imps.push(c); else state.creatures.push(c);
    logEvent(`${c.name} erwacht aus der Stase.`, at.x, at.y);
  });
  campaign.carry=null; saveCampaign();
}

// Fresh level state; the single place that resets all counters. Made from the place's seed (the campaign's seed and the place): the same place
// comes out the same, and its simulation stream (state.rng) too.
function startLevel(nodeId){ return withRandom(mulberry32(hashSeed(String(campaign.seed)+'/place/'+nodeId)), ()=>startLevelSeeded(nodeId)); }
function startLevelSeeded(nodeId){
  if(typeof FX!=='undefined') FX.reset();
  const n=world.nodes[nodeId];
  campaign.levelNode=nodeId; campaign.inLevel=true;
  saveCampaign();
  const mods0=OW.levelMods(world,campaign,n);   // global hero power plus what this region adds
  const recipe=PLACES.recipe(n,(LOCATION_TYPES[n.type]&&LOCATION_TYPES[n.type].gen)||{},keepPoolTotal(mods0));       // the place's traits (places.js): map, keep, forces
  levelGen=recipe.gen;
  impIdCounter=0; creatureIdCounter=1; eventIdCounter=0; chickenIdCounter=0; corpseIdCounter=0;       // (the ids of a level do not depend on what was played before; reset before the level is made, so what it makes keeps its ids)
  state=makeDefaultState();
  fitMinimap();
  state.war.difficulty=0;
  state.war.mods=mods0; state.war.recipe=recipe;
  state.war.champions=(campaign.champions||[]).slice(); campaign.champions=[];
  campaign.ambush=0;
  state.war.regionName=n.name;
  campaign.fauna=campaign.fauna||{};       // the wild of the region (FAUNA in game/15-horde.js): rolled the first time, then kept
  if(!campaign.fauna[n.id]) campaign.fauna[n.id]=rollFauna(campaign.seed, n.id, n.col, [recipe.biome].concat(recipe.mods.map(m=>m.id)));
  state.war.fauna=Object.assign({}, campaign.fauna[n.id]);
  { const rt=LOCATION_TYPES[n.type];
    state.war.goals = rt.goals ? rt.goals.map(g=>Object.assign({}, g)) : null;
    state.war.heroPool = rt.heroPool ? rt.heroPool.slice() : null;
    state.war.spawnAt = rt.spawnAt || 'portal';
    state.war.side = rt.sideGoal ? Object.assign({}, rt.sideGoal) : null; state.war.takenTiles={}; state.war.heroKills=0;
    if(rt.setup && LEVEL_SETUPS[rt.setup]) LEVEL_SETUPS[rt.setup]();
    if(state.war.goals && state.war.rootsTotal) state.war.goals.forEach(g=>{ if(g.id==='undermine_roots') g.total=state.war.rootsTotal; });
    initKeep(rt, state.war.mods, !(state.war.spawnTiles&&state.war.spawnTiles.length), recipe.keep);
    (campaign.allies||[]).forEach((a,ai)=>{ const off=[[0,0],[-1,0],[1,0],[0,-1],[0,1]][ai%5], throneTile=[throneAt.x+off[0],throneAt.y+off[1]]; const b=createBoss(a.kind, throneTile[0], throneTile[1], { faction:'evil', name:a.name, level:a.level, extraHp:40, gear:BOSS_GEAR[a.kind] }); state.creatures.push(b); logEvent(`${a.name} steht euch als Verbündeter zur Seite.`, throneAt.x, throneAt.y); }); }
  if(recipe.beasts) spawnNeutralBeasts(recipe.beasts);
  placeSites(recipe.sites);
  homeBand=null;       // (the level is made: terrain.js)
  state.gold+=SKILLS.find(s=>s.id==='startGold').gold*skillRank('startGold');       // (it gave 150 units a point, 15,000 shown, where its text said 150: a level's whole economy is some 50 units)
  spawnDungeonLord();
  applyCarry();
  updateFog();
  creatureIdCounter=1+Math.max(0,...state.creatures.concat(state.imps).map(c=>c.id||0));       // (not 0: the keep, the beasts, the sites and the lord already have ids)
  selectedRoomTiles=null; lastInspectTile=null; inspectIndex=0;
  document.querySelectorAll('.roomBtn[data-room]').forEach(b=>{ if(RESEARCH_TOPICS.some(t=>t.unlocksRoom===b.dataset.room)) b.hidden=true; });
  refreshRoomButtons();
  jumpCameraTo(throneAt.x, throneAt.y);
  document.getElementById('levelSubtitle').textContent=`${n.name} (${LOCATION_TYPES[n.type].label}) — Runde ${campaign.round+1}. Erobert das Weltportal, bevor die Helden euren Thronsaal einnehmen`;
  state.war.mods.notes.forEach(t=>logEvent('Gegner: '+t, throneAt.x, throneAt.y));
  PLACES.describe(n,keepPoolTotal(mods0),true,true).forEach(r=>logEvent(`${r.k}: ${r.v}. ${r.t}`, throneAt.x, throneAt.y));       // what this place is, now that the Dungeon Lord stands in it
  markDirty();
  showScreen('level');
}

// Called by the end overlay button of a level
// New Game Plus: a new, harder world. The Dungeon Lord keeps everything (skill ranks, artifacts, allies, curses); the round counter and the strength
// of the good side keep growing (OW.power multiplies by the NG factor). Defeat still ends everything (permadeath).
function startNewGamePlus(w){
  const prev=campaign, ng=(prev.ng||0)+1, base=prev.baseSeed||prev.seed;
  const text=(w.ally ? `Die Hauptstadt des Guten ist gefallen, und ${w.ally.name}, der Held der Welt, dient nun dem Dunkel.` : 'Die Hauptstadt des Guten ist gefallen. Der Held der Welt liegt am Boden.')+`\n\nDoch das Gute gibt nicht auf: eine neue, härtere Welt (Neues Spiel+ ${ng}) wartet. Euer Dungeon Lord behält Fertigkeiten, Artefakte und Verbündete.`;
  const next=OW.initCampaign({ seed:base+'|NG'+ng, baseSeed:base, ng, worldGen:WORLD_GEN, pos:-1, levelNode:null, inLevel:false, round:prev.round, skills:prev.skills, artifacts:prev.artifacts, curse:prev.curse,
    allies:(prev.allies||[]).concat(w.ally?[w.ally]:[]), skillPoints:(prev.skillPoints||0)+3 });
  campaign=next; world=campaignWorld(next); owTerrainCache=null; owSelected=null; owLiveCache=null;
  saveCampaign(); showScreen('overworld');
  owModal('Die Welt gehört euch – vorerst', text.replace(/\n/g,'<br>'), ()=>{});
}
function finishLevel(){
  const w=state.war, n=world.nodes[campaign.levelNode];
  campaign.inLevel=false;
  if(w.over==='won'){
    campaign.pos=n.id;
    if(!campaign.conquered.includes(n.id)) campaign.conquered.push(n.id);
    if(w.fauna) campaign.fauna[n.id]=Object.assign({}, w.fauna);       // what the level took from the wild stays taken; the map shows what came from here
    if(w.lured){ const got=(campaign.lured=campaign.lured||{})[n.id]=campaign.lured[n.id]||{}; Object.entries(w.lured).forEach(([k,v])=>{ got[k]=(got[k]||0)+v; }); }
    campaign.skillPoints=(campaign.skillPoints||0)+1;
    if(w.ally){ campaign.allies=(campaign.allies||[]).concat([w.ally]); }
    OW.alarm(world,campaign,n.id);
    { const a=w.reward&&ARTIFACT_BY_ID[w.reward]; if(a && !campaign.artifacts.includes(a.id)){
        campaign.artifacts.push(a.id);
        if(a.curse) Object.keys(a.curse).forEach(k=>{ campaign.curse[k]=(campaign.curse[k]||0)+a.curse[k]; });
        campaign.report.push(`Beute: ${a.name} (${RARITY_LABEL[a.rarity]})${a.curse?' · Preis: die Helden werden stärker':''}.`); } }
    (w.relics||[]).forEach(id=>{ const a=id&&ARTIFACT_BY_ID[id]; if(!a||campaign.artifacts.includes(a.id)) return; campaign.artifacts.push(a.id);
      if(a.curse) Object.keys(a.curse).forEach(k=>{ campaign.curse[k]=(campaign.curse[k]||0)+a.curse[k]; });
      campaign.report.push(`Relikt: ${a.name} (${RARITY_LABEL[a.rarity]}).`); });
    if(campaign.encounter){ const ar=campaign.armies.splice(campaign.encounter.idx,1)[0]; const gain=ar&&ar.legend?2:1; campaign.skillPoints+=gain; campaign.report.push(`Das Heer ${ar&&ar.legend?'von '+ar.legend+' ':''}wurde zerschlagen (+${gain} Fertigkeitspunkt${gain>1?'e':''}).`); campaign.encounter=null; }
    owSelected=null;
    if(n.type==='capital'){
      startNewGamePlus(w);
      return;
    }
    owAfterMove();
  } else {
    // permadeath: the run ends
    campaign=null; saveCampaign();
    try{ STORE.delete(STORAGE_KEY,false); }catch(e){ /* nothing to delete */ }
    showScreen('menu');
  }
}

document.getElementById('menuNew').addEventListener('click', ()=>{
  const typed=document.getElementById('seedInput').value.trim();
  const seed = typed || ((LANG==='en'?'World':'Welt')+Math.floor(Math.random()*100000));
  newCampaign(seed);
});
document.getElementById('menuContinue').addEventListener('click', async ()=>{
  if(!campaign) return;
  if(campaign.inLevel){
    const ok=await load();
    if(ok){ showScreen('level'); return; }
    startLevel(campaign.levelNode); return;
  }
  showScreen('overworld');
});
document.getElementById('owMenu').addEventListener('click', ()=>showScreen('menu'));
document.getElementById('owAttack').addEventListener('click', ()=>{ if(owSelected!==null && owReachable().includes(owSelected)) owMove(owSelected); });
document.getElementById('owCanvas').addEventListener('click', e=>{
  const c=e.currentTarget, r=c.getBoundingClientRect();
  const mx=(e.clientX-r.left)*c.width/r.width, my=(e.clientY-r.top)*c.height/r.height;
  let best=null, bd=20;
  world.nodes.forEach(n=>{
    const d=DMath.hypot(n.x*OW_TILE+OW_TILE/2-mx, n.y*OW_TILE+OW_TILE/2-my);
    if(d<bd){ bd=d; best=n.id; }
  });
  owSelected=best;
  owDraw(); owShowInfo();
});
{
  const oc=document.getElementById('owCanvas');
  oc.width=OW_COLS*OW_TILE; oc.height=OW_ROWS*OW_TILE;
}

