// Dungeon Lord, the level game: the inspector: what is on a tile, labels, descriptions of creatures and rooms, room panels.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
function tileFromEvent(e){
  const rect=canvas.getBoundingClientRect();
  if(view3dOn){ const p=View3D.pick(e.clientX-rect.left, e.clientY-rect.top); return p||{x:-1,y:-1}; }
  const x=Math.floor((e.clientX-rect.left)/(TILE*zoom) + camX);
  const y=Math.floor((e.clientY-rect.top)/(TILE*zoom) + camY);
  return {x,y};
}
function inBounds(x,y){ return x>=0&&x<WORLD_COLS&&y>=0&&y<WORLD_ROWS; }

function getInspectablesAt(x,y){
  const items=[];
  const imp=state.imps.find(i=>i.x===x && i.y===y);
  if(imp) items.push({kind:'imp', obj:imp});
  state.creatures.filter(c=>c.x===x && c.y===y).forEach(c=> items.push({kind:c.kind, obj:c}));
  state.corpses.filter(c=>c.x===x && c.y===y).forEach(c=> items.push({kind:'corpse', obj:c}));
  state.looseItems.filter(it=>it.x===x && it.y===y).forEach(it=> items.push({kind:'looseItem', obj:it}));
  const stored=(state.storageContents||[]).find(s=>s.x===x && s.y===y);
  if(stored) items.push({kind:'stored', obj:stored});
  const book=state.libraryBooks[x+','+y];
  if(book) items.push({kind:'book', obj:book});
  items.push({kind:'tile', obj:state.grid[y][x], x, y});
  return items;
}

let currentInspect=null; // gemerkte Auswahl, damit der Inspektor live bleibt

let inspectHoldUntil=0; // kurze Sperre, damit Statusmeldungen lesbar bleiben
function holdInspect(ms){ inspectHoldUntil=Date.now()+ms; }

function refreshInspect(){
  if(!currentInspect) return;
  if(Date.now()<inspectHoldUntil) return;
  if(currentInspect.kind==='tile'){
    const t=state.grid[currentInspect.y] && state.grid[currentInspect.y][currentInspect.x];
    if(t) setInspect(describeTile(t, currentInspect.x, currentInspect.y), currentInspect);
    return;
  }
  // Kreatur/Objekt: existiert sie noch?
  const obj=currentInspect.obj;
  const alive = state.imps.includes(obj) || state.creatures.includes(obj);
  if(alive) selectCreature(currentInspect);
}

function setInspect(text, remember){
  const el=document.getElementById('inspectPanel');
  if(!el) return;
  if(remember && remember.kind==='tile' && !document.getElementById('debugPanel').hidden) text+='\n\n🐞 '+tileDebug(remember.x,remember.y);
  el.textContent=text;
  el.classList.add('hasTarget');
  if(remember!==undefined) currentInspect=remember;
}

function impActivityLabel(imp){
  switch(imp.state){
    case 'digging': return 'gräbt Gestein frei.';
    case 'reinforcing': return 'verstärkt eine Wand.';
    case 'building': return 'baut einen Raum.';
    case 'buildingBridge': return 'baut ein Stück Brücke.';
    case 'claiming': return 'erobert Gebiet.';
    case 'feeding': return 'füttert die Hühnerfarm.';
    case 'cooking': return 'kocht in der Taverne.';
    case 'stoking': return 'heizt das Badehaus ein.';
    case 'haulTake': return 'hebt '+((CARGO[imp.cargoKind]||{label:'etwas'}).label)+' auf.';
    case 'haulDrop': return 'liefert '+((CARGO[imp.cargoKind]||{label:'etwas'}).label)+' ab.';
    case 'walking': return imp.cargoKind ? ('trägt '+((CARGO[imp.cargoKind]||{label:'etwas'}).label)+'.') : 'ist unterwegs.';
    default: return imp.carrying ? 'trägt Gold zum Lager.' : imp.task==='loiter' ? 'schlendert beim Thronsaal umher.' : 'wartet auf Arbeit.';
  }
}

function flyActivityLabel(fly){
  switch(fly.state){
    case 'sleeping': return 'schläft im eigenen Bett.';
    case 'seekingLair': return 'sucht einen Schlafplatz.';
    case 'claimingLair': return 'richtet sich ein Bett ein.';
    case 'flyingHome': return 'fliegt müde zurück ins Bett.';
    case 'goingToLeisure': return 'macht sich auf zu einer Freizeitbeschäftigung.';
    case 'enjoying': return (leisureById(fly.leisureId)||{label:'entspannt'}).label + '.';
    case 'seekingFood': return fly.foodKind==='corpse' ? 'schleppt sich zu einer Leiche.' : 'sucht ein Huhn zum Fressen.';
    case 'exploring': return 'sucht umher, was es hier gibt.';
    case 'strolling': return 'streift gelangweilt umher.';
    case 'eating': return fly.foodKind==='corpse' ? 'frisst von einer Leiche.' : 'frisst gerade ein Huhn.';
    default: return fly.hunger<=0 ? 'verhungert langsam...' : 'surrt ruhelos durchs Dungeon.';
  }
}

