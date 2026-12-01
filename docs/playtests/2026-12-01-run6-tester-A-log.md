# Run 6, Tester A (Bibliothek, Forschung, Raeume) - Log

Seed zufaellig, Ort Goldford (River Village), Englisch.

| Tick | Absicht | Aktion | Erwartung | Beobachtung | Befund |
|---|---|---|---|---|---|
| 0 | Gold beschaffen | Gang von Thronsaal zu Goldader (41,1) markiert | Imps graben, Gold kommt | Start mit 0 Gold, 1 Imp; nach ~360 Ticks 100 Gold | ok; Start ohne Gold ist zaeh |
| 360 | schneller graben | Zauber Imp (100) | 2. Imp | 2. Imp, naechster kostet 200 | wie Briefing |
| 360 | Raum fuer Bibliothek | 3x3 bei (46-48,2-4) graben | | Imps graben in ~100 Ticks | ok |
| 680 | Bibliothek | Rechteck 2x2 (46,2)-(47,3) gezogen | 4 Felder, 400 Gold | nur 2 Felder markiert, 200 Gold abgebucht (Gold war 200); Rest wohl nur anteilig bezahlbar | Befund: Bauen zieht nur so viele Felder wie Gold reicht, keine Meldung warum |
| 700 | Weg zu Gold im Sueden | Marken (41,6-8),(38,8-40,8) | | Meldung "imps cannot reach it: marks must touch your ground", wurde aber trotzdem gegraben (Goldader 38,8 geliefert) | Befund: Warnung irrefuehrend/falsch positiv |
| 1330 | Bibliothek pruefen | Rechtsklick (47,2) | Zustand | "Library - still too small, needs at least a 3x3 contiguous area." | gut verstaendlich |
| 1630 | Weg fortsetzen | Marken (35,9),(36,12) | | Imps standen untaetig/ verstaerken Waende; Gang war durch Fluss (x=43) vom eigenen Boden getrennt, Boden dort "ownerless" | Fluss braucht Bruecke; Meldung nannte das nicht |
| 1830 | Bruecke | Buildings>Bridge, Klick (42,4) | | "A bridge belongs on water." (Wasser lag bei x=43) | Karte schwer lesbar, Wasserspalte schief |
| 2130 | Bruecke (43,4) | drag | Imps bauen, erobern Gang | Bruecke steht, Imps erobern Gang | ok |
| 3230 | Verteidigung | nichts (Zeit laeuft) | | Leichen erheben sich als Skelette/Zombies ("Dust rises from a corpse as a skeleton"), kaempfen fuer mich; erste Wellen mit 1 Mann werden abgewehrt | nicht im Briefing erwaehnt, nett |
| 4245 | Imps arbeiten | - | Imps bauen Bibliothek | Beide Imps rennen quer ueber die Karte bis zur Feindburg (4,25) und sterben; spaeter jeder neue Imp ebenfalls (Status "walking"/"fleeing", Fluchtinstinkt). Bauplaetze neben dem Thron bleiben ~6000 Ticks unbebaut | schwerer Befund (Wirtschaftsspirale) |
| 5655 | 0 Imps, 0 Gold | Zauber Imp | Gesperrt wegen Gold | Der erste Imp wird bei 0 Imps kostenlos gewirkt (Notnagel) | nicht dokumentiert, gut |
| 6875 | Lord bewusstlos | - | | "Reserve: 118", Lord steht nach ~100 Ticks wieder mit 59 LP | ok |
| 7775-9500 | Gold | warten | | Gold springt zwischen Tick 7775 und 10295 von 0 auf 18.000 ohne Meldung (Quelle unklar, wohl erobertes Feindlager / Beute) | Abweichung vom Briefing: unerklaerter Goldschub |
| 10295 | Bibliothek fertig | 4 Imps gekauft (600), Bibliothek 3x3 gezogen | | Tick 10342 gebaut; Rechtsklick: "Level 3: Great library (reinforced). 2 Buecherregale ... Wartet auf einen Warlock" (deutsche Textteile im englischen Spiel) | ok, Uebersetzung fehlt |
| 12508 | Eingang erobern | Gang (33..39,4) und Wand (32,4) gegraben | Warlocks kommen | "You have conquered the entrance"; sofort Warlock Ordanus ("Your library has lured a warlock") und Echse (Wasser lockt Echse; Text deutsch) | ok |
| 12549 | Forschung | Warlocks arbeiten selbst | | Idee "Armory!" bei Tick 12549 (am Kettenhemd auf dem Boden 47,4), erforscht 12636; "Bridge!" 12601/12696; "Guard Post!" 12681; "Training Room!" 12708 nach "warriors 1/2" | Abweichung: Raeume (Arena, Graveyard, Tavern, Prison, Chicken Farm ...) liessen sich von Anfang an bauen, kein Freischalten durch Forschung sichtbar |
| 13200 | Arena bauen | 3x3 (45-47,7-9) | Nur wenn erforscht | gebaut ohne Forschung, 500 Gold/Feld | Abweichung |
| 13800 | Friedhof, Taverne | gebaut (8 bzw. 9 Felder) | | gebaut. Rechtsklick zeigt nur den Namen, keinen Zustand | Befund: kein Hinweis, was fehlt |
| 14000 | Gefaengnis | press Prison, drag | | "Not enough metal in store: Prison costs 200 + 1 metal a tile." (kein Eisen, keine Schmelze) | gut verstaendlich, aber Ziel (Schmelze) unklar |
| 14700 | Hunger | - | | Echsen und Warlock "A creature starved"; Hunger 7/100, Energie 0 | Huehnerfarm gebaut 15259 (Hunger geloest) |
| 16895 | Schlafsaal | 8 Felder, dann Reihe 49-52,6 zugebaut | | "level 1 Private bedchamber 1/1 beds" -> "level 3 Great dormitory 4/3 beds" | ok, schoen lesbar |
| 17587 | Hoellenhund | - | | "Nefaria was distracted from work by the hellhound!" | Huehner locken Hoellenhunde, wie im Briefing |
| 12708-22495 | Weitere Funde | warten | | Seit Tick 12708 keine neue Forschung mehr, 10000 Ticks lang | Abbruch |
