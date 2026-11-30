# Playtest Run 5, Tester A (Goldford River Village, Englisch)

## Zusammenfassung
- Ergebnis: weder Sieg noch Niederlage. Abgebrochen bei Tick 9710 (ca. 55 Spielminuten), etwa 135 Werkzeugaufrufe.
- Grund: Mutmaßlicher blockierender Bug: Das Gebiet setzt sich über eine Brücke nicht fort. Der einzige trockene Weg zum Portal (Höhlenboden x=24, y=13-20) liegt hinter zwei Wasserfeldern. Brücke steht, 10 Imps frei, doch der Höhlenboden hinter der Brücke bleibt "ownerless" (1600+ Ticks). Dadurch ist das Portal nicht eroberbar.
- Sonst lief das Level gut: Der Gegner ist am Ende ("reinforcements exhausted", 24/24 Rekruten), meine Kreaturen haben alle Helden (u.a. The Knight) niedergeschlagen, Gold 18.900-23.000, keine Gefahr für den Thron (throne 100, Lord 135/135).

## Verlauf
- T0-900: Korridor zu Goldadern und Eingang, 2. Imp (100), Eingang erobert (t820).
- T900-2400: Schlafsaal (Fliegen), Lagerraum, 3.-5. Imp, Diamantfeld bei (23-25,23) freigelegt: Einkommen ca. 3-4 Gold/Tick.
- T2400-3200: Arena, Chicken Farm, Bibliothek, Trainingskammer (je 900), Warlocks und Dunkelelfen kommen, Brücke erforscht.
- T3200-4600: 2. und 3. Schlafsaal, Tempel, Friedhof. Meine Kreaturen laufen von selbst zum Portal und kämpfen dort.
- T4800-8300: Rekruten der Gegner 9/24 -> 24/24. Angriff von 4 Helden auf den Brückenkopf wird abgewehrt. Brücke gebaut (sehr zäh).
- T8430: "The enemy's reinforcements are exhausted. Conquer the world portal now!" Gold 23.000.
- T8300-9700: Eroberung hinter der Brücke bleibt aus. Besessenheit und Imps-Zukauf (10 Imps) ändern nichts. Abbruch.

## Abweichungen vom Briefing
1. Brücke: Briefing sagt, über Wasser braucht es eine Brücke (Gebiet lückenlos). Beobachtet: Imps erobern Boden hinter der Brücke nicht.
2. Ortsbeschreibung und HUD sprechen von "6 waves ... +1 heroes per wave" und "wave 9/24": Briefing sagt, es gibt keine Wellen. "wave" im HUD ist die Rekrutenzahl der Burg.
3. Diamantfeld: Briefing "Imps graben es nur, wenn sonst nichts zu tun ist". Beobachtet: Ein markiertes Diamantfeld hielt alle 5 Imps ca. 400-800 Ticks von meinen Fels- und Raumaufträgen ab (Räume blieben bei 8/9 Feldern, bis ich die Markierung entfernte).
4. Rechtsklick im Bau-Modus löscht Markierungen ("Marks in the area removed.") statt zu untersuchen.
5. Meine Kreaturen greifen ohne Banner eigenständig das Portal an; Zombies und Skelette entstehen ohne Friedhof aus Leichen. Im Briefing nicht erwähnt.
6. Meldungen über Höhlenfunde und Stufenaufstiege gegnerischer Handwerker an weit entfernten Orten ("Cave discovered ... @4,33", "Elowen has reached level 2!").

## Bugs
- B1 (hoch, blockierend, vermutet): Bridge setzt Gebiet nicht fort. Schritte: Brücke von (22,23) über (22-24,22) und (24,21) bauen; Höhlenboden (24,20) liegt direkt dahinter. Erwartet: Imps erobern (24,20) und den Tunnel bis zum Portal. Beobachtet: bleibt "ownerless", Imps idle. Markieren zum Graben neben der Brücke geht, Erobern nicht. Möglicher Grund: Eroberungsaufträge entstehen nur ereignisgesteuert beim Graben, nicht beim Anschluss einer Brücke.
- B2 (mittel): Bau-Modus bleibt hängen. Nach ungültigen Zügen ("Water — cannot be conquered") bleibt "Build mode" aktiv, Esc, Overview, Toggle helfen nicht, tile-Klicks werden abgewiesen. Lösung nur: Buildings öffnen und den gleichen Raum (Bridge) erneut drücken.
- B3 (mittel): Räume mit Fels im Rahmen: Chicken Farm und Training Room bleiben bei 8 Feldern ("still too small, needs at least a 3×3"), die Felsmarkierung wird nicht dauerhaft gesetzt; Hinweis "Nothing can be built on rock" erscheint nur beim zweiten Versuch.
- B4 (niedrig): Brücke wird nur Feld für Feld markiert; zusätzliche Brückenfelder (23,21),(25,21) entstanden ungewollt.
- B5 (niedrig): "Your storeroom is full — Ore can no longer be stored!" bei 4 Erz und ohne Lagerraum. Gold-Lager voll ohne Meldung (Gold stand lange auf 4.200-4.500, Imps gruben weiter).
- B6 (niedrig): Legende doppelt belegt: "H" = Held und Chicken Farm; "A" = Arena und Training Room.
- B7 (niedrig): Zwei Imps heißen beide "Klaus", drei "Grotz"; Kreatur "Slime (Lizard)" erscheint in der Meldung als "Glibber (Echse)".

