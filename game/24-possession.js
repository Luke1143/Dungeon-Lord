// Dungeon Lord, the level game: possession and the first-person view.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Besessenheit =====
// Der Spieler steuert eine Kreatur direkt. Er benutzt exakt dieselben Mittel
// as the AI: movement is interact, work is interact.
let fpPose=null;
// what the possessed body holds, as pieces (chosen as equipLook chooses): its weapon, a second one in the off hand, its shield
function heldGear(c){
  const h={}; wornItems(c).forEach(inst=>{ const d=instDef(inst); if(!d) return;
    if(d.type==='weapon'&&h.weapon&&!h.weapon2&&isDualWeapon(d)) h.weapon2=inst; else if(d.type==='weapon'&&!h.weapon) h.weapon=inst; else if(d.type==='shield'&&!h.shield) h.shield=inst; });
  return h;
}
// the pictures in the hand: each piece as the figures draw it (user, December 2026: "alles sollte überall gleich aussehen"; itemPicture, ui-panel.js), as big as
// the legacy pixels were (a weapon as long as its pixel sprite, k a pixel; a shield as tall); the legacy pixels where there is no picture
const FP_PX=128, FP_SHIELD_H={ tower:0.7, kite:0.56, buckler:0.42 };
const fpWeapon=inst=>{ const cv=inst&&typeof itemPicture==='function'?itemPicture(inst,FP_PX,'up'):null; if(!cv||!cv._grip) return null;
  const L=gearLookOf(inst), wp=L&&TOOLGEN.weapon(L.sprite,L.parts); let y0=99, y1=-99; if(wp) wp.px.forEach(([,y])=>{ y0=Math.min(y0,y); y1=Math.max(y1,y); });
  return { cv, cells:y1>=y0?y1-y0+1:16 }; };
