# Playtest Run 7, Tester B

## Neustart nach Unterbrechung
Lauf 1 (bis ca. Tick 2190) ging verloren: Befehle anderer Tester landeten auf meinem Port, dann wurde der Server beendet. Neustart mit neuem Spiel (Moorfurt, gleiche Welt). Erkenntnisse aus Lauf 1: Start 0 Gold, nur 4-5 Goldfelder in Reichweite (ca. 800 Gold), Bibliothek braucht 3x3 (900 Gold), Wasser bei x=19 blockiert Ausbau, Bruecke gesperrt; Imp-Knopf-Preis (100) weicht von Abbuchung (200) ab; Imps reinforcen viel statt zu graben.

(Weitere Abschnitte folgen.)

## Zusammenfassung
- Ergebnis: weder Sieg noch Niederlage; Abbruch bei ca. Tick 1700 (Lauf 2), Lauf 1 bei ca. Tick 2190.
- Grund 1 (Testumgebung): Auf Port 8762 gaben zweimal fremde Befehle (englische Namen, anderer Spielstand, Tick lief ohne mein step weiter) in meine Sitzung hinein; history.json (tests/out/run7-B/history.json) zeigt die Mischung. Sauberes Weiterspielen unmoeglich.
- Grund 2 (Spielfluss, in beiden Laeufen gleich): Moorfurt ist wirtschaftlich blockiert. Start 0 Gold, nur ca. 5 Goldfelder erreichbar (ca. 600-800 Gold gesamt). Ein Wasserstreifen (x=19, y28-44) und ein Wassersee (y28-31) trennen das Gebiet vom Rest, Lava im Osten. Erobern geht ueber Wasser nicht, Fallen/Tueren inkl. Bruecke gesperrt. Bruecke braeuchte Bibliothek (3x3 = 900 Gold, Warlock-Forschung). Reichte nie fuer 900 Gold, wenn man auch Imps kauft.

## Schwerpunkte
1. Sieg: nicht erreicht; Portal bei (26-28,6-8) liegt 35 Zeilen noerdlich hinter See. Aufhalter: Gold und Wasser.
2. Imps: verbringen sehr viel Zeit mit "reinforcing" (Verstaerken) statt markierte Felder zu graben oder Gold zu holen; mehrfach "idle" ohne erreichbare Aufgabe. Ein Imp ging weit in Hoehlen (z.B. 19,31). Imp-Knopf zeigte 100, zweiter Imp kostete 200 (Label hinkt oder nicht erklaert).
3. Abreissen: nicht getestet (Server-Konflikt).
4. Gefaengnis/Taverne: nicht erreicht.
5. Nebel: Markierung (17,44) enthuellte eine Wasserhoehle ("Hoehle entdeckt"); Imps melden Hohlraeume ("hoert Hohlraum... Markiert erneut") - gut verstaendlich. Echsen kommen durch Wasser ("Das Wasser an eurem Gebiet hat eine Echse angelockt").

## Raeume
| Raum | frei bei | wodurch | gebaut | funktioniert? |
|---|---|---|---|---|
| Lagerraum | Start | - | nein | - |
| Schlafsaal | Start | - | ja (Lauf 1) | ja, Stufe "Grosser Schlafsaal", Fliege kam |
| Bibliothek | Start (100/Feld) | - | 2x2 | nein: "braucht mindestens 3x3" |
| Huehnerfarm | Start | - | nein | - |

## Bugs / Verstaendlichkeit / Balancing
- Balancing (hoch): Startgold 0 und 900 Gold fuer die Pflichtbibliothek bei ca. 600-800 erreichbarem Gold: Level in meiner Reihenfolge nicht loesbar. Vorschlag: Goldader am Start mehr, oder Bibliothek mit 2x3 nutzbar, oder 1 kleiner Weg ueber Wasser.
- Verstaendlichkeit: Wasser "verlangsamt" Kreaturen, kann aber nicht erobert werden; fuer Neulinge unklar, dass nur eine Bruecke hilft und diese aus Forschung kommt.
- Spaß: Anfang zaeh (lange Wartezeiten ohne Gold).
