# Wünsche: wie Kreaturen entscheiden (Stellschrauben)

Seit Dezember 2026 (Code-Review, Stufe 6) entscheiden Kreaturen über ein gemeinsames Gerüst, das man verstellen kann, ohne Code umzuschreiben. Code: `game/13b-desires.js`, alle Zahlen in der Tabelle `TUNING`.

## Die Idee in drei Sätzen

1. Eine Kreatur hat **Bedürfnisse** (Hunger, Schlaf, Antrieb, Langeweile, Wunden, ausstehender Lohn …). Jedes Bedürfnis macht aus einem Wert der Kreatur eine **Dringlichkeit** zwischen 0 und 1, über eine **Kurve**.
2. Eine Kreatur kennt **Taten** (essen, schlafen, Arena, Schmiede, Freizeit …). Jede Tat gehört zu einem Bedürfnis und hat ein **Gewicht**. Ihre Punktzahl ist *Gewicht × Dringlichkeit*.
3. An einer **Entscheidungsstelle** probiert die Kreatur die Taten von der höchsten Punktzahl abwärts; die erste, die geht, wird gemacht (gibt es kein Futter, keinen freien Podest …, kommt die nächste dran). Punktzahl 0 wird nie probiert.

## Was man verstellen kann

| Stellschraube | Wo | Beispiel |
|---|---|---|
| Kurve eines Bedürfnisses | `TUNING.needs.hunger.curve` | `[[0,1],[0.45,1],[0.7,0],[1,0]]` (der Standard): über 70 % satt egal, darunter immer lieber, ab 45 % muss sie essen |
| Gewicht einer Tat | `TUNING.deeds.arena.weight` | `85` statt `80` |
| Für wen eine Tat gilt | `TUNING.deeds.research.only` | `['warlock']` |
| Reihenfolge an einer Stelle (bei gleicher Punktzahl) | `TUNING.points.free` | Liste der Taten |
| Wie eine Stelle abwägt | `TUNING.measures.free` | `{ mode:'best', dist:2 }`: der Weg zählt doppelt |
| Eine Art anders | `TUNING.kinds.ork` | `{ deeds:{ arena:1.5 }, needs:{ hunger:{ curve:[[0,1],[1,0]] } } }`: Faktor auf ein Gewicht, eigene Kurve |

Beim Einführen jeder Stelle waren die **Standardwerte die alten Regeln** (Hunger und Schlaf als Schwellen `HUNGER_SEEK_THRESHOLD`, `ENERGY_SEEK_THRESHOLD`, die freie Zeit in fester Reihenfolge, Lohn, Eigenleben und Helden wie zuvor); `tools/golden.js` hat jedes Mal bestätigt, dass das Spiel damit Bit für Bit gleich lief. Erst danach wurde gezielt etwas verändert (Essen nach Weg, Gedächtnis, freie Zeit nach Weg, Langeweile).

## Drei Arten zu entscheiden

