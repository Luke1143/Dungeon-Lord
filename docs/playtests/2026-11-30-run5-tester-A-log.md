# Log Run 5, Tester A (Goldford River Village)

Format: Tick, Absicht, Aktion, Erwartung, Beobachtung, Befund.

## T0
- Absicht: Level starten. Aktion: New World, place(0), Attack. Beobachtung: Ortsbeschreibung und Heldenwerte nennen "6 waves ... +1 heroes per wave". Befund: **Abweichung vom Briefing** (Briefing: Gegner schicken keine Wellen, nur Späher und Banner-Angriff); Anzeige "6 waves (fortification 4.5 ...)" wirkt widersprüchlich, vermutlich ein Sprach-Relikt für Burg-Stärke. HUD "wave –".
- Start: gold 0, 1 Imp, Lord 135 LP, Thron 52-54,34-36, Eingang 47-49,30-32, Portal 23-25,10-12 (weit weg im Nordwesten). Meldungen "The enemies build: Storeroom/Barracks".

## T0-T180
- Absicht: Gold holen. Aktion: drag(51,36,42,36) Richtung Goldader 41,36, drag zum Eingang. Beobachtung: Imp graben ok. Hinweis in der Zeile "hint": "The province reacts to you: first recruits in 955 s... Food 3 · Gold 700 · Storeroom 4 · Barracks 6" – unklar, wessen Werte (Gegner-Provinz). Befund: Verständlichkeit gering.

## T229 / T671
- Beobachtung: Meldung "Cave discovered: you broke into a hollow with water. @19,11" und "@6,12" – weit weg von all meinen Grabungen (ich grub bei x 41-52). Befund: Meldung mit unplausibler Position oder Gegner-/Imp-Aktion nahe Portal? Unklar (möglicherweise Bug: Meldungsort).

## T580
- Gold 100 -> Zauber Imp (Knopf "Imp 100", danach "Imp 200"). Beobachtung: Knopfname nach Druck ändert sich, press-Ausgabe zeigt "Imp 200". Ok. Zweiter Imp kostet 200 = Briefing.

## T880
- Eingang erobert (t820). Gold 200. Goldader 41,36 und mehrere erreicht.

## T880-T1480
- Beobachtung: Meldungen "Cave discovered: you broke into a hollow with water. @4,33" und "Elowen has reached level 2! @4,33": Elowen ist ein gegnerischer Handwerker (später als "Elowen (Workers)" in Sicht). Befund: Ich bekomme Meldungen über Höhlenfunde und Stufenaufstiege der Gegner an Orten weit außerhalb meiner Sicht (Sichtbarkeits-Leck bzw. verwirrende Meldungen; Briefing: "alles sichtbar in der Welt", aber nicht über Fernmeldungen). Bei mir erwartete ich nur eigene Funde.
- T1180: Hinweis beim Markieren von (40,29)/(28,35): "Marked, but the imps cannot reach it: the marks must touch your ground" – verständlich, wie Briefing.
- T1303/T2178: Meldung "Glibber (Echse) kriecht aus der Feuchte herein." / "Schuppe (Echse) ..." erscheint auf Deutsch trotz Sprache English. Befund: **fehlende Übersetzung**. Dieselbe Kreatur heißt in der Liste "Slime (Lizard)"/"Scale (Lizard)".
- T1580: "Your storeroom is full — Ore can no longer be stored! @52,34" bei nur 4 Erz und noch ohne Lagerraum (Lagerraum erst T1628 fertig). Befund: unklare Meldung (Thronsaal speichert wohl kein Erz).

## T1480-T1700
- Absicht: Schlafsaal und Lagerraum. Aktion: Buildings, "Dormitory" (kostet "free"), drag 41,33-43,35. Erwartung: Fliegen. Beobachtung: Raum fertig t1628, Fliege kam t1606 mit Meldung "Your dormitory has lured a fly". Wie Briefing. Rechtsklick: "Dormitory — level 2: Dormitory. 1/1 beds taken" (3x3 = 1 Bett?), "Storeroom ... Money-bag level (at least 3×3)".
- Befund: Kosten "Dormitory free"/"Storeroom free", sonst "100" pro Feld.

