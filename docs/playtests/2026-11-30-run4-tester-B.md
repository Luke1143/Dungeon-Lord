# Playtest Run 4, Tester B (ungeduldiger Experimentierer)

## Zusammenfassung
- Ergebnis: **Niederlage** in Moorfurt (Flussdorf) bei Tick 6000 ("Die Helden haben euren Thronsaal eingenommen"). Seed 1.
- Schluss, weil das Level verloren war. Gold am Ende 21.900 (ungenutzt), 0 Regionen erobert.
- Das Weltportal wurde nie erobert, das Nebenziel (Dorf untergraben) nicht erreicht.

## Verlauf
- t0-870: Gold 0, 1 Imp. Korridor zur Goldader gegraben; Gold kam erst an, als ein Lagerraum (frei) stand.
- t1500: Diamantenfeld bei (24,23) freigelegt -> Gold stieg rasch auf 2.600 (t2570), spaeter 24.500 (v.a. Kopfgelder je 3.000).
- Imp-Zauber kostet 100,200,300... (steigt mit Imp-Zahl; faellt wieder, wenn Imps sterben). Auf 7-11 Imps erhoeht.
- t3170: erste Helden (Dieb, Barbar) im mittleren Hoehlensystem; alle Imps fliehen, nichts wird mehr gebaut.
- t3380: Besessenheit auf den Dungeon Lord, Richtung Portal gelaufen, 1 Dieb getoetet (Kopfgeld 3000). Am Portal 3 Helden (Kitsune, Dieb, Barbar): Lord von 138 auf 6 LP gefallen, bewusstlos, zum Thron teleportiert. Danach heilte er nie mehr (blieb bei 0-40 von 138).
- Leichen erhoben sich als Zombies/Skelette (hilfreich), verteidigten den Thron mehrere Male.
- t4000-6000: Rauten aus Schlafsaal/Tempel/Lagerraum blieben "in Bau" (+), Imps kamen nie dazu. Heldenwellen rollten durch, Thron fiel bei t6000.

## Bugs / Auffaelligkeiten
1. **Raeume werden nie fertig gebaut** (Schlafsaal, Tempel, 2. Lagerraum, ab t3200 bis Ende): Imps "reinforcing"/"fleeing"/"walking". Schwere: hoch. Moeglicherweise Folge davon, dass Imps vor Helden fliehen und das mittlere Gebiet kontrolliert ist; aber auch bei Ruhe im Thronbereich wurde nicht gebaut.
2. **Neue Imps erscheinen weit weg vom Thron** (x 2-17, y 22-28, mitten in Heldengebiet) und fliehen sofort/werden getoetet. Schwere: mittel-hoch.
3. **Dungeon Lord regeneriert nicht** (LP 0 -> 40 -> 32, ueber 2000 Ticks). Kein Hinweis, wie man ihn heilt. Schwere: hoch fuer Balance.
4. Gold wird erst nach Lagerraum gutgeschrieben, ohne Hinweis. Lager voll (Meldung) ohne dass Gold verwendbar waere. Schwere: mittel (Verstaendlichkeit).
5. Besessener Lord: Klick auf Held am Portal ergab keine erkennbare Gegenwehr, Lord verlor ~40 LP/40 Ticks; Klick auf ein fernes Feld teleportierte ihn scheinbar (43,23 -> 32,21 in 60 Ticks). Unklar ob Kaempfen per Klick funktioniert. 
6. Brücke auf Wasser: "Keine passenden Kacheln" ohne Erklaerung.
7. Banner: Knopf-Druck zweimal schaltet ihn ab (Toggle), Gold wird dabei abgezogen; erster Klick auf Feld ging ins Grab-Marker, wenn Banner nicht aktiv war.
8. Aufheben auf Imp, danach Klick zum Absetzen: wurde als Grab-Markierung gewertet, Imp lag weiterhin am Ort; Absetzen in Raeume nicht erfolgreich.

## Bedienung und Verstaendlichkeit
- Deutsche Texte vollstaendig, keine fehlenden Uebersetzungen gesehen. Knopf "Umschalten: Graben / Untersuchen" ist per Text nicht anwaehlbar (Label unbekannt).
- Kein Tutorial: wie man baut, was ein Lagerraum soll, wie man Truppen bekommt ("Rekruten" nur als Hinweis der Provinz), wie man den Lord heilt, bleibt unklar.
- Niederlagenfenster ist informativ (Heldenmacht-Erklaerung), aber lang.

## Balancing
- Gold voellig ueberschuessig (24k), aber keine Moeglichkeit es sinnvoll auszugeben: nur Imps (teurer pro Stueck). Nur Imps, Lagerraum, Schlafsaal, Tempel waren baubar (kein Erz/Eisen).
- Kopfgelder 3.000 pro Held sind enorm im Verhaeltnis zu Imp-Kosten.
- Erste Helden schon ca. t3000 (~17 min Spielzeit), ohne dass man bis dahin Verteidigung haben kann.
- Hilfreich: Zombies/Skelette aus Leichen verteidigten den Thronsaal ordentlich.

## Spass gemacht hat
- Diamantenfeld entdecken, Leichen die als Zombies aufstehen, Kopfgeld-Meldungen, Besessenheit des Lords (schnell).

## Vorschlaege
- Lord sollte langsam heilen (oder Tempel/Hinweis), Imps nahe Thron spawnen, Hinweise bei vorgemerkten aber nicht gebauten Raeumen ("Imps kommen nicht heran / sind auf der Flucht"), Banner-Bedienung klarer.

## Agenten-Modus
- look() sehr gut; Liste "Eigene Wesen"/"Helden in Sicht" nuetzlich. step max-Ticks angenehm. Knopflabel mit Preis aendert sich (Imp 300 -> Imp 400); Teilstring "Imp" waere stabiler. press mit Mehrdeutigkeit ("Imp") nicht getestet. Kein Feedback, ob Zauber wirklich auf Zielfeld wirkte.
- Tester-Verlauf: tests/out/run4-B/history.json (history() ausgegeben, nicht als Datei gespeichert; Aufrufe ca. 75).
