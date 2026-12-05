// Dungeon Lord, the level game: the campaign: seeds and noise, the world map and its panels.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ---------- Campaign: main menu, overworld, level hand-over ----------
const CAMPAIGN_KEY='dungeon-lord-campaign-v1';
const OW_COLS=80, OW_ROWS=45, OW_TILE=12;
const OW_TURNS=11;                      // columns left to right, the last one is the capital
const GATE_TYPES=Object.keys(OW.REGION_TYPES).filter(k=>OW.REGION_TYPES[k].gate && OW.REGION_TYPES[k].enabled!==false);   // one gate per race; new ones are table entries
const OW_WATER_LEVEL=0.36;

// Location types are table entries: terrain decides the type, the type decides flavour and side goal.
const LOCATION_TYPES=OW.REGION_TYPES;   // region types live in overworld.js (table)
const OW_NAME_PREFIX=['Moor','Eich','Stein','Raben','Nebel','Gold','Birken','Falken','Wolfs','Eisen','Linden','Dorn','Nacht','Silber','Hirsch','Bären'];
// place names are built from syllables; in English the syllables are English ones
const OW_SYLLABLE_EN={ Moor:'Moor', Eich:'Oak', Stein:'Stone', Raben:'Raven', Nebel:'Mist', Gold:'Gold', Birken:'Birch', Falken:'Falcon', Wolfs:'Wolf', Eisen:'Iron', Linden:'Linden', Dorn:'Thorn', Nacht:'Night', Silber:'Silver', Hirsch:'Stag', Bären:'Bear',
  bach:'brook', furt:'ford', au:'mead', 'mühl':'mill', markt:'market', stedt:'stead', heim:'ham', feld:'field', hof:'farm', acker:'acre', lager:'camp', platz:'square', wacht:'watch', fels:'rock', berg:'hill', esse:'forge', hammer:'hammer', stollen:'shaft', grube:'pit', schacht:'mine',
  turm:'tower', warte:'lookout', spitz:'peak', licht:'light', wald:'wood', hain:'grove', tann:'fir', lauf:'run', burg:'castle', stein:'stone', trutz:'hold', moor:'moor', sumpf:'marsh', 'brück':'bridge', nebel:'mist', rast:'rest', pfad:'path', kreuz:'cross' };
const owSyllable=w=>LANG==='en'?(OW_SYLLABLE_EN[w]||w):w;
const OW_TERRAIN={
  water:   {base:[47,93,138]},
  grass:   {base:[95,143,58]},
  forest:  {base:[63,122,52]},
  hills:   {base:[138,154,69]},
  mountain:{base:[120,120,116]},
  swamp:   {base:[74,107,82]}
};

let campaign=null;      // { seed, worldGen, pos, levelNode, inLevel }
let world=null;         // generated from campaign.seed, never saved (campaignWorld)
let screen='menu';
let owSelected=null;
let owTerrainCache=null;

function makeNoise(rnd, cells){
  const g=[];
  for(let i=0;i<(cells+1)*(cells+1);i++) g.push(rnd());
  return (u,v)=>{
    const x=Math.min(u,0.9999)*cells, y=Math.min(v,0.9999)*cells;
    const x0=Math.floor(x), y0=Math.floor(y), fx=x-x0, fy=y-y0;
    const sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
    const w=cells+1;
    const top=g[y0*w+x0]+(g[y0*w+x0+1]-g[y0*w+x0])*sx;
    const bot=g[(y0+1)*w+x0]+(g[(y0+1)*w+x0+1]-g[(y0+1)*w+x0])*sx;
    return top+(bot-top)*sy;
  };
}

