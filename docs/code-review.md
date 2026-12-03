# Code-Review (Dezember 2026)

Vollständige Durchsicht des Codes am Stand `782b208`: was kaputt ist, was sich zusammenlegen lässt, was schneller gehen kann, wo nicht nach üblicher Praxis gearbeitet wurde, und was das Spiel zu einer wirklich guten Simulation macht. Die Zahlen sind gemessen (Playwright, Chromium headless, Testszene aus `tests/lib.js` `buildScene()` mit 21 Imps und 51 Kreaturen auf einer 68×46-Karte), nicht geschätzt.

Reihenfolge: zuerst die Fehler, dann Architektur, Leistung, Altlasten, Stil, zuletzt die Simulation selbst und ein Fahrplan.

---

## 0. Kurzfazit

Das Spiel ist inhaltlich weit (Kampagne, Burg der Guten, Räume, Forschung, Gefängnis, Taverne, 2D und 3D, SVG-Figuren, Agentenmodus, zweiter Spielmodus Ludus), und die Grundsätze im Design sind gut. Der Code ist aber über die Zeit zu **einer großen Datei mit globalem Zustand** geworden, in der Simulation, Darstellung, Oberfläche und Speichern ineinandergreifen. Das führt zu drei Arten von Problemen:

1. **Echte Fehler, die niemand bemerkt**, weil es keinen Test dafür gibt (Speichern/Laden, siehe 1.1).
2. **Unnötige Rechenarbeit** in jedem Tick und jedem Bild (siehe 3): mit wenigen, gezielten Änderungen ist die Simulation etwa doppelt so schnell.
3. **Die eigenen Grundsätze werden im Code nicht durchgehalten:** „neuer Inhalt ist ein Tabelleneintrag“ steht im Design, im Code stehen 245 Abfragen der Form `kind==='ork'` und lange `if`-Ketten.

Die wichtigste Empfehlung: **den Simulationskern von allem anderen trennen** (kein DOM, eigener Zufall, fester Zeitschritt, vollständiger Spielstand). Fast alle anderen Verbesserungen werden dadurch erst möglich oder einfach.

---

## 1. Fehler (sofort beheben)

### 1.1 Laden zerstört die Horde, den Dungeon Lord und die Bosse (kritisch, nachgewiesen)

`load()` (`index.html`, ab Zeile 8028) baut nur Fliegen, Warlocks, Helden, Käfer und Höllenhunde vollständig wieder auf. **Jede andere Kreatur** (Ork, Troll, Goblin, Dunkler Ritter, alle Untoten, der Dungeon Lord, Bosse, Verbündete) wird zu

```js
return { id:c.id, kind:c.kind, x:c.x, y:c.y, state:'wandering', path:[] };
```

Gemessen: Ork Stufe 4 mit 31 Leben und einer Axt, Dungeon Lord mit 129 Leben und 2 Ausrüstungsteilen. Nach `save()` + `load()`: beide **ohne Leben, ohne Stufe, ohne Kategorie, ohne Ausrüstung**. `hp` ist `undefined`, Schaden ergibt `NaN`, und `NaN<=0` ist falsch: diese Kreaturen sind danach praktisch unsterblich und ohne Bedürfnisse.

Betroffen ist jeder, der ein laufendes Level über „Fortsetzen“ lädt (Seite neu geladen, Browser geschlossen).

Dazu kommen Felder, die **für niemanden** gespeichert werden: `unconscious`, Statuseffekte, Fähigkeiten, Freundschaften/Rivalitäten (`bonds`), Groll (`grudges`), Bett (`lairTile` wird nur über die Kachel rekonstruiert), Aufgaben der Imps, Leichen verlieren `kind`, `level` und `byAlly` (die Arena-Idee hängt an `byAlly`).

**Ursache:** Speichern ist eine Liste erlaubter Felder, Laden ist ein Sonderfall je Art. Jedes neue Feld muss an zwei Stellen nachgetragen werden, und das ist oft nicht passiert.

**Lösung:**
- Kreaturen, Imps und Leichen **ganz** speichern (alle eigenen Felder) und nur flüchtige Felder ausnehmen. Flüchtige Felder bekommen eine feste Kennzeichnung, z. B. ein `_` vorne (`_noted` macht das schon) oder eine Liste `TRANSIENT_FIELDS`.
- Beim Laden **eine** Funktion für alle Arten: `createCreature(kind)` für die Grundwerte, dann die gespeicherten Felder darüber legen.
- Ein **Versionsfeld** im Spielstand (`version: 2`) und eine kleine Migrationsfunktion, statt `STORAGE_KEY='dungeon-lord-v1'` stillschweigend weiterzuverwenden.
- **Test `tests/save.js`:** Szene bauen, speichern, laden, alle Kreaturen Feld für Feld vergleichen, danach 200 Ticks ohne Fehler und ohne `NaN`. Dieser Test hätte den Fehler sofort gefunden.

### 1.2 Fehler werden geschluckt und das Spiel läuft mit kaputtem Zustand weiter

