// Dungeon Lord, the level game: the hand and the mouse: picking up, inspecting, clicks, hover notes, digging, building and demolishing by drag.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function exitPickMode(){
  pickMode=false;
  document.getElementById('pickBtn').classList.remove('active');
}

function exitDemolishMode(){
  demolishMode=false;
  document.getElementById('demolishBtn').classList.remove('active');
}

function cancelHeldEntity(){
  if(heldEntity){
    if(heldEntity.kind==='corpse'){ state.corpses.push(heldEntity.obj); }
    else if(heldEntity.kind==='book' || heldEntity.kind==='chicken' || heldEntity.kind==='gold'){
      const it=heldEntity.obj;
      it.x=heldEntity.dropX!==undefined?heldEntity.dropX:1; it.y=heldEntity.dropY!==undefined?heldEntity.dropY:1;
      state.looseItems.push(it);
    }
    else { heldEntity.obj.held=false; }
    heldEntity=null;
  }
}

function looseHeldMessage(item){
  if(item.kind==='equipment'){
    return `Ihr haltet ${instLabel(looseInst(item))} in der Hand — lasst sie auf einer Kreatur fallen, um sie auszurüsten.`;
  }
  if(item.kind==='book') return `Ihr haltet das Buch „${item.label}" in der Hand — nur in einer Bibliothek verwahrtes Wissen ist nutzbar!`;
  if(item.kind==='chicken') return 'Ihr haltet ein Huhn in der Hand — werft es einer Kreatur zu, um sie zu sättigen oder zu heilen.';
  if(item.kind==='gold') return 'Ihr haltet Gold in der Hand — legt es ins Lager oder belohnt damit eine Kreatur.';
  return 'Ihr haltet einen Gegenstand in der Hand.';
}

function findChickenAt(x,y){
  const h=state.hatcheries[hatcheryKey(x,y)];
  if(h){
    const index=h.chickens.findIndex(c=>c.stage==='adult');
    if(index>=0) return { hatchery:h, index };
  }
  // Hühner werden rund um den Trog gezeichnet - auch dort greifbar machen
  const room=roomAt(x,y,'hatchery');
  if(!room) return null;
  const anchor=roomAnchor(room);
  const hh=state.hatcheries[hatcheryKey(anchor.x,anchor.y)];
  if(!hh) return null;
  const spots=chickenSpots(room, anchor, hh.chickens.length);
  const spotIdx=spots.findIndex(s=>s.x===x && s.y===y);
  if(spotIdx>=0 && hh.chickens[spotIdx] && hh.chickens[spotIdx].stage==='adult'){
    return { hatchery:hh, index:spotIdx };
  }
  return null;
}