// The world maker's version, kept with each campaign (campaign.worldGen) and Ludus run (ludus.worldGen). A world is never saved but made from its
// seed again at every load, so a change to the maker would move a running campaign's places under its feet: the places it took and where it
// stands are numbers of the map, and a new maker may make more or fewer places (it did, December 2026). A save made before the field keeps the
// maker it was made with:
//  1: until December 2026: the gates' order by the browser's own sort with a random comparator, distances by Math.hypot (each browser its own way,
//     so one seed made other maps in other browsers; in the same browser the same, which is what a running campaign needs);
//  2: shuffle and DMath: the same map in every browser and in Node (tests/headless.js).
const WORLD_GEN=2;
const campaignWorld=c=>buildWorld(c.seed, c.worldGen||1);
function buildWorld(seed, gen=WORLD_GEN){
  const rnd=mulberry32(hashSeed(String(seed)));
  const rInt=(a,b)=>a+Math.floor(rnd()*(b-a+1));
  const n1=makeNoise(rnd,5), n2=makeNoise(rnd,11), n3=makeNoise(rnd,23), moist=makeNoise(rnd,7);
  const terrain=[];
  for(let y=0;y<OW_ROWS;y++){
    const row=[];
    for(let x=0;x<OW_COLS;x++){
      const u=x/(OW_COLS-1), v=y/(OW_ROWS-1);
      const edge=Math.min(u,1-u,v,1-v);
      const fall=Math.min(1,edge/0.16);
      const h=0.6*n1(u,v)+0.3*n2(u,v)+0.1*n3(u,v)-(1-fall*fall)*0.45;
      const m=moist(u,v);
      let t;
      if(h<OW_WATER_LEVEL) t='water';
      else if(h>0.72) t='mountain';
      else if(h>0.62) t='hills';
      else if(m>0.7 && h<0.48) t='swamp';
      else if(m>0.58) t='forest';
      else t='grass';
      row.push(t);
    }
    terrain.push(row);
  }

  // Gates: 2 or 3 natural chokepoints (a column with a single place); every road to the capital passes through them.
  const gateCols=(rnd()<0.5 ? [3,7] : [2,5,8]).slice(0,GATE_TYPES.length);
  const gateOrder=gen<2 ? GATE_TYPES.slice().sort(()=>rnd()-0.5) : shuffle(GATE_TYPES.slice(),rnd);       // eslint-disable-line no-restricted-syntax -- (maker 1, for the campaigns made with it: see WORLD_GEN)
  const isGateCol=c=>gateCols.includes(c);
  // Nodes: one column per turn, left to right.
  const nodes=[];
  const marginX=6, usableW=OW_COLS-2*marginX;
  
  for(let c=0;c<OW_TURNS;c++){
    const count = c===0||c===OW_TURNS-1||isGateCol(c) ? 1 : rInt(2,3);
    const bandH=(OW_ROWS-8)/count;
    for(let k=0;k<count;k++){
      let x=Math.round(marginX+c*usableW/(OW_TURNS-1)+(rnd()-0.5)*4);
      let y=Math.round(4+bandH*k+rnd()*(bandH-1));
      if(c===0) y=Math.round(OW_ROWS/2);
      if(c===OW_TURNS-1) y=Math.round(OW_ROWS/2);
      x=Math.max(2,Math.min(OW_COLS-3,x)); y=Math.max(2,Math.min(OW_ROWS-3,y));
      // a node needs land under its feet: look for land nearby, otherwise raise a small island
      let found=null;
      for(let r=0;r<=6&&!found;r++) for(let dy=-r;dy<=r&&!found;dy++) for(let dx=-r;dx<=r&&!found;dx++){
        const tx=x+dx, ty=y+dy;
        if(tx<1||ty<1||tx>=OW_COLS-1||ty>=OW_ROWS-1) continue;
        if(terrain[ty][tx]!=='water') found={x:tx,y:ty};
      }
      if(!found){
        found={x,y};
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) terrain[y+dy][x+dx]='grass';
      }
      nodes.push({ id:nodes.length, col:c, x:found.x, y:found.y });
    }
  }
  // Region types follow the terrain under the node (weights), with some empty event places in between.
  const WEIGHTS={ grass:{farmland:3,village:2,camp:2}, forest:{tower:3,elf_forest:3,camp:1}, hills:{fortress:3,camp:2,mine:2}, mountain:{forge:3,mine:3,fortress:1}, swamp:{bog:3} };
  const pickW=w=>{ const keys=Object.keys(w), tot=keys.reduce((a,k)=>a+w[k],0); let r=rnd()*tot; for(const k of keys){ r-=w[k]; if(r<=0) return k; } return keys[0]; };
  nodes.forEach(n=>{
    const here=terrain[n.y][n.x];
    let nearWater=false;
    for(let dy=-3;dy<=3;dy++) for(let dx=-3;dx<=3;dx++){
      const tx=n.x+dx, ty=n.y+dy;
      if(tx>=0&&ty>=0&&tx<OW_COLS&&ty<OW_ROWS&&terrain[ty][tx]==='water') nearWater=true;
    }
    if(n.col===0) n.type='river_village';
    else if(n.col===OW_TURNS-1) n.type='capital';
    else if(isGateCol(n.col)) n.type=gateOrder[gateCols.indexOf(n.col)];
    else { const w=Object.assign({}, WEIGHTS[here]||WEIGHTS.grass); if(nearWater) w.village=(w.village||0)+2; n.type=pickW(w); }
  });
  const middle=nodes.filter(n=>n.col>0&&n.col<OW_TURNS-1&&!isGateCol(n.col));
  middle.forEach(n=>{ if(rnd()<0.16 && nodes.filter(m=>m.col===n.col&&m.type!=='event').length>1) n.type='event'; });
  // the economy needs all its parts on every map
  const ESSENTIAL=['farmland','forge','camp','tower','fortress','mine'];
  ESSENTIAL.forEach(t=>{
    if(nodes.some(n=>n.type===t)) return;
    const counts={}; nodes.forEach(n=>{ counts[n.type]=(counts[n.type]||0)+1; });
    const cand=middle.filter(n=>n.type!=='event' && (counts[n.type]||0)>1);
    const pool=cand.length?cand:middle.filter(n=>n.type!=='event');
    if(pool.length) pool[Math.floor(rnd()*pool.length)].type=t;
  });
  // the land around a gate looks like what it is (mountain, forest, swamp, hills)
  nodes.filter(n=>LOCATION_TYPES[n.type].gate).forEach(n=>{
    const want=LOCATION_TYPES[n.type].terrain;
    for(let dy=-3;dy<=3;dy++) for(let dx=-4;dx<=4;dx++){
      const tx=n.x+dx, ty=n.y+dy;
      if(tx<1||ty<1||tx>=OW_COLS-1||ty>=OW_ROWS-1) continue;
      if(dx*dx/16+dy*dy/9<=1 && (terrain[ty][tx]!=='water' || (dx===0&&dy===0))) terrain[ty][tx]= (dx===0&&dy===0)||rnd()<0.82 ? want : terrain[ty][tx];
    }
  });
  nodes.forEach(n=>{
    const lt=LOCATION_TYPES[n.type];
    if(lt.fixedName){ n.name=lt.fixedName; return; }
    n.name = n.type==='capital' ? 'Hohenlicht' : owSyllable(OW_NAME_PREFIX[Math.floor(rnd()*OW_NAME_PREFIX.length)])+owSyllable(lt.suffixes[Math.floor(rnd()*lt.suffixes.length)]);
  });

  // Roads (two-way): forward to the next column, sideways between neighbours of a column, now and then a shortcut over a column.
  const edges=[];
  const byCol=c=>nodes.filter(n=>n.col===c);
  const dist=gen<2 ? (a,b)=>Math.hypot(a.x-b.x,a.y-b.y) : (a,b)=>DMath.hypot(a.x-b.x,a.y-b.y);       // eslint-disable-line no-restricted-syntax -- (as above)
  const addEdge=(a,b)=>{ if(a.id===b.id||edges.some(e=>(e.a===a.id&&e.b===b.id)||(e.a===b.id&&e.b===a.id))) return; edges.push({a:a.id,b:b.id}); };
  for(let c=0;c<OW_TURNS-1;c++){
    const from=byCol(c), to=byCol(c+1);
    from.forEach(a=>{
      const sorted=to.slice().sort((p,q)=>dist(a,p)-dist(a,q));
      addEdge(a,sorted[0]);
      if(sorted[1] && rnd()<0.45) addEdge(a,sorted[1]);
    });
    to.forEach(b=>{ if(!edges.some(e=>e.b===b.id||e.a===b.id)) addEdge(from.slice().sort((p,q)=>dist(p,b)-dist(q,b))[0], b); });
  }
  for(let c=1;c<OW_TURNS-1;c++){
    const col=byCol(c).sort((p,q)=>p.y-q.y);
    for(let i=0;i<col.length-1;i++) if(rnd()<0.6) addEdge(col[i],col[i+1]);
  }
  for(let c=1;c<OW_TURNS-3;c++) if(!isGateCol(c+1)) byCol(c).forEach(a=>{
    if(rnd()<0.14){ const t2=byCol(c+2).slice().sort((p,q)=>dist(a,p)-dist(a,q))[0]; if(t2) addEdge(a,t2); }
  });

  // Regions: every land cell belongs to its nearest node (used to show conquered land)
  const regionOf=new Int16Array(OW_COLS*OW_ROWS);
  for(let y=0;y<OW_ROWS;y++) for(let x=0;x<OW_COLS;x++){
    let best=0, bd=1e9; nodes.forEach(n=>{ const d=(n.x-x)*(n.x-x)+(n.y-y)*(n.y-y); if(d<bd){ bd=d; best=n.id; } });
    regionOf[y*OW_COLS+x]=best;
  }
  PLACES.roll({ terrain, nodes }, seed, t=>LOCATION_TYPES[t]);       // the traits of every place (places.js), from a stream of their own
  return { seed, terrain, nodes, edges, regionOf };
}