`guard()` fängt jede Ausnahme im Tick, zeigt einen Hinweis und macht weiter. Für Spieler ist das richtig, beim Entwickeln verdeckt es Folgefehler (eine halb ausgeführte Aktion hinterlässt halbe Reservierungen; `sweepReservations()` gibt es genau deshalb). `loadCampaign()`, `saveCampaign()` und `load()` haben leere oder irreführende `catch`-Blöcke („Kein Spielstand gefunden“ auch bei kaputtem JSON).

**Lösung:** ein Entwicklungsschalter (`?dev` in der Adresse und in allen Tests), bei dem `guard()` die Ausnahme weiterwirft. Kaputte Spielstände nicht still verwerfen, sondern melden und eine Sicherung behalten.

---

## 2. Architektur

### 2.1 Eine Datei mit über tausend globalen Namen

- `index.html`: 11.091 Zeilen, davon ~10.500 Zeilen Inline-JavaScript, über 600 Funktionen, 355 globale `let`/`const`. Zusammen mit den 42 Skriptdateien gibt es **rund 1.100 globale Namen**, die sich alle gegenseitig sehen.
- Die Reihenfolge der `<script>`-Tags ist die einzige Abhängigkeitsverwaltung. Deshalb gibt es 35 Abfragen wie `typeof FX!=='undefined'` allein in `index.html`.
- `gaps.md` (heute `docs/archiv/`) nennt „`index.html` in Module teilen“ schon als offen, damals bei 9.000 Zeilen.

Die Datei hat bereits natürliche Nähte (die `// =====`-Abschnitte): Kampf, Strikes, Stimmung, Gegenstände, Stamina, Status, Erfahrung, GODHAND/Interact, Nebel, Schmelze, Arena, Schmiede, Belegung, Eigenleben, Freizeit, Fracht, Gefängnis, Darstellung, Kampfleiste, Krieg, Mauern, Besessenheit, Debug, Vault.

**Lösung (schrittweise, ohne alles auf einmal umzubauen):**
1. Erst die Abschnitte unverändert in eigene Dateien verschieben (reine Verschiebung, Tests grün). Das allein macht Diffs und Reviews lesbar.
2. Dann auf **ES-Module** (`import`/`export`) umstellen. Achtung: Module laden nicht über `file://` (Chromium blockiert das). Entweder die Tests und das Spielen über einen kleinen lokalen Server (`tools/playtest-server.js` gibt es schon) oder ein Bündler wie **esbuild** (eine Datei, keine Konfiguration, MIT), der eine `dist/game.js` erzeugt, die wieder über `file://` läuft.
3. Ein gemeinsames Objekt für den Spielzustand statt verstreuter Zähler (`impIdCounter`, `creatureIdCounter`, `chickenIdCounter`, `corpseIdCounter`, `eventIdCounter` leben außerhalb von `state` und müssen beim Speichern und beim Levelstart einzeln behandelt werden).

### 2.2 Simulation und Oberfläche sind verflochten

- `logEvent()` schreibt direkt ins DOM (`renderEventLog()`), mitten in der Simulation.
- `gameTick()` ruft am Ende `updateUI()` und `godSpellsUI()` auf: 130 `document.getElementById` im Hauptskript, `updateUI()` schreibt **jeden Tick** alle Werte ins DOM und zählt dabei jedes Mal alle markierten Kacheln der ganzen Karte.
- Die Simulation kann deshalb nicht ohne Browser laufen (kein schneller Node-Test, kein Web Worker, Balancing nur über Playwright).

**Lösung:** Die Simulation meldet nur noch **Ereignisse** (`emit('event', {msg,x,y})`, `emit('died', c)`, `emit('goldChanged')`), Oberfläche, Ton und Log hören zu. Die Oberfläche aktualisiert sich einmal pro Bild und nur, was sich geändert hat. Ziel: `sim/*.js` enthält kein `document` und kein `window` mehr. Dann laufen Logiktests in Node in Millisekunden, und Balancing-Läufe über tausende Ticks werden billig.

### 2.3 Zufall und Determinismus

`CLAUDE.md` sagt „deterministisch bis auf Trefferwürfe“. Tatsächlich:
- 71 Aufrufe von `Math.random` im Hauptskript, über 60 in den anderen Dateien. Auch die **Levelerzeugung** (`growVein`, `growCaveSystem`, `growRivers`, `growLake`, …) nutzt den ungeseedeten Zufall, obwohl die Weltkarte (`mulberry32`) und die Ortsrezepte aus dem Seed kommen. Ein Level lässt sich also nicht aus seinem Seed wiederherstellen (z. B. wenn „Fortsetzen“ das Level neu startet, weil das Laden scheitert, oder für einen Fehlerbericht).
- `agent.js`, `arena.js`, `tools/balance-*.js` **überschreiben `Math.random` global**, um zu seeden, und setzen es danach zurück. Wenn dazwischen etwas wirft oder die Darstellung (Funken, Zahlen, `svg-rig.js`, `fx.js`) Zufall zieht, verschiebt sich die Folge: ein Wiederholungslauf hängt dann von der Bildrate ab.

