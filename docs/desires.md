# Wünsche: wie Kreaturen entscheiden (Stellschrauben)

Seit Dezember 2026 (Code-Review, Stufe 6) entscheiden Kreaturen über ein gemeinsames Gerüst, das man verstellen kann, ohne Code umzuschreiben. Code: `game/13b-desires.js`, alle Zahlen in der Tabelle `TUNING`.

## Die Idee in drei Sätzen

1. Eine Kreatur hat **Bedürfnisse** (Hunger, Schlaf, Antrieb, Langeweile, ausstehender Lohn …). Jedes Bedürfnis macht aus einem Wert der Kreatur eine **Dringlichkeit** zwischen 0 und 1, über eine **Kurve**.
2. Eine Kreatur kennt **Taten** (essen, schlafen, Arena, Schmiede, Freizeit …). Jede Tat gehört zu einem Bedürfnis und hat ein **Gewicht**. Ihre Punktzahl ist *Gewicht × Dringlichkeit*.
3. An einer **Entscheidungsstelle** probiert die Kreatur die Taten von der höchsten Punktzahl abwärts; die erste, die geht, wird gemacht (gibt es kein Futter, keinen freien Podest …, kommt die nächste dran). Punktzahl 0 wird nie probiert.

## Was man verstellen kann

| Stellschraube | Wo | Beispiel |
|---|---|---|
| Kurve eines Bedürfnisses | `TUNING.needs.hunger.curve` | `[[0,1],[0.6,1],[0.9,0],[1,0]]`: ganz satt (1) = egal, ab 90 % satt wird es langsam dringend, ab 60 % voll dringend |
| Gewicht einer Tat | `TUNING.deeds.arena.weight` | `85` statt `80` |
| Für wen eine Tat gilt | `TUNING.deeds.research.only` | `['warlock']` |
| Reihenfolge an einer Stelle (bei gleicher Punktzahl) | `TUNING.points.free` | Liste der Taten |
| Wie eine Stelle abwägt | `TUNING.measures.free` | `{ mode:'best', dist:2 }`: der Weg zählt doppelt |
| Eine Art anders | `TUNING.kinds.ork` | `{ deeds:{ arena:1.5 }, needs:{ hunger:{ curve:[[0,1],[1,0]] } } }`: Faktor auf ein Gewicht, eigene Kurve |

Beim Einführen jeder Stelle waren die **Standardwerte die alten Regeln** (Hunger und Schlaf als Schwellen `HUNGER_SEEK_THRESHOLD`, `ENERGY_SEEK_THRESHOLD`, die freie Zeit in fester Reihenfolge, Lohn, Eigenleben und Helden wie zuvor); `tools/golden.js` hat jedes Mal bestätigt, dass das Spiel damit Bit für Bit gleich lief. Erst danach wurde gezielt etwas verändert (Essen nach Weg, Gedächtnis, freie Zeit nach Weg, Langeweile).

## Drei Arten zu entscheiden

- **Der Reihe nach** (`needs`, `wage`, `hero`): die Taten nach Punktzahl probieren, die erste, die geht, wird gemacht.
- **Das Beste mit Weg** (`TUNING.measures[stelle]` mit `mode:'best'`): jede Tat, die ein Ziel findet, bekommt *Gewicht × Dringlichkeit − `dist` × Weg in Feldern − `crowd` × andere schon dort*; die beste wird gemacht. So wählen die **Imps** ihre Arbeit (`imp`: Weg 1, Gedränge 15 im Umkreis 4), hungrige Kreaturen ihr **Essen** (`food`: gedeckter Tisch 80, Huhn 50, Aas 20, Weg 1 Punkt je Feld) und die Horde ihre **freie Zeit** (`free`: Weg 1 Punkt je Feld; eine Freizeit nebenan schlägt so eine Arena am anderen Ende des Dungeons). Solche Taten bestehen aus zwei Teilen in `MEASURED`: `find` (Ziel und Weg suchen) und `start` (beginnen).
- **Das Los** (`mode:'lottery'`, das **Eigenleben**: Umschauen, Gähnen, Plaudern, Streiten, Folgen …): mit der Wahrscheinlichkeit `chance` je Tick wird überhaupt gelost, dann eine Tat, jede so wahrscheinlich wie ihre Punktzahl. `boost` hebt die Wahrscheinlichkeit mit einem Bedürfnis: *chance × (1 + factor × Dringlichkeit)*, Standard Langeweile × 3. Die Taten sind die Einträge von `ANTICS` (game/13-creature-ai.js) mit ihren Gewichten und Arten; `TUNING.kinds.ork={ deeds:{ quarrel:2 } }` macht Orks doppelt so streitlustig.