function owReachable(){
  if(!campaign||!world) return [];
  if(campaign.pos<0) return world.nodes.filter(n=>n.col===0).map(n=>n.id);
  return OW.neighbours(world,campaign.pos);     // every neighbour: conquered ones are just travel, still a round
}

function owRenderTerrain(){
  const c=document.createElement('canvas');
  c.width=OW_COLS*OW_TILE; c.height=OW_ROWS*OW_TILE;
  const g=c.getContext('2d');
  const rnd=mulberry32(hashSeed(String(world.seed))^0x9e3779b9);
  for(let y=0;y<OW_ROWS;y++) for(let x=0;x<OW_COLS;x++){
    const t=world.terrain[y][x], b=OW_TERRAIN[t].base, s=Math.floor((rnd()-0.5)*14);
    g.fillStyle=`rgb(${b[0]+s},${b[1]+s},${b[2]+s})`;
    g.fillRect(x*OW_TILE,y*OW_TILE,OW_TILE,OW_TILE);
    const px=x*OW_TILE, py=y*OW_TILE, r=rnd();
    if(t==='forest' && r<0.6){
      g.fillStyle='#1f4d22'; g.fillRect(px+4,py+5,4,4); g.fillRect(px+5,py+3,2,2);
      g.fillStyle='#4b3320'; g.fillRect(px+5,py+9,2,2);
    } else if(t==='mountain' && r<0.7){
      g.fillStyle='#b8b8b2'; g.fillRect(px+4,py+3,4,2); g.fillRect(px+2,py+5,8,3);
      g.fillStyle='#4f4f4c'; g.fillRect(px+2,py+8,8,2);
    } else if(t==='hills' && r<0.5){
      g.fillStyle='#a6b85a'; g.fillRect(px+3,py+5,6,3); g.fillRect(px+2,py+8,8,1);
    } else if(t==='swamp' && r<0.5){
      g.fillStyle='#8fb7c9'; g.fillRect(px+2,py+6,4,1); g.fillRect(px+6,py+3,3,1);
    } else if(t==='water' && r<0.12){
      g.fillStyle='#4a7fb0'; g.fillRect(px+3,py+6,5,1);
    }
  }
  owTerrainCache=c;
}

