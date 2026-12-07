// The forms of a weapon and the make of its smith (docs/design.md, "Formen und Machart"; the user, December 2026: "mehr unterschiede ... so das wir
// prozedural eine große breite an verschiedenen waffen darstellen können, bzw. im spiel schmieden können"). What a weapon is worth comes from its parts
// (head, shaft, pommel: their sizes and metal, partsOf in game/05-items.js); its forms are the smith's hand within those sizes: the blade's profile and
// fuller, the guard and the ends of its quillons, the grip's wrap, the pommel's shape, the fittings' metal, an axe's bit and back, a hammer's face, a
// mace's head, a spear's point and tassel. They are only the look: rolled from the piece's own seed on a stream of their own (the simulation never
// draws them, and the parts' stream stays as it was), weighed by the make (Machart) of whoever forged it (the smith's race; a hero's gear the hero's;
// a piece of no known maker is human work), and bound to the head where the head has a shape of its own (a Stachelkopf keeps its spike, a Bartaxt its
// beard). A form is a row of a table below; a new form is a new row there and its outline in shapes().
// A shield the same way (stage 2 of the roadmap's variety): the outline of its family, the boss, the rim, what covers its face and the painting on it (a
// division in two colours by the rule of the heralds, a sign over it), weighed by its make and drawn on its face by shield3d (svg-rig.js) from shield().
// Armour the same way (stage 3): the helm, the body of its family (leather, mail or plate), the shoulders, the arms and the fittings' metal, weighed by its
// make and by its family (a plate armour mostly with a visor, a mail shirt mostly with a mail hood) and drawn by armour() in svg-rig.js.
// Coordinates are the weapon's pixels (TOOLGEN.shape in sprites.js): x across with the shaft's axis at 1.5, y down from the top of the head; svg-rig.js
// (vecWeapon) turns them into the figure's and the picture's space.
const GearForms=(()=>{
  // ---- the options of each slot: [id, name, weight] (the weight is the base chance; a make multiplies it) ----
  const TINCTURES=[['rot','Rot',2],['blau','Blau',1.5],['gruen','Grün',1],['schwarz','Schwarz',1.2],['weiss','Weiß',1.2],['gelb','Gelb',1],['purpur','Purpur',0.5]];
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
    tassel:[['keine','ohne Quaste',3],['rot','rote Quaste',0.6],['weiss','weiße Quaste',0.4],['schwarz','schwarze Quaste',0.4]],
    // a shield's: the outline of its family (a buckler, a kite, a tower), its boss and rim, what covers its face, the painting on it (a division, the field's
    // colour and the second colour) and a sign over it
    bshape:[['rund','runder Buckler',3],['achteck','achteckiger Buckler',1],['viereck','viereckiger Buckler',0.6]],
    kshape:[['dreieck','Dreiecksschild',3],['mandel','Mandelschild',1.5],['halbrund','Halbrundschild',1.5]],
    tshape:[['rechteck','gerader Turmschild',3],['gewoelbt','gerundeter Turmschild',1.5],['oval','ovaler Turmschild',1],['pavese','Pavese',0.8]],
    boss:[['kuppel','Kuppelbuckel',3],['kegel','Kegelbuckel',1.2],['dorn','Dornbuckel',0.7],['flach','flacher Buckel',1],['keiner','ohne Buckel',1.2]],
    rim:[['eisen','Eisenrand',3],['breit','breiter Rand',1],['nieten','genieteter Rand',1.2],['leder','Rohhautrand',0.8],['keiner','ohne Rand',0.8]],
    cover:[['bemalt','bemalt',3],['holz','blankes Holz',1.5],['leder','lederbezogen',0.8],['blech','beschlagen',0.5]],
    division:[['einfarbig','einfarbig',2.5],['gespalten','gespalten',1],['geteilt','geteilt',1],['geviert','geviert',0.8],['schraeg','schräg geteilt',0.8],['sparren','mit Sparren',0.8],
      ['kreuz','mit Kreuz',0.7],['schraegkreuz','mit Schrägkreuz',0.5],['balken','mit Balken',0.8],['pfahl','mit Pfahl',0.7],['bord','mit Bord',0.6]],
    field:TINCTURES, tincture:TINCTURES,
    sign:[['keines','ohne Zeichen',4],['sonne','Zeichen der Sonne',0.8],['stern','Zeichen des Sterns',0.8],['mond','Zeichen des Mondes',0.6],['schaedel','Zeichen des Schädels',0],
      ['baum','Zeichen des Baums',0],['hammer','Zeichen des Hammers',0],['auge','Zeichen des Auges',0],['hauer','Zeichen der Hauer',0],['flamme','Zeichen der Flamme',0]],
    // armour's: the helm, the body of its family (light: leather, medium: mail, heavy: plate), the shoulders, the arms and the fittings (rims, ridges, rivets)
    helm:[['nasal','Nasalhelm',3],['kappe','Kappe',1.2],['kamm','Kammhelm',1],['hoerner','Hörnerhelm',0.8],['kessel','Eisenhut',0.8],['visier','Visierhelm',0.8],
      ['haube','Kettenhaube',1],['keiner','ohne Helm',0.8],['fluegel','Flügelhelm',0],['stacheln','Stachelhelm',0],['maske','Maskenhelm',0]],
    lbody:[['wams','Lederwams',3],['nieten','beschlagenes Leder',1.5],['gesteppt','Gambeson',1.2],['schuppen','Lederschuppen',0.8],['fell','Fellwams',0]],
    mbody:[['kette','Kettenhemd',3],['schuppen','Schuppenpanzer',1.2],['lamellen','Lamellenpanzer',1],['brigantine','Brigantine',0.8]],
    hbody:[['grat','Brustplatte mit Grat',3],['glatt','glatte Brustplatte',1.2],['riefen','geriefelte Brustplatte',0.8],['muskel','Muskelpanzer',0.6]],
    shoulder:[['keine','ohne Schulterstücke',2],['kuppel','Schulterkuppeln',2],['dorn','Dornschultern',1],['gestuft','gestufte Schultern',1],['brechrand','Schultern mit Brechrand',0.6],
      ['kette','Kettenkragen',1],['leder','Lederschultern',1],['fell','Fellkragen',0]],
    arms:[['bloss','bloße Arme',2],['handschuhe','Lederhandschuhe',1.5],['armschienen','Armschienen',1.2],['kette','Kettenärmel',1.2],['platte','Plattenarme',2]],
    trim:[['gleich','Beschläge aus dem Rüstungsmetall',3],['messing','Messingbeschläge',1.2],['gold','Goldbeschläge',0.3],['bronze','Bronzebeschläge',0.6],
      ['schwarz','geschwärzte Beschläge',0.6],['knochen','Beschläge aus Knochen',0.3],['silber','Silberbeschläge',0.3]]
  };
  // the slots of each kind of weapon, in the order they are rolled (a new slot goes at the end, so the forms of every piece stay as they were)
  const SLOTS={
    schwert:['blade','fuller','guard','ends','wrap','pommel','fit'], dolch:['blade','fuller','guard','ends','wrap','pommel','fit'],
    axt:['bit','back','top','wrap','pommel','fit'], hammer:['face','hback','top','wrap','pommel','fit'], keule:['mace','top','wrap','pommel','fit'],
    speer:['point','tassel','wrap','pommel','fit'],
    buckler:['bshape','boss','rim','cover','division','field','tincture','sign'], kite:['kshape','boss','rim','cover','division','field','tincture','sign'],
    tower:['tshape','boss','rim','cover','division','field','tincture','sign'],       // (a shield's slots under its family's name)
    lightArmor:['helm','lbody','shoulder','arms','trim'], mediumArmor:['helm','mbody','shoulder','arms','trim'], heavyArmor:['helm','hbody','shoulder','arms','trim']       // (armour's)
  };
  const SLOT_NAME={ blade:'Klinge', fuller:'Hohlkehle', guard:'Parierstange', ends:'Enden', wrap:'Griff', pommel:'Knauf', fit:'Beschläge', bit:'Blatt', back:'Nacken',
    top:'Aufsatz', face:'Kopf', hback:'Rückseite', mace:'Kopf', point:'Spitze', tassel:'Quaste', bshape:'Umriss', kshape:'Umriss', tshape:'Umriss', boss:'Buckel', rim:'Rand',
    cover:'Bezug', division:'Teilung', field:'Feld', tincture:'Farbe', sign:'Zeichen', helm:'Helm', lbody:'Brust', mbody:'Brust', hbody:'Brust', shoulder:'Schultern',
    arms:'Arme', trim:'Beschläge' };
  // what a head is bound to: its shape belongs to its stats (docs/design.md, "Waffen aus Teilen": the look is the worth)
  const HEAD_BOUND={
    'Stachelkopf':{ top:['dorn'] }, 'Bartaxt':{ bit:['bart','haken'] }, 'Doppelbeil':{ back:['keiner'] }, 'Riesenbeil':{ bit:['breit','mond','beil'] },
    'Stachelkugel':{ mace:['stachel','knolle'] }, 'Flügelkopf':{ mace:['flansch','rippen'] }, 'Riesenkeule':{ mace:['kolben','rippen','knolle'] },
    'Blattspitze':{ point:['blatt','ahle','dreieck'] }, 'Breitspitze':{ point:['fluegel','breit','dreieck'] }, 'Hakenspitze':{ point:['widerhaken','fluegel'] },
    'Hellebardenspitze':{ point:['breit','fluegel'] }, 'Nadel':{ blade:['spitz','gerade'], fuller:['0'] }, 'Hünenklinge':{ blade:['gerade','flamme','blatt','falchion','hackmesser'] }
  };
  // what a shield's family is bound to: a buckler is held by the grip behind its boss and has no room for a sign
  // armour's family: what leather, mail and plate are worn with (a leather jerkin with no plate on the arms, a plate armour with no bare ones)
  const FAMILY_BOUND={ buckler:{ boss:['kuppel','kegel','dorn','flach'], sign:['keines'] },
    lightArmor:{ helm:['kappe','keiner','nasal','hoerner','kamm','kessel','fluegel','stacheln'], shoulder:['keine','leder','fell'], arms:['bloss','handschuhe'] },
    mediumArmor:{ helm:['nasal','haube','kessel','kappe','kamm','hoerner','fluegel','stacheln','maske'], shoulder:['keine','kette','leder','kuppel','fell'], arms:['kette','armschienen','handschuhe','bloss'] },
    heavyArmor:{ helm:['visier','nasal','kessel','kamm','hoerner','fluegel','stacheln','maske'], shoulder:['kuppel','dorn','gestuft','brechrand','fell'], arms:['platte','armschienen','kette'] } };
  // and how it leans within them (× on the base weight, like a make's): leather mostly with a cap or none, mail with its hood, plate with a visor
  const FAMILY_W={ lightArmor:{ helm:{ kappe:3, keiner:2.5, nasal:0.8 }, shoulder:{ keine:3 }, arms:{ handschuhe:2 } },
    mediumArmor:{ helm:{ haube:2.5, nasal:1.5 }, shoulder:{ kette:2.5, keine:1.5 }, arms:{ kette:3 } },
    heavyArmor:{ helm:{ visier:3, nasal:1 }, shoulder:{ kuppel:1.5, dorn:1.5 }, arms:{ platte:4 } } };
  // a form that hangs on one rolled before it: a painting's second colour is a metal on a colour or a colour on a metal (the rule of the heralds, so it
  // reads from afar); it keeps its draw, its choices come from what was rolled or chosen before it
  const METALS=['gelb','weiss'], COLOURS=['rot','blau','gruen','schwarz','purpur'];
  const DEPENDS={ tincture:f=>METALS.includes(f.field)?COLOURS:METALS };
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
  // a make's shields (merged into its weights): the dwarves' metal-clad heaters with broad rims, a hammer on them; the elves' almond and oval shields,
  // green and white, with no boss and a rim of rawhide; the dark elves' black and purple with a spiked boss and an eye; the orks' bare wood and leather,
  // red and black, tusks and skulls; the goblins' square bucklers of planks; the trolls' slabs; the crypt's black with a white saltire and a skull; hell's
  // red and black, a chevron, a flame
  const SHIELD_W={
    human:{ kshape:{ dreieck:1.3, halbrund:1.5 }, tshape:{ pavese:1.5 }, boss:{ kuppel:1.3 }, rim:{ eisen:1.3 }, cover:{ bemalt:1.5 }, field:{ blau:1.6, rot:1.4, weiss:1.2, gelb:1.2, purpur:0.5 },
      tincture:{ gelb:1.2, weiss:1.2 }, sign:{ sonne:1.5, stern:1.5 } },
    dwarf:{ bshape:{ achteck:4, viereck:1.5, rund:0.6 }, kshape:{ halbrund:4, dreieck:1, mandel:0.2 }, tshape:{ pavese:3, rechteck:2, oval:0.2 }, boss:{ kegel:3, flach:3, kuppel:1, keiner:0.3, dorn:0.3 },
      rim:{ breit:4, nieten:4, eisen:1, leder:0.2, keiner:0.1 }, cover:{ blech:5, bemalt:1, holz:0.5, leder:0.3 }, division:{ geviert:3, balken:3, sparren:2.5, pfahl:1.5, einfarbig:1 },
      field:{ schwarz:2.5, rot:2, blau:0.7, gruen:0.3, purpur:0.2 }, tincture:{ gelb:3 }, sign:{ hammer:2, keines:1.5, sonne:0.3, mond:0.2 } },
    elf:{ bshape:{ rund:1.5, achteck:0.3, viereck:0.1 }, kshape:{ mandel:4, dreieck:1, halbrund:0.5 }, tshape:{ oval:4, gewoelbt:2, rechteck:0.3, pavese:0.2 }, boss:{ keiner:3, kuppel:1, flach:0.5, kegel:0.3, dorn:0.1 },
      rim:{ leder:3, keiner:2, eisen:0.6, breit:0.2, nieten:0.1 }, cover:{ bemalt:1.5, leder:2, blech:0.2 }, division:{ bord:3, pfahl:2.5, einfarbig:1.5, geviert:0.4, kreuz:0.2, schraegkreuz:0.2 },
      field:{ gruen:5, blau:1.5, weiss:1.5, rot:0.3, schwarz:0.3, purpur:0.3 }, tincture:{ weiss:2 }, sign:{ mond:2.5, baum:2, stern:1.5, keines:0.8 } },
    darkelf:{ kshape:{ mandel:2.5, dreieck:1.5 }, tshape:{ oval:2, pavese:1.5 }, boss:{ dorn:4, kegel:1.5, kuppel:0.5 }, rim:{ nieten:1, breit:0.6, keiner:0.5, leder:0.5 }, cover:{ bemalt:1.5, leder:1.5, holz:0.3 },
      division:{ schraeg:3, schraegkreuz:1.5, sparren:1.5, einfarbig:1.2, bord:1, geviert:0.5 }, field:{ schwarz:5, purpur:5, rot:0.6, blau:0.4, gelb:0.3, gruen:0.2 }, tincture:{ weiss:2, gelb:0.6 },
      sign:{ auge:2.5, mond:1.5, stern:0.5, keines:0.7, sonne:0 } },
    ork:{ bshape:{ viereck:1.5 }, kshape:{ dreieck:1.5, mandel:0.3 }, tshape:{ rechteck:2, gewoelbt:0.5, pavese:0.4, oval:0.3 }, boss:{ dorn:5, kegel:1.5, kuppel:0.6, flach:0.6 },
      rim:{ leder:2, keiner:1.5, nieten:1.5, eisen:0.6, breit:0.6 }, cover:{ holz:3, leder:3, bemalt:0.8, blech:0.3 }, division:{ einfarbig:1.5, schraeg:1.5, sparren:0.8, bord:0.2, kreuz:0.2 },
      field:{ rot:3, schwarz:3, gruen:0.3, blau:0.2, purpur:0.2 }, tincture:{ weiss:1.2, gelb:0.8 }, sign:{ hauer:2.5, schaedel:2, keines:0.6, mond:0.2, sonne:0, stern:0 } },
    goblin:{ bshape:{ viereck:4, rund:0.6 }, kshape:{ dreieck:2, halbrund:0.3 }, tshape:{ rechteck:3, gewoelbt:0.4, pavese:0.2 }, boss:{ keiner:2, flach:1.5, kuppel:0.6 }, rim:{ keiner:4, leder:3, eisen:0.3, nieten:0.3, breit:0.1 },
      cover:{ holz:4, leder:1.5, bemalt:0.5, blech:0.2 }, division:{ einfarbig:2, schraeg:1 }, field:{ gruen:2, gelb:1.5, blau:0.3 }, sign:{ keines:1, schaedel:0.6, hauer:0.6, auge:0.6, sonne:0.2, stern:0.2 } },
    troll:{ bshape:{ rund:1.5 }, kshape:{ dreieck:1.5, mandel:0.3 }, tshape:{ rechteck:4, oval:0.5, pavese:0.2 }, boss:{ flach:4, keiner:1.5, kuppel:0.6, dorn:0.6 }, rim:{ keiner:2, leder:2, breit:1.5, nieten:0.6 },
      cover:{ holz:5, leder:1, blech:0.4, bemalt:0.3 }, sign:{ keines:1.5, schaedel:0.5, sonne:0.1, stern:0.1 } },
    undead:{ kshape:{ mandel:1.5 }, tshape:{ pavese:1.5 }, boss:{ dorn:1.5, keiner:1.5, flach:1.2 }, rim:{ nieten:1.5, keiner:1 }, cover:{ bemalt:1.5, holz:0.6, blech:0.6 },
      division:{ schraegkreuz:4, schraeg:1.5, einfarbig:1.2, bord:1, kreuz:0.2 }, field:{ schwarz:5, purpur:4, gruen:0.6, rot:0.4, blau:0.3, gelb:0.2 }, tincture:{ weiss:3, gelb:0.4 },
      sign:{ schaedel:4, mond:1, keines:0.6, stern:0.2, sonne:0 } },
    infernal:{ kshape:{ dreieck:2, mandel:1 }, tshape:{ pavese:1.5, oval:0.5 }, boss:{ dorn:4, kegel:2, kuppel:0.6 }, rim:{ breit:1.5, nieten:1.5, leder:0.2 }, cover:{ blech:2, bemalt:1.5, holz:0.2 },
      division:{ sparren:3, schraeg:2, einfarbig:1, bord:0.6, geviert:0.5 }, field:{ rot:4, schwarz:4, weiss:0.2, blau:0.1, gruen:0.1 }, tincture:{ gelb:3, weiss:0.4 },
      sign:{ flamme:3, auge:2, schaedel:1.5, keines:0.5, mond:0.2, sonne:0, stern:0 } }
  };
  Object.keys(SHIELD_W).forEach(k=>Object.assign(STYLES[k].w,SHIELD_W[k]));
  // a make's armour (merged into its weights; its fittings' metal is its weapons', fit): the humans' kettle hats, visors and gambesons; the dwarves' masks,
  // fluted plate, scales and stacked shoulders; the elves' winged helms, scales and high-ridged shoulders, often bare-headed; the dark elves' masks and
  // spikes, lamellar, spiked shoulders; the orks' horns and spikes, fur and studs, fur collars; the goblins' caps and studded leather; the trolls' bare
  // heads, fur and plain slabs; the crypt's masks, mail and spikes; hell's horns, spikes and scales
  const ARMOUR_W={
    human:{ helm:{ kessel:1.5, visier:1.3, kamm:1.2, nasal:1.2 }, lbody:{ gesteppt:2.5 }, mbody:{ kette:1.5, brigantine:1.8 }, hbody:{ grat:1.5, glatt:1.2 },
      shoulder:{ kuppel:1.5, brechrand:1.5, fell:0.3 }, arms:{ handschuhe:1.2 } },
    dwarf:{ helm:{ maske:1.5, kessel:1.5, nasal:1.3, hoerner:0.6, keiner:0.2, kappe:0.5 }, lbody:{ nieten:3, gesteppt:0.5 }, mbody:{ schuppen:2.5, lamellen:1.2 },
      hbody:{ riefen:2.5, grat:1.5, muskel:0.2 }, shoulder:{ gestuft:3, kuppel:1.5, dorn:0.3, fell:0.5 }, arms:{ platte:1.5, armschienen:1.2 } },
    elf:{ helm:{ fluegel:2.5, keiner:2, kappe:1.5, kamm:1.2, hoerner:0, kessel:0.3, visier:0.5 }, lbody:{ schuppen:2.5, gesteppt:1, nieten:0.3 }, mbody:{ schuppen:3, lamellen:1.5, brigantine:0.3 },
      hbody:{ glatt:2, muskel:1.5, riefen:1.5, grat:0.6 }, shoulder:{ brechrand:2.5, gestuft:2, kuppel:0.8, dorn:0 }, arms:{ armschienen:2.5, handschuhe:1.5 } },
    darkelf:{ helm:{ maske:3, stacheln:1.5, kamm:1.5, fluegel:0.8, kessel:0.2 }, lbody:{ schuppen:2, nieten:1.5, gesteppt:0.3 }, mbody:{ lamellen:2.5, schuppen:2, brigantine:0.5 },
      hbody:{ riefen:1.5, muskel:1.5, glatt:1.2 }, shoulder:{ dorn:2.5, gestuft:2, brechrand:1.5 }, arms:{ armschienen:2 } },
    ork:{ helm:{ hoerner:3, stacheln:2.5, kappe:1.5, keiner:1.5, maske:0.5, visier:0.3, kessel:0.3, kamm:0.3 }, lbody:{ fell:3, nieten:2, gesteppt:0.2 }, mbody:{ schuppen:1.5, brigantine:0.3 },
      hbody:{ glatt:2, riefen:0.2, muskel:0.5 }, shoulder:{ fell:3, dorn:3, leder:1.5, brechrand:0.3, gestuft:0.5 }, arms:{ handschuhe:1.5, armschienen:1.5, kette:0.5 } },
    goblin:{ helm:{ kappe:3, keiner:2.5, stacheln:1, hoerner:1, visier:0.2, kessel:0.5 }, lbody:{ nieten:2, fell:1.5, gesteppt:0.3 }, mbody:{ kette:1.5, brigantine:0.3 },
      hbody:{ glatt:2 }, shoulder:{ leder:2, keine:1.5, fell:1 }, arms:{ handschuhe:2, bloss:1.5 } },
    troll:{ helm:{ keiner:2.5, kappe:2, hoerner:1.5, kessel:0.5, visier:0.2, kamm:0.3 }, lbody:{ fell:3, gesteppt:0.2 }, mbody:{ kette:1.5, lamellen:0.5 }, hbody:{ glatt:3, riefen:0.2, muskel:0.3 },
      shoulder:{ fell:3, kuppel:1.5, brechrand:0.2 }, arms:{ bloss:2, handschuhe:1.5 } },
    undead:{ helm:{ maske:2, stacheln:1.5, haube:1.5, hoerner:1, kessel:0.5, kamm:0.5 }, lbody:{ schuppen:1.5, nieten:1.5 }, mbody:{ kette:2, schuppen:1.5 }, hbody:{ riefen:1.5, grat:1.5, muskel:0.3 },
      shoulder:{ dorn:2, gestuft:1.5, kette:1.5 }, arms:{ kette:1.5 } },
    infernal:{ helm:{ hoerner:3, stacheln:2.5, maske:1.5, visier:0.8, kessel:0.2, kappe:0.3 }, lbody:{ schuppen:2, gesteppt:0.2 }, mbody:{ schuppen:3, lamellen:1, brigantine:0.3 },
      hbody:{ grat:1.5, muskel:1.5, riefen:1.5 }, shoulder:{ dorn:3, brechrand:1.5, gestuft:1 }, arms:{ platte:1.5, armschienen:1.5 } }
  };
  Object.keys(ARMOUR_W).forEach(k=>{ const w=STYLES[k].w; Object.assign(w,ARMOUR_W[k]); if(w.fit) w.trim=w.fit; });       // (armour's fittings as the make's weapons')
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
  function pick(slot,x,style,bound,lean){       // (x: the slot's draw; lean: the family's weights, armour's)
    const S=STYLES[style]||STYLES.human, mul=(S.w&&S.w[slot])||{}, allow=bound&&bound[slot], fw=(lean&&lean[slot])||{};
    // (a form of weight 0 belongs to the makes that name it: their number is its weight, the skull pommel of the crypt)
    const list=optsOf(slot).map(([id,,w])=>[id,(allow&&!allow.includes(id))?0:(w===0?(mul[id]||0):w*(mul[id]!==undefined?mul[id]:1))*(fw[id]!==undefined?fw[id]:1)]);
    const sum=list.reduce((a,[,w])=>a+w,0);
    if(sum<=0){ const first=allow&&allow[0]; return first||list[0][0]; }
    let at=x*sum; for(const [id,w] of list){ if(at<w) return id; at-=w; } return list[list.length-1][0];
  }
  // the forms of one piece: its weapon sprite (dolch, schwert, axt, ...), its shield's or its armour's family (buckler, kite, tower; lightArmor, ...), its
  // seed, its make, its head's name (partsOf), and what was chosen by hand (o: a form per slot, as the workshop or a smith picks it). null for what has
  // no forms (staffs, bows)
  function roll(sprite,seed,mk,headName,o){
    const slots=SLOTS[sprite]; if(!slots) return null;
    const style=o&&STYLES[o.style]?o.style:styleOf(mk), r=stream((seed|0)>>>0), bound=HEAD_BOUND[headName]||FAMILY_BOUND[sprite]||null, S=STYLES[style];       // (another make chosen by hand: the same seed rolled as that make rolls it)
    const xs=slots.map(()=>r()), lc=S.leather[Math.floor(r()*S.leather.length)], cc=S.cord[Math.floor(r()*S.cord.length)];       // (one draw per slot whatever the weights, so a slot's change never moves the others)
    const f={ style }, hand=k=>!!o&&optsOf(k).some(q=>q[0]===o[k]);       // (a form chosen by hand: o, as the workshop or a smith picks it)
    slots.forEach((slot,i)=>{ const dep=DEPENDS[slot], b=dep?Object.assign({},bound,{ [slot]:dep(f) }):bound;
      f[slot]=hand(slot)?o[slot]:pick(slot,xs[i],style,b,FAMILY_W[sprite]); });
    f.wc=f.wrap==='kordel'?cc:LEATHER[lc];       // (the grip's colour: the make's leather or cord; a shield's and armour's leather)
    if(f.helm) f.ac=cc;       // (armour's cloth, a gambeson's or a brigantine's: the make's cord)
    if(f.blade&&!['gerade','spitz','blatt','sax','saebel'].includes(f.blade)) f.fuller='0';       // (a fuller only where a blade has the room)
    return f;
  }
  const nameOf=(slot,id)=>{ const q=optsOf(slot).find(x=>x[0]===id); return q?q[1]:id; };
  // what the inspector says of the make and the forms: "Orkwerk: Hakenklinge, Dornenparier, Kordelgriff, Dornknauf"; of a shield's: "Menschenwerk:
  // Halbrundschild, Kuppelbuckel, bemalt in Blau, mit Sparren in Gelb, Zeichen der Sonne"; of armour's: "Zwergenwerk: Maskenhelm, geriefelte Brustplatte,
  // gestufte Schultern, Plattenarme, Goldbeschläge"
  const PARTED=['gespalten','geteilt','geviert','schraeg'];
  function text(sprite,f,pm){
    if(!f) return '';
    const S=STYLES[f.style]||STYLES.human, parts=[];
    if(f.cover){ const shape=(SLOTS[sprite]||[])[0]; parts.push(nameOf(shape,f[shape]));
      if(f.boss!=='keiner') parts.push(nameOf('boss',f.boss)); if(f.rim!=='eisen') parts.push(nameOf('rim',f.rim));
      if(f.cover!=='bemalt') parts.push(nameOf('cover',f.cover));
      else { const F=nameOf('field',f.field), T=nameOf('tincture',f.tincture), d=f.division;
        if(d==='einfarbig') parts.push(`bemalt in ${F}`); else if(PARTED.includes(d)) parts.push(`${nameOf('division',d)} in ${F} und ${T}`); else parts.push(`bemalt in ${F}`,`${nameOf('division',d)} in ${T}`); }
      if(f.sign!=='keines') parts.push(nameOf('sign',f.sign));
      return S.n+': '+parts.join(', '); }
    if(f.helm){ (SLOTS[sprite]||[]).forEach(slot=>{ const id=f[slot]; if((slot==='shoulder'&&id==='keine')||(slot==='arms'&&id==='bloss')||(slot==='trim'&&id==='gleich')) return; parts.push(nameOf(slot,id)); });
      return S.n+': '+parts.join(', '); }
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

  // ---- a shield's face: what shield3d (svg-rig.js) lays on it ----
  // In the shield's measure: its outline about ±1 across, x to the right as its face is seen, y down, the boss at 0,0. { outline, edge, boss, layers }: edge
  // the colour of its thickness (seen from the side), boss its kind (shield3d models it in space), layers what lies on the face: { poly, fill, dz, sw } a
  // shape (sw its outline), { line, w, col, dz } a stroke, { segs:[[a,b]...], w, col, dz } short strokes (stitches). A colour is a CSS colour or the shield's
  // own ('@wood', '@metal', '@metalDark': the metal of its make, Rig3D's ITEM_SHIELD); a width in the shield's measure; dz above the face (the rim 0 < the
  // field < its cover's seams < the painting < the sign).
  const arc=(cx,cy,rx,ry,a0,a1,n)=>Array.from({ length:n+1 },(_,i)=>{ const a=a0+(a1-a0)*i/n; return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)]; });
  const OUTLINE={       // (convex all: the rim is the outline moved in, the painting cut to it)
    rund:circle(0,0,1,1,20), achteck:circle(0,0,1.04,1.04,8,Math.PI/8), viereck:[[-0.88,-0.88],[0.88,-0.88],[0.88,0.88],[-0.88,0.88]],
    dreieck:[[-1,-1.1],[1,-1.1],[0.9,0.3],[0,1.45],[-0.9,0.3]], mandel:arc(0,-0.48,0.88,0.88,Math.PI,2*Math.PI,10).concat([[0,1.62]]),
    halbrund:[[-0.95,-1.1],[0.95,-1.1]].concat(arc(0,0.18,0.95,1.18,0,Math.PI,12)),
    rechteck:[[-0.8,-1.4],[0.8,-1.4],[0.8,1.3],[-0.8,1.3]], gewoelbt:arc(0,-0.95,0.8,0.5,Math.PI,2*Math.PI,10).concat([[0.8,1.12],[0.62,1.32],[-0.62,1.32],[-0.8,1.12]]),
    oval:circle(0,0,0.84,1.4,22), pavese:[[-0.62,-1.46],[0.62,-1.46],[0.84,-1.22],[0.86,1.3],[-0.86,1.3],[-0.84,-1.22]]
  };
  const TINCT={ rot:'#8c2a22', blau:'#2c4272', gruen:'#36582e', schwarz:'#242228', weiss:'#d8d0bc', gelb:'#c99d36', purpur:'#5c2c60' };
  const RIM_W={ eisen:0.09, breit:0.2, nieten:0.12, leder:0.12, keiner:0 }, RAWHIDE='#a48660', SEAM='rgba(20,12,8,0.45)';
  const area2=P=>P.reduce((a,p,i)=>{ const q=P[(i+1)%P.length]; return a+p[0]*q[1]-q[0]*p[1]; },0);
  // a convex outline moved inward by d: each side along its normal, the corners where the moved sides meet
  function inset(P,d){
    const n=P.length, s=area2(P)>0?1:-1, L=P.map((p,i)=>{ const q=P[(i+1)%n], dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1; return [p[0]-dy/l*s*d,p[1]+dx/l*s*d,dx,dy]; });
    return L.map((a,i)=>{ const b=L[(i+n-1)%n], den=b[2]*a[3]-b[3]*a[2]; if(Math.abs(den)<1e-9) return [a[0],a[1]];
      const t=((a[0]-b[0])*a[3]-(a[1]-b[1])*a[2])/den; return [b[0]+b[2]*t,b[1]+b[3]*t]; });
  }
  // a shape cut to a convex outline (Sutherland and Hodgman: the shape may be hollow, the outline not)
  function clip(S,C){
    const s=area2(C)>0?1:-1; let out=S;
    for(let i=0;i<C.length&&out.length;i++){ const p=C[i], q=C[(i+1)%C.length], side=v=>s*((q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0])), inp=out; out=[];
      inp.forEach((a,j)=>{ const b=inp[(j+1)%inp.length], da=side(a), db=side(b); if(da>=0) out.push(a); if((da>=0)!==(db>=0)){ const t=da/(da-db); out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]); } }); }
    return out;
  }
  const spanAt=(P,x)=>{ let y0=Infinity, y1=-Infinity; P.forEach((p,i)=>{ const q=P[(i+1)%P.length]; if((p[0]-x)*(q[0]-x)<=0&&p[0]!==q[0]){ const y=p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]); y0=Math.min(y0,y); y1=Math.max(y1,y); } }); return y1>y0?[y0,y1]:null; };
  const wideAt=(P,y)=>{ let x0=Infinity, x1=-Infinity; P.forEach((p,i)=>{ const q=P[(i+1)%P.length]; if((p[1]-y)*(q[1]-y)<=0&&p[1]!==q[1]){ const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]); x0=Math.min(x0,x); x1=Math.max(x1,x); } }); return x1>x0?[x0,x1]:null; };
  // a point every step along a closed outline (half a step in), with the way the outline runs there
  function along(P,step,fn){ let acc=step/2; P.forEach((a,i)=>{ const b=P[(i+1)%P.length], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy); if(!l) return;
    while(acc<=l){ fn([a[0]+dx*acc/l,a[1]+dy*acc/l],[dx/l,dy/l]); acc+=step; } acc-=l; }); }
  const strip=(a,b,w)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, nx=-dy/l*w/2, ny=dx/l*w/2; return [[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]; };
  // the signs, in a box of ±1: their shapes (hole: what shows the face through them)
  const star=(n,ro,ri)=>Array.from({ length:2*n },(_,i)=>{ const a=-Math.PI/2+i*Math.PI/n, r=i%2?ri:ro; return [r*Math.cos(a),r*Math.sin(a)]; });
  const lens=()=>{ const up=[], dn=[]; for(let i=0;i<=10;i++){ const x=-1+i/5; up.push([x,-0.55*(1-x*x)]); dn.push([-x,0.55*(1-x*x)]); } return up.concat(dn.slice(1,-1)); };
  const SIGN={
    sonne:[{ poly:star(12,1,0.62) }], stern:[{ poly:star(5,1,0.42) }],
    mond:[{ poly:arc(0,-0.15,0.9,0.9,-0.53,Math.PI+0.53,14).concat(arc(0,-0.53,0.78,0.78,Math.PI+0.096,-0.096,12)) }],
    schaedel:[{ poly:circle(0,-0.18,0.78,0.72,16) },{ poly:[[-0.42,0.3],[0.42,0.3],[0.34,0.88],[-0.34,0.88]] },{ poly:circle(-0.3,-0.12,0.2,0.22,10), hole:true },
      { poly:circle(0.3,-0.12,0.2,0.22,10), hole:true },{ poly:[[0,0.18],[0.1,0.4],[-0.1,0.4]], hole:true }],
    baum:[{ poly:[[-0.13,0.15],[0.13,0.15],[0.2,0.95],[-0.2,0.95]] },{ poly:circle(0,-0.32,0.68,0.6,16) }],
    hammer:[{ poly:[[-0.1,-0.4],[0.1,-0.4],[0.12,0.95],[-0.12,0.95]] },{ poly:[[-0.62,-0.9],[0.62,-0.9],[0.62,-0.32],[-0.62,-0.32]] }],
    auge:[{ poly:lens() },{ poly:circle(0,0,0.32,0.32,12), hole:true }],
    hauer:[-1,1].map(s=>({ poly:[[s*0.62,0.9],[s*0.66,0.3],[s*0.52,-0.32],[s*0.22,-0.92],[s*0.32,-0.24],[s*0.36,0.32],[s*0.24,0.9]] })),
    flamme:[{ poly:[[0,-1],[0.26,-0.46],[0.52,-0.62],[0.56,-0.06],[0.66,0.36],[0.46,0.8],[0,0.96],[-0.46,0.8],[-0.66,0.36],[-0.5,-0.14],[-0.38,-0.66],[-0.14,-0.24]] }]
  };
  function shield(fam,f){
    const slots=SLOTS[fam]; if(!slots||!f||!f.cover) return null;
    const outline=OUTLINE[f[slots[0]]]||OUTLINE.rund, rimW=RIM_W[f.rim]||0, field=rimW?inset(outline,rimW):outline, L=[];
    const leather=f.wc||LEATHER.brown, back={ bemalt:TINCT[f.field]||TINCT.rot, holz:'@wood', leder:leather, blech:'@metal' }[f.cover]||'@wood';
    const rimCol=f.rim==='leder'?RAWHIDE:(rimW?'@metal':null);
    if(rimCol) L.push({ poly:outline, fill:rimCol, dz:0, sw:0.9 });       // the rim round the face, the field inside it
    L.push({ poly:field, fill:back, dz:0.001, sw:rimCol?0.45:0.9 });
    if(f.cover==='holz') (fam==='tower'?[-0.4,0,0.4]:(fam==='buckler'?[-0.36,0.36]:[-0.5,0,0.5])).forEach(x=>{ const s=spanAt(field,x); if(s) L.push({ line:[[x,s[0]+0.03],[x,s[1]-0.03]], w:0.035, col:SEAM, dz:0.0015 }); });       // its planks
    else if(f.cover==='leder'){ const segs=[]; along(inset(field,0.07),0.15,(p,d)=>segs.push([[p[0]-d[0]*0.045,p[1]-d[1]*0.045],[p[0]+d[0]*0.045,p[1]+d[1]*0.045]])); L.push({ segs, w:0.03, col:lighten(leather,0.45), dz:0.0015 }); }       // stitched round its edge
    else if(f.cover==='blech'){ const v=spanAt(field,0), h=wideAt(field,0), rv=[];       // four plates, riveted along their seams
      if(v){ L.push({ line:[[0,v[0]],[0,v[1]]], w:0.03, col:SEAM, dz:0.0015 }); for(let y=v[0]+0.2;y<v[1]-0.1;y+=0.32) if(Math.abs(y)>0.3) rv.push([0.09,y]); }
      if(h){ L.push({ line:[[h[0],0],[h[1],0]], w:0.03, col:SEAM, dz:0.0015 }); for(let x=h[0]+0.2;x<h[1]-0.1;x+=0.32) if(Math.abs(x)>0.3) rv.push([x,0.09]); }
      rv.forEach(([x,y])=>L.push({ poly:circle(x,y,0.04,0.04,6), fill:'@metalDark', dz:0.0016, sw:0 })); }
    else {       // painted: the division in the second colour, cut to the field
      const T=TINCT[f.tincture]||TINCT.gelb, B=4, paint=pts=>{ const q=clip(pts,field); if(q.length>2) L.push({ poly:q, fill:T, dz:0.002, sw:0 }); };
      switch(f.division){
        case 'gespalten': paint([[0,-B],[B,-B],[B,B],[0,B]]); break;
        case 'geteilt': paint([[-B,0],[B,0],[B,B],[-B,B]]); break;
        case 'geviert': paint([[0,-B],[B,-B],[B,0],[0,0]]); paint([[-B,0],[0,0],[0,B],[-B,B]]); break;
        case 'schraeg': paint([[-B,-B],[B,B],[-B,B]]); break;       // (from the upper left down to the right)
        case 'sparren': paint([[-2,1.95],[0,-0.55],[2,1.95],[2,2.5],[0,0],[-2,2.5]]); break;
        case 'kreuz': paint(strip([0,-B],[0,B],0.34)); paint(strip([-B,0],[B,0],0.34)); break;
        case 'schraegkreuz': paint(strip([-B,-B],[B,B],0.32)); paint(strip([B,-B],[-B,B],0.32)); break;
        case 'balken': paint(strip([-B,0],[B,0],0.5)); break;
        case 'pfahl': paint(strip([0,-B],[0,B],0.52)); break;
        case 'bord': L.push({ poly:field, fill:T, dz:0.0018, sw:0 },{ poly:inset(field,0.18), fill:back, dz:0.0019, sw:0 }); break;
      }
    }
    if(f.tshape==='pavese'){ const s=spanAt(field,0); if(s) L.push({ line:[[0.06,s[0]+0.05],[0.06,s[1]-0.05]], w:0.1, col:'rgba(0,0,0,0.3)', dz:0.003 },{ line:[[-0.05,s[0]+0.05],[-0.05,s[1]-0.05]], w:0.06, col:'rgba(255,255,255,0.22)', dz:0.003 }); }       // the pavise's ridge
    if(f.rim==='nieten') along(inset(outline,rimW/2),0.3,p=>L.push({ poly:circle(p[0],p[1],0.045,0.045,8), fill:'rgba(255,255,255,0.45)', dz:0.0035, sw:0 }));       // the studs round it
    else if(f.rim==='leder'){ const segs=[]; along(inset(outline,rimW/2),0.16,(p,d)=>segs.push([[p[0]+d[1]*0.045,p[1]-d[0]*0.045],[p[0]-d[1]*0.045,p[1]+d[0]*0.045]])); L.push({ segs, w:0.025, col:'#5a4630', dz:0.0035 }); }       // the rawhide lashed on
    const sg=SIGN[f.sign]; if(sg){       // the sign: in the middle, or above the boss; in the second colour on one colour, else in a third (on bare wood and leather the metal, on metal the colour)
      const boss=f.boss!=='keiner', P=boss?[0,fam==='tower'?-0.84:-0.66]:[0,fam==='kite'?-0.16:0], k=boss?(fam==='tower'?0.34:0.3):0.56;
      const metal=METALS.includes(f.field)?f.field:f.tincture, colour=COLOURS.includes(f.field)?f.field:f.tincture;
      const c=TINCT[f.cover==='bemalt'?(['einfarbig','bord'].includes(f.division)?f.tincture:['schwarz','weiss','gelb'].find(t=>t!==f.field&&t!==f.tincture)):(f.cover==='blech'?colour:metal)]||TINCT.gelb;
      sg.forEach(l=>L.push({ poly:l.poly.map(([x,y])=>[P[0]+x*k,P[1]+y*k]), fill:l.hole?back:c, dz:l.hole?0.0042:0.004, sw:l.hole?0:0.4 })); }
    return { outline, edge:f.rim==='leder'?'#6e5a40':(rimW?'@metalDark':'#2e2118'), boss:f.boss, layers:L };
  }
  // ---- armour: how the figures' rig (armour() in svg-rig.js) draws the forms: the helm's style, and the colours of the fittings, the leather, the cloth
  // of a gambeson or a brigantine and the fur ----
  const HELM_STYLE={ nasal:'plain', kappe:'cap', kamm:'crest', hoerner:'horns', kessel:'kettle', visier:'visor', haube:'coif', keiner:'none', fluegel:'wings', stacheln:'spikes', maske:'mask' };
  const FUR={ human:'#6a5440', dwarf:'#5a4434', elf:'#8a7a60', darkelf:'#2e2a30', ork:'#3e3228', goblin:'#7a6448', troll:'#5e5e58', undead:'#4a443c', infernal:'#3a2a26' };
  function armourColours(f){
    const t=f&&f.trim&&FIT[f.trim], wc=(f&&f.wc&&f.wc[0]==='#')?f.wc:LEATHER.brown;
    const ac=(f&&f.ac)||'#8a7a5a';
    return { trim:t?t[0]:null, trimDark:t?t[1]:null, leather:wc, cloth:ac, clothDark:darken(ac,0.45), fur:FUR[f&&f.style]||FUR.human };
  }
  return { OPTS, SLOTS, SLOT_NAME, STYLES, STYLE_ORDER, STYLE_OF_RACE, HEAD_BOUND, FAMILY_BOUND, FAMILY_W, styleOf, roll, text, nameOf, shapes, layout, shield, TINCT,
    HELM_STYLE, armourColours };
})();