- **Der Reihe nach** (`needs`, `wage`, `hero`): die Taten nach Punktzahl probieren, die erste, die geht, wird gemacht.
- **Das Beste mit Weg** (`TUNING.measures[stelle]` mit `mode:'best'`): jede Tat, die ein Ziel findet, bekommt *Gewicht × Dringlichkeit − `dist` × Weg in Feldern − `crowd` × andere schon dort*; die beste wird gemacht. So wählen die **Imps** ihre Arbeit (`imp`: Weg 1, bei Aufträgen des Spielers nur so weit, dass sie einen Punkt über dem Verstärken bleiben, Gedränge 15 im Umkreis 4), hungrige Kreaturen ihr **Essen** (`food`: gedeckter Tisch 80, Huhn 50, Aas 20, Weg 1 Punkt je Feld) und die Horde ihre **freie Zeit** (`free`: Weg 1 Punkt je Feld; eine Freizeit nebenan schlägt so eine Arena am anderen Ende des Dungeons). Solche Taten bestehen aus zwei Teilen in `MEASURED`: `find` (Ziel und Weg suchen) und `start` (beginnen). `maxWay` einer Tat (`TUNING.deeds[id].maxWay`) begrenzt, wie viele Felder ihres Wegs zählen; bei den Aufträgen des Spielers an die Imps Graben 35 und Bauen und Brücke 29 Felder (`IMP_ORDER_FLOOR` in game/17-imps.js: ein Auftrag ist so mindestens 23 wert, einen Punkt mehr als das Verstärken). So schlägt ein Auftrag aus jeder Entfernung die Wand nebenan (Verstärken 22), aber sonst nichts: nahe Arbeit geht vor wie zuvor, und die eigene Arbeit der Imps (Gefangene, Gold, Erobern, Diamantfeld, Leichen, Gegenstände) geht weiter nach ihrem ganzen Weg. Zum Auftrag gehört auch, was das Graben freilegt: Gold und Erz aus einer Ader oder einem Diamantfeld (dazu, was ein Imp fallen lässt und was die Hand hinlegt; das eigene Gold, `t.ownPile`) holen die Imps von überall, wo es liegt, und es zählt wie ein Auftrag (`goldOwn` 37 Felder, `oreOwn` 25). Anderes Gold holen sie nur in der Nähe des eigenen Gebiets (`nearHome`: höchstens drei Felder Höhle zwischen ihm und dem eigenen Boden). Vorher blieb ausgegrabenes Gold jenseits einer breiteren Höhle für immer liegen: In Gamma Moormarket lagen 60 Einheiten hinter Fluss und Höhle, und die Kasse stand 4000 Ticks lang bei 4 (Dezember 2026, docs/run-balancing.md). Vorher wartete ein Tunnel zu einem fernen Boss für immer (Dezember 2026, Zwergenpforte in Iota: Graben −1 mit 59 Feldern Weg, Verstärken 22 direkt daneben). Mit einer Grenze von 24 Feldern auf allen Arbeiten holten Imps auch Gefangene und Gold aus 80 Feldern Entfernung, und in Gamma Stonelookout tötete der schlafende Drache dort 34 von ihnen nacheinander; mit 24 Feldern nur auf den Aufträgen (ein Auftrag mindestens 34 wert) eroberten sie den Eingang später, weil ein ferner Auftrag auch das Erobern nebenan schlug (docs/run-balancing.md).
- **Das Los** (`mode:'lottery'`, das **Eigenleben**: Umschauen, Gähnen, Plaudern, Streiten, Folgen …): mit der Wahrscheinlichkeit `chance` je Tick wird überhaupt gelost, dann eine Tat, jede so wahrscheinlich wie ihre Punktzahl. `boost` hebt die Wahrscheinlichkeit mit einem Bedürfnis: *chance × (1 + factor × Dringlichkeit)*, Standard Langeweile × 3. Die Taten sind die Einträge von `ANTICS` (game/13-creature-ai.js) mit ihren Gewichten und Arten; `TUNING.kinds.ork={ deeds:{ quarrel:2 } }` macht Orks doppelt so streitlustig.

## Wollen und Müssen (weiche Kurven)

Hunger und Schlaf haben weiche Kurven: unter 70 % satt (65 % ausgeruht) steigt die Dringlichkeit von 0 an, an der Schwelle (`HUNGER_SEEK_THRESHOLD` 45, `ENERGY_SEEK_THRESHOLD` 40) ist sie 1.

- **Müssen:** Die Stelle `needs` handelt nur bei Dringlichkeit 1 (`TUNING.measures.needs.minUrgency`). Erst dann unterbricht Hunger oder Müdigkeit die Arbeit, wie bisher (`tools/golden.js`: Bit für Bit gleich).
- **Wollen:** Davor wiegt der Wunsch in der freien Zeit mit, das Beste mit Weg: `meal` (ein gedeckter Tisch, 80 × Dringlichkeit − Weg) und `rest` (ein Nickerchen im eigenen Bett, 60 × Dringlichkeit − Weg). Wer fast hungrig an einem gedeckten Tisch vorbeikommt, isst; wer müde wird und nah am Bett ist, legt sich hin, bevor er muss. Hühner (`chicken`) sind bewusst nicht dabei: halb satte Esser leerten die Hühnerfarm schneller (wer es will: `point.free=…,chicken`).