**Lösung:** Getrennte Zufallsströme als Objekte:
- `state.rng` für die Simulation (Teil des Spielstands, wird mitgespeichert),
- `genRng(seed)` für die Levelerzeugung (aus Ortsseed, damit ein Ort immer gleich aussieht),
- `fxRng` für alles Sichtbare (darf beliebig ziehen).

Dann ist die Simulation wirklich wiederholbar, und es lassen sich „Golden Replays“ als Tests speichern: ein aufgezeichneter Lauf muss nach einer Änderung denselben Endzustand ergeben (oder die Änderung ist bewusst).

### 2.4 Zeitschritt

`tickLoop()` plant sich mit `setTimeout(TICK_MS/gameSpeed)` selbst neu. Das driftet (die Tickdauer kommt zur Wartezeit dazu), wird in Hintergrund-Tabs auf 1 s gedrosselt und kennt keinen Ausgleich.

**Lösung:** fester Zeitschritt mit Akkumulator im `requestAnimationFrame`: pro Bild so viele Ticks wie Zeit vergangen ist (mit Obergrenze), Darstellung interpoliert zwischen den Ticks (das macht `updateRenderPositions` im Grunde schon).

### 2.5 Die Grundsätze im Code durchhalten: Tabellen statt Verzweigungen

Das Design sagt: „Neuer Inhalt = neuer Tabelleneintrag, kein neuer Code-Zweig.“ Für die Imps (`IMP_JOBS`), Räume (`ROOM_TYPES`), Forschung (`RESEARCH_TOPICS`), Fähigkeiten und Bosse ist das gelungen. An anderen Stellen nicht:

| Stelle | Heute | Vorschlag |
|---|---|---|
| `tickCreatureOnce` | `if`-Kette nach Art/Kategorie; `tickWarlock` steuert die **ganze Horde** (der Name stimmt nicht mehr) | `SPECIES[kind].brain = 'horde' \| 'beast' \| 'hero' \| 'worker' \| 'boss'` und eine Tabelle `BRAINS` |
| `recipeFor` (Interact) | `if`-Kette über Kacheltypen | Tabelle `RECIPES = [{ id, when(actor,t), cost, apply }]`, genau wie `IMP_JOBS` |
| `createFly/Beetle/Hound/Warlock/Horde` + `…At`-Varianten | fünfmal dasselbe Objekt mit Hunger, Energie, Bett usw. | **eine** `createCreature(kind, x, y, opts)`; die Unterschiede kommen aus `SPECIES` |
| `load()` | Sonderfall je Art | siehe 1.1 |
| Abfragen `kind==='…'` | 245 Stück | Eigenschaften in `SPECIES` (`isWarrior`, `canBeStudied`, …); `WARRIOR_KINDS`, `HORDE_KINDS`, `BEAST_KINDS` als Flags dort statt als lose Mengen |
| Statusdauern | `rootedTicks`, `rallyTicks`, `weakTicks`, `charmedTicks`, `tempDefenseTicks`, `hastedTicks`, `rageTicks`, `stunTicks` werden einzeln heruntergezählt | eine Liste `c.effects = [{ id, until, … }]` und eine Tabelle der Effekte; ein neuer Effekt ist dann ein Eintrag |

### 2.6 Aufgaben und Reservierungen der Imps

Ein Imp hat für jede Arbeit ein eigenes Feld (`digTile`, `claimTile`, `buildTile`, `wallTile`, `feedTile`, `cargoTile`, `targetPile`, `corpseTile`, `itemTile`, `shelfTile`, …), es gibt 57 verschiedene Werte für `state` und 13 für `task`, und rund 290 verschiedene Felder werden irgendwo an Kreaturen gesetzt. Reservierungen liegen verstreut auf Kacheln, Hühnerfarmen, Leichen, Gegenständen und Kreaturen; weil sie liegen bleiben, räumt `sweepReservations()` alle 40 Ticks auf.

**Lösung:** ein Objekt `imp.job = { kind, target, path, progress }` und eine zentrale Reservierungstabelle `state.reservations: Map<Ziel, impId>`, die beim Ende eines Jobs (fertig, abgebrochen, Imp tot, aufgehoben) an **einer** Stelle freigegeben wird. Dann braucht es kein Aufräumen mehr, und „wer arbeitet woran“ ist für Anzeige und Debugging eine Zeile.

---

## 3. Leistung (gemessen)

Testszene: 21 Imps, 51 Kreaturen, 68×46 Karte, 300 markierte Felder.

| Messung | Wert |
|---|---|
| Ein Simulationstick | **44 ms** (bei Tempo 4 ≈ 11 Ticks/s ≈ die Hälfte der Rechenzeit) |
| davon `computeRoomsRaw` | **43 %** |
| davon `bfsFind` | 16 % |
| 2D-Bild (`draw`) | 7,6 ms |
| 3D-Bild: nur der Erfassungsdurchgang | **11 ms** pro Bild |
| Autospeichern | 7–9 ms, ~830.000 Zeichen JSON, alle 2 s |

### 3.1 `computeRooms()` bei jedem Aufruf neu (größter Einzelposten)

