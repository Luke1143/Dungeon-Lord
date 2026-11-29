# Playtest run2 Tester B: Log

**Start:** Hauptmenü, Sprache Deutsch, Neue Welt, Moorfurt (Ort 0), Angreifen.

---

### Tick 0 (Start Level)
- **Absicht:** Die Lage verstehen, bevor ich irgendetwas anfasse.
- **Aktion:** look() im Level, Rechtsklick auf meinen Dungeon Lord (52,34) und auf Gestein (40,34).
- **Erwartung:** Der Dungeon Lord sagt mir, was er ist und was er tut.
- **Beobachtung:** Die Werte zeigen gold 0, ore 0, iron 0, imps 1, throne 100, lord 138/138. Der Rechtsklick auf den Lord zeigt nichts. Der Rechtsklick auf Gestein sagt: "Gestein — kann abgebaut werden."
- **Befund:** Der Rechtsklick auf den Dungeon Lord liefert keine Details, obwohl das Hilfsfenster ihn als Kreatur nennt. Leicht (Schwere: gering).

### Tick 0 bis 300 (Graben)
- **Absicht:** Gold und Erz beschaffen, also Gestein im Thronsaal-Bereich graben.
- **Aktion:** drag(44,33,49,35) (18 Felder markiert), step(100), dann step(200).
- **Erwartung:** Der Imp Krix gräbt die markierten Felder aus; Erz oder Gold erscheint in den Werten.
- **Beobachtung:** Das Status-Feld sagt "18 Kachel(n) zum Graben markiert". Nach 300 Ticks sind die Felder noch Gestein ("kann abgebaut werden, zum Graben markiert"). Krix steht auf 52,34 (auf dem Feld des Lords) mit dem Zustand "reinforcing". Die Werte bleiben bei gold 0, ore 0. Der Imp hat "Fluchtinstinkt" und "verstärkt eine Wand" als Fähigkeit. Die Übersicht-Taste ändert nichts Sichtbares. Die Taste "Gebäude" zeigt eine Liste mit Räumen (Lagerraum frei, Schlafsaal frei, Bibliothek 100, ... Tempel 100).
- **Befund:** Unklar, warum der Imp nicht gräbt. Er steht "reinforcing" auf dem Lord-Feld. Kein Hinweis im Spiel, was er gerade tut oder warum nicht. Mittel (Schwere: mittel, wenn es kein Missverständnis meinerseits ist).

### Tick 300 bis 990 (warum wird nicht gegraben?)
- **Absicht:** Herausfinden, warum die markierten Felder nicht abgebaut werden.
- **Aktion:** step(300) ohne Eingriff; danах tile(50,34,"right") und tile(46,34,"right") gelesen; drag(50,33,50,35), step(120); drag(51,33,51,35), step(120).
- **Erwartung:** Der Imp gräbt markierte Felder, auch wenn sie weiter weg liegen.
- **Beobachtung:** Der Imp hat erst die Wände rund um den Thronsaal verstärkt ("Das Dungeon wurde nun vollständig verstärkt", "Krix ist auf Stufe 2 aufgestiegen!"). Die 18 Felder bei x 44-49 blieben über 600 Ticks unberührt, obwohl der Imp danach mehrfach "idle" stand. Erst nachdem ich die Wandspalte x=51 (direkt am Thronsaal) markierte, fing der Imp an zu graben ("digging" bei 49,35). Danach werden die Felder bei x 50-51 zu ",", also unbeanspruchtem Boden. Gold und Erz stehen weiter bei 0.
- **Befund:** Markierte Felder, die nicht an den eigenen Boden angrenzen, werden stillschweigend ignoriert. Es gibt keine Meldung "nicht erreichbar" oder ähnliches; das Statusfeld zählt sie trotzdem als markiert. Für mich als Neuling war das eine Stunde Rätselraten. Mittel bis hoch (Schwere: hoch für die Verständlichkeit).

