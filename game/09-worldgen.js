// Dungeon Lord, the level game: making a level: veins, caves, rivers, lakes, entrances, the map border, makeDefaultState.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function randInt(min,max){ return min + Math.floor(rand()*(max-min+1)); }

function growVein(g,x,y,length){
  let cx=x, cy=y;
  for(let i=0;i<length;i++){
    if(cx<0||cx>=WORLD_COLS||cy<0||cy>=WORLD_ROWS) break;
    const t=g[cy][cx];
    if(t.type==='rock') t.gold=true;
    const dir=Math.floor(rand()*4);
    if(dir===0) cx++; else if(dir===1) cx--; else if(dir===2) cy++; else cy--;
  }
}

function growOreVein(g,x,y,length){
  let cx=x, cy=y;
  for(let i=0;i<length;i++){
    if(cx<1||cx>=WORLD_COLS-1||cy<1||cy>=WORLD_ROWS-1) break;
    const t=g[cy][cx];
    if(t.type==='rock' && !t.gold && !t.gem && !t.room) t.ore=true;
    const dir=Math.floor(rand()*4);
    if(dir===0) cx++; else if(dir===1) cx--; else if(dir===2) cy++; else cy--;
  }
}

function growGemSeam(g,x,y,size){
  if(x<0||x>=WORLD_COLS||y<0||y>=WORLD_ROWS) return false;
  const visited=new Set([x+','+y]);
  const cells=[{x,y}];
  const frontier=[{x,y}];
  while(cells.length<size && frontier.length){
    const idx=Math.floor(rand()*frontier.length);
    const cur=frontier[idx];
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    const [dx,dy]=dirs[Math.floor(rand()*4)];
    const nx=cur.x+dx, ny=cur.y+dy;
    const key=nx+','+ny;
    if(nx>0&&nx<WORLD_COLS-1&&ny>0&&ny<WORLD_ROWS-1&&!visited.has(key)){
      visited.add(key); cells.push({x:nx,y:ny}); frontier.push({x:nx,y:ny});
    } else {
      frontier.splice(idx,1);
    }
  }
  let placed=0;
  cells.forEach(c=>{
    const t=g[c.y][c.x];
    if(t.type==='rock' && !t.room){ t.gem=true; t.gold=true; placed++; }
  });
  return placed>0;
}


function growBedrock(g,x,y,size){
  if(x<0||x>=WORLD_COLS||y<0||y>=WORLD_ROWS) return;
  const visited=new Set([x+','+y]);
  const cells=[{x,y}];
  const frontier=[{x,y}];
  while(cells.length<size && frontier.length){
    const idx=Math.floor(rand()*frontier.length);
    const cur=frontier[idx];
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    const [dx,dy]=dirs[Math.floor(rand()*4)];
    const nx=cur.x+dx, ny=cur.y+dy;
    const key=nx+','+ny;
    if(nx>=0&&nx<WORLD_COLS&&ny>=0&&ny<WORLD_ROWS&&!visited.has(key)){
      visited.add(key); cells.push({x:nx,y:ny}); frontier.push({x:nx,y:ny});
    } else {
      frontier.splice(idx,1);
    }
  }
  cells.forEach(c=>{
    const t=g[c.y][c.x];
    if(t.type==='rock' && !t.room && !t.gold){ t.type='bedrock'; }
  });
}