`computeRooms()` flutet bei **jedem** Aufruf die ganze Karte (String-Schlüssel, `queue.shift()`), und es wird an 38 Stellen aufgerufen, u. a. für jede schlafende Kreatur in jedem Tick (`tickCreatureNeeds`: `computeRooms().find(r=>…tiles.some(…))`). Den Zwischenspeicher `roomsMemo` gibt es nur während der Lockrechnung.

**Lösung:** Räume nur neu berechnen, wenn sich ein `room` auf der Karte ändert (ein Zähler `state.roomsVersion`, der beim Bauen, Abreißen, Erobern steigt), dazu eine Karte `roomIdAt[y*W+x]`, damit „in welchem Raum stehe ich“ ein Nachschlagen ist und keine Suche. Erwarteter Gewinn: **rund 40 % der Tickzeit**.

### 3.2 Wegsuche

`bfsFind` nutzt `"x,y"`-Strings als Schlüssel, ein `Set`, ein Objekt für `cameFrom`, und `neighbors()` erzeugt bei jedem Feld ein neues Array. Die Zieltests prüfen oft pro Feld alle Kreaturen (`findDigJob`: `state.creatures.some(…) || state.imps.some(…)` für jedes besuchte Feld). Ein untätiger Imp startet in `chooseImpJob` bis zu 13 solcher Suchen über die ganze Karte.

**Lösung, in Stufen:**
1. Flache Indizes (`y*W+x`) und `Int32Array`/`Uint8Array` statt Strings und Objekte, eine wiederverwendete Warteschlange. Typisch 5–10× schneller.
2. Eine **Belegungskarte** (`occupant[y*W+x]`), die beim Bewegen gepflegt wird, statt in jedem Test alle Kreaturen durchzugehen. Dazu `state.byId: Map` statt der rund 100 `state.creatures.find/filter/some`.
3. **Dijkstra-Karten** (Distanzfelder, wie in Dwarf-Fortress- und Roguelike-Spielen): Eine Suche **von allen Zielen einer Art** (alle Goldhaufen, alle markierten Wände) ergibt ein Feld, aus dem **jeder** Imp seinen nächsten Job und den Weg dorthin abliest. Neu berechnet nur, wenn sich die Ziele ändern. Statt 21 Imps × 13 Suchen gibt es dann ein paar Suchen pro Tick.
4. `bfsFind` ignoriert die Kosten aus `tileMoveCost` (Wasser, Gedränge, Gegenstände): die Wahl des Ziels und der tatsächliche Weg passen nicht zusammen. Mit Dijkstra-Karten lässt sich das gleich mit richtigen Kosten machen.

### 3.3 Die 3D-Ansicht zeichnet jedes Bild die ganze Welt in 2D

`draw()` setzt in 3D die Kamera auf die ganze Karte und lässt `draw2d()` auf eine unsichtbare Leinwand zeichnen, um die Zeichenbefehle als Liste für `View3D` einzusammeln (11 ms pro Bild, mehr als die Hälfte eines 60-fps-Bildes, bevor überhaupt WebGL arbeitet).

**Lösung:** Die Liste der 3D-Dinge direkt aus dem Spielzustand bauen (Kacheln, Kreaturen, Gegenstände) und Kachelinformationen nur bei Änderungen neu erzeugen (eine Versionsnummer pro Kachel oder Kartenbereich). `draw2d` bleibt dann nur für 2D.

### 3.4 Kleinere Posten

- **Autospeichern:** `markDirty()` steht am Ende jedes Ticks, also wird alle 2 s die komplette Karte als ~0,8 MB JSON synchron in `localStorage` geschrieben (die Grenze liegt bei etwa 5 MB, große Karten kommen näher). Besser: alle 30 s und bei wichtigen Ereignissen, Kacheln kompakt (Typ als Zahl, Flags als Bits), mittelfristig IndexedDB (asynchron).
- **`updateUI()` pro Tick:** nur schreiben, was sich geändert hat; die Zahl der markierten Felder mitzählen statt jedes Mal die Karte durchzugehen.
- **`updateFog()`** läuft jeden zweiten Tick vier Mal über die ganze Karte; die Sicht der eigenen Kacheln ändert sich nur beim Erobern und kann gecacht werden, nur die Einheiten bewegen sich.
- **`homeDistances()`** nutzt `dq.unshift()` (bei großen Karten quadratisch); eine 0-1-BFS mit zwei Arrays ist linear.

---

## 4. Altlasten und Konsolidierung

