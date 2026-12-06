// ESLint (code review, December 2026): `npx eslint .` (run by tests/run.sh).
// The game's scripts are classic scripts that share their names (index.html loads them in order), so every name one of them declares at its top
// level is a global for all of them: they are collected here from the scripts themselves, nothing to keep up by hand. What ESLint then finds is
// a name nobody declares (a typo, a leftover), a local that is never used, and the usual slips of eslint:recommended.
const fs=require('fs'), path=require('path'), espree=require('espree'), js=require('@eslint/js'), globals=require('globals');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"?]+)(?:\?v=[0-9a-f]*)?"><\/script>/g)].map(m=>m[1]).filter(f=>!f.startsWith('lib/'));       // (without the version stamp, see tools/stamp.js)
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
// never sort with a random comparator: how often sort asks it is up to the browser (it made the same place come out differently, and the same seed
// a different world map in Chrome and in Node); shuffle(). Caught: a comparator that calls a random-named function (rand, rnd, rng, random) or
// Math.random, and one that ignores its arguments (it can only be constant or random: the world map's was ()=>rnd()-0.5, the name slipped by)
const NO_RANDOM_SORT={ selector:"CallExpression[callee.property.name='sort'] > :function CallExpression[callee.name=/^(rand|rnd|rng|random)$/i], CallExpression[callee.property.name='sort'] > :function CallExpression[callee.object.name='Math'][callee.property.name='random'], CallExpression[callee.property.name='sort'] > :function[params.length<2]",
  message:'Do not sort with a random comparator: use shuffle() (see game/01-core.js).' };
// Math's approximations differ between browsers in the last digit (Chrome 158 and Node 22 in pow, cos, atan2, ...): the simulation and the making
// of worlds and levels take DMath (dmath.js, made of + - * / alone), so that a seed plays the same game everywhere
const NO_APPROX_MATH={ selector:"MemberExpression[object.name='Math'][property.name=/^(pow|exp|expm1|log|log1p|log2|log10|sin|cos|tan|asin|acos|atan|atan2|sinh|cosh|tanh|asinh|acosh|atanh|hypot|cbrt|fround)$/], BinaryExpression[operator='**'], AssignmentExpression[operator='**=']",
  message:'Math.pow, exp, log, hypot, sin, cos, ... (and **) differ between browsers in the last digit: use DMath (dmath.js).' };
const SIM_FILES=['game/0*.js','game/1[0-7]-*.js','game/13b-*.js','game/2[0-2]-*.js','creatures.js','keep.js','bosses.js','spells.js','gifts.js','terrain.js','places.js','objectives.js','weapons.js'];
module.exports=[
  { ignores:['lib/**','prototypes/**','node_modules/**','tests/out/**','docs/**'] },
  js.configs.recommended,
  { rules:{ 'no-restricted-syntax':['error',NO_RANDOM_SORT] } },
  { files:['*.js','game/**/*.js'], ignores:['eslint.config.js'],
    languageOptions:{ ecmaVersion:'latest', sourceType:'script', globals:{ ...globals.browser, THREE:'readonly', ...shared } },
    rules:{
      'no-redeclare':['error',{ builtinGlobals:false }],       // (every file's own top-level names are in `shared` too)
      'no-unused-vars':['error',{ vars:'local', args:'none', caughtErrors:'none' }],       // (a top-level name may be used by another file)
    } },
  // the simulation may write what is only for the look (a hit's time, the way a figure faces), but never read what the drawing sets: a decision
  // that hangs on it hangs on when the picture was drawn (strikeDir read _faceRight, December 2026)
  { files:SIM_FILES,
    rules:{ 'no-restricted-syntax':['error',NO_RANDOM_SORT,NO_APPROX_MATH,{ selector:"MemberExpression[property.name=/^(_faceRight|_sx|_sy|_moveAt|_turn|_view|_yaw8|renderX|renderY|faceYaw)$/]:not(AssignmentExpression > MemberExpression.left)",
      message:'The simulation must not read what the drawing sets (see eslint.config.js).' }] } },
  // the world map and the campaign (seed -> world, place -> level)
  { files:['overworld.js','game/28-*.js','game/29-*.js'], rules:{ 'no-restricted-syntax':['error',NO_RANDOM_SORT,NO_APPROX_MATH] } },
  { files:['tests/**/*.js','tools/**/*.js','eslint.config.js'],
    languageOptions:{ ecmaVersion:'latest', sourceType:'commonjs', globals:{ ...globals.node, ...globals.browser, ...shared } },       // (tests run code in the page too)
    rules:{ 'no-unused-vars':['error',{ args:'none', caughtErrors:'none' }] } },
];