// small pixel icons for the region types (about 14x14, centred on px,py)
const OW_STAT_COLORS={ food:'#8fd05a', iron:'#c4cad1', training:'#e05a4a', magic:'#6ab4ff', fort:'#e8a23c' };
function owGlyph(g,type,px,py,dim){
  const R=(x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(px+x,py+y,w,h); };
   const col=c=>dim?'#6a6258':c;
  switch(type){
    case 'farmland': R(-6,0,12,5,col('#d8b04a')); R(-4,-3,8,4,col('#e8c860')); R(-1,-6,2,3,col('#a07a30')); break;
    case 'village': R(-6,-1,6,6,col('#e6d9bd')); R(1,0,5,5,col('#d0c3a6')); R(-7,-4,8,3,col('#7a3b1e')); R(0,-3,7,3,col('#8a4a28')); break;
    case 'river_village': R(-6,-1,7,6,col('#e6d9bd')); R(-7,-4,9,3,col('#7a3b1e')); R(-3,2,2,3,col('#5a3a20')); R(3,-3,5,5,col('#3f7a3a')); R(5,2,1,3,col('#4b3320')); break;       // the hamlet: one house and a tree
    case 'camp': g.fillStyle=col('#c8b070'); g.beginPath(); g.moveTo(px,py-7); g.lineTo(px+7,py+5); g.lineTo(px-7,py+5); g.closePath(); g.fill(); R(-1,0,2,5,col('#3a2a18')); R(-1,-9,2,3,col('#a02a2a')); break;
    case 'forge': R(-6,-1,12,3,col('#9aa2aa')); R(-4,2,8,3,col('#7a828a')); R(-8,-2,3,2,col('#9aa2aa')); R(-2,-7,4,5,col('#ff8a2a')); R(-1,-9,2,3,col('#ffd23f')); break;
    case 'mine': R(-5,0,10,6,col('#5a4a3a')); R(-3,2,6,4,col('#1a1208')); R(-1,-6,2,7,col('#8a5a34')); R(-6,-6,12,2,col('#c4cad1')); break;
    case 'tower': R(-3,-7,6,12,col('#9a8fb0')); R(-4,-9,8,3,col('#7a3b9a')); R(-1,-3,2,3,col('#ffd23f')); R(-5,5,10,2,col('#6a6078')); break;
    case 'elf_forest': R(-1,1,2,5,col('#4b3320')); R(-5,-3,10,5,col('#2f7a3a')); R(-3,-7,6,5,col('#3f9a4a')); break;
    case 'fortress': R(-7,-2,14,8,col('#8a8a86')); R(-7,-5,3,3,col('#8a8a86')); R(-1,-5,3,3,col('#8a8a86')); R(4,-5,3,3,col('#8a8a86')); R(-2,1,4,5,col('#2a1a10')); R(-1,-9,2,4,col('#e8a23c')); break;
    case 'bog': R(-6,2,12,4,col('#4a6b52')); R(-4,-5,1,8,col('#7a9a4a')); R(0,-7,1,10,col('#7a9a4a')); R(4,-4,1,7,col('#7a9a4a')); R(-5,-6,3,2,col('#5a4020')); break;
    case 'event': g.font='bold 16px Inter, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=dim?'#8a8070':'#f4d36a'; g.fillText('?',px,py+1); break;
    case 'gate_dwarf': R(-8,0,16,6,col('#7a5a3a')); R(-6,-3,12,3,col('#9a7a4a')); R(-3,2,6,4,col('#1a1208')); R(-4,-8,8,4,col('#d4af37')); R(-4,-10,2,2,col('#d4af37')); R(2,-10,2,2,col('#d4af37')); break;
    case 'gate_elf': R(-2,0,4,7,col('#4b3320')); R(-8,-5,16,6,col('#2f9a4a')); R(-5,-9,10,5,col('#4fc060')); R(-1,-12,2,3,col('#f4f0a0')); break;
    case 'gate_hydra': R(-7,3,14,4,col('#3a5a4a')); [-5,0,5].forEach((dx,i)=>{ R(dx-1,-6+i%2*2,2,9-i%2*2,col('#5ab070')); R(dx-2,-8+i%2*2,4,3,col('#7ad090')); R(dx-1,-7+i%2*2,1,1,col('#ff4a3a')); }); break;
    case 'gate_labyrinth': R(-8,-7,16,14,col('#8a8a80')); R(-6,-5,12,10,col('#3a3a34')); R(-6,-5,12,2,col('#8a8a80')); R(-6,-1,8,2,col('#8a8a80')); R(-6,3,12,2,col('#8a8a80')); R(4,-5,2,6,col('#8a8a80')); R(-2,-4,2,3,col('#8a8a80')); break;
    case 'capital': R(-8,-2,16,9,col('#e6d9bd')); R(-8,-6,4,4,col('#a02424')); R(4,-6,4,4,col('#a02424')); R(-3,-9,6,7,col('#a02424')); R(-1,3,3,4,col('#2a1a10')); R(-1,-14,2,6,col('#d4af37')); R(1,-14,4,3,col('#d4af37')); break;
    default: R(-6,-4,12,9,col('#e6d9bd'));
  }
}