// Where the hand and the spells work (user, December 2026): whatever acts only on one's own creatures works everywhere (picking up one's own creatures
// and imps, retreat, berserk, possession); whatever acts on the world or on the enemy works only on own or neutral ground (picking up gold, items,
// corpses and foreign creatures, putting anything down, spells that hurt). A defender's small home advantage, and no gold out of the enemy's treasury.
// The banner is the exception: it is the attack.
const spellGroundOk=(x,y)=>inBounds(x,y) && !enemyGround(state.grid[y][x]);
const ownPickAt=(x,y)=>state.imps.find(i=>i.x===x && i.y===y) || state.creatures.find(c=>c.x===x && c.y===y && factionOf(c)==='evil' && !c.imprisoned);
function handlePickClick(x,y){
  if(!inBounds(x,y)) return;
  if(!spellGroundOk(x,y) && (heldEntity || !ownPickAt(x,y))){ setInspect(heldEntity?'Absetzen geht nur auf eigenem oder neutralem Boden.':'Auf feindlichem Boden greift die Hand nur eigene Kreaturen.'); holdInspect(2500); return; }
  if(!heldEntity){
    // the hand takes one's own creatures, the unconscious (to carry them off) and the dead; a foreign creature on its feet it does not (user, December 2026)
    const imp=state.imps.find(i=>i.x===x && i.y===y && factionOf(i)==='evil');
    if(imp){ heldEntity={kind:'imp', obj:imp}; imp.held=true; setInspect(`Ihr haltet ${imp.name} (Imp) in der Hand — klickt, um sie/ihn abzusetzen.`); draw(); return; }
    const here=state.creatures.filter(c=>c.x===x && c.y===y), creature=here.find(c=>(factionOf(c)==='evil'&&!c.imprisoned)||c.unconscious);
    if(!creature && here.length){ setInspect('Die Hand greift nur eigene Kreaturen, Bewusstlose und Leichen.'); holdInspect(2500); return; }
    if(creature){
      if(isPossessed(creature)) endPossession();
      heldEntity={kind:creature.kind, obj:creature}; creature.held=true;
      if(creature.kind==='warlock'){
        creature.happiness=Math.max(0, creature.happiness-WARLOCK_PICKUP_PENALTY);
        setInspect(`Ihr haltet ${creature.name} (Warlock) in der Hand — er/sie mag das gar nicht. (Zufriedenheit: ${creature.happiness}/100)`);
      } else {
        setInspect(`Ihr haltet ${actorLabel(creature)} in der Hand — klickt, um sie abzusetzen.`);
      }
      draw(); return;
    }
    const corpse=state.corpses.find(c=>c.x===x && c.y===y);
    if(corpse){ heldEntity={kind:'corpse', obj:corpse}; state.corpses=state.corpses.filter(c=>c!==corpse); setInspect('Ihr haltet eine Leiche in der Hand — setzt sie auf einem Futtertrog ab, um die Hühner zu boosten.'); draw(); return; }

    // Lose Gegenstände (Bücher/Hühner/Gold, die bereits irgendwo abgelegt wurden)
    const loose=state.looseItems.find(it=>it.x===x && it.y===y);
    if(loose){
      state.looseItems=state.looseItems.filter(it=>it!==loose);
      heldEntity={kind:loose.kind==='equipment'?'equipment':loose.kind, obj:loose};
      setInspect(looseHeldMessage(loose));
      draw(); return;
    }

    // Buch aus einem Bibliotheksregal nehmen
    const bookKey=x+','+y;
    const book=state.libraryBooks[bookKey];
    if(book){
      delete state.libraryBooks[bookKey];
      refreshRoomButtons();
      heldEntity={kind:'book', obj:{kind:'book', topicId:book.topicId, label:book.label, ability:book.ability}};
      setInspect(`Ihr haltet das Buch „${book.label}" in der Hand — nur in einer Bibliothek verwahrtes Wissen ist nutzbar!`);
      draw(); updateUI(); markDirty(); return;
    }

    // Erwachsenes Huhn aus einer Hühnerfarm nehmen
    const chickenSource=findChickenAt(x,y);
    if(chickenSource){
      chickenSource.hatchery.chickens.splice(chickenSource.index,1);
      heldEntity={kind:'chicken', obj:{kind:'chicken'}};
      setInspect('Ihr haltet ein Huhn in der Hand — werft es einer Kreatur zu, um sie zu sättigen oder zu heilen.');
      draw(); updateUI(); markDirty(); return;
    }

    // Golderz-Haufen oder eingelagertes Gold aufnehmen
    const t=state.grid[y][x];
    if(t.goldPile){
      t.goldPile-=1;
      if(t.goldPile<=0){ t.goldPile=0; t.reserved=null; }
      heldEntity={kind:'gold', obj:{kind:'gold'}};
      setInspect('Ihr haltet Gold in der Hand — legt es ins Lager oder belohnt damit eine Kreatur.');
      draw(); updateUI(); markDirty(); return;
    }
    if(isGoldStore(t) && state.gold>0){
      state.gold-=1;
      heldEntity={kind:'gold', obj:{kind:'gold'}};
      setInspect('Ihr habt Gold aus dem Lager genommen.');
      draw(); updateUI(); markDirty(); return;
    }

    setInspect('Hier gibt es nichts zum Aufheben.');
    return;
  }

  // Etwas wird bereits gehalten -> versuchen abzusetzen
  const target=state.grid[y][x];
  const canDrop = isWalkable(x,y);
  if(!canDrop){
    setInspect('Hier könnt Ihr nichts absetzen.');
    return;
  }

  if(tryOffer(x,y)) return;
  if(tryStasis(x,y)) return;

  if(heldEntity.kind==='book'){
    const item=heldEntity.obj;
    if(target.room==='library' && !state.libraryBooks[x+','+y]){
      state.libraryBooks[x+','+y]={ topicId:item.topicId, label:item.label, ability:item.ability };
      refreshRoomButtons();
      setInspect(`Das Buch „${item.label}" steht nun sicher im Regal.`);
      logEvent(`Wissen sicher verwahrt: ${item.label}.`, x, y);
    } else {
      item.x=x; item.y=y; item.reservedBy=null;
      state.looseItems.push(item);
      setInspect(`Das Buch „${item.label}" liegt nun ungeschützt auf dem Boden — Imps werden versuchen, es in eine Bibliothek zu bringen.`);
    }
    heldEntity=null; exitPickMode();
    draw(); updateUI(); markDirty(); return;
  }

  if(heldEntity.kind==='equipment'){
    const item=heldEntity.obj;
    const d=itemDef(item.itemId);
    const creature=state.creatures.find(cc=>cc.x===x && cc.y===y);
    if(creature){
      if(!usesEquipment(creature)){
        item.x=x; item.y=y; item.reservedBy=null; state.looseItems.push(item);
        setInspect(`${actorLabel(creature)} kann keine Ausrüstung verwenden — sie liegt jetzt am Boden.`);
      } else if(giveItem(creature, looseInst(item))){
        setInspect(`${actorLabel(creature)} trägt jetzt ${instLabel(looseInst(item))}.`);
      } else {
        item.x=x; item.y=y; item.reservedBy=null; state.looseItems.push(item);
        setInspect(`${actorLabel(creature)} hat keinen freien Inventarplatz.`);
      }
    } else {
      item.x=x; item.y=y; item.reservedBy=null;
      state.looseItems.push(item);
      setInspect('Die Ausrüstung liegt nun am Boden.');
    }
    heldEntity=null; exitPickMode();
    draw(); updateUI(); markDirty(); return;
  }

  if(heldEntity.kind==='chicken'){
    const item=heldEntity.obj;
    const creature=state.creatures.find(c=>c.x===x && c.y===y);
    if(creature){
      const wasFull = !creature.needsFood || creature.hunger>=CHICKEN_FULL_THRESHOLD;
      if(creature.needsFood) creature.hunger=HUNGER_MAX;
      if(creature.happiness!==undefined) creature.happiness=Math.min(100, creature.happiness+CHICKEN_HAPPINESS_BONUS);
      if(wasFull){
        creature.hp=Math.min(creature.maxHp, creature.hp+CHICKEN_HEAL_AMOUNT);
        setInspect('Die Kreatur war satt und wurde stattdessen geheilt.');
      } else {
        setInspect('Die Kreatur hat das Huhn dankbar verschlungen.');
      }
    } else {
      item.x=x; item.y=y; item.reservedBy=null;
      state.looseItems.push(item);
      setInspect('Das Huhn läuft nun frei herum.');
    }
    heldEntity=null; exitPickMode();
    draw(); updateUI(); markDirty(); return;
  }

  if(heldEntity.kind==='gold'){
    const item=heldEntity.obj;
    const creature=state.creatures.find(c=>c.x===x && c.y===y);
    if(creature){
      if(creature.category==='humanoid'){
        creature.happiness=Math.min(100, (creature.happiness||0)+GOLD_HAPPINESS_BONUS);
        setInspect(`${creature.name||'Die Kreatur'} ist hocherfreut über das Gold! (Zufriedenheit: ${creature.happiness}/100)`);
      } else {
        item.x=x; item.y=y; item.reservedBy=null;
        state.looseItems.push(item);
        setInspect('Die Bestie beachtet das Gold gar nicht — es liegt jetzt am Boden.');
      }
    } else if(isGoldStore(target)){
      state.gold+=1;
      setInspect(target.room==='throne'?'Gold liegt jetzt im Hort des Thronsaals.':'Gold wurde ins Lager eingezahlt.');
    } else {
      dropGold(x, y, 1);
      setInspect('Das Gold liegt nun auf dem Boden — Imps werden es einsammeln.');
    }
    heldEntity=null; exitPickMode();
    draw(); updateUI(); markDirty(); return;
  }

  if(heldEntity.kind==='corpse'){
    const corpse=heldEntity.obj;
    corpse.x=x; corpse.y=y;
    const key=hatcheryKey(x,y);
    if(target.room==='hatchery' && state.hatcheries[key]){
      feedHatcheryAt(key, true);
      logEvent('Eine Leiche wurde auf den Futtertrog geworfen - kräftiger Wachstumsschub!', x, y);
    } else {
      state.corpses.push(corpse);
    }
  } else if(heldEntity.kind==='imp'){
    const imp=heldEntity.obj;
    imp.x=x; imp.y=y; imp.held=false;
    resetImp(imp);
  } else if(heldEntity.kind==='fly' || heldEntity.kind==='warlock' || (heldEntity.obj && heldEntity.obj.kind===heldEntity.kind && state.creatures.includes(heldEntity.obj))){   // any creature can be put down again
    const c=heldEntity.obj;
    const isWarlock=heldEntity.kind==='warlock';

    // Verstaerkter Eingang = Tor nach draussen: unerwuenschte Kreaturen koennen fortgeschickt werden
    if(target.room==='entrance'){
      const entRoom=roomAt(x,y,'entrance');
      if(entRoom && roomWallReinforcement(entRoom)>=0.9){
        if(c.lairTile){
          const lt=state.grid[c.lairTile.y][c.lairTile.x];
          if(lt.lairOwner===c.id) lt.lairOwner=null;
        }
        leaveSmelter(c);
        state.creatures=state.creatures.filter(o=>o!==c);
        spawnEffect('teleportOut', x, y);
        logEvent(`${actorLabel(c)} wurde durch den Eingang fortgeschickt.`, x, y);
        heldEntity=null; exitPickMode();
        draw(); updateUI(); markDirty();
        return;
      }
      setInspect('Der Eingang muss vollständig verstärkt sein, um Kreaturen fortzuschicken.');
    }

    // In eine Arena geworfen: die Kreatur betritt ein freies Podest
    if(target.room==='arena'){
      const room=roomAt(x,y,'arena');
      const lay=room && arenaLayout(room);
      if(lay){
        const a=getArena(room);
        const slot = a.fighters[0] ? (a.fighters[1] ? -1 : 1) : 0;
        if(slot>=0){
          c.held=false;
          enterArena(c, room, slot);
          setInspect(`${actorLabel(c)} steigt in den Ring — ${lay.label}.`);
          heldEntity=null; exitPickMode();
          draw(); updateUI(); markDirty();
          return;
        }
        setInspect('Beide Podeste sind bereits besetzt.');
      }
    }

    c.x=x; c.y=y; c.held=false; c.path=[];
    c.state=state.arena?'fighting':'wandering'; c.foodTile=null; c.foodKind=null; c.lairTargetTile=null; c.claimProgress=0;
    if(isWarlock) c.happiness=Math.max(0, c.happiness-WARLOCK_PICKUP_PENALTY);
    let acted=true;
    if(target.room==='dormitory'){
      acted=nudgeSleep(c);
      if(!acted) setInspect(`${actorLabel(c)} ist nicht müde und ignoriert das Bett.`);
    } else if(target.room==='hatchery'){
      acted=nudgeEat(c);
      if(!acted) setInspect(`${actorLabel(c)} ${c.needsFood ? 'ist satt und ignoriert das Futter.' : 'braucht das Futter nicht.'}`);
    }
    heldEntity=null;
    exitPickMode();
    if(acted) setInspect(isWarlock ? `Abgesetzt. (Zufriedenheit: ${c.happiness}/100)` : 'Abgesetzt.');
    draw(); updateUI(); markDirty();
    return;
  }

  heldEntity=null;
  exitPickMode();
  setInspect('Abgesetzt.');
  draw(); updateUI(); markDirty();
}