## Langeweile

`TUNING.needs.boredom`: `c.idle` zählt die Ticks, die eine Kreatur der Horde untätig herumsteht (in `tickWarlock`, wenn die freie Zeit nichts findet); jede getane Tat (außer dem Eigenleben) setzt ihn zurück. Nach 20 Ticks steigt die Dringlichkeit, nach `BORED_TICKS` (200) ist sie 1. Was sie bewirkt:

- **Umherstreifen** (`stroll`, Gewicht 25, in der freien Zeit): zu einem bekannten Raum (oder irgendwohin auf eigenem Grund) gehen und schauen, was dort los ist. Dabei lernt die Kreatur Räume kennen.
- Mehr **Eigenleben** (`boost` der Stelle `antics`).

Gemessen (Dezember 2026, Testszenen, je 1500 Ticks), alte Regeln → neue: untätig 32,8 % → 20,0 %, Umherstreifen 0 → 12 %, Freizeit 26,8 % → 31,2 %, Eigenleben 4,1 % → 1,8 % (wer streift, plaudert nicht), Essen 4,4 % → 2,1 %. Niemand hungert sich mehr bis 0 herunter (niedrigster Hunger am Ende 29 statt 0): wer umherstreift, findet Tavernen und Hühnerfarmen. Die Untätigen sind vor allem Arten ohne Freizeitvorlieben (Skelette, Vampire, Dämonen, `LEISURE_PREFS`): ihnen eine Vorliebe zu geben, wäre der nächste Hebel.

## Räume bieten an

`ROOM_OFFERS` sagt, welche Taten ein Raum möglich macht: Taverne → Mahlzeit, Hühnerfarm → Huhn, Schlafsaal → Schlaf, Bibliothek → Idee aufschreiben und Forschen, Arena, Schmiede, Schmelze, Trainingskammer und Wachposten → ihre Taten. Daraus ergibt sich, was eine Kreatur kennen muss, um eine Tat zu wählen, und woher das Essen kommt. Ein neuer Raum, der ein Bedürfnis stillt: ein Eintrag hier und seine Tat.

## Wahrnehmung und Gedächtnis

`TUNING.memory`: Kreaturen der Horde kennen nur Räume, die sie gesehen haben (`radius` Felder um sich, alle `every` Ticks) oder von denen ihnen beim Plaudern erzählt wurde (`share`). Essen (Tische, Hühner), Betten und die Taten der freien Zeit zählen nur bekannte Räume; in der Abwägung steht dann „kein Raum bekannt“. Wer hungrig oder müde ist und keinen passenden Raum kennt, geht **erkunden** (Bedürfnis `lost`, Tat `explore`, Weite `explore` Felder). Imps kennen das ganze Dungeon (sie arbeiten die Markierungen des Spielers ab), Helden haben ihre eigenen Wege. `on:false` = alle kennen alles (wie früher). Das Gedächtnis wird mitgespeichert (`c.mem.rooms`).

Gemessen (Dezember 2026, Testszenen, je 2000 Ticks): Gedächtnis an gegen aus verändert die Zeitanteile nur wenig (Freizeit 28,6 % gegen 26,8 %, Kampf 6,0 % gegen 8,7 %); niemand verhungert. Ein kleinerer `radius` macht Erkunden und Weitersagen wichtiger.

## Entscheidungsstellen heute

- **`needs`** (jede freie, wache Kreatur mit Hunger oder Schlaf, `tickCreatureNeeds`): essen, schlafen, erkunden. Danach **`antics`**, das Eigenleben (das Los), danach das Gehirn der Art.
- **`wage`** (die Horde mit ausstehendem Lohn, `tickWarlock`): zur Schatzkammer, den Lohn holen (die Kasse wird nach einem leeren Versuch erst nach 30–60 Ticks wieder gefragt).
- **`free`** (die Horde, wenn nichts anderes sie hält, `tickWarlock`): Idee aufschreiben, forschen (nur Warlocks), Arena, Ausrüstung holen, Schmiede, Schmelze, Üben und Wachen, Freizeit, Umherstreifen; das Beste mit Weg.
- **`hero`** (ein Held ohne Weg vor sich, `tickHero`): eine Wurzel bewachen, einen Posten halten, kundschaften, zum Banner marschieren.
- **`food`** (wer essen will, `nudgeEat`): gedeckter Tisch, Huhn, Aas, das Beste mit Weg.
- **`imp`** (ein Imp ohne Arbeit, `chooseImpJob`): die Jobs aus `IMP_JOBS`, das Beste mit Weg und Gedränge.

