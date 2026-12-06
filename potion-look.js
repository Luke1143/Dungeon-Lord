// How potions look (docs/design.md, "Geplante Räume: Labor, Handwerkskammer, Tempel", the bullet "Wie sie aussehen"): every potion its bottle shape and its
// toxic colour, the liquid glowing with a halo round it, and the unrest of its light while its carrier moves (the user, December 2026: no sloshing liquid,
// it would hardly be seen; the glowing liquid seems to move through its light instead, which flickers and changes its strength).
// Only for the look: the simulation never reads it, the unrest takes Math.random (docs/design.md, "Das Code-Review"). The game's potions (a table
// POTIONS, planned) take their colours from here; today the figure workshop shows them (item-workshop.js).
const PotionLook=(()=>{
  // the liquid: deep (the bottom), main, light (the glowing core, the surface); glow: the colour of its halo and of the light it casts
  const KINDS={
    heal:  { name:'Heiltrank', from:'Huhn', colorName:'blutrot', shape:'flask', liquid:['#5c0612','#dc1e2e','#ff8080'], glow:'#ff2a3c' },
    iron:  { name:'Trank der Eisenhaut', from:'Eisen', colorName:'quecksilbertürkis', shape:'square', liquid:['#0b5552','#2ed6c6','#ccfff6'], glow:'#34ffe8' },
    rage:  { name:'Trank der Wut', from:'Arm', colorName:'glutorange', shape:'cone', liquid:['#782000','#ff7612','#ffd680'], glow:'#ff7c1a' },
    haste: { name:'Trank der Eile', from:'Bein', colorName:'giftgrün', shape:'vial', liquid:['#1f5800','#74f01c','#e4ff98'], glow:'#80ff22' },
    spell: { name:'Zauber in der Flasche', from:'Kopf', colorName:'violett', shape:'drop', liquid:['#36096e','#a43cf0','#ecbcff'], glow:'#b64cff' },
    fire:  { name:'Brandbombe', from:'Erz', colorName:'schwefelgelb in schwarzem Glas', shape:'bomb', liquid:['#6e6000','#eadb1c','#fffaa8'], glow:'#ffe82c', smoked:true }
  };
  const ORDER=Object.keys(KINDS);
  const SHAPE_NAME={ flask:'bauchiger Kolben', square:'eckige Flasche', cone:'Kegel', vial:'schlanke Phiole', drop:'Tropfen mit Kristallstopfen', bomb:'Kugel mit Lunte' };
  // the shapes, as on a potter's wheel: the half width of the glass at each height v of a bottle 16 units high (0 at the top); the stopper above the glass
  // (cork, a crystal, or the fuse of the bomb); body: the heights between which the liquid stands (the neck's foot to the bottom)
  const round=(c,r,v)=>{ const d=v-c; return d*d<r*r?Math.sqrt(r*r-d*d):0; };
  const lerp=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
  const SHAPES={
    flask:  { glass:v=>v<2?0:(v<6.2?1.25:Math.max(1.25,round(11,4.9,v))), stopper:v=>v<2.2?1.45:0, cork:true, body:[6,16], w:10 },
    square: { glass:v=>v<2?0:(v<4.2?1.25:(v<6?lerp(1.25,4.1,(v-4.2)/1.8):4.1)), stopper:v=>v<2.2?1.45:0, cork:true, body:[4.6,16], w:9 },
    cone:   { glass:v=>v<2?0:(v<5.5?1.15:(v<15?lerp(1.15,5.1,(v-5.5)/9.5):5.1)), stopper:v=>v<2.2?1.35:0, cork:true, body:[5,16], w:11 },
    vial:   { glass:v=>v<3?0:(v<14.2?2:lerp(2,0.8,(v-14.2)/1.8)), stopper:v=>v<3.2?1.7:0, cork:true, body:[3.6,16], w:6 },
    drop:   { glass:v=>v<3.2?0:(v<5?0.95:(v<12?lerp(0.95,4.5,(v-5)/7):round(12,4.5,v))), stopper:v=>v<1.6?lerp(0.4,1.8,v/1.6):(v<3.3?lerp(1.8,0.5,(v-1.6)/1.7):0), crystal:true, body:[4.8,16], w:10 },
    bomb:   { glass:v=>v<5.2?0:Math.max(1.3,round(10.6,5.4,v)), stopper:v=>v>=3.8&&v<5.4?1.7:0, ring:true, fuse:[0.6,3.8], body:[5.6,16], w:11 }
  };
  const GLASS={ rim:'#161a22', neck:'#3c4856', inside:'rgba(150,190,220,0.16)', insideSmall:'rgba(170,200,230,0.38)', shine:'#e6f4ff' }, SMOKED={ rim:'#050507', neck:'#1c1c24', inside:'rgba(20,20,26,0.9)', insideSmall:'rgba(20,20,26,0.9)', shine:'#5c5c6e' };
  const CORK=['#5a3820','#8a5a34','#b07a4a'];
  const hex=c=>{ const n=parseInt(c.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; };
  const mix=(a,b,t)=>{ const A=hex(a), B=hex(b), k=Math.max(0,Math.min(1,t)); return '#'+A.map((x,i)=>Math.round(x+(B[i]-x)*k).toString(16).padStart(2,'0')).join(''); };

  // ---- the unrest: one per bottle, kept by whoever draws it (a field with `_` on its carrier) ----
  // stir(st,dt,speed,accel): its carrier's speed (units a second, a tile or a body height) and how hard it speeds up or stops; a jolt (a blow taken,
  // a fall) is kick(). The liquid stirs up fast and calms down slowly, like a damped spring; the spring is the light running to and fro.
  function create(){ return { u:0, x:0, v:0, t:Math.random()*100, seed:Math.random()*1000, n:0 }; }
  function stir(st,dt,speed,accel){
    dt=Math.min(0.1,Math.max(0,dt)); st.t+=dt;
    const target=Math.min(1,Math.abs(speed||0)*0.32+Math.abs(accel||0)*0.05);
    st.u+=(target-st.u)*Math.min(1,dt*(target>st.u?7:1.3));
    st.v+=(-st.x*70-st.v*5-(accel||0)*0.6)*dt; st.x=Math.max(-1,Math.min(1,st.x+st.v*dt));       // it lags behind: a push one way runs it the other
    st.n+=((Math.random()-0.5)*2-st.n)*Math.min(1,dt*14);       // a ragged flicker on top of the smooth one
  }
  // a jolt: the liquid stirred at once, as hard as the jolt (0..1), its light thrown to one side
  function kick(st,strength){ const s=Math.max(0,Math.min(1,strength||0)); st.u=Math.min(1,st.u+s); st.v+=s*(Math.random()<0.5?-25:25); }
  // the light now: k its strength (1 at rest), dx where it sits in the bottle (-1 left .. 1 right), and the colour it casts (a little lighter when it flares,
  // deeper when it dims: the light mutates a little)
  function light(st,kind){
    const K=KINDS[kind]||KINDS.heal, t=st?st.t:0, u=st?st.u:0, sd=st?st.seed:0;
    const breathe=0.05*Math.sin(t*1.6+sd);
    const flick=u*(0.2*Math.sin(t*17+sd*3)+0.12*Math.sin(t*29.3+sd)+0.16*(st?st.n:0));
    const k=Math.max(0.3,1+breathe+flick+u*0.12);
    const dx=Math.max(-1,Math.min(1,(st?st.x:0)*1.4+u*0.3*Math.sin(t*6.1+sd)));
    const color=k>=1?mix(K.glow,K.liquid[2],(k-1)*1.2):mix(K.glow,K.liquid[0],(1-k)*1.2);
    return { k, dx, color, u };
  }

  // ---- the bottle in pixels: h pixels high (6 in a creature's sprite, 16 or more in a list); fill 0..1; L: the light now (light()), or still ----
  // returns { w, h, px:[[x,y,colour]], cx, cy (the glowing core, in pixels), r (the bottle's half width) }
  const cacheP=new Map();
  function pixels(kind,h,fill,L){
    const K=KINDS[kind]||KINDS.heal, S=SHAPES[K.shape], f=fill===undefined?0.8:Math.max(0,Math.min(1,fill));
    const k=L?L.k:1, dx=L?L.dx:0, key=kind+'|'+h+'|'+f.toFixed(2)+'|'+k.toFixed(2)+'|'+dx.toFixed(2);
    if(cacheP.has(key)) return cacheP.get(key);
    const s=h/16, w=Math.max(4,2*Math.round((S.w*s+2)/2)), cx=w/2, G=K.smoked?SMOKED:GLASS;
    const at=(x,y,fn)=>{ if(y<0||y>=h) return 0; const v=(y+0.5)/s, r=fn(v); return r>0&&Math.abs(x+0.5-cx)<=Math.max(r*s,1)+0.08?1:0; };       // (a pixel counts when its middle is inside; never thinner than two or three pixels)
    const glassAt=(x,y)=>x>=0&&x<w&&at(x,y,S.glass), stopAt=(x,y)=>x>=0&&x<w&&at(x,y,S.stopper);
    const surf=S.body[1]-f*(S.body[1]-S.body[0]);       // where the liquid stands (in units)
    let ly0=h, ly1=-1; for(let y=0;y<h;y++){ const v=(y+0.5)/s; if(v>=surf){ ly0=Math.min(ly0,y); ly1=Math.max(ly1,y); } }
    const coreY=ly0+(ly1-ly0)*0.62, coreX=cx-0.5+dx*S.w*s*0.22, reach=Math.max(1.5,S.w*s*0.42);
    const px=[];
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      if(stopAt(x,y)&&!glassAt(x,y)){
        if(S.crystal){ const c=mix(K.liquid[2],'#ffffff',0.35); px.push([x,y,x+0.5<cx?c:mix(K.liquid[1],K.liquid[2],0.5)]); }
        else if(S.ring) px.push([x,y,x+0.5<cx?'#6a6a78':'#3a3a46']);       // the bomb's iron collar
        else px.push([x,y,y===0?CORK[2]:(x+0.5<cx?CORK[1]:CORK[0])]);
        continue;
      }
      if(!glassAt(x,y)) continue;
      const edge=!glassAt(x-1,y)||!glassAt(x+1,y)||!glassAt(x,y+1)||(!glassAt(x,y-1)&&!stopAt(x,y-1));
      const v=(y+0.5)/s;
      if(edge&&h>=12){ px.push([x,y,v<S.body[0]?G.neck:G.rim]); continue; }       // (a small bottle has no rim: its colour carries it)
      if(v>=surf){
        const depth=ly1>ly0?(y-ly0)/(ly1-ly0):0.5, d=Math.hypot(x+0.5-coreX,(y+0.5-coreY)*0.8)/reach, core=Math.max(0,1-d)*Math.min(1.6,k);
        let c=mix(K.liquid[1],K.liquid[0],depth*0.75);
        c=mix(c,K.liquid[2],core*0.85+(k-1)*0.3);
        if(y===ly0&&h>=10) c=mix(c,K.liquid[2],0.55);       // the surface catches the light
        if(K.smoked) c=mix(c,'#000000',0.45-core*0.35);
        px.push([x,y,c]);
      } else px.push([x,y,h>=12?G.inside:G.insideSmall]);
    }
    // the shine of the glass: a short streak on the left of the body
    if(h>=10){ const sx=Math.round(cx-S.w*s*0.28), y0=Math.ceil(S.body[0]*s+1), y1=Math.min(h-3,y0+Math.max(1,Math.round(h*0.22)));
      for(let y=y0;y<=y1;y++) if(glassAt(sx,y)&&glassAt(sx-1,y)) px.push([sx,y,G.shine]); }
    // the bomb's fuse: a cord out of its collar, bent to one side at the top, the spark at its end
    let spark=null;
    if(S.fuse){ const y0=Math.floor(S.fuse[0]*s), y1=Math.ceil(S.fuse[1]*s)-1;
      for(let y=y0;y<=y1;y++){ const t=y1>y0?(y1-y)/(y1-y0):1, x=Math.floor(cx)+Math.round(t*t*1.6*s/2); px.push([x,y,'#4a3622']); if(y===y0) spark=[x,Math.max(0,y-1)]; } }
    const out={ w, h, px, cx, cy:Math.max(0,coreY), r:S.w*s/2, spark };
    if(cacheP.size>500) cacheP.delete(cacheP.keys().next().value); cacheP.set(key,out); return out;
  }
  // the bottle on its own canvas (w x h pixels), the spark of a bomb's fuse included
  function canvas(kind,h,fill,L){
    const P=pixels(kind,h,fill,L), c=document.createElement('canvas'); c.width=P.w; c.height=P.h; const g=c.getContext('2d');
    P.px.forEach(([x,y,col])=>{ g.fillStyle=col; g.fillRect(x,y,1,1); });
    if(P.spark){ g.fillStyle=Math.random()<0.5?'#fff0a0':'#ff8a20'; g.fillRect(P.spark[0],P.spark[1],1,1); }
    c._potion=P; return c;
  }
  // the halo and the light it casts, drawn smoothly over whatever is there (g a 2D context; x, y the glowing core; r the bottle's size on screen)
  function glow(g,kind,x,y,r,L,strength){
    const K=KINDS[kind]||KINDS.heal, k=(L?L.k:1)*(strength===undefined?1:strength), col=L?L.color:K.glow, [R,G2,B]=hex(col);
    g.save(); g.globalCompositeOperation='lighter';
    const halo=g.createRadialGradient(x,y,0,x,y,r*3.2);
    halo.addColorStop(0,`rgba(${R},${G2},${B},${Math.min(0.85,0.5*k)})`); halo.addColorStop(0.35,`rgba(${R},${G2},${B},${Math.min(0.5,0.2*k)})`); halo.addColorStop(1,`rgba(${R},${G2},${B},0)`);
    g.fillStyle=halo; g.beginPath(); g.arc(x,y,r*3.2,0,Math.PI*2); g.fill(); g.restore();
  }
  // the pool of light on the floor beneath it (y the floor; the farther the bottle above the floor, the wider and fainter)
  function pool(g,kind,x,y,r,L,strength){
    const K=KINDS[kind]||KINDS.heal, k=(L?L.k:1)*(strength===undefined?1:strength), col=L?L.color:K.glow, [R,G2,B]=hex(col);
    g.save(); g.globalCompositeOperation='lighter'; g.translate(x,y); g.scale(1,0.32);
    const p=g.createRadialGradient(0,0,0,0,0,r);
    p.addColorStop(0,`rgba(${R},${G2},${B},${Math.min(0.6,0.32*k)})`); p.addColorStop(1,`rgba(${R},${G2},${B},0)`);
    g.fillStyle=p; g.beginPath(); g.arc(0,0,r,0,Math.PI*2); g.fill(); g.restore();
  }
  return { KINDS, ORDER, SHAPE_NAME, create, stir, kick, light, pixels, canvas, glow, pool, mix };
})();