function flyMoodLabel(c){
  if(c.needsFood){
    if(c.hunger<=0) return 'verhungert und verliert Leben!';
    if(c.hunger<=HUNGER_CRITICAL) return 'ist sehr hungrig und unzufrieden.';
    if(c.hunger<=HUNGER_SEEK_THRESHOLD) return 'hat Hunger.';
  }
  if(c.energy<=ENERGY_CRITICAL) return 'ist völlig erschöpft.';
  if(c.energy<=ENERGY_SEEK_THRESHOLD) return 'ist müde.';
  return 'ist zufrieden.';
}

function warlockActivityLabel(w){
  switch(w.state){
    case 'sleeping': return 'schläft im eigenen Bett.';
    case 'seekingLair': return 'sucht einen Schlafplatz.';
    case 'claimingLair': return 'richtet sich ein Bett ein.';
    case 'flyingHome': return 'geht müde zurück ins Bett.';
    case 'seekingFood': return w.foodKind==='corpse' ? 'geht zu einer Leiche.' : w.foodKind==='meal' ? 'geht in die Taverne, um zu essen.' : 'geht zur Hühnerfarm, um zu essen.';
    case 'eating': return w.foodKind==='corpse' ? 'isst von einer Leiche.' : w.foodKind==='meal' ? 'isst an einem Tisch der Taverne.' : 'isst ein Huhn.';
    case 'exploring': return 'erkundet das Dungeon, um zu finden, was es braucht.';
    case 'strolling': return 'streift gelangweilt umher.';
    case 'headingToLibrary': return 'geht zur Bibliothek.';
    case 'atLibrary': return 'sieht sich in der Bibliothek um.';
    case 'seekingInspiration': return 'wandert durchs Dungeon und sucht nach Inspiration.';
    case 'examining': return 'betrachtet etwas ganz genau...';
    case 'goingToLeisure': return 'macht sich auf zu einer Freizeitbeschäftigung.';
    case 'enjoying': return (leisureById(w.leisureId)||{label:'entspannt'}).label + '.';
    case 'goingToTraining': return 'geht zur Trainingskammer.';
    case 'training': return 'drischt auf eine Übungspuppe ein.';
    case 'goingToPost': return 'geht auf Wachposten.';
    case 'guarding': return 'hält Wache.';
    case 'goingToGrave': return 'geht zum Friedhof.';
    case 'mending': return 'ruht auf dem Friedhof, die Wunden schließen sich.';
    case 'vigil': return 'hält Totenwache an einem Grab.';
    case 'stalking': return 'pirscht sich an eine Fliege heran.';
    case 'goingToLurk': return 'sucht sich eine dunkle Ecke.';
    case 'lurking': return 'lauert in einer dunklen Ecke.';
    case 'fleeing': return 'flieht vor einer Bedrohung!';
    case 'engaging': return 'stürmt auf einen Gegner zu.';
    case 'fighting': return 'kämpft!';
    case 'fetchingGear': return 'holt sich ein Ausrüstungsstück.';
    case 'goingToArena': return 'steigt in die Arena.';
    case 'goingToForge': return 'geht zur Schmiede.';
    case 'forgeWork': return 'hämmert an der Schmiedestation.';
    case 'goingToSmelter': return 'geht zur Schmelze.';
    case 'smelterWork': return w.smelterStation==='anvil' ? 'hämmert auf die glühende Luppe.' : w.smelterStation==='bench' ? 'wartet auf der Bank auf seinen Einsatz.' : 'tritt den Blasebalg.';
    case 'writing': return 'schreibt ein neues Buch.';
    case 'collectingWage': return 'geht zur Schatzkammer, um den Lohn zu holen.';
    default: return w.pendingTopic ? 'hat eine Idee und will sie aufschreiben.' : w.kind==='warlock' ? 'wartet auf eine Bibliothek.' : w.path&&w.path.length ? 'zieht umher.' : 'steht herum.';
  }
}

function levelLine(actor){
  const lvl=actor.level||1;
  if(lvl>=TABLE_LEVELS) return `Stufe ${lvl} (Meisterschaft) · Treffer ${Math.round(hitChance(actor)*100)}%`;
  const cur=actor.xp||0, next=xpForLevel(lvl+1);
  return `Stufe ${lvl} · EP ${cur}/${next} · Treffer ${Math.round(hitChance(actor)*100)}%`;
}

