// Load order (since December 2026 the level game is split into game/*.js): the scripts of index.html load one after another and share their
// names, but a function is only known once its file has loaded. Code that runs while a file loads (not inside a function, or in a function run at
// once: an IIFE, a forEach/map/... callback) must not call a function of a later file. Handlers and table entries run later and may. And no file
// of game/ but the last starts a timer or a frame loop while loading (the browser may run it between two files).
// Runs without a browser (espree, the parser of ESLint). Usage: node tests/load-order.js
const fs=require('fs'), path=require('path'); const { finish }=require('./lib');
const espree=require('espree');
const ROOT=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const files=[...html.matchAll(/<script src="([^"?]+)(?:\?v=[0-9a-f]*)?"><\/script>/g)].map(m=>m[1]).filter(f=>!f.startsWith('lib/'));       // (without the version stamp)
const asts=files.map(f=>espree.parse(fs.readFileSync(path.join(ROOT,f),'utf8'),{ ecmaVersion:'latest', sourceType:'script', loc:true }));
const declIn=new Map(); asts.forEach((a,i)=>a.body.forEach(s=>{ if((s.type==='FunctionDeclaration'||s.type==='ClassDeclaration')&&!declIn.has(s.id.name)) declIn.set(s.id.name,i); }));
const ITER=new Set(['forEach','map','filter','reduce','some','every','find','findIndex','sort','flatMap']);
const hits=[];
asts.forEach((a,i)=>{
  const visit=(n,parent)=>{
    if(!n||typeof n.type!=='string'||n.type==='FunctionDeclaration') return;
    if(n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression'){
      const call=parent&&parent.type==='CallExpression';
      const iife=call&&parent.callee===n, iter=call&&parent.arguments.includes(n)&&parent.callee.type==='MemberExpression'&&ITER.has(parent.callee.property.name);
      if(!iife&&!iter) return;       // kept for later (a handler, a table entry): not run while loading
    }
    if(n.type==='Identifier' && declIn.has(n.name) && declIn.get(n.name)>i && !(parent&&parent.type==='MemberExpression'&&parent.property===n&&!parent.computed) && !(parent&&parent.type==='Property'&&parent.key===n))
      hits.push(`${files[i]}:${n.loc.start.line} uses ${n.name} while loading, but it is declared in the later ${files[declIn.get(n.name)]}`);
    for(const k of Object.keys(n)){ if(k==='loc'||k==='range') continue; const v=n[k]; if(Array.isArray(v)) v.forEach(x=>visit(x,n)); else if(v&&typeof v.type==='string') visit(v,n); }
  };
  a.body.forEach(s=>visit(s,null));
  // a timer or a frame loop started while loading runs its callback whenever the browser likes, maybe before the later files of game/ have loaded
  // (a frame between two script files: renderLoop met a gameSpeed not yet declared, on GitHub): only the last file of game/ starts them (init)
  const lastGame=files.filter(f=>f.startsWith('game/')).pop();
  if(files[i].startsWith('game/') && files[i]!==lastGame){
    const sched=(n,parent)=>{ if(!n||typeof n.type!=='string'||n.type==='FunctionDeclaration'||n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression') return;
      if(n.type==='CallExpression' && n.callee.type==='Identifier' && /^(requestAnimationFrame|setTimeout|setInterval)$/.test(n.callee.name)) hits.push(`${files[i]}:${n.loc.start.line} starts ${n.callee.name} while loading (only ${lastGame} may, in init)`);
      for(const k of Object.keys(n)){ if(k==='loc'||k==='range') continue; const v=n[k]; if(Array.isArray(v)) v.forEach(x=>sched(x,n)); else if(v&&typeof v.type==='string') sched(v,n); } };
    a.body.forEach(s=>sched(s,null));
  }
});
hits.forEach(h=>console.log('  '+h));
console.log('  '+files.length+' scripts');
// every file the page loads carries its version stamp, so a browser never runs old and new files together (tools/stamp.js; tests/run.sh writes them)
const stale=require('../tools/stamp.js').stale(html); stale.forEach(f=>console.log('  index.html: the version stamp of '+f+' is out of date (node tools/stamp.js)'));
finish('load order of the scripts',[],[hits.length?hits.length+' call(s) into a later script while loading':'',stale.length?stale.length+' stale version stamp(s)':''].filter(Boolean).join(', '));
