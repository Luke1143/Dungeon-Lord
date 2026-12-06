// The start as on GitHub Pages (user, December 2026: right after a push the site showed no main menu): the game over http, its files cached for ten
// minutes as Pages sends them. Checks that the main menu comes up and every file is asked for with its version stamp (tools/stamp.js); that a reload
// after a deploy runs a changed file and not the old one from the cache (old and new files had not fit together); and that a start which fails
// shows its message and the reason instead of a blank page.
// Usage: node tests/start.js
const http=require('http'), fs=require('fs'), path=require('path'), crypto=require('crypto');
const { finish, GAME }=require('./lib');
const BASE='/Dungeon-Lord/', TYPES={ '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png' };
(async()=>{
  const { chromium }=require('playwright');
  const over=new Map(), missing=new Set(), asked=[];       // what the server sends instead of the file (a deploy), what it does not have, what was asked for
  const srv=http.createServer((q,r)=>{ const u=decodeURIComponent(q.url); if(!u.startsWith(BASE)){ r.writeHead(404); r.end(); return; }
    const rel=u.slice(BASE.length), f=rel.split('?')[0]||'index.html'; asked.push(rel);
    const body=over.has(f)?over.get(f):(!missing.has(f)&&fs.existsSync(path.join(GAME,f))?fs.readFileSync(path.join(GAME,f)):null);
    if(body===null){ r.writeHead(404); r.end(); return; }
    r.writeHead(200,{ 'content-type':TYPES[path.extname(f)]||'application/octet-stream', 'cache-control':'max-age=600' }); r.end(body); });
  await new Promise(res=>srv.listen(0,'127.0.0.1',res));
  const url='http://127.0.0.1:'+srv.address().port+BASE, browser=await chromium.launch(), errs=[], fails=[];
  const look=p=>p.evaluate(()=>({ menu:!document.getElementById('menuScreen').hidden, failed:(document.getElementById('startFailed')||{}).innerText||'' }));
  const page=await (await browser.newContext()).newPage(); page.on('pageerror',e=>errs.push('page: '+e.message));
  // 1. the start: the menu, and every script and the style sheet asked for with its stamp
  await page.goto(url+'?dev'); await page.waitForTimeout(2500);
  let m=await look(page); if(!m.menu||m.failed) fails.push('the main menu did not come up over http'+(m.failed?': '+m.failed:''));
  const html=fs.readFileSync(path.join(GAME,'index.html'),'utf8'), linked=[...html.matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g)].map(x=>x[1]);
  linked.filter(l=>!/\?v=[0-9a-f]{8}$/.test(l)).forEach(l=>fails.push('index.html links '+l+' without a version stamp'));
  linked.filter(l=>!asked.includes(l)).slice(0,3).forEach(l=>fails.push('the page did not ask for '+l));
  // 2. a deploy: one file changes, and its stamp in index.html; a reload must run the new file, not the old one still in the cache
  const core='game/01-core.js', next=fs.readFileSync(path.join(GAME,core),'utf8')+'\nglobalThis.STAMP_PROBE=2;\n', stamp=crypto.createHash('sha1').update(next).digest('hex').slice(0,8);
  over.set(core,next); over.set('index.html',html.replace(/game\/01-core\.js\?v=[0-9a-f]+/,core+'?v='+stamp));
  await page.reload(); await page.waitForTimeout(2500);
  m=await look(page);
  if(await page.evaluate(()=>globalThis.STAMP_PROBE)!==2) fails.push('after a deploy and a reload the page still ran the old '+core+' from the cache');
  if(!m.menu) fails.push('the main menu did not come up after the deploy');
  // 3. a start that fails (a fresh browser, the server lacks a file): the page says so and why instead of staying blank
  over.clear(); missing.add('game/09-worldgen.js');
  const p3=await (await browser.newContext()).newPage(); await p3.goto(url); await p3.waitForTimeout(3000);
  m=await look(p3);
  if(m.menu) fails.push('the main menu came up without game/09-worldgen.js?');
  if(!/could not start/.test(m.failed)||!/09-worldgen\.js/.test(m.failed)) fails.push('a failed start showed '+JSON.stringify(m.failed)+' instead of its message and the missing file');
  await browser.close(); srv.close();
  finish('start (the game over http as on GitHub Pages: version stamps, a reload after a deploy, a failed start)',errs,fails.join('; '));
})();