// the viewmodel: what the possessed body holds (weapon, otherwise a fist), drawn big at the lower right and swung by the same poses as in the world
function drawFpHand(c){
  const cv=document.getElementById('fpHand'), host=document.getElementById('viewport');
  const W=host.clientWidth, H=host.clientHeight;
  if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  const g=cv.getContext('2d'); g.clearRect(0,0,W,H);
  const eqf=equipLook(c), held=heldGear(c), wR=fpWeapon(held.weapon)||toolCanvas(eqf&&eqf.weapon), wL=eqf&&eqf.weapon2?(fpWeapon(held.weapon2)||toolCanvas(eqf.weapon2)):null;
  const idle=Object.assign(poseOf('tap',0),{ anim:{ verb:'idle' }, p:0 }), pose=fpPose||idle;
  const moving=keysDown['w']||keysDown['a']||keysDown['s']||keysDown['d'];
  const bob=fpPose?0:(moving?Math.sin(Date.now()/130)*0.02:Math.sin(Date.now()/600)*0.006);
  const k=H/15, leftStrikes=!!(wL&&c.lastHand);
  const drawHand=(cvs,x,ps,mirror)=>{
    if(!cvs) return;
    g.save(); g.imageSmoothingEnabled=false;
    g.translate(x+(mirror?-1:1)*ps.ox*H*0.7, H*(1.02+bob)-ps.oy*H*0.6); if(mirror) g.scale(-1,1); g.rotate(ps.angle);
    if(ps.held&&cvs.cv){ const s=cvs.cells*k/cvs.cv._tall; g.imageSmoothingEnabled=true; g.drawImage(cvs.cv, -cvs.cv._grip[0]*s, -cvs.cv._grip[1]*s, cvs.cv.width*s, cvs.cv.height*s); g.imageSmoothingEnabled=false; }       // (the grip in the hand)
    else if(ps.held) g.drawImage(cvs, -TOOL_S/2*k, -(TOOL_S-1)*k, TOOL_S*k, TOOL_S*k);
    const al=(ps===pose&&fpPose)?slashAlpha(ps):0;
    if(al>0.02){ g.globalAlpha=al*0.55; const sk=k*1.05; g.drawImage(slashCanvas(ps.anim.tint), -TOOL_S/2*sk, -(TOOL_S-1)*sk, TOOL_S*sk, TOOL_S*sk); }
    g.restore();
  };
  drawHand(wR, W*0.74, leftStrikes?idle:pose, false);
  if(wL) drawHand(wL, W*0.26, leftStrikes?pose:idle, true);
  // the left hand: the shield, seen from behind as its carrier sees it (its planks, the straps, the grip; user, December 2026), tilted a little towards the middle
  const sp=held.shield&&typeof itemPicture==='function'?itemPicture(held.shield,FP_PX,'back'):null, sc=!sp&&eqf&&eqf.shield?shieldCanvas(eqf.shield,eqf.smat):null;
  if(sp){ const sz=H*(FP_SHIELD_H[(instDef(held.shield)||{}).family]||0.56); g.save(); g.imageSmoothingEnabled=true; g.translate(W*0.2, H*(0.95+bob*0.6)); g.rotate(0.1); g.drawImage(sp, -sz/2, -sz, sz, sz); g.restore(); }
  else if(sc){ const ks=H/15; g.save(); g.imageSmoothingEnabled=false; g.translate(W*0.2, H*(0.95+bob*0.6)); g.rotate(0.1); g.drawImage(sc, -sc.width/2*ks, -sc.height*ks, sc.width*ks, sc.height*ks); g.restore(); }
}
function fpActive(){ return !!possessed && view3dOn && View3D.ready; }
// the cardinal direction a yaw angle points to (the game moves on tiles)
function fpAxis(yaw){ const fx=Math.cos(yaw), fy=Math.sin(yaw); return Math.abs(fx)>Math.abs(fy) ? { x:Math.sign(fx), y:0 } : { x:0, y:Math.sign(fy) }; }
// Smooth first-person movement: the possessed body has a float position (fx,fy = centre in tile units); the grid only sees the tile it stands on.
const FP_RADIUS=0.28, FP_SPEED=2.4, FP_REACH=1.35;
const FP_ACTION_LABEL={ dig:'Graben', claim:'Erobern', reinforce:'Verstärken', build:'Bauen', bridge:'Brücke bauen', pull:'Ziehen' };
function fpSolid(x,y){
  const tx=Math.floor(x), ty=Math.floor(y);
  if(tx<0||ty<0||tx>=WORLD_COLS||ty>=WORLD_ROWS) return true;
  const t=state.grid[ty][tx]; return !(t.type==='floor'||t.type==='water');
}
function fpBlocked(c,x,y){
  if(fpSolid(x-FP_RADIUS,y-FP_RADIUS)||fpSolid(x+FP_RADIUS,y-FP_RADIUS)||fpSolid(x-FP_RADIUS,y+FP_RADIUS)||fpSolid(x+FP_RADIUS,y+FP_RADIUS)) return true;
  return false;       // other bodies do not block (user, December 2026: no collision with creatures in first person)
}
function fpMove(dt){
  const c=possessed; if(!fpActive()||!state||gameSpeed===0||c.stunTicks>0) return;
  if(c.fx===undefined || Math.floor(c.fx)!==c.x || Math.floor(c.fy)!==c.y){ c.fx=c.x+0.5; c.fy=c.y+0.5; }
  const f={ x:Math.cos(c.fpYaw), y:Math.sin(c.fpYaw) }, r={ x:-f.y, y:f.x };
  let mx=0, my=0;
  if(keysDown['w']){ mx+=f.x; my+=f.y; } if(keysDown['s']){ mx-=f.x; my-=f.y; }
  if(keysDown['d']){ mx+=r.x; my+=r.y; } if(keysDown['a']){ mx-=r.x; my-=r.y; }
  const len=Math.hypot(mx,my), ox0=c.fx, oy0=c.fy;
  if(len>0.001){
    const sp=FP_SPEED*Math.max(0.6,Math.min(2,statSpeed(c)))*(c.hasteTicks>0?1.6:1)*Math.min(gameSpeed,2)*dt/len;
    const nx=c.fx+mx*sp; if(!fpBlocked(c,nx,c.fy)) c.fx=nx;
    const ny=c.fy+my*sp; if(!fpBlocked(c,c.fx,ny)) c.fy=ny;
    c.x=Math.floor(c.fx); c.y=Math.floor(c.fy); c.path=[]; c.possessTarget=null;
    c.stepDist=(c.stepDist||0)+Math.hypot(c.fx-ox0,c.fy-oy0);
    if(c.stepDist>0.62){ c.stepDist=0; if(typeof SFX!=='undefined') SFX.play('step'); }
  }
  c.renderX=c.fx-0.5; c.renderY=c.fy-0.5;
}
// what the crosshair is on: a hostile in a narrow cone in front, otherwise a workable tile within arm's length
function fpPickTarget(c){
  if(c.fx===undefined) return null;
  const dx=Math.cos(c.fpYaw), dy=Math.sin(c.fpYaw);
  let foe=null, best=0.35;
  for(const o of state.creatures.concat(state.imps)){
    if(o===c||o.held||o.unconscious||!areHostile(c,o)) continue;
    const ox=rx(o)+0.5-c.fx, oy=ry(o)+0.5-c.fy, d=Math.hypot(ox,oy);
    if(d>FP_REACH||d<0.01) continue;
    const cos=(ox*dx+oy*dy)/d; if(cos>best){ best=cos; foe=o; }
  }
  if(foe) return { foe };
  let tile=null; best=0.3;
  for(const [nx,ny] of [[c.x,c.y]].concat(neighbors(c.x,c.y))){
    const rec=recipeFor(c,nx,ny); if(!rec) continue;
    const ox=nx+0.5-c.fx, oy=ny+0.5-c.fy, d=Math.hypot(ox,oy);
    if(d>FP_REACH) continue;
    const cos=d<0.2?1:(ox*dx+oy*dy)/d; if(cos>best){ best=cos; tile={ x:nx, y:ny, rec }; }
  }
  return tile?{ tile }:null;
}
// one step of the held primary button: hit the target or work the tile
function fpActStep(c){
  if(c.stunTicks>0) return;
  const tg=fpPickTarget(c);
  if(!tg){ c.verb='attack'; c.actTarget=null; if(!c.aim || state.tickCount-(c.aimTick||0)>14){ const a=fpAxis(c.fpYaw), sp=strikeSpec(c); c.aimTick=state.tickCount; c.aim={ x:c.x+a.x*Math.max(1,sp.reach), y:c.y+a.y*Math.max(1,sp.reach) }; } if(!windup(c)) return; doStrike(c,strikeSpec(c),c.aim); c.aim=null; return; }   // the weapon may always be swung: a blow into the air still covers its tiles   // the weapon may always be swung, a blow into the air feels like one
  if(tg.foe){ c.state='fighting'; c.verb='attack'; c.actTarget={ x:tg.foe.x, y:tg.foe.y }; if(!c.aim || state.tickCount-(c.aimTick||0)>14){ c.aim={ x:tg.foe.x, y:tg.foe.y }; c.aimTick=state.tickCount; } if(!windup(c)) return; doStrike(c,strikeSpec(c),c.aim); c.aim=null; return; }
  interact(c, tg.tile.x, tg.tile.y);
}
// the first-person bar: the learned abilities on keys 2 to 6, with their cooldowns (rebuilt only when the list changes)
let fpAbilSig='';
function fpAbilityIds(c){ return knownAbilities(c).filter(id=>!ABILITIES[id].passive).slice(0,5); }
function renderFpAbilities(c){
  const ids=fpAbilityIds(c), sig=c.id+'|'+ids.join(',')+'|'+((c.level||1));
  const box=document.getElementById('fpSlots'); if(!box) return;
  if(sig!==fpAbilSig){
    fpAbilSig=sig;
    box.innerHTML='<div class="fpSlot" id="fpSlot1"><span class="k">LMB</span><span class="ic">⚔️</span><span class="n">Zuschlagen</span><i class="cd" id="fpAtkCd"></i></div>'
      + ids.map((id,i)=>`<div class="fpSlot" id="fpAb${i}"><span class="k">${i+2}</span><span class="ic">${ABILITIES[id].icon}</span><span class="n">${ABILITIES[id].name}</span><i class="cd" id="fpAbCd${i}"></i></div>`).join('')
      + '<div class="fpSlot" id="fpSlot3"><span class="k">Esc</span><span class="ic">🚪</span><span class="n">Verlassen</span></div>';
  }
  { const acd=document.getElementById('fpAtkCd');   // the basic attack cools down like any skill: the time a blow takes with the weapon in hand
    if(acd){ const total=SWING_COST*swingFactorOf(c)/Math.max(0.3,statTempo(c))*TICK_MS/Math.max(1,gameSpeed), left=1-(Date.now()-(c.lastSwingAt||0))/Math.max(1,total); acd.style.height=(left>0&&left<1?Math.round(left*100):0)+'%'; } }
  ids.forEach((id,i)=>{ const cd=document.getElementById('fpAbCd'+i); if(cd) cd.style.height=(abilityCd(c,id)>0?100*abilityCd(c,id)/abilityCdMax(c,id):0)+'%'; });
}
function fpUseAbility(i){
  const c=possessed; if(!c) return;
  const id=fpAbilityIds(c)[i]; if(!id) return;
  const ctx=abilityAim(c,id);
  if(!useAbility(c,id,ctx)) setInspect(`${ABILITIES[id].name} ist noch nicht bereit oder findet kein Ziel.`);
}
function updateFpHud(){
  const c=possessed, hud=document.getElementById('fpHud'); if(!hud) return;
  const on=fpActive(); hud.hidden=!on; document.body.classList.toggle('fp', on);
  if(!on) return;
  const set=(id,v)=>{ document.getElementById(id).style.height=v+'%'; };
  document.getElementById('fpName').textContent=actorLabel(c); document.getElementById('fpLevel').textContent='Stufe '+(c.level||1);
  const lv=c.level||1, lo=xpForLevel(lv), hi=lv>=MAX_LEVEL?lo+1:xpForLevel(lv+1);
  document.getElementById('fpXpFill').style.width=Math.max(0,Math.min(100,100*((c.xp||0)-lo)/Math.max(1,hi-lo)))+'%';
  set('fpHpFill', Math.max(0,100*c.hp/c.maxHp)); document.getElementById('fpHpText').textContent=Math.ceil(c.hp)+'/'+c.maxHp;
  const en=staminaOf(c); set('fpEnFill', en); document.getElementById('fpEnText').textContent=Math.round(en);
  renderFpAbilities(c);
  drawFpHand(c);
  const tg=fpPickTarget(c);
  document.getElementById('fpTarget').textContent = !tg ? '' : tg.foe ? `${actorLabel(tg.foe)} · ${Math.ceil(tg.foe.hp)}/${tg.foe.maxHp}` : (FP_ACTION_LABEL[tg.tile.rec.id]||'');
}
function startPossession(c){
  possessed=c;
  c.fpYaw=c.fpYaw===undefined?-Math.PI/2:c.fpYaw;
  if(!view3dOn){ fpRestore2d=true; setView3d(true); }
  possessMode=false;
  document.getElementById('possessBtn').classList.add('active');
  c.possessed=true;
  jumpCameraTo(c.x, c.y);
  logEvent(`Ihr fahrt in ${actorLabel(c)} und seht durch ihre Augen.`, c.x, c.y);
  setInspect(`Besessenheit: ${actorLabel(c)}\nWASD bewegt · Klick auf ein Feld = Interact · Esc beendet.`);
  updateUI();
}

