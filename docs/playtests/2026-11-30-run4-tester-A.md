# Playtest Run 4, Tester A (Zwischenstand, wird ergaenzt)

## Zusammenfassung
Goldford (River Village), Level 1 der Kampagne, Spielsprache Englisch. **GEWONNEN bei Tick 8965** (ca. 52 Minuten Spielzeit): Weltportal erobert, Nebenziel (4 Raumfelder des Dorfs) erfuellt, Beute Leather Hide. Alle 24 Feind-Rekruten abgewehrt, kein Wesen des Lords-Kerns verloren, Thron nie in Gefahr (throne 100). Gold am Ende ca. 149000. Schluss, weil das Level gewonnen war. Das Portal liess sich erst erobern, nachdem das eigene Gebiet lueckenlos (ueber Bruecken durchs Wasser) zum Portal reichte; das war die groesste Huerde und wird nirgends erklaert.

## Verlauf
- t0-1000: Tunnel zu Goldadern, 2. Imp (Spell Imp), Dormitory, Entrance erobert.
- t1450-2300: Diamantfeld (unerschoepfliche Goldquelle) entdeckt; Gold-Cap des Throns erreicht, Storeroom noetig. Lizards kamen aus Feuchtgebiet.
- t2750-4050: Library, Tavern, Training Room, Dormitory -> Warlocks, Skelette, Dunkelelfen, Goblins ziehen von selbst ein.
- t4800: erste grosse Heldenwelle (7 Helden), mit Banner-Spell besiegt; danach alle Wellen (weitere 4) ohne Verlust abgewehrt.
- t5200-8700: Tunnel zum Portal (ca. 30 Tiles), Armee per Banner dorthin; Portal-Eroberung scheitert zunaechst (Gebiet nicht zusammenhaengend, Wasser), Bruecken gebaut.

- t8800-8965: nach Bruecken (t8596) breitete sich Claiming bis zum Portal aus, Portal-Raumfelder wurden "now yours", t8965 "You have conquered the world portal!" -> Sieg.

## Bugs / Auffaelligkeiten (Details im Log)
- Siegbildschirm: Kopfzeile von look() zeigt "LEVEL VERLOREN", das Fenster sagt "Victory! The world portal is yours." (Widerspruch, mittel; Ende der history).
- Portal-Eroberung: Imps liefen mehrfach zum Portal und kehrten um, ohne Rueckmeldung warum (Gebiet nicht zusammenhaengend). Ein Hinweis wie "not connected to your territory" fehlt (hoch fuer Verstaendlichkeit).
- Fehlende Uebersetzung (EN-Spiel zeigt Deutsch): Meldung "Zisch (Echse) kriecht aus der Feuchte herein."; Status "bewusstlos"; Bibliotheks-Rechtsklick ("Place fuer 5 Gelehrte. Wartet auf einen Warlock..." plus Tippfehler "Place"); Possession-Hinweis "WASD bewegt · Klick auf ein Feld = Interact · Esc beendet".
- Meldung "undefined is carried to bed." (t7270).
- Rechtsklick/Klick liefert im Agentenmodus oft die vorherige Inspect-Meldung (veraltet), nicht die des geklickten Felds.
- Dig-Drag auf bereits markierte Felder entfernt die Marken ("Marks in the area removed") auch bei gemischten Bereichen: man loescht versehentlich eigene Marken, Rueckmeldung widerspruechlich ("3 tile(s) marked" + "removed").
- Bau-Klick ohne Treffer ("No matching tiles") kippt still in den Dig-Modus.
- Raeume mit Mindestgroesse (Library 3x3) lassen sich kleiner platzieren; Hinweis erst per Rechtsklick.
- Imps graben endlos am Diamantfeld und ignorieren Bauauftraege, solange Marken dort stehen.
- Wasser blockiert Claiming; Portal nicht erobert ohne Landverbindung -> fuer Spieler nirgends erklaert.

## Balancing
Sehr leicht: Gold explodiert nach Diamantfeld und Kopfgeldern (150k, nichts zum Ausgeben). Die Verteidigung hielt ohne Fallen. Der Weg zum Portal war die eigentliche Huerde.

## Was Spaß gemacht hat
Wesen ziehen durch Raeume von selbst ein; Heldenwellen sind spannend; Kopfgelder; Zombie aus Leiche; bekehrter Dieb.

## Vorschlaege
Hinweis wie ein Portal erobert wird; Raumbeschreibungen in Baumenue; Ausgabemoeglichkeiten fuer Gold; Banner-Wirkung sichtbarer.

## Bedienung und Verstaendlichkeit
- Start ohne Anleitung: Graben/Imp-Spell/Goldadern musste ich erraten, ging aber schnell. Tooltips der Bauknoepfe fehlen im Agentenmodus (nur Preis); was Library/Tavern/Training bewirken, zeigte erst das Ausprobieren.
- Rechtsklick-Infos sind gut (Raum, Wesen, Gelaende), aber teils deutsch (siehe oben).
- Banner-Spell: Klick auf Feld setzt Sammelpunkt; Kreaturen "rallied". Auf nicht eigenem Boden (Portal) wirkt er nicht sichtbar.
- Possession funktioniert, aber Interact auf das Portal aendert nichts; Eroberung nur durch Imps/Gebiet.
- Hint-Zeile mit Feind-Werten (Food/Gold/Storeroom/Barracks) ist kryptisch.

## Anmerkungen zum Agenten-Modus
- click/tile liefert oft den alten Inspect-Text; zuverlaessig ist nur Rechtsklick mit separatem Aufruf.
- Wesen-IDs doppelt (#8 Skeleton und #8 Imp usw.).
- Map-Fenster scrollt/aendert sich; Koordinatenumrechnung der Kartenzeilen aufwendig (Offset x = 3 + Spaltenindex).
- step(n) mit Zeit nur auf Befehl funktioniert gut.
