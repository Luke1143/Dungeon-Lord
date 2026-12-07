// The figure workshop's items (item-workshop.js, potion-look.js; docs/design.md, "Die Figuren-Werkstatt"): its page opens beside the creatures' from the
// main menu; every kind of object draws, through the game's own code: weapons of every family and quality (parts chosen by hand go into the piece as a
// smith's choice, partsOf gives them back; "as rolled" and a new seed return to the seed's; a make and forms chosen by hand are the piece's, and
// "as rolled" takes them back), shields and armour (their make and forms the same way, every form of an armour's slots), every potion in every pixel height, every
// prop; a carried potion's light flickers while its wearer moves, a jolt stirs it at once, and it calms when the wearer stands; opened during a
// level it changes nothing of the game (its random stream, its ticks); no missing translation.
// Usage: NODE_PATH=$(npm root -g) node tests/workshop.js
const { open, finish }=require('./lib');
(async()=>{
  const { browser, page:p, errs }=await open({ viewport:{ width:1200, height:1000 } });
  let fail='';
  const tab=()=>p.evaluate(()=>SvgOrkViewer.shown?SvgOrkViewer.shown.tab:null);
  const misses0=await p.evaluate(()=>I18N_MISSES.size);
  await p.click('#menuFigures'); await p.waitForTimeout(300);
  if(await tab()!=='kinds') fail+='the workshop did not open on the creatures; ';
  await p.click('#workshopItems'); await p.waitForTimeout(300);
  if(await tab()!=='items'||!await p.$('.itemw')) fail+='the items page did not open; ';

  // every kind of object, every control (in the page: the controls are worked as a player works them, the checks read the workshop's state and what it drew)
  const out=await p.evaluate(async()=>{
    const W=ItemWorkshop.last, root=document.querySelector('.itemw'), st=W.state, out=[];
    const frames=n=>new Promise(r=>{ let i=0; const f=()=>(++i>=n?r():requestAnimationFrame(f)); requestAnimationFrame(f); });
    const q=s=>root.querySelector(s);
    const choose=(id,v)=>{ const e=q('#'+id); if(!e){ out.push('no control '+id); return; } e.value=String(v); e.dispatchEvent(new Event(e.type==='range'?'input':'change',{ bubbles:true })); };
    const type=t=>q(`.itemw-types [data-type="${t}"]`).click();
    const act=(a,of)=>{ const b=q(`[data-act="${a}"]`+(of?`[data-of="${of}"]`:'')); if(b) b.click(); else out.push('no button '+a); };
    const icons=()=>[...q('#iwIcons').querySelectorAll('canvas')].filter(c=>c.width>0&&c.height>0).length;
    const inst=k=>Object.assign({ id:st[k].fam+'_'+st[k].tier, q:st[k].q, s:st[k].s },st[k].mk?{ mk:st[k].mk }:{},st[k].pf?{ pf:st[k].pf }:{});
    // weapons: every family and quality; the wearer holds it
    type('weapon'); await frames(2);
    for(const fam of Object.keys(WEAPON_FAMILIES)){ choose('iw_weapon_fam',fam);
      for(let ti=0;ti<GEAR_TIERS.length;ti++){ choose('iw_weapon_tier',ti); await frames(2);
        const d=W.drawn, at=fam+'/'+GEAR_TIERS[ti].id;
        if(st.weapon.fam!==fam||st.weapon.tier!==GEAR_TIERS[ti].id){ out.push(at+': the controls did not set the weapon'); continue; }
        if(!instDef(inst('weapon'))) out.push(at+': no such item');
        if(!(d.big>0)) out.push(at+': the weapon drew nothing'); if(!(d.fig>0)) out.push(at+': no wearer drawn');
        if(icons()<5) out.push(at+': not every icon size'); } }
    // its parts, chosen like a smith (into pp), and back to the seed's
    choose('iw_weapon_fam','sword'); choose('iw_weapon_tier',1); await frames(1);
    const info=TOOLGEN.parts(WEAPON_SPRITE.sword), seedParts=partsOf(inst('weapon'));
    for(let h=0;h<info.heads.length;h++){ choose('iw_weapon_head',h); await frames(1);
      const pp=st.weapon.pp, got=partsOf(Object.assign(inst('weapon'),{ pp }));
      if(!pp||pp.head!==h||got.head!==h) out.push('sword head '+h+' was not chosen ('+JSON.stringify(pp)+')');
      if(got.len!==seedParts.len&&h===0) out.push('choosing the head changed the length'); }
    choose('iw_weapon_len',info.lensAll-1); choose('iw_weapon_shaft','iron'); choose('iw_weapon_pommel',2); choose('iw_weapon_mat','schwarz'); await frames(2);
    { const got=partsOf(Object.assign(inst('weapon'),{ pp:st.weapon.pp }));
      if(got.len!==info.lensAll-1||got.shaft!=='iron'||got.pommel!==2||got.mat!=='schwarz') out.push('the chosen parts are not the piece\'s: '+JSON.stringify(got));
      if(!(W.drawn.big>0)) out.push('the chosen sword drew nothing'); }
    act('rolled'); await frames(1);
    if(st.weapon.pp) out.push('"as rolled" kept the chosen parts');
    if(JSON.stringify(partsOf(inst('weapon')))!==JSON.stringify(seedParts)) out.push('"as rolled" did not return to the seed\'s parts');
    choose('iw_weapon_head',info.heads.length-1); choose('iw_weapon_s',4242); await frames(1);
    if(st.weapon.pp||st.weapon.s!==4242) out.push('a new seed kept the chosen parts');
    // its make and forms, chosen by hand (into pf, gear-forms.js), and back to the rolled ones
    choose('iw_weapon_mk','elf'); choose('iw_weapon_f_blade','saege'); choose('iw_weapon_f_guard','dornen'); await frames(2);
    { const f=gearLookOf({ id:st.weapon.fam+'_'+st.weapon.tier, q:st.weapon.q, s:st.weapon.s, mk:st.weapon.mk, pf:st.weapon.pf }).forms;
      if(st.weapon.mk!=='elf'||!f||f.style!=='elf'||f.blade!=='saege'||f.guard!=='dornen') out.push('the chosen make and forms are not the piece\'s: '+JSON.stringify(f));
      if(!(W.drawn.big>0)) out.push('the sword of chosen forms drew nothing'); }
    act('rolled'); await frames(1);
    if(st.weapon.pf) out.push('"as rolled" kept the chosen forms');
    act('two'); act('swing'); act('dark'); act('look'); choose('iw_motion','run'); choose('iw_yaw',5); await frames(3);
    if(!(W.drawn.fig>0)) out.push('two weapons, striking, in the dark: no wearer drawn');
    act('two'); act('swing'); act('dark'); choose('iw_motion','walk');
    // shields
    type('shield'); act('on','shield'); await frames(1);
    for(const fam of Object.keys(SHIELD_FAMILIES)){ choose('iw_shield_fam',fam); choose('iw_shield_tier',3); await frames(2);
      if(!(W.drawn.big>0)) out.push('shield '+fam+' drew nothing'); if(!(W.drawn.fig>0)) out.push('shield '+fam+': no wearer drawn'); if(icons()<5) out.push('shield '+fam+': not every icon size'); }
    // its make and forms, chosen by hand (into pf, gear-forms.js), and back to the rolled ones
    choose('iw_shield_fam','kite'); choose('iw_shield_mk','undead'); choose('iw_shield_f_kshape','mandel'); choose('iw_shield_f_cover','bemalt'); choose('iw_shield_f_division','schraegkreuz'); await frames(2);
    { const f=gearLookOf({ id:st.shield.fam+'_'+st.shield.tier, q:st.shield.q, s:st.shield.s, mk:st.shield.mk, pf:st.shield.pf }).forms;
      if(st.shield.mk!=='undead'||!f||f.style!=='undead'||f.kshape!=='mandel'||f.cover!=='bemalt'||f.division!=='schraegkreuz') out.push('the chosen make and forms are not the shield\'s: '+JSON.stringify(f));
      if(!(W.drawn.big>0)) out.push('the shield of chosen forms drew nothing'); }
    act('rolled','shield'); await frames(1);
    if(st.shield.pf) out.push('"as rolled" kept the shield\'s chosen forms');
    // armour: every kind with every form of each of its slots chosen by hand (into pf, gear-forms.js), on the wearer as in the game, and back to the rolled ones
    type('armor'); await frames(1);
    for(const fam of Object.keys(ARMOR_FAMILIES)){ choose('iw_armor_fam',fam); await frames(1);
      if(!(W.drawn.big>0)) out.push('armour '+fam+' drew nothing'); if(!(W.drawn.fig>0)) out.push('armour '+fam+': no wearer drawn'); if(icons()<5) out.push('armour '+fam+': not every icon size');
      for(const slot of GearForms.SLOTS[fam]) for(const [id] of GearForms.OPTS[slot]){ choose('iw_armor_f_'+slot,id); await frames(1);       // (by hand even those its kind never rolls)
        const look=equipLook({ kind:'ork', inventory:[inst('armor')] });
        if(!look||!look.aforms||look.aforms[slot]!==id) out.push('armour '+fam+': '+slot+' '+id+' chosen, the wearer has '+(look&&look.aforms&&look.aforms[slot]));
        if(!(W.drawn.fig>0)) out.push('armour '+fam+' with '+slot+' '+id+': no wearer drawn'); }
      act('rolled','armor'); await frames(1); if(st.armor.pf) out.push('"as rolled" kept the armour\'s chosen forms'); }
    choose('iw_armor_mk','dwarf'); choose('iw_armor_f_helm','maske'); await frames(1);
    { const f=gearLookOf(inst('armor')).forms; if(st.armor.mk!=='dwarf'||!f||f.style!=='dwarf'||f.helm!=='maske') out.push('the chosen make and helm are not the armour\'s: '+JSON.stringify(f)); }
    act('rolled','armor'); await frames(1);
    // the wearers: every kind that wears gear
    const wearers=[...q('#iw_wearer').options].map(o=>o.value);
    if(wearers.length<3) out.push('only '+wearers.length+' wearers to choose');
    for(const k of wearers){ choose('iw_wearer',k); await frames(2); if(!(W.drawn.fig>0)) out.push('wearer '+k+' was not drawn'); }
    choose('iw_wearer','ork');
    // potions: every kind in every pixel height, every fill
    type('potion'); await frames(2);
    if(!st.potion.on) out.push('the first look at a potion did not give it to the wearer');
    for(const kind of PotionLook.ORDER){ choose('iw_potion_kind',kind);
      for(const o of q('#iw_potion_px').options){ choose('iw_potion_px',o.value); await frames(1);
        const P=PotionLook.pixels(kind,+o.value,st.potion.fill);
        if(!(W.drawn.big>0)) out.push('potion '+kind+' at '+o.value+' px drew nothing');
        if(P.px.some(([x,y])=>x<0||y<0||x>=P.w||y>=P.h)) out.push('potion '+kind+' at '+o.value+' px reaches out of its picture');
        if(P.w%2) out.push('potion '+kind+' at '+o.value+' px is not of an even width'); }
      const fixed=['#161a22','#3c4856','#050507','#1c1c24','#e6f4ff','#5c5c6e','#5a3820','#8a5a34','#b07a4a','#6a6a78','#3a3a46','#4a3622'];       // (glass, cork, collar, fuse: the empty inside is rgba)
      const liquid=f=>PotionLook.pixels(kind,32,f).px.filter(([,,c])=>c[0]==='#'&&!fixed.includes(c)).length;
      if(!(liquid(1)>liquid(0.25))) out.push('potion '+kind+': a full bottle holds no more liquid than a quarter full one');
      if(!(W.drawn.fig>0&&W.drawn.bottle>0)) out.push('potion '+kind+': the wearer carries no bottle'); }
    choose('iw_potion_fill',0); await frames(1); choose('iw_potion_fill',100); choose('iw_potion_glow',200); await frames(1);
    // the light: calm while the wearer stands, flickering while it runs, stirred at once by a jolt
    const sample=async n=>{ let lo=9, hi=0, u=0; for(let i=0;i<n;i++){ await frames(1); const L=PotionLook.light(W.unrest,st.potion.kind); lo=Math.min(lo,L.k); hi=Math.max(hi,L.k); u=Math.max(u,W.unrest.u); } return { spread:hi-lo, u }; };
    choose('iw_motion','stand'); await new Promise(r=>setTimeout(r,2500));
    const calm=await sample(40);
    choose('iw_motion','run'); const run=await sample(150);
    choose('iw_motion','stand'); await new Promise(r=>setTimeout(r,3500));
    const calmAgain=await sample(40);
    act('jolt'); await frames(1); const jolted=W.unrest.u;
    if(calm.spread>0.16||calm.u>0.1) out.push('the light of a standing wearer\'s potion is not calm: spread '+calm.spread.toFixed(2)+', unrest '+calm.u.toFixed(2));
    if(run.spread<0.25||run.u<0.5) out.push('the light of a running wearer\'s potion does not flicker: spread '+run.spread.toFixed(2)+', unrest '+run.u.toFixed(2));
    if(calmAgain.spread>0.16||calmAgain.u>0.1) out.push('the light did not calm when the wearer stopped: spread '+calmAgain.spread.toFixed(2)+', unrest '+calmAgain.u.toFixed(2));
    if(jolted<0.6) out.push('a jolt did not stir the potion: unrest '+jolted.toFixed(2));
    if(!/\d+ %/.test(q('#iwLive').textContent)) out.push('the light is not shown in numbers');
    // the props: every one in the list
    type('prop'); await frames(1);
    if(!q('#iwFigPane').hidden) out.push('a prop has a wearer');
    for(const o of q('#iw_prop_key').options){ choose('iw_prop_key',o.value); await frames(1); if(!(W.drawn.big>0)) out.push('prop '+o.value+' drew nothing'); if(icons()<4) out.push('prop '+o.value+': not every frame'); }
    // everything rolled at once, a few times
    for(let i=0;i<4;i++){ q('#iwRollAll').click(); for(const t of ['weapon','shield','armor','potion']){ type(t); await frames(1); if(!(W.drawn.big>0)) out.push('rolled '+t+' drew nothing'); } }
    return { problems:out.join('; '), info:W.info.split('\n')[0] };
  });
  if(out.problems) fail+=out.problems+'; ';
  console.log('  last rolled: '+out.info);
  // the creatures' page again, and closed with Escape
  await p.click('#workshopKinds'); await p.waitForTimeout(200);
  if(await tab()!=='kinds') fail+='the creatures\' page did not come back; ';
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  if(await p.$('#figureWorkshop')) fail+='Escape did not close the workshop; ';

  // opened during a level (from the options), it changes nothing of the game
  await p.click('#menuNew'); await p.waitForTimeout(800);
  await p.evaluate(()=>{ const n=world.nodes.find(n=>n.col===0)||world.nodes[0]; startLevel(n.id); setSpeed(0); }); await p.waitForTimeout(1500);
  const game=()=>p.evaluate(()=>JSON.stringify([state.rng,state.tickCount,state.creatures.map(c=>[c.id,c.x,c.y,c.hp])]));
  const before=await game();
  await p.evaluate(async()=>{ SvgOrkViewer.overlay('items'); const root=document.querySelector('.itemw'), wait=ms=>new Promise(r=>setTimeout(r,ms));
    for(const t of ['weapon','shield','armor','potion','prop']){ root.querySelector(`.itemw-types [data-type="${t}"]`).click(); await wait(150); root.querySelector('#iwRollAll').click(); await wait(150); } });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  if(await game()!==before) fail+='the workshop changed the level (its random stream, ticks or creatures); ';

  const misses=await p.evaluate(n=>[...I18N_MISSES].slice(n),misses0);
  if(misses.length) fail+='missing translations: '+misses.slice(0,8).join(' | ')+'; ';
  await browser.close(); finish('workshop (the items of the figure workshop)',errs,fail);
})();
