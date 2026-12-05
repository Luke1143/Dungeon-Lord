// The design document holds together (docs/design.md, the one design document since December 2026; how it is kept: its head):
//  - its chapters (## N.) and sections (### N.M) are numbered in order, and the table of contents ("Inhalt") lists exactly them;
//  - every "Abschnitt N.M" / "Kapitel N" in it points at a heading that exists (each number of "Abschnitte 6.4 und 6.5" as well), and no stray
//    number follows one ("Abschnitt 6.5 4.6", the leftover of a reference into an old doc);
//  - the code, the tests, the tools and the other notes name no doc that is gone (a path docs/... must exist), and every place that cites the
//    design document by a title (docs/design.md, "Die Vault") finds its heading: the title of exactly one heading (or of one numbered heading among
//    equal ones), or else the start of exactly one.
// Runs without a browser. Usage: node tests/docs.js
const fs=require('fs'), path=require('path'); const { finish }=require('./lib');
const ROOT=path.resolve(__dirname,'..'), read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const DOC='docs/design.md', bad=[];
const plain=t=>t.replace(/\*\([^)]*\)\*/g,'').replace(/[*`]/g,'').trim();   // a title without its markers ("*(im Spiel)*") and formatting

// ---- the headings, outside code blocks ----
const lines=read(DOC).split('\n'); let fence=false;
const text=lines.map(l=>{ if(/^```/.test(l)){ fence=!fence; return ''; } return fence?'':l; });
const heads=[];
text.forEach((l,i)=>{ const m=l.match(/^(#{2,6}) (.*)$/); if(m) heads.push({ line:i+1, level:m[1].length, raw:m[2] }); });
// numbering: ## N. Title and ### N.M Title, in order; deeper headings carry no number
let ch=0, sec=0; const numbered=[];
heads.forEach(h=>{
  if(h.level===2){ const m=h.raw.match(/^(\d+)\. (.+)$/); if(!m){ bad.push(`${DOC}:${h.line}: the chapter "${h.raw}" has no number`); return; }
    ch++; sec=0; if(+m[1]!==ch) bad.push(`${DOC}:${h.line}: chapter ${m[1]}, expected ${ch}`); h.n=m[1]; h.title=m[2]; numbered.push(h); }
  else if(h.level===3){ const m=h.raw.match(/^(\d+)\.(\d+) (.+)$/); if(!m){ bad.push(`${DOC}:${h.line}: the section "${h.raw}" has no number`); return; }
    sec++; if(+m[1]!==ch||+m[2]!==sec) bad.push(`${DOC}:${h.line}: section ${m[1]}.${m[2]}, expected ${ch}.${sec}`); h.n=m[1]+'.'+m[2]; h.title=m[3]; numbered.push(h); }
  else h.title=h.raw;
  h.plain=plain(h.title);
});
// ---- the table of contents: the list after "**Inhalt**" ----
const at=text.findIndex(l=>l.trim()==='**Inhalt**');
if(at<0) bad.push(`${DOC}: no table of contents ("**Inhalt**")`);
else{
  const toc=[]; for(let i=at+1;i<text.length;i++){ const l=text[i]; if(!l.trim()){ if(toc.length) break; continue; } toc.push(l); }
  const want=numbered.map(h=>h.level===2?`- **${h.n}. ${h.plain}**`:`  - ${h.n} ${h.plain}`);
  const n=Math.max(toc.length,want.length);
  for(let i=0;i<n;i++) if(toc[i]!==want[i]){ bad.push(`${DOC}: the table of contents says "${(toc[i]||'(nothing)').trim()}", the headings "${(want[i]||'(nothing)').trim()}"`); break; }
}
// ---- references by number ----
const nums=new Set(numbered.map(h=>h.n)), chapters=new Set(numbered.filter(h=>h.level===2).map(h=>h.n));
text.forEach((l,i)=>{
  for(const m of l.matchAll(/\b(Abschnitte?|Kapiteln?)\s+(\d+(?:\.\d+)?(?:(?:,\s*|\s+(?:und|oder|bis)\s+)\d+(?:\.\d+)?)*)/g)){
    m[2].split(/,\s*|\s+(?:und|oder|bis)\s+/).forEach(n=>{
      if(!nums.has(n)) bad.push(`${DOC}:${i+1}: "${m[0]}" — there is no heading ${n}`);
      else if(m[1].startsWith('Kapitel') && !chapters.has(n)) bad.push(`${DOC}:${i+1}: "${m[0]}" — ${n} is a section, not a chapter ("Abschnitt ${n}")`);
    });
  }
  // a number right after a reference is a leftover of an old one ("Abschnitt 6.5 4.6": section 4.6 of a doc that is gone)
  for(const m of l.matchAll(/\b(?:Abschnitte?|Kapiteln?)\s+\d+(?:\.\d+)?,?\s+\d+\.\d+\b/g)) bad.push(`${DOC}:${i+1}: "${m[0]}" — a number after the reference`);
});
// ---- the rest of the project: paths into docs/ and citations by title ----
// exact title first (of several equal ones, the numbered chapter or section: "Der Dungeon Lord" is chapter 9 and a group in the list of kinds), else the start
const find=title=>{ const exact=heads.filter(h=>h.plain===title), num=exact.filter(h=>h.n); return num.length===1?num:exact.length?exact:heads.filter(h=>h.plain.startsWith(title)); };
const files=[];
const add=(dir,re)=>{ const d=path.join(ROOT,dir); if(fs.existsSync(d)) fs.readdirSync(d).filter(f=>re.test(f)).forEach(f=>files.push(path.join(dir,f))); };
add('.',/\.(js|html|css|md|json)$/); add('game',/\.js$/); add('tests',/\.(js|md|sh)$/); add('tools',/\.(js|md|sh)$/); add('docs/playtests',/\.md$/); add('.github/workflows',/\.ya?ml$/);
let cites=0;
files.filter(f=>!/package-lock\.json$/.test(f)).forEach(f=>read(f).split('\n').forEach((l,i)=>{
  for(const m of l.matchAll(/\bdocs\/[\w\-./]*[\w\-/]/g)){
    const p=m[0].replace(/\/$/,'');
    if(!fs.existsSync(path.join(ROOT,p))) bad.push(`${f}:${i+1}: ${p} does not exist (the docs are merged into ${DOC})`);
  }
  for(const m of l.matchAll(/docs\/design\.md,\s*(?:"([^"]+)"|„([^“]+)“)/g)){
    const title=m[1]||m[2], hits=find(title); cites++;
    if(hits.length!==1) bad.push(`${f}:${i+1}: "${title}" names ${hits.length} headings of ${DOC}${hits.length?' ('+hits.map(h=>h.plain).join(' | ')+')':''}`);
  }
}));
console.log(`  ${numbered.filter(h=>h.level===2).length} chapters, ${numbered.length} numbered headings, ${heads.length} in all; ${files.length} files read, ${cites} citations by title`);
finish('docs (the design document: numbering, contents, references)',[],bad.length?bad.join('\n  '):'');
