# Playtest run2, Tester B: Bericht

Spieltest des ersten Levels der Kampagne (Moorfurt, Flussdorf, Ort 0). Blindtest: keine Quellen und keine Doku gelesen. Protokoll: `docs/playtests/2026-11-29-run2-tester-B-log.md`. Verlauf (JSON): `tests/out/run2-B/history.json`. Screenshot: `tests/out/run2-B/010-stand-5910.png`.

## Zusammenfassung
- **Ergebnis:** Kein Sieg, keine Niederlage. Abbruch.
- **Dauer:** 5910 Ticks (ca. 34 Minuten Spielzeit), dazu rund 100 Werkzeugaufrufe.
- **Warum Schluss:** Ein einziger Imp (Krix) war die ganze Zeit die einzige Arbeitskraft. Bis Tick 5910 konnte er Gold (30), einen Lagerraum, einen Schlafsaal und eine Hühnerfarm bauen. Das Weltportal liegt hinter einem Wasserband und mehreren Felsreihen, etwa 25 Felder Graben plus Kämpfe gegen drei bis fünf Helden am Portal. Ich schätze, dafür braucht der Imp mindestens 2000 weitere Ticks. Das Zeitfenster ist damit praktisch aufgebraucht.

## Verlauf
| Tick | Was ich getan habe | Was passiert ist |
|---|---|---|
| 0 | Angriff auf Moorfurt | Gold 0, Erz 0, ein Imp |
| 0 bis 300 | 18 Felder bei x 44 bis 49 markiert | Keine Grabung; der Imp verstärkt erst die Wände am Thronsaal |
| 300 bis 990 | Felder direkt am Thronsaal markiert | Grabung beginnt; Felder werden unbeanspruchter Boden |
| 1190 bis 1590 | Eingang bei 49,30 erobert | Meldung "Ihr habt den Eingang erobert" |
| 1590 bis 1690 | Lagerraum vorgemerkt | Lagerraum fertig bei 1648; Erz 3 |
| 2040 bis 2740 | Golderz bei 41,36 markiert | Gold 100 bei Tick 2740 (zweiter Versuch, der erste blieb liegen) |
| 2740 bis 3160 | Schlafsaal vorgemerkt | Fertig erst um Tick 3900 |
| 3910 bis 4210 | Hühnerfarm vorgemerkt | Fertig bei 3928; Gold danach 0 |
| 4210 bis 4910 | Abwarten | Belagerung des Thronsaals, Helden erschlagen (Kopfgeld), Skelette aus Leichen |
| 4910 bis 5910 | Abwarten, Imp gräbt Richtung Westen | Gold 30 (Anzeige "30.000"), kein Portal in Sicht |

## Bugs
1. **Markierte Felder ohne Anschluss werden stillschweigend ignoriert** (Schwere: hoch). Schritte: Feld 44,33 bis 49,35 markieren, 600 Ticks warten. Erwartet: Der Imp gräbt die Felder, oder das Spiel sagt, dass sie nicht erreichbar sind. Beobachtet: Keine Grabung, keine Meldung, das Statusfeld zählt die Felder als "markiert". Das gilt auch für Felder, die nur diagonal an den eigenen Boden grenzen (43,36 an 44,35).
2. **Gold-Anzeige mit Tausenderpunkt bei kleinen Werten** (Schwere: mittel). Bei 24 Gold steht "gold 24.000", bei 30 steht "gold 30.000" (Werte-Zeile und Seitenleiste). Bei 100 steht "gold 100". Das Kopfgeld wird genauso angezeigt ("6.000 Gold für Mira"). Ich konnte nicht sicher sagen, wie viel Gold ich wirklich habe.
3. **Werte-Zeile verliert "throne" und "lord"** (Schwere: hoch). Ab etwa Tick 4810, während der Belagerung, zeigt die Werte-Zeile nur noch gold, ore, iron, imps. Der Thronsaal-Wert und die Lebenspunkte des Lords stehen dann nirgends im Kopf. Ich konnte den Stand der Belagerung nicht lesen.
4. **"Lager ist voll" bei fast leerem Lager** (Schwere: mittel). Bei t1637 und t1655 kommt "Euer Lager ist voll - Erz kann nicht mehr eingelagert werden!", obwohl nur 3 Erz da sind und noch kein Lagerraum existiert. Die Meldung ist irreführend.
5. **Echsen verlieren Lebenspunkte ohne Grund** (Schwere: mittel). Zwei Echsen fielen von 29 auf 9 LP, ohne dass ich eine Gegnerin oder eine Ursache im Spiel sehe. Vermutlich Wasser oder Hunger, aber das Spiel sagt es nicht.
6. **Rechtsklick auf ein markiertes Feld zeigt keine Kreatur** (Schwere: gering). Auf einem Feld mit Markierung kommt nur "zum Graben markiert", die Kreatur darauf wird nicht genannt. Rechtsklick auf den Dungeon Lord selbst liefert nichts (Schwere: gering).
7. **Der Imp läuft zwischen Aufträgen hin und her** (Schwere: hoch, Balancing). Er wechselt zwischen Graben, Erobern ("claiming"), Gehen ("walking") und Verstärken ("reinforcing"), oft weit weg vom Auftrag. Bauaufträge warten dadurch 500 bis 1000 Ticks.
8. **Die Helden-Kopfgelder wirken unerklärt** (Schwere: gering). "Elowen wurde erschlagen. Kopfgeld: 3.000 Gold für Elowen." Danach kommt sie wieder ("kommt wieder zu sich"). Ich verstehe nicht, ob ich Gold bekomme und wann.

