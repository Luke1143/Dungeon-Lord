// A browser a playtester drives from the shell: one Chromium page with the game, kept open, controlled over HTTP on localhost.
// Game time is frozen between commands (Playwright's fake clock): it only moves on /wait, so thinking costs no game time.
//   NODE_PATH=$(npm root -g) node tools/playtest-server.js 8701 /path/to/out-dir
//   curl -s localhost:8701/shot?name=start          -> saves out-dir/start.png (look at it with an image viewer)
//   curl -s "localhost:8701/click?x=640&y=400"        (also: dblclick, rclick, move, down, up, drag?x=&y=&x2=&y2=, wheel?dy=)
//   curl -s "localhost:8701/key?k=Space"              (Playwright key names: Escape, Enter, ArrowUp, Digit1, KeyB, ...)
//   curl -s "localhost:8701/type?text=hallo"
//   curl -s "localhost:8701/wait?ms=5000"             lets 5 s of real time pass (the game's own speed setting multiplies it)
//   curl -s localhost:8701/text                       visible text of the page (what a player can read)
//   curl -s localhost:8701/errors                     page errors and console errors so far
//   curl -s localhost:8701/report                     the game's own bug report (Fehlerbericht: map, creatures, recent events)
//   curl -s -X POST --data-binary @expr.js localhost:8701/eval   evaluates an expression in the page (for looking, not for playing)
//   curl -s localhost:8701/quit
const { chromium }=require('playwright'); const http=require('http'), path=require('path'), fs=require('fs'), url=require('url');
const PORT=+process.argv[2]||8701, OUT=path.resolve(process.argv[3]||'playtest-out'), GAME=process.env.GAME||path.resolve(__dirname,'..');
const VW=1440, VH=900;
fs.mkdirSync(OUT,{ recursive:true });

(async()=>{
  const browser=await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const ctx=await browser.newContext({ viewport:{ width:VW, height:VH }, deviceScaleFactor:1 });
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push('page: '+e.message)); page.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,300)); });
  const AGENT=!!process.env.AGENT;       // AGENT=1: the game's agent mode (agent.js): time only moves by DLAgent.step, nothing is drawn unless asked
  if(!AGENT) await page.clock.install();
  await page.goto('file://'+GAME+'/index.html'+(AGENT?'?agent':''));
  if(AGENT) await page.waitForTimeout(1500); else await page.clock.runFor(1500);
  // while waiting, draw only 4 frames per second of game time: the game's rules run on timers, the pictures only need to catch up
  if(!AGENT) await page.evaluate(()=>{ const raf=window.requestAnimationFrame.bind(window); window.__ptThrottle=false;
    window.requestAnimationFrame=cb=>window.__ptThrottle?setTimeout(()=>cb(performance.now()),250):raf(cb); });
  let mouse={ x:VW/2, y:VH/2 };
  const settle=()=>AGENT?page.waitForTimeout(30):page.clock.runFor(120);   // a few frames so the screen shows the effect of an input

  const cmds={
    async shot(q){ if(AGENT) await page.evaluate(()=>DLAgent.draw()); const name=(q.name||'shot').replace(/[^\w.-]/g,'_'); const file=path.join(OUT,name+'.png'); await page.screenshot({ path:file }); return file; },
    async click(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.click(+q.x,+q.y); await settle(); return 'ok'; },
    async dblclick(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.dblclick(+q.x,+q.y); await settle(); return 'ok'; },
    async rclick(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.click(+q.x,+q.y,{ button:'right' }); await settle(); return 'ok'; },
    async move(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.move(+q.x,+q.y,{ steps:4 }); await settle(); return 'ok'; },
    async down(q){ if(q.x) await page.mouse.move(+q.x,+q.y); await page.mouse.down({ button:q.button||'left' }); await settle(); return 'ok'; },
    async up(q){ if(q.x) await page.mouse.move(+q.x,+q.y,{ steps:6 }); await page.mouse.up({ button:q.button||'left' }); await settle(); return 'ok'; },
    async drag(q){ await page.mouse.move(+q.x,+q.y); await page.mouse.down(); await settle(); await page.mouse.move(+q.x2,+q.y2,{ steps:12 }); await settle(); await page.mouse.up(); mouse={ x:+q.x2, y:+q.y2 }; await settle(); return 'ok'; },
    async wheel(q){ await page.mouse.move(+(q.x||mouse.x),+(q.y||mouse.y)); await page.mouse.wheel(0,+q.dy||100); await settle(); return 'ok'; },
    async key(q){ await page.keyboard.press(q.k); await settle(); return 'ok'; },
    async type(q){ await page.keyboard.type(q.text||''); await settle(); return 'ok'; },
    async wait(q){ if(AGENT) return 'Im Agenten-Modus läuft die Zeit nur mit /agent step(n).'; const ms=Math.min(120000,Math.max(0,+q.ms||1000));
      await page.evaluate(()=>{ window.__ptThrottle=true; });
      try{ for(let left=ms;left>0;left-=2000) await page.clock.runFor(Math.min(2000,left)); }
      finally{ await page.evaluate(()=>{ window.__ptThrottle=false; }); await page.clock.runFor(300); }
      return 'waited '+ms+' ms'; },
    async text(){ return await page.evaluate(()=>document.body.innerText); },
    async errors(){ return errs.length?errs.join('\n'):'keine Fehler'; },
    async report(){ return await page.evaluate(()=>typeof buildReport==='function'&&typeof state!=='undefined'&&state?buildReport():'kein Level offen'); },
    async eval(q,body){ const r=await page.evaluate(src=>{ try{ const v=(0,eval)(src); return typeof v==='string'?v:JSON.stringify(v,null,1); }catch(e){ return 'Fehler: '+e.message; } },body); return r===undefined?'undefined':r; },
    async agent(q,body){ return await page.evaluate(src=>{ try{ const v=(0,eval)('DLAgent.'+src); return typeof v==='string'?v:JSON.stringify(v,null,1); }catch(e){ return 'Fehler: '+e.message; } },body||q.do||'look()'); },       // AGENT=1: curl --data 'press("New World")' localhost:PORT/agent
    async quit(){ setTimeout(()=>browser.close().then(()=>process.exit(0)),50); return 'bye'; },
  };

  let queue=Promise.resolve();   // one command at a time
  http.createServer((req,res)=>{
    let body=''; req.on('data',d=>body+=d); req.on('end',()=>{
      const u=url.parse(req.url,true), name=u.pathname.slice(1), fn=cmds[name];
      queue=queue.then(async()=>{
        let out; try{ out=fn?await fn(u.query,body):'unbekannter Befehl: '+name+' (es gibt: '+Object.keys(cmds).join(', ')+')'; }catch(e){ out='Fehler: '+e.message; }
        res.writeHead(200,{ 'content-type':'text/plain; charset=utf-8' }); res.end(String(out)+'\n');
      });
    });
  }).listen(PORT,'127.0.0.1',()=>console.log('playtest server on '+PORT+', pictures in '+OUT));
})();
