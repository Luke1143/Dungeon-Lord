# Kreaturen: Arten, Rassen, Klassen und Attribute — der Stand

**Stand:** 5.12.2026. Angelegt, damit es keine Verwechslungen mehr gibt (Nutzer: „ganz besonders wichtig bei: Attribute, Klassen, Rassen“). Die Liste der Arten nach dem Plan des Nutzers, mit ihren Vorlieben und Ködern, steht in Abschnitt 6.

**Diese Datei ist die Referenz.** Die anderen Texte verweisen hierher, wenn es um Begriffe oder die Liste der Kreaturen geht.
- **heute** heißt: so ist es im Spiel.
- **geplant** heißt: entschieden, aber noch nicht gebaut.
- **Vorschlag** heißt: noch offen.

Die Liste der Arten (Abschnitt 2) kommt aus dem Code. `tests/creature-docs.js` prüft, dass sie mit ihm übereinstimmt. Kommt eine Art dazu oder geht eine, schlägt der Test fehl, bis sie hier steht.

## 1. Die Begriffe

| Begriff | heißt | heute | geplant |
|---|---|---|---|
| **Art** | jede Sorte Kreatur, die das Spiel kennt: Ork, Ritter, Höllenhund, Zwergenkönig | 52 Arten (Code: `SPECIES`, die Art einer Kreatur ist `c.kind`). Eine Art bringt alles mit: Körper, Kampfwerte, Fähigkeiten, Verhalten. Manche Arten sind eigentlich Rasse und Klasse in einem: Der Ritter ist ein Mensch, der Waffenmeister wurde. | Das Wort bleibt. Bei Horde und Helden setzt sich die Art aus Rasse und Klasse zusammen. |
| **Rasse** | was eine Kreatur von Geburt ist: Körper, Natur, angeborene Fähigkeiten, ihre Attribute zu Beginn | nur eine Beschriftung im Inspektor („Rasse Mensch“), aus der Art abgeleitet (`RACES`, `RACE_CLASS`). Sie wirkt nicht. | 22 Rassen (Abschnitt 3). Ältere Texte sagen „Spezies“; gemeint ist dasselbe. |
| **Klasse** | was eine Kreatur gelernt hat | nur eine Beschriftung im Inspektor („Klasse Ritter“), aus der Art abgeleitet (`CLASSES`). Sie wirkt nicht, und die Namen sind die alten (Abschnitt 4). | Vier Grundklassen, acht Spezialisierungen, acht Endgame-Klassen (`docs/klassen.md`). Eine Klasse hebt die Attribute, bringt Zauber und gibt die Rolle im Kampf. |
| **Attribute** | STR, DEX, INT, WIS: Muskel, Gewandtheit, Kopf, Erfahrung | gibt es noch nicht | 10 ist ein gewöhnlicher Mensch, 7 Punkte mehr sind doppelt so viel. Sie formen Aussehen, Arbeit, Kampf und Verhalten. Die Attribute je Art stehen in Abschnitt 2. |
| **Kampfwerte** | Leben, Stärke, Verteidigung, Geschick, Tempo; dazu Glück und Ausdauer | das, womit das Spiel heute rechnet (Abschnitt 5) | Sie bleiben, werden aber aus Rasse, Attributen, Klassen und Ausrüstung berechnet. |
| **Wert in Orks** | wie viel eine Kreatur im Kampf taugt, gemessen in Orks: Ein Ritter ist 1,5 Orks wert, ein Goblin 0,4 | aus Duellen gemessen, mit der Stufe (`CREATURE_WORTH` in `budget.js`, `docs/budget.md`); danach stellt der Ludus seine Kämpfe zusammen. Jede Art hat dazu eine **Budgetstufe** (Gering bis Legendär), die sagt, was sie wert sein soll. | auch die Lage im Kampf wird in Orks gemessen (`docs/verhalten.md`) |
| **Stufe** | die Erfahrungsstufe einer Kreatur | ohne Obergrenze; jede Stufe hebt Leben und Stärke um 20 % des Grundwerts | Bei Horde und Helden ist jede Klasse eine Stufe: zwei Klassen heißt Stufe 2. Bestien steigen weiter klassisch in Stufen. |
| **Klassenstufe** | Stufe 1 Grundklasse, Stufe 2 Spezialisierung, Stufe 3 Vereinigung | — | `docs/klassen.md`, 4.2. Nicht verwechseln mit den Ausbaustufen der Roadmap (Stufe 1 bis 4, `docs/design.md`) und den Budgetstufen (`docs/budget.md`). |
| **Gruppe** | Bestien, Horde, Untote, Legendär; auf der guten Seite Fabelwesen, Legion, Himmlische, Legendär | die Gruppen aus dem Entwurf des Nutzers (`docs/godhand.md`, Teil 16). Im Code steht nur die gröbere Kategorie (`category`: beast, humanoid, undead, hero, boss, worker). | Die Gruppe bestimmt die Regeln: Horde und Helden lernen Klassen, Untote genau eine, Bestien keine (`docs/klassen.md`, 5 bis 7). |
| **Seite** | dunkel (der Spieler) oder gut (die Gegner); dazu neutral (Wildnis, Wächter in Kammern) und gefangen | `factionOf(c)`: evil, good, neutral, captive | — |
| **Rolle** | gegen wen sie kämpft | der Stil je Art (`style`): Kämpfer (`fighter`), Assassine (`assassin`), Unterstützer (`support`) | vier Rollen aus der Klasse: Frontliner, Wächter, Attentäter, Unterstützer (`docs/verhalten.md`, Frage 2). Der Stil „Assassine“ heißt dort Attentäter, weil Assassine eine Klasse der Stufe 3 wird. |
| **Kampfstil** | wie sie kämpft | fest je Art (`STANCE_OF`): angriffslustig, standhaft, Kiter | die Haltung: stürmen, halten oder plänkeln, aus der lautesten Stimme und der Rolle (`docs/verhalten.md`, Frage 3). Wer schießt, hält Abstand. |
| **Fähigkeit** | was eine Kreatur tun kann (Feuerball) oder immer hat (Wiedergeburt) | zwei je Art, angeboren auf Stufe 5 und 10; dazu Bücher (`creatures.js`) | je Rasse eine aktive und eine passive, angeboren; Zauber kommen aus den Klassen (`docs/faehigkeiten.md`, `docs/klassen.md` 4.6) |
| **Eigenheit** | der kurze Text je Art („Raufbold: liebt die Arena“) | `SPECIES.passive`, meist nur Text | wird die passive Fähigkeit der Rasse |
| **Gabe** | ein gewürfelter Zug des Charakters (furchtlos, flink) | im Ludus (`docs/gaben.md`) | — |
| **Vorliebe** | was eine Kreatur gern tut, und wo | was sie gern arbeitet (`JOB_PREFS`) und wo sie ihre Freizeit verbringt (`LEISURE_PREFS`) | Jede Art mag zwei oder drei Eigenschaften von Räumen und hasst zwei. Daraus folgt der Wohlfühlwert jedes Raums für sie (Abschnitt 6). |
| **Eigenschaft** eines Raums | eine von sieben Gegensatzpaaren: Dunkel – Hell, Leise – Laut, Sauber – Schmutzig, Geräumig – Sperrig, Interessant – Langweilig, Gemütlich – Ungemütlich, Heiß – Kalt | gibt es noch nicht | Jeder Raum hat drei (Abschnitt 6). |
| **Köder** | was eine Art in den Dungeon lockt: ein Raum, Wasser, Lava, Hühner, Gold | `LURES` in `game/15-horde.js` und einige eigene Regeln (Warlock, Käfer, Höllenhund) | Ein Köder-Raum darf nichts haben, was die Art hasst. Was sich ändert: Abschnitt 6. |
| **Korrumpierter Held** | ein Held, der im Gefängnis bekehrt wurde und nun der dunklen Seite dient | `convertPrisoner`: Er behält seine Art (`corrupted`). Ab Stufe 5 heißt er **Gefallener Held** (`fallen`): mehr Leben und Stärke. | Er behält auch seine Klassen, nur ihr Name wechselt die Seite. Er hat eigene Vorlieben (Abschnitt 6). Dunkler Ritter und Dunkler Priester sind dann korrumpierte Helden. |