// the entrance (and the world portal): 3 x 3 tiles of floor dug into rock (user, November 2026; before 2 x 2)
const GATE_SIZE=3;
// The entrance has to be reachable from the throne by digging alone (December 2026, found by tools/autoplay.js): across water, lava, bedrock or diamonds
// nobody could ever take it, since a bridge needs a warlock and the warlock comes through the entrance (a level locked for good). landReach: the tiles
// the throne reaches so; the world portal may lie beyond water (a bridge is part of the way there).
function landReach(g){
  const W=WORLD_COLS, seen=new Uint8Array(W*WORLD_ROWS), q=[2+2*W]; seen[2+2*W]=1;
  while(q.length){ const i=q.pop(), x=i%W, y=(i-x)/W;
    for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){ if(nx<1||ny<1||nx>=W-1||ny>=WORLD_ROWS-1) continue; const j=ny*W+nx, t=g[ny][nx];
      if(seen[j]||t.type==='water'||t.type==='bedrock'||t.gem) continue; seen[j]=1; q.push(j); } }
  return seen;
}
function placeEntrance(g, minDist, maxDist, room){
  room=room||'entrance';
  const throneCenter={x:2,y:2}, reach=room==='entrance'?landReach(g):null;
  let spots=null;       // the spots in reach, when random tries over the whole map missed a small pocket round the throne (a lake and a river round it)
  for(let attempt=0; attempt<500; attempt++){
    let cx=randInt(2,WORLD_COLS-2-GATE_SIZE), cy=randInt(2,WORLD_ROWS-2-GATE_SIZE);
    if(reach && attempt>=250 && attempt<400){
      if(!spots){ spots=[]; for(let y=2;y<=WORLD_ROWS-2-GATE_SIZE;y++) for(let x=2;x<=WORLD_COLS-2-GATE_SIZE;x++){ const d=Math.abs(x-throneCenter.x)+Math.abs(y-throneCenter.y); if(d>=minDist && d<=maxDist && reach[y*WORLD_COLS+x]) spots.push({ x, y }); } }
      if(spots.length){ const sp=spots[(cx*7919+cy)%spots.length]; cx=sp.x; cy=sp.y; }       // (one of them, from the draw already made: the map's stream draws as before)
    }
    const dist=Math.abs(cx-throneCenter.x)+Math.abs(cy-throneCenter.y);
    if(dist<minDist || dist>maxDist) continue;
    if(reach && attempt<400 && !reach[cy*WORLD_COLS+cx]) continue;       // (after 400 tries anywhere, as before: better an entrance beyond water than none)
    let ok=true;
    for(let y=cy;y<cy+GATE_SIZE && ok;y++){
      for(let x=cx;x<cx+GATE_SIZE;x++){
        const t=g[y][x];
        if(t.type!=='rock' || t.gold || t.gem || t.ore || t.room || inHomeBand(x,y)){ ok=false; break; }       // (the entrance lies in the home, not in the band round it)
      }
    }
    if(!ok) continue;
    for(let y=cy;y<cy+GATE_SIZE;y++) for(let x=cx;x<cx+GATE_SIZE;x++){
      const t=g[y][x];
      t.type='floor'; t.owned=false; t.room=room; t.natural=false;
    }
    return true;
  }
  return false;
}

function placeMapBorder(g){
  for(let x=0;x<WORLD_COLS;x++){
    [0, WORLD_ROWS-1].forEach(y=>{
      const t=g[y][x];
      t.type='bedrock'; t.gold=false; t.room=null; t.natural=false; t.owned=false;
    });
  }
  for(let y=0;y<WORLD_ROWS;y++){
    [0, WORLD_COLS-1].forEach(x=>{
      const t=g[y][x];
      t.type='bedrock'; t.gold=false; t.room=null; t.natural=false; t.owned=false;
    });
  }
}

// ---- terrain: connected cave systems, rivers and lakes ----
// Caves come from cellular automata (organic caverns) and are joined by winding tunnels into one network, so the underground
// has real structure to defend. Rivers and lakes cut across it: water cannot be reinforced, so a dungeon is hard to seal completely.
let levelGen={};   // terrain parameters of the current region (see REGION_TYPES.gen), set by startLevel
const genRange=(r,def)=>{ const v=r==null?def:r; return Array.isArray(v)?randInt(v[0],v[1]):v; };       // (a 0 of the place's own is none, not the default)
function growCaveSystem(g){
  const W=WORLD_COLS, H=WORLD_ROWS;
  const inZone=terrainInZone;   // keep the rock around the throne and the home band (terrain.js)
  const density=levelGen.caveDensity||0.41;
  let m=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=> inZone(x,y) && rand()<density));
  for(let it=0;it<4;it++){
    m=m.map((row,y)=>row.map((v,x)=>{
      if(!inZone(x,y)) return false;
      let n=0; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const yy=y+dy, xx=x+dx; if(yy>=0&&yy<H&&xx>=0&&xx<W&&m[yy][xx]) n++; }
      return v ? n>=4 : n>=5;
    }));
  }
  // label components, keep the big ones
  const comp=Array.from({length:H},()=>Array(W).fill(-1)), comps=[];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    if(!m[y][x] || comp[y][x]>=0) continue;
    const cells=[], q=[[x,y]]; comp[y][x]=comps.length;
    while(q.length){ const [cx,cy]=q.pop(); cells.push([cx,cy]); for(const [nx,ny] of [[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]]){ if(nx>=0&&ny>=0&&nx<W&&ny<H&&m[ny][nx]&&comp[ny][nx]<0){ comp[ny][nx]=comps.length; q.push([nx,ny]); } } }
    comps.push(cells);
  }
  const keep=comps.filter(c=>c.length>=12).sort((a,b)=>b.length-a.length);
  const open=new Set(); keep.forEach(c=>c.forEach(([x,y])=>open.add(x+','+y)));
  // join the caverns: each one gets a winding tunnel to the nearest already joined one
  const joined=[keep[0]].filter(Boolean);
  for(let i=1;i<keep.length;i++){
    let best=null;
    joined.forEach(j=>{ for(let a=0;a<keep[i].length;a+=3) for(let b=0;b<j.length;b+=3){ const d=Math.abs(keep[i][a][0]-j[b][0])+Math.abs(keep[i][a][1]-j[b][1]); if(!best||d<best.d) best={ d, from:keep[i][a], to:j[b] }; } });
    if(best){
      let [x,y]=best.from; const [tx,ty]=best.to;
      for(let guard=0;guard<200 && (x!==tx||y!==ty);guard++){
        if(inZone(x,y)) open.add(x+','+y);
        const stepX = x!==tx && (y===ty || rand()<0.5);
        if(rand()<0.18){ const jx=rand()<0.5?1:-1; if(inZone(x,y+jx)) y+=jx; }
        else if(stepX) x+= tx>x?1:-1; else y+= ty>y?1:-1;
      }
    }
    joined.push(keep[i]);
  }
  open.forEach(k=>{ const [x,y]=k.split(',').map(Number); const t=g[y][x]; if(t.type==='rock' && !t.room){ t.type='floor'; t.owned=false; t.natural=true; } });
}