## Bedienung und Verständlichkeit
- Der Start ist schnell gefunden: Sprache, Neue Welt, Ort, Angreifen. Die Ortsbeschreibung (Befestigung, Nachschub, Nebenziel) ist gut zu lesen.
- Das Ziel "Erobert das Weltportal" ist klar, der Weg dorthin nicht. Es fehlt jeder Hinweis, wie weit das Portal weg ist und welche Felder ich graben muss.
- Der Grab-Modus funktioniert, die Markierungen sind gut sichtbar (x). Die Schwäche ist das Fehlen von Rückmeldung (siehe Bug 1).
- Die Gebäudeliste zeigt Preise ("Bibliothek 100"), aber keine Beschreibung. Bei der Hühnerfarm wusste ich nicht, was sie tut.
- Den Button "Übersicht" habe ich ausprobiert; er ändert im Hauptbild nichts Sichtbares.
- Übersetzung: Alle Texte, die ich gelesen habe, waren auf Deutsch. Ich konnte nicht prüfen, ob es im Englischen Lücken gibt (nicht mein Auftrag).
- Der Screenshot wirkt stimmig: Karte, Seitenleiste und Knöpfe sind klar getrennt. Die Überschrift "PAUSE" liegt über dem Titel.

## Balancing
- Ein Imp ist zu wenig. Ohne Gold keine Imps, und ich habe keinen Weg gesehen, mehr zu bekommen. Die Hühnerfarm produziert laut Menü offenbar Nahrung, nicht Imps.
- Gold kommt spät und knapp (erste 100 erst nach 2740 Ticks).
- Die Helden kommen zu früh an den Thronsaal; die Belagerung beginnt bei Tick ~4300.
- Die Startwerte (Befestigung 1.5, Nachschub 4, Ausbildung 3) wirken für Neulinge zu hoch, zumindest mit einem Imp.

## Was Spaß gemacht hat
- Das Graben und die Tunnel, die langsam entstehen.
- Skelette und Zombies, die sich aus gefallenen Helden erheben. Die Idee ist gut; ich habe nicht verstanden, dass es passiert, bis es passierte.
- Die Echsen, die aus dem eroberten Eingang kommen.
- Die Optik der Karte, vor allem der Wasserbereich und die verstärkten Wände.

## Vorschläge
1. Markierungen, die nicht erreichbar sind, rot einfärben oder mit einer Meldung versehen ("kein Weg zum Graben").
2. Gold-Anzeige einheitlich formatieren (keine Tausenderpunkte bei kleinen Zahlen, bei Kopfgeld prüfen).
3. Werte-Zeile immer "throne" und "lord" zeigen, auch während der Belagerung.
4. Lagerstatus nur melden, wenn er wirklich voll ist; sonst "kein Lagerraum".
5. Der Imp sollte die Aufgaben in fester Reihenfolge abarbeiten (Bauen vor Verstärken) oder die Reihenfolge anzeigen.
6. Gebäude mit einer Zeile Nutzen versehen (Hühnerfarm, Schlafsaal).
7. Ein zweiter Imp sollte früh möglich sein, z. B. über die Hühnerfarm oder den Schlafsaal, damit der Start nicht von einem Tier abhängt.

## Anmerkungen zum Agenten-Modus
- Das Werkzeug ist klar: look(), step(), tile(x,y,"right") und press() reichen für den Anfang.
- Die Kartenzeile hat einen Versatz: Ich musste Spalten mit tile() prüfen, weil die Zeichen nicht immer die echte x-Koordinate treffen (z. B. "x" bei 49 statt 44). Das erschwert die Planung.
- Bei tile(...,"right") auf markierte Felder wird die Markierung statt des Inhalts angezeigt. Das verdeckt, was darunter liegt.
- `history()` lief sauber. `errors()` meldete "keine Fehler" während des ganzen Laufs.
- Der Server lief stabil über alle Aufrufe. Beendet mit `quit`.