## Verständlichkeit (inkl. Übersetzungen)
Fehlende Übersetzungen (Spielsprache English): "Glibber (Echse) kriecht aus der Feuchte herein", "Schuppe (Echse) ...", "Nyx (Dunkelelf) tritt aus dem Schatten, die Trainingskammer hat ihn angelockt", "Snik (Goblin) ist hereingeschlichen, das Gold im Lager riecht gut", Rechtsklick auf Chicken Farm ("Noch keine Hühner. 0 Körner liegen aus. Die Hühner sehen hungrig aus"), auf Bibliothek ("6 Bücherregale ... Wartet auf einen Warlock"), auf Beetle ("dicke Chitinpanzerung, dafür langsam. Meidet Wasser"), auf Warlock ("liebt Wissen und Magie", "Arbeit: liebt Geistesarbeit", "treu", "kampfeslustig", "1 Place frei für ein Buch"), "Schriftrolle: Whirlwind".
Unklar: Hint-Zeile mit Gegner-Provinzwerten (Food, Gold, Storeroom, Barracks), "wave" = Rekruten, Kosten werden sofort beim Markieren abgezogen, Zusammenspiel Dig-/Bau-/Inspect-Modus, warum Wohnraum nur 1 Bett hat (3x3 Dormitory: "1/1 beds").

## Balancing
- Das Diamantfeld macht Geld praktisch unbegrenzt (ca. 1100 Gold je 300 Ticks), Gold 4.500 stand nutzlos herum; nach dem Sieg über die Helden 23.000. Hoher Überschuss, kaum Entscheidungen beim Geld.
- Gegner ist schwach: 4 Helden (Kitsune, Barbarian, Thief, Knight) wurden von meinen ca. 15 Kreaturen mühelos geschlagen; der Thron war nie in Gefahr. Zu leicht, auch weil Kreaturen von selbst kämpfen.
- Der Engpass ist nicht Geld oder Kampf, sondern Wegbau über Wasser (Brücke Feld für Feld, ca. 250 Ticks je Feld).

## Spaß
Gut: Warlock-Forschung und Ködermeldungen ("lured a fly/warlock/dark elf"), Diamantfund, Gegenangriff am Brückenkopf, Rückmeldung "reinforcements exhausted". Zäh: Brückenbau, Moduswechsel, Warten auf Imps, die Diamanten graben. Frustrierend: Ende ohne Ausweg.

## Vorschläge
- Eroberung über Brücken fixen oder klar erklären (Hinweis, wenn Boden hinter Brücke nicht erobert wird). Notfalls dem Spieler eine "Erobern"-Markierung für Boden geben.
- Brücke in einem Zug über mehrere Felder markierbar machen.
- Moduswechsel: Esc soll Bau-Modus immer verlassen; Rechtsklick immer untersuchen.
- Hinweis "Lager voll" auch für Gold; Gold-Überlauf anzeigen.
- Diamant-Markierung soll normale Aufträge nicht verdrängen.
- Übersetzungen ergänzen (Liste oben), Legendenzeichen eindeutig machen.
- "wave" im HUD umbenennen (z.B. "Recruits").

## Agenten-Modus
look() ist sehr gut lesbar; Kartenversatz: die Spaltenangabe in der Kopfzeile ("Spalte 3 bis 55") ändert sich mit der Sicht (später 0 bis 55), das kostete mich Fehlgriffe, ein Koordinatenraster in jeder Zeile oder fester Ursprung wäre hilfreich. Statusleiste "status:" ist teils veraltet (zeigt Build mode nach Moduswechsel). press("Imp 100") meldet "Imp 200" (Preis nach Kauf) und akzeptiert Teilnamen: gut. Nach einem Fehlgriff fehlt eine Anzeige, welcher Raum gerade zum Bauen gewählt ist. Gold-Berichte kommen nur als Wert; "Neue Meldungen" erscheint nur einmal je Meldung (bei 2. look leer), das ist gewollt, aber man verpasst sie leicht. Keine Fehler in errors().
