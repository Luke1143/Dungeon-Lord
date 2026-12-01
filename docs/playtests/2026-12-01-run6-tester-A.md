# Run 6, Tester A - Bericht (Bibliothek, Forschung, Raeume)

## Zusammenfassung
- Level Goldford (River Village), Englisch, Tick 22495, nicht gewonnen/verloren. Abbruch: seit Tick 12708 (10000 Ticks) keine neue Forschung; Werkzeugbudget fast aufgebraucht.
- Bibliothek erst bei Tick 10342 fertig (wegen Wirtschaftsspirale, siehe Bugs). Ab Eingangseroberung (12508) kamen sofort Warlocks, forschten 4 Funde in ~200 Ticks (Armory, Bridge, Guard Post, Training Room), dann Stillstand.
- Gebaut: Bibliothek, Bruecke, Arena, Friedhof, Taverne, Huehnerfarm, Schlafsaal, Wachposten. Nicht moeglich: Gefaengnis (braucht Metall). Nicht gebaut: Schmelze, Schmiede, Ruestkammer, Trainingskammer, Tempel.

## Tabelle der Raeume
| Raum | freigeschaltet bei Tick | wodurch | gebaut | funktioniert? |
|---|---|---|---|---|
| Lagerraum, Schlafsaal, Wachposten | Start (im Menue) | - / Wachposten "Guard Post!" erforscht 12681 | Schlafsaal ja (15259, Level 3), Wachposten ja (~19995) | Schlafsaal ja, Wirkung des Wachpostens nicht beobachtet |
| Bibliothek | Start | - | ja, 10342 (3x3) | ja, lockt Warlocks nach Eingangseroberung; Rechtsklick zeigt Zustand |
| Bruecke | Start; "Bridge!" erforscht 12696 | Nefaria am Bruecken-Feld (43,4) | ja, 2130 | ja |
| Ruestkammer (Armory) | im Menue ab Start | Ordanus, Kettenhemd am Boden (47,4), Tick 12636 | nein | - |
| Trainingskammer | im Menue ab Start | Ordanus, "warriors 1/2" 12672, Tick 12708 | nein | - |
| Arena | im Menue ab Start (nie erforscht) | - | ja, 13548 (3x3) | Wirkung (Orks) nicht beobachtet |
| Friedhof | im Menue ab Start (nie erforscht) | - | ja, ~13900 (8 Felder) | Nicht beobachtet; kein Zustandstext |
| Taverne | im Menue ab Start (nie erforscht) | - | ja, 13876 (9 Felder) | Nicht beobachtet; kein Zustandstext; Kueche/Tische nicht geprueft |
| Gefaengnis | im Menue ab Start | - | nein: "Not enough metal in store" | nicht testbar |
| Huehnerfarm | Start | - | ja, 15259 | ja (Hunger der Warlocks behoben, davor verhungerten Echsen) |
| Schmelze, Schmiede, Tempel | im Menue ab Start | - | nein | nicht getestet |

## Verlauf
0-4200: Gold nur durch Imp-Graben (Start 0 Gold, 1 Imp). 2. Imp bei 360 (100 Gold), Bruecke bei 2130 (Fluss trennt Gang). Ab ~3200 kommen Einzelhelden (Wellen mit 1 Mann); Leichen erheben sich als Skelette/Zombies und verteidigen. 4245: beide Imps laufen bis zur Feindburg und sterben, danach wiederholt sich das. Gold 0, Bibliothek bleibt unfertig. Ab ~7775 unerklaerter Goldschub auf 18.000 (10295). Danach schneller Aufbau, Eingang erobert 12508, Forschung, Raeume, danach Stillstand. Details: Log.

## Abweichungen vom Briefing
1. Raeume sind von Anfang an baubar (Arena, Friedhof, Taverne ... ohne Forschung). Das Briefing sagt, neue Raeume brauchen einen Warlock-Fund. Entweder ist die Freischaltung nicht umgesetzt oder nur in der UI nicht sichtbar; als Spieler sehe ich keinen Unterschied zwischen erforscht/nicht erforscht.
2. Eingang erst per Hand erobern noetig (steht im Briefing), aber das Spiel sagt nirgends, dass Warlocks erst dann kommen. Zwischen Tick 0 und 12508 kam keine Hinweismeldung.
3. Unerklaerter Goldschub 0 -> 18.000 ohne Meldung.
4. Der erste Imp bei 0 Imps ist kostenlos (nicht erwaehnt, sinnvoll).
5. Leichen -> Skelette/Zombies (nicht im Briefing).