### Tick 1190 bis 1690 (Erz, Lager)
- **Absicht:** Erz einlagern, damit ich die Räume bauen kann.
- **Aktion:** step(400); press("Gebäude"), press("Lagerraum frei"), drag(44,31,46,33), step(100).
- **Erwartung:** Der Imp gräbt Erz, bringt es ins Lager; Lagerraum entsteht auf den markierten Feldern.
- **Beobachtung:** Der Imp hat "Alle Grabaufgaben abgeschlossen" (t1299) gemeldet und den Eingang bei 49,30 erobert (t1523). Erz steht erst nach dem Lagerbau bei 3. Der Lagerraum ist nach Tick 1648 fertig (S-Symbol). Gleichzeitig kam bei t1637 und t1655 die Meldung "Euer Lager ist voll - Erz kann nicht mehr eingelagert werden!", obwohl nur 3 Erz da sind und noch kein Lagerraum fertig war.
- **Befund:** Die Lager-voll-Meldung ist irreführend: sie erscheint bei fast leerem Lager und vor dem fertigen Lagerraum. Kein Hinweis, dass man einen Lagerraum braucht. Mittel (Schwere: mittel). Gold steht bei 0; die Goldader liegt weit weg (links, Spalte 1 bis 4).

### Tick 1690 bis 2740 (Gold)
- **Absicht:** Gold beschaffen, um Räume bauen zu können. Gold steht bei 0, die Bibliothek kostet 100.
- **Aktion:** Golderz bei 3,33 und 41,36 angeschaut (Rechtsklick). Markierung drag(41,36,43,36) gesetzt, step(150) und step(300) und step(200): nichts. Dann drag(41,35,43,36) (6 Felder) und step(200).
- **Erwartung:** Der Imp gräbt das Golderz, das Gold geht in den Thronsaal.
- **Beobachtung:** Die erste Markierung (41,36 bis 43,36) blieb 500 Ticks liegen. Der Grund: 43,36 grenzt nicht an meinen Boden (Diagonale zu 44,35), und der Imp lief stattdessen durch "claiming" und "walking" durch die Gegend. Erst die zweite Markierung mit Anschluss an 44,35 wurde gegraben. Gold: 100 bei Tick 2740 (Meldung "Alle Grabaufgaben abgeschlossen" bei t2641). Zwischenzeitlich kamen die Echsen "Zisch" durch den eroberten Eingang herein (t2130, t2314). Die Helden "Elowen (Kitsune)" und "Astrid" stehen am Portal bei 24,10.
- **Befund:** Dasselbe Problem wie vorher: Markierungen werden ohne Rückmeldung ignoriert, wenn sie nicht direkt an eigenen Boden grenzen (Diagonale zählt nicht). Außerdem: Der Imp läuft "claiming" oder "walking" ziellos durch die Karte, obwohl Grabaufträge warten. Mittel bis hoch (Schwere: hoch, bremst das Spiel mehr als 1000 Ticks aus).

### Tick 2740 bis 3160 (Schlafsaal für die Echsen)
- **Absicht:** Die zwei Echsen "Zisch" (idle, seit sie eingelaufen sind) unterbringen. Das Kreaturen-Menü zeigt "Echsen 2 20: 2 untätig".
- **Aktion:** press("Gebäude"), press("Schlafsaal frei"), drag(44,34,46,35), step(120), step(300).
- **Erwartung:** Der Imp baut den Schlafsaal kurz nach der Markierung; die Echsen gehen hinein.
- **Beobachtung:** Der Schlafsaal bleibt bis Tick 3160 "vorgemerkt" (6 Kacheln). Der Imp hat stattdessen "claiming", "walking" und dann "reinforcing" bei 29,34 gemacht, also weit weg vom Bauplatz bei 44-46. Die Echsen zeigen "claimingLair", "seekingLair", dann "sleeping" auf 44,35, obwohl kein Schlafsaal steht. Gold 100 bleibt unverändert, weil noch nichts gebaut wurde.
- **Befund:** Der Imp ist der einzige Arbeiter. Er springt zwischen Aufgaben (Graben, Erobern, Verstärken, Bauen) und arbeitet keine Warteschlange ab. Auftrag liegt Hunderte Ticks herum. Die Anzeige "vorgemerkt" sagt nicht, dass nichts passiert. Hoch (Schwere: hoch, bremst das Spiel).