// Einheitlicher Werteblock fuer alle Kreaturen
// the abilities in the inspector: known ones with their cooldown, the locked innate ones with the level that opens them
function abilitiesLine(c){
  if(c.kind==='dungeonlord'){ const k=knownAbilities(c); return 'Fähigkeiten: '+(k.length?k.map(id=>ABILITIES[id].icon+' '+ABILITIES[id].name).join(' · '):'keine — Artefakte lehren sie'); }
  if(c.category==='boss'||!SPECIES_ABILITIES[c.kind]) return '';
  const known=knownAbilities(c), parts=known.map(id=>{ const cd=abilityCd(c,id); return `${ABILITIES[id].icon} ${ABILITIES[id].name}${cd>0?' ('+Math.ceil(cd)+')':''}${(c.learned||[]).includes(id)?' ✎':''}`; });
  SPECIES_ABILITIES[c.kind].forEach((id,i)=>{ if(id && !known.includes(id)) parts.push(`🔒 ${ABILITIES[id].name} (Stufe ${ABILITY_LEVELS[i]})`); });
  const free=learnableSlots(c)-(c.learned||[]).length;
  return 'Fähigkeiten: '+(parts.join(' · ')||'—')+(learnableSlots(c)>0?` · ${free>0?free+' Platz frei für ein Buch':'Wissen voll'}`:'');
}
// what a piece of equipment is and does, as text (inspector and the Ludus equipment tab)
function itemDescription(inst){
  const d=instDef(inst);
  const mods=[]; let make='';
  const fmt=(v,suffix)=> `${v>0?'+':''}${(+v.toFixed(1))}${suffix||''}`;
  if(d){
    if(d.strength) mods.push(`Stärke ${fmt(instStat(inst,'strength'))}`);
    if(d.defense) mods.push(`Verteidigung ${fmt(instStat(inst,'defense'),'%')}`);
    if(d.dex) mods.push(`Geschick ${fmt(instStat(inst,'dex'))}`);
    if(d.speed) mods.push(`Tempo ${fmt(instStat(inst,'speed'))}`);
    if(d.tempo) mods.push(`Arbeitstempo ${fmt(instStat(inst,'tempo'))}`);
    if(d.type==='armor' && ARMOR_MULT[d.family]){ const m=ARMOR_MULT[d.family]; const best=m.indexOf(Math.max(...m)), worst=m.indexOf(Math.min(...m)); mods.push(`stark gegen ${DMG_LABEL[DMG_KINDS[best]]}, schwach gegen ${DMG_LABEL[DMG_KINDS[worst]]}`); }
    if(d.type==='weapon'){
      const pp=partsOf(inst), sw=+((d.swing||1)*(pp?pp.swingF:1)).toFixed(2);
      if(sw<0.9) mods.push(`schnelle Schläge (×${sw})`); else if(sw>1.1) mods.push(`langsame Schläge (×${sw})`);
      const rt=pp&&d.cat==='melee'?weaponReachTiles(pp.model.R,1,WEAPON_MODE[d.family]):(d.reach||1);
      if(rt>1) mods.push(`Reichweite ${rt} Felder`);
      else if(d.cat==='ranged') mods.push(`Reichweite ${d.family==='javelin'?3:5} Felder`);
      else if(d.cat==='magic') mods.push('Reichweite 4 Felder');
      if(pp){ mods.push(`Balance: ${weaponBalanceLabel(pp.model)}`); mods.push(`${instParts(inst)}`); }
      const look=typeof GearForms!=='undefined'&&gearLookOf(inst); if(look&&look.forms) make=GearForms.text(look.sprite,look.forms,pp?pp.pommel:0);       // who made it and how (gear-forms.js): only the look
      const wprof=weaponProfile(inst); mods.push(`${profileText(wprof)} (${Math.round(weaponConv(inst)*100)} % des Schadens)`);
    }
    if(d.type==='shield'||d.type==='armor'){ const look=typeof GearForms!=='undefined'&&gearLookOf(inst); if(look&&look.forms) make=GearForms.text(look.family,look.forms); }       // a shield's or an armour's make and forms: only the look
  }
  const kindLabel = d ? (d.type==='weapon' ? ({melee:'Nahkampf',ranged:'Fernkampf',magic:'Magie'}[d.cat]||d.cat) : d.type==='shield' ? 'Schild' : 'Rüstung') : '';
  const handLabel = d && d.hands===2 ? ' · Zweihand (2 Plätze)' : d && d.hands===1 ? ' · Einhand' : '';
  const q=instQuality(inst);
  const craft = q>=1.07 ? 'hervorragend gearbeitet' : q<=0.94 ? 'unsauber gearbeitet' : 'solide gearbeitet';
  return `${instLabel(inst)}\n${d?d.baseLabel:''} · ${kindLabel} · Güte: ${d?d.tierLabel:''}${handLabel}\n${mods.join(' · ')||'keine Werte'}\nVerarbeitung: ${craft} (${Math.round(q*100)}%)${make?'\n'+make:''}`;
}
function statBlock(c){
  const lines=[];
  if(raceOf(c)) lines.push(`Rasse ${RACES[raceOf(c)]||raceOf(c)} · Klasse ${CLASSES[classOf(c)]||'keine'}`);       // race and class apart (only labels today, docs/design.md, "Die Begriffe")
  lines.push(`Leben ${c.hp}/${statMaxHp(c)} · ${levelLine(c)}`);
  lines.push(`Stärke ${statStrength(c)} · Verteidigung ${statDefense(c)} (${Math.round(100*defenseReduction(c))}% weniger Schaden) · Geschick ${statDex(c)}%`);
  lines.push(`Tempo ${statSpeed(c).toFixed(1)}`);
  if((SPECIES[c.kind]||{}).canFight){ lines.push(`Kampfstil: ${STANCES[stanceOf(c)].label} — ${STANCES[stanceOf(c)].text}`); lines.push(`Schadensart: ${profileText(attackProfile(c))}`); const tv=takenVs(c), ref=(1-defenseReduction(c)); lines.push('Schaden erleidet er '+DMG_KINDS.map((k,i)=>`${DMG_LABEL[k]} ×${(tv[i]/Math.max(0.01,ref)).toFixed(1)}`).join(' · ')+' (gegenüber einem mittleren Treffer)'); }
  const en=Number.isFinite(c.energy)?` · Energie ${Math.round(c.energy)}/${ENERGY_MAX}`:'';       // (imps and others without the need have no energy)
  if(c.imprisoned) lines.push(`Gefangen · Hunger ${Math.round(c.hunger||0)}/${HUNGER_MAX} · Gemüt ${Math.max(0,Math.round(c.imprisoned.mood||0))}/100 (bei 0 läuft er über; verhungert er vorher, stirbt er)`);
  if(c.needsFood) lines.push(`Hunger ${c.hunger}/${HUNGER_MAX}${en}`);
  else if(en) lines.push(en.slice(3));
  if(c.happiness!==undefined){
    lines.push(`Zufriedenheit ${Math.round(c.happiness)}/100 · Loyalität ${c.loyalty}/100 (${loyaltyLabel(c)})`);
    const prefs=JOB_PREFS[c.kind];
    if(prefs){
      const liebt=Object.keys(prefs).filter(k=>prefs[k]==='liebt').map(k=>JOB_CATEGORY_LABEL[k]);
      const hasst=Object.keys(prefs).filter(k=>prefs[k]==='hasst').map(k=>JOB_CATEGORY_LABEL[k]);
      const parts=[];
      if(liebt.length) parts.push('liebt '+liebt.join(', '));
      if(hasst.length) parts.push('hasst '+hasst.join(', '));
      if(parts.length) lines.push('Arbeit: '+parts.join(' · '));
    }
  }
  lines.push(inventoryLine(c));
  const sp=SPECIES[c.kind];
  { const fr=friendsOf(c).map(o=>o.name), rv=rivalsOf(c).map(o=>o.name); if(fr.length) lines.push('Freunde: '+fr.join(', ')); if(rv.length) lines.push('Rivalen: '+rv.join(', ')); }
  if(sp && sp.passive) lines.push('Passiv: '+sp.passive);
  { const al=abilitiesLine(c); if(al) lines.push(al); }
  if(sp && sp.canFight) lines.push(`Moral ${moraleOf(c)}/100 (${moraleLabel(c)})`);
  if(c.kills) lines.push(`Erledigte Gegner: ${c.kills}`);
  return lines.join('\n');
}