// Rechtsklick inspiziert - so kollidiert Untersuchen nicht mehr mit dem Grabbefehl
function handleInspectClick(x,y){
  const items=getInspectablesAt(x,y);
  const sameTile = lastInspectTile && lastInspectTile.x===x && lastInspectTile.y===y;
  inspectIndex = sameTile ? (inspectIndex+1)%items.length : 0;
  lastInspectTile={x,y};
  const chosen=items[inspectIndex];

  if(chosen.kind!=='tile'){ selectCreature(chosen); draw(); return; }

  const t=state.grid[y][x];
  if(!t.seen && !isDiggable(t)){ setInspect('Unerforscht.', null); selectedRoomTiles=null; return; }
  if(isHidden(x,y)){
    setInspect('Gestein — bisher unerforscht.', null);
    selectedRoomTiles=null; draw(); return;
  }
  if(isDiggable(t)){
    const base = (t.gem && t.gemRevealed) ? 'Diamantenfeld — unerschöpflich! Imps können hier endlos Gold abbauen.'
      : t.crystal ? 'Kristalle — wertvoller als Gold, noch nicht abgebaut.'
      : t.gold ? 'Golderz — wertvoll, aber noch nicht abgebaut.'
      : t.ore ? 'Erzader — liefert Erz für Waffen und Rüstungen.' : 'Gestein — kann abgebaut werden.';
    setInspect(base + (t.marked ? ' (zum Graben markiert)' : ''), {kind:'tile', x, y});
    selectedRoomTiles=null; draw(); return;
  }
  setInspect(describeTile(t,x,y), {kind:'tile', x, y});
  highlightRoomAt(t,x,y);
  draw();
}

