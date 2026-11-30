# Playtest Run 5, Tester B (ungeduldig/experimentierfreudig), Moorfurt

## Zusammenfassung
SIEG bei Tick 9280 (Moorfurt, Weltportal erobert). Nebenziel nicht verfolgt. Stillstand von ca. t3200 bis t9060 wegen eines Eroberungs-Bugs (siehe Bugs); danach Workaround, Sieg in 220 Ticks.

## Verlauf (Stichpunkte)
- t0: Start mit 0 Gold, 1 Imp. Eingang per Drag mit Thronsaal verbunden (80 Ticks).
- t~550: erstes Gold (Goldader bei 39,29). 2. Imp 200 Gold, 3. Imp 300 Gold.
- t~1500: Goldadern bei 27/29,36 und 41,34-36 erschlossen; Gold sehr knapp (je 100-300).
- t~1650: Brücke (100/Feld) über 2 Wasserfelder am Weg nach Norden gebaut; Imps verstärken danach erst alle Korridorwände.
- Kreaturen (Echsen, Skelett) kommen von selbst, Wandern/seekingLair.

## Abweichungen vom Briefing
- Hort-Obergrenze 2.700: Gold stieg auf 16.100 (t5980, vermutlich Ritter-Kopfgeld/Diamant), keine Kappung.
- Imps erobern nicht jeden angrenzenden Boden: schon gegrabener, nie eroberter Tunnel (y=12, x27-40) blieb "herrenloses Gebiet".
- Imps holen Diamantengold auch, wenn anderes zu tun ist (7 Imps nur am Diamantfeld, Rest liegt).

## Bugs
1. (hoch, Blocker) Unerobert gebliebener, bereits gegrabener Tunnel wird nie mehr erobert. Schritte: Fels per Drag über 14 Felder Richtung Portal markieren, während Imps fliehen/kämpfen; nach dem Graben bleiben die Felder "herrenloses Gebiet" (,) trotz angrenzendem eigenem Boden und 7 untätigen Imps. Erwartet: Imps erobern. Beobachtet: Imps idle/haulTake, 3000 Ticks Stillstand. Workaround: parallel neuen Tunnel graben (frisch gegrabene Felder werden erobert, danach auch das Portal).
2. (mittel) Imps in Endlosschleife "haulTake" mit herabgefallenem Heldenschwert, ohne Lager: blockieren andere Arbeit; mit Lagerraum löste es sich.
3. (mittel) Banner auf Portal-/ungesehenem Feld wird still abgelehnt (kein Gold weg, keine Meldung); Rückmeldung nach Zauber-Klick zeigt nur Grab-Text.
4. (niedrig) Knöpfe Brücke/Banner/Zauber sind Umschalter; erneutes press schaltet aus, dann markiert drag Fels statt zu bauen.
5. (niedrig) Hortgrenze greift nicht (16.100 Gold).

## Verständlichkeit
- Keine fehlende Übersetzung gesehen (Menü, Zauber, Gebäude, Meldungen deutsch). Rechtsklick-Texte gut.
- Banner-Klick gibt keine Bestätigung.
- Meldung "Markiert, aber die Imps kommen nicht heran" bleibt als inspect-Text stehen, auch wenn später alles klappt.
- Startgold 0: die ersten ~500 Ticks passiert wenig; unklar, dass man erst Gold graben muss.

## Balancing
- Start: 0 Gold, sehr zäh (erstes Gold t~550). Danach Diamantfeld (t~5000) liefert Gold massiv, Imps kosten bald nichts mehr ins Gewicht.
- Gegner (Moorfurt) schwach: einzelne Helden am Portal, ein Ritter St.5 wurde von Skeletten/Zombies auf 6/74 gebracht. Kreaturen kommen schnell von selbst. Das Level ist zu leicht, die Zeit geht in Warten und Graben.

## Spaß
- Gut: Kreaturen strömen von selbst, Kämpfe am Portal sind lesbar. Zäh: Warten auf Imps, Stillstand durch Bug.

## Vorschläge
- Erobern auch für Altfelder prüfen; Rückmeldung bei Zauber-Klicks; Warnung "Banner nicht möglich hier"; Hort-Cap prüfen; Hinweis, wohin Imps ohne Job gehen (Lager bauen).

## Agenten-Modus
- Gut nutzbar. tile() zeigt nach Zaubern/Bau den alten Grab-Status, wodurch Erfolg schwer erkennbar ist (nur über Gold). Karte ohne Koordinatenhilfe; ich nutzte ein kleines Skript, um Spalten zu zählen. Ca. 120 Werkzeugaufrufe.