function selectCreature(sel){
  selectedRoomTiles=null;
  currentInspect=sel;
  if(sel.kind!=='stored') renderStoragePanel(null);
  if(sel.kind==='imp'){
    const imp=sel.obj;
    const abilities=[];
    if((imp.level||1)>=HASTE_LEVEL) abilities.push(imp.hasteTicks>0 ? '⏩ Eile (aktiv)' : imp.hasteCooldown>0 ? '⏩ Eile (bereit in '+imp.hasteCooldown+')' : '⏩ Eile');
    if((imp.level||1)>=TELEPORT_LEVEL) abilities.push(imp.teleportCooldown>0 ? '🌀 Teleport (bereit in '+imp.teleportCooldown+')' : '🌀 Teleport');
    const abilityLine = abilities.length ? '\nFähigkeiten: '+abilities.join(' · ') : '';
    setInspect(`${imp.name} (Imp) — ${imp.flavor}\n${statBlock(imp)}${abilityLine}\n${impActivityLabel(imp)}${whyPart(imp)}`);
  } else if(sel.kind==='fly'){
    const fly=sel.obj;
    setInspect(`Fliege — ernährt sich von Dreck und Unrat.\n${statBlock(fly)}\n${flyMoodLabel(fly)}\n${flyActivityLabel(fly)}${whyPart(fly)}`);
  } else if(sel.kind==='beetle'){
    const b=sel.obj;
    setInspect(`Käfer — dicke Chitinpanzerung, dafür langsam. Meidet Wasser.\n${statBlock(b)}\n${flyMoodLabel(b)}\n${flyActivityLabel(b)}${whyPart(b)}`);
  } else if(sel.kind==='hound'){
    const h=sel.obj;
    setInspect(`Höllenhund — der beste aller guten Jungs. Schnell, aber zerbrechlich.\n${statBlock(h)}\n${flyMoodLabel(h)}\n${flyActivityLabel(h)}\nLenkt arbeitende Humanoide ab und will gekrault werden.${whyPart(h)}`);
  } else if(sel.obj && SPECIES[sel.kind]){       // the warlocks and every other creature: the horde, the beasts it lures, the heroes (they once showed nothing)
    const w=sel.obj;
    let wageLine='';
    if((w.owedWages||0)>0) wageLine=`\nAusstehender Lohn: ${gd(w.owedWages)} Gold (${w.lastPayslip||'—'}) — wartet ungeduldig darauf.`;
    else if(w.earnedWage) wageLine=`\nLohnzettel bisher: ${wageBreakdown(w)} = ${gd(creatureWage(w))} Gold`;
    const head=w.kind==='warlock' ? `${w.name} (Warlock) — liebt Wissen und Magie, hasst Handwerksarbeit.` : w.name && !w.name.includes(SPECIES[w.kind].label) ? `${w.name} (${SPECIES[w.kind].label})` : actorLabel(w);
    setInspect(`${head}\n${statBlock(w)}${wageLine}\n${flyMoodLabel(w)}\n${warlockActivityLabel(w)}${whyPart(w)}`);
  } else if(sel.kind==='corpse'){
    setInspect('Die Überreste einer verhungerten Kreatur — andere hungrige Bestien könnten sich hieran satt fressen.');
  } else if(sel.kind==='looseItem'){
    const it=sel.obj;
    if(it.kind==='equipment'){
      setInspect(itemDescription(looseInst(it)));
    }
    else if(it.kind==='book') setInspect(`Buch „${it.label}" — liegt ungeschützt am Boden. Nur in einer Bibliothek verwahrtes Wissen ist nutzbar; Imps bringen es dorthin zurück.`);
    else if(it.kind==='chicken') setInspect('Ein entlaufenes Huhn — hebt es auf, um eine Kreatur damit zu füttern oder zu heilen.');
    else setInspect('Verstreutes Gold — ein Imp wird es ins Lager bringen.');
  } else if(sel.kind==='stored'){
    const g=STORAGE_GOODS.find(g=>g.id===sel.obj.goodId);
    const label=g?g.label:sel.obj.goodId;
    const shown = sel.obj.goodId==='gold' ? gd(sel.obj.amount) : sel.obj.amount;
    setInspect(`${g?g.icon:''} ${label} im Lager — ${shown} Einheiten auf dieser Kachel.\nGesamtbestand: ${sel.obj.goodId==='gold'?gd(state.gold):(sel.obj.goodId==='ore'?(state.ore||0):(state.iron||0))}`, sel);
  } else if(sel.kind==='book'){
    const room=ROOM_TYPES[sel.obj.topicId];
    setInspect(`Buch: „${sel.obj.label}" — enthält das Wissen für ${room ? room.label : sel.obj.label}. Bereits erforscht und freigeschaltet.`);
  }
}