function growRivers(g,count){
  const W=WORLD_COLS, H=WORLD_ROWS;
  for(let r=0;r<count;r++){
    // from the top or the left edge to the opposite side, wandering; never through the throne corner or the home band (terrain.js)
    const fromTop=rand()<0.5;
    let x=fromTop ? randInt(12,W-6) : 1, y=fromTop ? 1 : randInt(10,H-6);
    const width=rand()<0.4?2:1;
    for(let guard=0; guard<400; guard++){
      for(let w=0;w<width;w++){
        const wx=fromTop?x+w:x, wy=fromTop?y:y+w;
        if(wx<1||wy<1||wx>=W-1||wy>=H-1) continue;
        if((wx<=6 && wy<=6) || inHomeBand(wx,wy)) continue;
        const t=g[wy][wx];
        if(t.type==='rock'||t.type==='floor'){ if(!t.room){ t.type='water'; t.natural=false; t.owned=false; t.gold=false; t.ore=false; } }
      }
      if(fromTop){ y++; x+= rand()<0.35 ? (rand()<0.5?-1:1) : 0; if(y>=H-1) break; }
      else { x++; y+= rand()<0.35 ? (rand()<0.5?-1:1) : 0; if(x>=W-1) break; }
      x=Math.max(1,Math.min(W-2,x)); y=Math.max(1,Math.min(H-2,y));
    }
  }
}

function growLake(g,x,y,size){
  const cells=[[x,y]], seen=new Set([x+','+y]);
  for(let i=0;i<cells.length && cells.length<size;i++){
    const [cx,cy]=cells[i];
    shuffle([[1,0],[-1,0],[0,1],[0,-1]]).forEach(([dx,dy])=>{
      const nx=cx+dx, ny=cy+dy, k=nx+','+ny;
      if(cells.length<size && !seen.has(k) && nx>1 && ny>1 && nx<WORLD_COLS-2 && ny<WORLD_ROWS-2 && rand()<0.75){ seen.add(k); cells.push([nx,ny]); }
    });
  }
  cells.forEach(([cx,cy])=>{ if((cx<=6&&cy<=6) || inHomeBand(cx,cy)) return; const t=g[cy][cx]; if((t.type==='rock'||t.type==='floor') && !t.room){ t.type='water'; t.natural=false; t.owned=false; t.gold=false; t.ore=false; } });
}

