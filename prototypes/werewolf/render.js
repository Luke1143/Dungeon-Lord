// Renders the werewolf from the game's svg-rig.js (left) and from the candidate svg-rig-kandidat.js (right), at three turns, into vergleich.png.
// Usage: NODE_PATH=$(npm root -g) node prototypes/werewolf/render.js
const { chromium }=require('playwright'); const fs=require('fs'), path=require('path');
const files=[['Aktuell (im Spiel)','../../svg-rig.js'],['Kandidat','svg-rig-kandidat.js']], yaws=[0,40,90];
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1900, height:1300 } });
  await p.setContent('<body style="background:#3a3430;margin:0;color:#ddd;font:15px sans-serif"></body>');
  for(let i=0;i<files.length;i++){
    await p.addScriptTag({ content:'(function(){'+fs.readFileSync(path.join(__dirname,files[i][1]),'utf8')+';window.SvgRig'+i+'=SvgRig; window.Rig3D'+i+'=Rig3D; })();' });
  }
  await p.evaluate(([files,yaws])=>{ files.forEach(([name],i)=>{ const row=document.createElement('div'); row.style.cssText='display:flex'; row.innerHTML='<div style="width:120px;padding:10px">'+name+'</div>'; document.body.appendChild(row);
    yaws.forEach(yaw=>{ const c=document.createElement('canvas'); c.width=1100; c.height=1280; c.style.cssText='width:550px;height:640px'; row.appendChild(c);
      const R=window['SvgRig'+i], T=window['Rig3D'+i], spec=R.roll(7,'werewolf'); spec.gear={ hands:true, arms:true, cloth:true }; const pl=R.plan(spec);
      T.canvas(c.getContext('2d'),pl,{ phase:0.4, walking:false, t:0.3, swing:0, roar:0 },yaw*Math.PI/180,0,12,yaw==90?420:550,1240); }); }); },[files,yaws]);
  await p.screenshot({ path:path.join(__dirname,'vergleich.png'), fullPage:true }); await b.close();
})();