function describeHatchery(room){
  if(room.tiles.length<HATCHERY_MIN_SIZE) return 'Hühnerfarm — noch zu klein, benötigt mindestens 3×3 zusammenhängende Fläche.';
  const anchor=roomAnchor(room);
  const h=state.hatcheries[hatcheryKey(anchor.x,anchor.y)];
  if(!h) return 'Hühnerfarm — wartet darauf, von einem Imp eingerichtet zu werden.';
  const adults=h.chickens.filter(c=>c.stage==='adult').length;
  const chicks=h.chickens.length-adults;
  const tier=roomTier(room);
  const parts=[`Stufe ${tier}${tier===3?' (verstärkt: mehr Tiere, schnelleres Wachstum)':''}.`];
  parts.push((adults||chicks) ? `${adults} erwachsene Hühner, ${chicks} Küken.` : 'Noch keine Hühner.');
  if(chicks) parts.push(`Küken brauchen je ${CHICK_MEALS_NEEDED} Mahlzeiten.`);
  parts.push(`${(h.feed||[]).length} Körner liegen aus.`);
  parts.push(h.feedTimer<=0 ? 'Die Hühner sehen hungrig aus.' : 'Die Hühner sehen glücklich aus.');
  return 'Hühnerfarm\n' + parts.join('\n');       // (one sentence a line: the translation goes line by line)
}

