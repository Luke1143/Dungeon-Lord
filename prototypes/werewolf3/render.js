// Renders each given SVG (default: all werewolf*.svg here) big and as the game would draw it (64 px, alpha cut, scaled up without smoothing), one row each, into vorschau.png.
// Usage: NODE_PATH=$(npm root -g) node prototypes/werewolf3/render.js [werewolf-a.svg werewolf-b.svg]
const { chromium }=require('playwright'); const fs=require('fs'), path=require('path');
const files=process.argv.slice(2).length?process.argv.slice(2):['werewolf.svg'];
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1130, height:20+files.length*520 } });
  await p.setContent('<body style="background:#2c2622;margin:0;padding:20px;color:#ddd;font:14px sans-serif"></body>');
  for(const f of files){ const svg=fs.readFileSync(path.join(__dirname,f),'utf8');
    await p.evaluate(async([svg,f])=>{ const row=document.createElement('div'); row.style.cssText='display:flex;gap:30px;margin-bottom:20px'; row.innerHTML='<div>'+f+'<br><div class=a style="width:480px;height:480px"></div></div><div>64 px (Spiel)<br><canvas class=c width=480 height=480></canvas></div><div>1:1<br><canvas class=d width=64 height=64></canvas></div>'; document.body.appendChild(row);
      row.querySelector('.a').innerHTML=svg.replace('<svg','<svg width="480" height="480"');
      const img=new Image(); await new Promise(r=>{ img.onload=r; img.src='data:image/svg+xml;utf8,'+encodeURIComponent(svg); });
      const sm=document.createElement('canvas'); sm.width=sm.height=64; const g=sm.getContext('2d'); g.drawImage(img,0,0,64,64);
      const im=g.getImageData(0,0,64,64), d=im.data; for(let i=3;i<d.length;i+=4) d[i]=d[i]>110?255:0; g.putImageData(im,0,0);
      const x=row.querySelector('.c').getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(sm,0,0,480,480); row.querySelector('.d').getContext('2d').drawImage(sm,0,0); },[svg,f]); }
  await p.screenshot({ path:path.join(__dirname,'vorschau.png'), fullPage:true }); await b.close();
})();