function handleSingleClick(x,y){
  const t=state.grid[y][x];
  if(state.arena && arenaSpell){ arenaCast(x,y); return; }        // arena.js: a god spell is chosen, aim it
  if(!state.arena && godSpell){ godCast(x,y); return; }           // spells.js: a campaign spell is chosen, aim it

  // Zauber ausgewaehlt: Ziel bestimmen
  if(possessMode){
    const imp=state.imps.find(i=>i.x===x && i.y===y && !i.held);
    const cre=state.creatures.find(cc=>cc.x===x && cc.y===y && !cc.held);
    const target=imp||cre;
    if(target){ startPossession(target); }
    else { setInspect('Kein Wesen auf dieser Kachel.'); }
    return;
  }

  // Bereits besessen: Klicks steuern die Kreatur
  if(possessed){
    possessedCommand(x,y);
    return;
  }

  if((inspectMode || state.arena) && !pickMode && !demolishMode && !buildMode){
    handleInspectClick(x,y);
    return;
  }
  if(pickMode){
    handlePickClick(x,y);
    return;
  }

  if(demolishMode){
    handleDemolishClick(x,y);
    return;
  }

  if(buildMode && ROOM_TYPES[buildMode]){
    const def=ROOM_TYPES[buildMode];
    if(buildMode==='bridge'){
      const eligible = t.type==='water' && neighbors(x,y).some(([nx,ny])=>{
        const nt=state.grid[ny][nx];
        return (nt.type==='floor' && nt.owned) || nt.room==='bridge';
      });
      if(eligible && !t.queuedRoom){
        if(roomCanPay(def)){
          roomPay(def);
          t.queuedRoom='bridge';
          draw(); updateUI(); markDirty();
        }
      } else if(t.queuedRoom==='bridge' && t.reserved===null){
        roomRefund(def);
        t.queuedRoom=null;
        draw(); updateUI(); markDirty();
      }
      return;
    }
    if(t.type==='floor' && t.owned && !t.room && !t.queuedRoom){
      if(roomCanPay(def)){
        roomPay(def);
        t.queuedRoom=buildMode;
        draw(); updateUI(); markDirty();
      }
    } else if(t.queuedRoom===buildMode && t.reserved===null){
      roomRefund(def);
      t.queuedRoom=null;
      draw(); updateUI(); markDirty();
    }
    return;
  }

  const items=getInspectablesAt(x,y);
  const sameTile = lastInspectTile && lastInspectTile.x===x && lastInspectTile.y===y;
  inspectIndex = sameTile ? (inspectIndex+1)%items.length : 0;
  lastInspectTile={x,y};
  const chosen=items[inspectIndex];

  if(chosen.kind!=='tile'){
    selectCreature(chosen);
    return;
  }

  if(disguised(x,y)){       // a disguised tile answers a click as rock would: it takes a mark (only for the look)
    t.fakeMarked=!t.fakeMarked; selectedRoomTiles=null;
    draw(); updateUI(); markDirty();
    return;
  }

  if(isDiggable(t)){
    t.marked=!t.marked; if(t.marked&&t.caveSensed) t.breakIn=true;       // marked again after the imps heard a hollow: break through
    if(!t.marked && t.reserved!==null){
      for(const imp of state.imps){ if(imp.digTile && imp.digTile.x===x && imp.digTile.y===y) resetImp(imp); }
      t.reserved=null;
    }
    draw(); updateUI(); markDirty();
    return;
  }

  setInspect(describeTile(t,x,y), {kind:'tile', x, y});
  highlightRoomAt(t,x,y);
}

// Rechtsklick = untersuchen (kollidiert nicht mit dem Grabbefehl auf der linken Maustaste)
canvas.addEventListener('contextmenu', e=>{
  e.preventDefault();
  const {x,y}=tileFromEvent(e);
  if(!inBounds(x,y)) return;
  handleInspectClick(x,y);
});