function owDrawNode(g,n,state,known){
  const px=n.x*OW_TILE+OW_TILE/2, py=n.y*OW_TILE+OW_TILE/2;
  if(state==='reachable'){ g.fillStyle='rgba(255,215,90,0.35)'; g.beginPath(); g.arc(px,py,17,0,Math.PI*2); g.fill(); }
  if(campaign.pos===n.id){ g.strokeStyle='#7fe0ff'; g.lineWidth=2; g.beginPath(); g.arc(px,py,16,0,Math.PI*2); g.stroke(); }
  if(owSelected===n.id){ g.strokeStyle='#ffffff'; g.lineWidth=2; g.beginPath(); g.arc(px,py,14,0,Math.PI*2); g.stroke(); }
  if(LOCATION_TYPES[n.type].gate){ g.strokeStyle='#d4af37'; g.lineWidth=2; g.beginPath(); g.arc(px,py,15,0,Math.PI*2); g.stroke(); }
  g.fillStyle='rgba(10,6,4,0.78)'; g.beginPath(); g.arc(px,py,12,0,Math.PI*2); g.fill();
  g.strokeStyle = state==='done' ? '#8a4aa8' : known ? '#c9b98a' : '#5a5248'; g.lineWidth=1.5; g.beginPath(); g.arc(px,py,12,0,Math.PI*2); g.stroke();
  owGlyph(g, known ? n.type : 'event', px, py, state==='done' || !known);
  // production badges: one dot per stat the region feeds into the enemy economy (hollow when cut off from the capital)
  if(known && state!=='done'){
    const prod=LOCATION_TYPES[n.type].prod, keys=Object.keys(prod), live=owLiveSet();
    keys.forEach((k,i)=>{ const dx=px+(i-(keys.length-1)/2)*7, dy=py-17; g.beginPath(); g.arc(dx,dy,3,0,Math.PI*2);
      if(live.has(n.id)){ g.fillStyle=OW_STAT_COLORS[k]; g.fill(); } else { g.strokeStyle=OW_STAT_COLORS[k]; g.lineWidth=1; g.stroke(); } });
  }
}
// the names under the places: each label takes the first free spot (below, right, left, above); one that finds no room is left out when it only says "Unknown"
function owDrawLabels(g,list){
  g.font='11px Inter, sans-serif'; g.textBaseline='middle';
  const W=OW_COLS*OW_TILE, H=OW_ROWS*OW_TILE, boxes=[], hit=(a,b)=>a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1;
  const circles=world.nodes.map(n=>{ const cx=n.x*OW_TILE+OW_TILE/2, cy=n.y*OW_TILE+OW_TILE/2; return { x0:cx-13, x1:cx+13, y0:cy-21, y1:cy+13 }; });
  list.slice().sort((a,b)=>(b.known-a.known)||(a.n.y-b.n.y)).forEach(L=>{
    const px=L.n.x*OW_TILE+OW_TILE/2, py=L.n.y*OW_TILE+OW_TILE/2, w=g.measureText(L.label).width+4, h=13;
    const spots=[[px,py+20,'center'],[px+16,py,'left'],[px-16,py,'right'],[px,py-28,'center'],[px+12,py+20,'left'],[px-12,py+20,'right']];
    let pick=null;
    for(const [x,y,al] of spots){
      const x0=al==='center'?x-w/2:al==='left'?x-2:x-w+2, b={ x0, x1:x0+w, y0:y-h/2, y1:y+h/2 };
      if(b.x0<0||b.y0<0||b.x1>W||b.y1>H) continue;
      if(boxes.some(o=>hit(o,b))||circles.some((c,i)=>world.nodes[i]!==L.n&&hit(c,b))){ continue; }
      pick={ x, y, al, b }; break;
    }
    if(!pick){ if(!L.known) return; pick={ x:px, y:py+20, al:'center', b:null }; }
    if(pick.b) boxes.push(pick.b);
    g.textAlign=pick.al; g.lineWidth=3; g.strokeStyle='rgba(10,6,4,0.9)'; g.strokeText(L.label,pick.x,pick.y);
    g.fillStyle=L.color; g.fillText(L.label,pick.x,pick.y);
  });
}

let owLiveCache=null;
function owLiveSet(){ if(!owLiveCache) owLiveCache=OW.connected(world,campaign); return owLiveCache; }