Gemessen (Dezember 2026, drei Welten × Testszene und Stadt, je 2000 Ticks): der Anteil „muss schlafen“ sinkt von 12,1 % auf 9,6 % (200 Nickerchen), 12 Mahlzeiten nebenbei; der Hunger bleibt gleich (12,3 % → 12,5 % „muss essen“), weil gedeckte Tische selten frei herumstehen.

## Langeweile

`TUNING.needs.boredom`: `c.idle` zählt die Ticks, die eine Kreatur der Horde untätig herumsteht (in `tickWarlock`, wenn die freie Zeit nichts findet); jede getane Tat (außer dem Eigenleben) setzt ihn zurück. Nach 20 Ticks steigt die Dringlichkeit, nach `BORED_TICKS` (200) ist sie 1. Was sie bewirkt:

- **Umherstreifen** (`stroll`, Gewicht 25, in der freien Zeit): zu einem bekannten Raum (oder irgendwohin auf eigenem Grund) gehen und schauen, was dort los ist. Dabei lernt die Kreatur Räume kennen.
- Mehr **Eigenleben** (`boost` der Stelle `antics`).

Gemessen (Dezember 2026, Testszenen, je 1500 Ticks), alte Regeln → neue: untätig 32,8 % → 20,0 %, Umherstreifen 0 → 12 %, Freizeit 26,8 % → 31,2 %, Eigenleben 4,1 % → 1,8 % (wer streift, plaudert nicht), Essen 4,4 % → 2,1 %. Niemand hungert sich mehr bis 0 herunter (niedrigster Hunger am Ende 29 statt 0): wer umherstreift, findet Tavernen und Hühnerfarmen. Die Untätigen waren danach vor allem Arten ohne Freizeitvorlieben: dafür siehe *Die Untoten, der Dämon und der Drache*.

## Die Untoten, der Dämon und der Drache

Wer keine Freizeitvorlieben hatte (`LEISURE_PREFS`), stand herum oder streifte gelangweilt umher. Das betraf die Untoten, die nichts empfinden (keine Zufriedenheit, also keine Freizeit), und den Dämon und den Drachen, die nicht arbeiten (`noWork`).

- **Die Untoten gehören auf den Friedhof** (`game/14-leisure.js`):
  - **Grabesruhe** (`mend`, Bedürfnis `wounds`, Gewicht 65): eine verwundete Untote geht auf den Friedhof und bleibt dort, bis sie heil ist. Der Boden der Toten heilt jede Untote der Horde, die auf ihm steht, um 1 Leben alle `MEND_EVERY` (5) Ticks. Untote heilen sonst nirgends (sie schlafen nicht und haben keine Freizeit, also kein Badehaus).
  - **Totenwache** (`vigil`, Gewicht 35): eine freie Untote stellt sich für 50–90 Ticks neben ein Grab, eines mit einem Toten darin zuerst. Ein Grab, neben dem eine Untote steht, altert schneller (`VIGIL_STIR`: doppelt so schnell), seine Toten steigen also eher als Ghule heraus (wie bisher höchstens einer je zwei Gräber, drei höchstens).
  - Beides hängt daran, wo die Untote steht, nicht an der Tat: eine besessene Untote heilt und weckt die Toten genauso.
- **Der Dämon** wärmt sich an der Lava des Dungeons (neue Freizeit `baskLava`, ein Feld des eigenen Bodens neben Lava: dasselbe, was ihn gerufen hat). Er mag außerdem die Arena, den Tempel und die Taverne.
- **Der Drache** ruht auf dem Goldhort (neue Freizeit `hoard`, im Thronsaal, solange dort Gold liegt). Er liest auch gern (godhand, Teil 3) und sieht Kämpfen zu.

Gemessen in der Stadt (`town`, drei Welten, je 2000 Ticks), Anteil der Zeit untätig und umherstreifend, vorher → nachher:

