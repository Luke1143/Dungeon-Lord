// Renders werewolf.svg big and as the game would draw it (64 px, alpha cut, scaled up without smoothing) into vorschau.png.
const { chromium }=require('playwright'); const fs=require('fs'), path=require('path');
(async()=>{
  const svg=fs.readFileSync(path.join(__dirname,'werewolf.svg'),'utf8');
  const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1300, height:560 } });
  await p.setContent('<body style="background:#2c2622;margin:0;display:flex;gap:30px;padding:20px;color:#ddd;font:14px sans-serif"><div>Gross<br><div id=a style="width:480px;height:480px"></div></div><div>Spielauflösung (64 px)<br><canvas id=c width=480 height=480></canvas></div><div>Original 1:1<br><canvas id=d width=64 height=64></canvas></div></body>');
  await p.evaluate(async svg=>{ document.getElementById('a').innerHTML=svg.replace('<svg','<svg width="480" height="480"');
    const img=new Image(); await new Promise(r=>{ img.onload=r; img.src='data:image/svg+xml;utf8,'+encodeURIComponent(svg); });
    const sm=document.createElement('canvas'); sm.width=sm.height=64; const g=sm.getContext('2d'); g.drawImage(img,0,0,64,64);
    const im=g.getImageData(0,0,64,64), d=im.data; for(let i=3;i<d.length;i+=4) d[i]=d[i]>110?255:0; g.putImageData(im,0,0);
    const x=document.getElementById('c').getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(sm,0,0,480,480); document.getElementById('d').getContext('2d').drawImage(sm,0,0); },svg);
  await p.screenshot({ path:path.join(__dirname,'vorschau.png') }); await b.close();
})();
