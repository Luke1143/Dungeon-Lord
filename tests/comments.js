// A comment after code on the same line must not swallow more code: "x=1;       // why it is so y=2;" hides y=2 (it happened several times: the 3D hand,
// the lights, the skeleton's spine). This looks for code-like text inside such comments in every script (also game/) and in index.html.
const fs=require('fs'), path=require('path'); const { finish }=require('./lib');
const ROOT=path.resolve(__dirname,'..');
const CODE=[/\b(const|let)\s+[\w$]+\s*=[^=]/, /;\s*\}?\s*$/, /\breturn\s+[\w.$]+\s*;/, /;\s*[A-Za-z_$][\w$.\[\]]*(=[^=>]|\+=|-=|\()/, /\bfor\s*\(\s*(let|const|var)\b/, /\b[a-z_$][\w$]*\.[a-z_$][\w$]*\s*=\s*[\w(]/, /\b[a-z_$][\w$.]*\([^)]*\);/];
const files=fs.readdirSync(ROOT).filter(f=>f.endsWith('.js')).concat(fs.readdirSync(path.join(ROOT,'game')).filter(f=>f.endsWith('.js')).map(f=>'game/'+f),['index.html']), hits=[];
files.forEach(f=>fs.readFileSync(path.join(ROOT,f),'utf8').split('\n').forEach((line,i)=>{
  const m=line.match(/\S(\s{2,})\/\/ /); if(!m) return;
  const c=line.slice(m.index+m[0].length);
  if(CODE.some(re=>re.test(c))) hits.push(f+':'+(i+1)+': '+c.trim().slice(0,120));
}));
hits.forEach(h=>console.log('  '+h));
finish('comments swallow no code',[],hits.length?hits.length+' comment(s) with code in them':'');