## Bugs
- **Imps laufen quer ueber die Karte** (Status walking/fleeing), ueber Hoehlen bis in die Feindburg, und sterben; Bauplaetze neben dem Thron bleiben ~6000 Ticks unbebaut. Schritte: Gang mit Marken im Sueden, Helden im Hoehlensystem; erwartet: Imps bauen die Bauplaetze neben dem Thron; beobachtet: Imps fliehen/irren, jeder neue Imp ebenfalls. Schwere: hoch (Wirtschaftsspirale, Level kaum spielbar ohne Gold).
- Falschmeldung "Marked, but the imps cannot reach it" bei Marken hinter Wasser, die dann doch gegraben wurden. Schwere: niedrig.
- Anzahl der markierten Felder passt nicht: Rechteck 2x2 meldete 2 Felder, 200 Gold; spaeter "9 tile(s) marked for digging" obwohl keine neuen. Schwere: niedrig.
- Rechtsklick (47,3) lieferte "Water" auf einem Landfeld mit Creature darauf; spaeter Gegenstand statt Raum ("Crude Chain Mail"). Schwere: niedrig, Rechtsklick liefert manchmal Gegenstand statt Raum.
- Baumodus bleibt aktiv nach Overview-Taste; erst Escape beendet ihn (Prison-Fehlmeldung beim Graben). Schwere: niedrig.
- Warlocks forschen nach Tick 12708 nichts mehr, obwohl Huehner, Leichen (keine mehr), bewaffnete Kreaturen vorhanden; Ursache unklar. Warlocks wandern zur Feindburg (x16-23,y23-26) und sterben dort.

## Verstaendlichkeit
- Gut: Rechtsklick Bibliothek ("still too small, needs 3x3"), Schlafsaal ("1/1 beds"), Gefaengnis-Meldung (Metall).
- Unklar: was die Forschung braucht (kein Hinweis, welche Funde fehlen), dass der Eingang erobert sein muss, wie man an Metall kommt, warum die Imps nicht bauen. Friedhof/Taverne/Arena geben im Rechtsklick keinen Zustand.

## Fehlende Uebersetzungen (im englischen Spiel deutsch)
- "Moorfuss (Echse) kriecht aus der Feuchte herein." / "Kriech (Echse) ..." (Meldung)
- Bibliothek-Zustand: "2 Buecherregale (room for 3 scholars). Wartet auf einen Warlock oder anderen Gelehrten, der hier forscht."
- Warlock-Rechtsklick: "liebt Wissen und Magie, hasst Handwerksarbeit", "Arbeit: liebt Geistesarbeit - hasst Handwerk", "1 Place frei fuer ein Buch", "Morale 42/100 (angeschlagen)", "Ausstehender Lohn: ... wartet ungeduldig darauf", "ist sehr hungrig und unzufrieden", "treu"
- Schmiede/Raeume: "Lizard" ok.

## Balancing
- Start mit 0 Gold und 1 Imp ist zaeh; Gold nur ueber weit entfernte Adern (hier ~45 Felder), Imps sterben.
- Skelette/Zombies tragen die Verteidigung, der Lord heilt nicht (59/138 dauerhaft).
- Unbewusste Helden wachen wieder auf, ohne Gefaengnis kein Abschluss.

## Spass
Aufbau mit Bibliothek und ersten Warlocks (Ideen in kurzer Folge) macht Spass; der lange Anlauf bis dahin (10000 Ticks) und der Stillstand danach nicht.

## Vorschlaege
- Imps nicht in Feindland oder weit weg schicken, Bauplaetze nahe Thron priorisieren.
- Meldung, wenn Bibliothek steht, aber der Eingang nicht erobert ist.
- Forschungsstatus in der Bibliothek anzeigen (welche Funde fehlen, auch Raeume gesperrt/frei im Menue).
- Rechtsklick auf Friedhof, Taverne, Arena mit Zustandstext.
- Uebersetzungen ergaenzen.