## T1700-T2400
- Aktion: Korridor Richtung Adern (23-25,23). Beobachtung: t1850/2114/2290 "You have uncovered a diamond field — an inexhaustible source of gold!" Gold von 400 auf 1500 in 300 Ticks. Befund: Diamantfeld ist sehr stark (ca. 1100 Gold je 300 Ticks, also 3-4 Gold pro Tick); das Level hat dadurch praktisch kein Geldproblem, sobald es freigelegt ist. Balancing-Hinweis.
- Imps gekauft: 300, 400 (Preis steigt um 100 pro Imp), jetzt 5.

## T2580-T3180
- Gold 1900: Arena (3x3, 900) und Chicken Farm (3x3, nur 8 Felder markiert, Wasser?) gebaut. Kosten werden sofort beim Markieren abgezogen (Gold 1900 -> 200). Befund: verständlich, aber nicht angekündigt.
- Library + Training Room gebaut (je 900). Beobachtung: Warlocks kommen (Ashkarion, Morvane, Malachar, Thessaly), Dunkelelf. t3036 "Ashkarion has an idea: Bridge!", t3124 "New knowledge researched: Bridge!" Das passt zum Briefing. Befund: Meldung "Nyx (Dunkelelf) tritt aus dem Schatten..." untranslated.
- Legende: "H" ist doppelt belegt (Held sichtbar und Chicken Farm). Im Textmodus verwirrend.

## T3280-T4200 (Raumbau, Modi)
- Absicht: Chicken Farm und Training Room auf 3x3 bringen (je 8 statt 9 Felder, eine Fels-Zelle). Aktion: Räume auf Fels gezogen. Erwartung: Imps graben und bauen. Beobachtung: Raum bleibt "still too small, needs at least a 3×3 contiguous area" (Rechtsklick). Meldung "Nothing can be built on rock: dig first". Befund: Wenn der Raum-Rahmen Fels enthält, wird teils nur 8 Felder gebaut und die Felsmarkierung verschwindet. Ich fand das erst nach vielen Ticks heraus. Hinweis (Rechtsklick auf Raum) ist gut, aber der Grund (Fels, nicht gegraben) wird nicht genannt. Verständlichkeit mittel.
- Beobachtung: Nach einer Markierung (Drag) im Bau-Modus fällt das Spiel in den Dig-Modus zurück; ein zweiter Drag markiert dann nur zum Graben. Wiederholtes Drücken von "Bridge" schaltet den Modus um. Befund: Modus-Verhalten schwer nachvollziehbar (Textmodus: Knopf "Toggle: Dig / Inspect" nur im Dig-Modus sichtbar).
- Beobachtung: Rechtsklick im Bau-Modus auf eine Brückenzelle löscht Markierungen ("Marks in the area removed.") statt zu inspizieren. Befund: Abweichung vom Briefing ("Rechtsklick zeigt Zustand").
- Ziehen über Fläche, in der nur das erste Feld markierbar ist (Brücke: nur Randfeld angrenzend an eigenen Boden/Brücke), markiert nur 1 Feld. Brücke wird in Etappen gebaut; jede Etappe braucht neue Markierung. Befund: sehr zäh (ca. 1 Feld pro 200-300 Ticks), kein Hinweis, dass man nachmarkieren muss.

## T3630-T4500 (Gold, Lager)
- Gold 4200-4500 steht lange still, obwohl Imps weiter Diamanten graben: Lagerkapazität erschöpft (Thron 2700 + Lager). Keine Meldung "Lager voll" für Gold (nur für Erz). Befund: Verschwendung unbemerkt.
- Imps graben Diamanten sehr prioritär (die erste Markierung der Diamanten blockiert Rauminfrastruktur-Graben; erst nach Entfernen der Markierung wurden meine Räume gegraben). Briefing sagt "Imps graben es nur, wenn sonst nichts zu tun ist". Abweichung vom Briefing (vermutet): Aufträge für Fels (Raumbau) wurden ca. 400 Ticks nicht ausgeführt, solange das Diamantfeld markiert war.
- Diamantfeld (24,23) wird nie "ausgegraben" (bleibt markiert) und wird nie Boden: Brücke kann daran nicht anschließen. Verständlich, aber ungünstig platziert (Diamant liegt exakt an der einzigen Bruecken-Route Richtung Portal).

