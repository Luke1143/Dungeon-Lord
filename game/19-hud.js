// Dungeon Lord, the level game: the debug log and the event log, the combat bar, the creature list, the panels and flushUI.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// The debug log keeps the last lines of everything (events, combat, kills) for bug reports; it is not saved with the game.
function dbg(cat,text){ if(!state) return; const l=state.dbg||(state.dbg=[]); l.push(`t${state.tickCount} [${cat}] ${text}`); if(l.length>800) l.splice(0,l.length-800); }
function logEvent(msg,x,y){
  dbg('event',msg);
  const top=state.eventLog[0];
  if(top && top.msg===msg && top.x===x && top.y===y && state.tickCount-top.tick<40){ top.n=(top.n||1)+1; top.tick=state.tickCount; uiDirty.log=true; return; }   // the same thing again: count it
  state.eventLog.unshift({ id: eventIdCounter++, msg, x, y, tick: state.tickCount });
  if(state.eventLog.length>20) state.eventLog.length=20;
  uiDirty.log=true;
}

// ===== Kampfleiste =====
// Zeigt alle Beteiligten eines laufenden Kampfes. Die Symbole sind Interact-Ziele:
// ein Klick wirkt den gewaehlten Zauber darauf, statt auf eine Kachel.
function combatParticipants(){
  const all=state.creatures.concat(state.imps).filter(c=>!c.held);
  const fighting=new Set();
  all.forEach(c=>{
    if(c.fightTarget && all.includes(c.fightTarget)){ fighting.add(c); fighting.add(c.fightTarget); }
    // Fliehende nur, solange sie kuerzlich getroffen wurden - sonst bliebe die
    // Leiste stehen, obwohl laengst niemand mehr kaempft
    if(c.state==='fleeing' && Date.now()-(c.hitAt||0)<5000) fighting.add(c);
    if(c.unconscious && Date.now()-(c.hitAt||0)<8000) fighting.add(c);
  });
  return [...fighting];
}

let combatBarSig='';
function renderCombatBar(){
  const el=document.getElementById('combatBar');
  if(!el) return;
  const parts=combatParticipants();
  if(!parts.length){ el.hidden=true; el.innerHTML=''; combatBarSig=''; return; }
  // rebuild only when something visible changed: a bar rebuilt every tick would swallow the clicks on its icons
  const sig=parts.map(c=>(c.id||c.kind)+':'+c.kind+':'+Math.round(20*c.hp/Math.max(1,statMaxHp(c)))+(c.unconscious?'u':'')+(factionOf(c))).join(',');
  if(sig===combatBarSig && !el.hidden) return;
  combatBarSig=sig;
  el.hidden=false;
  el.innerHTML='';
  const mine=parts.filter(c=> factionOf(c)==='evil');
  const foes=parts.filter(c=> factionOf(c)!=='evil');

  const makeSide=(list, cls)=>{
    const box=document.createElement('div');
    box.className='side '+cls;
    list.slice(0,8).forEach(c=>{
      const f=document.createElement('div');
      const ratio=Math.max(0, c.hp/Math.max(1,statMaxHp(c)));
      f.className='fighter'+(c.unconscious?' out':ratio<0.3?' critical':ratio<0.6?' hurt':'');
      f.title=`${actorLabel(c)} — ${Math.round(c.hp)}/${statMaxHp(c)}`;
      const ic=document.createElement('div');
      ic.className='ic';
      ic.innerHTML=creatureIconHTML(c,34); if(c.unconscious) ic.classList.add('ko');
      const hp=document.createElement('div');
      hp.className='hp';
      const bar=document.createElement('i');
      bar.style.width=Math.round(ratio*100)+'%';
      hp.appendChild(bar);
      f.appendChild(ic); f.appendChild(hp);
      // Das Symbol ist ein Ziel wie jede Kachel
      f.addEventListener('pointerdown', ()=> combatBarClick(c));
      box.appendChild(f);
    });
    return box;
  };

  el.appendChild(makeSide(mine,'left'));
  const sw=document.createElement('div');
  sw.className='swords';
  sw.textContent='⚔️';
  el.appendChild(sw);
  el.appendChild(makeSide(foes,'right'));
}