function roomWallReinforcement(room){
  let total=0, reinforced=0;
  const tileSet=new Set(room.tiles.map(t=>t.x+','+t.y));
  room.tiles.forEach(t=>{
    neighbors(t.x,t.y).forEach(([nx,ny])=>{
      if(tileSet.has(nx+','+ny)) return; // still part of the room
      const nt=state.grid[ny][nx];
      if(isDiggable(nt)){ total++; if(nt.reinforced) reinforced++; }
    });
  });
  if(total===0) return 1;
  return reinforced/total;
}

function describeLibrary(room){
  if(room.tiles.length<LIBRARY_MIN_SIZE) return 'Bibliothek — noch zu klein, benötigt mindestens 3×3 zusammenhängende Fläche.';
  const tier=roomTier(room);
  const shelves=libraryShelfSpots(room).length;
  const tierName = tier===1 ? 'Privates Studierzimmer' : tier===2 ? 'Bibliothek' : 'Große Bibliothek (verstärkt)';
  const parts=[`Stufe ${tier}: ${tierName}.`, `${shelves} Bücherregale (Platz für ${libraryCapacity(room)} Gelehrte).`];
  // (what an idea needs stays hidden: finding it out is part of the game, user December 2026)
  if(!state.creatures.some(c=>c.kind==='warlock' && factionOf(c)==='evil')) parts.push('Wartet auf einen Warlock oder anderen Gelehrten, der hier forscht.');
  return 'Bibliothek\n' + parts.join('\n');       // one line each: the translation goes line by line
}

function describeSmelter(room){
  if(room.tiles.length<SMELTER_MIN_SIZE) return 'Schmelze — noch zu klein, benötigt mindestens 3×3 zusammenhängende Fläche.';
  const s=peekSmelter(room);       // (a description reads: it makes no record)
  const parts=[`Stufe ${roomTier(room)} · Charge ${Math.max(1,Math.min(s.batchSize||1,smelterMaxBatch(room)))}/${smelterMaxBatch(room)}`, `Roherz im Ofen: ${s.ore}`];
  if(s.bloom){
    parts.push(`${s.bloom.count||1} glühende Luppe(n) auf dem Amboss (${s.bloom.hits}/${HAMMER_REQUIRED*(s.bloom.count||1)} Schläge, noch ${s.bloom.heat} Ticks warm)`);
  } else if(s.heatWindow>0){
    parts.push(`Der Balg wird getreten (${s.heatProgress}/${HEAT_REQUIRED*smelterBatch(room)}, Zeitfenster ${s.heatWindow})`);
  } else {
    parts.push('Der Ofen ist kalt.');
  }
  if((s.ironReady||0)>0) parts.push(`${s.ironReady} fertige(r) Barren wartet auf Abholung`);
  const st=smelterStations(room);
  const busy=s.workers.bellows.length+s.workers.anvil.length;
  parts.push(`${busy} Kreatur(en) bei der Arbeit`);
  if(st && st.bench.length) parts.push(`${s.workers.bench.length}/${st.bench.length} auf der Wartebank`);
  else parts.push('Keine Wartebank (Raum muss größtenteils verstärkt sein)');
  return 'Schmelze\n' + parts.join('\n');
}

function describeStorage(room){
  const tier=storageRoomTier(room);
  const tierLabel = tier===3 ? '💎 Diamant-Stufe (mind. 3×3, größtenteils verstärkt)' : tier===2 ? '💰 Geldsack-Stufe (mind. 3×3)' : '🪙 Münz-Stufe (kleiner als 3×3)';
  const f=storageFilter(room);
  const allowed=STORAGE_GOODS.filter(g=>f[g.id]).map(g=>g.label);
  return `Lagerraum — ${tierLabel}. Bis zu ${tier} Einheiten je Kachel.\nLagert: ${allowed.length?allowed.join(', '):'nichts (alles abgewählt)'}`;
}