| Art | untätig | streift umher | was sie jetzt tut |
|---|---|---|---|
| Banshee | 44 % → 5 % | 50 % → 2 % | Totenwache 91 % |
| Dämon | 35 % → 3 % | 30 % → 0 % | Freizeit 94 % (mit dem Weg dorthin) |
| Zombie | 29 % → 1 % | 18 % → 0 % | Totenwache 90 % |
| Skelett | 25 % → 8 % | 21 % → 6 % | Totenwache 68 % |
| Ghul | 25 % → 2 % | 19 % → 0 % | Totenwache 95 % |
| Vampir | 24 % → 8 % | 21 % → 6 % | Totenwache 60 %, Wache am Posten 18 % |

Die Stadt hat für Untote kaum Arbeit; in einem Dungeon mit Schmiede und Schmelze, in denen etwas zu tun ist, gehen sie zuerst dorthin (Schmiede 60, Schmelze 50 gegen Totenwache 35). Untote, auf 30 % ihres Lebens gesetzt, waren in drei Welten nach 84 bis 1979 Ticks wieder heil (je nachdem, wie weit der Friedhof war und was sie vorher taten); in jeder Welt stieg aus vier Gräbern ein weiterer Ghul (mehr erlaubt die Grenze bei vier Gräbern nicht).

## Die Bestien

