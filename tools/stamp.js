// The version stamps in index.html (user, December 2026: right after a push the GitHub Pages site showed no main menu). A browser keeps the page's
// files for a while (GitHub Pages: ten minutes); a reload fetched the new index.html but took older scripts from its cache, and old and new files no
// longer fit together. So every file the page loads carries the start of its content's hash in its address (game/01-core.js?v=1a2b3c4d): a changed
// file has a new address and is fetched anew, an unchanged one may stay cached, and a page only ever runs files of one version.
// Usage: node tools/stamp.js writes the stamps (tests/run.sh does it first); node tools/stamp.js --check only lists the stale ones (exit code 1).
const fs=require('fs'), path=require('path'), crypto=require('crypto');
const ROOT=path.join(__dirname,'..'), PAGE=path.join(ROOT,'index.html');
// the files the page links to: its scripts and its style sheet (a vendored library in lib/ never changes and is loaded by code, not here)
const LINK=/(<script src="|<link rel="stylesheet" href=")([^"?]+)(\?v=[0-9a-f]*)?"/g;
const hashOf=f=>crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT,f))).digest('hex').slice(0,8);
// the page with every stamp as it should be
function stamped(html){ return html.replace(LINK,(m,a,f)=>a+f+'?v='+hashOf(f)+'"'); }
// the files whose stamp is missing or out of date
function stale(html){ const out=[]; for(const m of html.matchAll(LINK)) if(m[3]!=='?v='+hashOf(m[2])) out.push(m[2]); return out; }
module.exports={ stamped, stale };
if(require.main===module){
  const html=fs.readFileSync(PAGE,'utf8'), old=stale(html);
  if(process.argv.includes('--check')){ old.forEach(f=>console.log('  stale stamp: '+f)); process.exit(old.length?1:0); }
  if(old.length){ fs.writeFileSync(PAGE,stamped(html)); console.log('  stamped '+old.length+' file(s) in index.html: '+old.join(', ')); }
}
