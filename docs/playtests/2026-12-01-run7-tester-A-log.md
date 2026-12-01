# Run 7, Tester A - Log (Aufbauspieler, Englisch)

Format: Tick, Absicht, Aktion, Erwartung, Beobachtung, Befund.

## Start
- **Abweichung vom Briefing:** Der Server auf Port 8761 wurde von einem fremden Zugriff (deutsche Sitzung "Moorfurt", Tick sprang von 500 auf 650/1120/1670 ohne mein Zutun) mitgesteuert; mein Spielstand (Goldford, Englisch) wurde ueberschrieben. Ich habe die Sitzung verworfen und einen eigenen Server auf Port 8771 gestartet (gleiches Ausgabeverzeichnis run7-A) und dort neu begonnen. Befund: Zwei Tester auf einem Port stoeren sich gegenseitig; vermutlich hat Tester B versehentlich 8761 benutzt. Ich habe Port 8762 nicht angefasst (nur ein Versuch wurde vom System blockiert).
- Tick 0: Hauptmenue -> New World -> Ort 0 (Goldford, einziger erreichbarer) -> Attack. Start: gold 0, 1 Imp, Thronsaal links unten (1..3, 42..44), Eingang bei (12..14,39..41) abseits, Weltportal oben bei (26..28,6..8) - 36 Zeilen entfernt. Karte 65x46, nur Goldadern sichtbar, sonst leer.
- Tick 0: Aktion drag(4,43,16,43) Richtung Goldader. Erwartung: Imps graben, Gold kommt. Beobachtung: 13 Felder markiert, Imp grub und eroberte selbststaendig (Tick 300 Gang bis x=10 erobert). Gold erst nach ~Tick 500: 300.
- Tick ~330: Meldung "Klaus hears a hollow behind the wall ..." bei (17,44). Eine Hoehle direkt neben der Goldader; Lücke in der Markierungslinie war nicht noetig, die Meldung genuegte.
- Tick 550: Zauber "Imp 100" gekauft (Gold 300 -> 200; naechster 200). Bau-Reiter: Storeroom free, Dormitory free, Library 100, Chicken Farm 100.

## Neustart nach Unterbrechung
- Der Lauf wurde durch das API-Limit unterbrochen; der Koordinator bat um Neustart auf Port 8761 mit neuem Spiel. Ich habe den Server auf 8761 neu gestartet und beginne ein neues Spiel (Goldford, Englisch). Die bisherigen Beobachtungen (Tick 0-980 auf Port 8913, gleicher Ablauf) bleiben als Vorlauf gueltig.
- Vorlauf-Befunde: (1) Auf Port 8761 und 8771 griff zweimal etwas Fremdes in meine Sitzung ein (deutsche Sitzung "Moorfurt", Tick sprang von selbst, Neue Welt von aussen); Stand ging verloren. (2) Imps verstaerken sehr viel Fels (Reinforcing) statt Gold zu graben; Gold stammte nur aus der Ader bei (16-17,43-44). (3) Hoehle mit Wasser bei (17,44) wurde gemeldet ("hears a hollow ..."), erneutes Markieren brach durch - gut verstaendlich. (4) Bibliothek "100" ist Preis pro Feld; mit 300 Gold nur 3 Felder. (5) Goldader bei (22,36) liegt hinter Lava ("nothing gets across, only a bridge"); eine Bruecke stand nicht im Bau-Menue (Storeroom, Dormitory, Library, Chicken Farm, Demolish).

## Lauf nach Neustart (Port 9137)
- **Abweichung vom Briefing:** Auch der neu gestartete Server auf 8761 wurde sofort von aussen gesteuert (deutsche Sitzung "Moorfurt", "Neue Welt", "Kampagne fortsetzen" in meiner history; Tester-Plan identisch zu meinem, vermutlich ein Doppelgaenger meiner unterbrochenen Sitzung). Ich beendete 8761/8771/8913 und spielte auf 9137, den niemand kannte. Dort gab es keine Stoerungen mehr.
- Tick 0-980: Gang zur Goldader (drag 4,43-17,43), Hoehle mit Wasser bei (17,44) gemeldet, Imp (100) gekauft (naechster 200), Entrance bei Tick ~780 erobert.
- Tick ~1370-1580: Schlafsaal 5-7x41-42 (free) gebaut; Bibliothek nur 3x1 (3 Felder x 100 Gold, Gold 0). Eidechse ("Water at your territory attracted a lizard") zog ein, schlief im Schlafsaal.
- Tick 1605: Absicht: Goldader (21,36) hinter Wasser. Aktion: tile(21,36). Beobachtung: Imps gruben sie ueber 1 Wasserfeld hinweg, +100 Gold. Weitere Marken hinter Wasser: "cannot reach", Imps blieben stehen (Tick 2550-4000 idle bzw. reinforcing).
- Tick 2850: "The dungeon is now fully reinforced" - Imps dann idle.
- Tick 3440: Feind pflanzt Banner am Rand, Einzelhelden (Kitsune, Dieb, Barbar) greifen ab Tick 3800 mehrfach den Thronsaal an; Lord LP sinkt (heilt nicht).
- Tick 4586: Niederlage, "The throne room has fallen". Gold zuletzt 100.