canvas.addEventListener('mousedown', e=>{
  if(fpActive()){ if(e.button===0){ fpHeld=true; try{ if(!document.pointerLockElement) canvas.requestPointerLock(); }catch(_){} } return; }   // first person: hold to hit or dig ahead
  if(e.button!==0) return; // nur linke Maustaste loest Aktionen aus
  const {x,y}=tileFromEvent(e);
  if(!inBounds(x,y)) return;
  dragStart={x,y}; dragCurrent={x,y};
  const t=state.grid[y][x];
  if(buildMode && ROOM_TYPES[buildMode]){
    // Ein gewaehlter Raum hat Vorrang - sonst blockiert der Untersuchen-Modus das Ziehen
    const currentlyQueued = t.queuedRoom===buildMode;
    dragMode = currentlyQueued ? 'unmark' : 'mark';
  } else if(demolishMode){
    dragMode='demolish';
  } else if(pickMode || inspectMode || possessMode || possessed || state.arena){
    dragMode=null;
  } else {
    // Die Startkachel darf nicht ueber den ganzen Zug entscheiden: beginnt man auf Wasser,
    // Bedrock oder einer getarnten Hoehle, soll der Rest des Bereichs trotzdem markierbar sein.
    if(isDiggable(t) && !isHidden(x,y)) dragMode = t.marked ? 'unmark' : 'mark';
    else if(disguised(x,y)) dragMode = t.fakeMarked ? 'unmark' : 'mark';
    else dragMode = 'mark';
  }
});

