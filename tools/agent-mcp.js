// An MCP server for the agent mode (agent.js): it opens the game in a headless Chromium with ?agent and offers DLAgent as tools, so an agent plays
// the way a player does without guessing pixels. Every tool takes an optional `tester`: each name gets a browser page of its own (testers in parallel).
// Plain MCP over stdio (JSON-RPC, one message per line), no libraries besides Playwright.
//   claude mcp add dungeon-lord -- node tools/agent-mcp.js                       (the game from this checkout)
//   DL_GAME_URL=https://luke1143.github.io/Dungeon-Lord/ node tools/agent-mcp.js   (the published game)
// Needs Playwright with Chromium (npm i -g playwright && npx playwright install chromium); NODE_PATH=$(npm root -g) when it is installed globally.
const { chromium }=require('playwright'); const path=require('path');
const URL_=(process.env.DL_GAME_URL||('file://'+path.resolve(__dirname,'..','index.html')));
const withAgent=u=>u+(u.includes('?')?'&':'?')+'agent';
let browser=null; const pages=new Map();

async function page(tester){
  const key=tester||'default';
  if(pages.has(key)) return pages.get(key);
  if(!browser) browser=await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p=await (await browser.newContext({ viewport:{ width:1440, height:900 } })).newPage();
  p._errs=[]; p.on('pageerror',e=>p._errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') p._errs.push(m.text().slice(0,300)); });
  await p.goto(withAgent(URL_)); await p.waitForFunction(()=>window.DLAgent&&DLAgent.on,null,{ timeout:20000 });
  pages.set(key,p); return p;
}
const call=async(tester,fn,args)=>{ const p=await page(tester); return await p.evaluate(([fn,args])=>DLAgent[fn](...args),[fn,args||[]]); };
const S=(props,req)=>({ type:'object', properties:Object.assign({ tester:{ type:'string', description:'Name des Testers; jeder Name hat sein eigenes Spiel (optional)' } },props), required:req||[] });
const num={ type:'number' };

const TOOLS={
  help:   { d:'Kurzhilfe der Agenten-Schnittstelle.', s:S({}), run:a=>call(a.tester,'help') },
  look:   { d:'Was ein Spieler gerade sieht, als Text: Bildschirm, Werte, Ziel, Meldungen seit dem letzten Blick, eigene Wesen, Helden in Sicht, die Karte (nur Gesehenes) mit Legende, die sichtbaren Knöpfe.', s:S({}), run:a=>call(a.tester,'look') },
  press:  { d:'Einen sichtbaren Knopf drücken, nach seinem Text oder Tooltip (auch einem Teil davon), z. B. "New World", "Attack", "Buildings", "Dormitory", "Spells".', s:S({ label:{ type:'string' } },['label']), run:a=>call(a.tester,'press',[a.label]) },
  choose: { d:'Eine Auswahlliste setzen (z. B. which "Language", option "Deutsch").', s:S({ which:{ type:'string' }, option:{ type:'string' } },['which','option']), run:a=>call(a.tester,'choose',[a.which,a.option]) },
  type:   { d:'In ein Eingabefeld tippen (field: Platzhalter oder Beschriftung, z. B. "Seed").', s:S({ field:{ type:'string' }, text:{ type:'string' } },['field','text']), run:async a=>{ await call(a.tester,'focus',[a.field]); return call(a.tester,'type',[a.text]); } },
  place:  { d:'Einen Ort auf der Weltkarte wählen (Nummer oder Name, wie look ihn zeigt), wie ein Klick auf die Karte.', s:S({ place:{ type:'string' } },['place']), run:a=>call(a.tester,'place',[a.place]) },
  tile:   { d:'Ein Feld im Level anklicken (links: graben markieren, Raum setzen, Zauber, Kreatur aufheben ...; rechts: untersuchen).', s:S({ x:num, y:num, button:{ type:'string', enum:['left','right'] } },['x','y']), run:a=>call(a.tester,'tile',[a.x,a.y,a.button]) },
  drag:   { d:'Im Level von (x0,y0) nach (x1,y1) ziehen: ein Rechteck zum Graben markieren oder als gewählten Raum bauen.', s:S({ x0:num, y0:num, x1:num, y1:num },['x0','y0','x1','y1']), run:a=>call(a.tester,'drag',[a.x0,a.y0,a.x1,a.y1]) },
  key:    { d:'Eine Taste drücken (z. B. "Escape", "Home", "m").', s:S({ key:{ type:'string' } },['key']), run:a=>call(a.tester,'key',[a.key]) },
  step:   { d:'Die Zeit im Level laufen lassen: n Ticks (1 Tick = 0,35 s Spielzeit bei normalem Tempo, höchstens 5000). Sonst steht die Zeit.', s:S({ ticks:num },['ticks']), run:a=>call(a.tester,'step',[a.ticks]) },
  screenshot:{ d:'Ein Bild des Bildschirms (nur wenn das Aussehen zählt; kostet mehr als look).', s:S({}), run:async a=>{ const p=await page(a.tester); await p.evaluate(()=>DLAgent.draw()); const b=await p.screenshot({ type:'png' }); return { image:b.toString('base64') }; } },
  errors: { d:'Fehler im Spiel (Seitenfehler und vom Spiel gezählte).', s:S({}), run:async a=>{ const p=await page(a.tester); return (p._errs.length?p._errs.join('\n')+'\n':'')+await call(a.tester,'errors'); } },
  history:{ d:'Den bisherigen Lauf als JSON (Seed und alle Aktionen), zum Nachspielen eines Fehlers mit replay.', s:S({}), run:a=>call(a.tester,'history') },
  replay: { d:'Einen mit history aufgeschriebenen Lauf in einem frischen Spiel genau so noch einmal spielen.', s:S({ history:{ type:'string' } },['history']), run:async a=>{ const k=a.tester||'default'; if(pages.has(k)){ await pages.get(k).close(); pages.delete(k); } return call(a.tester,'replay',[a.history]); } },
  restart:{ d:'Das Spiel dieses Testers neu laden (frischer Stand).', s:S({}), run:async a=>{ const k=a.tester||'default'; if(pages.has(k)){ await pages.get(k).close(); pages.delete(k); } await page(a.tester); return 'neu geladen'; } },
};

const send=m=>process.stdout.write(JSON.stringify(m)+'\n');
async function handle(m){
  const { id, method, params }=m;
  if(method==='initialize') return send({ jsonrpc:'2.0', id, result:{ protocolVersion:(params&&params.protocolVersion)||'2025-06-18', capabilities:{ tools:{} }, serverInfo:{ name:'dungeon-lord', version:'1.0.0' },
    instructions:'Spielt Dungeon Lord wie ein Spieler: look zum Sehen, press/place/tile/drag/key zum Handeln, step lässt Zeit vergehen. Zuerst look.' } });
  if(method==='ping') return send({ jsonrpc:'2.0', id, result:{} });
  if(method==='tools/list') return send({ jsonrpc:'2.0', id, result:{ tools:Object.entries(TOOLS).map(([name,t])=>({ name, description:t.d, inputSchema:t.s })) } });
  if(method==='tools/call'){
    const t=TOOLS[params.name];
    if(!t) return send({ jsonrpc:'2.0', id, result:{ content:[{ type:'text', text:'Unbekanntes Werkzeug '+params.name }], isError:true } });
    try{ const r=await t.run(params.arguments||{});
      const content=r&&r.image?[{ type:'image', data:r.image, mimeType:'image/png' }]:[{ type:'text', text:String(r) }];
      return send({ jsonrpc:'2.0', id, result:{ content } }); }
    catch(e){ return send({ jsonrpc:'2.0', id, result:{ content:[{ type:'text', text:'Fehler: '+e.message }], isError:true } }); }
  }
  if(id!==undefined) send({ jsonrpc:'2.0', id, error:{ code:-32601, message:'Method not found: '+method } });       // (notifications get no answer)
}
let buf='', queue=Promise.resolve();
process.stdin.on('data',d=>{ buf+=d; let i; while((i=buf.indexOf('\n'))>=0){ const line=buf.slice(0,i).trim(); buf=buf.slice(i+1); if(!line) continue;
  let m; try{ m=JSON.parse(line); }catch(e){ continue; } queue=queue.then(()=>handle(m)).catch(e=>process.stderr.write(String(e)+'\n')); } });
process.stdin.on('end',async()=>{ await queue; if(browser) await browser.close(); process.exit(0); });
