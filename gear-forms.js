// The forms of a weapon and the make of its smith (docs/design.md, "Formen und Machart"; the user, December 2026: "mehr unterschiede ... so das wir
// prozedural eine große breite an verschiedenen waffen darstellen können, bzw. im spiel schmieden können"). What a weapon is worth comes from its parts
// (head, shaft, pommel: their sizes and metal, partsOf in game/05-items.js); its forms are the smith's hand within those sizes: the blade's profile and
// fuller, the guard and the ends of its quillons, the grip's wrap, the pommel's shape, the fittings' metal, an axe's bit and back, a hammer's face, a
// mace's head, a spear's point and tassel. They are only the look: rolled from the piece's own seed on a stream of their own (the simulation never
// draws them, and the parts' stream stays as it was), weighed by the make (Machart) of whoever forged it (the smith's race; a hero's gear the hero's;
// a piece of no known maker is human work), and bound to the head where the head has a shape of its own (a Stachelkopf keeps its spike, a Bartaxt its
// beard). A form is a row of a table below; a new form is a new row there and its outline in shapes().
// Coordinates are the weapon's pixels (TOOLGEN.shape in sprites.js): x across with the shaft's axis at 1.5, y down from the top of the head; svg-rig.js
// (vecWeapon) turns them into the figure's and the picture's space.
const GearForms=(()=>{
  // ---- the options of each slot: [id, name, weight] (the weight is the base chance; a make multiplies it) ----
  const OPTS={
    blade:[['gerade','Gerade Klinge',3],['spitz','Keilklinge',2],['blatt','Blattklinge',1.5],['falchion','Falchion',1],['saebel','Säbelklinge',1],
      ['hackmesser','Hakenklinge',0.7],['flamme','Flammenklinge',0.5],['saege','Sägerücken',0.6],['sax','Sax',0.8]],
    fuller:[['0','keine Hohlkehle',1.2],['1','Hohlkehle',2],['2','zwei Hohlkehlen',0.6]],
    guard:[['gerade','Parierstange',3],['vorn','Parierstange nach vorn',1.5],['zurueck','Parierstange zur Hand',1.2],['s','S-Parierstange',0.8],
      ['scheibe','Scheibenparier',0.6],['fluegel','Flügelparier',0.5],['mond','Mondparier',0.6],['klotz','Klotzparier',0.8],['dornen','Dornenparier',0.6],['keine','ohne Parier',0.7]],
    ends:[['stumpf','glatte Enden',2],['kugel','Kugelenden',1.5],['vierpass','Vierpassenden',0.8],['schnecke','Schneckenenden',0.8],['dorn','Dornenden',0.6]],
    wrap:[['leder','Lederwicklung',3],['kordel','Kordelgriff',1.5],['blank','blanker Griff',0.8],['draht','Drahtwicklung',0.7]],
    pommel:[['scheibe','Scheibenknauf',2],['kugel','Kugelknauf',2],['birne','Birnenknauf',1.5],['facette','Facettenknauf',1],['zier','Zierknauf',0.6],
      ['dorn','Dornknauf',0.6],['ring','Ringknauf',0.5],['schaedel','Schädelknauf',0]],
    fit:[['gleich','Beschläge aus dem Klingenmetall',3],['messing','Messingbeschläge',1.2],['gold','Goldbeschläge',0.3],['bronze','Bronzebeschläge',0.6],
      ['schwarz','geschwärzte Beschläge',0.6],['knochen','Beschläge aus Knochen',0.3],['silber','Silberbeschläge',0.3]],
    bit:[['beil','Beilblatt',3],['bart','Bartblatt',1.5],['mond','Mondblatt',1],['haken','Hakenblatt',0.8],['breit','Breitblatt',1],['schmal','schmales Blatt',1]],
    back:[['keiner','glatter Nacken',3],['dorn','Nackendorn',1],['hammer','Hammernacken',0.8]],
    top:[['keine','ohne Spitze',3],['dorn','Kopfdorn',1]],
    face:[['block','kantiger Kopf',3],['tailliert','taillierter Kopf',1.2],['rund','runder Kopf',1.2],['achteck','achteckiger Kopf',1]],
    hback:[['keiner','zwei Bahnen',3],['schnabel','Rabenschnabel',1.2],['klaue','Klaue',0.8]],
    mace:[['stachel','Stachelkolben',2],['flansch','Flanschkolben',2],['knolle','Knollenkolben',1.2],['rippen','Rippenkolben',1],['kolben','glatter Kolben',0.8]],
    point:[['blatt','Lorbeerblatt',2.5],['dreieck','Dreikant',1.5],['fluegel','Flügel',1],['widerhaken','Widerhaken',0.8],['ahle','Ahle',0.8],['breit','Schwertform',1]],
    tassel:[['keine','ohne Quaste',3],['rot','rote Quaste',0.6],['weiss','weiße Quaste',0.4],['schwarz','schwarze Quaste',0.4]]
  };
  // the slots of each kind of weapon, in the order they are rolled (a new slot goes at the end, so the forms of every piece stay as they were)
  const SLOTS={
    schwert:['blade','fuller','guard','ends','wrap','pommel','fit'], dolch:['blade','fuller','guard','ends','wrap','pommel','fit'],
    axt:['bit','back','top','wrap','pommel','fit'], hammer:['face','hback','top','wrap','pommel','fit'], keule:['mace','top','wrap','pommel','fit'],
    speer:['point','tassel','wrap','pommel','fit']
  };
  const SLOT_NAME={ blade:'Klinge', fuller:'Hohlkehle', guard:'Parierstange', ends:'Enden', wrap:'Griff', pommel:'Knauf', fit:'Beschläge', bit:'Blatt', back:'Nacken',
    top:'Aufsatz', face:'Kopf', hback:'Rückseite', mace:'Kopf', point:'Spitze', tassel:'Quaste' };
  // what a head is bound to: its shape belongs to its stats (docs/design.md, "Waffen aus Teilen": the look is the worth)
  const HEAD_BOUND={
    'Stachelkopf':{ top:['dorn'] }, 'Bartaxt':{ bit:['bart','haken'] }, 'Doppelbeil':{ back:['keiner'] }, 'Riesenbeil':{ bit:['breit','mond','beil'] },
    'Stachelkugel':{ mace:['stachel','knolle'] }, 'Flügelkopf':{ mace:['flansch','rippen'] }, 'Riesenkeule':{ mace:['kolben','rippen','knolle'] },
    'Blattspitze':{ point:['blatt','ahle','dreieck'] }, 'Breitspitze':{ point:['fluegel','breit','dreieck'] }, 'Hakenspitze':{ point:['widerhaken','fluegel'] },
    'Hellebardenspitze':{ point:['breit','fluegel'] }, 'Nadel':{ blade:['spitz','gerade'], fuller:['0'] }, 'Hünenklinge':{ blade:['gerade','flamme','blatt','falchion','hackmesser'] }
  };
  // ---- the makes (Machart): who made it weighs the forms (× on the base weight; what a make leaves out keeps its weight) and colours the grip ----
  const LEATHER={ brown:'#5a3a22', red:'#74261f', blue:'#2a3552', black:'#2a2326', green:'#3a4a2a', purple:'#3e2a48', tan:'#7a5a36' };
  const STYLES={
    human:{ n:'Menschenwerk', leather:['brown','red','blue'], cord:['#b89a6a','#8a3428'], w:{ blade:{ gerade:1.5, spitz:1.3, hackmesser:0.3, flamme:0.6, saege:0.3 }, guard:{ gerade:1.3, vorn:1.4, dornen:0.2, klotz:0.6 }, pommel:{ scheibe:1.6, birne:1.3 }, fit:{ messing:1.4 }, tassel:{ rot:1.5, weiss:1.5 } } },
    dwarf:{ n:'Zwergenwerk', leather:['brown','tan'], cord:['#a8884a'], w:{ blade:{ sax:3, gerade:1.5, blatt:0.3, saebel:0.2, flamme:0.2 }, fuller:{ 2:2 }, guard:{ klotz:4, gerade:1.5, mond:0.3, fluegel:0.3, s:0.4 }, ends:{ kugel:2 },
      pommel:{ facette:3, scheibe:1.5, birne:0.5 }, fit:{ gold:5, bronze:3, messing:2 }, bit:{ bart:3 }, face:{ achteck:3, block:1.5 }, mace:{ flansch:2 } } },
    elf:{ n:'Elfenwerk', leather:['green','tan'], cord:['#c8b88a','#5a7a4a'], w:{ blade:{ blatt:4, saebel:3, hackmesser:0, saege:0, sax:0.3, falchion:0.3 }, guard:{ mond:3, zurueck:2.5, fluegel:2, keine:1.5, klotz:0, dornen:0 },
      ends:{ schnecke:3, dorn:0.2 }, wrap:{ kordel:2.5 }, pommel:{ birne:3, zier:2.5, ring:1.5, dorn:0.2, facette:0.4 }, fit:{ silber:8, gold:5, gleich:0.6, schwarz:0 }, point:{ blatt:2.5, fluegel:2 }, tassel:{ weiss:2 } } },
    darkelf:{ n:'Dunkelelfenwerk', leather:['black','purple'], cord:['#3a3440'], w:{ blade:{ saebel:3, flamme:3, spitz:2, blatt:1.5, hackmesser:0.3 }, guard:{ mond:3.5, s:2.5, fluegel:2, dornen:1.5, klotz:0 },
      ends:{ dorn:3, schnecke:1.5 }, pommel:{ dorn:3, zier:2, ring:1.5 }, fit:{ schwarz:6, silber:3, messing:0.2 }, tassel:{ schwarz:3 } } },
    ork:{ n:'Orkwerk', leather:['black','red','brown'], cord:['#5a4a3a','#8a3428'], w:{ blade:{ hackmesser:4, falchion:3, saege:3, sax:1.5, gerade:0.4, blatt:0.2, spitz:0.5 }, fuller:{ 0:2, 2:0.2 },
      guard:{ dornen:4, klotz:2.5, keine:2, gerade:0.7, fluegel:0, mond:0.3, scheibe:0.3 }, ends:{ dorn:4, vierpass:0, schnecke:0.2 }, wrap:{ kordel:1.5, draht:0.5 },
      pommel:{ dorn:3, kugel:1.5, ring:1, schaedel:1, zier:0, birne:0.3 }, fit:{ schwarz:5, knochen:3, gold:0, silber:0, messing:0.3 }, bit:{ haken:2.5, mond:1.5 }, back:{ dorn:3 }, top:{ dorn:2 }, hback:{ schnabel:2 }, mace:{ stachel:3 }, point:{ widerhaken:3 }, tassel:{ rot:3 } } },
    goblin:{ n:'Goblinwerk', leather:['brown','tan'], cord:['#8a7a50','#5a4a3a'], w:{ blade:{ saege:4, spitz:2, hackmesser:2, sax:1.5, gerade:0.5, blatt:0.3 }, fuller:{ 0:3 },
      guard:{ keine:4, gerade:1.2, dornen:1.5, fluegel:0, mond:0.2, scheibe:0.2, klotz:0.5 }, ends:{ stumpf:2 }, wrap:{ kordel:4, leder:0.5 }, pommel:{ ring:4, kugel:1.5, scheibe:0.5, zier:0 },
      fit:{ bronze:4, knochen:4, gleich:1, gold:0, silber:0 }, bit:{ schmal:3, haken:1.5 }, point:{ widerhaken:2, ahle:2 } } },
    troll:{ n:'Trollwerk', leather:['brown','tan'], cord:['#7a6a4a'], w:{ blade:{ hackmesser:3, gerade:1.5, falchion:1.5, flamme:0.2, saebel:0.2 }, fuller:{ 0:3 }, guard:{ klotz:4, keine:2.5, gerade:1, fluegel:0, s:0.3, mond:0.3 },
      ends:{ kugel:2 }, wrap:{ blank:3, draht:0.2 }, pommel:{ kugel:4, facette:1, zier:0, ring:0.5, birne:0.5 }, fit:{ knochen:4, gleich:2, gold:0, silber:0 }, bit:{ breit:3, beil:1.5 }, face:{ block:3 }, mace:{ kolben:3, knolle:2 } } },
    undead:{ n:'Gruftwerk', leather:['black','tan'], cord:['#4a4438'], w:{ blade:{ flamme:2.5, saege:2.5, sax:2, saebel:1.5, gerade:0.8, blatt:0.3 }, guard:{ dornen:2.5, mond:2.5, s:1.5, fluegel:0.8, klotz:0.5 }, ends:{ dorn:2, schnecke:1.5 },
      wrap:{ blank:2, draht:1.5 }, pommel:{ schaedel:4, dorn:1.5, ring:1 }, fit:{ knochen:6, schwarz:4, gold:0.2, messing:0.2 }, mace:{ knolle:2 }, tassel:{ schwarz:2 } } },
    infernal:{ n:'Höllenwerk', leather:['red','black'], cord:['#6a1a16'], w:{ blade:{ flamme:5, saebel:2.5, falchion:2, hackmesser:1.5, gerade:0.5 }, guard:{ dornen:3, fluegel:3, mond:2.5, klotz:0.3 }, ends:{ dorn:4 },
      pommel:{ dorn:3, zier:2, schaedel:1.5 }, fit:{ schwarz:5, gold:2, silber:0, knochen:0.5 }, back:{ dorn:2 }, top:{ dorn:2 }, hback:{ klaue:2.5 }, mace:{ stachel:3 }, point:{ widerhaken:2 }, tassel:{ rot:3, schwarz:2 } } }
  };
  const STYLE_ORDER=['human','dwarf','elf','darkelf','ork','goblin','troll','undead','infernal'];
  // a race's make (game/02-species.js, RACES): kin share one
  const STYLE_OF_RACE={ human:'human', angel:'human', dwarf:'dwarf', gnome:'dwarf', elf:'elf', dryad:'elf', fairy:'elf', darkelf:'darkelf', vampire:'darkelf',
    ork:'ork', werewolf:'ork', goblin:'goblin', troll:'troll', giant:'troll', golem:'troll', skeleton:'undead', lich:'undead', ghoul:'undead', zombie:'undead',
    banshee:'undead', ghost:'undead', demon:'infernal', succubus:'infernal' };
  const styleOf=mk=>STYLES[mk]?mk:(STYLE_OF_RACE[mk]||'human');
  // ---- the colours of the fittings: [main, dark] ('gleich': the darker of the blade's metal) and of the grips ----
  const FIT={ messing:['#c9a54a','#7d6224'], gold:['#e3b843','#8f6a19'], bronze:['#b08a4a','#6e4e26'], schwarz:['#3d3d47','#1d1d23'], knochen:['#d8cdb4','#9c8f74'], silber:['#dfe3e8','#8d939b'] };
  const SHAFT_FILL={ j:'#6b4a2f', b:'#d8cdb4', i:'#4e525a' };
  const TASSEL={ rot:'#a8302a', weiss:'#e4dcc8', schwarz:'#2a2628' };

  // ---- the roll: a stream of the piece's own (the parts' stream is the simulation's view of the piece and stays as it was) ----
  const stream=seed=>{ let a=(seed^0x5bf03635)>>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  const optsOf=slot=>OPTS[slot]||[];
  function pick(slot,r,style,bound){
    const S=STYLES[style]||STYLES.human, mul=(S.w&&S.w[slot])||{}, allow=bound&&bound[slot];
    // (a form of weight 0 belongs to the makes that name it: their number is its weight, the skull pommel of the crypt)
    const list=optsOf(slot).map(([id,,w])=>[id,(allow&&!allow.includes(id))?0:(w===0?(mul[id]||0):w*(mul[id]!==undefined?mul[id]:1))]);
    let sum=list.reduce((a,[,w])=>a+w,0); const x=r();       // (one draw per slot whatever the weights, so a slot's change never moves the others)
    if(sum<=0){ const first=allow&&allow[0]; return first||list[0][0]; }
    let at=x*sum; for(const [id,w] of list){ if(at<w) return id; at-=w; } return list[list.length-1][0];
  }
  // the forms of one piece: its weapon sprite (dolch, schwert, axt, ...), its seed, its make, its head's name (partsOf), and what was chosen by hand
  // (o: a form per slot, as the workshop or a smith picks it). null for what has no forms (staffs, bows)
  function roll(sprite,seed,mk,headName,o){
    const slots=SLOTS[sprite]; if(!slots) return null;
    const style=o&&STYLES[o.style]?o.style:styleOf(mk), r=stream((seed|0)>>>0), bound=HEAD_BOUND[headName]||null, S=STYLES[style];       // (another make chosen by hand: the same seed rolled as that make rolls it)
    const f={ style };
    slots.forEach(slot=>{ f[slot]=pick(slot,r,style,bound); });
    const lc=S.leather[Math.floor(r()*S.leather.length)], cc=S.cord[Math.floor(r()*S.cord.length)];
    if(o) Object.keys(o).forEach(k=>{ if(slots.includes(k)&&optsOf(k).some(q=>q[0]===o[k])) f[k]=o[k]; });
    f.wc=f.wrap==='kordel'?cc:LEATHER[lc];       // (the grip's colour: the make's leather or cord)
    if(f.blade&&!['gerade','spitz','blatt','sax','saebel'].includes(f.blade)) f.fuller='0';       // (a fuller only where a blade has the room)
    return f;
  }
  const nameOf=(slot,id)=>{ const q=optsOf(slot).find(x=>x[0]===id); return q?q[1]:id; };
  // what the inspector says of the make and the forms: "Orkwerk: Hakenklinge, Dornenparier, Kordelgriff, Dornknauf"
  function text(sprite,f,pm){
    if(!f) return '';
    const S=STYLES[f.style]||STYLES.human, parts=[];
    (SLOTS[sprite]||[]).forEach(slot=>{ const id=f[slot];
      if(slot==='fuller'&&id==='0') return; if(slot==='ends'&&(id==='stumpf'||!['gerade','vorn','zurueck','s'].includes(f.guard))) return;
      if((slot==='back'||slot==='hback')&&id==='keiner') return; if(slot==='top'&&id==='keine') return; if(slot==='tassel'&&id==='keine') return;
      if(slot==='pommel'&&!pm) return; if(slot==='fit'&&id==='gleich') return;
      parts.push(nameOf(slot,id)); });
    return S.n+(parts.length?': '+parts.join(', '):'');
  }

  // ---- the outlines: what shapes() hands to vecWeapon, in the weapon's pixels ----
  // { poly:[[x,y]...], fill, dz } a closed shape with the outline; { band:[[x,y]...], w, fill, dz } a band along a line, outlined (round ends);
  // { line:[[x,y]...], w, col, dz } a stroke of a colour, no outline. dz: above the weapon's own depth (shaft -0.002 < grip < head 0 < guard < pommel).
  const lighten=(hex,k)=>{ const n=parseInt(hex.slice(1),16), c=[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*k)); return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''); };
  const darken=(hex,k)=>{ const n=parseInt(hex.slice(1),16), c=[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v*(1-k))); return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''); };
  const circle=(cx,cy,rx,ry,n,a0)=>Array.from({ length:n||14 },(_,i)=>{ const a=(a0||0)+i/(n||14)*Math.PI*2; return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)]; });
  // where the parts lie in the pixels: the head ('V'), the guard and the pommel ('v' above and below the end of the shaft), the shaft
  function layout(wp){
    const bb=cells=>{ if(!cells.length) return null; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; cells.forEach(([x,y])=>{ x0=Math.min(x0,x); x1=Math.max(x1,x+1); y0=Math.min(y0,y); y1=Math.max(y1,y+1); }); return { x0, x1, y0, y1, n:cells.length }; };
    const V=[], v=[], S=[]; let ch='j';
    wp.px.forEach(([x,y,c])=>{ if(c==='V') V.push([x,y]); else if(c==='v') v.push([x,y]); else if(c==='j'||c==='b'||c==='i'){ S.push([x,y]); ch=c; } });
    const shaft=bb(S)||{ x0:1, x1:2, y0:0, y1:0 }, guard=v.filter(q=>q[1]<shaft.y1), pommel=v.filter(q=>q[1]>=shaft.y1);
    const head=bb(V); if(head) head.mean=V.length/Math.max(1,head.y1-head.y0);       // (its width row by row on the mean: as wide as its pixels' mass, weapons.js)
    return { head, headCells:V, guard:bb(guard), shaft, ch, pm:pommel.length>=3?2:(pommel.length?1:0) };
  }
  // a blade's two edges, from its base (t 0) to its tip (t 1), in halves of its width (+ the edge's side, - the back's); the top joins their last points
  const EDGES={
    gerade:{ R:[[0,1],[0.8,1],[1,0]], L:[[0,-1],[0.8,-1],[1,0]] },
    spitz:{ R:[[0,1],[0.5,0.66],[1,0]], L:[[0,-1],[0.5,-0.66],[1,0]] },
    blatt:{ R:[[0,0.72],[0.3,1.05],[0.58,1.28],[0.8,0.98],[0.93,0.48],[1,0]], L:[[0,-0.72],[0.3,-1.05],[0.58,-1.28],[0.8,-0.98],[0.93,-0.48],[1,0]] },
    falchion:{ R:[[0,0.85],[0.5,1.25],[0.8,1.55],[0.92,1.3],[1,0.5]], L:[[0,-0.85],[0.7,-0.85],[0.9,-0.25],[1,0.5]] },
    saebel:{ R:[[0,0.9],[0.84,0.9],[1,-0.35]], L:[[0,-0.9],[0.78,-0.9],[1,-0.35]], curve:0.12 },
    hackmesser:{ R:[[0,0.85],[0.55,1.3],[0.86,1.7],[0.97,1.55]], L:[[0,-0.85],[0.7,-0.85],[0.82,-1.3],[0.97,-1.75],[0.86,-1.05],[0.9,-0.8],[1,-0.5]] },
    saege:{ R:[[0,1],[0.8,1],[1,0]], L:[[0,-1]].concat(Array.from({ length:9 },(_,i)=>[0.1+i*0.06,i%2?-1:-1.55])).concat([[0.66,-1],[0.8,-1],[1,0]]) },
    sax:{ R:[[0,0.95],[0.88,0.95],[1,0.55]], L:[[0,-0.95],[0.58,-0.95],[1,0.55]] }
  };
  const flame=()=>{ const n=26, R=[], L=[]; for(let i=0;i<=n;i++){ const t=i/n, end=t>0.84?Math.max(0,(1-t)/0.16):1, wv=0.26*Math.sin(t*Math.PI*8); R.push([t,(0.85*end)+wv*end]); L.push([t,(-0.85*end)+wv*end]); } R.push([1,0]); L.push([1,0]); return { R, L }; };
  const EDGE_FLAME=flame();
  function blade(o,L,f,M){
    const h=L.head; if(!h) return;
    const cx=1.5, hw=Math.max(0.5,h.mean/2), yb=h.y1+0.4, len=h.y1-h.y0+0.4+(f.blade==='hackmesser'?0.4:0.9), E=f.blade==='flamme'?EDGE_FLAME:(EDGES[f.blade]||EDGES.gerade);       // (its base under the guard; the point beyond the last pixel, as before)
    const cv=t=>E.curve?-E.curve*len*t*t:0, at=([t,w])=>[cx+cv(t)+w*hw,yb-t*len];
    o.push({ poly:E.R.map(at).concat(E.L.slice().reverse().map(at)), fill:M[0], dz:0 });
    const one=f.blade==='falchion'||f.blade==='saebel'||f.blade==='hackmesser'||f.blade==='sax'||f.blade==='saege';       // (one edge: the bevel on it alone)
    const bev=[]; for(let i=1;i<=8;i++){ const t=0.04+i*0.09; if(t>0.86) break; const w=edgeAt(E.R,t); bev.push(at([t,w-0.32])); }
    if(bev.length>1) o.push({ line:bev, w:0.12*hw*2, col:M[2], dz:0.0004 });
    if(!one&&f.blade!=='flamme'){ const lb=[]; for(let i=1;i<=8;i++){ const t=0.04+i*0.09; if(t>0.86) break; lb.push(at([t,edgeAt(E.L,t)+0.32])); } if(lb.length>1) o.push({ line:lb, w:0.1*hw*2, col:M[2], dz:0.0004 }); }
    const nf=+f.fuller||0, fe=f.blade==='spitz'?0.55:0.68;       // the fuller: down the middle (or along the back of a one-edged blade)
    if(nf){ const off=one?-0.35:0, step=nf===2?0.34:0;
      [-1,1].slice(0,nf).forEach((s,i)=>{ const x0=off+(nf===2?(i?step:-step):0), pts=[]; for(let j=0;j<=6;j++){ const t=0.05+j*(fe-0.05)/6; pts.push(at([t,x0])); } o.push({ line:pts, w:(nf===2?0.16:0.26)*hw*2, col:M[1], dz:0.0006 }); }); }
  }
  const edgeAt=(E,t)=>{ for(let i=1;i<E.length;i++){ const [t0,w0]=E[i-1], [t1,w1]=E[i]; if(t>=t0&&t<=t1&&t1>t0) return w0+(w1-w0)*(t-t0)/(t1-t0); } return E[E.length-1][1]; };
  // the guard: across the blade's base; s its half span, the ends where a bar ends (with the way it points)
  function guard(o,L,f,FC){
    const g=L.guard, h=L.head, cx=1.5, hw=h?Math.max(0.5,h.mean/2):0.5;
    const gy=g?(g.y0+g.y1)/2:(h?h.y1+0.2:0), s=g?Math.max(hw+0.6,(g.x1-g.x0)/2):hw+0.8, th=s>2?0.72:0.56, P=(x,y)=>[cx+x,gy+y];
    const bar=pts=>o.push({ band:pts.map(([x,y])=>P(x,y)), w:th, fill:FC[0], dz:0.001 });
    let ends=null;
    switch(f.guard){
      case 'keine': o.push({ band:[P(-hw*1.05,0),P(hw*1.05,0)], w:0.42, fill:FC[0], dz:0.001 }); break;
      case 'gerade': bar([[-s+th/2,0],[s-th/2,0]]); ends=[[-s+th/2,0,-1,0],[s-th/2,0,1,0]]; break;
      case 'vorn': { const e=s-th/2, up=-0.48*s; bar([[-e,up],[-hw*0.7,0],[hw*0.7,0],[e,up]]); ends=[[-e,up,-0.9,-0.45],[e,up,0.9,-0.45]]; break; }
      case 'zurueck': { const e=s-th/2, dn=0.42*s; bar([[-e,dn],[-hw*0.7,0],[hw*0.7,0],[e,dn]]); ends=[[-e,dn,-0.9,0.42],[e,dn,0.9,0.42]]; break; }
      case 's': { const e=s-th/2, k=0.42*s; bar([[-e,k],[-hw*0.6,0],[hw*0.6,0],[e,-k]]); ends=[[-e,k,-0.9,0.42],[e,-k,0.9,-0.42]]; break; }
      case 'scheibe': o.push({ poly:circle(cx,gy,Math.max(hw*1.7,s*0.72),0.5,16), fill:FC[0], dz:0.001 }); o.push({ line:[P(-s*0.45,0),P(s*0.45,0)], w:0.12, col:FC[1], dz:0.0012 }); break;
      case 'klotz': { const a=Math.max(hw*1.45,s*0.62), b=0.52; o.push({ poly:[P(-a,-b),P(a,-b),P(a+0.12,-b+0.14),P(a+0.12,b-0.14),P(a,b),P(-a,b),P(-a-0.12,b-0.14),P(-a-0.12,-b+0.14)], fill:FC[0], dz:0.001 });
        o.push({ line:[P(-a*0.55,-0.05),P(a*0.55,-0.05)], w:0.14, col:FC[1], dz:0.0012 }); break; }
      case 'mond': { const pts=[]; for(let i=0;i<=12;i++){ const u=-1+i/6; pts.push(P(u*s,-0.72*s*u*u+0.34*(1-u*u))); } for(let i=12;i>=0;i--){ const u=-1+i/6; pts.push(P(u*s*0.96,-0.72*s*u*u-0.2*(1-u*u))); }
        o.push({ poly:pts, fill:FC[0], dz:0.001 }); break; }
      case 'fluegel': { const wing=x=>[[0,0.12],[x*s*0.42,-0.1],[x*s*0.82,-0.5],[x*s*1.02,-1.0],[x*s*0.86,-1.32],[x*s*0.66,-1.12]];       // (curling up toward the blade, as the reference's golden wings)
        bar(wing(-1).reverse().concat(wing(1).slice(1)));
        o.push({ poly:[P(0,-1.05),P(hw*1.05,-0.25),P(0,0.36),P(-hw*1.05,-0.25)], fill:FC[0], dz:0.0014 });       // the langet up the blade
        [-1,1].forEach(x=>o.push({ poly:[P(x*s*0.5,-0.05),P(x*s*0.78,0.55),P(x*s*0.66,-0.12)], fill:FC[0], dz:0.0011 })); break; }       // (two spikes down)
      case 'dornen': bar([[-s+th/2,0],[s-th/2,0]]);
        [-1,1].forEach(x=>{ o.push({ poly:[P(x*(s-0.5),-th*0.35),P(x*(s+0.55),-0.85),P(x*(s-0.05),th*0.4)], fill:FC[0], dz:0.0011 });       // a spike up and out at each end
          o.push({ poly:[P(x*hw*1.2,th*0.3),P(x*hw*1.6,0.95),P(x*hw*1.9,th*0.2)], fill:FC[0], dz:0.0011 }); }); break;       // and one down beside the grip
    }
    if(ends) ends.forEach(([x,y,dx,dy])=>end(o,P(x,y),[dx,dy],th,f.ends,FC));
  }
  function end(o,[x,y],[dx,dy],th,kind,FC){
    const n=Math.hypot(dx,dy)||1, ux=dx/n, uy=dy/n;
    if(kind==='kugel') o.push({ poly:circle(x+ux*th*0.25,y+uy*th*0.25,th*0.78,th*0.78,12), fill:FC[0], dz:0.0013 });
    else if(kind==='vierpass'){ const c=[x+ux*th*0.55,y+uy*th*0.55], pts=[]; for(let i=0;i<32;i++){ const a=i/32*Math.PI*2, r=th*0.62*(0.72+0.34*Math.abs(Math.cos(2*a))); pts.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]); }
      o.push({ poly:pts, fill:FC[0], dz:0.0013 }); o.push({ poly:circle(c[0],c[1],th*0.18,th*0.18,8), fill:FC[1], dz:0.0014 }); }
    else if(kind==='schnecke'){ const pts=[], px=-uy, py=ux; for(let i=0;i<=10;i++){ const a=i/10*Math.PI*1.6, r=th*0.95*(1-i/14); pts.push([x+ux*th*0.6+(px*Math.cos(a)+ux*Math.sin(a))*r-px*th*0.95,y+uy*th*0.6+(py*Math.cos(a)+uy*Math.sin(a))*r-py*th*0.95]); }
      o.push({ band:[[x,y]].concat(pts), w:th*0.62, fill:FC[0], dz:0.0013 }); }
    else if(kind==='dorn') o.push({ poly:[[x-uy*th*0.45,y+ux*th*0.45],[x+ux*th*1.7,y+uy*th*1.7],[x+uy*th*0.45,y-ux*th*0.45]], fill:FC[0], dz:0.0012 });
  }
  // the grip of a blade (from under the guard to the end of the shaft), wrapped as the make wraps it; on a haft only where the hands go
  function wrapOn(o,y0,y1,w,f,ch){
    const cx=1.5, col=f.wrap==='blank'?SHAFT_FILL[ch]||SHAFT_FILL.j:(f.wrap==='draht'?'#8d939b':f.wc), dark=darken(col,0.42);
    o.push({ band:[[cx,y0],[cx,y1]], w, fill:col, dz:-0.0015 });
    if(f.wrap==='blank'){ [y0+0.25,y1-0.25].forEach(y=>o.push({ line:[[cx-w/2,y],[cx+w/2,y]], w:0.1, col:dark, dz:-0.0012 })); return; }
    const step=f.wrap==='draht'?0.16:(f.wrap==='kordel'?0.34:0.3), sl=f.wrap==='draht'?0.1:0.22;
    for(let y=y0+0.12;y<y1-0.1;y+=step){ o.push({ line:[[cx-w/2,y],[cx+w/2,y+sl]], w:f.wrap==='draht'?0.06:0.09, col:dark, dz:-0.0012 });
      if(f.wrap==='kordel') o.push({ line:[[cx+w/2,y],[cx-w/2,y+sl]], w:0.08, col:dark, dz:-0.0011 }); }
  }
  // the pommel (or a haft's butt): its size from the parts (0 a cap, 1, 2), its shape the form's
  function pommel(o,L,f,FC){
    const cx=1.5, y=L.shaft.y1, pm=L.pm;
    if(!pm){ o.push({ poly:circle(cx,y+0.05,0.36,0.22,10), fill:FC[0], dz:0.001 }); return; }
    const r=pm>=2?0.86:0.56, cy=y+r*0.82;
    switch(f.pommel){
      case 'kugel': o.push({ poly:circle(cx,cy,r,r,16), fill:FC[0], dz:0.001 }); break;
      case 'scheibe': o.push({ poly:circle(cx,cy,r*1.15,r*0.82,16), fill:FC[0], dz:0.001 }); o.push({ poly:circle(cx,cy,r*0.42,r*0.36,10), fill:FC[1], dz:0.0012 }); break;
      case 'birne': { const pts=[[cx,cy-r*1.25]]; for(let i=0;i<=12;i++){ const a=-0.25*Math.PI+i/12*1.5*Math.PI; pts.push([cx+r*0.82*Math.cos(a),cy+r*0.25+r*0.82*Math.sin(a)]); } o.push({ poly:pts, fill:FC[0], dz:0.001 }); break; }
      case 'facette': o.push({ poly:circle(cx,cy,r*1.02,r,6,Math.PI/6), fill:FC[0], dz:0.001 }); o.push({ line:[[cx-r*0.5,cy],[cx+r*0.5,cy]], w:0.1, col:FC[1], dz:0.0012 }); break;
      case 'zier': { const pts=[]; for(let i=0;i<30;i++){ const a=i/30*Math.PI*2, rr=r*(0.78+0.22*Math.cos(5*a)); pts.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)]); } o.push({ poly:pts, fill:FC[0], dz:0.001 });
        o.push({ poly:circle(cx,cy+r*1.05,r*0.3,r*0.3,10), fill:FC[0], dz:0.0011 }); o.push({ poly:circle(cx,cy,r*0.3,r*0.3,10), fill:FC[1], dz:0.0012 }); break; }
      case 'dorn': o.push({ poly:[[cx,cy-r*0.7],[cx+r*0.62,cy+r*0.05],[cx,cy+r*1.75],[cx-r*0.62,cy+r*0.05]], fill:FC[0], dz:0.001 }); break;
      case 'ring': { const a=circle(cx,cy+r*0.15,r*1.02,r*1.02,16), b=circle(cx,cy+r*0.15,r*0.5,r*0.5,12).reverse(); o.push({ poly:a, hole:b, fill:FC[0], dz:0.001 }); break; }
      case 'schaedel': { const bone='#d8cdb4'; o.push({ poly:circle(cx,cy-r*0.05,r*0.95,r*1.02,16), fill:bone, dz:0.001 }); o.push({ poly:[[cx-r*0.5,cy+r*0.55],[cx+r*0.5,cy+r*0.55],[cx+r*0.38,cy+r*1.1],[cx-r*0.38,cy+r*1.1]], fill:bone, dz:0.0011 });
        [-1,1].forEach(s=>o.push({ poly:circle(cx+s*r*0.36,cy+r*0.08,r*0.25,r*0.28,8), fill:'#2a2024', dz:0.0012 })); break; }
      default: o.push({ poly:circle(cx,cy,r,r,14), fill:FC[0], dz:0.001 });
    }
  }
  // ---- the heads of the hafted weapons ----
  function bbOf(cells,test){ const c=cells.filter(test); if(!c.length) return null; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; c.forEach(([x,y])=>{ x0=Math.min(x0,x); x1=Math.max(x1,x+1); y0=Math.min(y0,y); y1=Math.max(y1,y+1); }); return { x0, x1, y0, y1 }; }
  const BIT={       // u from the haft (0) to the edge (1), v down the head (0 top, 1 bottom); the edge between the first and the last points
    beil:[[0,0.1],[0.55,0],[1,-0.06],[1.12,0.47],[1,1.0],[0.5,0.84],[0,0.6]],
    bart:[[0,0.05],[1,0],[1.08,0.5],[0.92,1.38],[0.55,0.92],[0.16,0.56],[0,0.46]],
    mond:[[0,0.25],[0.45,0.1],[0.78,-0.4],[1.04,0.04],[1.15,0.45],[1.04,0.86],[0.78,1.32],[0.45,0.8],[0,0.65]],
    haken:[[0,0.1],[1,-0.05],[1.1,0.5],[0.98,1.04],[0.52,1.3],[0.62,1.02],[0.32,0.74],[0,0.6]],
    breit:[[0,0.3],[0.6,0.14],[1,-0.32],[1.13,0.5],[1,1.28],[0.6,0.72],[0,0.55]],
    schmal:[[0,0.16],[0.92,0.1],[1.04,0.36],[0.92,0.62],[0,0.52]]
  };
  function axe(o,L,f,M){
    const cells=L.headCells, right=bbOf(cells,([x])=>x>=2), left=bbOf(cells,([x])=>x<=0), cx=1.5;
    const side=(bb,s,form)=>{ if(!bb) return; const d=s>0?bb.x1-2:1-bb.x0, h=bb.y1-bb.y0, x0=s>0?2:1, pts=BIT[form]||BIT.beil;
      const at=([u,v])=>[x0+s*u*d,bb.y0+v*h];
      o.push({ poly:pts.map(at), fill:M[0], dz:0 });
      const n=pts.length, e=[]; for(let i=1;i<n-1;i++){ const [u]=pts[i]; if(u>=0.9) e.push(at([pts[i][0]-0.14,pts[i][1]])); }       // the edge's bright bevel
      if(e.length>1) o.push({ line:e, w:0.16, col:M[2], dz:0.0004 }); };
    const top=(right||left), y0=top?top.y0:0, hh=top?top.y1-top.y0:2;
    side(right,1,f.bit); side(left,-1,f.bit);       // (a double bit: the same form mirrored)
    o.push({ band:[[cx,y0-0.1],[cx,y0+Math.min(2.2,hh*0.62)]], w:0.66, fill:M[1], dz:0.0008 });       // the eye round the haft
    if(!left){ if(f.back==='dorn') o.push({ poly:[[1,y0+hh*0.12],[1-1.35,y0+hh*0.36],[1,y0+hh*0.58]], fill:M[0], dz:0.0002 });
      else if(f.back==='hammer') o.push({ poly:[[1,y0+hh*0.1],[0.2,y0+hh*0.1],[0.12,y0+hh*0.2],[0.12,y0+hh*0.5],[0.2,y0+hh*0.6],[1,y0+hh*0.6]], fill:M[0], dz:0.0002 }); }
    if(f.top==='dorn') o.push({ poly:[[cx-0.3,y0-0.05],[cx,y0-1.25],[cx+0.3,y0-0.05]], fill:M[0], dz:0.0006 });
  }
  function hammer(o,L,f,M){
    const h=bbOf(L.headCells,()=>true); if(!h) return;
    const x0=h.x0+0.05, x1=h.x1-0.05, y0=h.y0, y1=h.y1, ym=(y0+y1)/2, hh=y1-y0, c=Math.min(0.32,hh*0.2), cx=1.5;
    const leftFace=f.hback==='keiner', xs=leftFace?x0:cx-0.45;       // (a beak or a claw takes the left face's place)
    let body;
    if(f.face==='tailliert') body=[[xs,y0],[cx-0.3,y0+hh*0.18],[cx+0.3,y0+hh*0.18],[x1,y0],[x1,y1],[cx+0.3,y1-hh*0.18],[cx-0.3,y1-hh*0.18],[xs,y1]];
    else if(f.face==='rund'){ body=[]; for(let i=0;i<=6;i++){ const a=-Math.PI/2+i/6*Math.PI; body.push([x1-0.25+0.25*Math.cos(a),ym+hh/2*Math.sin(a)]); } for(let i=0;i<=6;i++){ const a=Math.PI/2+i/6*Math.PI; body.push([xs+0.25+0.25*Math.cos(a),ym+hh/2*Math.sin(a)]); } }
    else if(f.face==='achteck'){ const k=Math.min(0.5,hh*0.3); body=[[xs+k,y0],[x1-k,y0],[x1,y0+k],[x1,y1-k],[x1-k,y1],[xs+k,y1],[xs,y1-k],[xs,y0+k]]; }
    else body=[[xs+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[xs+c,y1],[xs,y1-c],[xs,y0+c]];
    o.push({ poly:body, fill:M[0], dz:0 });
    o.push({ line:[[x1-0.12,y0+c],[x1-0.12,y1-c]], w:0.16, col:M[2], dz:0.0004 });       // the striking face
    if(leftFace) o.push({ line:[[xs+0.12,y0+c],[xs+0.12,y1-c]], w:0.16, col:M[2], dz:0.0004 });
    else if(f.hback==='schnabel') o.push({ poly:[[xs+0.05,y0+hh*0.12],[x0-0.9,ym+hh*0.15],[x0-1.15,y1+0.55],[xs+0.05,y1-hh*0.1]], fill:M[0], dz:0.0002 });
    else if(f.hback==='klaue'){ o.push({ poly:[[xs+0.05,y0],[x0-0.7,y0-0.1],[x0-1.1,y0+0.55],[x0-0.45,y0+hh*0.32],[xs+0.05,y0+hh*0.42]], fill:M[0], dz:0.0002 });
      o.push({ poly:[[xs+0.05,y1-hh*0.42],[x0-0.45,y1-hh*0.32],[x0-1.1,y1+0.35],[x0-0.7,y1+0.1],[xs+0.05,y1]], fill:M[0], dz:0.0002 }); }
    if(f.top==='dorn') o.push({ poly:[[cx-0.32,y0+0.05],[cx,y0-1.2],[cx+0.32,y0+0.05]], fill:M[0], dz:0.0003 });
  }
  function mace(o,L,f,M){
    const h=bbOf(L.headCells,()=>true); if(!h) return;
    const cx=1.5, cy=(h.y0+h.y1)/2, rx=(h.x1-h.x0)/2*0.82, ry=(h.y1-h.y0)/2*0.86, r=Math.min(rx,ry);
    o.push({ band:[[cx,h.y1-0.35],[cx,h.y1+0.45]], w:0.62, fill:M[1], dz:-0.0005 });       // the collar under the head
    switch(f.mace){
      case 'stachel': { o.push({ poly:circle(cx,cy,r*0.86,r*0.86,16), fill:M[0], dz:0 }); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+Math.PI/8, c=Math.cos(a), s=Math.sin(a);
        o.push({ poly:[[cx+c*r*0.6-s*r*0.26,cy+s*r*0.6+c*r*0.26],[cx+c*r*1.45,cy+s*r*1.45],[cx+c*r*0.6+s*r*0.26,cy+s*r*0.6-c*r*0.26]], fill:M[0], dz:-0.0002 }); } break; }
      case 'flansch': { [-1,1].forEach(s=>{ const pts=[[cx+s*rx*0.3,cy-ry]]; for(let i=0;i<=8;i++){ const a=-Math.PI/2+i/8*Math.PI; pts.push([cx+s*(rx*0.3+rx*0.78*Math.cos(a)),cy+ry*Math.sin(a)]); } o.push({ poly:pts, fill:M[0], dz:0 }); });
        o.push({ poly:[[cx-rx*0.32,cy-ry*1.05],[cx+rx*0.32,cy-ry*1.05],[cx+rx*0.32,cy+ry*1.0],[cx-rx*0.32,cy+ry*1.0]], fill:M[0], dz:0.0003 }); o.push({ line:[[cx,cy-ry*0.95],[cx,cy+ry*0.9]], w:0.14, col:M[2], dz:0.0005 }); break; }
      case 'knolle': o.push({ poly:circle(cx,cy,r*0.92,r*0.95,16), fill:M[0], dz:0 }); [[0,-1],[-0.8,-0.55],[0.8,-0.55],[-0.95,0.25],[0.95,0.25],[0,0.15]].forEach(([u,v])=>o.push({ poly:circle(cx+u*r*0.78,cy+v*r*0.78,r*0.3,r*0.3,10), fill:M[0], dz:0.0003 })); break;
      case 'rippen': o.push({ poly:circle(cx,cy,rx*0.95,ry*1.05,18), fill:M[0], dz:0 }); [-0.45,0,0.45].forEach(v=>o.push({ line:[[cx-rx*0.85*Math.sqrt(1-v*v),cy+v*ry],[cx+rx*0.85*Math.sqrt(1-v*v),cy+v*ry]], w:0.14, col:M[1], dz:0.0004 })); break;
      default: o.push({ poly:circle(cx,cy+ry*0.05,rx*0.7,ry*0.92,18), fill:M[0], dz:0 }); o.push({ line:[[cx+rx*0.35,cy-ry*0.5],[cx+rx*0.55,cy+ry*0.1]], w:0.14, col:M[2], dz:0.0004 });
    }
    if(f.top==='dorn') o.push({ poly:[[cx-0.3,h.y0+0.1],[cx,h.y0-1.15],[cx+0.3,h.y0+0.1]], fill:M[0], dz:0.0004 });
  }
  const POINT={       // the spear's point: half widths (of the point's half width) from its base (t 0) to its tip (t 1)
    blatt:[[0,0.4],[0.3,1],[0.62,0.78],[1,0]], dreieck:[[0,1],[1,0]], fluegel:[[0,0.45],[0.28,1],[0.62,0.75],[1,0]],
    widerhaken:[[0,0.32],[-0.32,1.3],[0.08,1.0],[1,0]], ahle:[[0,0.42],[0.12,0.5],[1,0]], breit:[[0,0.8],[0.5,1.02],[1,0]]
  };
  function spear(o,L,f,M,FC){
    const h=L.head; if(!h) return;
    const cx=1.5, pw=Math.max(1,h.mean)/2*(f.point==='ahle'?0.62:1)+0.12, pb=Math.max(pw,(h.x1-h.x0)/2), yb=h.y1, len=h.y1-h.y0+0.9, R=POINT[f.point]||POINT.blatt;
    const at=([t,w])=>[cx+w*pw,yb-t*len], pts=R.map(at).concat(R.slice().reverse().map(([t,w])=>at([t,-w])));
    o.push({ poly:pts, fill:M[0], dz:0 });
    o.push({ line:[at([0.05,0]),at([0.85,0])], w:0.14, col:M[1], dz:0.0004 });       // the midrib
    o.push({ band:[[cx,yb-0.2],[cx,yb+1.0]], w:0.56, fill:FC[0], dz:0.0006 });       // the socket
    o.push({ line:[[cx-0.3,yb+0.75],[cx+0.3,yb+0.75]], w:0.12, col:FC[1], dz:0.0008 });
    if(f.point==='fluegel') o.push({ band:[[cx-pb*0.75-0.25,yb+0.32],[cx+pb*0.75+0.25,yb+0.32]], w:0.3, fill:M[0], dz:0.0007 });       // the lugs
    const tc=TASSEL[f.tassel]; if(tc) [-0.35,-0.1,0.15,0.38].forEach((x,i)=>o.push({ band:[[cx+x*0.4,yb+1.0],[cx+x*1.1,yb+2.1+(i%2)*0.3]], w:0.2, fill:tc, dz:0.0005 }));
  }
  // every outline of one weapon with its forms (f) and its metal (M: [the head's colour, its dark]); null when the sprite has no forms
  function shapes(sprite,wp,f,M0){
    if(!SLOTS[sprite]||!f||!wp) return null;
    const L=layout(wp), M=[M0[0],M0[1],lighten(M0[0],0.55)], fit=FIT[f.fit], FC=fit?fit:[M0[1],darken(M0[1],0.35)], o=[];
    const shaftW=sprite==='schwert'||sprite==='dolch'?0.6:0.44, sh=L.shaft;
    if(sprite==='schwert'||sprite==='dolch'){
      const gripTop=Math.max(sh.y0,L.guard?L.guard.y1:(L.head?L.head.y1:sh.y0));
      blade(o,L,f,M); guard(o,L,f,FC); wrapOn(o,gripTop-0.2,Math.max(gripTop+0.6,sh.y1),shaftW,f,L.ch); pommel(o,L,f,FC);
    } else {
      o.push({ band:[[1.5,sh.y0],[1.5,sh.y1]], w:shaftW, fill:SHAFT_FILL[L.ch]||SHAFT_FILL.j, dz:-0.002 });       // the haft
      const gy=wp.grip[1]+0.5, two=sprite==='speer'||sh.y1-sh.y0>9;       // (the hands' places wrapped: where the grip is, and lower on a long haft)
      wrapOn(o,Math.max(sh.y0+0.5,gy-1.1),Math.min(sh.y1-0.2,gy+1.1),shaftW+0.08,f,L.ch);
      if(two&&sh.y1-gy>4) wrapOn(o,sh.y1-2.2,sh.y1-0.4,shaftW+0.08,f,L.ch);
      if(sprite==='axt') axe(o,L,f,M); else if(sprite==='hammer') hammer(o,L,f,M); else if(sprite==='keule') mace(o,L,f,M); else if(sprite==='speer') spear(o,L,f,M,FC);
      pommel(o,L,f,FC);
    }
    return o;
  }
  return { OPTS, SLOTS, SLOT_NAME, STYLES, STYLE_ORDER, STYLE_OF_RACE, HEAD_BOUND, styleOf, roll, text, nameOf, shapes, layout };
})();
