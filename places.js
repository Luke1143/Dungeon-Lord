// Place recipes (design: docs/design.md, "Orte: Rezepte aus Eigenschaften"): a place on the campaign map is built from traits on seven axes. The biome and its modifiers make the
// level's map, the civilisation level and its modifiers the enemy's starting works, the forces (from the world's hero power) and their modifier what comes
// through the portal, a special or legendary modifier a particular situation. The portal is always the win.
// Every trait is a table entry: label, text, weight (how often it is rolled), excludes (traits it cannot go with), see (when the player learns of it:
// always / scouted / enter), gen (terrain numbers for the level generator, added up), keep (what it does to the enemy's keep), ready (whether it works yet:
// only ready traits are rolled, so the player never meets a trait that does nothing). New traits are new rows.
const PLACES=(()=>{
  const BIOMES={
    grassland:{ label:'Grasland', text:'Weicher Boden, wenig Gold und Erz.', gen:{ goldVeins:-2, oreVeins:-2 }, ready:true },
    mountain: { label:'Berg', text:'Viele Ressourcen: Gold, Erz, Edelsteine, große Höhlen, viel Baufläche.', gen:{ goldVeins:3, oreVeins:3, caveDensity:0.03, bedrock:-1 }, ready:true },
    forest:   { label:'Wald', text:'Unebenes Gelände mit viel Grundfels; in den Höhlen hausen neutrale Bestien.', gen:{ bedrock:3 }, beasts:{ n:[3,5], kinds:['spider','spider','lizard','hound'] }, ready:true },       // (roots and mushroom caves come later)
    lake:     { label:'See', text:'Viel Wasser.', gen:{ lakes:[2,3] }, ready:true },
    swamp:    { label:'Sumpf', text:'Viel stehendes Wasser.', gen:{ lakes:[1,2], rivers:[1,1] }, ready:true },       // (mud instead of water comes later)
    volcano:  { label:'Vulkan', text:'Lava; Dämonen und Brut fühlen sich wohl.', gen:{ lava:[3,5] }, ready:true },
    desert:   { label:'Wüste', text:'Sand rieselt in Gänge, die nicht verstärkt sind.', ready:false },
    underworld:{ label:'Unterreich', text:'Riesige Höhlen voller neutraler Bestien.', gen:{ caveDensity:0.06 }, beasts:{ n:[6,9], kinds:['spider','beetle','hound','lizard','spider'] }, ready:true }
  };
  const BIOME_MODS={
    frozen:  { label:'gefroren', text:'Eis statt Wasser.', excludes:['volcano'], ready:false },
    magic:   { label:'magisch', text:'Magische Kreaturen auf der Karte kämpfen für die Guten; versteckte Artefakte und Räume.', ready:false },
    holy:    { label:'heilig', text:'Ein Tempel des Guten mit einem mächtigen Artefakt; wer ihn erobert, verflucht dieses Gebiet und die umliegenden.', excludes:['cursed'], ready:false },
    cursed:  { label:'verflucht', text:'Was stirbt, steht als neutraler Untoter wieder auf und greift jeden an, wenn es nicht rechtzeitig begraben oder fortgetragen wird.', excludes:['holy'], ready:true },
    ancient: { label:'uralt', text:'Alte Hallen mit Gold und Relikten im Fels, dafür weniger natürliche Ressourcen.', gen:{ ruins:[2,3], goldVeins:-2, oreVeins:-2 }, weight:1, ready:true },
    river:   { label:'Fluss', text:'Flüsse ziehen sich durch die Karte; ohne Brücken kommt man nicht weit.', gen:{ rivers:[2,3] }, excludes:['lake'], weight:1, ready:true }
  };
  const CIVS={
    abandoned:  { label:'verlassen', text:'Neutrale Gebäude mit wenig Gold, keine Einheiten.', keep:{ builder:false, total:0, workers:0 }, gen:{ ruins:[1,2] }, ready:true },
    uninhabited:{ label:'unbewohnt', text:'Keine Bauten der Gegner, nur das Portal.', keep:{ builder:false, workers:0 }, ready:true },
    village:    { label:'Dorf', text:'Die Gegner bauen ihr eigenes Dungeon, sie beginnen mit wenig.', ready:true },
    settlement: { label:'Siedlung', text:'Einige Räume stehen schon, eine trainierte Besatzung wartet.', keep:{ prebuilt:2, garrison:3 }, ready:true },
    tower:      { label:'Zauberturm', text:'Ein mächtiger Zauberer beschwört Kreaturen; gute Beute.', ready:false },
    fortress:   { label:'Festung', text:'Vorgebaut, mit verstärkten Mauern, Veteranen, einer Schatzkammer voller Gold und dem Burgherrn am Portal.', keep:{ prebuilt:99, garrison:5, veterans:1, walls:true, treasury:true, lord:true }, ready:true },
    keep:       { label:'Bergfried', text:'Verstärkte Mauern um alles, das Portal ganz innen, ein Boss.', keep:{ walls:true }, ready:true },       // (rings of walls and gatehouses come later)
    special:    { label:'besonderer Ort', text:'Ein Ort aus den Sagen, mit eigenem Herrn.', ready:true }
  };
  const CIV_MODS={
    library:{ label:'Mystische Bibliothek', text:'Irgendwo eine Bibliothek voller Wissensbücher.', site:{ size:[5,3], books:4 }, ready:true },
    noble:  { label:'Adelshaus', text:'Die Gegner haben mehr Gold und einen besonderen Helden.', keep:{ gold:8, noble:true }, ready:true },
    armory: { label:'Waffenkammer', text:'Die Gegner haben mehr Ausrüstung; eine verteidigte Rüstkammer mit Beute.', keep:{ gearUp:1 }, site:{ size:[4,3], gear:4, guards:{ n:[2,3], kinds:['barbarian','knight'] } }, ready:true },
    dungeon:{ label:'Kerker', text:'Ein bewachtes Gefängnis mit gefangenen Kreaturen eurer Seite.', site:{ size:[5,3], prisoners:{ n:[2,3], kinds:['ork','goblin','darkelf','troll'] }, guards:{ n:[2,2], kinds:['barbarian'] } }, ready:true },
    crypt:  { label:'Alte Krypta', text:'Versteckte Räume mit Artefakten, Ausrüstung und Gold.', site:{ size:[4,4], gold:12, gear:1, relic:true, guards:{ n:[2,4], kinds:['skeleton','zombie','ghost'] } }, ready:true }
  };
  // the forces follow the world's hero power (the size of the pool), not the dice: taking the good side's economy apart still pays
  const FORCES={
    none:  { label:'keine Streitkräfte', text:'Niemand kommt durch das Portal nach.', keep:{ total:0 } },
    levy:  { label:'kleines Aufgebot', text:'Zuerst nur Arbeiter, später ein paar Leute ohne Ausbildung und Ausrüstung.', keep:{ untrained:true } },
    small: { label:'kleine Streitmacht', text:'Ein paar Arbeiter, dann Krieger, zuletzt ein Ritter.' },
    large: { label:'große Streitmacht', text:'Alles für ein schnelles Dungeon und Angriffswellen, die euer Dungeon suchen; zuletzt ein Ritter.', keep:{ waves:true, aggression:0.4 } },
    huge:  { label:'riesige Streitmacht', text:'Sehr viele Angriffswellen und Verstärkung für ihr Dungeon.', keep:{ waves:true, aggression:0.7 } }
  };
  const FORCE_MODS={
    demoralised:{ label:'demoralisiert', text:'Die Truppen der Gegner kommen verletzt und unzufrieden an.', keep:{ hurt:0.6 }, ready:true },
    mobilised:  { label:'mobilisiert', text:'Die Truppen kommen schneller, die Gegner gehen aggressiv vor.', keep:{ speed:1.6, patience:0.5 }, ready:true },
    fortified:  { label:'befestigt', text:'Die Gegner greifen nicht an, sie verteidigen nur; ihre Arbeiter sind erfahrener und reicher.', keep:{ defensive:true, gold:10 }, excludes:['mobilised'], ready:true }
  };
  const SPECIALS={
    rival:  { label:'rivalisierender Dungeon Lord', text:'Ein zweiter dunkler Herrscher mit eigenem Eingang, mit allen verfeindet.', ready:false },
    kings:  { label:'zwei Könige', text:'Die Guten sind gespalten: zwei Portale, die sich bekämpfen, solange sie euch nicht entdeckt haben. Beide Portale müssen fallen.', ready:false },
    ruin:   { label:'Ruine', text:'Mindestens ein Artefakt irgendwo auf der Karte, bewacht oder mit Fallen gesichert.', site:{ size:[5,4], relic:true, gold:4, guards:{ n:[2,3], kinds:['spider','skeleton','lizard'] } }, ready:true },
    dragon: { label:'schlafender Drache', text:'Ein Drache bewacht seinen Hort. Wer ihn weckt, spürt seinen Zorn.', site:{ size:[6,5], gold:30, dragon:true }, ready:true }
  };
  const LEGENDARY={
    forge:   { label:'Esse der Urväter', text:'Schmiedet einmalig eine legendäre Waffe für den Lord; Schmiedegolems wachen.', ready:false },
    heart:   { label:'Herz des Turms', text:'Ein Artefakt, das allen Kreaturen +10 auf alle Werte gibt.', ready:false },
    nest:    { label:'Drachennest', text:'Aus einem gestohlenen Ei schlüpft später euer eigener Drache.', ready:false },
    maw:     { label:'Höllenschlund', text:'Aus einem Riss strömen neutrale Dämonen; erobert lockt er Dämonen auch später an.', ready:false },
    god:     { label:'Grab eines gefallenen Gottes', text:'Der Lord lernt einen göttlichen Zauber.', ready:false },
    star:    { label:'Sternenfall', text:'Mythrilerz auf der Karte: Ausrüstung daraus ist ungleich stärker.', ready:false },
    youth:   { label:'Quelle der Jugend', text:'Der Lord verteilt seine Fertigkeiten neu und gewinnt einen dauerhaften Vorteil.', ready:false },
    throne:  { label:'Thron des ersten Herrschers', text:'Der Lord steigt auf: neues Aussehen, eine Fähigkeit, ein neuer Thronsaal.', ready:false },
    mirror:  { label:'Seelenspiegel', text:'Verdoppelt einmal eine Kreatur samt Stufe und Ausrüstung.', ready:false }
  };
  const AXES={ biomeMod:BIOME_MODS, civMod:CIV_MODS, forceMod:FORCE_MODS, special:SPECIALS, legendary:LEGENDARY };
  const SEE={ biome:'always', biomeMod:'scouted', civ:'scouted', forces:'scouted', forceMod:'scouted', civMod:'enter', special:'enter', legendary:'rumour' };
  const AXIS_LABEL={ biomeMod:'Gelände', civMod:'Bauwerk', forceMod:'Truppen', special:'Besonderheit', legendary:'Legende' };

  // the region types of the map as civilisation levels (the old types keep their build plan, side goal and fighting style)
  const CIV_OF={ river_village:'village', village:'village', farmland:'village', bog:'village', camp:'settlement', forge:'settlement', mine:'settlement', elf_forest:'settlement',
    tower:'settlement', fortress:'fortress', capital:'keep' };
  const BIOME_OF={ grass:'grassland', hills:'grassland', mountain:'mountain', forest:'forest', swamp:'swamp', water:'lake' };

  const pick=(rnd,w)=>{ const ks=Object.keys(w).filter(k=>w[k]>0), tot=ks.reduce((a,k)=>a+w[k],0); let r=rnd()*tot; for(const k of ks){ r-=w[k]; if(r<=0) return k; } return ks[0]; };
  // roll the traits of every place, with a stream of its own (the rest of the world is untouched by it)
  function roll(world,seed,typeOf){
    const rnd=mulberry32(hashSeed(String(seed)+'|places')); let legend=false;
    world.nodes.forEach(n=>{
      const rt=typeOf(n.type), terr=world.terrain[n.y][n.x];
      let nearWater=0; for(let dy=-3;dy<=3;dy++) for(let dx=-3;dx<=3;dx++){ const r=world.terrain[n.y+dy]; if(r&&r[n.x+dx]==='water') nearWater++; }
      let biome=BIOME_OF[terr]||'grassland';
      if(rt.gate) biome=BIOME_OF[rt.terrain]||biome;
      else if(biome==='mountain'&&rnd()<0.2) biome='volcano';
      else if(terr==='hills'){ const r=rnd(); biome=r<0.4?'mountain':r<0.55?'underworld':'grassland'; }
      else if(nearWater>=24&&biome!=='mountain'&&rnd()<0.35) biome='lake';
      let civ=rt.gate?'special':(CIV_OF[n.type]||'village');
      const middle=!rt.gate&&n.type!=='capital'&&n.col>0;
      if(middle&&rt.playable){ const r=rnd(); if(r<0.06) civ='abandoned'; else if(r<0.12) civ='uninhabited'; }
      const mods=[];
      if(middle&&rt.playable){
        const count=pick(rnd,{ 0:40, 1:35, 2:18, 3:7 })|0;       // none is common: a forest is often just a forest
        for(let i=0;i<count;i++){
          const cand={}; Object.keys(AXES).forEach(ax=>{ if(ax==='legendary') return; Object.keys(AXES[ax]).forEach(k=>{ const t=AXES[ax][k]; if(!t.ready) return;
            const taken=mods.some(m=>m.id===k)||mods.some(m=>(AXES[m.axis][m.id].excludes||[]).includes(k))||(t.excludes||[]).some(x=>x===biome||mods.some(m=>m.id===x));
            if(!taken&&!(ax==='forceMod'&&civ==='abandoned')) cand[ax+':'+k]=t.weight||1; }); });       // (no troops come to an abandoned place: nothing to modify)
          if(!Object.keys(cand).length) break;
          const [axis,id]=pick(rnd,cand).split(':'); mods.push({ axis, id });
        }
        if(!legend&&rnd()<0.04){ const ready=Object.keys(LEGENDARY).filter(k=>LEGENDARY[k].ready); if(ready.length){ mods.push({ axis:'legendary', id:ready[Math.floor(rnd()*ready.length)] }); legend=true; } }       // about once a world, often not at all
      }
      if(!rt.gate&&n.col===0&&rt.playable){ biome='grassland'; civ=CIV_OF[n.type]||'village'; mods.length=0; n.place={ biome, civ, mods, vanilla:true }; return; }       // the first places are plain (user, December 2026: a steady start, also for the playtests)
      n.place={ biome, civ, mods };
    });
  }
  // the forces from the hero power: the size of the recruits' pool
  function forcesOf(place,pool){
    if(place.civ==='abandoned') return 'none';
    return pool<=6?'levy':pool<=14?'small':pool<=26?'large':'huge';
  }
  const addGen=(a,b)=>{ const out=Object.assign({},a); Object.keys(b||{}).forEach(k=>{ const v=b[k], o=out[k];
    if(Array.isArray(v)) out[k]=Array.isArray(o)?[o[0]+v[0],o[1]+v[1]]:v.slice(); else if(typeof v==='number'&&typeof o==='number') out[k]=o+v; else if(o===undefined) out[k]=v; }); return out; };
  // the level's recipe: the terrain numbers added up, the keep's settings, the notes for the player
  function recipe(node,typeGen,pool){
    const p=node.place||{ biome:'grassland', civ:'village', mods:[] }, forces=forcesOf(p,pool);
    let gen=addGen(typeGen||{},BIOMES[p.biome].gen);
    if(p.vanilla) gen=Object.assign({},typeGen||{},{ rivers:0, lakes:0 });       // the first place: the type's map without the biome's share and without water
    const keep={};
    const merge=t=>{ if(!t) return; if(t.gen) gen=addGen(gen,t.gen); Object.assign(keep,t.keep||{}); };
    merge(CIVS[p.civ]); merge(FORCES[forces]);
    p.mods.forEach(m=>merge(AXES[m.axis][m.id]));
    { let h=0; const k=String(node.id)+'|'+p.biome+'|'+p.civ; for(let i=0;i<k.length;i++) h=(h*31+k.charCodeAt(i))>>>0; gen=Object.assign({},gen,{ sizeJitter:0.9+(h%1000)/1000*0.25 }); }       // each place its own size: 90 % to 115 %
    const beasts=BIOMES[p.biome].beasts||null;
    const sites=p.mods.map(m=>{ const t=AXES[m.axis][m.id]; return t.site?Object.assign({ id:m.id, label:t.label },t.site):null; }).filter(Boolean);       // hidden chambers in the rock (placeSites, game/15-horde.js)
    return { biome:p.biome, civ:p.civ, forces, mods:p.mods.slice(), gen, keep, beasts, sites };
  }
  // what the player may know of a place: scouted (a neighbour, a spy), entered (he has been in its level)
  function describe(node,pool,scouted,entered){
    const p=node.place; if(!p) return [];
    const rows=[{ k:'Biom', v:BIOMES[p.biome].label, t:BIOMES[p.biome].text }];
    if(scouted){ rows.push({ k:'Zivilisation', v:CIVS[p.civ].label, t:CIVS[p.civ].text });
      const f=forcesOf(p,pool); rows.push({ k:'Streitkräfte', v:FORCES[f].label, t:FORCES[f].text }); }
    p.mods.forEach(m=>{ const t=AXES[m.axis][m.id], see=SEE[m.axis];
      if(see==='scouted'&&scouted||see==='enter'&&entered||see==='always') rows.push({ k:AXIS_LABEL[m.axis], v:t.label, t:t.text });
      else if(see==='rumour') rows.push({ k:'Gerücht', v:entered?t.label:'Man erzählt sich von etwas Uraltem an diesem Ort …', t:entered?t.text:'' }); });
    return rows;
  }
  return { BIOMES, BIOME_MODS, CIVS, CIV_MODS, FORCES, FORCE_MODS, SPECIALS, LEGENDARY, AXES, roll, recipe, describe, forcesOf };
})();