## T4560-T5200 (Kampf, Wellen)
- HUD: ab ca. T4800 "wave 9/24" und Hint "Recruit 11/24 in 45 s": "wave" im HUD ist die Rekrutenzahl der Gegner-Burg, nicht eine Welle. Abweichung vom Briefing (keine Wellen) nur im Namen "wave". Verwirrend.
- Meine Kreaturen (Warlocks, Dunkelelfen, Echsen, Skelette, Zombies) laufen eigenständig zum Weltportal (22,11), kämpfen dort und sterben/werden bewusstlos. Meldungen "Torvald collapses unconscious", "Hilda was slain". Zombies/Skelette entstehen aus Leichen ("Rattles rises from a corpse as a skeleton") ohne Friedhof. Befund: nicht im Briefing erwähnt, aber nachvollziehbar. Unklar, warum sie ohne Banner angreifen.
- Rechtsklick-Texte auf Kreaturen/Räume sind teilweise Deutsch-Englisch-Mischung (Ashkarion: "liebt Wissen und Magie, hasst Handwerksarbeit", "Arbeit: liebt Geistesarbeit", "treu", "kampfeslustig", "Place frei für ein Buch"; Chicken Farm: "Noch keine Hühner. 0 Körner liegen aus."; Bibliothek: "6 Bücherregale ... Wartet auf einen Warlock"; Beetle: "dicke Chitinpanzerung, dafür langsam. Meidet Wasser."). Befund: fehlende Übersetzungen.

## T7000-T7900 (Angriff auf Brücke)
- Helden Elowen (Kitsune) und Gunnar (Barbarian) kommen am Brückenkopf (21,22) an, werden von meinen Kreaturen bewusstlos geschlagen. Gut. Es kamen keine "Heldenwellen", wie im Briefing.
- Brücke West (18-20,22), Brücke Mitte (21-23,22) fertig; (24,22) in Arbeit. Ziel (24,21) dann (24,20) Höhlenboden, Tunnel x=24 bis Portal.

## T8080-T9710 (Brücke fertig, Eroberung geht nicht)
- Absicht: Gebiet über die Brücke bis zum Portal ausdehnen. Aktion: Brücke (18-20,22), (22-24,22), (24,21) gebaut (zusätzlich ungewollt (23,21),(25,21)). Erwartung (Briefing): Imps erobern den Höhlenboden (24,13-20) hinter der Brücke und dann die Portalfelder. Beobachtung: ca. 1600 Ticks lang keine Eroberung, obwohl 10 Imps (davon 6 zugekauft für 500-1000 Gold) meist "idle"/"walking" waren. Rechtsklick auf (24,13..20): "Cave floor — ownerless land." Mit Besessenheit (Krix) bis (24,16) gelaufen, Klick auf angrenzende Felder = nur Laufen, kein Erobern. Markierung zum Graben neben der Brücke wird dagegen akzeptiert (Brücke zählt dort als Boden). Befund: **blockierender Bug (vermutet)**: Gebiet setzt sich über die Brücke nicht fort; Sieg unmöglich.
- Gold 22.800 nach T8430 (Meldung "The enemy's reinforcements are exhausted. Conquer the world portal now!", Rekruten 24/24, 4 Helden beim Angriff, darunter The Knight). Wohl Kopfgeld und Beute. Nach Imp-Kauf 18.900.
- Sonstiges: Meldungstext "An imp has safely stored 'Schriftrolle: Whirlwind' in the library." (gemischt), "Snik (Goblin) ist hereingeschlichen, das Gold im Lager riecht gut." (nicht übersetzt). Spiel stand im Bau-Modus fest (Bridge), Klicks im Dig-Modus wurden abgewiesen, bis "Buildings" + erneut "Bridge" gedrückt wurde (Umschalten).
- Abbruch: etwa 135 Werkzeugaufrufe, Tick 9710, kein Weg zur Eroberung. Keine Fehler in errors().