function endPossession(){
  fpHeld=false;
  try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){ /* no pointer lock to give back */ }
  if(possessed){
    possessed.possessed=false;
    logEvent(`Ihr verlasst ${actorLabel(possessed)}.`, possessed.x, possessed.y);
    possessed=null;
  }
  possessMode=false;
  const btn=document.getElementById('possessBtn');
  if(btn) btn.classList.remove('active');
  View3D.setFirstPerson(null); updateFpHud();
  if(fpRestore2d){ fpRestore2d=false; setView3d(false); }
  setInspect('Besessenheit beendet.');
  updateUI();
}

// A possessed creature follows the player, not its AI.
// But it keeps its needs, its chance to hit and all its values.
function isPossessed(c){ return possessed===c; }

// The player aims at a tile: walk there or interact
function possessedCommand(x,y){
  const c=possessed;
  if(!c) return;
  const dist=Math.abs(c.x-x)+Math.abs(c.y-y);
  const rec=recipeFor(c, x, y);

  if(rec && dist<=rec.range){
    const res=interact(c, x, y);
    if(res==='miss') setInspect(`${actorLabel(c)} holt aus...`);
    else if(res==='done') setInspect('Geschafft.');
    else if(res===null) setInspect('Hier gibt es nichts zu tun.');
    draw(); updateUI(); markDirty();
    return;
  }

  // Out of reach or no recipe: walk there
  const dest=bfsFind(c.x, c.y, (tx,ty)=> tx===x && ty===y);
  if(dest){
    c.path=dest.path;
    c.possessTarget={x,y};
    setInspect(rec ? 'Unterwegs...' : describeTile(state.grid[y][x], x, y));
  } else {
    // Ziel selbst unbegehbar: davor stellen und dort interagieren
    const beside=bfsFind(c.x, c.y, (tx,ty)=> Math.abs(tx-x)+Math.abs(ty-y)===1);
    if(beside){ c.path=beside.path; c.possessTarget={x,y}; setInspect('Unterwegs...'); }
    else setInspect('Dorthin führt kein Weg.');
  }
  draw(); updateUI();
}