// the pointer over the board: in 3D the Dungeon Lord's hand follows it (view3d.js) and the system pointer is hidden there
let boardPointer=null, boardPress=0;
canvas.addEventListener('mouseleave', ()=>{ boardPointer=null; hoverTipHide(); });
// ---- hover info (user, December 2026): rest the mouse on something for a moment and a small note says what it is; what the fog hides is rock ----
const HOVER_DELAY=550;
let hoverTip=null, hoverAt=null, hoverTimer=null;
function hoverTipHide(){ clearTimeout(hoverTimer); hoverTimer=null; hoverAt=null; if(hoverTip) hoverTip.hidden=true; }
function hoverLines(x,y){
  const t=state.grid[y][x], L=[];
  if(!fogSeen(t)) return [t.type==='bedrock'?'Grundfels':(t.type==='rock'&&(t.gold||t.gem))?'Goldader':'Fels'];
  const seenNow=!state.vis||state.vis[y*WORLD_COLS+x];
  const who=state.creatures.concat(state.imps).filter(c=>Math.round(c.x)===x&&Math.round(c.y)===y&&!c.held&&(factionOf(c)==='evil'||seenNow));
  who.slice(0,2).forEach(c=>{
    const side=c.captive?' · gefangen':c.imprisoned?' · Gefangener':factionOf(c)==='good'?' · Gegner':factionOf(c)==='neutral'?' · neutral':'';
    L.push(`${actorLabel(c)}${side}`);
    L.push(`Stufe ${c.level||1} · Leben ${Math.max(0,Math.round(c.hp))}/${statMaxHp(c)}`);
    if(factionOf(c)==='evil'){ let a=''; try{ a=c.kind==='imp'?impActivityLabel(c):(['fly','beetle','hound'].includes(c.kind)?flyActivityLabel(c):warlockActivityLabel(c)); }catch(e){} if(a) L.push(a); }
  });
  const co=state.corpses.find(c=>c.x===x&&c.y===y); if(co) L.push(`Leiche: ${(SPECIES[co.kind]||{}).label||co.kind}`);
  const it=state.looseItems.find(i=>i.x===x&&i.y===y);
  if(it) L.push(it.kind==='equipment'?instLabel(looseInst(it)):it.kind==='book'?(it.label||'Buch'):it.kind==='chicken'?'Ein Huhn':it.kind==='gold'?'Gold':'Gegenstand');
  if(t.goldPile) L.push(`Gold: ${gd(t.goldPile)}`);
  const room=t.room||(!t.owned&&t.goodRoom);
  if(room&&ROOM_TYPES[room]) L.push(ROOM_TYPES[room].label+(t.goodRoom&&!t.owned?' der Gegner':''));
  else if(t.queuedRoom&&ROOM_TYPES[t.queuedRoom]) L.push('Bauplan: '+ROOM_TYPES[t.queuedRoom].label);
  if(!L.length||t.type!=='floor'){
    if(t.type==='bedrock') L.push('Grundfels');
    else if(t.type==='water') L.push(t.lava?'Lava':t.room==='bridge'?'Brücke':'Wasser');
    else if(t.type==='rock'){ if(isHidden(x,y)) L.push('Fels'); else L.push((t.gem&&t.gemRevealed)?'Diamantfeld':(t.gold||t.gem)?'Goldader':t.ore?'Erzader':t.reinforced?(t.wallOwner==='good'?'Verstärkte Wand der Gegner':'Verstärkte Wand'):'Fels'); }
    else if(t.type==='floor'&&!L.length) L.push(isHidden(x,y)?'Fels':t.owned?'Euer Boden':(t.enemy||t.goodRoom)?'Boden der Gegner':'Boden');
  }
  if(t.marked||(t.fakeMarked&&disguised(x,y))) L.push('zum Graben markiert');
  return L;
}
function hoverTipShow(x,y,cx,cy){
  if(!state||screen!=='level'||!inBounds(x,y)) return;
  if(!hoverTip){ hoverTip=document.createElement('div'); hoverTip.id='hoverTip'; document.body.appendChild(hoverTip); }
  hoverTip.innerHTML=''; hoverLines(x,y).forEach((l,i)=>{ const d=document.createElement('div'); if(i===0) d.className='hTitle'; d.textContent=l; hoverTip.appendChild(d); });
  hoverTip.hidden=false;
  const w=hoverTip.offsetWidth, h=hoverTip.offsetHeight;
  hoverTip.style.left=Math.min(window.innerWidth-w-8,cx+16)+'px'; hoverTip.style.top=Math.min(window.innerHeight-h-8,cy+18)+'px';
}
canvas.addEventListener('mousemove', e=>{
  if(dragStart||fpActive()||(typeof OPTIONS!=='undefined'&&OPTIONS.hoverInfo===false)){ hoverTipHide(); return; }
  const p=tileFromEvent(e); if(!inBounds(p.x,p.y)){ hoverTipHide(); return; }
  if(hoverAt&&hoverAt.x===p.x&&hoverAt.y===p.y){ if(hoverTip&&!hoverTip.hidden){ hoverTip.style.left=Math.min(window.innerWidth-hoverTip.offsetWidth-8,e.clientX+16)+'px'; hoverTip.style.top=Math.min(window.innerHeight-hoverTip.offsetHeight-8,e.clientY+18)+'px'; } return; }
  hoverTipHide(); hoverAt=p; const cx=e.clientX, cy=e.clientY;
  hoverTimer=setTimeout(()=>hoverTipShow(p.x,p.y,cx,cy),HOVER_DELAY);
});
canvas.addEventListener('mousedown', hoverTipHide);
canvas.addEventListener('wheel', hoverTipHide);
canvas.addEventListener('mousedown', e=>{ if(e.button===0) boardPress=1; });
window.addEventListener('mouseup', ()=>{ boardPress=0; });
// what a click on tile (x, y) would do, as a pose of the hand and the colour of its glow (hand.js): the player sees it before clicking
function handContext(x,y){
  const hex=(h,a)=>{ const n=parseInt(h.slice(1),16), f=v=>Math.min(255,v+a).toString(16).padStart(2,'0'); return '#'+f(n>>16)+f((n>>8)&255)+f(n&255); };
  if(state.arena) return arenaSpell?{ pose:'cast', color:'#ff5a2a' }:{ pose:'inspect', color:'#80e0ff' };
  if(godSpell) return { pose:'cast', color:(GOD_SPELLS[godSpell]&&GOD_SPELLS[godSpell].color)||'#ff5a2a' };
  if(heldEntity) return { pose:'hold', color:'#ffd070' };
  if(possessMode) return { pose:'possess', color:'#b060ff' };
  if(possessed) return { pose:'dig', color:'#b060ff' };
  if(inspectMode) return { pose:'inspect', color:'#80e0ff' };
  if(pickMode) return { pose:'grab', color:'#ffd070' };
  if(demolishMode) return { pose:'smash', color:'#ff3a20' };
  if(buildMode&&ROOM_TYPES[buildMode]) return { pose:'place', color:hex(ROOM_TYPES[buildMode].color,70) };
  const t=inBounds(x,y)&&state.grid[y][x];
  if(t&&isDiggable(t)&&!isHidden(x,y)) return { pose:'dig', color:t.marked?'#ff6a40':'#ffb040' };
  if(t&&disguised(x,y)) return { pose:'dig', color:t.fakeMarked?'#ff6a40':'#ffb040' };       // (looks like rock: answers like rock)       // marked rock: a click takes the mark away
  return { pose:'idle', color:'#c8a6ff' };
}
canvas.addEventListener('mousemove', e=>{
  { const r=canvas.getBoundingClientRect(); boardPointer={ x:e.clientX-r.left, y:e.clientY-r.top }; }
  if(!dragStart) return;
  const {x,y}=tileFromEvent(e);
  if(!inBounds(x,y)) return;
  dragCurrent={x,y};
  if(dragMode && !buildMode && !pickMode && !demolishMode) dragMode=digDragMode(dragStart,dragCurrent);       // the frame's colour says what the drag will do
});
// A drag marks the rock in its frame; it takes the marks away only when everything diggable in it is marked already (playtests, November 2026:
// a second drag that started on a marked tile used to unmark the whole area without a word). A single click still toggles one tile.
// Do the marks in this frame lead to the player's ground? Marked rock that touches own floor (side by side), or touches other marks that do, can be dug;
// a mark out in the rock alone waits for ever (playtests: "marked tiles without a connection are ignored without a word")
function marksReachable(x0,y0,x1,y1){
  const seen=new Set(), q=[];
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const t=state.grid[y][x]; if(t.marked){ seen.add(x+','+y); q.push([x,y]); } }
  if(!q.length) return true;
  while(q.length){ const [x,y]=q.pop();
    for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){ if(!inBounds(nx,ny)) continue; const t=state.grid[ny][nx];
      if(isWalkable(nx,ny)&&homeDistances()[ny*WORLD_COLS+nx]<=HOME_REACH) return true;       // (imps reach it: own ground, water, their own tunnels)
      if(t.marked&&!seen.has(nx+','+ny)){ seen.add(nx+','+ny); q.push([nx,ny]); } } }
  return false;
}
// why a room could not be laid out in a frame: the player is told what to do about it (playtests: "no matching tiles" explained nothing)
function roomRefusal(x0,y0,x1,y1,def,bridge){
  if(!roomCanPay(def)) return state.gold<def.costPerTile?`Nicht genug Gold: ${def.label} kostet ${roomCostText(def)} pro Feld.`:`Nicht genug Metall im Lager: ${def.label} kostet ${roomCostText(def)} pro Feld.`;
  let raw=0, rock=0, room=0, water=0;
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const t=state.grid[y][x];
    if(t.type==='floor'&&!t.owned) raw++; else if(t.type==='rock') rock++; else if(t.type==='water') water++; else if(t.room||t.queuedRoom) room++; }
  if(bridge) return water?'Eine Brücke beginnt an eurem Boden: das Wasser muss an eroberten Boden grenzen.':'Eine Brücke gehört aufs Wasser.';
  if(raw) return 'Der Boden gehört euch noch nicht: eure Imps erobern frisch gegrabenen Boden von selbst, danach lässt sich hier bauen.';
  if(rock) return 'Auf Fels lässt sich nicht bauen: erst graben, dann erobern die Imps den Boden.';
  if(room) return 'Hier steht schon ein Raum.';
  return 'Keine passenden Kacheln im Bereich.';
}
function digDragMode(a,b){
  const x0=Math.min(a.x,b.x), x1=Math.max(a.x,b.x), y0=Math.min(a.y,b.y), y1=Math.max(a.y,b.y);
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const t=state.grid[y]&&state.grid[y][x]; if(t&&((isDiggable(t)&&!isHidden(x,y)&&!t.marked)||(disguised(x,y)&&!t.fakeMarked))) return 'mark'; }       // (a disguised tile counts as the rock it looks like)
  return 'unmark';
}