## Messen statt raten

```
node tools/tune.js deed.leisure=95 ork.arena=1.5
node tools/tune.js need.hunger=0:1,0.7:1,0.75:0,1:0
node tools/tune.js ork.need.hunger=0:1,0.8:0,1:0
node tools/tune.js memory.on=false memory.radius=6
node tools/tune.js measure.free.dist=2 need.boredom=0:1,0.8:0,1:0
node tools/tune.js measure.free.mode=first deed.stroll=0 measure.antics.boost.factor=0
```

(Die letzte Zeile spielt die freie Zeit wie vor Dezember 2026: der Reihe nach, ohne Langeweile.)

Spielt feste Szenen (die Testszene und Orte der ersten Spalten, Welt „Testwelt“) einmal mit den Standardwerten und einmal mit den Änderungen und zeigt nebeneinander, wie die Horde ihre Zeit verbringt (essen, schlafen, arbeiten, Freizeit, untätig …) und wie oft welche Tat gewählt wurde. `TICKS=3000`, `SCENES=scene,col0,col1`, `WORLD=…` ändern die Messung.

„Untätig“ heißt: steht herum (Zustand `wandering` ohne Weg); Bestien, die umherziehen, zählen als „roam“. Stand mit den Standardwerten: siehe *Langeweile*.

## Warum tut sie das?

Der Inspektor (Rechtsklick auf eine Kreatur oder einen Imp) zeigt die letzte Abwägung: „Abwägung: Arena 80 (kein Raum bekannt) · Ausrüstung holen 70 · … · Freizeit 30 ✓“ (✓ = gemacht), bei gemessenen Taten mit Weg und Gedränge („Graben 27 (Weg 1, 2 dort) ✓“), und was die Kreatur kennt („Kennt: Schlafsaal, Hühnerfarm, Bibliothek“). Die Abwägung wird nicht gespeichert (`c._why`).

## Erweitern

- **Neue Tat:** Eintrag in `TUNING.deeds` (Bedürfnis, Gewicht), Funktion in `DEEDS` (versucht die Tat, gibt `true` zurück, wenn sie begonnen wurde, sonst `false`), Name in `TUNING.points`, Bezeichnung in `DEED_LABELS` (deutsch, und englisch in `lang-en.js`).
- **Neue Tat mit Weg** (an einer Stelle `mode:'best'`): statt `DEEDS` ein Eintrag in `MEASURED` mit `find(c)` (gibt `{ path, target }` zurück oder `null`) und `start(c,gefunden)`.
- **Neues Eigenleben:** ein Eintrag in `ANTICS` (wird von selbst eine Tat der Stelle `antics`).
- **Neues Bedürfnis:** Eintrag in `TUNING.needs` mit `value` (ein Wert der Kreatur, 1 = erfüllt) und `curve`.
- **Neue Entscheidungsstelle:** Liste in `TUNING.points`, Aufruf `decide(c,'name')` dort, wo die Kreatur heute fest verdrahtet entscheidet.

## Nächste Schritte (Vorschlag)

1. ~~Imps ins Gerüst~~ (erledigt, Dezember 2026). ~~Räume bieten an~~ (`ROOM_OFFERS`, Essen nach Weg). ~~Wahrnehmung und Gedächtnis~~ (`TUNING.memory`).
2. ~~Lohn holen, Eigenleben, Helden als Entscheidungsstellen~~, ~~freie Zeit nach Weg~~, ~~Langeweile~~ (erledigt, Dezember 2026).
3. Weiche Kurven statt Schwellen für Hunger und Schlaf (wer fast hungrig ist und an einem gedeckten Tisch vorbeikommt, isst), mit `tools/tune.js` und Spieltests abgestimmt.
4. Freizeitvorlieben für die Arten, die noch keine haben (Skelette, Vampire, Dämonen …), oder eigene Taten für sie (Untote: Wache gehen, Gräber pflegen).
5. Die Bestien (Echsen, Spinnen, Hunde) und Fliegen ziehen noch fest verdrahtet umher (`pickWanderTarget`); auch sie könnten Taten bekommen (jagen, Revier markieren).
