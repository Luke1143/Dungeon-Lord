// A browser a playtester drives from the shell: one Chromium page with the game, kept open, controlled over HTTP on localhost.
// Game time is frozen between commands (Playwright's fake clock): it only moves on /wait, so thinking costs no game time.
//   NODE_PATH=$(npm root -g) node tools/playtest-server.js 8701 /path/to/out-dir
//   curl -s localhost:8701/shot?name=start          -> saves out-dir/start.png (look at it with an image viewer)
//   curl -s "localhost:8701/click?x=640&y=400"        (also: dblclick, rclick, move, down, up, drag?x=&y=&x2=&y2=, wheel?dy=)
//   curl -s "localhost:8701/key?k=Space"              (Playwright key names: Escape, Enter, ArrowUp, Digit1, KeyB, ...)
//   curl -s "localhost:8701/type?text=hallo"
//   curl -s "localhost:8701/wait?ms=5000"             lets 5 s of game-clock time pass (the game's own speed setting multiplies it);
//                                                     costs real time: with the 3D view on (software WebGL) roughly 6-8 s per second, without it well under 1 s.
//                                                     Stops early after real=60 seconds of real time (wait?ms=15000&real=120 for more) and says how far it got.
//   curl -s localhost:8701/status                     what the server is doing right now (answers at once, also during a wait)
//   curl -s localhost:8701/stop                       ends a running wait early (answers at once)
//   curl -s localhost:8701/text                       visible text of the page (what a player can read)
//   curl -s localhost:8701/errors                     page errors and console errors so far (answers at once, also during a wait)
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
  await page.clock.install();
  await page.goto('file://'+GAME+'/index.html');
  await page.clock.runFor(1500);
  // Frames are expensive (a 3D frame in software WebGL takes about a second of real time), the game's rules run on timers:
  // draw one frame per 100 ms of game time after an input, one per 250 ms while waiting; never 60 per second.
  await page.evaluate(()=>{ window.__ptFrameMs=100; window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),window.__ptFrameMs); });
  let mouse={ x:VW/2, y:VH/2 };
  const settle=()=>page.clock.runFor(120);   // at least one frame so the screen shows the effect of an input
  let busy=null, waitInfo=null, stopWait=false;   // the command that runs now; progress of a running wait; set by /stop or a client that hung up

  const cmds={
    async shot(q){ const name=(q.name||'shot').replace(/[^\w.-]/g,'_'); const file=path.join(OUT,name+'.png'); await page.screenshot({ path:file }); return file; },
    async click(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.click(+q.x,+q.y); await settle(); return 'ok'; },
    async dblclick(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.dblclick(+q.x,+q.y); await settle(); return 'ok'; },
    async rclick(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.click(+q.x,+q.y,{ button:'right' }); await settle(); return 'ok'; },
    async move(q){ mouse={ x:+q.x, y:+q.y }; await page.mouse.move(+q.x,+q.y,{ steps:4 }); await settle(); return 'ok'; },
    async down(q){ if(q.x) await page.mouse.move(+q.x,+q.y); await page.mouse.down({ button:q.button||'left' }); await settle(); return 'ok'; },
    async up(q){ if(q.x) await page.mouse.move(+q.x,+q.y,{ steps:6 }); await page.mouse.up({ button:q.button||'left' }); await settle(); return 'ok'; },
    async drag(q){ await page.mouse.move(+q.x,+q.y); await page.mouse.down(); await page.clock.runFor(60); await page.mouse.move(+q.x2,+q.y2,{ steps:12 }); await page.clock.runFor(60); await page.mouse.up(); mouse={ x:+q.x2, y:+q.y2 }; await settle(); return 'ok'; },
    async wheel(q){ await page.mouse.move(+(q.x||mouse.x),+(q.y||mouse.y)); await page.mouse.wheel(0,+q.dy||100); await settle(); return 'ok'; },
    async key(q){ await page.keyboard.press(q.k); await settle(); return 'ok'; },
    async type(q){ await page.keyboard.type(q.text||''); await settle(); return 'ok'; },
    async wait(q){ const ms=Math.min(120000,Math.max(0,+q.ms||1000)), realMs=Math.max(1,+q.real||60)*1000, t0=Date.now();
      let done=0, why=''; stopWait=false; waitInfo={ ms, done:0, t0 };
      await page.evaluate(()=>{ window.__ptFrameMs=250; });
      try{ while(done<ms){
          if(stopWait){ why='stopped'; break; }
          if(Date.now()-t0>=realMs){ why='real-time limit of '+realMs/1000+' s reached'; break; }
          const step=Math.min(500,ms-done); await page.clock.runFor(step); done+=step; waitInfo.done=done; } }
      finally{ waitInfo=null; await page.evaluate(()=>{ window.__ptFrameMs=100; }); await page.clock.runFor(120); }
      const real=((Date.now()-t0)/1000).toFixed(1);
      return why?'waited '+done+' of '+ms+' ms ('+why+', '+real+' s real time)':'waited '+ms+' ms ('+real+' s real time)'; },
    async text(){ return await page.evaluate(()=>document.body.innerText); },
    async errors(){ return errs.length?errs.join('\n'):'keine Fehler'; },
    async report(){ return await page.evaluate(()=>typeof buildReport==='function'&&typeof state!=='undefined'&&state?buildReport():'kein Level offen'); },
    async eval(q,body){ const r=await page.evaluate(src=>{ try{ const v=(0,eval)(src); return typeof v==='string'?v:JSON.stringify(v,null,1); }catch(e){ return 'Fehler: '+e.message; } },body); return r===undefined?'undefined':r; },
    async quit(){ setTimeout(()=>browser.close().then(()=>process.exit(0)),50); return 'bye'; },
  };

  // commands that do not touch the page answer at once, even while another command (a long wait) runs
  const instant={
    errors:cmds.errors,
    async status(){ if(!busy) return 'idle';
      if(waitInfo) return 'waiting: '+waitInfo.done+' of '+waitInfo.ms+' ms game time, '+((Date.now()-waitInfo.t0)/1000).toFixed(1)+' s real time so far';
      return 'busy: '+busy; },
    async stop(){ if(!waitInfo) return 'no wait running'; stopWait=true; return 'stopping the wait'; },
  };
  delete cmds.errors;
  let queue=Promise.resolve();   // page commands one at a time
  const send=(res,out)=>{ if(res.destroyed) return; res.writeHead(200,{ 'content-type':'text/plain; charset=utf-8' }); res.end(String(out)+'\n'); };
  http.createServer((req,res)=>{
    let body=''; req.on('data',d=>body+=d); req.on('end',()=>{
      const u=url.parse(req.url,true), name=u.pathname.slice(1), fn=cmds[name];
      if(instant[name]){ instant[name](u.query).then(out=>send(res,out),e=>send(res,'Fehler: '+e.message)); return; }
      let running=false;
      res.on('close',()=>{ if(running&&name==='wait'&&!res.writableFinished) stopWait=true; });   // the client gave up: end its wait, do not block the next commands
      queue=queue.then(async()=>{
        if(res.destroyed&&name!=='quit') return;   // the client hung up while this command was queued: skip it
        running=true; busy=name;
        let out; try{ out=fn?await fn(u.query,body):'unbekannter Befehl: '+name+' (es gibt: '+[...Object.keys(cmds),...Object.keys(instant)].join(', ')+')'; }catch(e){ out='Fehler: '+e.message; }
        busy=null; send(res,out);
      });
    });
  }).listen(PORT,'127.0.0.1',()=>console.log('playtest server on '+PORT+', pictures in '+OUT));
})();
