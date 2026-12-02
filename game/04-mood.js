// Dungeon Lord, the level game: work opinions and mood.
// (Part of what was the inline script of index.html, split in order in December 2026: the files load one after another and share their names.)
// ===== Arbeit hat Meinungen =====
// Raeume gehoeren zu Arbeitskategorien. Jede Art bewertet jede Kategorie.
// Regel: jede Art muss mindestens eine Kategorie lieben, hoechstens zwei.
const JOB_CATEGORY={
  library:'geist', temple:'geist', graveyard:'geist',
  tavern:'sozial', prison:'sozial', bathhouse:'sozial',
  smelter:'hand', forge:'hand', workshop:'hand',
  arena:'kampf', guardpost:'kampf', training:'kampf'
  // alle uebrigen Raeume sind neutral
};

const JOB_CATEGORY_LABEL={ geist:'Geistesarbeit', sozial:'Soziales', hand:'Handwerk', kampf:'Kampf' };

// liebt / neutral / hasst
const JOB_PREFS={
  warlock: { geist:'liebt', sozial:'neutral', hand:'hasst', kampf:'neutral' },
  ork:     { geist:'hasst', sozial:'neutral', hand:'neutral', kampf:'liebt' },
  goblin:  { geist:'neutral', sozial:'liebt', hand:'liebt', kampf:'hasst' },
  troll:   { geist:'hasst', sozial:'neutral', hand:'liebt', kampf:'liebt' },
  darkknight:{ geist:'hasst', sozial:'neutral', hand:'neutral', kampf:'liebt' },
  succubus:{ geist:'liebt', sozial:'liebt', hand:'hasst', kampf:'neutral' },
  skeleton:{ geist:'neutral', sozial:'neutral', hand:'neutral', kampf:'neutral' },
  ghoul:   { geist:'neutral', sozial:'neutral', hand:'neutral', kampf:'neutral' },
  vampire: { geist:'neutral', sozial:'neutral', hand:'neutral', kampf:'neutral' },
  darkelf: { geist:'liebt', sozial:'hasst', hand:'neutral', kampf:'liebt' },
  priest:  { geist:'liebt', sozial:'liebt', hand:'hasst', kampf:'hasst' }
  // Ork spaeter:    { kampf:'liebt', hand:'neutral', sozial:'neutral', geist:'hasst' }
  // Troll spaeter:  { hand:'liebt',  kampf:'liebt',  sozial:'neutral', geist:'hasst' }
};

// Wirkung je SCHWUNG, nicht je fertigem Werkstueck: Zufriedenheit entsteht
// direkt aus dem Zusammenspiel von Interact und Objekt.
const JOB_HAPPINESS={ liebt:0.6, neutral:0, hasst:-0.7 };
const MISS_HAPPINESS=-0.15;   // ein Fehlschlag nagt immer ein wenig

function jobCategoryOf(roomType){ return JOB_CATEGORY[roomType] || null; }

// Wie steht diese Kreatur zu dieser Arbeit?
function jobOpinion(c, roomType){
  const cat=jobCategoryOf(roomType);
  if(!cat) return 'neutral';
  // Untote empfinden nichts: sie arbeiten, ohne zu gewinnen oder zu leiden
  if(c.category==='undead') return 'neutral';
  const prefs=JOB_PREFS[c.kind];
  return (prefs && prefs[cat]) || 'neutral';
}

// Nimmt die Kreatur diese Arbeit freiwillig an?
function willWorkVoluntarily(c, roomType){
  if((SPECIES[c.kind]||{}).noWork) return false;      // a dragon does not sweep floors
  if(c.category==='undead' && (jobCategoryOf(roomType)==='geist' || jobCategoryOf(roomType)==='sozial')) return false;   // the dead lack the mind and the charm (godhand, Teil 17)
  return jobOpinion(c, roomType)!=='hasst';
}

// Wird bei JEDEM Schwung aufgerufen - Treffer wie Fehlschlag
function applyWorkOpinion(c, roomType, hit){
  if(c.happiness===undefined) return;          // Bestien
  if(c.category==='undead') return;            // fuehlen nichts

  let delta = hit ? (JOB_HAPPINESS[jobOpinion(c, roomType)]||0) : MISS_HAPPINESS;
  if(!delta) return;
  c.happiness=Math.max(0, Math.min(100, c.happiness+delta));

  if(hit && roomType && jobOpinion(c, roomType)==='hasst' && !c.grumbleLogged){
    c.grumbleLogged=true;
    logEvent(`${actorLabel(c)} verrichtet widerwillig ${JOB_CATEGORY_LABEL[jobCategoryOf(roomType)]}.`, c.x, c.y);
  }
}

// ===== Stimmung =====
// Gleitender Durchschnitt: nur deutliche Abweichungen oder Trends werden gezeigt.
const MOOD_WINDOW=100;
function tickMood(c){
  if(c.happiness===undefined) return;
  const prev=(c.moodAvg===undefined) ? c.happiness : c.moodAvg;
  c.moodAvg=prev + (c.happiness-prev)/MOOD_WINDOW;
  c.moodTrend=c.happiness-prev;
}

function moodEmoji(c){
  if(c.happiness===undefined) return null;
  if(c.happiness<=TANTRUM_HAPPINESS_THRESHOLD) return '😡';
  if(c.happiness<40 && (c.moodTrend||0)<0) return '😟';
  if(c.happiness>=85 && c.moodAvg>=70) return '😄';
  return null;
}

// Loyalitaet und Nervenzusammenbrueche
const TANTRUM_HAPPINESS_THRESHOLD=20; // ab hier droht ein Ausbruch
const TANTRUM_HAPPINESS_RECOVERY=45;  // Katharsis danach
const TANTRUM_LOYALTY_COST=12;        // jeder Ausbruch nagt an der Treue

// Erweiterbare Liste von Ausbruchsarten. Spaeter kommen hier Streik, Flucht, Angriff dazu.
const TANTRUM_TYPES=[
  { id:'smash', label:'tobt und tritt gegen die Wände',
    canDo:()=>true,
    run:(c)=>{ logEvent(`${actorLabel(c)} bekommt einen Wutanfall und tobt durchs Dungeon!`, c.x, c.y); }
  },
  { id:'brawl', label:'sucht Streit',
    canDo:(c)=> (SPECIES[c.kind]||{}).canFight
             && state.creatures.some(o=> o!==c && !o.held && !o.unconscious
                  && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=6),
    run:(c)=>{
      const near=state.creatures.filter(o=> o!==c && !o.held && !o.unconscious
        && Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<=6);
      const foe=near[Math.floor(rand()*near.length)];
      // Groll laeuft ab - danach ist der Streit vorbei
      addGrudge(c, foe);
      logEvent(`${actorLabel(c)} geht vor Wut auf ${actorLabel(foe)} los!`, c.x, c.y);
    }
  }
];

function loyaltyLabel(c){
  const l=c.loyalty||0;
  if(l>=80) return 'ergeben';
  if(l>=55) return 'treu';
  if(l>=30) return 'wankelmütig';
  if(l>=10) return 'aufsässig';
  return 'kurz vor dem Bruch';
}