window.addEventListener('mouseup', e=>{
  if(e.button===0) fpHeld=false;
  if(e.button!==0) return;
  if(!dragStart) return;
  const {x,y}=tileFromEvent(e);
  const end = inBounds(x,y) ? {x,y} : dragCurrent;
  const isSingleTile = end.x===dragStart.x && end.y===dragStart.y;

  if(isSingleTile && !(buildMode && ROOM_TYPES[buildMode] && dragMode)){       // (in a build mode a single tile is a room order like a frame: playtests could not lay a bridge tile by tile)
    handleSingleClick(dragStart.x, dragStart.y);
  } else if(buildMode && ROOM_TYPES[buildMode] && dragMode){
    const x0=Math.min(dragStart.x,end.x), x1=Math.max(dragStart.x,end.x);
    const y0=Math.min(dragStart.y,end.y), y1=Math.max(dragStart.y,end.y);
    const wantQueue = dragMode==='mark';
    const def=ROOM_TYPES[buildMode];
    let changed=0;
    for(let pass=0; pass<(buildMode==='bridge'?Math.max(x1-x0,y1-y0)+1:1); pass++)       // a bridge grows from the shore: a tile may join one queued in an earlier pass
    for(let yy=y0; yy<=y1; yy++){
      for(let xx=x0; xx<=x1; xx++){
        const t=state.grid[yy][xx];
        if(buildMode==='bridge'){
          if(pass>0 && !wantQueue) continue;
          const eligible = t.type==='water' && !isHidden(xx,yy) && neighbors(xx,yy).some(([nx,ny])=>{
            const nt=state.grid[ny][nx];
            return (nt.type==='floor' && nt.owned) || nt.room==='bridge' || nt.queuedRoom==='bridge';
          });
          if(wantQueue){
            if(eligible && !t.queuedRoom && roomCanPay(def)){ roomPay(def); t.queuedRoom='bridge'; changed++; }
          } else if(t.queuedRoom==='bridge' && t.reserved===null){ roomRefund(def); t.queuedRoom=null; changed++; }
        } else {
          if(wantQueue){
            if(t.type==='floor' && t.owned && !t.room && !t.queuedRoom && roomCanPay(def)){ roomPay(def); t.queuedRoom=buildMode; changed++; }
          } else if(t.queuedRoom===buildMode && t.reserved===null){ roomRefund(def); t.queuedRoom=null; changed++; }
        }
      }
    }
    setInspect(changed ? (wantQueue ? `${changed} Kachel(n) für ${def.label} vorgemerkt.` : `${changed} Kachel(n) wieder freigegeben.`) : (wantQueue?roomRefusal(x0,y0,x1,y1,def,buildMode==='bridge'):'Keine passenden Kacheln im Bereich.')); holdInspect(4000);
    buildMode=null;
    document.querySelectorAll('.roomBtn').forEach(b=> b.classList.remove('active'));
    draw(); updateUI(); markDirty();
  } else if(demolishMode && dragMode==='demolish'){
    demolishArea(Math.min(dragStart.x,end.x),Math.min(dragStart.y,end.y),Math.max(dragStart.x,end.x),Math.max(dragStart.y,end.y));
  } else if(!buildMode && !pickMode && !demolishMode && dragMode){
    const x0=Math.min(dragStart.x,end.x), x1=Math.max(dragStart.x,end.x);
    const y0=Math.min(dragStart.y,end.y), y1=Math.max(dragStart.y,end.y);
    const wantMark = digDragMode(dragStart,end)==='mark';
    for(let yy=y0; yy<=y1; yy++){
      for(let xx=x0; xx<=x1; xx++){
        const t=state.grid[yy][xx];
        if(disguised(xx,yy)){
          // a disguised tile is marked for the look, so that the frame shows no telling gaps
          t.fakeMarked=wantMark;
          continue;
        }
        if(!isDiggable(t)) continue;
        if(t.marked!==wantMark){
          t.marked=wantMark; if(wantMark&&t.caveSensed) t.breakIn=true;
          if(!wantMark && t.reserved!==null){
            for(const imp of state.imps){ if(imp.digTile && imp.digTile.x===xx && imp.digTile.y===yy) resetImp(imp); }
            t.reserved=null;
          }
        }
      }
    }
    setInspect(wantMark ? (marksReachable(x0,y0,x1,y1) ? 'Bereich zum Graben markiert.' : 'Markiert, aber die Imps kommen nicht heran: die Markierung muss an euren Boden grenzen (nicht nur über Eck).') : 'Markierungen im Bereich entfernt.'); holdInspect(wantMark?4000:2500);
    draw(); updateUI(); markDirty();
  }
  dragStart=null; dragCurrent=null; dragMode=null;
});