// conquered regions: the land turns dark and scorched (cached per set of conquered regions)
let owConqueredLayer=null, owConqueredKey='';
function owConqueredOverlay(){
  const key=(campaign.conquered||[]).join(',');
  if(owConqueredLayer && key===owConqueredKey) return owConqueredLayer;
  const c=document.createElement('canvas'); c.width=OW_COLS*OW_TILE; c.height=OW_ROWS*OW_TILE;
  const g=c.getContext('2d'), rnd=mulberry32(hashSeed('scorch'+world.seed));
  const done=new Set(campaign.conquered||[]);
  for(let y=0;y<OW_ROWS;y++) for(let x=0;x<OW_COLS;x++){
    if(world.terrain[y][x]==='water') continue;
    if(!done.has(world.regionOf[y*OW_COLS+x])) continue;
    const px=x*OW_TILE, py=y*OW_TILE;
    g.fillStyle='rgba(52,16,60,0.62)'; g.fillRect(px,py,OW_TILE,OW_TILE);
    const r=rnd();
    if(r<0.22){ g.fillStyle='rgba(20,8,24,0.55)'; g.fillRect(px+2+Math.floor(rnd()*6),py+2+Math.floor(rnd()*6),3,2); }
    else if(r<0.3){ g.fillStyle='#ff7a2a'; g.fillRect(px+3+Math.floor(rnd()*5),py+3+Math.floor(rnd()*5),2,2); }
    else if(r<0.34){ g.fillStyle='#b07aff'; g.fillRect(px+4,py+5,1,1); }
  }
  owConqueredKey=key; return owConqueredLayer=c;
}