**Drei Namen, die zweimal vorkommen:**
- **„Grundwerte“** hieß im Entwurf des Nutzers (`docs/godhand.md`) Leben, Stärke, Verteidigung, Geschick und Tempo, in `docs/klassen.md` aber STR, DEX, INT und WIS. Darum gilt: **Kampfwerte** sind das eine, **Attribute** das andere.
- **Stärke und Geschick** sind heute Kampfwerte auf eigenen Skalen: Stärke ist der Schaden eines Schlags (Ork 4, Drache 14), Geschick die Chance auszuweichen in Prozent. **STR und DEX** sind Attribute auf der Menschen-Skala. Ein Ork hat Kampfwert Stärke 4 und STR 14.
- **Barbar, Paladin, Zauberer, Priester, Mönch** sind heute Arten und werden Klassennamen. „Der Paladin“ kann also die Art von heute meinen (ein menschlicher Held) oder die Klasse (Krieger und Mönch, auch für einen Ork). In den Texten steht darum „die Klasse Paladin“, wenn die Klasse gemeint ist.

## 2. Die Arten im Spiel

**52 Arten**, dazu eine aus dem Spiel genommene. Spalten:
- **heute:** Rasse · Klasse, wie der Inspektor sie zeigt (nur eine Beschriftung, „—“ = keine).
- **geplant:** was die Art im Klassensystem wird (`docs/klassen.md`).
- **STR, DEX, INT, WIS:** die Attribute zu Beginn. Vorschlag vom 5.12.2026, vom Nutzer angenommen („ich vertraue deiner intuitiven Einstellung der Werte, das passt, ändern können wir es immer“). Wie sie entstanden sind und was sie im Kampf bewirken: `docs/verhalten.md`.
- **kommt heute ins Spiel:** was sie bringt.

Für alle gilt:
- **Kampagne:** Die Wildnis jeder Region begrenzt, wie viele Kreaturen einer Art kommen können (`FAUNA`, `docs/kampagne.md`). Die Aufgestandenen, die Bekehrten und die Befreiten kommen wie immer.
- **Ludus und Arena:** Dort kämpft jede Art außer Imp, Fliege, Handwerker, den Herren des Landes und dem Dungeon Lord.
- **Heldenburg:** Was sie schickt, hängt von ihren Räumen ab (`keepPickKind` in `keep.js`). Ohne Heldenburg kommen Wellen aus Barbar, Dieb, Zauberer und Ritter.
- **Pforten:** Die vier Reiche der Herren des Landes schicken ihre eigenen Helden. Das sind die Zwergenpforte, der Elfenhain, Camelot und die Hauptstadt (`heroPool` in `overworld.js`).

### Die dunkle Seite

#### Bestien

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Imp | `imp` | — | Bestie, der Arbeiter | 7 | 11 | 7 | 5 | zum Start; weitere kauft man am Thron |
| Fliege | `fly` | — | Bestie | 1 | 17 | 1 | 2 | Schlafsaal |
| Käfer | `beetle` | — | Bestie | 17 | 8 | 2 | 8 | verstärkter Schlafsaal, Hühnerfarm und Erz im Lager |
| Höllenhund | `hound` | — | Bestie | 7 | 19 | 4 | 5 | viele Hühner |
| Echse | `lizard` | — | Bestie | 13 | 10 | 3 | 6 | Wasser am eigenen Boden |
| Spinne | `spider` | — | Bestie | 11 | 12 | 6 | 9 | viele Fliegen; Wächter in Kammern |
| Dämonenbrut | `brood` | — | Bestie; wird mit Stufe 5 zum Dämon | 8 | 14 | 4 | 3 | Lava am eigenen Boden |

#### Horde

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Goblin | `goblin` | Goblin · Krieger | Rasse Goblin, lernt Klassen | 5 | 15 | 9 | 5 | Gold im Lager; Gefangene in Kammern |
| Ork | `ork` | Ork · Krieger | Rasse Ork, lernt Klassen | 14 | 9 | 6 | 7 | Arena; Gefangene in Kammern |
| Troll | `troll` | Troll · Krieger | Rasse Troll, lernt Klassen | 19 | 7 | 4 | 8 | Schmiede oder Schmelze mit Erz; Gefangene in Kammern |
| Dunkelelf | `darkelf` | Dunkelelf · Krieger | Rasse Dunkelelf, lernt Klassen | 10 | 16 | 14 | 10 | Trainingskammer; Gefangene in Kammern |
| Warlock | `warlock` | Mensch · Warlock | verschwindet als Art: Warlock wird der Name der Klasse Zauberer auf der dunklen Seite; die Bibliothek lockt dann den Dunkelelf (Abschnitt 6) | 7 | 10 | 15 | 10 | Bibliothek |
| Dunkler Priester | `priest` | Mensch · Priester | kein Köder mehr: ein korrumpierter Held mit der Klasse Priester (dunkle Seite: Dunkler Priester) | 9 | 10 | 11 | 15 | Tempel |
| Dunkler Ritter | `darkknight` | Mensch · Dunkler Ritter | kein Köder mehr: ein korrumpierter Held mit der Klasse Paladin (dunkle Seite: Dunkler Ritter) | 21 | 8 | 10 | 12 | Wachposten und Schmiede |
| Succubus | `succubus` | Succubus · — | Rasse Succubus, lernt Klassen | 13 | 16 | 13 | 13 | Taverne und Tempel |
| Dämon | `demon` | Dämon · — | Rasse Dämon, lernt Klassen; der Hauptweg ist die Dämonenbrut | 23 | 9 | 11 | 6 | Lava und Tempel |