document.querySelectorAll('.menuBtn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const menu=btn.dataset.menu;
    const panel=document.getElementById('menu-'+menu);
    uiTab(menu);
  });
});

document.querySelectorAll('.roomBtn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    if(pickMode){ cancelHeldEntity(); exitPickMode(); }
    if(demolishMode) exitDemolishMode();
    const room=btn.dataset.room;
    if(!roomResearched(room)){ setInspect('Diesen Raum müssen eure Warlocks erst in der Bibliothek erforschen.'); return; }       // (a hidden button can still be clicked from code)
    buildMode = buildMode===room ? null : room;
    document.querySelectorAll('.roomBtn').forEach(b=> b.classList.toggle('active', b.dataset.room===buildMode));
    updateUI();
  });
});

document.getElementById('retreatBtn').addEventListener('click',()=>godSpellSet('retreat'));
document.getElementById('bannerBtn').addEventListener('click',()=>godSpellSet('banner'));
document.getElementById('berserkBtn').addEventListener('click',()=>godSpellSet('berserk'));
document.getElementById('summonBtn').addEventListener('click', ()=>{
  const cost=summonCost();
  if(state.gold>=cost){
    state.gold-=cost;
    const th=tilesOfRoom('throne'), spot=th.length?(th.find(t=>!tileOccupied(t.x,t.y))||th[Math.floor(th.length/2)]):throneAt;       // the throne as it is (a remembered spot was stale after a reload: imps appeared far away)
    state.imps.push(createImp(spot.x, spot.y));
    const next=summonCost();       // each imp costs more than the last: say so (playtests: the price rose without a word)
    setInspect(`Ein Imp erscheint am Thron. Jeder weitere kostet mehr: der nächste ${next>0?gd(next)+' Gold':'nichts'}.`); holdInspect(3500);
    draw(); updateUI(); markDirty();
  } else { setInspect(`Ein Imp kostet jetzt ${gd(cost)} Gold.`); holdInspect(2500); }
});

document.getElementById('pickBtn').addEventListener('click', ()=>{
  if(pickMode){
    cancelHeldEntity();
    exitPickMode();
    setInspect('Aufheben abgebrochen.');
    draw(); updateUI(); markDirty();
  } else {
    buildMode=null;
    document.querySelectorAll('.roomBtn').forEach(b=> b.classList.remove('active'));
    if(demolishMode) exitDemolishMode();
    pickMode=true;
    document.getElementById('pickBtn').classList.add('active');
    setInspect('Klickt auf einen Imp, eine Kreatur oder eine Leiche, um sie aufzuheben.');
    updateUI();
  }
});

document.getElementById('demolishBtn').addEventListener('click', ()=>{
  if(demolishMode){
    exitDemolishMode();
    setInspect('Abreißen-Modus beendet.');
    updateUI();
  } else {
    buildMode=null;
    document.querySelectorAll('.roomBtn').forEach(b=> b.classList.remove('active'));
    if(pickMode){ cancelHeldEntity(); exitPickMode(); }
    demolishMode=true;
    document.getElementById('demolishBtn').classList.add('active');
    setInspect('Abreißen-Modus: Klickt auf einen Raum, um ihn abzureißen (volle Rückerstattung).');
    updateUI();
  }
});

document.getElementById('modeToggle').addEventListener('click', ()=>{
  inspectMode=!inspectMode;
  const btn=document.getElementById('modeToggle');
  btn.textContent = inspectMode ? '🔍' : '⛏️';
  btn.classList.toggle('active', !inspectMode);
  btn.title = inspectMode ? 'Untersuchen-Modus - klicken für Graben' : 'Grab-Modus - klicken für Untersuchen';
  updateUI();
});

document.getElementById('possessBtn').addEventListener('click', ()=>{
  if(possessed){ endPossession(); return; }
  if(possessMode){
    possessMode=false;
    document.getElementById('possessBtn').classList.remove('active');
    setInspect('Besessenheit abgebrochen.');
    updateUI();
    return;
  }
  // Andere Modi beenden
  if(pickMode){ cancelHeldEntity(); exitPickMode(); }
  if(demolishMode) exitDemolishMode();
  buildMode=null;
  document.querySelectorAll('.roomBtn').forEach(b=> b.classList.remove('active'));
  possessMode=true;
  document.getElementById('possessBtn').classList.add('active');
  setInspect('Besessenheit: Klickt auf ein Wesen, um in es zu fahren.');
  updateUI();
});

document.getElementById('corpseFeedToggle').addEventListener('change', e=>{
  state.allowCorpseFeeding=e.target.checked;
  markDirty();
});

