// The agent mode (user, November 2026: "can we build MCP, or something like it, into the game?"): a playtester that is a program plays through window.DLAgent.
// It sees what a player sees (as text: no hidden caves, no hero out of sight) and acts the way a player does (buttons by their label, clicks and drags on
// tiles, keys): every action goes through the same handlers as the mouse and the keyboard. Time only moves on step(), and nothing is drawn unless asked, so
// thinking costs no game time and the browser no work. With ?agent in the address the mode starts by itself; DLAgent.start() starts it by hand.
// Random numbers come from a seed while the mode runs, and every action is written down: history() and replay() play a run again.
(function(){
  const T=s=>(typeof Tr==='function'?Tr(s):s);
  let on=false, noDraw=true, rngSeed=1, actions=[], seenEvent=-1;
  const realRandom=Math.random;
  function seedRandom(seed){ let a=seed>>>0; Math.random=()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
  const visible=el=>!!el&&el.offsetParent!==null&&getComputedStyle(el).visibility!=='hidden';
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
  const record=(name,args)=>{ actions.push({ a:name, args, tick:(typeof state!=='undefined'&&state)?state.tickCount:null }); };

  // ---- what is on the screen ----
  function buttons(){
    const out=[], seen=new Set();
    document.querySelectorAll('button, [role=button], .menuBtn, .owNode, select, input').forEach(el=>{
      if(!visible(el)) return;
      const lab=el.tagName==='SELECT'||el.tagName==='INPUT'?clean((el.labels&&el.labels[0]&&el.labels[0].innerText)||(el.previousElementSibling&&el.previousElementSibling.innerText)||el.placeholder||el.title||''):'';
      const label=el.tagName==='SELECT'?(lab||'Auswahl'):el.tagName==='INPUT'?(lab||'Feld')+(el.value?' = '+el.value:''):(clean(el.innerText||el.value||'')||clean(el.title||el.getAttribute('aria-label')||''));
      if(!label) return;
      const key=label+'|'+(el.disabled?1:0); if(seen.has(key)) return; seen.add(key);
      out.push((el.disabled?'(gesperrt) ':'')+label+(el.title&&clean(el.innerText)&&el.title!==el.innerText?' — '+clean(el.title):'')+(el.tagName==='SELECT'?' ['+[...el.options].map(o=>clean(o.text)).join(' | ')+']':''));
    });
    return out;
  }
  function textOf(id){ const el=document.getElementById(id); return el&&visible(el)?clean(el.innerText):''; }
  // the map as text, only what the player has seen; enemies only while they stand in light
  function map(){
    const g=state.grid, W=WORLD_COLS, H=WORLD_ROWS; let x0=W, y0=H, x1=-1, y1=-1;
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(fogSeen(g[y][x])){ x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y); }
    if(x1<0) return { rows:[], legend:'' };
    const letters={ throne:'T', portal:'P', entrance:'E', bridge:'=' }, used={};
    const taken=new Set(['I','C','L','H','W','X','#','%','$','*','~','+']);       // the units' letters and the map's own marks are not given to rooms
    Object.values(letters).forEach(c=>taken.add(c));
    Object.keys(ROOM_TYPES).forEach(k=>{ if(letters[k]) return; const c=[...(k+'abcdefghjkmnopqrsuvyz').toUpperCase()].find(ch=>/[A-Z]/.test(ch)&&!taken.has(ch)); letters[k]=c||'?'; taken.add(c); });
    const who={};
    const put=(o,ch)=>{ const x=Math.round(o.x), y=Math.round(o.y); if(!inBounds(x,y)) return; who[y*W+x]=ch; };
    state.imps.forEach(i=>put(i,'i'));
    state.creatures.forEach(c=>{ if(c.removed) return; if(c.faction==='good'){ if(state.vis&&state.vis[Math.round(c.y)*W+Math.round(c.x)]) put(c,'H'); } else put(c,c.kind==='dungeonlord'?'L':'c'); });
    const rows=[];
    for(let y=y0;y<=y1;y++){ let r=''; for(let x=x0;x<=x1;x++){ const t=g[y][x];
      if(!fogSeen(t)){ r+=' '; continue; }
      if(who[y*W+x]){ r+=who[y*W+x]; continue; }
      if(t.room){ const ch=letters[t.room]||'?'; used[t.room]=ch; r+=t.owned||t.room==='portal'||t.room==='entrance'||t.room==='throne'?ch:ch.toLowerCase(); continue; }
      if(t.queuedRoom){ r+='+'; continue; }
      r+= t.type==='bedrock'?'#' : t.type==='water'?'~' : t.type==='rock'?(isHidden(x,y)?'%':t.marked?'x':t.reinforced?'W':t.gold?'$':t.gem?'*':'%') : (isHidden(x,y)?'%':t.owned?'.':','); }
      rows.push(String(y).padStart(3)+' '+r); }
    const head='    '+Array.from({ length:x1-x0+1 },(_,i)=>((x0+i)%10===0?String(((x0+i)/10)%10):' ')).join('')+'   (Spalte '+x0+' bis '+x1+')';
    const legend='# Grundfels (nicht abbaubar) · % Gestein · $ Goldader · * Edelstein · x zum Graben markiert · W verstärkte Wand · ~ Wasser · . eigener Boden · , fremder/unbeanspruchter Boden · + Raum in Bau · '+
      'i Imp · c eigene Kreatur · L Dungeon Lord · H Held (sichtbar) · Räume (Großbuchstabe eigen, klein fremd): '+Object.entries(used).map(([k,ch])=>ch+' '+T(ROOM_TYPES[k].label)).join(', ');
    const ones='    '+Array.from({ length:x1-x0+1 },(_,i)=>String((x0+i)%10)).join('');       // (the tens above, the ones below: column = x)
    return { rows:[head,ones].concat(rows), legend };
  }
  function creatures(){
    const own=state.creatures.filter(c=>c.faction!=='good'&&!c.removed).concat(state.imps);
    const line=c=>`#${(!c.kind||c.kind==='imp')?'i':''}${c.id} ${T(c.name||(SPECIES[c.kind]&&SPECIES[c.kind].label)||c.kind||'Imp')}${c.kind&&c.name?' ('+T((SPECIES[c.kind]||{}).label||c.kind)+')':''} @${Math.round(c.x)},${Math.round(c.y)} St.${c.level||1} LP ${Math.max(0,Math.round(c.hp))}/${c.maxHp}${c.unconscious?' '+T('bewusstlos'):''}${c.state?' · '+c.state:''}`;
    const heroes=state.creatures.filter(c=>c.faction==='good'&&!c.removed&&state.vis&&state.vis[Math.round(c.y)*WORLD_COLS+Math.round(c.x)]);
    return { own:own.map(line), heroesInSight:heroes.map(line) };
  }
  function events(){
    const all=(state.eventLog||[]).slice().reverse(), fresh=all.filter(e=>e.id>seenEvent);
    if(all.length) seenEvent=Math.max(seenEvent,...all.map(e=>e.id));
    return fresh.map(e=>`t${e.tick} ${T(e.msg)}${e.n>1?' (x'+e.n+')':''}${e.x!==undefined?' @'+e.x+','+e.y:''}`);
  }

  // what the player sees now, as an object (the screen decides the parts)
  function observe(){
    const o={ screen, buttons:buttons() };
    const modal=[...document.querySelectorAll('.modal, .overlay, dialog, #endOverlay')].filter(visible).map(el=>clean(el.innerText)).filter(Boolean);
    if(modal.length) o.dialog=modal;
    if(screen==='overworld'&&typeof world!=='undefined'&&world){
      const reach=new Set(owReachable());
      o.places=world.nodes.map(n=>{ const done=owWasVisited(n.id), known=OW.knownTo(world,campaign,n.id); return `${n.id}: ${known?T(n.name):T('Unbekannt')} — ${done?'erobert':reach.has(n.id)?'erreichbar':'gesperrt'}`; });
      o.info=textOf('owInfo');
    }
    if(screen==='level'&&typeof state!=='undefined'&&state){
      const m=map();
      o.tick=state.tickCount; o.speed=gameSpeed;
      o.stats={ gold:textOf('goldVal'), ore:textOf('oreVal'), iron:textOf('ironVal'), imps:textOf('impVal'), wage:textOf('wageVal'), wave:textOf('waveVal'), throne:textOf('throneVal'), lord:textOf('lordVal') };
      o.goal=textOf('levelSubtitle'); o.side=textOf('goalsBox'); o.hint=textOf('warHint'); o.status=textOf('status'); o.inspect=textOf('inspectPanel');
      o.events=events(); Object.assign(o,creatures()); o.map=m.rows; o.legend=m.legend;
      if(state.war&&state.war.over) o.over=state.war.over==='won'?'gewonnen':'verloren';
    }
    return o;
  }
  // the same, as text to read
  function look(){
    const o=observe(), L=[];
    L.push('Bildschirm: '+o.screen+(o.tick!==undefined?` · Tick ${o.tick} · Tempo ${o.speed}`:'')+(o.over?' · LEVEL '+o.over.toUpperCase():''));
    if(o.dialog) L.push('Fenster: '+o.dialog.join(' / '));
    if(o.stats) L.push('Werte: '+Object.entries(o.stats).filter(([,v])=>v!=='').map(([k,v])=>k+' '+v).join(' · '));
    ['goal','side','hint','status','inspect','info'].forEach(k=>{ if(o[k]) L.push(k+': '+o[k]); });
    if(o.places) L.push('Orte:\n  '+o.places.join('\n  '));
    if(o.own) L.push('Eigene Wesen:\n  '+(o.own.join('\n  ')||'keine'));
    if(o.heroesInSight&&o.heroesInSight.length) L.push('Helden in Sicht:\n  '+o.heroesInSight.join('\n  '));
    if(o.events&&o.events.length) L.push('Neue Meldungen:\n  '+o.events.join('\n  '));
    if(o.map) L.push('Karte:\n'+o.map.join('\n')+'\n'+o.legend);
    L.push('Knöpfe: '+o.buttons.join(' · '));
    return L.join('\n');
  }

  // ---- acting as a player ----
  // a visible button (or other control) by its label or title, the exact label first
  function press(label){
    record('press',[label]);
    const want=clean(label).toLowerCase();
    const els=[...document.querySelectorAll('button, [role=button], .menuBtn, a, label, .owNode, [data-speed]')].filter(visible);
    const name=el=>clean(el.innerText||'').toLowerCase(), title=el=>clean(el.title||el.getAttribute('aria-label')||'').toLowerCase();
    const el=els.find(e=>name(e)===want)||els.find(e=>title(e)===want)||els.find(e=>name(e).includes(want))||els.find(e=>title(e).includes(want));
    if(!el) return 'Kein sichtbarer Knopf „'+label+'“. Sichtbar: '+buttons().join(' · ');
    if(el.disabled) return 'Der Knopf „'+clean(el.innerText||el.title)+'“ ist gesperrt'+(el.title?' ('+clean(el.title)+')':'')+'.';
    el.scrollIntoView({ block:'nearest' }); el.click(); settle();
    return 'gedrückt: '+clean(el.innerText||el.title);
  }
  // a <select> by its label (or its position among the visible ones), set to an option by its text
  function choose(which,option){
    record('choose',[which,option]);
    const sels=[...document.querySelectorAll('select')].filter(visible);
    const lab=s=>clean((s.labels&&s.labels[0]&&s.labels[0].innerText)||(s.previousElementSibling&&s.previousElementSibling.innerText)||s.title||'').toLowerCase();
    const s=typeof which==='number'?sels[which]:sels.find(s=>lab(s).includes(String(which).toLowerCase()));
    if(!s) return 'Keine Auswahl „'+which+'“.';
    const o=[...s.options].find(o=>clean(o.text).toLowerCase().includes(String(option).toLowerCase()));
    if(!o) return 'Keine Option „'+option+'“: '+[...s.options].map(o=>clean(o.text)).join(' | ');
    s.value=o.value; s.dispatchEvent(new Event('input',{ bubbles:true })); s.dispatchEvent(new Event('change',{ bubbles:true })); settle();
    return 'gewählt: '+clean(o.text);
  }
  function type(text){ record('type',[text]); const el=document.activeElement; if(!el||!('value' in el)) return 'Kein Eingabefeld hat den Fokus.'; el.value+=text; el.dispatchEvent(new Event('input',{ bubbles:true })); return 'getippt'; }
  function focus(placeholderOrLabel){ const el=[...document.querySelectorAll('input, textarea')].filter(visible).find(i=>clean(i.placeholder+' '+(i.labels&&i.labels[0]?i.labels[0].innerText:'')).toLowerCase().includes(String(placeholderOrLabel).toLowerCase())); if(!el) return 'Kein Feld „'+placeholderOrLabel+'“.'; el.focus(); return 'Fokus: '+(el.placeholder||'Feld'); }
  function key(k){
    record('key',[k]);
    const ev=t=>new KeyboardEvent(t,{ key:k, code:k.length===1?(/\d/.test(k)?'Digit'+k:'Key'+k.toUpperCase()):k, bubbles:true, cancelable:true });
    (document.activeElement||document.body).dispatchEvent(ev('keydown')); (document.activeElement||document.body).dispatchEvent(ev('keyup')); settle();
    return 'Taste '+k;
  }
  // the screen point of a tile's centre: the camera is moved to it first, as a player would scroll there
  function tilePoint(x,y){
    if(view3dOn&&typeof setView3d==='function') setView3d(false);
    if(typeof jumpCameraTo==='function') jumpCameraTo(x,y);
    if(typeof updateCamera==='function') for(let i=0;i<60;i++) updateCamera(0.1);
    const r=canvas.getBoundingClientRect();
    return { cx:r.left+(x-camX+0.5)*TILE*zoom, cy:r.top+(y-camY+0.5)*TILE*zoom };
  }
  const mouse=(target,type,p,button)=>target.dispatchEvent(new MouseEvent(type,{ clientX:p.cx, clientY:p.cy, button:button||0, buttons:button===2?2:1, bubbles:true, cancelable:true, view:window }));
  function tile(x,y,button){
    record('tile',[x,y,button||'left']);
    if(screen!=='level') return 'Kein Level offen.';
    if(!inBounds(x,y)) return 'Außerhalb der Karte.';
    const p=tilePoint(x,y);
    const before=inspectN, mode=(typeof godSpell!=='undefined'&&godSpell)?'Zauber '+godSpell:(typeof buildMode!=='undefined'&&buildMode)?'Bauen '+buildMode:'Graben';       // the mode the click is made in (spells and rooms are switches)
    if(button==='right'){ mouse(canvas,'contextmenu',p,2); settle(); return 'Rechtsklick auf '+x+','+y+': '+textOf('inspectPanel'); }
    mouse(canvas,'mousedown',p,0); mouse(window,'mouseup',p,0); mouse(canvas,'click',p,0); settle();
    const said=inspectN!==before?textOf('inspectPanel'):'';       // only what the click itself said (the panel keeps older text otherwise), even when it is the same words again
    return 'Klick ('+mode+') auf '+x+','+y+(textOf('status')?': '+textOf('status'):'')+(said?' · '+said:'');
  }
  function drag(x0,y0,x1,y1){
    record('drag',[x0,y0,x1,y1]);
    if(screen!=='level') return 'Kein Level offen.';
    const mx=Math.round((x0+x1)/2), my=Math.round((y0+y1)/2), p0=tilePoint(mx,my), r=canvas.getBoundingClientRect();       // the camera on the middle, both ends on the screen if they fit
    const at=(x,y)=>({ cx:p0.cx+(x-mx)*TILE*zoom, cy:p0.cy+(y-my)*TILE*zoom });
    const a=at(x0,y0), b=at(x1,y1);
    if(a.cx<r.left||a.cy<r.top||b.cx>r.right||b.cy>r.bottom||a.cx>r.right||b.cx<r.left) return 'Der Bereich passt nicht auf den Bildschirm: kleiner ziehen oder herauszoomen.';
    mouse(canvas,'mousedown',a,0); mouse(canvas,'mousemove',b,0); mouse(window,'mouseup',b,0); settle();
    return 'Gezogen '+x0+','+y0+' bis '+x1+','+y1+(textOf('status')?': '+textOf('status'):'')+(textOf('inspectPanel')?' · '+textOf('inspectPanel'):'');
  }
  // a place on the world map, by its number or name: the same click on the map as a player's
  function place(which){
    record('place',[which]);
    if(screen!=='overworld') return 'Keine Weltkarte offen.';
    const n=world.nodes.find(n=>String(n.id)===String(which))||world.nodes.find(n=>OW.knownTo(world,campaign,n.id)&&clean(T(n.name)).toLowerCase().includes(String(which).toLowerCase()));
    if(!n) return 'Kein Ort „'+which+'“.';
    const c=document.getElementById('owCanvas'), r=c.getBoundingClientRect();
    const p={ cx:r.left+(n.x*OW_TILE+OW_TILE/2)*r.width/c.width, cy:r.top+(n.y*OW_TILE+OW_TILE/2)*r.height/c.height };
    mouse(c,'click',p,0); settle();
    return 'Ort gewählt: '+(textOf('owInfo')||n.id);
  }
  // time: n ticks of the level (one tick is 0.35 s of game time at normal speed), or nothing elsewhere; stops early when the level ends
  function step(n){
    record('step',[n]);
    n=Math.max(1,Math.min(5000,Math.round(+n||1)));
    if(screen!=='level'||!state) return 'Kein Level offen, die Zeit läuft hier nicht.';
    let done=0; for(;done<n;done++){ if(state.war&&state.war.over) break; try{ gameTick(); }catch(e){ return 'Fehler im Tick '+state.tickCount+': '+e.message; } }
    settle();
    return done+' Ticks gespielt (jetzt Tick '+state.tickCount+')'+(state.war&&state.war.over?' · das Level ist zu Ende':'');
  }
  function settle(){ try{ if(typeof state!=='undefined'&&state&&screen==='level'){ if(typeof flushUI==='function') flushUI(); updateUI(); } }catch(e){ /* a page half built: the next settle catches up */ } }       // the page follows the simulation (flushUI)
  // one picture, drawn now (for a screenshot by the browser around it)
  let drawing=false;
  function draw(){ const was=noDraw; noDraw=false; drawing=true; try{ if(typeof renderFrame==='function') renderFrame(performance.now()); } finally{ noDraw=was; drawing=false; } return 'gezeichnet'; }
  function errors(){ return (typeof errorCounts!=='undefined'&&Object.keys(errorCounts).length)?JSON.stringify(errorCounts):'keine Fehler'; }

  let inspectN=0;       // how often the game has said something in its inspector (setInspect)
  function start(opts){
    if(typeof setInspect==='function'&&!setInspect._agent){ const f=setInspect; window.setInspect=function(){ inspectN++; return f.apply(this,arguments); }; window.setInspect._agent=true; }
    opts=opts||{}; on=true; noDraw=opts.draw?false:true; rngSeed=opts.seed===undefined?1:opts.seed; actions=[]; seenEvent=-1;
    seedRandom(rngSeed);
    if(typeof setSpeed==='function') setSpeed(0);
    return 'Agenten-Modus an (Seed '+rngSeed+'). Die Zeit läuft nur mit step(n). Hilfe: DLAgent.help()';
  }
  function stop(){ on=false; noDraw=false; Math.random=realRandom; return 'Agenten-Modus aus'; }
  function history(){ return JSON.stringify({ seed:rngSeed, actions }); }
  function replay(h){
    const H=typeof h==='string'?JSON.parse(h):h; start({ seed:H.seed });
    const out=[]; for(const a of H.actions){ const fn=api[a.a]; if(fn) out.push(fn(...a.args)); }
    return out.slice(-5).join('\n');
  }
  function help(){ return [
    'DLAgent: das Spiel als Spieler bedienen, ohne Bilder.',
    'look()                 was zu sehen ist, als Text (observe() als Objekt)',
    'press("Neue Welt")     einen sichtbaren Knopf drücken (Text oder Tooltip, auch Teile davon)',
    'choose("Language","Deutsch")   eine Auswahl setzen · focus("Seed") + type("abc")   in ein Feld tippen',
    'place(3) / place("Lindenbrook")   einen Ort auf der Weltkarte wählen (wie ein Klick darauf)',
    'tile(x,y) / tile(x,y,"right")     ein Feld anklicken / untersuchen · drag(x0,y0,x1,y1)   ziehen (graben markieren, Räume bauen)',
    'key("Escape") / key("1")          eine Taste',
    'step(n)                n Ticks laufen lassen (1 Tick = 0,35 s Spielzeit); sonst steht die Zeit',
    'draw()                 ein Bild zeichnen (für Screenshots) · errors()   Fehler im Spiel',
    'history() / replay(h)  den Lauf aufschreiben / genau so noch einmal spielen',
  ].join('\n'); }

  const api={ start, stop, help, look, observe, press, choose, focus, type, key, tile, drag, place, step, draw, errors, history, replay,
    get on(){ return on; }, get noDraw(){ return on&&noDraw; }, get drawing(){ return drawing; } };
  window.DLAgent=api;
  if(/[?&]agent\b/.test(location.search)) window.addEventListener('load',()=>{ start(); console.log('DLAgent bereit: DLAgent.help()'); });
})();