#### Untote

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Skelett | `skeleton` | Skelett · Krieger | Rasse Skelett; erbt Attribute und erste Klasse des Toten | 10 | 11 | 3 | 4 | alte Leichen; der Lich beschwört sie; Wächter in Kammern |
| Zombie | `zombie` | Zombie · — | Rasse Zombie; erbt wie das Skelett | 17 | 6 | 1 | 2 | alte Leichen; Wächter in Kammern |
| Ghul | `ghoul` | Ghul · — | Rasse Ghul; eine Klasse | 16 | 10 | 4 | 5 | alte Gräber |
| Geist | `ghost` | Geist · — | Rasse Geist; eine Klasse | 10 | 23 | 8 | 11 | großer Friedhof; Wächter in Kammern |
| Banshee | `banshee` | Banshee · — | Rasse Banshee; eine Klasse | 10 | 19 | 9 | 13 | Friedhof und Tempel |
| Vampir | `vampire` | Vampir · — | Rasse Vampir: ein Magier, der starb, und behält seine Klassen | 17 | 13 | 16 | 14 | Friedhof |
| Werwolf | `werewolf` | Werwolf · — | Rasse Werwolf: lernt Klassen, ist im Rudel stärker | 19 | 13 | 7 | 6 | viele Hühner |

#### Legendär

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Lich | `lich` | Lich · — | Aufstieg eines Magiers (Necronomicon); behält seine Klassen, ist untot | 8 | 11 | 20 | 17 | Bibliothek, Friedhof und Tempel |
| Drache | `dragon` | — | Einzelstück: steigt in Stufen und lernt Klassen | 29 | 9 | 16 | 18 | ein Goldhort von 1500; schläft in Kammern |

Der **Korrumpierte Held** ist keine eigene Art. Ein Held, der im Gefängnis bekehrt wird, dient der dunklen Seite und behält seine Art. Ab Stufe 5 wird er ein **Gefallener Held**: mehr Leben und Stärke, ein neuer Name (`convertPrisoner`). Geplant behält er auch seine Klassen, nur ihr Name wechselt die Seite: Paladin → Dunkler Ritter, Zauberer → Warlock, Priester → Dunkler Priester. Er hat eigene Vorlieben (Abschnitt 6).

### Die gute Seite

#### Legion

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Ritter | `knight` | Mensch · Ritter | Mensch, Klasse Waffenmeister, Plattenrüstung | 17 | 7 | 10 | 13 | Heldenburg mit Schmiede; Camelot, Hauptstadt; die letzte Welle; Champion der Menschen; Wächter in Kammern |
| Paladin | `paladin` | Mensch · Paladin | Mensch, Klasse Paladin | 18 | 8 | 10 | 15 | Heldenburg mit zwei Schmieden und drei Schlafsälen; Camelot, Hauptstadt |
| Barbar | `barbarian` | Mensch · Barbar | Mensch, Klasse Barbar | 13 | 10 | 7 | 6 | Heldenburg (immer); Zwergenpforte, Camelot; Champion der Zwerge; Wächter in Kammern |
| Dieb | `thief` | Mensch · Dieb | Mensch, Klasse Schurke | 6 | 18 | 12 | 7 | Heldenburg (immer, mehr mit drei Schlafsälen) |
| Bogenschütze | `archer` | Mensch · Bogenschütze | Mensch, Klasse Scharfschütze | 9 | 15 | 10 | 11 | Heldenburg mit Arena; alle vier Pforten |
| Zauberer | `wizard` | Mensch · Zauberer | Mensch, Klasse Zauberer | 10 | 10 | 16 | 12 | Heldenburg mit Bibliothek; Elfenhain, Camelot, Hauptstadt |
| Mönch | `monk` | Mensch · Mönch | Mensch, Klasse Mönch | 10 | 17 | 11 | 17 | Heldenburg mit Bibliothek; Elfenhain, Hauptstadt |
| Elfenkrieger | `elf` | Elf · Waldläufer | Rasse Elf, Klasse Jäger | 12 | 16 | 13 | 14 | Elfenhain, auch als Wächter der Wurzeln; Champion der Elfen |
| Zwerg | `dwarf` | Zwerg · Krieger | Rasse Zwerg, lernt Klassen | 15 | 8 | 10 | 13 | Heldenburg mit Schmiede; Zwergenpforte, Hauptstadt |
| Riese | `giant` | Riese · Krieger | Rasse Riese, lernt Klassen | 23 | 6 | 6 | 8 | Heldenburg, spät; Hauptstadt |
| Handwerker | `worker` | Mensch · Handwerker | Mensch ohne Klasse, der Arbeiter der Gegner | 5 | 10 | 8 | 8 | baut die Heldenburg |

#### Fabelwesen

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Yule | `yule` | Gnom · Dieb | eigene Art „Yulelad“ mit eigenen Vorlieben, kein Gnom mehr (Abschnitt 6); offen: Rasse mit Klassen oder Bestie | 9 | 20 | 9 | 8 | Heldenburg mit Lager; Zwergenpforte |
| Gnom | `gnome` | Gnom · Handwerker | Rasse Gnom, lernt Klassen | 10 | 17 | 15 | 10 | Heldenburg mit Schmiede; Zwergenpforte |
| Fee | `fairy` | Fee · — | Rasse Fee (offen: oder Bestie) | 6 | 22 | 12 | 9 | Heldenburg mit Bibliothek; Elfenhain |
| Greif | `griffin` | — | Bestie | 19 | 14 | 4 | 9 | Heldenburg mit drei Arenen und guter Ausrüstung; Camelot, Hauptstadt |
| Einhorn | `unicorn` | — | Bestie | 18 | 18 | 9 | 16 | Heldenburg mit zwei Bibliotheken, starke Helden; Elfenhain |
| Golem | `golem` | Golem · — | Bestie (ein Gebilde) | 21 | 5 | 2 | 10 | Heldenburg mit drei Schmieden und guter Ausrüstung; Zwergenpforte |