// Ein Klick auf ein Kampfsymbol verhaelt sich wie ein Klick auf die Kachel der Kreatur
function combatBarClick(c){
  if(state.arena && arenaSpell){ arenaCast(c.x,c.y); return; }       // arena.js: a god spell aimed at the icon
  if(pickMode){ handlePickClick(c.x, c.y); return; }
  if(possessMode){ startPossession(c); return; }
  jumpCameraTo(c.x, c.y);       // the icon centres the camera on its creature at once
  selectCreature({ kind:c.kind, obj:c });
  draw();
}

function renderEventLog(){ if(typeof uiRenderEvents==='function') uiRenderEvents(); }       // the events fall in as icons (ui-panel.js)

 // aufgeklappte Oberkategorie
const creatureCycle={};    // merkt sich, bei welcher Kreatur der Kamera-Durchlauf steht

function creatureGroups(){
  const groups=[];
  if(state.imps.length){
    groups.push({ key:'imp', icon:'👹', label:'Imps', members:state.imps.slice(),
      busy:(m)=> m.state!=='idle' });
  }
  const byKind={};
  state.creatures.filter(c=> factionOf(c)==='evil').forEach(c=>{ (byKind[c.kind]=byKind[c.kind]||[]).push(c); });
  Object.entries(byKind).forEach(([kind,members])=>{
    const sp=SPECIES[kind]||{};
    const icon = kind==='fly' ? '🪰' : kind==='warlock' ? '🧙' : kind==='beetle' ? '🪲' : kind==='hound' ? '🐕' : (sp.icon||'❔');
    const label = kind==='fly' ? 'Fliegen' : kind==='warlock' ? 'Warlocks' : kind==='beetle' ? 'Käfer' : kind==='hound' ? 'Höllenhunde' : (sp.plural||sp.label||kind);
    groups.push({ key:kind, icon, label, members,
      busy:(m)=> !['wandering','seekingLair'].includes(m.state) });
  });
  return groups;
}


// Springt reihum zur naechsten Kreatur der gewuenschten Auswahl
function cycleCameraTo(cycleKey, members){
  if(!members.length) return;
  const idx=(creatureCycle[cycleKey]||0) % members.length;
  const target=members[idx];
  creatureCycle[cycleKey]=(idx+1)%members.length;
  jumpCameraTo(target.x, target.y);
  const kind = target.kind || 'imp';
  selectCreature({kind, obj:target});
}

function renderCreatureList(){
  const el=document.getElementById('creatureList');
  if(!el) return;
  el.innerHTML='';
  const groups=creatureGroups();
  if(!groups.length){ el.innerHTML='<div class="logEmpty">Noch keine Kreaturen.</div>'; return; }
  // one tile per kind: the portrait, how many there are; a click walks the camera from one to the next
  groups.forEach(group=>{
    const busy=group.members.filter(group.busy), idle=group.members.length-busy.length;
    const b=document.createElement('button'); b.className='tile creatureTile';
    const pic=(typeof uiPortrait==='function')?uiPortrait(group.key,40,group.members[0]):null; if(pic){ pic.className+=' ti'; b.appendChild(pic); }
    const n=document.createElement('span'); n.className='tn'; n.textContent=group.label; b.appendChild(n);
    const c=document.createElement('span'); c.className='tc'; c.innerHTML=`${group.members.length} <small class="cIdle">${idle}</small><small class="cBusy">${busy.length}</small>`; b.appendChild(c);
    b.title=`${group.label}: ${group.members.length} (${idle} untätig, ${busy.length} bei der Arbeit)`;
    b.addEventListener('click', ()=> cycleCameraTo(group.key+':all', group.members));
    el.appendChild(b);
  });
}

function summonCost(){
  return state.imps.length>0 ? state.imps.length : 0;
}