| Was | Umfang | Vorschlag |
|---|---|---|
| Legacy-Pixelsprites (`sprites.js`, `sprite-kit.js`, `anim.js`) neben den SVG-Figuren, mit Umschalter in den Optionen | ~110 KB | Eine Liste führen, was noch Pixelsprites braucht; sobald leer, löschen. Bis dahin keine neuen Inhalte für die Pixelsprites. **Bestandsaufnahme Dezember 2026:** `sprites.js` ist nicht nur Altlast: `TOOLGEN` (Waffenteile) trägt die **Spielwerte** der Waffen (`partsOf`, `weapons.js`) und die Waffen der SVG-Figuren, `TILEGEN` die Geländetexturen in 2D und 3D, `SHIELDGEN` die Schild-Icons. Legacy sind nur `ZOO` (Kreaturen- und Requisitenbilder: der 2D-Pixelweg, das Bild unter der Hand, Arena-Vorschau, Icons) und `sprite-kit.js`; aus `anim.js` braucht das Spiel `startAnim`/`strikeDelay` (Zeitpunkt eines Schlags) und die Ego-Ansicht (`poseOf`, `toolCanvas`, `shieldCanvas`, `slash*`). **Vor dem Löschen:** `TOOLGEN`/`SHIELDGEN` zu `weapons.js`, `TILEGEN` in eine eigene Datei, die Ego-Hand auf SVG; dann sind `ZOO`, `sprite-kit.js` und der Rest von `anim.js` frei. |
| `prototypes/` (20 HTML-Prototypen) | 184 KB | ✅ Dezember 2026 entfernt; in der Historie: `git show b992d7a:prototypes/<datei>`. |
| Alte Dokumente (`gaps.md`, `abgleich-godhand.md`, als „ältere Momentaufnahme“ markiert) | | ✅ in `docs/archiv/`; nach `docs/archiv/` verschieben, damit `design.md` die eine Wahrheit ist. |
| Deutsche Kommentare im Code (Regel: Englisch) | ~240 Zeilen in `index.html` (✅ Dezember 2026: 226 Kommentare in `game/` übersetzt) | Beim Anfassen übersetzen (wie in `CLAUDE.md` vorgesehen), veraltete gleich mit korrigieren (z. B. „Krieg: Wellen“ über Code, der seit der Burg keine Wellen mehr schickt). |
| Versionsnamen in Bezeichnern (`impB`, `orkB`, `skeleton2`, `goblinB`) | | Wenn die alte Variante weg ist, umbenennen. |
| `window.storage`-Ersatz („Außerhalb von Claude gibt es kein window.storage“) | | ✅ Dezember 2026: eigene Schicht `STORE` (game/01-core.js). |
| `lib/three.min.js` | r15x, veralteter Build (warnt bei jedem Start in der Konsole) | Auf ein aktuelles three.js als ES-Modul wechseln, wenn ohnehin auf Module umgestellt wird. |
| `README.md`: „No third-party … libraries are included“ | | Stimmt nicht: three.js (MIT) liegt in `lib/`. README korrigieren. |
| Google Fonts werden zur Laufzeit von Google geladen | | **Selbst hosten** (die SIL Open Font License erlaubt das): das Spiel läuft dann auch offline, und es werden keine IP-Adressen an Google übertragen (in Deutschland nach LG München I, 2022, ein echtes Datenschutzthema für eine veröffentlichte Seite). |
| Tote Funktionen | `keepRoomCost` (keep.js), `ludusWithTeam` (ludus-tour.js) | löschen. |

### Umfang und Fokus

Der Ludus-Modus (`ludus*.js` + `lang-en-ludus.js`) ist mit ~317 KB **17 % des gesamten Codes**, dazu Arena, Figurenwerkstatt und Werkzeuge. Die Roadmap in `CLAUDE.md` sagt als Stufe 1 „Ein gutes Level“. Vorschlag: Ludus einfrieren (läuft weiter, Tests bleiben, aber keine neuen Funktionen), bis das Level und die Kampagne rund sind, und den Simulationskern so bauen, dass Ludus ihn später nur noch benutzt.

---

## 5. Übersetzung (i18n)

`i18n.js` überschreibt die DOM-Prototypen (`textContent`, `innerHTML`, `title`, `setAttribute`, `createTextNode`, `fillText`, `alert`, …) und übersetzt jeden deutschen Text **nachträglich** über ein Wörterbuch, Muster mit Platzhaltern und Heuristiken (Teilen an `·`, `—`, `:`, `,`, Zahlen am Ende abtrennen …).

Das ist ein cleverer Notbehelf, aber:
- Es ist **unvorhersehbar** (ob ein Satz übersetzt wird, hängt davon ab, wie er zufällig zusammengesetzt wurde; deshalb mussten schon Inspektortexte „ein Satz pro Zeile“ werden).
- Es **kostet bei jedem** DOM- und Canvas-Text, und Texte mit wechselnden Zahlen füllen den Cache, der bei 6.000 Einträgen komplett geleert wird.
- Das Überschreiben eingebauter Prototypen ist eine bekannte Fehlerquelle (andere Bibliotheken, `three.js`-Text, Browser-Updates).

**Vorschlag:** Den deutschen Quelltext als Schlüssel behalten (das passt zur Arbeitsweise), aber **ausdrücklich** übersetzen: `t('{0} lässt {1} fallen.', name, item)` an den Stellen, wo Text entsteht (`logEvent`, Panels, Tooltips). Schrittweise: zuerst `logEvent` und die Panels, die Patch-Schicht bleibt als Netz, bis `I18N_MISSES` ohne sie leer bleibt, dann fällt sie weg.

---

## 6. Codestil und Arbeitsweise