#### Himmlische

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Irrlicht | `wisp` | — | Bestie | 4 | 23 | 6 | 10 | Heldenburg mit Bibliothek; Elfenhain |
| Engel | `angel` | Engel · Priester | Rasse Engel, Klasse Priester | 23 | 12 | 16 | 20 | Heldenburg mit zwei Bibliotheken, sehr starke Helden; Hauptstadt |
| Phönix | `phoenix` | — | Bestie | 18 | 16 | 8 | 15 | Heldenburg, spät, sehr starke Helden; Hauptstadt |
| Dryade | `dryad` | Dryade · — | Rasse Dryade, lernt Klassen | 10 | 13 | 12 | 16 | Heldenburg mit zwei Bibliotheken; Elfenhain |
| Schutzengel | `guardian` | Engel · Paladin | Rasse Engel, Klasse Paladin | 13 | 15 | 12 | 16 | Heldenburg mit zwei Schmieden, drei Schlafsälen, guter Ausrüstung; Camelot |

#### Legendär: die Herren des Landes

Die Bosse der vier Pforten. Im Entwurf des Nutzers heißen sie „Lord des Landes“.

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Zwergenkönig | `dwarfking` | Zwerg · Krieger | Einzelstück: Rasse Zwerg mit Klassen | 23 | 8 | 12 | 15 | Herr der Zwergenpforte |
| Artus | `arthur` | Mensch · Ritter | Einzelstück: Mensch mit Klassen | 21 | 9 | 13 | 16 | Herr von Camelot |
| Herakles | `herakles` | Mensch · Barbar | Einzelstück: Mensch mit Klassen | 26 | 9 | 9 | 10 | Herr der Hauptstadt |
| Oberon | `oberon` | Elf · Waldläufer | Einzelstück: Rasse Elf mit Klassen | 20 | 16 | 17 | 17 | Herr des Elfenhains |

### Der Dungeon Lord

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Dungeon Lord | `dungeonlord` | Mensch · — | offen: der Lord als Figur (Roadmap Stufe 4) | 22 | 12 | 14 | 12 | der Spieler; sitzt auf dem Thron |

### Aus dem Spiel genommen

| Art | Code | seit | was das heißt |
|---|---|---|---|
| Kitsune | `kitsune` | 5.12.2026 (Nutzer) | Nichts bringt sie mehr: weder die Heldenburg noch die Hauptstadt, weder Ludus noch Arena. Ihr Eintrag im Code bleibt mit `retired`, damit alte Spielstände laden. Ihre Figur bleibt im Baukasten (`sprite-kit.js`, `svg-rig.js`). |

## 3. Rassen

**Heute** gibt es die Rasse nur als Beschriftung im Inspektor, abgeleitet aus der Art (`RACES` und `RACE_CLASS` in `game/02-species.js`). Es sind 23 Namen:

Mensch, Ork, Goblin, Troll, Elf, Dunkelelf, Zwerg, Riese, Vampir, Skelett, Lich, Ghul, Zombie, Dämon, Succubus, Werwolf, Banshee, Geist, Dryade, Engel, Fee, Gnom, Golem.

**Geplant** (Vorschlag vom 26.11.2026 in `docs/klassen.md`, hier auf den Stand gebracht) sind es 22 Rassen:

| Gruppe | Rassen |
|---|---|
| Horde und Legion | Mensch, Ork, Goblin, Troll, Dunkelelf, Elf, Zwerg, Riese, Gnom |
| Dämonen | Dämon, Succubus |
| Untote | Skelett, Ghul, Zombie, Vampir, Werwolf, Banshee, Geist, Lich |
| Himmlische und Fabelwesen | Engel, Dryade, Fee |

Was sich gegenüber dem Vorschlag vom 26.11. geändert hat, und warum:
- **Gnom statt „Wichtel“:** Gemeint ist dasselbe kleine Volk. Das Spiel nennt es seit dem Gnom „Gnom“.
- **Der Yule ist kein Gnom mehr:** In der Liste des Nutzers ist er der **Yulelad**, mit eigenen Vorlieben (Abschnitt 6). Im Code ist er noch ein Gnom.
- **Lich:** eine Rasse, die ein Magier durch den Aufstieg bekommt (`docs/klassen.md`, 8.2), so wie die Dämonenbrut die Rasse des Dämons bekommt.
- **Golem:** keine Rasse, sondern eine Bestie, ein Gebilde. Im Code steht er noch unter `RACES`.

**Ohne Rasse** sind die Bestien: Imp, Fliege, Käfer, Höllenhund, Echse, Spinne, Dämonenbrut, Greif, Einhorn, Phönix, Irrlicht und Golem. Der Drache ist ein Einzelstück. Bestien lernen keine Klasse; sie steigen in Stufen (`docs/klassen.md`, 6).

**Offen:** Fee und Yulelad, Rasse mit Klassen oder Bestie.

**Die Attribute einer Rasse zu Beginn** sind vorerst die ihrer Art (Abschnitt 2). Wo die Art heute schon eine Klasse enthält (Zwerg, Elfenkrieger, Engel), ziehen wir die Klasse beim Bauen ab. Der Mensch beginnt mit 10 in allem.

**Die Natur einer Rasse** ist das Attribut, das sie schneller übt, und sein Gegensatz, den sie langsamer übt (`docs/klassen.md`, 4.5). Ein Ork übt STR schneller und INT langsamer.

## 4. Klassen

**Heute** gibt es die Klasse nur als Beschriftung im Inspektor, abgeleitet aus der Art (`CLASSES`). Es sind 14 alte Namen, und sie wirken nicht:

Krieger, Barbar, Warlock, Zauberer, Priester, Schamane, Ritter, Dunkler Ritter, Paladin, Dieb, Bogenschütze, Waldläufer, Mönch, Handwerker.

**Geplant** (`docs/klassen.md`, entschieden am 5.12.2026): Gelernt werden nur vier Grundklassen. Zwei oder drei davon ergeben einen Namen.

| Klassenstufe | Klassen |
|---|---|
| 1, Grundklasse | Krieger (STR), Jäger (DEX), Gelehrter (INT), Mönch (WIS) |
| 2, Spezialisierung | Barbar, Waffenmeister, Paladin, Scharfschütze, Schurke, Alchemist, Zauberer, Priester |
| 3, Vereinigung | Runenkrieger, Kriegsmagier, Assassine, Kleriker, Kampfmönch, Rattenfänger, Druide, Gaukler |

**Die Namen wechseln mit der Seite:** Paladin → Dunkler Ritter, Zauberer → Warlock, Priester → Dunkler Priester. Bei Orks und Goblins heißt der Priester Schamane.

**Was aus den alten Namen wird:**

| alter Name (heute) | geplant |
|---|---|
| Krieger | Krieger, Klassenstufe 1 |
| Barbar | Barbar: Krieger und Krieger |
| Ritter | Waffenmeister: Krieger und Jäger |
| Paladin | Paladin: Krieger und Mönch |
| Dunkler Ritter | der Paladin der dunklen Seite |
| Bogenschütze | Scharfschütze: Jäger und Jäger |
| Waldläufer | Jäger, Klassenstufe 1 |
| Dieb | Schurke: Jäger und Gelehrter |
| Zauberer | Zauberer: Gelehrter und Mönch |
| Warlock | der Zauberer der dunklen Seite |
| Priester | Priester: Mönch und Mönch |
| Schamane | der Priester der Orks und Goblins |
| Mönch | Mönch, Klassenstufe 1 |
| Handwerker | keine Klasse: ein Arbeiter |

