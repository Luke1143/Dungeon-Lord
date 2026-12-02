// ESLint (code review, December 2026): `npx eslint .` (run by tests/run.sh).
// The game's scripts are classic scripts that share their names (index.html loads them in order), so every name one of them declares at its top
// level is a global for all of them: they are collected here from the scripts themselves, nothing to keep up by hand. What ESLint then finds is
// a name nobody declares (a typo, a leftover), a local that is never used, and the usual slips of eslint:recommended.
const fs=require('fs'), path=require('path'), espree=require('espree'), js=require('@eslint/js'), globals=require('globals');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>!f.startsWith('lib/'));
const shared={};
for(const f of scripts){
  const ast=espree.parse(fs.readFileSync(path.join(__dirname,f),'utf8'),{ ecmaVersion:'latest', sourceType:'script' });
  for(const s of ast.body){
    if((s.type==='FunctionDeclaration'||s.type==='ClassDeclaration')&&s.id) shared[s.id.name]='writable';
    if(s.type==='VariableDeclaration') s.declarations.forEach(d=>{ if(d.id.type==='Identifier') shared[d.id.name]='writable'; });
  }
  // window.X=... or globalThis.X=... anywhere (a module that hands its object out from inside its closure)
  for(const m of fs.readFileSync(path.join(__dirname,f),'utf8').matchAll(/\b(?:window|globalThis)\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) shared[m[1]]='writable';
}
module.exports=[
  { ignores:['lib/**','prototypes/**','node_modules/**','tests/out/**','docs/**'] },
  js.configs.recommended,
  { files:['*.js','game/**/*.js'], ignores:['eslint.config.js'],
    languageOptions:{ ecmaVersion:'latest', sourceType:'script', globals:{ ...globals.browser, THREE:'readonly', ...shared } },
    rules:{
      'no-redeclare':['error',{ builtinGlobals:false }],       // (every file's own top-level names are in `shared` too)
      'no-unused-vars':['error',{ vars:'local', args:'none', caughtErrors:'none' }],       // (a top-level name may be used by another file)
    } },
  { files:['tests/**/*.js','tools/**/*.js','eslint.config.js'],
    languageOptions:{ ecmaVersion:'latest', sourceType:'commonjs', globals:{ ...globals.node, ...globals.browser, ...shared } },       // (tests run code in the page too)
    rules:{ 'no-unused-vars':['error',{ args:'none', caughtErrors:'none' }] } },
];