Fliegen, Käfer, Höllenhunde, Echsen, Spinnen und die Dämonenbrut zogen fest verdrahtet umher (ein paar Felder irgendwohin, `pickWanderTarget`). Jetzt entscheidet die Stelle `beast`, sobald eine Bestie keinen Weg mehr vor sich hat, und die Arten tun, was ihre Beschreibung sagt (`game/02-species.js`; der Code in `game/13-creature-ai.js`, *The beasts' own ways*):

- **Die Spinne jagt Fliegen** (`hunt`, Bedürfnis Hunger, Gewicht 60, nur Spinnen): Möchte sie etwas essen, pirscht sie sich an eine Fliege des Dungeons heran (höchstens 12 Felder weit; keine, die schon eine andere Spinne jagt, keine in der Hand, keine besessene). Steht sie daneben, fängt sie sie mit 50 % je Versuch; eine Fliege macht sie um 35 satter. Nach 90 Ticks gibt sie auf. Muss sie essen, steht die Jagd auch an der Stelle `food` (zwischen gedecktem Tisch 80 und Huhn 50). Gefressene Fliegen kommen wie bisher durch den Eingang nach.
- **Die Spinne lauert im Dunkeln** (`lurk`, nur Spinnen): Satt sucht sie sich eine dunkle Ecke und lauert dort 40–90 Ticks. Eine dunkle Ecke ist ein Feld des eigenen Gangs außerhalb der Räume, mit Wand auf einer waagrechten und einer senkrechten Seite, also eine Ecke oder ein Sackgassenende, höchstens 10 Felder weit.
- **Heimischer Grund** (`home`, Echse und Brut): Die Echse geht ans Wasser („liebt feuchte Gänge“), die Brut an die Lava („vom Feuer der Lava gerufen“), jeweils auf ein Feld 3 bis 8 Felder weiter.
- **Zum Rudel** (`pack`, nur Brut): Ist die nächste ihrer Art mehr als 4 Felder fort, geht sie zu ihr („kommt im Rudel“).
- **Umherziehen** (`roam`) bleibt für alle das Letzte, was geht. Fliegen, Käfer und Höllenhunde haben bisher nur das.
- Nur der **Höllenhund** lenkt Arbeiter ab. Vorher taten das alle Bestien, die sein Gehirn teilten (Echse, Spinne, Brut), samt der Meldung „vom Höllenhund abgelenkt“.
- **Gedeckte Tische sind für die Horde**: Eine Mahlzeit in der Taverne nimmt nur, wer Zufriedenheit kennt, also nicht Bestien und Untote. Echsen fressen Hühner, Spinnen Fliegen.

Gemessen in `scene` und `town` (drei Welten, je 2000 Ticks; dazu vier Brut, sechs Fliegen und ein Becken Wasser und eines Lava am Gang), vorher → nachher:

| | vorher | nachher |
|---|---|---|
| Spinne | zieht 63 % der Zeit umher | lauert 83 % (mit dem Weg in die Ecke), jagt 2 % |
| gefangene Fliegen | 0 | 29 von 36 |
| Echse neben Wasser | 9 % der Zeit | 65 % |
| Brut: Abstand zur nächsten | 9,7 Felder | 4,3 Felder |
| Bestien an gedeckten Tischen | 60 Ticks | 0 |

Die Brut steht in dieser Messung ein Fünftel der Zeit herum und sucht einen Schlafplatz: Der Schlafsaal war für die vier zusätzlichen voll (vorher genauso).

## Räume bieten an

`ROOM_OFFERS` sagt, welche Taten ein Raum möglich macht: Taverne → Mahlzeit, Hühnerfarm → Huhn, Schlafsaal → Schlaf, Bibliothek → Idee aufschreiben und Forschen, Friedhof → Grabesruhe und Totenwache, Arena, Schmiede, Schmelze, Trainingskammer und Wachposten → ihre Taten. Daraus ergibt sich, was eine Kreatur kennen muss, um eine Tat zu wählen, und woher das Essen kommt. Ein neuer Raum, der ein Bedürfnis stillt: ein Eintrag hier und seine Tat.

## Wahrnehmung und Gedächtnis

`TUNING.memory`: Kreaturen der Horde kennen nur Räume, die sie gesehen haben (`radius` Felder um sich, alle `every` Ticks) oder von denen ihnen beim Plaudern erzählt wurde (`share`). Essen (Tische, Hühner), Betten und die Taten der freien Zeit zählen nur bekannte Räume; in der Abwägung steht dann „kein Raum bekannt“. Wer hungrig oder müde ist und keinen passenden Raum kennt, geht **erkunden** (Bedürfnis `lost`, Tat `explore`, Weite `explore` Felder). Imps kennen das ganze Dungeon (sie arbeiten die Markierungen des Spielers ab), Helden haben ihre eigenen Wege. `on:false` = alle kennen alles (wie früher). Das Gedächtnis wird mitgespeichert (`c.mem.rooms`).

Gemessen (Dezember 2026, Testszenen, je 2000 Ticks): Gedächtnis an gegen aus verändert die Zeitanteile nur wenig (Freizeit 28,6 % gegen 26,8 %, Kampf 6,0 % gegen 8,7 %); niemand verhungert. Ein kleinerer `radius` macht Erkunden und Weitersagen wichtiger.

**Wo ein Imp floh** (`TUNING.danger`, seit Dezember 2026): Flieht ein Imp vor einem Feind (`tickCombat`), merkt er sich die Stelle (`rememberScare`, die letzten `keep` Stellen; eine neue Stelle nah an einer bekannten verschiebt diese). Eine Arbeit, deren Ziel höchstens `radius` Felder von einer solchen Stelle liegt oder deren Weg so nah und näher, als der Imp steht, an ihr vorbeiführt, zählt `weight` Punkte weniger, bis der Schreck `ticks` alt ist (`danger:true` im Maß `imp`). Andere Arbeit geht so vor; gibt es keine, geht er trotzdem hin. In der Abwägung steht dann „fürchtet sich dort“. Das Abliefern einer Last und die festen Arbeiten (Kochen, Füttern) wägt der Imp nicht ab, für sie gilt es nicht. Vorher ging ein Imp, sobald kein Feind mehr in 5 Feldern stand, an dieselbe Arbeit zurück, floh wieder und starb oft dort (Zeta Bearfarm). Gemessen über 36 und 39 Orte (Angriff): ein Drittel weniger Fluchten, 5 bis 10 % weniger tote Imps; längere oder weitere Angst war nicht messbar besser (docs/run-balancing.md).

## Entscheidungsstellen heute

- **`needs`** (jede wache Kreatur mit Hunger oder Schlaf, `tickCreatureNeeds`, auch bei der Arbeit): essen, schlafen, erkunden, nur was sein muss (`minUrgency`). Danach **`antics`**, das Eigenleben (das Los), danach das Gehirn der Art.
- **`wage`** (die Horde mit ausstehendem Lohn, `tickWarlock`): zur Schatzkammer, den Lohn holen (die Kasse wird nach einem leeren Versuch erst nach 30–60 Ticks wieder gefragt).
- **`free`** (die Horde, wenn nichts anderes sie hält, `tickWarlock`): Idee aufschreiben, forschen (nur Warlocks), Arena, Ausrüstung holen, Grabesruhe (nur Untote), Schmiede, Schmelze, Üben und Wachen, Totenwache (nur Untote), Freizeit, Mahlzeit, Ausruhen, Umherstreifen; das Beste mit Weg.
- **`hero`** (ein Held ohne Weg vor sich, `tickHero`): eine Wurzel bewachen, einen Posten halten, kundschaften, zum Banner marschieren.
- **`food`** (wer essen will, `nudgeEat`): gedeckter Tisch (nur wer Zufriedenheit kennt, also die Horde, nicht Bestien und Untote), Huhn, eine Fliege (nur Spinnen), Aas, das Beste mit Weg.
- **`beast`** (eine Bestie ohne Weg vor sich: Fliege, Käfer, Höllenhund, Echse, Spinne, Brut; `tickFly`, `tickBeetle`, `tickHound`): Fliegen jagen (nur Spinnen, die etwas essen möchten), zum Rudel (nur Brut), heimischer Grund (Echse am Wasser, Brut an der Lava), lauern (nur Spinnen), umherziehen; der Reihe nach.
- **`imp`** (ein Imp ohne Arbeit, `chooseImpJob`): die Jobs aus `IMP_JOBS`, das Beste mit Weg und Gedränge.

## Messen statt raten

```
node tools/tune.js deed.leisure=95 ork.arena=1.5
node tools/tune.js need.hunger=0:1,0.7:1,0.75:0,1:0
node tools/tune.js ork.need.hunger=0:1,0.8:0,1:0
node tools/tune.js memory.on=false memory.radius=6
node tools/tune.js measure.free.dist=2 need.boredom=0:1,0.8:0,1:0
node tools/tune.js measure.free.mode=first deed.stroll=0 measure.antics.boost.factor=0
WORLD=Testwelt,Nordmark,Aschental TICKS=2000 node tools/tune.js point.free=idea,research,arena,gear,forge,smelter,drill,leisure,stroll
```

(Die vorletzte Zeile spielt die freie Zeit wie vor Dezember 2026: der Reihe nach, ohne Langeweile; die letzte ohne Mahlzeit und Ausruhen, in drei Welten.)

Über ganze Level misst der Rechner-Spieler mit geänderten Zahlen: `CAMPAIGN=1 TUNE=danger.weight=0 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3` spielt die 36 Orte des Level-Satzes ohne die Angst der Imps (`TUNE=` nimmt Pfade in `TUNING`, durch Kommas getrennt).

Spielt feste Szenen einmal mit den Standardwerten und einmal mit den Änderungen und zeigt nebeneinander, wie die Horde ihre Zeit verbringt (essen, schlafen, arbeiten, Freizeit, untätig …), wie oft sie unter die Schwellen fällt (muss essen, muss schlafen) und wie oft welche Tat gewählt wurde. Die Szenen: `scene` ist die Testszene der Tests (Schlafsaal, Hühnerfarm, Lager, Schmiede, Bibliothek, Schmelze, elf aus der Horde), `town` dieselbe mit mehr Räumen (Taverne, Arena, Tempel, Badehaus, Training, zweite Hühnerfarm, Wachposten, Friedhof, zweiter Schlafsaal), mehr Arten und mehr Imps (`extendToTown` in `tests/lib.js`); `col0`, `col1` … sind Orte, wie ein Level beginnt. `TICKS=3000`, `SCENES=scene,town`, `WORLD=Testwelt` ändern die Messung; mehrere Welten (durch Komma getrennt) gleichen den Zufall eines einzelnen Laufs aus.

Die Messbank spielt ohne Browser (seit Dezember 2026): `tools/headless.js` führt das Spiel in Node aus, Bit für Bit wie in Chromium (`tests/headless.js` prüft es), jede Szene jeder Welt in einer eigenen Seite, so viele zugleich, wie der Rechner Kerne hat (`JOBS=2` begrenzt sie auf zwei). Eine Messung dauert so lange wie ihr längster Lauf (die Stadt mit 3000 Ticks: etwa 25 Sekunden); mehr Welten oder eine Änderung kosten erst dann mehr Zeit, wenn es mehr Läufe als Kerne sind. Gemessen: eine Änderung in drei Welten mit 2000 Ticks (zwölf Läufe) 52 Sekunden statt 142 im Browser, mit denselben Zahlen. `BROWSER=1` spielt wie früher in Chromium, einen Lauf nach dem anderen. Ein Tick ist in Node nicht schneller als im Browser (eher ein Viertel langsamer); der Gewinn ist das gleichzeitige Spielen ohne Browserstart. Wo die Zeit bleibt, zeigt `node --cpu-prof tools/tune.js`: Es legt im aktuellen Ordner je Lauf ein Profil an (`.cpuprofile`, zu öffnen in den Chrome DevTools, Reiter Performance; die kleinste Datei ist das Hauptprogramm).

„Untätig“ heißt: steht herum (Zustand `wandering` ohne Weg); Bestien, die umherziehen, zählen als „roam“. Stand mit den Standardwerten: siehe *Langeweile*.

## Warum tut sie das?

Der Inspektor (Rechtsklick auf eine Kreatur oder einen Imp; seit Dezember 2026 für jede Art, vorher nur für Imps, Warlocks, Fliegen, Käfer und Höllenhunde) zeigt die letzte Abwägung: „Abwägung: Arena 80 (kein Raum bekannt) · Ausrüstung holen 70 · … · Freizeit 30 ✓“ (✓ = gemacht), bei gemessenen Taten mit Weg und Gedränge („Graben 27 (Weg 1, 2 dort) ✓“), und was die Kreatur kennt („Kennt: Schlafsaal, Hühnerfarm, Bibliothek“). Die Abwägung wird nicht gespeichert (`c._why`).

## Erweitern

- **Neue Tat:** Eintrag in `TUNING.deeds` (Bedürfnis, Gewicht), Funktion in `DEEDS` (versucht die Tat, gibt `true` zurück, wenn sie begonnen wurde, sonst `false`), Name in `TUNING.points`, Bezeichnung in `DEED_LABELS` (deutsch, und englisch in `lang-en.js`).
- **Neue Tat mit Weg** (an einer Stelle `mode:'best'`): statt `DEEDS` ein Eintrag in `MEASURED` mit `find(c)` (gibt `{ path, target }` zurück oder `null`) und `start(c,gefunden)`.
- **Neues Eigenleben:** ein Eintrag in `ANTICS` (wird von selbst eine Tat der Stelle `antics`).
- **Neues Bedürfnis:** Eintrag in `TUNING.needs` mit `value` (ein Wert der Kreatur, 1 = erfüllt) und `curve`.
- **Neue Entscheidungsstelle:** Liste in `TUNING.points`, Aufruf `decide(c,'name')` dort, wo die Kreatur heute fest verdrahtet entscheidet.

## Nächste Schritte (Vorschlag)

1. ~~Imps ins Gerüst~~ (erledigt, Dezember 2026). ~~Räume bieten an~~ (`ROOM_OFFERS`, Essen nach Weg). ~~Wahrnehmung und Gedächtnis~~ (`TUNING.memory`).
2. ~~Lohn holen, Eigenleben, Helden als Entscheidungsstellen~~, ~~freie Zeit nach Weg~~, ~~Langeweile~~ (erledigt, Dezember 2026).
3. ~~Weiche Kurven für Hunger und Schlaf~~ (erledigt, Dezember 2026: Wollen und Müssen).
4. ~~Freizeit oder eigene Taten für die Arten ohne Vorlieben~~ (erledigt, Dezember 2026: die Untoten auf dem Friedhof, Dämon und Drache).
5. ~~Die Bestien und Fliegen ins Gerüst~~ (erledigt, Dezember 2026: siehe *Die Bestien*).