**Was eine Klasse bewirkt** (geplant):
- **Attribute:** Jede Klasse hebt alle vier um 1. Ihren eigenen Wert übt die Kreatur danach schneller, den Gegensatz langsamer (`docs/klassen.md`, 2 und 4.1).
- **Zauber:** Plätze und Zauberlisten (`docs/klassen.md`, 4.6).
- **Rolle im Kampf und Grundton der Haltung** (`docs/verhalten.md`, Abschnitt „Wie die Klasse das Verhalten ändert“). Dort steht auch, wie sich ein Ork als Krieger, Barbar, Paladin oder Schurke verhält.

## 5. Attribute und Kampfwerte

### Heute: die Kampfwerte

Jede Kreatur würfelt bei ihrer Geburt die Kampfwerte ihrer Art mal 0,9 bis 1,1 (Leben, Stärke, Verteidigung, Geschick, Tempo). So gleicht keine der anderen (`rollStats`, `game/05-items.js`).

| Kampfwert | was er tut | wächst mit der Stufe |
|---|---|---|
| **Leben** | wie viel sie aushält | +20 % des Grundwerts je Stufe |
| **Stärke** | Schaden eines Schlags, dazu die Waffe | +20 % je Stufe |
| **Verteidigung** | mindert den Schaden: Schaden × 60 ÷ (60 + Verteidigung); aus Art und Rüstung | nein |
| **Geschick** | Chance auszuweichen in Prozent (Deckel 40 %); hilft auch beim Treffen, bis +20 Prozentpunkte | langsam, je Art (`dexGrowth`) |
| **Tempo** | Bewegung und wie schnell sie handelt; dazu Ausrüstung | nein |
| **Trefferchance** | 60 % auf Stufe 1, +4,5 Prozentpunkte je Stufe, dazu das Geschick | ja |
| **Glück** | einmal gewürfelt, Deckel 25 % | nein |
| **Ausdauer** | 100; Schläge, Sprint und Flucht kosten sie | nein |
| **Stufe** | Erfahrung aus Arbeit, Treffern, Training und Tötungen; jede Stufe kostet mehr | — |

Dazu gibt es Treue, Zufriedenheit, Hunger und Energie. Sie sind keine Kampfwerte, aber die Moral kommt aus ihnen.

### Geplant: die vier Attribute

| Attribut | Stimme | im Kampf | bei der Arbeit | Aussehen |
|---|---|---|---|---|
| **STR** | Muskel: „Ich bin stärker.“ | Nahkampfschaden, ein Teil des Lebens; senkt die Schwelle zum Angriff | Graben, Schmieden, Schmelzen, Schleppen | Muskeln, Körper, Arme |
| **DEX** | Gewandtheit: „Ich bin schneller.“ | Treffen, Ausweichen, Schlagtempo, Fernkampf; plänkeln, früher gehen | Hühnerfarm, Taverne, Handwerk, Fallen | Beine, Flügel |
| **INT** | Kopf: „Rechne nach.“ | arkane Zauber; das klügste Ziel, die Schwelle zur Vernunft | Forschen, Schreiben, Lesen, Labor | Kopf |
| **WIS** | Erfahrung: „Bleib ruhig.“ | Heilung, Segen, Flüche, Widerstand, Moral; länger bleiben, geordnet zurück | Beten, Bestatten, Bekehren, Wachen | Hauer, Hörner, Haare |

- **Skala:** 10 ist ein gewöhnlicher Mensch. 7 Punkte mehr sind doppelt so viel.
- **Wachsen:** durch Tun (`docs/klassen.md`, 2) und durch Klassen (Abschnitt 4).
- **Gegensätze:** STR gegen INT, DEX gegen WIS. Sie sperren nichts, sie machen den Weg teurer.

**Wie aus Attributen später die Kampfwerte werden** (`docs/klassen.md`, 1):
- Stärke kommt aus STR und der Waffe.
- Leben kommt vor allem aus der Rasse und den Klassen; STR gibt nur einen Teil dazu.
- Geschick kommt aus DEX.
- Tempo bleibt Sache der Rasse, nicht von DEX.
- Verteidigung kommt aus der Rasse und der Rüstung.

**Woher die Zahlen in Abschnitt 2 kommen** (`docs/verhalten.md`, „Die Attribute jeder Art“):
- STR aus Kampfwert Stärke und Leben, also aus der Körpermasse.
- DEX aus dem Kampfwert Geschick.
- INT und WIS von Hand, nach der Natur der Art.

## 6. Vorlieben und Köder

**Stand:** Entwurf des Nutzers (Dezember 2026), am 5.12.2026 angenommen („ja zu allem“). **Noch nicht im Spiel:** Es kommt mit dem Klassensystem, vor dessen Schritt 4 (`docs/klassen.md`, Abschnitt 10). Wie die Tabellen gegen das Spiel geprüft wurden und welche Widersprüche dabei aufgelöst wurden, steht in `docs/vorlieben.md`.

### Die Arten nach dem Plan des Nutzers

Die Liste des Nutzers zählt auf der dunklen Seite Arten, auf der guten Seite **Rassen**. Wer heute mehrere Arten ist, teilt sich darum eine Zeile:
- **Mensch:** Ritter, Paladin, Barbar, Dieb, Bogenschütze, Zauberer, Mönch und Handwerker, dazu Artus und Herakles.
- **Elf:** Elfenkrieger und Oberon. **Zwerg:** Zwerg und Zwergenkönig. **Engel:** Engel und Schutzengel.
- **Yulelad:** der Yule von heute. Er ist kein Gnom mehr, sondern hat eigene Vorlieben (offen: Rasse mit Klassen oder Bestie, Abschnitt 3).
- **Korrumpierter Held:** ein Held, der im Gefängnis bekehrt wurde (im Code `corrupted`), gleich welcher Rasse. Er steht in der Liste auf der dunklen Seite, mit eigenen Vorlieben. Ab Stufe 5 heißt er Gefallener Held.

Ohne eigene Zeile:
- **Imp:** der Arbeiter; die Liste des Nutzers gibt ihm keine Vorlieben.
- **Warlock, Dunkler Ritter, Dunkler Priester:** Sie verschwinden als Arten und werden Namen von Klassen (unten, „Die Köder“).
- **Dungeon Lord:** der Spieler.

### Die Räume und ihre Eigenschaften

