// The creatures in the design document agree with the code (docs/design.md; the user, December 2026: no more mix-ups between attributes, classes and
// races). The sections are found by their heading title, at any level, so a renumbering of the chapters does not break the test:
//  - "Die Arten im Spiel": every kind of SPECIES has its row there, once, with its label and the race · class the inspector shows (RACE_CLASS); a retired
//    kind only under "Aus dem Spiel genommen";
//  - nothing brings a retired kind any more: not the Ludus and the arena (arenaKinds), not the realms (heroPool), the wild (FAUNA), the guards and
//    prisoners of the sites, nor the hero keep (its bag in keep.js);
//  - today's race and class names (RACES, CLASSES) are the ones listed under "Rassen" and "Klassen";
//  - "Kampfverhalten": the attributes (STR, DEX, INT, WIS) of every kind are the same there as in "Die Arten im Spiel"; its worked examples of classes
//    ("Ork-Paladin") name a kind (or the Mensch) and a planned class (the table of class tiers under "Klassen"), and its table of roles ("Alle Klassen
//    und ihre Rollen") lists every planned class once;
//  - "Vorlieben" ("Die Räume und ihre Eigenschaften", "Was jede Art mag und hasst"): every trait is one of the seven pairs, and the favourite and avoided
//    rooms of every kind follow from the traits (one + for each trait it likes in the room, one − for each it hates; by score, then in the order of the
//    room table).
// Runs without a browser (tools/headless.js). Usage: node tests/creature-docs.js
const fs=require('fs'), path=require('path'); const { finish }=require('./lib'); const { open }=require('../tools/headless');
const ROOT=path.resolve(__dirname,'..'), read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const DOC=read('docs/design.md'), LINES=DOC.split('\n');
const cells=line=>line.split('|').slice(1,-1).map(c=>c.trim());
const bad=[];
// the text under the one heading whose title (without its number) starts with `title`, up to the next heading of the same or a higher level
const HEADINGS=LINES.map((l,i)=>{ const m=l.match(/^(#{1,6}) (?:\d+(?:\.\d+)*\.? )?(.*)$/); return m?{ i, level:m[1].length, title:m[2] }:null; }).filter(Boolean);
const section=title=>{
  const hits=HEADINGS.filter(h=>h.title.startsWith(title));
  if(hits.length!==1){ bad.push(`docs/design.md: ${hits.length} headings start with "${title}" (one expected)`); return ''; }
  const h=hits[0], next=HEADINGS.find(n=>n.i>h.i&&n.level<=h.level);
  return LINES.slice(h.i+1,next?next.i:LINES.length).join('\n');
};

(async()=>{
  const { browser, page, errs }=await open();
  const code=await page.evaluate(()=>{
    const today=k=>{ const rc=RACE_CLASS[k]||[], r=rc[0]?RACES[rc[0]]:null, c=rc[1]?CLASSES[rc[1]]:null; return r||c ? (r||'—')+' · '+(c||'—') : '—'; };
    const found=[], walk=(o,depth)=>{ if(!o||typeof o!=='object'||depth>6) return; for(const [key,v] of Object.entries(o)){ if((key==='kinds'||key==='heroPool')&&Array.isArray(v)) found.push(...v); else walk(v,depth+1); } };
    walk(OW.REGION_TYPES,0); walk(PLACES,0);
    return { kinds:Object.fromEntries(Object.entries(SPECIES).map(([k,s])=>[k,{ label:s.label, retired:!!s.retired, today:today(k) }])),
      races:Object.values(RACES), classes:Object.values(CLASSES),
      brought:{ 'Ludus und Arena':arenaKinds(), 'Reiche, Kammern':found, Wildnis:Object.keys(FAUNA) } };
  });
  await browser.close();
  const kinds=code.kinds;
  // the hero keep's bag is built inside keepPickKind: read it from the source
  code.brought.Heldenburg=[...read('keep.js').matchAll(/bag\.push\(([^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'([a-z]+)'/g)].map(x=>x[1]));

  // ---- the rows of "Die Arten im Spiel" ----
  const A='"Die Arten im Spiel"';
  const [living,gone]=section('Die Arten im Spiel').split(/^#+ Aus dem Spiel genommen/m);
  if(gone===undefined) bad.push(`${A}: no heading "Aus dem Spiel genommen"`);
  const rowsOf=text=>(text||'').split('\n').filter(l=>/^\|[^|]*\|\s*`[a-z0-9_]+`\s*\|/.test(l)).map(cells);
  const rows=rowsOf(living), goneRows=rowsOf(gone), seen={};
  const docValues={};
  rows.forEach(c=>{
    const [label,key,today,,s,d,i,w]=c, k=key.replace(/`/g,'');
    seen[k]=(seen[k]||0)+1;
    const sp=kinds[k];
    if(!sp){ bad.push(`${A}: \`${k}\` is no kind of SPECIES`); return; }
    if(sp.retired) bad.push(`${A}: \`${k}\` is retired, but listed among the kinds in the game`);
    if(label!==sp.label) bad.push(`${A}: \`${k}\` is called "${label}", the game calls it "${sp.label}"`);
    if(today!==sp.today) bad.push(`${A}: \`${k}\` today "${today}", the inspector shows "${sp.today}"`);
    const v=[s,d,i,w].map(Number);
    if(v.some(x=>!Number.isInteger(x)||x<1||x>40)) bad.push(`${A}: \`${k}\` has attributes ${[s,d,i,w].join('/')} (whole numbers from 1 to 40)`);
    docValues[label]=v.join('/');
  });
  const goneKeys=goneRows.map(c=>c[1].replace(/`/g,''));
  for(const [k,sp] of Object.entries(kinds)){
    if(sp.retired){ if(!goneKeys.includes(k)) bad.push(`${A}: the retired kind \`${k}\` is missing under "Aus dem Spiel genommen"`); }
    else if(!seen[k]) bad.push(`${A}: the kind \`${k}\` (${sp.label}) has no row`);
    else if(seen[k]>1) bad.push(`${A}: the kind \`${k}\` has ${seen[k]} rows`);
  }
  goneKeys.forEach(k=>{ if(!kinds[k]) bad.push(`${A}: \`${k}\` under "Aus dem Spiel genommen" is no kind of SPECIES (a removed entry: take its row out)`); else if(!kinds[k].retired) bad.push(`${A}: \`${k}\` is under "Aus dem Spiel genommen", but SPECIES does not mark it retired`); });
  // ---- nothing brings a retired kind ----
  const retired=Object.keys(kinds).filter(k=>kinds[k].retired);
  for(const [where,list] of Object.entries(code.brought)) retired.forEach(k=>{ if(list.includes(k)) bad.push(`${where} still bring the retired kind ${k}`); });
  // ---- today's race and class names ----
  const listAfter=(text,lead)=>{ const at=text.indexOf(lead); if(at<0) return null; const rest=text.slice(at+lead.length).split('\n\n'); const para=rest.find((p,j)=>j>0&&p.trim()); return para?para.trim().replace(/\.$/,'').split(/,\s*/):null; };
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every(x=>b.includes(x));
  const KL=section('Klassen');
  const races=listAfter(section('Rassen'),'**Heute** gibt es die Rasse nur als Beschriftung'), classes=listAfter(KL,'**Heute** gibt es die Klasse nur als Beschriftung');
  if(!same(races,code.races)) bad.push(`"Rassen": today's races are ${JSON.stringify(races)}, the code has ${JSON.stringify(code.races)}`);
  if(!same(classes,code.classes)) bad.push(`"Klassen": today's classes are ${JSON.stringify(classes)}, the code has ${JSON.stringify(code.classes)}`);
  // ---- the attributes in "Kampfverhalten" ----
  const B='"Kampfverhalten"', BEH=section('Kampfverhalten'), behValues={};
  BEH.split('\n').filter(l=>/^\|[^|]+\|\s*\d+\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*\d+\s*\|/.test(l)).map(cells).forEach(c=>{
    const label=c[0].replace(/\s*\(.*\)$/,''), v=c.slice(1,5).map(Number).join('/');
    if(behValues[label]!==undefined && behValues[label]!==v) bad.push(`${B}: ${label} has the attributes ${behValues[label]} in one table and ${v} in another`);
    behValues[label]=v; });
  for(const [label,v] of Object.entries(docValues)){
    if(behValues[label]===undefined) bad.push(`${B}: no attributes for ${label}`);
    else if(behValues[label]!==v) bad.push(`${B}: ${label} ${behValues[label]}, ${A} ${v}`);
  }
  // the planned classes ("Klassen": the table of class tiers)
  const planned=KL.split('\n').filter(l=>/^\|\s*\d,/.test(l)).flatMap(l=>cells(l)[1].split(/,\s*/).map(n=>n.replace(/\s*\(.*\)$/,'')));
  if(planned.length!==20) bad.push(`"Klassen": ${planned.length} planned classes in the table of tiers (4 + 8 + 8 expected)`);
  Object.keys(behValues).forEach(label=>{
    if(label==='Mensch' || docValues[label]) return;
    const m=label.match(/^(.+?)-(.+)$/);   // a worked example: race-class
    if(!m) bad.push(`${B}: attributes for "${label}", which is no kind of ${A}`);
    else if(m[1]!=='Mensch' && !docValues[m[1]]) bad.push(`${B}: the example "${label}" names no kind of ${A}`);
    else if(!planned.includes(m[2])) bad.push(`${B}: the example "${label}" names no planned class ("Klassen")`);
  });
  const roles=section('Alle Klassen und ihre Rollen').split('\n').filter(l=>/^\|[^|]+\|\s*[123]\s*\|/.test(l)).map(l=>cells(l)[0]);
  planned.forEach(c=>{ const n=roles.filter(r=>r===c).length; if(n!==1) bad.push(`"Alle Klassen und ihre Rollen": the class ${c} has ${n} rows`); });
  roles.forEach(r=>{ if(!planned.includes(r)) bad.push(`"Alle Klassen und ihre Rollen": ${r} is no planned class`); });
  // ---- "Vorlieben": the favourite and avoided rooms follow from the traits ----
  const TRAITS=['Dunkel','Hell','Leise','Laut','Sauber','Schmutzig','Geräumig','Sperrig','Interessant','Langweilig','Gemütlich','Ungemütlich','Heiß','Kalt'];
  const tableRows=(text,n,head)=>text.split('\n').filter(l=>/^\| [A-ZÄÖÜ]/.test(l)).map(cells).filter(c=>c.length===n&&c[0]!==head);
  const R='"Die Räume und ihre Eigenschaften"', W='"Was jede Art mag und hasst"';
  const rooms=tableRows(section('Die Räume und ihre Eigenschaften'),2,'Raum').map(([r,p])=>[r,p.split(/,\s*/)]), prefs=tableRows(section('Was jede Art mag und hasst'),5,'Art');
  if(!rooms.length) bad.push(`${R}: no table of rooms`);
  if(!prefs.length) bad.push(`${W}: no table of likes`);
  rooms.forEach(([r,p])=>{ if(p.length!==3||p.some(x=>!TRAITS.includes(x))) bad.push(`${R}: the room ${r} has the traits ${p.join(', ')} (three of the seven pairs)`); });
  const mark=(list,sign)=>list.map(([r,s])=>r+' '+sign.repeat(Math.abs(s))).join(', ');
  prefs.forEach(([art,likes,hates,fav,avoid])=>{
    const L=likes.split(/,\s*/), H=hates.split(/,\s*/);
    [...L,...H].forEach(x=>{ if(!TRAITS.includes(x)) bad.push(`${W}: ${art} names "${x}", which is no trait`); });
    const score=rooms.map(([r,p])=>[r,p.filter(x=>L.includes(x)).length-p.filter(x=>H.includes(x)).length]);
    const f=mark(score.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),'+'), a=mark(score.filter(x=>x[1]<0).sort((a,b)=>a[1]-b[1]),'−');
    if(f!==fav) bad.push(`${W}: ${art}, Lieblingsräume should be "${f}"`);
    if(a!==avoid) bad.push(`${W}: ${art}, meidet should be "${a}"`);
  });
  console.log(`  ${rows.length} kinds in the game, ${goneRows.length} retired; ${Object.keys(behValues).length} rows of attributes in ${B}; ${planned.length} planned classes, ${roles.length} with their role; ${prefs.length} kinds with their likes, ${rooms.length} rooms`);
  finish('creature-docs (the creatures in docs/design.md agree with the code)', errs, bad.length?bad.join('\n  '):'');
})().catch(e=>{ console.log('FAIL creature-docs: '+e.message); process.exitCode=1; });
