// Headless balance check: how long does the throne last against the heroic waves?
// Usage: node tools/balance-sim.js [maxTicks] [imps=3] [ring|open] [difficulties, e.g. 0,2,4] [regions, e.g. village,camp]
// The player is a fixed defender set standing in the throne room; the portal stays sealed, so the heroes tunnel to the throne themselves
// (CORRIDOR=1: a corridor from the portal to the throne is dug first).
// Every case plays without a browser in a page of its own, all cores at once (tools/headless.js: the same game bit for bit; JOBS=n limits them);
// BROWSER=1 plays them in Chromium, one after another. A level is the first place of the world SEED (default Testwelt), the same in every case.
const { open }=process.env.BROWSER ? require('../tests/lib') : require('./headless');
const { runJobs }=require('./headless');
const MAX_TICKS = Number(process.argv[2]) || 6000;
const IMPS = Number(process.argv[3] ?? 3);          // imps the player has
const RING = (process.argv[4] ?? 'ring') === 'ring'; // walls around the throne pre-reinforced ('ring') or not ('open')
const DEFENDERS = {
  none: [],
  small: ['hound','hound','beetle'],
  medium: ['hound','hound','hound','beetle','beetle','warlock'],
  large: ['hound','hound','hound','hound','beetle','beetle','beetle','warlock','warlock']
};
const REGIONS = (process.argv[6] || 'village,farmland,camp,fortress,capital').split(',');   // region types whose keep (build plan, AI profile) is simulated
// one case in a fresh page (a worker runs it: everything it needs comes in its argument)
async function job(c){
  const { browser, page:p, errs }=await open();
  const res = await p.evaluate(({ diff, list, MAX_TICKS, IMPS, RING, region, corridor }) => {
    document.getElementById('menuNew').click(); startLevel(0);
    state.war.difficulty = diff;
    { const h = diff >> 1; state.war.mods = { waves: 3 + h, size: h, levelBonus: h, gearTier: Math.min(3, h), wizards: 0, notes: [] }; }   // stand-in for the world economy
    initKeep(OW.REGION_TYPES[region], state.war.mods, true);
    // sealed portal: the heroes have to dig their own way (unless CORRIDOR is set)
    const portal = tilesOfRoom('portal')[0], throne = tilesOfRoom('throne');
    const tx = throne[0].x, ty = throne[0].y;
    const carve = (x, y) => { const t = state.grid[y][x]; if (t.room === 'portal') return; if (t.type !== 'floor') { t.type = 'floor'; } t.owned = true; t.discovered = true; };   // never own portal tiles: that would be a victory
    if (corridor) {
      for (let x = Math.min(portal.x, tx); x <= Math.max(portal.x, tx); x++) carve(x, portal.y);
      for (let y = Math.min(portal.y, ty); y <= Math.max(portal.y, ty); y++) carve(tx, y);
    }
    // the player: a few imps (they claim ground back and reinforce walls) and a ring of reinforced walls around the dungeon
    while (state.imps.length > IMPS) state.imps.pop();
    while (state.imps.length < IMPS) { const im = state.imps[0]; state.imps.push(Object.assign({}, im, { id: 9000 + state.imps.length, path: [], task: null, state: 'idle' })); }
    if (RING) for (let y = 0; y < WORLD_ROWS; y++) for (let x = 0; x < WORLD_COLS; x++) { const t = state.grid[y][x]; if (t.type === 'rock' && neighbors(x, y).some(([nx, ny]) => state.grid[ny][nx].type === 'floor' && state.grid[ny][nx].owned)) t.reinforced = true; }
    const spots = throne.slice();
    const make = { hound: createHound, beetle: createBeetle, warlock: createWarlock };
    list.forEach((k, i) => { const s = spots[i % spots.length]; state.creatures.push(make[k](s.x, s.y)); });
    let t = 0, minHp = 100;
    for (; t < MAX_TICKS && !state.war.over; t++) { gameTick(); minHp = Math.min(minHp, state.war.throneHp); }
    const heroes = state.creatures.filter(c => c.category === 'hero').length;
    const mine = state.creatures.filter(c => c.faction !== 'good').length;
    return { over: state.war.over, tick: t, wave: state.war.wave, rooms: state.keep ? state.keep.roomsBuilt : 0, minHp: Math.round(minHp), heroesAlive: heroes, defendersLeft: mine };
  }, c);
  await browser.close();
  return Object.assign(res, { errs });
}
module.exports={ job };
if(require.main===module) (async()=>{
  const cases=[], t0=Date.now();
  for (const diff of (process.argv[5] ? process.argv[5].split(',').map(Number) : [0, 2, 4, 6]))
    for (const region of REGIONS) for (const [dname, list] of Object.entries(DEFENDERS)) cases.push({ diff, region, dname, list, MAX_TICKS, IMPS, RING, corridor:!!process.env.CORRIDOR });
  const rows=await runJobs(__filename,'job',cases), errs=[];
  rows.forEach((res,i)=>{ const { diff, region, dname }=cases[i]; errs.push(...res.errs);
    console.log(`diff ${diff} · ${region.padEnd(9)} · ${dname.padEnd(6)} -> ${res.over || 'survived'} at tick ${res.tick}, wave ${res.wave}, enemy rooms ${res.rooms}, min throne hp ${res.minHp}, heroes alive ${res.heroesAlive}, defenders left ${res.defendersLeft}`); });
  if(errs.length){ console.log('page errors:\n  '+[...new Set(errs)].slice(0,8).join('\n  ')); process.exitCode=1; }
  console.log(`(${cases.length} cases in ${((Date.now()-t0)/1000).toFixed(1)} s)`);
})();
