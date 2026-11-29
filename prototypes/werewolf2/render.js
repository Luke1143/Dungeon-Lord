// Renders the werewolf from the game's svg-rig.js (left) and from the candidate svg-rig-kandidat.js (right), at three turns, into vergleich2.png.
// Usage: NODE_PATH=$(npm root -g) node prototypes/werewolf/render.js
const { chromium }=require('playwright'); const fs=require('fs'), path=require('path');
const files=[['Aktuell (im Spiel)','../../svg-rig.js',0],['Kandidat 2','svg-rig-kandidat2.js',0],['Aktuell, Spielaufloesung','../../svg-rig.js',1],['Kandidat 2, Spielaufloesung','svg-rig-kandidat2.js',1]], yaws=[0,40,90];
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1900, height:2600 } });
  await p.setContent('<body style="background:#3a3430;margin:0;color:#ddd;font:15px sans-serif"></body>');
  for(let i=0;i<files.length;i++){
    await p.addScriptTag({ content:'(function(){'+fs.readFileSync(path.join(__dirname,files[i][1]),'utf8')+';window.SvgRig'+i+'=SvgRig; window.Rig3D'+i+'=Rig3D; })();' });
  }
  await p.evaluate(([files,yaws])=>{ files.forEach(([name,,pix],i)=>{ const row=document.createElement('div'); row.style.cssText='display:flex'; row.innerHTML='<div style="width:120px;padding:10px">'+name+'</div>'; document.body.appendChild(row);
    yaws.forEach(yaw=>{ const c=document.createElement('canvas'); c.width=1100; c.height=1280; c.style.cssText='width:'+(pix?640:550)+'px;height:'+(pix?640:640)+'px;image-rendering:pixelated'; row.appendChild(c);
      const R=window['SvgRig'+i], T=window['Rig3D'+i], spec=R.roll(7,'werewolf'); spec.gear={ hands:true, arms:true, cloth:true }; const pl=R.plan(spec), st={ phase:0.4, walking:false, t:0.3, swing:0, roar:0 };
      if(!pix){ T.canvas(c.getContext('2d'),pl,st,yaw*Math.PI/180,0,12,yaw==90?420:550,1240); return; }
      // as the game draws it (svg-figures.js): the figure at 64 px, alpha cut, then scaled up without smoothing
      const N=Math.round(64/(0.92*1.2)*1.6), sm=document.createElement('canvas'); sm.width=sm.height=N; const g=sm.getContext('2d'); T.canvas(g,pl,st,yaw*Math.PI/180,0,64/pl.H,N/2*(yaw==90?0.8:1),N-1);
      const im=g.getImageData(0,0,N,N), d=im.data; for(let q=3;q<d.length;q+=4) d[q]=d[q]>110?255:0; g.putImageData(im,0,0);
      const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(sm,0,0,N,N,0,0,N*11,N*11); }); }); },[files,yaws]);
  await p.screenshot({ path:path.join(__dirname,'vergleich2.png'), fullPage:true }); await b.close();
})();