Sieben Gegensatzpaare: **Dunkel – Hell, Leise – Laut, Sauber – Schmutzig, Geräumig – Sperrig, Interessant – Langweilig, Gemütlich – Ungemütlich, Heiß – Kalt.** Jeder Raum hat drei Eigenschaften. Jede Art mag zwei oder drei und hasst zwei.

| Raum | Eigenschaften |
|---|---|
| Schlafsaal | Dunkel, Leise, Gemütlich |
| Hühnerfarm | Laut, Schmutzig, Sperrig |
| Lagerraum | Sperrig, Leise, Langweilig |
| Rüstkammer | Geräumig, Interessant, Ungemütlich |
| Taverne | Laut, Hell, Gemütlich |
| Bibliothek | Leise, Dunkel, Sperrig |
| Schmelze | Heiß, Laut, Schmutzig |
| Schmiede | Heiß, Hell, Schmutzig |
| Tempel | Sauber, Kalt, Geräumig |
| Friedhof | Dunkel, Langweilig, Schmutzig |
| Gefängnis | Sperrig, Dunkel, Ungemütlich |
| Trainingskammer | Laut, Sperrig, Hell |
| Arena | Hell, Interessant, Geräumig |
| Wachposten | Kalt, Langweilig, Ungemütlich |
| Handwerkskammer | Laut, Sperrig, Interessant |
| Badehaus | Heiß, Sauber, Gemütlich |

- **Arena und Wachposten** haben am 5.12.2026 eine Eigenschaft getauscht. Die Arena ist eine große offene Grube: Geräumig statt Kalt. Der Wachposten ist ein zugiger Posten am Rand: Kalt statt Geräumig.
- Die **Handwerkskammer** gibt es noch nicht im Spiel. Thronsaal, Eingang, Brücke und Weltportal haben keine Eigenschaften.

### Was jede Art mag und hasst

**Lieblingsräume** und **meidet** folgen aus den Eigenschaften: ein + für jede Eigenschaft, die die Art in dem Raum mag, ein − für jede, die sie dort hasst. Die Summe ist der **Wohlfühlwert** des Raums für sie (−3 bis +3). `tests/creature-docs.js` rechnet beide Spalten nach.

#### Die dunkle Seite

| Art | mag | hasst | Lieblingsräume | meidet |
|---|---|---|---|---|
| Goblin | Schmutzig, Heiß | Sauber, Geräumig | Schmelze ++, Schmiede ++, Hühnerfarm +, Friedhof + | Tempel −−, Rüstkammer −, Arena − |
| Ork | Laut, Interessant | Leise, Sauber | Handwerkskammer ++, Hühnerfarm +, Rüstkammer +, Taverne +, Schmelze +, Trainingskammer +, Arena + | Schlafsaal −, Lagerraum −, Bibliothek −, Tempel −, Badehaus − |
| Troll | Gemütlich, Dunkel, Heiß | Ungemütlich, Kalt | Schlafsaal ++, Badehaus ++, Taverne +, Bibliothek +, Schmelze +, Schmiede +, Friedhof + | Wachposten −−, Rüstkammer −, Tempel − |
| Dunkelelf | Dunkel, Leise, Sauber | Schmutzig, Laut | Schlafsaal ++, Bibliothek ++, Lagerraum +, Tempel +, Gefängnis +, Badehaus + | Hühnerfarm −−, Schmelze −−, Taverne −, Schmiede −, Trainingskammer −, Handwerkskammer − |
| Succubus | Heiß, Interessant, Gemütlich | Langweilig, Kalt | Badehaus ++, Schlafsaal +, Rüstkammer +, Taverne +, Schmelze +, Schmiede +, Arena +, Handwerkskammer + | Wachposten −−, Lagerraum −, Tempel −, Friedhof − |
| Dämon | Heiß, Geräumig | Kalt, Sauber | Rüstkammer +, Schmelze +, Schmiede +, Arena + | Tempel −, Wachposten − |
| Skelett | Kalt, Leise | Heiß, Gemütlich | Lagerraum +, Bibliothek +, Tempel +, Wachposten + | Badehaus −−, Taverne −, Schmelze −, Schmiede − |
| Banshee | Dunkel, Kalt | Hell, Laut | Schlafsaal +, Bibliothek +, Tempel +, Friedhof +, Gefängnis +, Wachposten + | Taverne −−, Trainingskammer −−, Hühnerfarm −, Schmelze −, Schmiede −, Arena −, Handwerkskammer − |
| Ghul | Schmutzig, Dunkel | Sauber, Hell | Friedhof ++, Schlafsaal +, Hühnerfarm +, Bibliothek +, Schmelze +, Gefängnis + | Taverne −, Tempel −, Trainingskammer −, Arena −, Badehaus − |
| Zombie | Langweilig, Dunkel | Interessant, Heiß | Friedhof ++, Schlafsaal +, Lagerraum +, Bibliothek +, Gefängnis +, Wachposten + | Rüstkammer −, Schmelze −, Schmiede −, Arena −, Handwerkskammer −, Badehaus − |
| Geist | Leise, Geräumig | Sperrig, Laut | Schlafsaal +, Rüstkammer +, Tempel +, Arena + | Hühnerfarm −−, Trainingskammer −−, Handwerkskammer −−, Taverne −, Schmelze −, Gefängnis − |
| Fliege | Schmutzig, Hell | Sauber, Kalt | Schmiede ++, Hühnerfarm +, Taverne +, Schmelze +, Friedhof +, Trainingskammer +, Arena + | Tempel −−, Wachposten −, Badehaus − |
| Käfer | Dunkel, Sperrig | Hell, Geräumig | Bibliothek ++, Gefängnis ++, Schlafsaal +, Hühnerfarm +, Lagerraum +, Friedhof +, Handwerkskammer + | Arena −−, Rüstkammer −, Taverne −, Schmiede −, Tempel − |
| Höllenhund | Heiß, Laut | Kalt, Leise | Schmelze ++, Hühnerfarm +, Taverne +, Schmiede +, Trainingskammer +, Handwerkskammer +, Badehaus + | Schlafsaal −, Lagerraum −, Bibliothek −, Tempel −, Wachposten − |
| Echse | Heiß, Gemütlich | Kalt, Ungemütlich | Badehaus ++, Schlafsaal +, Taverne +, Schmelze +, Schmiede + | Wachposten −−, Rüstkammer −, Tempel −, Gefängnis − |
| Spinne | Dunkel, Leise | Hell, Laut | Schlafsaal ++, Bibliothek ++, Lagerraum +, Friedhof +, Gefängnis + | Taverne −−, Trainingskammer −−, Hühnerfarm −, Schmelze −, Schmiede −, Arena −, Handwerkskammer − |
| Dämonenbrut | Schmutzig, Heiß | Sauber, Kalt | Schmelze ++, Schmiede ++, Hühnerfarm +, Friedhof + | Tempel −−, Wachposten − |
| Vampir | Dunkel, Sauber, Leise | Hell, Schmutzig | Schlafsaal ++, Bibliothek ++, Lagerraum +, Tempel +, Gefängnis +, Badehaus + | Schmiede −−, Hühnerfarm −, Taverne −, Schmelze −, Trainingskammer −, Arena − |
| Werwolf | Geräumig, Laut | Sperrig, Langweilig | Rüstkammer +, Taverne +, Schmelze +, Tempel +, Arena + | Lagerraum −−, Bibliothek −, Friedhof −, Gefängnis −, Wachposten − |
| Lich | Leise, Kalt, Interessant | Laut, Heiß | Schlafsaal +, Lagerraum +, Rüstkammer +, Bibliothek +, Tempel +, Arena +, Wachposten + | Schmelze −−, Hühnerfarm −, Taverne −, Schmiede −, Trainingskammer −, Badehaus − |
| Drache | Geräumig, Heiß, Gemütlich | Sperrig, Kalt | Badehaus ++, Schlafsaal +, Rüstkammer +, Taverne +, Schmelze +, Schmiede +, Arena + | Hühnerfarm −, Lagerraum −, Bibliothek −, Gefängnis −, Trainingskammer −, Wachposten −, Handwerkskammer − |
| Korrumpierter Held | Interessant, Ungemütlich | Langweilig, Gemütlich | Rüstkammer ++, Gefängnis +, Arena +, Handwerkskammer + | Schlafsaal −, Lagerraum −, Taverne −, Friedhof −, Badehaus − |