// everything the game knows about a tile, for bug reports (shown in the inspector while the debug panel is open)
function tileDebug(x,y){
  const t=state.grid[y][x], flags=['natural','discovered','seen','owned','enemy','marked','reinforced','fixed','gold','ore','gem','root','hoard'].filter(k=>t[k]).join(' ');
  const here=state.creatures.concat(state.imps).filter(c=>Math.round(c.x)===x&&Math.round(c.y)===y).map(c=>`${c.kind||'imp'}#${c.id} ${c.state||''}${c.fightTarget?'→#'+c.fightTarget.id:''}${c.unconscious?' bewusstlos':''}`).join('; ');
  return `(${x},${y}) ${t.type}${t.room?' room='+t.room:''}${t.goodRoom?' goodRoom='+t.goodRoom:''}${t.wasGood?' wasGood='+t.wasGood:''}${isHidden(x,y)?' VERSTECKT':''} [${flags}]${here?'\nHier: '+here:''}`;
}
function describeTile(t,x,y){
  if(t.type==='water' && t.lava) return 'Lava — nichts kommt hinüber, nur eine Brücke.';
  if(t.type==='water') return 'Wasser — verlangsamt die meisten Kreaturen und kann nicht erobert werden.';
  if(t.type==='bedrock') return 'Bedrock — unzerstörbar, weder abbaubar noch verstärkbar.';
  if(t.type==='floor'){
    if(t.room==='hatchery'){
      const room=roomAt(x,y,'hatchery');
      return room ? describeHatchery(room) : ROOM_TYPES.hatchery.label;
    }
    if(t.room==='smelter'){
      const room=roomAt(x,y,'smelter');
      return room ? describeSmelter(room) : ROOM_TYPES.smelter.label;
    }
    if(t.room==='forge'){
      const room=roomAt(x,y,'forge');
      if(room){
        const tier=roomTier(room);
        const st=forgeStations(room).length;
        const parts=[`Stufe ${tier}`, `${st} Schmiedestation(en)`];
        parts.push(`Vorrat: ${forgeStock(room,'weapon')} Waffen, ${forgeStock(room,'armor')} Rüstungen, ${forgeStock(room,'shield')} Schilde`);
        if(tier===3) parts.push(`${forgeShelfSpots(room).length} Ausrüstungsregale`);
        if((state.iron||0)<FORGE_IRON_COST) parts.push('Kein Eisen im Lager!');
        return 'Schmiede — ' + parts.join(' · ') + '.';
      }
    }
    if(t.room==='library'){
      const room=roomAt(x,y,'library');
      return room ? describeLibrary(room) : ROOM_TYPES.library.label;
    }
    if(t.room==='dormitory'){
      const room=roomAt(x,y,'dormitory');
      if(room){
        const tier=roomTier(room);
        const spots=dormitoryLairSpots(room).length;
        const taken=room.tiles.filter(ti=> state.grid[ti.y][ti.x].lairOwner!=null).length;
        const tierName = tier===1 ? 'Private Schlafkammer (nur eine Kreatur)' : tier===2 ? 'Schlafsaal' : 'Großer Schlafsaal (verstärkt: heilt und erholt schneller)';
        return `Schlafsaal — Stufe ${tier}: ${tierName}. ${taken}/${spots} Betten belegt.`;
      }
    }
    if(t.room==='storage'){
      const room=roomAt(x,y,'storage');
      return room ? describeStorage(room) : ROOM_TYPES.storage.label;
    }
    if(t.room==='throne'){       // the hoard: what lies here, and how much it holds
      const slots=computeStorageSlots('gold').filter(s=>s.hoard), cap=slots.reduce((n,s)=>n+s.cap,0), here=Math.min(cap,state.gold||0);
      return `Thronsaal — der Hort des Dungeon Lords: ${gd(here)} von ${gd(cap)} Gold. Imps bringen Gold hierher oder ins Lager.`;
    }
    if(t.room && ROOM_TYPES[t.room]){
      const def=ROOM_TYPES[t.room];
      if(t.room==='entrance'){
        if(!t.owned) return `${def.label} — muss noch freigegraben und erobert werden.`;
        const entRoom=roomAt(x,y,'entrance');
        const sealed=entRoom && roomWallReinforcement(entRoom)>=0.9;
        return `${def.label} — erobert. ${sealed ? 'Verstärkt: hier abgesetzte Kreaturen verlassen das Dungeon.' : 'Verstärkt die Wände, um Kreaturen fortschicken zu können.'}`;
      }
      if(t.room==='portal') return t.owned ? `${def.label} — erobert!` : `${def.label} — Heimat der Helden. Erobert es, um zu gewinnen.`;
      return `${def.label}${t.queuedRoom ? ' (im Bau)' : ''}`;
    }
    return t.owned ? 'Territorium — von Euch beansprucht.' : 'Höhlenboden — herrenloses Gebiet.';
  }
  return '';
}