function makeDefaultState(){
  const areaK=setLevelDims();
  const scaled=n=>Math.max(1,Math.round(n*Math.sqrt(areaK)));
  const scaled0=n=>n<=0?0:scaled(n);       // (water: none stays none; the plain scaling gave every map at least one river and one lake)
  const g=[];
  for(let y=0;y<WORLD_ROWS;y++){ const row=[]; for(let x=0;x<WORLD_COLS;x++) row.push(emptyTile()); g.push(row); }
  const carve=(x0,y0,x1,y1,room)=>{
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ g[y][x].type='floor'; g[y][x].owned=true; if(room) g[y][x].room=room; }
  };
  carve(1,1,3,3,'throne');

  const farFromStart=(x,y)=> Math.abs(x-2)+Math.abs(y-2) >= 7;

  for(let i=0;i<scaled(Math.max(2,7+(levelGen.goldVeins||0)));i++){
    let x,y,tries=0;
    do{ x=randInt(0,WORLD_COLS-1); y=randInt(0,WORLD_ROWS-1); tries++; } while(!farFromStart(x,y) && tries<50);
    growVein(g,x,y, randInt(5,10));
  }
  for(let i=0;i<scaled(6+(levelGen.oreVeins||0));i++){
    let x,y,tries=0;
    do{ x=randInt(0,WORLD_COLS-1); y=randInt(0,WORLD_ROWS-1); tries++; } while(!farFromStart(x,y) && tries<50);
    growOreVein(g,x,y, randInt(4,9));
  }
  homeBand=levelGen.homeBand===0?null:makeHomeBand(areaK);       // (terrain.js)
  growTerrainLayout(g);
  growRivers(g, scaled0(genRange(levelGen.rivers,0)));       // a river only where the place names one (user, December 2026: both levels played had one across the map)
  for(let i=0,n=scaled0(genRange(levelGen.lakes,[0,2]));i<n;i++){ let x,y,tries=0; do{ x=randInt(8,WORLD_COLS-4); y=randInt(8,WORLD_ROWS-4); tries++; } while(!farFromStart(x,y) && tries<50); growLake(g,x,y,randInt(8,18)); }
  for(let i=0;i<scaled(3+(levelGen.bedrock||0));i++){
    let x,y,tries=0;
    do{ x=randInt(0,WORLD_COLS-1); y=randInt(0,WORLD_ROWS-1); tries++; } while(!farFromStart(x,y) && tries<50);
    growBedrock(g,x,y, randInt(4,9));
  }
  for(let i=0;i<GEM_SEAM_COUNT;i++){
    let placed=false, tries=0;
    while(!placed && tries<200){
      const gx=randInt(2,WORLD_COLS-3), gy=randInt(2,WORLD_ROWS-3);
      tries++;
      if(Math.abs(gx-2)+Math.abs(gy-2) < 14) continue; // meant as a later goal, not the starting supply
      placed=growGemSeam(g,gx,gy, randInt(4,7));
    }
  }
  growTerrainFeatures(g);
  // gold near the throne, always (user, December 2026; run 7 began with one vein in reach and water before the rest): in the corner round the throne,
  // which rivers and lakes leave alone, at least STARTER_GOLD gold tiles (more on bigger maps); what lies there already counts
  { const want=STARTER_GOLD+Math.round(4*Math.max(0,areaK-1)), near=(x,y)=>x<=9&&y<=9&&Math.abs(x-2)+Math.abs(y-2)>=4;
    const count=()=>{ let n=0; for(let y=0;y<=9;y++) for(let x=0;x<=9;x++){ const t=g[y]&&g[y][x]; if(t&&t.type==='rock'&&t.gold&&near(x,y)) n++; } return n; };
    for(let tries=0;tries<40&&count()<want;tries++){ const x=randInt(4,8), y=randInt(4,8); if(!near(x,y)||g[y][x].type!=='rock'||g[y][x].room) continue; growVein(g,x,y,randInt(4,7)); }
    for(let y=0;y<=9&&count()<want;y++) for(let x=0;x<=9&&count()<want;x++){ const t=g[y][x]; if(near(x,y)&&t.type==='rock'&&!t.room&&!t.gem) t.gold=true; }       // (a last resort, tile by tile)
  }
  placeEntrance(g, 6, Math.round(20*Math.sqrt(areaK)));
  placeEntrance(g, Math.round(30*Math.sqrt(areaK)), Math.round(72*Math.sqrt(areaK)), 'portal');
  placeMapBorder(g);
  const mir=mirrorLevel(g); throneAt=mir.throne; mirrorHomeBand(mir.fx,mir.fy);

  const imps=[ createImp(mir.fx?WORLD_COLS-2:1, mir.fy?WORLD_ROWS-2:1) ];
  const st={ grid:g, imps, gold:0, eventLog:[], creatures:[], flySpawnTimer:randInt(30,60), hatcheries:{}, tickCount:0, paydayTimer:PAYDAY_INTERVAL, corpses:[], libraryBooks:{}, warlockSpawnTimer:randInt(40,70), looseItems:[], effects:[], researchExhaustedLogged:false, ore:0, iron:0, storageFilters:{}, smelters:{}, forges:{}, arenas:{}, beetleSpawnTimer:randInt(80,140), houndSpawnTimer:randInt(90,160), storageWarnings:{}, war:newWar(), rng:Math.floor(rand()*4294967296) };
  placeRelics(g, st);
  return st;
}

