// SVG figures in the game (user, November 2026: the game moves to figures built from moving parts, svg-rig.js; the pixel sprites stay as legacy).
// This adapter turns a creature of the game into a picture of its rig, for the 2D board and the 3D view alike (drawCreatureSprite, game/18-render2d.js).
// The kinds so far: the imp, the ork, the goblin, the troll, the dark elf, the vampire, the warlock and the skeleton (one body plan for every humanoid, svg-rig.js).
// The ork stands on the realistic body plan (flat front and back, its profile from the 2.5D rig); the goblin, the troll, the dark elf, the vampire and the warlock
// are drawn only from the kit of parts in space (only3d: every view a view of the 2.5D figure, svg-rig.js Rig3D), and so is the horde's second wave:
// the ghoul, the zombie, the dark priest, the dark knight, the succubus, the demon, the lich and the werewolf.
// The heroes too: the knight, the paladin, the barbarian, the thief, the wizard, the archer, the monk, the worker, the elf warrior, the dwarf and the giant.
// And the bosses (the dwarf king, Arthur, Herakles, Oberon, the Dungeon Lord) and the spirits (the banshee, the ghost, the dryad, the angel, the guardian angel,
// the fairy, the yule), the golem.
// The beasts too, on a body plan of their own (Rig3D.beast): the hellhound, the lizard, the spider, the beetle, the fly, the demon brood, the dragon,
// the griffin, the unicorn, the phoenix, the kitsune and the wisp. Only the imp, the worker, is still its old figure.
//   - its look: genes rolled from its kind and id (the same creature looks the same forever), its level (the imp's ears), its scars (one per knock-out),
//     its stats (strength: the shoulders, from the strength it was born with and growing with every level; agility: the legs),
//     what it carries (the imp: gold or ore in the sack, the pick in its hand; the ork: the weapon, shield and armour it wears, in their material);
//   - its motion: walking (4 steps of the walk), standing (2 breaths), a blow (the hand swings what it holds, following the action's pose of anim.js,
//     the figure turned towards a target on its left), working without a pose (a swing of the pick), blinking now and then;
//   - its view: walking towards the camera the front, away from it the back, sideways the front half turned that way (the camera's yaw in 3D, up the screen in 2D).
// Each picture is a square canvas, the figure nearly its whole height (the pixel imp is wider for its height and reads as big), drawn at the kind's pixel size and grown
// smoothly (EPX), marked `_svg` (read smoothly) and `_cells` (one tile, whatever its pixels). Pictures are kept per creature and pose,
// the oldest dropped first (and their textures with them, View3D.dropCanvas).
const SvgFigures=(()=>{
  const KINDS={ imp:{ px:48, cells:1.2, rig:'impB', only3d:true, r3d:true }, ork:{ px:64, cells:1.6, rig:'orkB', tall:1.18, r3d:true, only3d:true }, goblin:{ px:48, cells:1.4, rig:'goblinB', only3d:true, r3d:true }, troll:{ px:64, cells:1.5, rig:'trollB', only3d:true, r3d:true }, darkelf:{ px:64, cells:1.5, rig:'darkelfB', only3d:true, r3d:true, tall:1.03 }, vampire:{ px:64, cells:1.5, rig:'vampireB', only3d:true, r3d:true }, warlock:{ px:64, cells:1.5, only3d:true, r3d:true }, skeleton:{ px:64, cells:1.6, rig:'skeleton2', r3d:true, only3d:true }, ghoul:{ px:64, cells:1.5, only3d:true, r3d:true }, zombie:{ px:64, cells:1.5, only3d:true, r3d:true }, priest:{ px:64, cells:1.5, only3d:true, r3d:true }, darkknight:{ px:64, cells:1.6, only3d:true, r3d:true }, succubus:{ px:64, cells:1.8, only3d:true, r3d:true }, demon:{ px:64, cells:1.9, only3d:true, r3d:true, tall:1.14 }, lich:{ px:64, cells:1.5, only3d:true, r3d:true }, werewolf:{ px:64, cells:1.6, only3d:true, r3d:true, tall:1.2 }, knight:{ px:64, cells:1.6, only3d:true, r3d:true }, paladin:{ px:64, cells:1.6, only3d:true, r3d:true }, barbarian:{ px:64, cells:1.6, only3d:true, r3d:true }, thief:{ px:64, cells:1.5, only3d:true, r3d:true }, wizard:{ px:64, cells:1.5, only3d:true, r3d:true }, archer:{ px:64, cells:1.6, only3d:true, r3d:true }, monk:{ px:64, cells:1.5, only3d:true, r3d:true }, worker:{ px:64, cells:1.5, only3d:true, r3d:true }, elf:{ px:64, cells:1.6, only3d:true, r3d:true, tall:1.03 }, dwarf:{ px:64, cells:1.5, only3d:true, r3d:true, tall:0.72 }, giant:{ px:64, cells:1.6, only3d:true, r3d:true, tall:1.57 }, dwarfking:{ px:64, cells:1.5, only3d:true, r3d:true, tall:0.72 }, arthur:{ px:64, cells:1.6, only3d:true, r3d:true }, herakles:{ px:64, cells:1.6, only3d:true, r3d:true }, oberon:{ px:64, cells:1.6, only3d:true, r3d:true, tall:1.03 }, dungeonlord:{ px:64, cells:1.6, only3d:true, r3d:true }, banshee:{ px:64, cells:1.5, only3d:true, r3d:true }, ghost:{ px:64, cells:1.5, only3d:true, r3d:true }, dryad:{ px:64, cells:1.5, only3d:true, r3d:true }, angel:{ px:64, cells:1.9, only3d:true, r3d:true, tall:1.05 }, guardian:{ px:64, cells:1.9, only3d:true, r3d:true, tall:1.05 }, fairy:{ px:48, cells:1.6, only3d:true, r3d:true, tall:0.64 }, yule:{ px:48, cells:1.5, only3d:true, r3d:true, tall:0.79 }, gnome:{ px:48, cells:1.5, only3d:true, r3d:true, tall:0.8 }, golem:{ px:64, cells:1.6, only3d:true, r3d:true, tall:1.14 }, hound:{ px:64, cells:1.7, only3d:true, r3d:true, beast:true, tall:1.25 }, lizard:{ px:64, cells:1.7, only3d:true, r3d:true, beast:true, tall:1.4 }, spider:{ px:64, cells:1.7, only3d:true, r3d:true, beast:true, tall:1.6 }, beetle:{ px:64, cells:1.5, only3d:true, r3d:true, beast:true, tall:1.6 }, fly:{ px:64, cells:1.2, only3d:true, r3d:true, beast:true, tall:1.5 }, brood:{ px:64, cells:1.4, only3d:true, r3d:true, beast:true }, dragon:{ px:64, cells:2.6, only3d:true, r3d:true, beast:true }, griffin:{ px:64, cells:2.1, only3d:true, r3d:true, beast:true }, unicorn:{ px:64, cells:2.2, only3d:true, r3d:true, beast:true }, phoenix:{ px:64, cells:1.9, only3d:true, r3d:true, beast:true }, kitsune:{ px:64, cells:1.8, only3d:true, r3d:true, beast:true, tall:1.2 }, wisp:{ px:64, cells:1.2, only3d:true, r3d:true, beast:true } };       // (r3d: it can be drawn from the 2.5D rig, a test: Options, Creatures)       // (rig: the kind of rig when it is not the game's kind: the skeletons are the second, the fantasy skeleton; user)       // the kinds drawn from rigs so far: their pixel size (the figure's height), how many cells wide the picture is (room for the weapon),
  // tall: how much taller than others of its size it stands (user: an ork at least as tall as a man, rather taller)
  const MAX=1600, cache=new Map(), rigs=new Map(), bases=new WeakMap();
  const hash=s=>{ let h=2166136261; for(const ch of String(s)){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; };
  // a creature's figure is its race (the body) in what it wears (user, November 2026: species and class apart, the class has no look of its own; raceOf, outfitOf in game/02-species.js)
  const RACE_RIG={ human:'human', ork:'orkB', goblin:'goblinB', troll:'trollB', darkelf:'darkelfB', vampire:'vampireB', skeleton:'skeleton2' };
  function figKind(c){ const r=typeof raceOf==='function'?raceOf(c):null, rk=r&&(RACE_RIG[r]||r); return rk&&SvgRig.KINDS.includes(rk)?rk:((KINDS[c.kind]&&KINDS[c.kind].rig)||c.kind); }
  function figOutfit(c){ return (typeof outfitOf==='function'?outfitOf(c):null)||null; }
  function baseSpec(c){
    let b=bases.get(c); const outfit=figOutfit(c); if(b&&b.outfit===outfit) return b;       // (other clothes: dressed anew)
    const fk=figKind(c); b=SvgRig.roll(hash(c.kind+':'+(c.id||0))||1,fk); b.outfit=outfit;
    b.gear=c.kind==='imp'?{ weapon:'pick', hands:true, arms:true, ears:true, cloth:b.gear.cloth }:{ hands:true, arms:true, cloth:SvgRig.defaults(fk).gear.cloth }; b.shadow=false;       // arms link the hands to the shoulders; the imps work: no armour; the others wear what they wear
    bases.set(c,b); return b;
  }
  // what it wears and carries: the imp its load; the others the game's look of their gear (equipLook, game/18-render2d.js: weapon, shield, armour weight, material, helmet form)
  const WEAPON_OF={ axt:'axe', schwert:'sword', keule:'club', hammer:'hammer', dolch:'dagger', speer:'spear', bogen:'bow', stab:'staff' };
  function gearOf(c,extra){
    if(c.kind==='imp') return { load:extra==='gold'||extra==='ore'?extra:'none' };
    const e=extra&&typeof extra==='object'?extra:{}, w=e.chest||0;
    return { weapon:WEAPON_OF[e.weapon]||'none', weapon2:WEAPON_OF[e.weapon2]||undefined, wsprite:e.wparts?e.weapon:undefined, wparts:e.wparts, wforms:e.wparts?e.wforms:undefined, wsprite2:e.wparts2?e.weapon2:undefined, wparts2:e.wparts2, wforms2:e.wparts2?e.wforms2:undefined, shield:e.shield||undefined, shieldMat:e.shield?e.smat:undefined, shieldForms:e.shield?e.sforms:undefined, helmet:w>0&&e.helmStyle!=='none', chest:w>0, pauldrons:e.aforms?e.aforms.shoulder!=='keine':w>=3,
      mat:w>0?e.mat:undefined, helmStyle:w>0?(e.helmStyle&&e.helmStyle!=='none'?e.helmStyle:HELM_STYLES[e.hstyle||0]):undefined, aforms:w>0?e.aforms:undefined };       // (an armour's forms: gear-forms.js)
  }
  // the stats as traits: strength from what it was born with (0.9 to 1.1 of its kind) and its level, agility from its dexterity
  function traitsOf(c,b){
    const sp=typeof SPECIES!=='undefined'&&SPECIES[c.kind]; if(!sp) return b.traits;
    const born=v=>Math.max(0,Math.min(1,(v-0.9)/0.2)), st=Math.min(1,0.15+0.3*born((c.baseStrength||sp.strength)/sp.strength)+0.05*((c.level||1)-1));
    return Object.assign({},b.traits,{ stark:Math.round(st*20)/20, flink:Math.round(born((c.baseDex||sp.dex)/(sp.dex||1))*20)/20 });
  }
  function rigOf(c,gear,view){
    const b=baseSpec(c), key=c.kind+'|'+(c.id||0)+'|'+(c.level||1)+'|'+(c.scars||0)+'|'+JSON.stringify(gear)+'|'+view;
    let r=rigs.get(key); if(r) return { r, key };
    r=SvgRig.build(Object.assign({},b,{ level:Math.min(12,c.level||1), scars:c.scars||0, view, traits:traitsOf(c,b), gear:Object.assign({},b.gear,gear) }));
    if(rigs.size>400) rigs.delete(rigs.keys().next().value);
    rigs.set(key,r); return { r, key };
  }
  // EPX: a corner takes the colour of two equal neighbours (twice as big, the edges crisp)
  function epx2(src){
    const w=src.width, h=src.height, a=src.getContext('2d').getImageData(0,0,w,h).data, c=document.createElement('canvas'); c.width=w*2; c.height=h*2;
    const g=c.getContext('2d'), out=g.createImageData(w*2,h*2), o=out.data;
    const px=(x,y)=>{ x=Math.max(0,Math.min(w-1,x)); y=Math.max(0,Math.min(h-1,y)); const i=(y*w+x)*4; return (a[i]<<24|a[i+1]<<16|a[i+2]<<8|a[i+3])>>>0; };
    const put=(x,y,v)=>{ const i=(y*w*2+x)*4; o[i]=v>>>24; o[i+1]=(v>>>16)&255; o[i+2]=(v>>>8)&255; o[i+3]=v&255; };
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const P=px(x,y), A=px(x,y-1), B=px(x+1,y), C=px(x-1,y), D=px(x,y+1);
      put(2*x,2*y,(C===A&&C!==D&&A!==B)?A:P); put(2*x+1,2*y,(A===B&&A!==C&&B!==D)?B:P); put(2*x,2*y+1,(D===C&&D!==B&&C!==A)?C:P); put(2*x+1,2*y+1,(B===D&&B!==A&&D!==C)?D:P); }
    g.putImageData(out,0,0); return c;
  }
  const WORK=new Set(['digging','claiming','reinforcing','building','buildingBridge']), SWING=[0,0.45,1,0.35];
  // the swing of the hand from an action's pose (anim.js: the held tool's angle, 0.3 at rest, back for the wind-up, forward for the blow): 1 up and back .. -1 down and forward
  function swingOf(pose){
    if(!pose||!pose.held) return 0; const a=pose.angle;
    const v=a<0.3?Math.min(1,(0.3-a)/1.0):-Math.min(1,(a-0.3)/1.5); return Math.round(v*4)/4;
  }
  // the picture of creature c now: moving (it moved in the last moments), extra (the imp: 'gold' | 'ore' | null; the others: the game's look of their gear),
  // view ('front' | 'back'), turn (-1, 0, 1), pose (the action's pose of anim.js, or null), left (the action aims to the left; aiming right the figure is turned that way)
  // the 2.5D test (Rig3D in svg-rig.js): the figure seen from its eighth of a turn and the camera's height (the 3D view looks down 49 degrees; the flat map not at all)
  const plans=new Map();
  // how the figures are drawn (user, November 2026, as in the figure workshop): a pixel sprite of 64, 48 or 32 pixels (a man's height; whatever the zoom),
  // and after that smoothly upscaled (the default), left as hard pixels, or drawn as vectors (four times as fine, no pixels)
  function figLook(){ const o=typeof OPTIONS!=='undefined'?OPTIONS:{}; const post=o.figPost||'smooth'; return { scale:post==='vector'?4:(o.figPx||48)/48, post }; }
  function canvas3d(c,now,moving,extra,pose,KD,fix){       // (fix: a given eighth of a turn from the eye's height: the profile of a kind without a flat one, or every view of a kind drawn only from the kit)
    const yaw8=fix?fix.yaw8:yaw8Of(c,now), pitch=fix?0:((typeof capture!=='undefined'&&capture)?0.85:0), gear=gearOf(c,extra), b=baseSpec(c), pk=c.kind+'|'+(c.id||0)+'|'+(c.level||1)+'|'+(b.outfit||'')+'|'+JSON.stringify(gear);
    let pl=plans.get(pk); if(!pl){ pl=SvgRig.plan(Object.assign({},b,{ level:c.level||1, traits:traitsOf(c,b), gear:Object.assign({},b.gear,gear) })); if(plans.size>300) plans.delete(plans.keys().next().value); plans.set(pk,pl); }
    const FL=figLook(), R=FL.scale, off=(c.id||0)*0.37, step=moving?Math.floor(now/140+off)%4:0, swing=pose?swingOf(pose):(!moving&&WORK.has(c.state)?SWING[Math.floor(now/150+off)%4]:0), fkey='3d|'+pk+'|'+yaw8+'|'+pitch+'|'+step+'|'+swing+'|'+(c.handTurn?1:0)+'|'+R+FL.post;
    let cv=cache.get(fkey); if(cv){ cache.delete(fkey); cache.set(fkey,cv); return cv; }
    const st={ phase:step*Math.PI/2+0.4, walking:moving, t:0.3, swing, roar:0, hand:c.handTurn?'L':'R' }, px=KD.px*R, N=Math.round(px/(0.92*(KD.tall||1))*KD.cells), small=document.createElement('canvas'); small.width=small.height=N;
    const g=small.getContext('2d'); Rig3D.canvas(g,pl,st,yaw8*Math.PI/4,pitch,px/pl.H,N/2,N-1);
    if(FL.post!=='vector'){ const im=g.getImageData(0,0,N,N), d=im.data; for(let i=3;i<d.length;i+=4) d[i]=d[i]>110?255:0; g.putImageData(im,0,0); }       // a pixel sprite has no half pixels
    cv=FL.post==='smooth'?epx2(small):small; cv._svg=true; cv._cells=KD.cells; cv._hard=FL.post==='pixel'; cache.set(fkey,cv);
    if(cache.size>MAX){ const old=cache.keys().next().value, oc=cache.get(old); cache.delete(old); if(typeof VIEW3D_ALL!=='undefined') VIEW3D_ALL.forEach(v=>v.dropCanvas&&v.dropCanvas(oc)); }
    return cv;
  }
  function canvasFor(c,now,moving,extra,view,turn,pose,left){
    if(KINDS[c.kind]&&KINDS[c.kind].r3d&&typeof OPTIONS!=='undefined'&&OPTIONS.fig3d!==false&&typeof Rig3D!=='undefined') return canvas3d(c,now,moving,extra,pose,KINDS[c.kind]);
    const KD0=KINDS[c.kind]; if(KD0&&(KD0.only3d||figOutfit(c))&&typeof Rig3D!=='undefined') return canvas3d(c,now,moving,extra,pose,KD0,{ yaw8:moving&&turn?(turn>0?2:6):(KD0.beast?(view==='back'?((c.id||0)%2?3:5):((c.id||0)%2?1:7)):(view==='back'?4:0)) });       // (a beast from three quarters: head-on it would hardly read)       // drawn only from the kit (the goblin): front, back or profile
    if(KD0&&KD0.side3d&&moving&&(view||'front')==='front'&&turn&&typeof Rig3D!=='undefined') return canvas3d(c,now,moving,extra,pose,KD0,{ yaw8:turn>0?2:6 });       // the ork's profile comes from the 2.5D rig
    if(KD0&&KD0.side&&moving&&(view||'front')==='front'&&turn){ view=turn>0?'right':'left'; turn=0; }       // a kind with a side view (a test: the skeleton) walking sideways shows its profile
    const { r:rig, key }=rigOf(c,gearOf(c,extra),view||'front');
    const act=!!pose, work=!act&&!moving&&WORK.has(c.state), off=(c.id||0)*0.37;
    const step=moving?Math.floor(now/140+off)%4:0, swing=act?swingOf(pose):(work?SWING[Math.floor(now/150+off)%4]:0), breath=moving||work||act?0:Math.floor(now/700+off)%2;
    const blink=!work&&!act&&((now/1000+off*4.3)%4.2)<0.14?1:0, tq=moving?(turn||0):0, flip=act&&!left?1:0;       // (the weapon is on the left of the picture: a blow to the right turns the figure)
    const fkey=key+'|'+step+'|'+swing+'|'+breath+'|'+blink+'|'+tq+'|'+flip;
    let cv=cache.get(fkey);
    if(cv){ cache.delete(fkey); cache.set(fkey,cv); return cv; }
    // the pose: a still state of the rig
    const s=SvgRig.create(); s.walking=moving; s.phase=step*Math.PI/2+0.4; s.turn=tq; s.t=breath*1.5+0.3; s.swing=swing; s.blink=blink?0.1:0; s.nextBlink=1e9; s.look=[tq*0.8,0];
    const KD=KINDS[c.kind]||{ px:24, cells:1 }, P=SvgRig.pose(s,rig), px=KD.px, N=Math.round(px/(0.92*(KD.tall||1))*KD.cells), small=document.createElement('canvas'); small.width=small.height=N;
    const g=small.getContext('2d'), k=px/rig.H; if(flip){ g.translate(N,0); g.scale(-1,1); } SvgRig.canvas(g,rig,P,k,N/2,N-1);
    const im=g.getImageData(0,0,N,N), d=im.data; for(let i=3;i<d.length;i+=4) d[i]=d[i]>110?255:0; g.putImageData(im,0,0);       // a pixel sprite has no half pixels
    cv=epx2(small); cv._svg=true; cv._cells=KD.cells;       // grown once (the 3D view reads it smoothly; twice would cost four times the memory)
    cache.set(fkey,cv);
    if(cache.size>MAX){ const old=cache.keys().next().value, oc=cache.get(old); cache.delete(old); if(typeof VIEW3D_ALL!=='undefined') VIEW3D_ALL.forEach(v=>v.dropCanvas&&v.dropCanvas(oc)); }
    return cv;
  }
  // which view: walking away from the camera the back, towards it the front, sideways the front half turned (dx, dy: the step on the floor)
  function viewOf(c,dx,dy,yaw3d){
    const f=yaw3d===undefined?[0,-1]:[-Math.sin(yaw3d),-Math.cos(yaw3d)], r=yaw3d===undefined?[1,0]:[Math.cos(yaw3d),-Math.sin(yaw3d)];
    const along=dx*f[0]+dy*f[1], side=dx*r[0]+dy*r[1];
    if(Math.abs(along)<0.004&&Math.abs(side)<0.004) return;
    if(Math.abs(along)>Math.abs(side)*0.8){ c._view=along>0?'back':'front'; c._turn=0; }
    else { c._view='front'; c._turn=side>0?1:-1; }
    c.faceYaw=Math.atan2(dx,dy);       // the way it faces, in the world (the camera turns, the creature does not)
  }
  // Where a creature looks (user, November 2026: "the creature decides itself where it looks; turning the camera round it shows it from every side"): walking, the way
  // it goes; fighting or at work, its target; standing, it looks about now and then (an eighth to one side for a while). Drawn in eighths relative to the camera.
  function yaw8Of(c,now){
    let yaw=c.faceYaw===undefined?((c.id||0)*1.7)%(Math.PI*2):c.faceYaw;
    const moving=now-(c._moveAt||0)<220, tg=c.fightTarget&&!c.fightTarget.removed?c.fightTarget:(c.actTarget||null);
    if(!moving&&tg&&(tg.x!==c.x||tg.y!==c.y)){ yaw=Math.atan2(tg.x-c.x,tg.y-c.y); c.faceYaw=yaw; }
    else if(!moving){ const ph=Math.floor((now/1000+(c.id||0)*2.3)/3.5), r=((ph*2654435761+(c.id||0)*97)>>>0)%5; yaw+=[0,0,0,1,-1][r]*Math.PI/4; }       // a glance about
    const cam=(typeof capture!=='undefined'&&capture&&typeof View3D!=='undefined')?View3D.yaw:undefined;
    const fx=Math.sin(yaw), fy=Math.cos(yaw), f=cam===undefined?[0,-1]:[-Math.sin(cam),-Math.cos(cam)], rr=cam===undefined?[1,0]:[Math.cos(cam),-Math.sin(cam)];
    const along=fx*f[0]+fy*f[1], side=fx*rr[0]+fy*rr[1];
    return ((Math.round(Math.atan2(side,-along)/(Math.PI/4))%8)+8)%8;       // 0 towards the camera, 2 to the right
  }
  const active=kind=>!!KINDS[kind]&&typeof OPTIONS!=='undefined'&&OPTIONS.figures!=='pixel'&&typeof SvgRig!=='undefined';
  // the hatchery's chickens and chicks (props of the beasts' body plan): each its own colouring by where it sits, now and then a peck; cached per look and frame
  const PROP_SIZE={ chicken:22, chick:11 };
  function propCanvas(key,seed,now){
    if(!PROP_SIZE[key]||typeof Rig3D==='undefined') return null; const v=Math.abs(seed|0)%3, f=Math.floor(now/240+seed)%8, ck='prop|'+key+'|'+v+'|'+(seed%8)+'|'+f;
    let cv=cache.get(ck); if(cv) return cv;
    const pl=SvgRig.plan({ kind:key, genes:{ haut:(v+0.5)/3 } }), N=48, small=document.createElement('canvas'); small.width=small.height=N; const g=small.getContext('2d');
    Rig3D.canvas(g,pl,{ t:f*0.4, swing:f===5?0.9:(f===6?0.4:0) },((seed%8)+8)%8*Math.PI/4,0,N*0.82/PROP_SIZE[key],N/2,N-2);
    const im=g.getImageData(0,0,N,N), d=im.data; for(let i=3;i<d.length;i+=4) d[i]=d[i]>110?255:0; g.putImageData(im,0,0);
    cv=epx2(small); cv._svg=true; cv._cells=1; cache.set(ck,cv); return cv;
  }
  // a corpse: the fallen creature's own figure, lying on its side, a little darker; cached per corpse
  function corpseCanvas(co){
    if(!co||!co.kind||!active(co.kind)) return null; const ck='corpse|'+co.id+'|'+co.kind; let cv=cache.get(ck); if(cv) return cv;
    const beast=!!(KINDS[co.kind]&&KINDS[co.kind].beast), src=beast?canvasFor({ kind:co.kind, id:co.id, level:co.level||1 },0,true,null,'front',1):canvasFor({ kind:co.kind, id:co.id, level:co.level||1 },0,false,null,'front',0);
    const W=src.width, tmp=document.createElement('canvas'); tmp.width=tmp.height=W; const t=tmp.getContext('2d');
    t.translate(W/2,W/2); t.rotate(beast?Math.PI:-Math.PI/2); t.drawImage(src,-W/2,-W/2); t.setTransform(1,0,0,1,0,0);       // a man on his side; a beast in profile on its back, its legs up
    const a=t.getImageData(0,0,W,W).data; let x0=W,x1=0,y0=W,y1=0; for(let y=0;y<W;y++) for(let x=0;x<W;x++) if(a[(y*W+x)*4+3]>0){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
    cv=document.createElement('canvas'); cv.width=cv.height=W; const g=cv.getContext('2d');
    if(x1>=x0) g.drawImage(tmp,x0,y0,x1-x0+1,y1-y0+1,Math.round((W-(x1-x0+1))/2),W-2-(y1-y0+1),x1-x0+1,y1-y0+1);
    g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(20,14,10,0.38)'; g.fillRect(0,0,W,W);       // the colour gone out of it
    cv._svg=true; cv._cells=src._cells||1; cache.set(ck,cv); return cv;
  }
  // a small picture of a creature (lists, the combat bar): its figure cropped to itself, standing in a square
  function iconCanvas(c,extra,px){
    const src=canvasFor(c,0,false,extra,'front',0), W=src.width, H=src.height, a=src.getContext('2d').getImageData(0,0,W,H).data; let x0=W,x1=0,y0=H,y1=0;
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(a[(y*W+x)*4+3]>0){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
    const n=px||40, cv=document.createElement('canvas'); cv.width=cv.height=n; const g=cv.getContext('2d'); if(x1<x0) return cv;
    const w=x1-x0+1, h=y1-y0+1, k=Math.min(n/w,n/h); g.imageSmoothingEnabled=true; g.drawImage(src,x0,y0,w,h,(n-w*k)/2,n-h*k,w*k,h*k); return cv;
  }
  return { active, canvasFor, viewOf, propCanvas, corpseCanvas, iconCanvas, KINDS, get size(){ return cache.size; } };
})();