### Tick 3160 bis 4210 (Schlafsaal fertig, Hühnerfarm)
- **Absicht:** Nach dem Schlafsaal auf die Hühnerfarm sparen; die Echsen versorgen.
- **Aktion:** step(250), step(500); press("Gebäude"), press("Hühnerfarm 100"); drag(38,32,39,33) und step(300).
- **Erwartung:** Ein Schlafsaal, den ich gebaut habe, sollte bald fertig sein, und die Echsen ziehen ein.
- **Beobachtung:** Der Schlafsaal (D) ist bei Tick ~3900 fertig, aber erst nach etwa 1000 Ticks Wartezeit. Der Imp war in der Zwischenzeit weit im Westen ("reinforcing" bei 33,34 und 40,31). Gold ist nach der Hühnerfarm bei 0. Die Echsen verlieren LP: 29 zu 17 zu 9/29 ("flyingHome"), ohne dass ich eine Gegnerin oder einen Grund sehe. Der Held Brenna (Barbar) marschiert bei 18,22 heran. Die Hühnerfarm wird erst bei Tick 3928 fertig, "Der Bau eurer Räume wurde abgeschlossen".
- **Befund:**
  1. Bauen dauert extrem lange, weil der Imp zwischen den Aufträgen wechselt (hoch).
  2. Die Echsen verlieren Lebenspunkte ohne sichtbaren Grund (Ursache unbekannt, Schwere: mittel). Mögliche Ursachen: Wasser ("~" in der Nähe) oder Hunger; das Spiel sagt es nicht.
  3. Rechtsklick auf ein markiertes Feld zeigt nur die Markierung, nicht die Kreatur darauf (Schwere: gering).
  4. Die Hühnerfarm zeigt im Menü keine Beschreibung, was sie macht. Ich muss raten (Schwere: mittel).

### Tick 4210 bis 4910 (Belagerung, Kopfgeld)
- **Absicht:** Abwarten, was die Hühnerfarm und das Land bringen; die Lage bei Gegnerangriff beobachten.
- **Aktion:** step(600) und step(100), dann look().
- **Erwartung:** Gold kommt rein, Räume sind fertig, Lage bleibt überschaubar.
- **Beobachtung:**
  - Gold steht jetzt auf "24.000". Das ist mit einer Dezimalpunkt-Schreibweise zu lesen (sollte "24" sein, Tausendertrennzeichen-Fehler?). Schwere: mittel, weil es wie 24.000 Gold aussieht.
  - Meldungen: "Der Thronsaal wird belagert!", "Elowen wurde erschlagen. Kopfgeld: 3.000 Gold für Elowen.", danach "Elowen kommt wieder zu sich.". Die Heldin scheint nach der Niederlage wieder am Portal zu stehen. Das Kopfgeld wird nicht erklärt.
  - Der Imp Krix hat "Eile" gelernt (Stufe 5), war kurz bewusstlos ("Krix kommt wieder zu sich").
  - Aus Leichen erheben sich Skelette und Zombies ("Staub erhebt sich als Skelett aus einer Leiche", "Rasseln", "Fauler (Zombie)"). Das ist eine schöne Idee, aber das Spiel erklärt sie nicht. Ich habe nichts dafür getan.
  - Die Werte-Zeile zeigt seit Tick ~4810 kein "throne" und kein "lord" mehr. Der Thronsaal-Wert und die Lebenspunkte des Lords (86/138 stehen nur bei den Eigenen Wesen) sind also nicht mehr im Werte-Kopf. Für einen Spieler unter Belagerung ist das gefährlich. Schwere: hoch.
- **Befund:** Die Belagerung ist für mich nicht lesbar: Ich sehe nicht, wie viel Thronsaal-Leben übrig ist, und weiß nicht, wer angreift. Die Heldenliste zeigt drei Diebe am Portal (Astrid, Torvald, Dorian, je ca. 17 LP).

### Tick 4910 bis 5910 (Stand, Abbruch)
- **Absicht:** Den Imp weiter graben lassen und prüfen, ob der Weg zum Weltportal realistisch ist.
- **Aktion:** step(500), step(500), Screenshot 010-stand-5910.png.
- **Erwartung:** Ein Fortschritt Richtung Portal (24-26, 10-12).
- **Beobachtung:** Der Imp gräbt jetzt einen Tunnel nach Westen auf Reihe 28. Die Portalfelder liegen hinter einem Wasserband (Reihen 16 bis 23) und mehreren Felsreihen. Gold steht bei "30.000" (Anzeige), Erz 3. Die Helden erschlagen Krieger und Diebe am Eingang; sie stehen aber nach dem Kopfgeld wieder am Portal ("Mira kommt wieder zu sich"). Der Imp ist die einzige Arbeitskraft; die Helden sammeln Kopfgeld. Die Belagerung ist sichtbar, aber nicht zählbar.
- **Befund:** Der Weg zum Weltportal ist bei einem Imp in dieser Zeit nicht zu schaffen. Ich schätze mindestens 2000 weitere Ticks nur fürs Graben, dazu den Kampf um das Portal. Das Zeitfenster (ca. 7000 Ticks) ist fast erreicht. Abbruch.

**Abbruch-Grund: Zeitfenster und Fortschritt.** Stand bei Tick 5910: ein Imp, kein Erfolg, Portal weit weg.