function updateUI(){
  document.getElementById('goldVal').textContent=gd(state.gold);
  document.getElementById('impVal').textContent=state.imps.length;
  document.getElementById('oreVal').textContent=(state.ore||0);
  document.getElementById('ironVal').textContent=(state.iron||0);
  const wageEl=document.getElementById('wageVal');
  const owed=totalOwedWages();
  const pending=pendingPaydayCost();
  if(owed>0){
    wageEl.textContent=`${gd(pending)} (+${gd(owed)} offen)`;
    wageEl.style.color='#c98080';
  } else {
    wageEl.textContent=gd(pending);
    wageEl.style.color='';
  }
  updateWarUI();
  const cost=summonCost();
  const sc=document.getElementById('summonCost'); if(sc) sc.textContent = cost>0 ? gd(cost) : 'frei';
  document.getElementById('summonBtn').disabled = state.gold<cost;
  const creaturesPanel=document.getElementById('menu-creatures');
  if(creaturesPanel && !creaturesPanel.hidden) renderCreatureList();
  const statusEl=document.getElementById('status');
  if(buildMode && ROOM_TYPES[buildMode]){
    statusEl.textContent = buildMode==='bridge'
      ? 'Baumodus: Klickt oder zieht über Wasser angrenzend an Euer Territorium oder eine bestehende Brücke.'
      : `Baumodus: Klickt oder zieht über eigene, freie Bodenfelder, um ${ROOM_TYPES[buildMode].label} vorzumerken.`;
    return;
  }
  if(pickMode){
    statusEl.textContent = heldEntity ? 'Aufheben-Modus: Klickt auf ein begehbares Feld, um abzusetzen.' : 'Aufheben-Modus: Klickt auf einen Imp, eine Kreatur oder eine Leiche.';
    return;
  }
  if(demolishMode){
    statusEl.textContent = 'Abreißen-Modus: Klickt auf einen Raum, um ihn abzureißen (volle Rückerstattung).';
    return;
  }
  if(possessMode){
    statusEl.textContent = '👁️ Besessenheit: Klickt auf ein Wesen, um es zu übernehmen.';
    return;
  }
  if(possessed){
    statusEl.textContent = `👁️ Ihr steuert ${actorLabel(possessed)} · WASD bewegt · Klick = Interact · Esc beendet.`;
    return;
  }
  let marked=0, queued=0;
  for(const row of state.grid) for(const t of row){ if(t.marked) marked++; if(t.queuedRoom) queued++; }
  const parts=[];
  if(marked>0) parts.push(`${marked} Kachel(n) zum Graben markiert.`);
  if(queued>0) parts.push(queued+' Kachel(n) für Bau vorgemerkt.');
  parts.push(inspectMode ? '🔍 Untersuchen-Modus: Klick zeigt Details.' : '⛏️ Grab-Modus: Klick/Ziehen markiert. Rechtsklick untersucht.');
  statusEl.textContent=''; parts.forEach((t,i)=>statusEl.appendChild(document.createTextNode((i?' ':'')+t)));       // each sentence its own text, so each is translated on its own
}

function markDirty(){ dirty=true; }

// ===== The page follows the simulation (code review, December 2026) =====
// The simulation does not write to the page. A tick marks what changed (uiDirty) and queues the floating numbers of blows (floatTexts); flushUI
// brings the page up to date once per picture (renderFrame) and after DLAgent.step, however many ticks ran in between. (Before, every tick wrote
// all panels, so the simulation could not run without a page; tests/determinism.js checks that a tick touches no page.) One exception is left: a
// possessed creature that dies or faints ends the possession at once (endPossession), as the player's control must not hold a body that is gone.
const uiDirty={ hud:false, log:false, rooms:false };
const floatTexts=[];
function flushUI(){
  if(!state || screen!=='level'){ floatTexts.length=0; return; }
  if(uiDirty.log){ uiDirty.log=false; guard('log',renderEventLog); }
  if(uiDirty.rooms){ uiDirty.rooms=false; guard('rooms',refreshRoomButtons); }       // (a finished idea: its room can be built now)
  if(uiDirty.hud){ uiDirty.hud=false; guard('ui',updateUI); if(typeof godSpellsUI==='function') guard('godUI',godSpellsUI); }
  while(floatTexts.length) showCombatText(...floatTexts.shift());
}