// Called instead of the AI while the creature is possessed
function tickPossessed(c){
  if(c.unconscious||c.removed||c.dead){ endPossession(); return; }       // a creature that has fallen cannot be steered on
  // Needs go on, but the player keeps control
  if(c.needsFood){
    c.hungerTick=(c.hungerTick||0)+1;
    if(c.hungerTick>=HUNGER_DECAY_INTERVAL){ c.hungerTick=0; c.hunger=Math.max(0,c.hunger-1); }
  }
  c.energyTick=(c.energyTick||0)+1;
  if(c.energyTick>=ENERGY_DECAY_INTERVAL&&Number.isFinite(c.energy)){ c.energyTick=0; c.energy=Math.max(0,c.energy-1); }       // (an imp has no energy to lose)
  if(c.hasteCooldown>0) c.hasteCooldown--;
  if(c.hasteTicks>0) c.hasteTicks--;
  if(fpHeld && fpActive() && !(c.path&&c.path.length)) fpActStep(c);

  if(c.path && c.path.length){
    stepAlong(c);
    if(c.hasteTicks>0 && c.path.length) stepAlong(c);
    // Am Ziel angekommen? Dann ausfuehren, was dort zu tun ist.
    if(!c.path.length && c.possessTarget){
      const t=c.possessTarget;
      const rec=recipeFor(c, t.x, t.y);
      if(rec && Math.abs(c.x-t.x)+Math.abs(c.y-t.y)<=rec.range) interact(c, t.x, t.y);
      c.possessTarget=null;
    }
    return;
  }
  // Stands still with a lasting target in reach: work on
  if(c.possessTarget){
    const t=c.possessTarget;
    const rec=recipeFor(c, t.x, t.y);
    if(rec && Math.abs(c.x-t.x)+Math.abs(c.y-t.y)<=rec.range){
      const res=interact(c, t.x, t.y);
      if(res==='done' || res===null) c.possessTarget=null;
    } else {
      c.possessTarget=null;
    }
  }
}