#### Die gute Seite

| Art | mag | hasst | Lieblingsräume | meidet |
|---|---|---|---|---|
| Mensch | Gemütlich, Sauber | Langweilig, Ungemütlich | Badehaus ++, Schlafsaal +, Taverne +, Tempel + | Wachposten −−, Lagerraum −, Rüstkammer −, Friedhof −, Gefängnis − |
| Zwerg | Heiß, Laut, Sperrig | Kalt, Geräumig | Hühnerfarm ++, Schmelze ++, Trainingskammer ++, Handwerkskammer ++, Lagerraum +, Taverne +, Bibliothek +, Schmiede +, Gefängnis +, Badehaus + | Tempel −−, Rüstkammer −, Arena −, Wachposten − |
| Elf | Sauber, Leise, Hell | Schmutzig, Dunkel | Lagerraum +, Taverne +, Tempel +, Trainingskammer +, Arena +, Badehaus + | Friedhof −−, Hühnerfarm −, Schmelze −, Gefängnis − |
| Riese | Geräumig, Gemütlich | Sperrig, Ungemütlich | Schlafsaal +, Taverne +, Tempel +, Arena +, Badehaus + | Gefängnis −−, Hühnerfarm −, Lagerraum −, Bibliothek −, Trainingskammer −, Wachposten −, Handwerkskammer − |
| Gnom | Interessant, Laut, Sperrig | Langweilig, Leise | Handwerkskammer +++, Hühnerfarm ++, Trainingskammer ++, Rüstkammer +, Taverne +, Schmelze +, Gefängnis +, Arena + | Schlafsaal −, Lagerraum −, Friedhof −, Wachposten − |
| Dryade | Hell, Leise, Sauber | Heiß, Schmutzig | Schlafsaal +, Lagerraum +, Taverne +, Bibliothek +, Tempel +, Trainingskammer +, Arena + | Schmelze −−, Hühnerfarm −, Schmiede −, Friedhof − |
| Golem | Langweilig, Leise | Interessant, Heiß | Lagerraum ++, Schlafsaal +, Bibliothek +, Friedhof +, Wachposten + | Rüstkammer −, Schmelze −, Schmiede −, Arena −, Handwerkskammer −, Badehaus − |
| Irrlicht | Hell, Kalt, Leise | Dunkel, Laut | Lagerraum +, Schmiede +, Tempel +, Arena +, Wachposten + | Hühnerfarm −, Schmelze −, Friedhof −, Gefängnis −, Handwerkskammer − |
| Fee | Hell, Interessant, Sauber | Dunkel, Schmutzig | Arena ++, Rüstkammer +, Taverne +, Tempel +, Trainingskammer +, Handwerkskammer +, Badehaus + | Friedhof −−, Schlafsaal −, Hühnerfarm −, Bibliothek −, Schmelze −, Gefängnis − |
| Greif | Geräumig, Kalt | Sperrig, Heiß | Tempel ++, Rüstkammer +, Arena +, Wachposten + | Hühnerfarm −, Lagerraum −, Bibliothek −, Schmelze −, Schmiede −, Gefängnis −, Trainingskammer −, Handwerkskammer −, Badehaus − |
| Einhorn | Sauber, Leise, Gemütlich | Schmutzig, Laut | Schlafsaal ++, Badehaus ++, Lagerraum +, Bibliothek +, Tempel + | Hühnerfarm −−, Schmelze −−, Schmiede −, Friedhof −, Trainingskammer −, Handwerkskammer − |
| Yulelad | Gemütlich, Sauber, Leise | Schmutzig, Laut | Schlafsaal ++, Badehaus ++, Lagerraum +, Bibliothek +, Tempel + | Hühnerfarm −−, Schmelze −−, Schmiede −, Friedhof −, Trainingskammer −, Handwerkskammer − |
| Engel | Hell, Sauber, Geräumig | Dunkel, Schmutzig | Tempel ++, Arena ++, Rüstkammer +, Taverne +, Trainingskammer +, Badehaus + | Friedhof −−, Schlafsaal −, Hühnerfarm −, Bibliothek −, Schmelze −, Gefängnis − |
| Phönix | Heiß, Hell, Geräumig | Kalt, Dunkel | Schmiede ++, Arena ++, Rüstkammer +, Taverne +, Schmelze +, Trainingskammer +, Badehaus + | Schlafsaal −, Bibliothek −, Friedhof −, Gefängnis −, Wachposten − |

### Die Köder

**Die Regel des Nutzers:** Ein Raum, der eine Art anlockt, hat für sie einen Wohlfühlwert von mindestens 0, besser +1. Kein Köder-Raum hat also eine Eigenschaft, die die Art hasst.

Was sich ändert (entschieden am 5.12.2026). Die übrigen Köder bleiben, wie sie in Abschnitt 2 unter „kommt heute ins Spiel“ stehen.