function owDraw(){
  if(!world) return;
  if(!owTerrainCache) owRenderTerrain();
  owLiveCache=null;
  const c=document.getElementById('owCanvas'), g=c.getContext('2d');
  g.drawImage(owTerrainCache,0,0);
  g.drawImage(owConqueredOverlay(),0,0);
  const reach=new Set(owReachable());
  const nodeById=id=>world.nodes[id];
  world.edges.forEach(e=>{
    const a=nodeById(e.a), b=nodeById(e.b);
    const live = campaign.pos===e.a || campaign.pos===e.b || (campaign.pos<0 && (a.col===0||b.col===0) && false);
    g.strokeStyle = live ? '#e6c36a' : 'rgba(70,45,25,0.85)';
    g.lineWidth = live ? 3 : 2;
    g.setLineDash(live ? [] : [5,4]);
    g.beginPath();
    g.moveTo(a.x*OW_TILE+OW_TILE/2,a.y*OW_TILE+OW_TILE/2);
    g.lineTo(b.x*OW_TILE+OW_TILE/2,b.y*OW_TILE+OW_TILE/2);
    g.stroke();
  });
  g.setLineDash([]);
  const labels=[];
  world.nodes.forEach(n=>{
    const done=owWasVisited(n.id), known=OW.knownTo(world,campaign,n.id), st=done ? 'done' : reach.has(n.id) ? 'reachable' : 'locked';
    owDrawNode(g,n, st, known);
    labels.push({ n, known, label:known ? n.name : 'Unbekannt', color:st==='locked' && !known ? '#9a8f7c' : st==='done' ? '#c9a8e0' : '#f4e9d0' });
    if(known && !done && campaign.fort && campaign.fort[n.id]){ g.font='12px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('🛡️', n.x*OW_TILE+OW_TILE/2+15, n.y*OW_TILE+OW_TILE/2-12); }
  });
  owDrawLabels(g,labels);
  g.font='16px serif'; g.textAlign='center'; g.textBaseline='middle';
  (campaign.messengers||[]).forEach(m=>{ const n=world.nodes[m.route[Math.min(m.i,m.route.length-1)]]; if(OW.knownTo(world,campaign,n.id)) g.fillText('📯', n.x*OW_TILE+OW_TILE/2-16, n.y*OW_TILE+OW_TILE/2+8); });
  (campaign.armies||[]).forEach(a=>{ const n=world.nodes[a.at]; if(OW.knownTo(world,campaign,n.id)) g.fillText(a.legend?'👑':'⚔️', n.x*OW_TILE+OW_TILE/2+16, n.y*OW_TILE+OW_TILE/2+8); });
}

// visited nodes: the chain of positions the run has taken, kept in the campaign
function owWasVisited(id){ return (campaign.conquered||[]).includes(id); }

function owShowInfo(){
  const info=document.getElementById('owInfo'), btn=document.getElementById('owAttack');
  const n = owSelected===null ? null : world.nodes[owSelected];
  if(!n){ info.textContent='Wähle einen Ort auf der Karte. Leuchtende Orte kannst du in diesem Zug erreichen.'; btn.hidden=true; return; }
  const known=OW.knownTo(world,campaign,n.id), rt=LOCATION_TYPES[n.type], conquered=owWasVisited(n.id);
  let html;
  const traits=rt.playable?PLACES.describe(n,keepPoolTotal(OW.levelMods(world,campaign,n)),known,conquered):[];       // the place's traits, as far as the player knows them
  const traitHtml=traits.length?'<br><br><b>Eigenschaften:</b><br>'+traits.map(r=>`· <b>${r.k}:</b> ${r.v}${r.t?' — '+r.t:''}`).join('<br>'):'';
  if(!known){
    html=`<b>Unbekannt</b><br><br>Du kennst diesen Ort noch nicht. Den Typ siehst du, wenn du angrenzt, oder wenn ein Ereignis dich aufklärt.`+traitHtml;
  } else {
    html=`<b>${n.name}</b><br>${rt.label}${conquered?' — <span class="owGood">erobert</span>':''}<br><br>${rt.desc}`;
    const prod=Object.keys(rt.prod);
    if(prod.length && !conquered){
      const cut=!owLiveSet().has(n.id);
      html+=`<br><br><b>Liefert den Gegnern:</b> `+prod.map(k=>`<span style="color:${OW_STAT_COLORS[k]}">${OW.STATS[k].label} +${rt.prod[k]}</span>`).join(', ')+' pro Runde'+(cut?' <i>(abgeschnitten)</i>':'');
    } else if(!prod.length && rt.playable) html+=`<br><br>Liefert den Gegnern nichts.`;
    if(rt.paths && !rt.gate) html+=`<br><br><b>Das Finale</b>: Boss: ${rt.boss.name}<br><br><b>Der direkte Weg:</b> ${rt.paths.frontal}<br><b>Der listige Weg:</b> ${rt.paths.cunning}`;
    if(rt.gate){
      html+=`<br><br><b>Pforte</b>: Jeder Weg zur Hauptstadt führt hier durch.<br>Boss: ${rt.boss.name}`;
      html+=`<br><br><b>Der direkte Weg:</b> ${rt.paths.frontal}<br><b>Der listige Weg:</b> ${rt.paths.cunning}`+(rt.goals?'':'<br><i>(Sonderziel und Boss folgen noch, bis dahin gilt: Portal erobern.)</i>');
    }
    if(rt.build && !conquered && rt.playable){ const m=OW.levelMods(world,campaign,n); const plan=keepRoomPlan(rt,m); if(plan.length) html+=`<br><br><b>Die Gegner bauen dort:</b> `+plan.map(t=>KEEP_ROOM_NAMES[t]).join(', '); }
    { const got=(campaign.lured||{})[n.id]; if(got && Object.keys(got).length) html+=`<br><br><b>Von hier geholt:</b> `+Object.entries(got).map(([k,v])=>`${v} ${(SPECIES[k]||{}).label||k}`).join(', '); }       // only what the player took (the wild itself stays unknown)
    if(rt.ai && !conquered && AI_PROFILES[rt.ai]) html+=`<br><br><b>So kämpfen die Gegner hier:</b> ${AI_PROFILES[rt.ai].label}`;
    { const ar=(campaign.armies||[]).filter(a=>a.at===n.id); if(ar.length) html+=`<br><br><b>Hier steht ${ar.some(a=>a.legend)?'ein legendäres Heer':'eine Armee'}.</b> Wer sie angreift, trifft stärkere Wellen und zerschlägt sie bei einem Sieg.`; }
    if(rt.aura && !conquered) html+=`<br>Verstärkt die Nachbarregionen (+${rt.aura.waves} Welle).`;
    if(rt.playable && !conquered){
      const m=OW.levelMods(world,campaign,n);
      html+=`<br><br><b>Hier erwartet dich:</b><br>`+m.notes.map(t=>'· '+t).join('<br>');
      if(rt.side) html+=`<br><br>Nebenziel: ${rt.side}`;
    }
    html+=traitHtml;
  }
  info.innerHTML=html;
  const reach=owReachable().includes(n.id);
  btn.hidden=!reach;
  btn.textContent = !reach ? '' : (conquered ? 'Hinreisen (eine Runde)' : (!rt.playable ? 'Hingehen' : 'Angreifen'));
}

function owRenderStats(){
  const el=document.getElementById('owStats'); if(!el) return;
  const pw=OW.power(world,campaign);
  el.innerHTML=OW.STAT_KEYS.map(k=>{
    const v=pw.stats[k], pct=Math.min(100,Math.round(100*v/OW.STAT_CAP)), src=pw.income.out[k];
    return `<div class="owStatRow" title="${OW.STATS[k].label}: ${OW.STATS[k].desc}. Quellen ${src} × Zeit ×${pw.tf.toFixed(2)} × Alarm ×${pw.alarm.toFixed(2)}"><span class="owStatName" style="color:${OW_STAT_COLORS[k]}">${OW.STATS[k].label}</span><span class="owBar"><i style="width:${pct}%;background:${OW_STAT_COLORS[k]}"></i></span><span class="owStatVal">${v.toFixed(1)}</span></div>`;
  }).join('')+`<div class="owTime">Quellen × Zeit × Alarm: Zeit <b>×${pw.tf.toFixed(2)}</b> (wächst jede Runde), Alarm <b>×${pw.alarm.toFixed(2)}</b> (je eroberte Region)</div>`;
}

// Spending skill points: a point is a small percentage on one thing, kept for the whole run
function owSkillsHtml(){
  const pts=campaign.skillPoints||0; let group='';
  return `<div style="margin-bottom:8px">Offene Punkte: <b>${pts}</b>. Jeder Punkt wirkt prozentual und bleibt für den ganzen Run.</div>`+
    SKILLS.map(s=>{ const r=skillRank(s.id), head=s.group!==group?(group=s.group,`<div class="section-title" style="margin-top:8px">${s.group}</div>`):'';
      return head+`<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="flex:1"><b>${s.label}</b> <small style="opacity:.75">${s.text}</small></span><span style="min-width:24px;text-align:right">${r}</span><button data-skill="${s.id}" ${pts>0?'':'disabled'} style="padding:2px 10px">+</button></div>`; }).join('');
}
function owOpenSkills(){
  owModal('Fertigkeiten', owSkillsHtml(), ()=>{ owRefresh(); saveCampaign(); });
  document.getElementById('owModalText').onclick=e=>{
    const id=e.target.dataset&&e.target.dataset.skill; if(!id||(campaign.skillPoints||0)<=0) return;
    campaign.skillPoints--; campaign.skills=campaign.skills||{}; campaign.skills[id]=(campaign.skills[id]||0)+1;
    document.getElementById('owModalText').innerHTML=owSkillsHtml(); document.getElementById('owDiff').textContent=String(campaign.skillPoints); saveCampaign();
  };
}
document.getElementById('owSkills').addEventListener('click', owOpenSkills);
document.getElementById('owArtifacts').addEventListener('click', ()=>{
  const list=campaign.artifacts.map(id=>ARTIFACT_BY_ID[id]).filter(Boolean);
  const eff=a=>[a.perk?`Regel: ${PERKS[a.perk].text}`:'', (a.abilities||[]).length?'Fähigkeit: '+a.abilities.map(id=>ABILITIES[id].icon+' '+ABILITIES[id].name).join(', '):'', a.item?`trägt der Dungeon Lord`:'', ...Object.keys(a.ranks||{}).map(k=>{ const s=SKILLS.find(x=>x.id===k); return s?`${s.group}: ${s.label} +${a.ranks[k]}`:''; }), a.curse?'Preis: '+Object.keys(a.curse).map(k=>`Heldenmacht ${OW.STATS[k].label} +${a.curse[k]}`).join(', '):''].filter(Boolean).join(' · ');
  owModal('Artefakte', list.length ? list.map(a=>`<div style="margin:6px 0"><b style="color:${RARITY_COLOR[a.rarity]}">${a.name}</b> <small>(${RARITY_LABEL[a.rarity]})</small><br><small>${a.text}<br>${eff(a)}</small></div>`).join('') : 'Noch keine Artefakte. Erfülle Nebenziele und bezwinge Pforten.', ()=>{});
});
function owRefresh(){
  document.getElementById('owTurn').textContent=String((campaign.round||0)+1);
  document.getElementById('owDiff').textContent=String(campaign.skillPoints||0);
  document.getElementById('owSubtitle').textContent=`${campaign.ng?'Neues Spiel+ '+campaign.ng+' · ':''}Seed: ${campaign.seed} — Erobert die Hauptstadt des Guten, bevor ihre Heere zu stark werden`;
  owRenderStats(); owDraw(); owShowInfo();
}

// modal for events (dice) and short messages on the world map
function owModal(title, html, onClose){
  const m=document.getElementById('owModal');
  document.getElementById('owModalTitle').textContent=title;
  document.getElementById('owModalText').innerHTML=html;
  m.hidden=false;
  const btn=document.getElementById('owModalOk');
  btn.onclick=()=>{ m.hidden=true; if(onClose) onClose(); };
}
function owEventHtml(r){
  const fx=r.outcome.fx?Object.keys(r.outcome.fx).filter(k=>r.outcome.fx[k]).map(k=>`${OW.STATS[k].label} ${r.outcome.fx[k]>0?'+':''}${r.outcome.fx[k]}`):[];
  if(r.outcome.gain&&r.outcome.gain.skillPoints) fx.push(`Fertigkeitspunkt +${r.outcome.gain.skillPoints}`);
  if(r.revealed&&r.revealed.length) fx.push(`${r.revealed.length} Regionen aufgedeckt`);
  return `<p>${r.event.text}</p><p class="owDice">🎲 Wurf: <b>${r.roll}</b> von ${r.event.dice}</p><p>${r.outcome.text}</p>`+(fx.length?`<p class="owFx">${fx.join(' · ')}</p>`:'');
}
// after every move (won level, travel, event place): the world takes its turn
function owAfterMove(next){
  OW.advanceRound(world,campaign);
  owLiveCache=null;
  const ev=OW.roundEvent(world,campaign);
  const report=campaign.report||[]; campaign.report=[];
  saveCampaign();
  showScreen('overworld');
  const showEvent=()=>{
    if(ev) owModal('Die Welt dreht sich weiter: '+ev.event.title, owEventHtml(ev), ()=>{ owRefresh(); saveCampaign(); if(next) next(); });
    else if(next) next();
  };
  if(report.length) owModal('Der Zug der Guten', report.map(t=>'· '+t).join('<br>'), showEvent);
  else showEvent();
}
function owMove(id){
  const n=world.nodes[id], rt=LOCATION_TYPES[n.type];
  if(owWasVisited(id)){ campaign.pos=id; owSelected=null; owAfterMove(); return; }
  if(!rt.playable){
    const r=OW.rollEvent(world,campaign,'n'+id);
    campaign.pos=id; campaign.conquered.push(id); owSelected=null;
    owModal(`${n.name}: ${r.event.title}`, owEventHtml(r), ()=>owAfterMove());
    return;
  }
  // an army standing on the target region is met in battle: stronger waves, but destroying it pays
  const ai=(campaign.armies||[]).findIndex(a=>a.at===id && a.target!==-1);
  campaign.encounter = ai>=0 ? { idx:ai, legend:campaign.armies[ai].legend||null } : null;
  startLevel(id);
}