- **Sehr dichte Zeilen:** 243 Zeilen über 200 Zeichen in `index.html`, 418 in `svg-rig.js`, viele Anweisungen pro Zeile, Tests mit einzeiligen `evaluate`-Blöcken über tausende Zeichen. Das macht Diffs, Reviews und Fehlersuche (Stacktrace zeigt eine Zeile mit zehn Anweisungen) schwer. Vorschlag: **Prettier** (oder zumindest eine Zeilenlänge um 140) für neue und angefasste Dateien.
- **ESLint** mit wenigen Regeln (`no-undef`, `no-unused-vars`, `eqeqeq`, `no-shadow`): fängt Tippfehler in globalen Namen, die heute erst zur Laufzeit auffallen. Funktioniert erst richtig mit Modulen (2.1), `no-unused-vars` hilft aber sofort.
- **Kein `package.json`, keine CI:** Die Tests setzen ein global installiertes Playwright voraus. Vorschlag: `package.json` mit `playwright` (und später `esbuild`, `eslint`) als Entwicklungsabhängigkeit, `npm test` ruft `tests/run.sh`, und eine **GitHub Action**, die bei jedem Push die Tests laufen lässt.
- **Tests:** Es gibt gute Szenentests, aber keine schnellen Logiktests. Nach der Trennung von Simulation und DOM (2.2): Unit-Tests in Node für Kampfformeln, Wegsuche, Jobwahl, Speichern/Laden, Forschung; die Browser-Tests bleiben für Darstellung und Bedienung. Der fehlende Test, der 1.1 gefunden hätte: Speichern/Laden im Kreis.
- **HTML aus Strings:** 21 `innerHTML` im Hauptskript, `escapeHtmlText` wird nur an 2 Stellen benutzt. Bei einem lokalen Spiel kein Sicherheitsproblem, aber Namen und Seeds aus Eingaben gehören escaped (sonst zerbricht ein Name mit `<` die Anzeige). Besser: kleine Hilfsfunktion `h('div', {class}, …)` oder durchgehend `textContent`.

---

## 7. Was es zu einer wirklich guten Simulation macht

Die Grundsätze im Design („Räume sind Vorarbeiter, Kreaturen haben Wünsche“, „alles sichtbar in der Welt“, „was die KI kann, kann der Spieler“) sind genau die einer guten Agentensimulation. Folgendes bringt sie im Code zur Geltung:

### 7.1 Ein Nutzenmodell für alle Kreaturen (Utility AI)

Die Imps wählen ihre Arbeit schon nach **Gewicht − Weg − Gedränge**. Die anderen Kreaturen arbeiten feste Reihenfolgen in `tickCreatureNeeds`/`tickWarlock` ab. Vorschlag: **dasselbe Modell für alle**. Jede Kreatur hat Bedürfnisse (Hunger, Schlaf, Lohn, Geselligkeit, Kampflust, Freizeit), jedes mit einer Kurve aus `SPECIES` (ein Troll mag Hitze, ein Warlock Bücher). Jede mögliche Handlung bekommt einen Wert = wie sehr sie das dringendste Bedürfnis stillt − Weg − Risiko. Gewählt wird das Beste. Neue Kreaturen, Räume und Vorlieben sind dann Zahlen in Tabellen.

### 7.2 Räume bieten an („Smart Objects“)

Statt dass jede Kreatur weiß, wo sie essen, schlafen, trainieren kann, **werben die Räume**: „Taverne: stillt Hunger +40, Laune +5, Platz für 4“. Das ist genau „Räume sind Vorarbeiter“ und macht einen neuen Raum zu einem Tabelleneintrag mit Angeboten. Die Spielerhand und die Besessenheit benutzen dieselben Angebote (Grundsatz „der Spieler kann alles, was die KI kann“).

### 7.3 Dijkstra-Karten als gemeinsames Wissen

Distanzfelder zu Essen, Betten, Gold, Feinden, Fluchtpunkten (3.2) sind nicht nur schnell, sie erzeugen von selbst glaubwürdiges Verhalten: Flucht ist „gegen das Feindfeld laufen“, Rudel bleiben zusammen, Gedränge verteilt sich. Mehrere Felder lassen sich gewichtet addieren (z. B. „Essen, aber weg von Feinden“).

### 7.4 Wahrnehmung und Gedächtnis

Heute findet jede Kreatur per Suche über die ganze Karte das Nächste, also mit vollständigem Wissen. Glaubwürdiger (und billiger): Kreaturen kennen, was sie gesehen haben (der Nebel ist schon da), und merken sich Orte („dort war ein Bett“). Das passt zu „Wahrnehmung (Teil 7)“ in `godhand.md`, das in `gaps.md` noch als teilweise steht.

### 7.5 Wiederholbarkeit als Werkzeug

Mit getrennten Zufallsströmen (2.3) und einem Simulationskern ohne DOM (2.2):
- **Golden Replays** als Tests (aufgezeichnete Läufe ergeben denselben Endzustand),
- **Balancing-Läufe in Node** über viele Seeds und tausende Ticks in Sekunden statt Minuten im Browser,
- Fehlermeldungen von Spielern mit Seed und Eingaben exakt nachspielbar.

### 7.6 Warum tut sie das? (Nachvollziehbarkeit)

