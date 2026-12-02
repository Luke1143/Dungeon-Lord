// 3D view for the level: block terrain with pixel textures, sprites as billboards (Three.js, lib/three.min.js, loaded on demand).
// The game keeps its 2D logic; the level game (game/18-render2d.js) feeds this view with the terrain (tileInfo) and a list of things to draw ("capture" of the 2D draw calls).
// Input stays on the 2D canvas, which lies on top as a transparent overlay (marks, selection, drag rectangle).
// a factory: the level has one view (View3D), the Ludus screen its own (ludus-hub.js); both draw the same world with the same pieces
const VIEW3D_ALL=[];       // every 3D view (the level's, the Ludus screen's): a picture dropped from a cache is dropped from all of them
function makeView3D(){
  let self=null;
  const PITCH=0.85, FOV=45, WALL=1.0;
  let T, host, renderer, postLevel=1, scene, camera, tileGroup, spriteGroup, ready=false, loading=null, active=false;
  let yaw=0, w=1, h=1, cols=0, rows=0;
  const tiles=[];                 // index y*cols+x -> { mesh, sig }
  const texCache=new Map(), matCache=new Map(), canvasTex=new Map(), emojiCanvas=new Map();
  const pool=[]; let poolUsed=0, decalPool=[], decalUsed=0;
  let rayTarget=[];
  const lights=[];   // pooled point lights for candles, fires and kilns (nearest few)

  function load(){
    if(window.THREE) return Promise.resolve();
    if(loading) return loading;
    return loading=new Promise((res,rej)=>{ const s=document.createElement('script'); s.src='lib/three.min.js'; s.onload=res; s.onerror=rej; document.head.appendChild(s); });
  }
  async function init(hostEl, worldCols, worldRows, canvasId){
    await load();
    T=window.THREE; host=hostEl; cols=worldCols; rows=worldRows;
    renderer=new T.WebGLRenderer({ antialias:false, alpha:false });
    renderer.domElement.id=canvasId||'board3d';
    renderer.domElement.addEventListener('webglcontextlost', e=>{ e.preventDefault(); if(self.onLost) self.onLost(); });
    Object.assign(renderer.domElement.style,{ position:'absolute', left:'0', top:'0', width:'100%', height:'100%', display:'none' });
    host.insertBefore(renderer.domElement, host.firstChild);
    scene=new T.Scene(); scene.background=new T.Color(0x0f0b09); scene.fog=new T.Fog(0x0f0b09,26,70);
    camera=new T.PerspectiveCamera(FOV,1,0.1,200); camera.layers.enable(FIGURE_LAYER);       // the world (0) and the figures (2, postfx.js); thoughts (1) come after the filter
    ambient=new T.AmbientLight(0xa8a0b8,1.7); scene.add(ambient);
    sun=new T.DirectionalLight(0xffe0b0,0.75); sun.position.set(-6,14,8); scene.add(sun);
    applyMood();
    tileGroup=new T.Group(); spriteGroup=new T.Group(); scene.add(tileGroup, spriteGroup);
    post=createPostFX(T); post.setLevel(postLevel); post.setFigLook(figLook,figLine);
    ready=true;
  }
  let post=null;
  // Mood light: the even daylight is turned down and cooled, so that torches and fires make warm pools (the sprites are unlit and stay clear)
  let ambient=null, sun=null, mood=true, shadows=true;
  function applyMood(){ if(!ambient) return; ambient.color.setHex(mood?0x8088b0:0xa8a0b8); ambient.intensity=mood?1.0:1.7; sun.intensity=mood?0.4:0.75; }
  function setMood(on){ mood=!!on; applyMood(); }
  function setShadows(on){ shadows=!!on; }
  let shadowTex=null;
  function blobTex(){ if(!shadowTex){ const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'), gr=g.createRadialGradient(16,16,2,16,16,15); gr.addColorStop(0,'rgba(0,0,0,0.55)'); gr.addColorStop(0.6,'rgba(0,0,0,0.3)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,32,32); shadowTex=texOfCanvas(c); } return shadowTex; }
  let figLook=0, figLine=false, figSmooth=false, dprV=1;
  function setFigLook(n,line,smooth){ figLook=n|0; figLine=!!line; figSmooth=!!smooth; if(post) post.setFigLook(figLook,figLine); }
  function setPost(level){ postLevel=Math.max(0,Math.min(5,level|0)); if(post) post.setLevel(postLevel); }
  // another region, another map size: drop the old tile meshes
  function setSize(worldCols, worldRows){
    if(cols===worldCols && rows===worldRows) return;
    cols=worldCols; rows=worldRows;
    if(!ready) return;
    tiles.length=0; while(tileGroup.children.length) tileGroup.remove(tileGroup.children[0]);
    rayTarget=[]; ceilDirty=true;
  }
  function resize(cssW,cssH,dpr){
    w=cssW; h=cssH;
    if(!ready) return;
    renderer.setPixelRatio(Math.min(2,dpr||1)); renderer.setSize(cssW,cssH,false);
    camera.aspect=cssW/cssH; camera.updateProjectionMatrix();
    post.resize(cssW,cssH,dpr); dprV=Math.min(2,dpr||1);
  }
  function setFog(near,far){ if(ready&&scene.fog){ scene.fog.near=near; scene.fog.far=far; } }
  function setActive(on){ active=on; if(ready) renderer.domElement.style.display=on?'block':'none'; }

  // ---- terrain ----
  function shadeHex(c,amt){
    const m=/^#?([0-9a-f]{6})$/i.exec(c); if(!m) return c;
    const n=parseInt(m[1],16); const f=v=>Math.max(0,Math.min(255,Math.round(v+amt)));
    return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  // spec: { full } (opaque texture from TILEGEN.full) or { color, kind } (flat colour plus speckle overlay)
  const specKey=s=>(s.full?('F'+s.full):('O'+s.color+'|'+(s.kind||'')))+(s.crack?'#c'+s.crack:'')+(s.tint?'#t'+s.tint:'')+(s.rim!==undefined?'#r'+s.rim:'')+(s.face?'#f':'')+(s.mass?'#m':'')+(s.cap?'#k':'');
  function texture(spec,variant){
    const key=specKey(spec)+'|'+variant;
    if(texCache.has(key)) return texCache.get(key);
    const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d');
    if(spec.full){
      const o=TILEGEN.full(spec.full,variant);
      o.g.forEach((row,yy)=>row.forEach((col,xx)=>{ g.fillStyle=col; g.fillRect(xx*2,yy*2,2,2); }));
    } else {
      g.fillStyle=spec.color; g.fillRect(0,0,32,32);
      if(spec.kind && typeof TILEGEN!=='undefined'){
        const o=TILEGEN.gen(spec.kind,variant+1);
        o.g.forEach((row,yy)=>row.forEach((ch,xx)=>{ if(ch==='.') return; g.fillStyle=o.pal[ch]; g.fillRect(xx*2,yy*2,2,2); }));
      }
    }
    const t=new T.CanvasTexture(c); t.magFilter=T.NearestFilter; t.minFilter=T.NearestFilter; t.generateMipmaps=false; t.colorSpace=T.SRGBColorSpace; t.wrapS=t.wrapT=T.RepeatWrapping;       // repeating: the parallax may read a little past the edge
    const hc=bumpCanvasOf(c), hg=hc.getContext('2d'); t.userData.bump=bumpTextureOf(T,hc,true);       // the relief: the pattern alone, before tint and light edges
    if(spec.tint){ g.fillStyle=spec.tint; g.fillRect(0,0,32,32); }
    // shaping the rock: a mass of rock reads dark on top; a wall's top edge over open floor catches the light; its face darkens towards the floor
    if(spec.cap){       // a reinforced wall is capped with cut stone: slabs in staggered rows
      g.fillStyle='rgba(20,16,12,0.55)'; for(let y=0;y<32;y+=11){ g.fillRect(0,y,32,1); const o=(y/11)%2?8:0; for(let x=o;x<32;x+=16) g.fillRect(x,y,1,11); }
      g.fillStyle='rgba(255,255,255,0.08)'; for(let y=1;y<32;y+=11) g.fillRect(0,y,32,1); }
    if(spec.mass){ g.fillStyle='rgba(8,5,3,0.42)'; g.fillRect(0,0,32,32); }
    if(spec.rim!==undefined){ const r=spec.rim, lit=(x,y,w,h)=>{ g.fillStyle='rgba(255,236,200,0.26)'; g.fillRect(x,y,w,h); g.fillStyle='rgba(255,236,200,0.12)'; };
      if(r&1){ lit(30,0,2,32); g.fillRect(28,0,2,32); } if(r&2){ lit(0,0,2,32); g.fillRect(2,0,2,32); } if(r&4){ lit(0,30,32,2); g.fillRect(0,28,32,2); } if(r&8){ lit(0,0,32,2); g.fillRect(0,2,32,2); } }
    if(spec.face){ g.fillStyle='rgba(255,236,200,0.18)'; g.fillRect(0,0,32,2); g.fillStyle='rgba(0,0,0,0.14)'; g.fillRect(0,0,32,32);
      for(let i=0;i<4;i++){ g.fillStyle='rgba(6,4,2,'+(0.1+i*0.1)+')'; g.fillRect(0,24+i*2,32,2); } }
    if(spec.crack && typeof TILEGEN!=='undefined'){
      const o=TILEGEN.crack(spec.crack,variant);
      o.g.forEach((row,yy)=>row.forEach((ch,xx)=>{ if(ch==='.') return; g.fillStyle=o.pal[ch]; g.fillRect(xx*2,yy*2,2,2); hg.fillStyle='#000'; hg.fillRect(xx*2,yy*2,2,2); }));
      t.needsUpdate=true; t.userData.bump.needsUpdate=true;
    }
    texCache.set(key,t); return t;
  }
  function material(spec,variant,extra){
    const key=specKey(spec)+'|'+variant+'|'+(extra||'');
    if(matCache.has(key)) return matCache.get(key);
    const tex=texture(spec,variant), m=new T.MeshLambertMaterial(Object.assign({ map:tex }, extra==='water'?{ transparent:true, opacity:0.88 }:{}));
    if(extra!=='water'){ m.userData.bump=tex.userData.bump; pomInstall(T,m); reliefOn(m); }
    matCache.set(key,m); return m;
  }
  let relief=1;
  function reliefOn(m){ if(m.userData.bump) reliefApply(m,relief); }
  function setRelief(v){ v=Math.max(0,Math.min(3,v|0)); if(v===relief) return; relief=v; matCache.forEach(reliefOn); }
  // ---- water and lava: one living texture each (redrawn a few times a second), every tile shows its own quarter of it so the pattern does not repeat per tile;
  // lava is unlit (it glows by itself), water is lit and a little see-through
  const liquids=[null,null], liquidMaps=[[],[]];
  function liquidTex(lava){
    if(!liquids[lava?1:0]){ const c=document.createElement('canvas'); c.width=c.height=64; const t=new T.CanvasTexture(c); t.magFilter=T.NearestFilter; t.minFilter=T.NearestFilter; t.generateMipmaps=false; t.colorSpace=T.SRGBColorSpace; t.wrapS=t.wrapT=T.RepeatWrapping; liquids[lava?1:0]={ c, t, last:-1 }; drawLiquid(lava,0); }
    return liquids[lava?1:0].t;
  }
  // 16 materials per liquid, one for each quarter-of-a-quarter of the texture (by tile position), all on the same picture
  const liquidMats={};
  function liquidMat(lava,x,y){
    const key=(lava?'L':'W')+(x&3)+(y&3); if(liquidMats[key]) return liquidMats[key];
    const t=liquidTex(lava).clone(); t.offset.set((x&3)/4,(y&3)/4); t.repeat.set(0.25,0.25); t.needsUpdate=true; liquidMaps[lava?1:0].push(t);
    return liquidMats[key]=lava?new T.MeshBasicMaterial({ map:t }):new T.MeshLambertMaterial({ map:t, transparent:true, opacity:0.9 });
  }
  function drawLiquid(lava,now){
    const L=liquids[lava?1:0], g=L.c.getContext('2d'), ph=now/1000;
    g.fillStyle=lava?'#7a1a08':'#24506c'; g.fillRect(0,0,64,64);
    for(let y=0;y<64;y+=2) for(let x=0;x<64;x+=2){
      const w=Math.sin(x*0.19+ph*(lava?0.9:1.6))+Math.sin(y*0.23-ph*(lava?0.7:1.1))+Math.sin((x+y)*0.11+ph*0.5);
      if(lava){ g.fillStyle=w>1.5?'#ffd25a':(w>0.7?'#ff8a20':(w>-0.4?'#c83a10':'#7a1a08')); g.fillRect(x,y,2,2); }
      else if(w>1.7){ g.fillStyle='#a8d8f0'; g.fillRect(x,y,2,2); } else if(w>1.1){ g.fillStyle='#4a86a8'; g.fillRect(x,y,2,2); } else if(w<-1.6){ g.fillStyle='#1a3a52'; g.fillRect(x,y,2,2); }
    }
    L.last=now; liquidMaps[lava?1:0].forEach(m=>{ m.needsUpdate=true; }); L.t.needsUpdate=true;
  }
  function updateLiquids(now){ [0,1].forEach(i=>{ const L=liquids[i]; if(L&&now-L.last>140) drawLiquid(i===1,now); }); }
  const boxGeo=()=>boxGeo.g||(boxGeo.g=new T.BoxGeometry(1,WALL,1));
  // a low block (an obstacle in the arena): its sides show the lower part of the wall texture, so bricks keep their size
  const LOW=0.42;
  const lowGeo=()=>{ if(lowGeo.g) return lowGeo.g; const g=new T.BoxGeometry(1,WALL*LOW,1), uv=g.attributes.uv;
    for(const face of [0,1,4,5]) for(let k=0;k<4;k++){ const i=face*4+k; uv.setY(i,uv.getY(i)*LOW); }
    return (lowGeo.g=g); };
  const flatGeo=()=>flatGeo.g||(flatGeo.g=(()=>{ const g=new T.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); return g; })());
  // info = { wall, color, kind, top, water, hidden } from the game
  function buildTile(x,y,info){
    const v=(x*7+y*13)%4;
    let mesh;
    if(info.wall){
      const cr=info.crack||0, wc=s=>cr?Object.assign({},s,{ crack:cr }):s;   // dig progress shows as cracks on every face
      const base=info.fullWall?{ full:info.fullWall }:{ color:info.color, kind:info.kind }, f=info.faces||[base,base,base,base];
      const top=material(wc(Object.assign(info.fullWall?{ full:info.fullWall }:{ color:info.top||shadeHex(info.color,38), kind:info.kind }, info.rim?{ rim:info.rim }:{}, info.mass?{ mass:true }:{}, info.cap?{ cap:true }:{})),v);
      const m=i=>material(wc(f[i]||base),v);
      const hgt=info.low?WALL*LOW:WALL;
      mesh=new T.Mesh(info.low?lowGeo():boxGeo(),[m(0),m(1),top,m(0),m(2),m(3)]); mesh.position.set(x+0.5,hgt/2,y+0.5);   // +x, -x, top, bottom, +z, -z
    } else {
      mesh=new T.Mesh(flatGeo(), info.water?liquidMat(!!info.lava,x,y):material(Object.assign(info.full?{ full:info.full }:{ color:info.color, kind:info.kind }, info.tint?{ tint:info.tint }:{}),v,'')); mesh.position.set(x+0.5,info.water?-0.12:0,y+0.5);
    }
    mesh.userData={ x, y };
    return mesh;
  }
  function syncTiles(tileInfo){
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
      const info=tileInfo(x,y), sig=(info.rim||0)+(info.mass?'m':'')+(info.cap?'k':'')+(info.low?'l':'')+(info.wall?'w':'f')+'|'+(info.full||'')+(info.fullWall||'')+'|'+info.color+'|'+info.kind+'|'+(info.top||'')+'|'+(info.water?1:0)+'|'+(info.crack||0)+'|'+(info.tint||'')+'|'+(info.faces?info.faces.map(specKey).join(','):'');
      const i=y*cols+x, cur=tiles[i];
      if(cur && cur.sig===sig) continue;
      ceilDirty=true;
      if(cur) tileGroup.remove(cur.mesh);
      const mesh=buildTile(x,y,info); tileGroup.add(mesh); tiles[i]={ mesh, sig };
    }
    if(!rayTarget.length) rayTarget=tileGroup.children;
  }

  // ---- sprites ----
  // the option "Figuren glatt" (with any figure look, postfx.js): a creature's sprite grown four times by an edge-directed pixel-art upscaler (EPX, twice) before it is drawn,
  // so stair steps become diagonals and the edges stay crisp; read smoothly (linear, mip maps), it stays clean when small and when big
  const smoothTex=new Map();
  function epx2(src){
    const w=src.width, h=src.height, a=src.getContext('2d').getImageData(0,0,w,h).data, c=document.createElement('canvas'); c.width=w*2; c.height=h*2;
    const g=c.getContext('2d'), out=g.createImageData(w*2,h*2), o=out.data;
    const px=(x,y)=>{ x=Math.max(0,Math.min(w-1,x)); y=Math.max(0,Math.min(h-1,y)); const i=(y*w+x)*4; return (a[i]<<24|a[i+1]<<16|a[i+2]<<8|a[i+3])>>>0; };
    const put=(x,y,v)=>{ const i=(y*w*2+x)*4; o[i]=v>>>24; o[i+1]=(v>>>16)&255; o[i+2]=(v>>>8)&255; o[i+3]=v&255; };
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const P=px(x,y), A=px(x,y-1), B=px(x+1,y), C=px(x-1,y), D=px(x,y+1);
      put(2*x,2*y,(C===A&&C!==D&&A!==B)?A:P); put(2*x+1,2*y,(A===B&&A!==C&&B!==D)?B:P);
      put(2*x,2*y+1,(D===C&&D!==B&&C!==A)?C:P); put(2*x+1,2*y+1,(B===D&&B!==A&&D!==C)?D:P);
    }
    g.putImageData(out,0,0); return c;
  }
  function texOfSmooth(cv){
    let t=smoothTex.get(cv);
    if(!t){ t=new T.CanvasTexture(epx2(epx2(cv))); t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter; t.generateMipmaps=true; t.colorSpace=T.SRGBColorSpace; smoothTex.set(cv,t); }
    return t;
  }
  // an SVG figure's picture (svg-figures.js): read smoothly, with mip maps; dropped when the figure cache lets it go
  const svgTex=new Map();
  function texOfSvg(cv){ let t=svgTex.get(cv); if(!t){ t=new T.CanvasTexture(cv); t.magFilter=cv._hard?T.NearestFilter:T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter; t.generateMipmaps=true; t.colorSpace=T.SRGBColorSpace; svgTex.set(cv,t); } return t; }       // (hard pixels stay hard)
  function dropCanvas(cv){ const t=svgTex.get(cv); if(t){ t.dispose(); svgTex.delete(cv); } const u=canvasTex.get(cv); if(u){ u.dispose(); canvasTex.delete(cv); } }
  function texOfCanvas(cv){
    let t=canvasTex.get(cv);
    if(!t){ t=new T.CanvasTexture(cv); t.magFilter=T.NearestFilter; t.minFilter=T.NearestFilter; t.generateMipmaps=false; t.colorSpace=T.SRGBColorSpace; canvasTex.set(cv,t); }
    return t;
  }
  function emojiTex(ch){
    let cv=emojiCanvas.get(ch);
    if(!cv){ cv=document.createElement('canvas'); cv.width=cv.height=32; const g=cv.getContext('2d'); g.font='26px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,16,17); emojiCanvas.set(ch,cv); }
    return texOfCanvas(cv);
  }
  function takeSprite(){
    let s=pool[poolUsed];
    if(!s){ s=new T.Sprite(new T.SpriteMaterial({ transparent:true, alphaTest:0.05 })); spriteGroup.add(s); pool.push(s); }
    poolUsed++; s.visible=true; s.material.color.setHex(0xffffff); s.layers.set(0); return s;
  }
  let chipTex=null, puffTex=null;
  function particleTex(shape){
    if(shape==='puff'){
      if(!puffTex){ const c=document.createElement('canvas'); c.width=c.height=16; const g=c.getContext('2d'); g.fillStyle='#fff'; for(let y=0;y<16;y++) for(let x=0;x<16;x++){ const dx=x+0.5-8, dy=y+0.5-8; if(dx*dx+dy*dy<=64) g.fillRect(x,y,1,1); } puffTex=texOfCanvas(c); }
      return puffTex;
    }
    if(!chipTex){ const c=document.createElement('canvas'); c.width=c.height=2; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,2,2); chipTex=texOfCanvas(c); }
    return chipTex;
  }
  function takeDecal(){
    let d=decalPool[decalUsed];
    if(!d){ d=new T.Mesh(flatGeo(), new T.MeshBasicMaterial({ transparent:true, depthWrite:false })); spriteGroup.add(d); decalPool.push(d); }
    decalUsed++; d.visible=true; return d;
  }
  // item: { canvas | emoji, x, y (tile units, tile top-left), ox, oy (css px offsets of the 2D draw), scale, alpha, rotation, kind: 'creature'|'prop'|'emoji' }
  // torches: a stick fixed to a wall face (dx,dy point to the wall) leaning away from it; dx=dy=0 stands upright on the floor
  const torchPool=[]; let torchUsed=0;
  function takeTorch(){
    let g=torchPool[torchUsed];
    if(!g){
      g=new T.Group();
      const stick=new T.Mesh(new T.BoxGeometry(0.07,0.38,0.07), new T.MeshLambertMaterial({ color:0x5a3820 }));
      const cup=new T.Mesh(new T.BoxGeometry(0.12,0.05,0.12), new T.MeshLambertMaterial({ color:0x575e66 })); cup.position.y=0.2;
      g.add(stick,cup); spriteGroup.add(g); torchPool.push(g);
    }
    torchUsed++; g.visible=true; return g;
  }
  function placeTorch(it){
    const lean=0.35, g=takeTorch(), cx=it.wx-it.dx*0.03, cz=it.wz-it.dy*0.03, cy=it.wy-0.18;
    g.position.set(cx,cy,cz); g.rotation.set(-it.dy*lean,0,it.dx*lean);
    const top=0.19, sx=-it.dx*Math.sin(lean)*top, sz=-it.dy*Math.sin(lean)*top;
    const f=takeSprite(); f.material.map=texOfCanvas(it.canvas); f.material.opacity=1; f.material.rotation=0; f.center.set(0.5,0.3); f.scale.set(0.55,0.55,1);
    f.position.set(cx+sx, cy+Math.cos(lean)*top+0.02, cz+sz);
    it.wy=cy+Math.cos(lean)*top+0.1;
  }
  // ---- 3D models (Minecraft-like boxes with pixel textures) for props that have one; everything else stays a billboard ----
  const MODELS={}, modelPool={}, modelUsed={};
  const pixTex=(w,h,paint)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; paint(c.getContext('2d'),w,h); return texOfCanvas(c); };
  const lam=(map,color)=>new T.MeshLambertMaterial(map?{ map }:{ color });
  const woodTex=(base,dark)=>pixTex(16,16,(g)=>{ g.fillStyle=base; g.fillRect(0,0,16,16); g.fillStyle=dark; for(let y=3;y<16;y+=4) g.fillRect(0,y,16,1); for(let i=0;i<14;i++) g.fillRect((i*7)%16,(i*5)%16,2,1); });
  function box(w,h,d,mats,x,y,z){ const m=new T.Mesh(new T.BoxGeometry(w,h,d),mats); m.position.set(x,y,z); return m; }
  MODELS.shelf=()=>{
    const g=new T.Group(), wood=lam(woodTex('#7a4e2a','#5a3820')), top=lam(woodTex('#8a5a34','#6a4426'));
    const front=lam(pixTex(16,16,(c)=>{
      c.fillStyle='#5a3820'; c.fillRect(0,0,16,16); c.fillStyle='#2a1a10';
      const cols=['#a02828','#2a5aa0','#2a8a4a','#c8a030','#7a3a9a','#d8d0b8','#b05a1c'];
      for(let row=0;row<3;row++){ const y0=1+row*5; c.fillRect(1,y0,14,4); let x=1; let i=row*3;
        while(x<15){ const wd=1+((x*3+row*7)%2), h=2+((x+row)%3)%2+1; c.fillStyle=cols[(i++)%cols.length]; c.fillRect(x,y0+4-h,wd,h); x+=wd; } c.fillStyle='#5a3820'; c.fillRect(0,y0+4,16,1); }
    }));
    g.add(box(0.9,0.94,0.34,[wood,wood,top,wood,front,wood],0,0.47,-0.3));
    return g; };
  MODELS.bed=()=>{
    const g=new T.Group(), wood=lam(woodTex('#6a4426','#4a2e18')), sheet=lam(null,0xe8e0d0);
    const wool=lam(pixTex(16,16,(c)=>{ c.fillStyle='#a02828'; c.fillRect(0,0,16,16); c.fillStyle='#862020'; for(let y=0;y<16;y+=2) c.fillRect(0,y,16,1); c.fillStyle='#b83a3a'; for(let i=0;i<10;i++) c.fillRect((i*5)%16,(i*7)%16,1,1); }));
    g.add(box(0.8,0.2,0.9,wood,0,0.1,0));
    g.add(box(0.74,0.14,0.8,[sheet,sheet,wool,sheet,sheet,sheet],0,0.27,0.02));
    g.add(box(0.5,0.08,0.22,lam(null,0xf4f0e6),0,0.38,-0.3));
    g.add(box(0.8,0.5,0.07,wood,0,0.25,-0.43));
    return g; };
  const stoneTex=(base,dark)=>pixTex(16,16,(g)=>{ g.fillStyle=base; g.fillRect(0,0,16,16); g.fillStyle=dark; for(let y=0;y<16;y+=4){ g.fillRect(0,y,16,1); for(let x=(y/4%2)*4;x<16;x+=8) g.fillRect(x,y,1,4); } });
  const glow=(c)=>new T.MeshBasicMaterial({ color:c });
  MODELS.throne=()=>{
    const g=new T.Group(), stone=lam(stoneTex('#6a6670','#4a4650')), wood=lam(woodTex('#3a2418','#2a1810')), velvet=lam(null,0x6a2a8a), gold=glow(0xd4af37);
    g.add(box(0.74,0.14,0.7,stone,0,0.07,0));
    g.add(box(0.5,0.26,0.46,[velvet,velvet,velvet,velvet,velvet,velvet],0,0.27,0.04));
    g.add(box(0.54,0.92,0.12,wood,0,0.6,-0.3)); g.add(box(0.42,0.1,0.14,gold,0,1.08,-0.3));
    g.add(box(0.07,0.26,0.4,wood,-0.3,0.34,0.04)); g.add(box(0.07,0.26,0.4,wood,0.3,0.34,0.04));
    g.add(box(0.5,0.05,0.06,gold,0,0.9,-0.23));
    return g; };
  MODELS.anvil=()=>{
    const g=new T.Group(), iron=lam(null,0x4a4e56), wood=lam(woodTex('#6a4426','#4a2e18'));
    g.add(box(0.32,0.28,0.32,wood,0,0.14,0)); g.add(box(0.22,0.1,0.2,iron,0,0.33,0)); g.add(box(0.6,0.16,0.26,iron,0,0.46,0)); g.add(box(0.22,0.1,0.16,iron,0.38,0.46,0));
    return g; };
  MODELS.furnace=()=>{
    const g=new T.Group(), brick=lam(stoneTex('#7a5a48','#4a3428')), mouth=glow(0xff7a20), dark=glow(0x120a06);
    g.add(box(0.82,0.72,0.7,brick,0,0.36,-0.04)); g.add(box(0.26,0.5,0.26,brick,0.2,0.95,-0.18));
    g.add(box(0.44,0.32,0.04,dark,0,0.3,0.32)); g.add(box(0.34,0.22,0.05,mouth,0,0.27,0.33));
    return g; };
  MODELS.kiln=()=>{
    const g=new T.Group(), clay=lam(stoneTex('#a0543a','#703624')), mouth=glow(0xff6a20), dark=glow(0x120a06);
    g.add(box(0.8,0.5,0.8,clay,0,0.25,0)); g.add(box(0.6,0.4,0.6,clay,0,0.7,0)); g.add(box(0.3,0.5,0.3,clay,0,1.15,0));
    g.add(box(0.34,0.26,0.04,dark,0,0.22,0.41)); g.add(box(0.26,0.18,0.05,mouth,0,0.2,0.42));
    return g; };
  MODELS.bench=()=>{
    const g=new T.Group(), wood=lam(woodTex('#7a5230','#5a3a20'));
    g.add(box(0.9,0.1,0.44,wood,0,0.46,0)); [[-0.38,-0.16],[0.38,-0.16],[-0.38,0.16],[0.38,0.16]].forEach(([x,z])=>g.add(box(0.08,0.42,0.08,wood,x,0.21,z)));
    return g; };
  MODELS.bellows=()=>{
    const g=new T.Group(), leather=lam(null,0x6a4426), iron=lam(null,0x575e66), wood=lam(woodTex('#6a4426','#4a2e18'));
    g.add(box(0.6,0.08,0.5,wood,0,0.04,0)); g.add(box(0.46,0.2,0.4,leather,0,0.2,0.02)); g.add(box(0.46,0.1,0.4,wood,0,0.38,0.02)); g.add(box(0.1,0.1,0.34,iron,0,0.2,-0.38));
    return g; };
  MODELS.trough=()=>{
    const g=new T.Group(), wood=lam(woodTex('#7a5230','#5a3a20')), grain=lam(null,0xc8a84a);
    g.add(box(0.84,0.06,0.46,wood,0,0.03,0)); g.add(box(0.76,0.1,0.38,grain,0,0.1,0));
    g.add(box(0.84,0.22,0.06,wood,0,0.11,0.2)); g.add(box(0.84,0.22,0.06,wood,0,0.11,-0.2)); g.add(box(0.06,0.22,0.46,wood,0.4,0.11,0)); g.add(box(0.06,0.22,0.46,wood,-0.4,0.11,0));
    return g; };
  MODELS.candle=()=>{
    const g=new T.Group();
    g.add(box(0.14,0.04,0.14,glow(0xd4af37),0,0.02,0)); g.add(box(0.07,0.2,0.07,lam(null,0xf0e6c8),0,0.14,0)); g.add(box(0.05,0.07,0.05,glow(0xffd060),0,0.27,0));
    return g; };
  MODELS.roundtable=()=>{
    const g=new T.Group(), wood=lam(woodTex('#7a5230','#5a3a20'));
    const top=new T.Mesh(new T.CylinderGeometry(0.46,0.46,0.12,16), wood); top.position.y=0.4; g.add(top);
    const leg=new T.Mesh(new T.CylinderGeometry(0.12,0.16,0.36,10), wood); leg.position.y=0.18; g.add(leg);
    const ring=new T.Mesh(new T.CylinderGeometry(0.47,0.47,0.04,16), glow(0xd4af37)); ring.position.y=0.36; g.add(ring);
    return g; };
  MODELS.dummy=()=>{
    const g=new T.Group(), wood=lam(woodTex('#7a5230','#5a3a20')), straw=lam(null,0xc8a84a);
    g.add(box(0.5,0.1,0.5,wood,0,0.05,0)); g.add(box(0.12,0.8,0.12,wood,0,0.5,0)); g.add(box(0.7,0.12,0.12,wood,0,0.62,0)); g.add(box(0.26,0.26,0.26,straw,0,0.95,0)); g.add(box(0.3,0.34,0.2,straw,0,0.5,0));
    return g; };
  MODELS.altar=()=>{
    const g=new T.Group(), stone=lam(stoneTex('#8a8680','#5a5650')), cloth=lam(null,0x6a2a8a);
    g.add(box(0.8,0.5,0.5,stone,0,0.25,-0.1)); g.add(box(0.84,0.06,0.54,stone,0,0.53,-0.1)); g.add(box(0.7,0.02,0.34,cloth,0,0.57,-0.1)); g.add(box(0.06,0.2,0.06,glow(0xf0e6c8),-0.2,0.68,-0.1)); g.add(box(0.06,0.2,0.06,glow(0xf0e6c8),0.2,0.68,-0.1)); g.add(box(0.04,0.05,0.04,glow(0xffd060),-0.2,0.8,-0.1)); g.add(box(0.04,0.05,0.04,glow(0xffd060),0.2,0.8,-0.1));
    return g; };
  MODELS.barrel=()=>{
    const g=new T.Group(), wood=lam(woodTex('#7a5230','#5a3a20')), iron=lam(null,0x575e66);
    const b=new T.Mesh(new T.CylinderGeometry(0.28,0.28,0.6,12), wood); b.position.y=0.3; g.add(b);
    [0.12,0.48].forEach(y=>{ const r=new T.Mesh(new T.CylinderGeometry(0.295,0.295,0.04,12), iron); r.position.y=y; g.add(r); });
    return g; };
  MODELS.tomb=()=>{
    const g=new T.Group(), stone=lam(stoneTex('#8d8d96','#5a5a64')), dirt=lam(null,0x4a3a28);
    g.add(box(0.6,0.06,0.9,dirt,0,0.03,0.05)); g.add(box(0.46,0.62,0.12,stone,0,0.31,-0.32)); g.add(box(0.46,0.12,0.12,stone,0,0.66,-0.32)); g.add(box(0.12,0.34,0.1,stone,0,0.78,-0.32)); g.add(box(0.3,0.1,0.1,stone,0,0.84,-0.32));
    return g; };
  MODELS.banner=()=>{
    const g=new T.Group(), wood=lam(woodTex('#6a4426','#4a2e18')), red=lam(null,0xa02a2a);
    g.add(box(0.08,1.3,0.08,wood,-0.3,0.65,0)); g.add(box(0.6,0.5,0.04,red,0,1.0,0)); g.add(box(0.12,0.3,0.04,red,-0.18,0.6,0)); g.add(box(0.12,0.3,0.04,red,0.18,0.6,0)); g.add(box(0.16,0.16,0.05,glow(0xd4af37),0,1.0,0.01));
    return g; };
  // a team banner hanging on the arena wall: cloth with a swallowtail end and a gold emblem (horns for the dark side, a crown for the heroes); front faces +z
  const bannerModel=(cloth,dark,emblem)=>()=>{
    const g=new T.Group(), wood=lam(woodTex('#6a4426','#4a2e18'));
    const tex=pixTex(12,16,(c)=>{
      c.fillStyle=dark; c.fillRect(0,0,12,16); c.fillStyle=cloth; c.fillRect(1,0,10,15);
      c.clearRect(4,14,4,2); c.clearRect(5,13,2,1); c.fillStyle=dark; c.fillRect(4,13,1,1); c.fillRect(7,13,1,1); c.fillRect(5,12,2,1);   // the swallowtail
      c.fillStyle='#d4af37'; c.fillRect(1,2,10,1);
      c.fillStyle='#e8c860'; emblem.forEach(([x,y])=>c.fillRect(x,y,1,1));
    });
    const front=new T.MeshLambertMaterial({ map:tex, transparent:true, alphaTest:0.5, side:T.DoubleSide, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:0.3 });   // a little self-lit, so the colours read in the dim yard
    const cl=new T.Mesh(new T.PlaneGeometry(0.54,0.72),front); cl.position.set(0,0.46,0.035); g.add(cl);
    g.add(box(0.66,0.05,0.05,wood,0,0.83,0.045)); g.add(box(0.05,0.05,0.07,wood,-0.3,0.83,0.02)); g.add(box(0.05,0.05,0.07,wood,0.3,0.83,0.02));
    return g; };
  const HORNS=[[3,5],[8,5],[3,6],[8,6],[4,7],[7,7],[4,8],[5,8],[6,8],[7,8],[5,9],[6,9],[5,10],[6,10]];
  const CROWN=[[3,6],[5,5],[6,5],[8,6],[3,7],[4,7],[5,6],[6,6],[7,7],[8,7],[3,8],[4,8],[5,8],[6,8],[7,8],[8,8],[3,10],[4,10],[5,10],[6,10],[7,10],[8,10]];
  MODELS.wallBanner0=bannerModel('#9a2424','#5a1414',HORNS);
  MODELS.wallBanner1=bannerModel('#2a4a9a','#16285a',CROWN);
  // gold, ore and iron lying about (user, December 2026: "flat sprites stand out when the camera turns"): small piles in space, so they turn with the camera.
  // Several variants each, so that three piles on a tile do not look alike; flat-shaded facets catch the torchlight.
  const GOLD=()=>new T.MeshLambertMaterial({ color:0xf8d850, emissive:0x2a1c04, flatShading:true }), GOLD_DARK=()=>new T.MeshLambertMaterial({ color:0xc8962a, emissive:0x1c1204, flatShading:true });
  const coinModel=(seed)=>()=>{
    const g=new T.Group(), gold=GOLD(), dark=GOLD_DARK(); let r=seed*9301+49297; const rnd=()=>((r=(r*9301+49297)%233280)/233280);
    const heap=new T.Mesh(new T.CylinderGeometry(0.03,0.15,0.09,7),dark); heap.position.y=0.045; heap.rotation.y=rnd()*3; g.add(heap);
    const coin=new T.CylinderGeometry(0.06,0.06,0.02,10);
    for(let i=0;i<7;i++){ const m=new T.Mesh(coin,gold), a=rnd()*Math.PI*2, d=i<2?rnd()*0.04:0.06+rnd()*0.09; m.position.set(Math.cos(a)*d,i<2?0.1+i*0.02:0.012+rnd()*0.05,Math.sin(a)*d); m.rotation.set((rnd()-0.5)*0.9,0,(rnd()-0.5)*0.9); g.add(m); }
    return g; };
  const oreModel=(seed)=>()=>{
    const g=new T.Group(), rock=new T.MeshLambertMaterial({ color:0x9a9088, emissive:0x1a1714, flatShading:true }), rust=new T.MeshLambertMaterial({ color:0xe08040, emissive:0x4a1c06, flatShading:true }); let r=seed*7919+104729; const rnd=()=>((r=(r*9301+49297)%233280)/233280);
    [[0,0,0.11],[0.12,0.05,0.08],[-0.1,0.07,0.075]].forEach(([x,z,rad],i)=>{ const m=new T.Mesh(new T.DodecahedronGeometry(rad,0),rock); m.position.set(x,rad*0.7,z); m.scale.set(1+rnd()*0.3,0.7+rnd()*0.25,1+rnd()*0.2); m.rotation.set(rnd()*3,rnd()*3,rnd()*3); g.add(m);
      for(let k=0;k<2;k++){ const f=new T.Mesh(new T.BoxGeometry(0.035,0.035,0.035),rust), a=rnd()*Math.PI*2; f.position.set(x+Math.cos(a)*rad*0.75,rad*(0.9+rnd()*0.4),z+Math.sin(a)*rad*0.75); f.rotation.set(rnd()*3,rnd()*3,0); g.add(f); } });
    return g; };
  MODELS.ingot=()=>{
    const g=new T.Group(), iron=new T.MeshLambertMaterial({ color:0x8d949c, emissive:0x101214, flatShading:true }), top=new T.MeshLambertMaterial({ color:0xa8b0b8, emissive:0x14161a });
    g.add(box(0.3,0.06,0.14,[iron,iron,top,iron,iron,iron],0,0.03,0)); g.add(box(0.24,0.04,0.1,[iron,iron,top,iron,iron,iron],0,0.08,0));
    return g; };
  const PILE_VARIANTS=3;
  for(let v=0;v<PILE_VARIANTS;v++){ MODELS['coin'+v]=coinModel(v+1); MODELS['ore'+v]=oreModel(v+1); }
  MODELS.coin=MODELS.coin0; MODELS.ore=MODELS.ore0;
  function takeModel(key){
    const pool=modelPool[key]||(modelPool[key]=[]); const i=modelUsed[key]||0;
    let m=pool[i]; if(!m){ m=MODELS[key](); spriteGroup.add(m); pool.push(m); }
    modelUsed[key]=i+1; m.visible=true; return m;
  }
  const PILES=new Set(['coin','ore','ingot']);
  function placeModel(it){
    if(PILES.has(it.key)){       // a pile: where its slot is on the tile (fixed on the ground, not turned to the screen), its own variant and turn, its size
      const h=Math.abs(Math.round(it.x*73+it.y*151+(it.ox||0)*7+(it.oy||0)*13)), m=takeModel(it.key==='ingot'?'ingot':it.key+(h%PILE_VARIANTS)), k=(it.scale||1)*1.4;
      m.position.set(it.x+0.5+(it.ox||0)/32*0.8,0,it.y+0.5+(it.oy||0)/32*0.8); m.rotation.set(0,(h%360)*Math.PI/180,0); m.scale.set(k,k,k); return;
    }
    const m=takeModel(it.key);
    if(it.wall){ m.position.set(it.x+0.5+it.wall.dx*0.5,0,it.y+0.5+it.wall.dy*0.5); m.rotation.y=Math.atan2(-it.wall.dx,-it.wall.dy); return; }   // hung on the wall face (dx,dy point to the wall)
    const f=it.face||{ dx:0, dz:1 };
    m.position.set(it.x+0.5,0,it.y+0.5); m.rotation.y=Math.atan2(f.dx,f.dz);
  }

  // ---- the entrance and the world portal as places (in 2D they are pictures on the floor) ----
  // The entrance is a round shaft: one flat disc over the floor whose shader sends a ray from the eye into an imagined well (radius R, depth D) and draws
  // either its brick wall or, deep below, the turning blue spiral (the same trick as the relief's parallax: depth without geometry). A ring of stones frames it.
  // The world portal is a standing stone gate with a burning membrane. Both are built once per place and kept; time drives their animation.
  const gates=new Map(); let gateFrame=0, gateStone=null;
  const SRGB_TO_LIN='vec3 lin(vec3 c){ return pow(max(c,vec3(0.0)),vec3(2.2)); }\nfloat hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\n';
  const gbox=(w,h,d,m,x,y,z,g)=>{ const o=new T.Mesh(new T.BoxGeometry(w,h,d),m); o.position.set(x,y+h/2,z); g.add(o); return o; };
  function stoneMat(){ if(!gateStone) gateStone=new T.MeshLambertMaterial({ map:pixTex(16,16,(g,w,h)=>{ g.fillStyle='#6d6772'; g.fillRect(0,0,w,h); g.fillStyle='#4a4550'; g.fillRect(0,7,w,1); g.fillRect(7,0,1,7); g.fillRect(3,8,1,8); g.fillStyle='#8a8490'; g.fillRect(1,1,5,1); g.fillRect(9,9,5,1); }) }); return gateStone; }
  function buildWell(cx,cz,size){
    const R=0.42*size, D=1.25*R, group=new T.Group();       // shallow enough that the spiral below is seen from the usual view
    const mat=new T.ShaderMaterial({ uniforms:{ time:{ value:0 }, center:{ value:new T.Vector3(cx,0.02,cz) }, R:{ value:R }, D:{ value:D }, spiral:{ value:texOfCanvas(portalArt(false,0)) } },
      vertexShader:'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader:`uniform float time; uniform vec3 center; uniform float R; uniform float D; uniform sampler2D spiral; varying vec3 vW;
        ${SRGB_TO_LIN}
        float vnoise(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y); }
        // a spiral disc at depth k (0 the highest): turning at its own speed, every other one the other way; returns colour and cover
        vec4 disc(vec2 q,float k){
          float sp=(0.35+0.22*k)*(mod(k,2.0)<0.5?-1.0:1.0), ang=time*sp+k*1.7, sc=1.0-0.12*k;
          vec2 uv=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*(q/(2.0*R*sc))+0.5; if(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0) return vec4(0.0);
          uv=(floor(uv*32.0)+0.5)/32.0; vec4 s=texture2D(spiral,uv); return vec4(s.rgb*(1.25-0.15*k),s.a);
        }
        void main(){
          vec3 o=vW-center; vec2 p=o.xz; if(dot(p,p)>R*R) discard;
          vec3 dir=normalize(vW-cameraPosition); dir.y=min(dir.y,-0.02);
          vec2 d2=dir.xz; float a=dot(d2,d2), b=2.0*dot(p,d2), c=dot(p,p)-R*R;
          float tw=a>1e-6?(-b+sqrt(max(b*b-4.0*a*c,0.0)))/(2.0*a):1e9, tb=-D/dir.y, tEnd=min(tw,tb);
          vec3 fogCol=vec3(0.16,0.24,0.36); vec3 acc=vec3(0.0); float trans=1.0;
          // the end of the ray: the wall (bricks, darker with depth, lit blue from below) or the deepest spiral
          vec3 endCol;
          if(tb<tw){ vec2 q=p+d2*tb; vec4 s=disc(q,3.0); endCol=mix(vec3(0.01,0.02,0.06),s.rgb,s.a); }
          else { vec3 h=o+dir*tw; float depth=-h.y, u=atan(h.z,h.x)*R;
            vec2 bp=floor(vec2(u,depth)*10.0); float row=floor(bp.y/3.0); float bx=bp.x+mod(row,2.0)*3.0;
            vec2 cell=vec2(floor(bx/6.0),row); bool mortar=mod(bx,6.0)<1.0||mod(bp.y,3.0)<1.0;
            vec3 stone=vec3(0.46,0.43,0.48)*(0.75+0.35*hsh(cell)); endCol=mortar?vec3(0.14,0.13,0.16):stone;
            endCol*=0.3+0.7*exp(-depth*0.9); endCol+=vec3(0.08,0.22,0.5)*exp(-(D-depth)*1.6); }
          // the layers in front of it, nearest first: mist just below the rim, then three see-through spirals; fog thickens with the way the ray goes down
          for(int i=0;i<4;i++){
            float k=float(i), dk=i==0?0.12*D:D*(0.32+0.22*(k-1.0)), tk=-dk/dir.y; if(tk>=tEnd) continue;
            vec2 q=p+d2*tk; vec4 L;
            if(i==0){ float n=vnoise(floor((q*3.2+vec2(time*0.25,time*0.13))*8.0)/8.0)*0.7+vnoise(q*7.0-vec2(time*0.4,0.0))*0.3; L=vec4(fogCol*1.4,smoothstep(0.45,0.85,n)*0.55); }
            else { L=disc(q,k-1.0); L.a*=0.5; }
            float fogA=1.0-exp(-dk*0.55); L.rgb=mix(L.rgb,fogCol,fogA*0.6);
            acc+=trans*L.a*L.rgb; trans*=1.0-L.a;
          }
          float fogEnd=1.0-exp(-min(tEnd,tb)*0.5*(-dir.y)*2.0); endCol=mix(endCol,fogCol,fogEnd*0.55);
          vec3 col=acc+trans*endCol;
          gl_FragColor=vec4(lin(col),1.0);
          #include <colorspace_fragment>
        }` });
    const geo=new T.PlaneGeometry(2*R,2*R); geo.rotateX(-Math.PI/2); const disc=new T.Mesh(geo,mat); disc.position.set(cx,0.02,cz); group.add(disc);
    const n=Math.round(8*size); for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, st=gbox(2*Math.PI*(R+0.07)/n*0.92,0.14,0.16,stoneMat(),cx+Math.cos(a)*(R+0.07),0,cz+Math.sin(a)*(R+0.07),group); st.rotation.y=-a+Math.PI/2; }
    return { group, mat };
  }
  function buildPortal(cx,cz,size){
    const group=new T.Group(), half=size/2-0.25, H=0.8*size;       // a gate as wide as the room, a little higher than wide is tall
    gbox(0.36,H,0.4,stoneMat(),cx-half,0,cz,group); gbox(0.36,H,0.4,stoneMat(),cx+half,0,cz,group); gbox(2*half+0.5,0.34,0.46,stoneMat(),cx,H,cz,group); gbox(2*half+0.7,0.12,0.56,stoneMat(),cx,0,cz,group);
    const mat=new T.ShaderMaterial({ side:T.DoubleSide, uniforms:{ time:{ value:0 } },
      vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:`uniform float time; varying vec2 vUv;
        ${SRGB_TO_LIN}
        void main(){
          vec2 p=floor((vUv-0.5)*vec2(28.0,34.0))/vec2(28.0,34.0)*vec2(1.0,1.2);       // in pixels
          float r=length(p)*2.0, a=atan(p.y,p.x);
          float sw=sin(6.0*a+r*11.0-time*4.5)+0.5*sin(3.0*a-r*7.0+time*2.0);
          float edge=0.92+0.06*sw+0.04*hsh(floor(vec2(a*12.0,time*6.0)));
          if(r>edge) discard;
          float k=clamp(1.0-r/edge+0.15*sw,0.0,1.0);
          vec3 col=mix(vec3(0.35,0.03,0.0),vec3(1.0,0.5,0.08),smoothstep(0.1,0.6,k)); col=mix(col,vec3(1.0,0.93,0.55),smoothstep(0.7,1.0,k));
          gl_FragColor=vec4(lin(col),1.0);
          #include <colorspace_fragment>
        }` });
    const m=new T.Mesh(new T.PlaneGeometry(2*half-0.36,H-0.12),mat); m.position.set(cx,0.12+(H-0.12)/2,cz); group.add(m);
    return { group, mat };
  }
  function placeGate(it){
    const key=it.gate+':'+it.x+':'+it.y; let g=gates.get(key);
    if(!g){ const size=Math.min(it.w||2,it.h||2); g=it.gate==='portal'?buildPortal(it.x+0.5,it.y+0.5,size):buildWell(it.x+0.5,it.y+0.5,size); scene.add(g.group); gates.set(key,g); }
    g.seen=gateFrame; g.group.visible=true; g.mat.uniforms.time.value=performance.now()/1000;
  }
  const pendingFlash=[];
  // the overlay: emotes and thought bubbles live on their own layer; the picture filter (postfx.js) never sees them, they are drawn on top afterwards
  const OVERLAY_LAYER=1; let overlayUsed=0;
  function place(it){
    if(it.kind==='prop' && MODELS[it.key]){ placeModel(it); return; }
    if(it.kind==='stain'){ placeStain(it); return; }
    if(it.kind==='light') return;       // a light source without a picture (see updateLights)
    if(it.kind==='wallTorch'){ placeTorch(it); return; }
    if(it.kind==='gate'){ placeGate(it); return; }
    if(it.kind==='ring'){ placeRing(it); return; }
    if(it.kind==='particle'){
      const s=takeSprite(); s.material.map=particleTex(it.shape); s.material.color.set(it.color); s.material.opacity=Math.max(0,Math.min(1,it.alpha)); s.material.rotation=0; s.center.set(0.5,0.5); const sz=Math.max(0.03,it.size); s.scale.set(sz,sz,1); s.position.set(it.x,it.z,it.y); return;
    }
    const tex=it.canvas?(it.canvas._svg?texOfSvg(it.canvas):(it.kind==='creature'&&figSmooth)?texOfSmooth(it.canvas):texOfCanvas(it.canvas)):emojiTex(it.emoji);
    const ox=(it.ox||0)/32, oy=(it.oy||0)/32, alpha=it.alpha===undefined?1:it.alpha;
    if((it.emoji||it.flat) && it.scale>=1.5){
      const d=takeDecal(); d.material.map=tex; d.material.opacity=alpha; d.material.needsUpdate=true;
      const size=0.5*it.scale; d.scale.set(size,1,size); d.position.set(it.x+0.5,0.03,it.y+0.5); d.rotation.y=-(it.rotation||0);
      return;
    }
    if(it.wx!==undefined){ const t2=takeSprite(); t2.material.map=tex; t2.material.opacity=1; t2.material.rotation=0; t2.center.set(0.5,0.5); const sz=0.9*(it.scale||1); t2.scale.set(sz,sz,1); t2.position.set(it.wx,it.wy,it.wz); return; }
    const s=takeSprite(); s.material.map=tex; s.material.opacity=alpha; s.material.rotation=it.kind==='creature'?(it.rotation||0):0; s.material.needsUpdate=true;
    if(it.kind==='creature') s.layers.set(FIGURE_LAYER);
    let size, base, anchorY=0, py=0;
    if(it.kind==='creature'){ size=0.88*(it.scale||1); if(it.canvas&&it.canvas._svg&&shadows&&!(it.lift>0.3)&&!it.rotation) castShadow(it,tex,size);
      if(shadows){ const d=takeDecal(), w=0.62*(it.scale||1)/(it.cells||1); d.material.map=blobTex(); d.material.opacity=alpha; d.material.needsUpdate=true; d.scale.set(w,1,w*0.7); d.position.set(it.x+0.5,0.025,it.y+0.5); d.rotation.y=0; } }       // a soft shadow on the floor: the figure stands instead of floating
    else if(it.kind==='prop'){ size=0.78*(it.scale||1); }
    else { size=0.5*(it.scale||1)*1.25; }
    if(it.kind==='emoji'){ s.layers.set(OVERLAY_LAYER); overlayUsed++; }       // thoughts and markers above the head are drawn after the picture filter, sharp and readable
    if(it.kind==='emoji' && oy<0){ anchorY=0.5; py=0.62+(-oy)*0.9; }       // thoughts and markers hover above the head
    else if(it.kind==='emoji'){ anchorY=0.5; py=0.28+size/2; }
    s.center.set(0.5,it.kind==='emoji'?0.5:0);
    if(it.flash>0 && it.flashCanvas){ const f=takeSprite(); f.material.map=figSmooth?texOfSmooth(it.flashCanvas):texOfCanvas(it.flashCanvas); f.material.opacity=Math.min(1,it.flash)*0.9; f.material.rotation=s.material.rotation; f.center.set(0.5,0); f.userData.flashOf=s; f.layers.mask=s.layers.mask; pendingFlash.push({ f, s }); }
    s.scale.set(size,size,1);
    if(it.kind==='emoji') s.position.set(it.x+0.5+ox*Math.cos(yaw), py, it.y+0.5-ox*Math.sin(yaw));
    else { const dz=oy*0.8; s.position.set(it.x+0.5+ox*Math.cos(yaw)+dz*Math.sin(yaw), py+(it.lift||0), it.y+0.5-ox*Math.sin(yaw)+dz*Math.cos(yaw)); }   // offsets are screen-relative: right and toward the viewer
  }

  // blood stains: flat decals on the floor, small vertical decals on wall faces
  let wallGeo=null, wallPool=[], wallUsed=0;
  function takeWallDecal(){
    if(!wallGeo) wallGeo=new T.PlaneGeometry(1,1);
    let d=wallPool[wallUsed];
    if(!d){ d=new T.Mesh(wallGeo, new T.MeshBasicMaterial({ transparent:true, depthWrite:false })); spriteGroup.add(d); wallPool.push(d); }
    wallUsed++; d.visible=true; return d;
  }
  // a ring on the floor under a figure (the Ludus marks its own gladiators and the selected one): { kind:'ring', x, y, color }
  const ringPool=[]; let ringUsed=0;
  function placeRing(it){
    let r=ringPool[ringUsed];
    if(!r){ const geo=new T.RingGeometry(0.34,0.47,24); geo.rotateX(-Math.PI/2); r=new T.Mesh(geo,new T.MeshBasicMaterial({ transparent:true, opacity:0.8, depthWrite:false })); spriteGroup.add(r); ringPool.push(r); }
    ringUsed++; r.visible=true; r.material.color.set(it.color||'#e63c32'); r.position.set(it.x+0.5,0.035,it.y+0.5);
  }
  function placeStain(it){
    const tex=particleTex('puff');
    if(it.where==='wall'){
      const d=takeWallDecal(); d.material.map=tex; d.material.color.set(it.color); d.material.opacity=Math.max(0,Math.min(1,it.alpha));
      const sz=Math.max(0.05,it.size*1.4); d.scale.set(sz,sz*0.85,1);
      d.position.set(it.x+it.nx*0.012, it.h, it.y+it.ny*0.012); d.rotation.set(0, Math.atan2(it.nx,it.ny), 0);
      return;
    }
    const d=takeDecal(); d.material.map=tex; d.material.color.set(it.color); d.material.opacity=Math.max(0,Math.min(1,it.alpha)); d.material.needsUpdate=true;
    const sz=Math.max(0.05,it.size*1.25); d.scale.set(sz,1,sz*0.8); d.position.set(it.x,0.028,it.y); d.rotation.y=(it.x*7.3+it.y*3.1)%6.28;
  }

  // ---- camera, render, pick, project ----
  function camRight(){ return { x:Math.cos(yaw), z:-Math.sin(yaw) }; }
  // first person: { x, y (tile units, centre = +0.5), yaw (angle of the view direction in the floor plane) } or null
  let fp=null;
  function setFirstPerson(o){ const was=!!fp; fp=o; if(ready && was!==!!o){ camera.fov=o?72:FOV; camera.near=o?0.05:0.1; camera.updateProjectionMatrix(); } }
  // The cave ceiling (first person only): a height field over the tile corners. At the walls it meets the wall tops (WALL);
  // the further a corner is from any wall, the higher it rises, so big caves get a dome and corridors a low vault.
  let ceiling=null, ceilDirty=true, lastInfo=null, ceilTex=null;
  function buildCeiling(){
    const W=cols+1, H=rows+1, solid=(x,y)=>x<0||y<0||x>=cols||y>=rows||!!lastInfo(x,y).wall;
    const dist=new Int16Array(W*H).fill(-1), q=[];
    for(let j=0;j<H;j++) for(let i=0;i<W;i++){
      if(solid(i-1,j-1)||solid(i,j-1)||solid(i-1,j)||solid(i,j)){ dist[j*W+i]=0; q.push(j*W+i); }
    }
    for(let qi=0;qi<q.length;qi++){
      const k=q[qi], i=k%W, j=(k/W)|0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){
        const ni=i+di, nj=j+dj; if((!di&&!dj)||ni<0||nj<0||ni>=W||nj>=H) continue;
        const nk=nj*W+ni; if(dist[nk]<0){ dist[nk]=dist[k]+1; q.push(nk); }
      }
    }
    const pos=new Float32Array(W*H*3), uv=new Float32Array(W*H*2), idx=[];
    for(let j=0;j<H;j++) for(let i=0;i<W;i++){
      const k=j*W+i, d=Math.max(0,dist[k]);
      pos[k*3]=i; pos[k*3+1]=WALL+1.8*Math.sin(Math.min(d,4)/4*Math.PI/2); pos[k*3+2]=j; uv[k*2]=i*0.5; uv[k*2+1]=j*0.5;
    }
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const a=j*W+i; idx.push(a,a+W,a+1, a+1,a+W,a+W+1); }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('uv',new T.BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
    if(!ceiling){
      ceilTex=pixTex(16,16,(g)=>{ g.fillStyle='#4a3c30'; g.fillRect(0,0,16,16); for(let i=0;i<70;i++){ g.fillStyle=i%3===0?'#5a4a3c':(i%3===1?'#382c22':'#463828'); g.fillRect((i*7)%16,(i*11)%16,2,1+(i%2)); } });
      ceilTex.wrapS=ceilTex.wrapT=T.RepeatWrapping;
      ceiling=new T.Mesh(geo,new T.MeshLambertMaterial({ map:ceilTex, side:T.DoubleSide }));
      scene.add(ceiling);
    } else { ceiling.geometry.dispose(); ceiling.geometry=geo; }
    ceilDirty=false;
  }
  function setCamera(cx,cy,viewRows){
    if(fp && (ceilDirty||!ceiling) && lastInfo) buildCeiling();
    if(ceiling) ceiling.visible=!!fp;
    if(fp){
      const hy=0.55+(fp.hop||0);
      camera.position.set(fp.x+0.5, hy, fp.y+0.5);
      camera.lookAt(fp.x+0.5+Math.cos(fp.yaw), hy-(fp.kick||0)*0.16, fp.y+0.5+Math.sin(fp.yaw));
      camera.updateMatrixWorld(); post.setTexel(h/(2*2.2*Math.tan(72*Math.PI/360))*dprV*0.88/16); return;       // first person: a figure a few steps away
    }
    const d=Math.max(4,viewRows*Math.sin(PITCH)/(2*Math.tan(FOV*Math.PI/360)));
    post.setTexel(h/(2*d*Math.tan(FOV*Math.PI/360))*dprV*0.88/16);       // one pixel of a figure's sprite (16 to its 0.88 tiles), in pixels of the picture
    camera.position.set(cx+Math.sin(yaw)*Math.cos(PITCH)*d, Math.sin(PITCH)*d, cy+Math.cos(yaw)*Math.cos(PITCH)*d);
    camera.lookAt(cx,0,cy);
    camera.updateMatrixWorld();
  }
  const LIGHT_KEYS={ torch:[0xff9a40,3.4,6.9], throne:[0xc060ff,3,7.5], lava:[0xff5a18,4,6.2], candle:[0xffb060,4,7.5], fire:[0xff7a2a,5,10], kiln:[0xff6a20,5,8.8], furnace:[0xff6a20,3,6.2], hand:[0xc8a6ff,2.6,5.2] };       // reach a quarter further than before (user, November 2026)
  const MAX_LIGHTS=14;
  // ---- the Dungeon Lord's hand: the cursor in the 3D view (user, November 2026), a floating hand that casts light; the hardware pointer is hidden over the board ----
  let handAt=null, handSprite=null, handRing=null;
  const activeLights=[];       // the lights of this frame: the creatures' shadows fall away from them
  // the hand is drawn by hand.js (HandArt), anew each frame (its claws move); ctx = { pose, color, press } from the game (what a click would do)
  let handCtx={ pose:'idle', color:'#c8a6ff', press:0 }, handCv=null, handTex=null, handDrawn=0;
  function setHand(at,ctx){ handAt=at; if(ctx) handCtx=ctx; }
  function placeHand(now){
    if(!handSprite){ handCv=document.createElement('canvas'); handCv.width=handCv.height=128; handTex=new T.CanvasTexture(handCv); handTex.colorSpace=T.SRGBColorSpace; handTex.magFilter=T.LinearFilter; handTex.minFilter=T.LinearFilter;
      handSprite=new T.Sprite(new T.SpriteMaterial({ map:handTex, transparent:true, depthTest:false })); handSprite.center.set(0.35,0.88); handSprite.renderOrder=10; scene.add(handSprite);       // the index claw's tip (hand.js) on the point
      const geo=new T.RingGeometry(0.16,0.24,24); geo.rotateX(-Math.PI/2); handRing=new T.Mesh(geo,new T.MeshBasicMaterial({ color:0xc8a6ff, transparent:true, opacity:0.55, depthWrite:false })); scene.add(handRing); }
    const on=!!handAt&&!fp; handSprite.visible=on; handRing.visible=on; if(!on) return;
    if(now-handDrawn>30&&typeof HandArt!=='undefined'){ handDrawn=now; HandArt.draw(handCv.getContext('2d'),128,{ pose:handCtx.pose, color:handCtx.color, press:handCtx.press, t:now/1000 }); handTex.needsUpdate=true; }
    if(typeof HandArt!=='undefined') handSprite.center.set(HandArt.tip.x,1-HandArt.tip.y);
    handSprite.position.set(handAt.x,handAt.y+0.12+Math.sin(now/320)*0.03,handAt.z); handSprite.scale.set(0.95,0.95,1);
    handRing.material.color.set(handCtx.color); handRing.position.set(handAt.x,handAt.y+0.04,handAt.z); handRing.scale.setScalar((1+0.12*Math.sin(now/260))*(1-0.25*(handCtx.press||0)));
  }
  // where the pointer meets the dungeon: the top of a wall, or the floor
  function pickPoint(px,py){
    if(!ready||!active) return null;
    const ray=new T.Raycaster(); ray.setFromCamera(new T.Vector2(px/w*2-1,-(py/h)*2+1),camera);
    const hit=ray.intersectObjects(rayTarget,false)[0]; if(hit) return { x:hit.point.x, y:Math.max(0,hit.point.y), z:hit.point.z };
    const o=ray.ray.origin, d=ray.ray.direction; if(Math.abs(d.y)<1e-6) return null; const t=-o.y/d.y; return t>0?{ x:o.x+d.x*t, y:0, z:o.z+d.z*t }:null;
  }
  // ---- the creatures' shadows (the SVG figures): their silhouette lies on the floor, away from the nearest light, longer the farther it is ----
  const castPool=[]; let castUsed=0;
  function castShadow(it,tex,size){
    const fx=it.x+0.5, fz=it.y+0.5; let best=null, bd=1e9;
    activeLights.forEach(L=>{ const d=Math.hypot(fx-L.x,fz-L.z); if(d<L.dist&&d<bd){ bd=d; best=L; } });
    if(!best||bd<0.15) return;
    let m=castPool[castUsed];
    if(!m){ const geo=new T.PlaneGeometry(1,1); geo.translate(0,0.5,0); geo.rotateX(-Math.PI/2); m=new T.Mesh(geo,new T.MeshBasicMaterial({ color:0x000000, transparent:true, depthWrite:false, alphaTest:0.05 })); m.renderOrder=1; spriteGroup.add(m); castPool.push(m); }
    castUsed++; m.visible=true;
    const dx=(fx-best.x)/bd, dz=(fz-best.z)/bd, near=1-bd/best.dist;
    m.material.map=tex; m.material.opacity=Math.min(0.55,0.22+0.45*near)*(it.alpha===undefined?1:it.alpha); m.material.needsUpdate=true;
    m.position.set(fx,0.028,fz); m.rotation.set(0,Math.atan2(-dx,-dz),0); m.scale.set(size*0.9,1,size*Math.max(0.5,Math.min(1.7,0.55+bd*0.32)));
  }
  function updateLights(items,cx,cy,now){
    while(lights.length<MAX_LIGHTS){ const l=new T.PointLight(0xffa040,0,6,1.6); scene.add(l); lights.push(l); }
    const lp=it=>it.wx!==undefined?[it.wx,it.wz]:[it.x+0.5,it.y+0.5];
    const cand=items.filter(it=>(it.kind==='prop'||it.kind==='wallTorch'||it.kind==='light')&&LIGHT_KEYS[it.key]).map(it=>{ const [lx,lz]=lp(it); return { it, d:(lx-cx)*(lx-cx)+(lz-cy)*(lz-cy) }; }).sort((a,b)=>a.d-b.d).slice(0,MAX_LIGHTS);
    if(handAt){ const hi={ kind:'light', key:'hand', wx:handAt.x, wz:handAt.z, wy:handAt.y+0.55 }; cand.unshift({ it:hi, d:0 }); if(cand.length>MAX_LIGHTS) cand.pop(); }
    activeLights.length=0;
    cand.forEach(({it},i)=>{
      const l=lights[i];
      const [col,inten,dist]=LIGHT_KEYS[it.key];
      l.color.setHex(col); if(it.key==='hand'&&handCtx.color) l.color.set(handCtx.color); l.distance=dist*(mood?1.25:1); l.intensity=(inten+Math.sin(now/130+i*2)*0.3+Math.sin(now/53+i)*0.15)*(mood?1.5:1);       // the hand shines in the colour of what a click would do
      { const [lx,lz]=lp(it); l.position.set(lx, it.wy!==undefined?it.wy:0.8, lz); activeLights.push({ x:lx, z:lz, dist:l.distance, inten:inten }); }
    });
    for(let i=cand.length;i<lights.length;i++) lights[i].intensity=0;   // keep all lights alive: toggling them would recompile the shaders
  }
  function render(tileInfo, items, cx, cy, viewRows){
    if(!ready||!active) return;
    lastInfo=tileInfo; syncTiles(tileInfo);
    updateLights(items,cx,cy,performance.now()); updateLiquids(performance.now());
    poolUsed=0; decalUsed=0; torchUsed=0; wallUsed=0; pendingFlash.length=0; overlayUsed=0; gateFrame++; ringUsed=0; castUsed=0;
    Object.keys(modelPool).forEach(k=>{ modelUsed[k]=0; });
    items.forEach(place);
    for(let i=torchUsed;i<torchPool.length;i++) torchPool[i].visible=false;
    Object.keys(modelPool).forEach(k=>{ for(let i=modelUsed[k]||0;i<modelPool[k].length;i++) modelPool[k][i].visible=false; });
    for(let i=wallUsed;i<wallPool.length;i++) wallPool[i].visible=false;
    { const cr=camRight(); pendingFlash.forEach(({f,s})=>{ f.position.set(s.position.x+Math.sin(yaw)*0.02, s.position.y, s.position.z+Math.cos(yaw)*0.02); f.scale.copy(s.scale); f.renderOrder=3; }); }
    for(let i=poolUsed;i<pool.length;i++) pool[i].visible=false;
    gates.forEach(g=>{ if(g.seen!==gateFrame) g.group.visible=false; });
    for(let i=ringUsed;i<ringPool.length;i++) ringPool[i].visible=false;
    for(let i=castUsed;i<castPool.length;i++) castPool[i].visible=false;
    placeHand(performance.now());
    for(let i=decalUsed;i<decalPool.length;i++) decalPool[i].visible=false;
    setCamera(cx,cy,viewRows);
    if(!post.render(renderer,scene,camera)) renderer.render(scene,camera);
    if(overlayUsed){ const bg=scene.background; scene.background=null; renderer.autoClear=false; renderer.clearDepth(); const mask=camera.layers.mask; camera.layers.set(OVERLAY_LAYER); renderer.render(scene,camera); camera.layers.mask=mask; renderer.autoClear=true; scene.background=bg; }       // a colour background would clear the picture first
  }
  function pick(px,py){
    if(!ready||!active) return null;
    const ray=new T.Raycaster(); ray.setFromCamera(new T.Vector2(px/w*2-1,-(py/h)*2+1),camera);
    const hit=ray.intersectObjects(rayTarget,false)[0];
    return hit?{ x:hit.object.userData.x, y:hit.object.userData.y }:null;
  }
  function project(wx,wy,height){
    const v=new T.Vector3(wx,height||0,wy).project(camera);
    return { x:(v.x*0.5+0.5)*w, y:(-v.y*0.5+0.5)*h, behind:v.z>1 };
  }
  // which side of the screen a movement (dx,dy in tile units) goes: >0 right, <0 left
  function sideOf(dx,dy){ const r=camRight(); return dx*r.x+dy*r.z; }
  VIEW3D_ALL.push({ dropCanvas });
  return self={ onLost:null, dropCanvas, setHand, pickPoint, init, setSize, resize, setActive, setFog, setPost, setFigLook, setMood, setShadows, setRelief, get post(){ return postLevel; }, setFirstPerson, render, pick, project, sideOf, camRight,
    get yaw(){ return yaw; }, set yaw(v){ yaw=v; }, get ready(){ return ready; }, get active(){ return active; }, WALL };
}
var View3D=makeView3D();       // var: the Ludus screen lends its own view to the shared draw code while it draws (ludus-hub.js)