| Art | Köder heute | geplant | warum |
|---|---|---|---|
| Dunkelelf | Trainingskammer | Bibliothek | sein Lieblingsraum; die laute Trainingskammer hasst er. Er übernimmt die Rolle des Warlocks. |
| Succubus | Taverne und Tempel | Taverne und Badehaus | Den kalten Tempel hasst sie, das Badehaus ist ihr liebster Raum. |
| Dämon | Lava und Tempel | Lava und Schmiede | Den kalten, sauberen Tempel hasst er. „Glut und Esse“. |
| Vampir | Friedhof | Gefängnis | Den schmutzigen Friedhof hasst er. Ein Gefängnis voller Gefangener ist frisches Blut. |
| Fliege | Schlafsaal | Hühnerfarm | Sie schwirrt um die Hühnerfarm, und die wird früh gebaut. |
| Höllenhund | viele Hühner | Trainingskammer (Vorschlag) | Sonst lockt die Trainingskammer niemanden mehr. Die Hühner bleiben dem Werwolf. |
| Warlock | Bibliothek | keiner: Die Art verschwindet. | Warlock wird der Name der Klasse Zauberer auf der dunklen Seite. Alte Spielstände laden einen Warlock als Dunkelelf mit seiner Idee. |
| Dunkler Ritter | Wachposten und Schmiede | keiner: ein korrumpierter Held | ein bekehrter Held mit der Klasse Paladin (Abschnitt 4: die Namen wechseln mit der Seite) |
| Dunkler Priester | Tempel | keiner: ein korrumpierter Held | ein bekehrter Held mit der Klasse Priester |

Danach lockt der Wachposten niemanden mehr und der Tempel nur noch zusammen mit dem Friedhof: die Banshee, und mit der Bibliothek dazu den Lich.

**Reihenfolge:** zuerst der Warlock, weil der Dunkelelf schon da ist; danach Dunkler Ritter und Dunkler Priester. Jeder Schritt wird mit dem Computer-Spieler gemessen, denn heute ist der Warlock die erste Kreatur eines Levels, und der Dunkelelf ist ein stärkerer Kämpfer.

### Arbeitsvorlieben

Was eine Kreatur gern **tut**, steht getrennt davon in `JOB_PREFS` (`game/04-mood.js`): Geist, Soziales, Handwerk und Kampf, je „liebt“, „neutral“ oder „hasst“. Die Eigenschaften sagen, **wo** sie gern ist. Damit niemand eine Arbeit liebt, deren Räume er hasst, ändert sich (entschieden am 5.12.2026):
- **Troll:** Kampf von „liebt“ auf „neutral“, denn er hasst den kalten Wachposten. Handwerk liebt er weiter.
- **Succubus:** Geist von „liebt“ auf „neutral“, denn sie hasst Tempel und Friedhof. Soziales liebt sie weiter.
- **Dunkelelf:** Kampf von „liebt“ auf „neutral“, denn er hasst die laute Trainingskammer. Geistesarbeit liebt er weiter.
- **Forschen** darf jede Kreatur, die Geistesarbeit liebt: heute nur der Warlock, geplant Dunkelelf und Lich. Wer forscht, übt INT und wird Gelehrter; mit WIS dazu wird er Zauberer, auf der dunklen Seite Warlock.

Eine Arbeit zu hassen, deren Raum man mag, ist kein Widerspruch: Die Succubus mag die warme Schmiede, schwingt aber keinen Hammer.

### Wie die Vorlieben wirken werden (entschieden am 5.12.2026)

- **Wohlfühlwert:** eine Zahl je Raum und Kreatur, im Inspektor sichtbar.
- **Zufriedenheit:** Solange eine Kreatur in einem Raum ist, ändert sich ihre Zufriedenheit jeden Tick um den Wohlfühlwert mal eine kleine Rate, bei Arbeit, Essen, Schlaf und Freizeit (so wie heute jeder Arbeitsschwung, `JOB_HAPPINESS`).
- **Wahl:** Freizeit und Lager gehen bevorzugt in Räume mit hohem Wert, als ein Faktor der Abwägung (`TUNING`, `game/13b-desires.js`). Das ersetzt die handgeschriebenen Freizeit-Vorlieben (`LEISURE_PREFS`).
- **Ein Test** prüft im Spiel die Regel der Köder, und dass niemand eine Arbeit in einem Raum liebt, den er hasst.
- **Anzeige:** Das Raum-Menü zeigt die drei Eigenschaften als Symbole, das Kreaturen-Panel Vorlieben und Abneigungen, der Inspektor, wie wohl sich die Kreatur gerade fühlt.
- **Später:** Eigenschaften strahlen auf die Nachbarräume aus. Der Lärm der Schmiede dringt in den Schlafsaal nebenan, der Dreck der Hühnerfarm in die Taverne. Dann zählt der Grundriss.
- **Anspruch** stellt man über die Zahl der Abneigungen ein, nicht über die der Vorlieben: Wer drei Dinge mag, findet mehr Räume, die ihm gefallen.

## 7. Wo was steht

| Thema | Datei |
|---|---|
| Klassen, Lernen durch Tun, Zauber, Mindestwerte, Untote, Bestien, Aufstiege | `docs/klassen.md` |
| Verhalten im Kampf: Lage, Schwelle, Rollen, Haltung, und wie die Klasse es ändert | `docs/verhalten.md` |
| Fähigkeiten: angeborene, aktive, passive | `docs/faehigkeiten.md` |
| Vorlieben, Köder, Eigenschaften der Räume | Abschnitt 6; wie sie geprüft wurden: `docs/vorlieben.md` |
| Wert jeder Art in Orks (Budget) | `docs/budget.md` |
| Gaben (Ludus) | `docs/gaben.md` |
| Ausdauer, Schadensarten, Flucht | `docs/kampfsystem.md` |
| Wildnis, Gefolge, Reserve (Kampagne) | `docs/kampagne.md` |
| Die Kreaturen im Entwurf des Nutzers | `docs/godhand.md`, Teil 16 |
| Figuren | `docs/sprite-kit.md`, `svg-rig.js` |

## 8. Damit es so bleibt

- **Neue Art:** eine Zeile in Abschnitt 2, mit Code, Rasse · Klasse von heute, geplant, Attributen und wie sie ins Spiel kommt. Ohne die Zeile schlägt `tests/creature-docs.js` fehl. Dazu ihre Vorlieben in Abschnitt 6 (oder die ihrer Rasse).
- **Eigenschaft eines Raums ändern:** in Abschnitt 6. Der Test rechnet dann Lieblingsräume und meidet nach und sagt, welche Zeilen nicht mehr stimmen.
- **Art aus dem Spiel nehmen:** `retired:true` an ihrem Eintrag in `SPECIES` (dann bringt sie nichts mehr, und alte Spielstände laden weiter), aus den Listen der Heldenburg, der Pforten und der Wildnis streichen, und die Zeile hierher unter „Aus dem Spiel genommen“.
- **Attribute ändern:** hier und in `docs/verhalten.md` gleich. Der Test vergleicht beide.
- **Begriffe:** Abschnitt 1. Ein neues Wort, das zwei Dinge heißen könnte, bekommt dort eine Zeile.