Eine gute Simulation lässt den Spieler die Gründe sehen. `thoughtOf` und der Inspektor zeigen schon einiges; mit dem Nutzenmodell lässt sich pro Kreatur anzeigen, welche drei Handlungen sie gerade abwägt und warum die gewählte gewinnt. Das passt zu „Diegetisch“ und „nachvollziehbare Regeln“ und ist zugleich das beste Debugwerkzeug.

### 7.7 Zeit als eigene Größe

Zähler wie `hungerTick`, `energyTick`, `starveTick`, `…Ticks` werden einzeln herumgereicht. Ein gemeinsamer Takt (`state.tick`) und Zeitpunkte („satt bis Tick 4200“, „Effekt endet bei Tick 3810“) statt Zähler machen Dauern vergleichbar, Speichern einfacher und das Tempo umschaltbar, ohne dass Dinge auseinanderlaufen.

---

## 8. Fahrplan (Vorschlag)

Jede Stufe für sich spielbar und getestet; die Reihenfolge so, dass jede Stufe die nächste leichter macht.

| Stufe | Inhalt | Aufwand |
|---|---|---|
| **0. Sofort** ✅ | Speichern/Laden vollständig + Test `tests/save.js` (1.1); Raum-Cache (3.1); Fonts selbst hosten, README korrigieren; tote Funktionen weg; `package.json` + GitHub Action. **Erledigt im Dezember 2026:** Tick der Testszene 44 → 21 ms, Spielstand ein Zehntel so groß. | klein |
| **1. Fundament** ✅ | Zufallsströme (2.3); Entwicklungsschalter für `guard` (1.2); fester Zeitschritt (2.4); Ereignisse statt DOM in der Simulation (2.2). **Erledigt im Dezember 2026:** `rand()`/`withRandom`, `?dev`, Akkumulator-Takt (Tempo 4 jetzt 11,5 statt rechnerisch ~9,3 Ticks/s), `flushUI`; der neue Test `tests/determinism.js` fand dabei vier Fehler (Ids über Levels, doppelte Ereignis-Ids, veraltete Heimatkarte nach dem Laden, gespeicherte Uhrzeiten), GitHub fand die fehlende Leine der neutralen Bestien. Offen: `endPossession` aus `killCreature`/`faintLord` (Spielersteuerung, bei der Aufteilung in Module lösen). | mittel |
| **2. Aufteilen** ✅ (Module offen) | `index.html` in Dateien nach Abschnitten, dann ES-Module mit esbuild (2.1); Prettier/ESLint für angefasste Dateien. **Erledigt im Dezember 2026:** 30 Dateien in `game/` (unverändert, gleiche Reihenfolge), `style.css`, Test `tests/load-order.js`; ESLint mit `no-undef` und `no-unused-vars` über alle Skripte, sauber, in `run.sh` und auf GitHub. Gefunden: `ludusPopulate` gab es nicht mehr (ein alter Ludus-Spielstand lud nicht, der Fehler wurde verschluckt), „Krieger“ hieß im Englischen überall „warriors“ (doppelter Wörterbuchschlüssel), 75 tote Variablen und eine nie benutzte Funktion; leere `catch` beim Laden und Speichern melden jetzt den Fehler. **Bewusst noch nicht:** Prettier (würde jede Zeile umschreiben; sinnvoll erst zusammen mit dem Umbau auf `import`/`export`) und ES-Module selbst (die Dateien teilen sich ~1.100 Namen: erst nach Stufe 3, wenn Zustand und Tabellen gebündelt sind). | mittel, mechanisch |
| **3. Tabellen** ✅ (teilweise) | `createCreature`, `BRAINS`, `RECIPES`, Effektliste, `imp.job` + zentrale Reservierungen (2.5, 2.6). **Erledigt im Dezember 2026**, jeder Umbau mit `tools/golden.js` als Bit-für-Bit gleich bestätigt: `createCreature` und die gemeinsamen Bausteine `needsBody`/`wageBody` (die `…At`-Varianten sind weg, `arenaMake` ruft sie auf); `BRAINS` + `brainOf` statt der `if`-Kette in `tickCreatureOnce`; `RECIPES` (Angebot und Wirkung in einem Eintrag) statt zweier `if`-Ketten; `TIMED_EFFECTS` für das Herunterzählen der Statusdauern; `resetImp` gibt die Feld-Reservierungen des Imps sofort frei. **Bewusst noch nicht:** die Statusdauern als echte Liste an der Kreatur und ein vollständiges `imp.job`-Objekt (beide ändern jede lesende Stelle und das Speicherformat; erst mit feinen Tests für Imp-Arbeit). Gefunden unterwegs: Zeichnen zog aus dem Simulationszufall (Gegenstands-Seeds), Waffennamen wurden je Seitenaufruf neu gewürfelt, `strikeDir` las ein Darstellungsfeld, der Cache `WEAPON_TYPICAL` vergaß den Modus, die Testszene stellte Kreaturen in Grundgestein. Die Levelerzeugung hing in seltenen Fällen davon ab, was vorher in derselben Seite gespielt wurde: Ursache war Sortieren mit zufälliger Vergleichsfunktion (`sort(()=>rand()-0.5)`), deren Aufrufzahl der Browser frei wählt; jetzt `shuffle()` (Fisher-Yates), ESLint verbietet das Muster, `tests/determinism.js` startet denselben Ort achtmal in einer Seite. | mittel |
| **4. Tempo** (begonnen) | Wegsuche mit Typed Arrays, Belegungskarte, `byId`, Dijkstra-Karten; 3D direkt aus dem Zustand (3.2, 3.3). **Erledigt im Dezember 2026:** `bfsFind` mit flachen Indizes und wiederverwendeten typisierten Puffern (Bit für Bit gleich, golden), `walkableTile` als eine Regel für „begehbar“. Tick der Testszene: 44 ms zu Beginn des Reviews → 21 ms (Raum-Cache) → **11 ms**. Danach: der 3D-Erfassungsdurchgang malt den Boden nicht mehr unsichtbar mit (4,8 → 1 ms je Bild, dieselbe Liste); Jobsuchen fragen erst, ob es auf der Karte überhaupt ein Ziel gibt (`anyTile`); die Heimatkarte entsteht zu festen Zeitpunkten (vorher hing ihr Zeitpunkt davon ab, wer zuerst fragte: eine Suche weniger änderte das Spiel). **Offen:** echte Dijkstra-Karten (ändern bei Gleichstand die Wahl, also nicht mehr bit-gleich), Belegungskarte und `byId`. | mittel |
| **5. Aufräumen** | Pixelsprites, Prototypen, alte Docs, Bezeichner, i18n ausdrücklich (4, 5) | laufend |
| **6. Simulation** ✅ | Nutzenmodell für alle, Räume bieten an, Gedächtnis, Anzeige der Abwägung, Node-Balancing (7). **Dezember 2026:** das Gerüst steht (`game/13b-desires.js`: Bedürfnisse mit Kurven, Taten mit Gewichten, Einstellungen je Art in `TUNING`, `decide` an den Stellen „Bedürfnisse“ und „freie Zeit der Horde“), mit Standardwerten Bit für Bit wie vorher (golden); Abwägung im Inspektor; Messbank `tools/tune.js`; Anleitung `docs/desires.md`. Danach: Imps im Gerüst (Bit für Bit gleich), Räume bieten an (`ROOM_OFFERS`; Essen nach Gewicht und Weg), Wahrnehmung und Gedächtnis (`TUNING.memory`, Weitersagen beim Plaudern, Erkunden), Abwägung und Wissen im Inspektor für alle. Dann: Lohn, Eigenleben (ein Los nach Gewicht) und Helden als Entscheidungsstellen (Bit für Bit gleich), die freie Zeit der Horde nach Weg, das Bedürfnis Langeweile (Umherstreifen, mehr Eigenleben; untätig 33 % → 20 %). Dann: weiche Kurven (Wollen in der freien Zeit, Müssen an der Schwelle), ein Fehler behoben (nach einem Kampf blieben Untote für immer stehen), die Messbank mit einer vollen Stadt-Szene und mehreren Welten. Zwei weitere Fehler, die die Messbank gezeigt hat: Arena-Duelle gingen außerhalb der Arena weiter, und eine Verfolgung endete nie (`tests/hostility.js`). Dann: Freizeit für die Arten ohne Vorlieben (die Untoten heilen auf dem Friedhof und halten Totenwache, der Dämon wärmt sich an der Lava, der Drache ruht auf dem Goldhort; untätig bei diesen Arten 24–44 % → 1–8 %). Dann: die Bestien im Gerüst (die Spinne jagt Fliegen und lauert in dunklen Ecken, die Echse bleibt am Wasser, die Brut an der Lava und im Rudel; nur der Höllenhund lenkt Arbeiter ab) und drei alte Fehler, die dabei auffielen: Wer ein Bett in Besitz nahm, tat zwischen zwei Schwüngen etwas anderes; eine Kreatur, die in einem Tick starb oder gefressen wurde, kam in ihm noch einmal dran; und der Inspektor zeigte für die Horde und ihre Bestien nichts an. Zuletzt das Node-Balancing: Das Spiel läuft ohne Browser (`tools/headless.js`), Bit für Bit wie in Chromium (`tests/headless.js` prüft es), und `tools/tune.js` und `tools/golden.js` spielen dort, auf allen Kernen zugleich (golden 23 s → 7 s; ein Tick ist in Node nicht schneller, der Gewinn ist das gleichzeitige Spielen). Dabei gefunden: Derselbe Seed ergab in zwei Browsern eine andere Weltkarte und andere Zahlen (ein Sortieren mit Zufall, `Math.pow` und Verwandte rechnen je Browser anders: jetzt `shuffle` und `DMath`, ESLint wacht), und das Zeichnen legte Einträge an, die mitgespeichert wurden. Ein laufender Feldzug behält seine Karte (er merkt sich die Version des Kartenbauers, `WORLD_GEN`). | groß, der eigentliche Gewinn |

Ludus bleibt währenddessen eingefroren (4, „Umfang und Fokus“).