function renderForgePanel(room){
  const el=document.getElementById('storagePanel');
  if(!el) return;
  const tier=roomTier(room);
  el.hidden=false;
  el.innerHTML='';
  const title=document.createElement('div');
  title.className='section-title';
  title.textContent = tier===1 ? 'Schmiede (Stufe 1)' : 'Produziere bis';
  el.appendChild(title);

  if(tier===1){
    const hint=document.createElement('div');
    hint.className='batchHint';
    hint.textContent='Ab 9 Kacheln könnt Ihr festlegen, wie viel vorrätig sein soll.';
    el.appendChild(hint);
    return;
  }

  const f=getForge(room);
  const types=[{id:'weapon',label:'Waffen',icon:'🗡️'},{id:'armor',label:'Rüstungen',icon:'🧥'},{id:'shield',label:'Schilde',icon:'🛡️'}];
  types.forEach(t=>{
    const row=document.createElement('div');
    row.className='goodRow';
    const label=document.createElement('span');
    label.style.flex='1';
    label.textContent=`${t.icon} ${t.label} (${forgeStock(room,t.id)})`;
    row.appendChild(label);
    [0,1,2,3].forEach(n=>{
      const b=document.createElement('button');
      b.textContent=String(n);
      b.className='batchBtn'+((f.limits[t.id]||0)===n?' active':'');
      b.style.flex='0 0 22px';
      b.addEventListener('click', ()=>{ f.limits[t.id]=n; renderForgePanel(room); markDirty(); });
      row.appendChild(b);
    });
    el.appendChild(row);
  });

  const hint=document.createElement('div');
  hint.className='batchHint';
  hint.textContent = tier===3
    ? 'Stufe 3: Regale je Station lagern bis zu 3 Stück je Ausrüstungsart.'
    : 'Verstärkt die Wände für Ausrüstungsregale (Stufe 3).';
  el.appendChild(hint);
}

function renderSmelterPanel(room){
  const el=document.getElementById('storagePanel');
  if(!el) return;
  if(!room){ el.hidden=true; el.innerHTML=''; return; }
  el.hidden=false;
  el.innerHTML='';
  const title=document.createElement('div');
  title.className='section-title';
  title.textContent='Charge je Durchgang';
  el.appendChild(title);

  const max=smelterMaxBatch(room);
  const current=smelterBatch(room);
  const row=document.createElement('div');
  row.className='batchRow';
  for(let n=1;n<=3;n++){
    const b=document.createElement('button');
    b.textContent=String(n);
    b.className='batchBtn'+(n===current?' active':'');
    b.disabled = n>max;
    b.title = n>max ? `Erst ab Schmelze-Stufe ${n} verfügbar` : `${n} Erz gleichzeitig verarbeiten`;
    b.addEventListener('click', ()=>{
      getSmelter(room).batchSize=n;
      renderSmelterPanel(room);
      markDirty(); updateUI();
    });
    row.appendChild(b);
  }
  el.appendChild(row);
  const hint=document.createElement('div');
  hint.className='batchHint';
  hint.textContent=`Stufe ${roomTier(room)} erlaubt bis zu ${max}. Größere Chargen brauchen entsprechend mehr Arbeit — und gehen bei Abbruch komplett verloren.`;
  el.appendChild(hint);
}

function renderStoragePanel(room){
  const el=document.getElementById('storagePanel');
  if(!el) return;
  if(!room){ el.hidden=true; el.innerHTML=''; return; }
  el.hidden=false;
  el.innerHTML='';
  const title=document.createElement('div');
  title.className='section-title';
  title.textContent='Lagert hier';
  el.appendChild(title);
  const f=storageFilter(room);
  STORAGE_GOODS.forEach(g=>{
    const row=document.createElement('label');
    row.className='goodRow';
    const cb=document.createElement('input');
    cb.type='checkbox'; cb.checked=!!f[g.id];
    cb.addEventListener('change', ()=>{
      f[g.id]=cb.checked;
      markDirty(); draw();
    });
    row.appendChild(cb);
    row.appendChild(document.createTextNode(`${g.icon} ${g.label}`));
    el.appendChild(row);
  });
}

function highlightRoomAt(t,x,y){
  if(t.type==='floor' && t.room){
    const room=roomAt(x,y,t.room);
    selectedRoomTiles = room ? room.tiles : null;
    if(room && room.type==='storage'){ renderStoragePanel(room); }
    else if(room && room.type==='smelter' && room.tiles.length>=SMELTER_MIN_SIZE){ renderSmelterPanel(room); }
    else if(room && room.type==='forge'){ renderForgePanel(room); }
    else if(room && room.type==='armory'){ renderArmoryPanel(room); }
    else if(room && room.type==='guardpost'){ renderGuardPanel(room); }
    else if(room && room.type==='hatchery'){ renderHatcheryPanel(room); }
    else { renderStoragePanel(null); }
  } else {
    selectedRoomTiles=null;
    renderStoragePanel(null);
  }
}

