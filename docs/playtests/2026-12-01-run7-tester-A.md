# Run 7 - Tester A (Aufbauspieler, Englisch) - Bericht

## Neustart nach Unterbrechung
Der erste Lauf wurde durch das API-Limit unterbrochen; auf Anweisung des Koordinators neuer Server auf 8761 und neues Spiel. Auch dort griff ein Fremdzugriff in meine Sitzung (deutsche Sitzung, Neue Welt, Tick-Spruenge), schon in den Vorlaeufen auf 8761/8771. Ich wich auf Port 9137 aus (Abweichung vom Briefing); dort ungestoert.

## Zusammenfassung
- Ergebnis: **Niederlage bei Tick 4586** (Thronsaal gefallen, 0 Regionen erobert). Gold nie ueber 300, am Ende 100.
- Warum Schluss: Level verloren. Die Wirtschaft kam ab Tick ~1600 nicht mehr voran: nur 2 Imps, keine weiteren Goldadern erreichbar (Wasser trennt), Bibliothek bloss 3 Felder (braucht 3x3 = 900 Gold), also keine Forschung, keine Bruecke, keine Armee ausser 2 Eidechsen.
- Tickzaehlung ca. 4600 Spielticks; Fremdzugriffe kosteten drei Vorlaeufe.

## 1. Imps
Nur 2 Imps (zweiter kostet 100, dritter 200). Sie graben zuerst die markierten Felder, erobern selbststaendig, dann **verstaerken** sie fast endlos Fels ("reinforcing" dominierte die Statusanzeige zwischen Tick 600 und 2800); erst bei "fully reinforced" (Tick 2840) sind sie idle. Aufträge hinter Wasser blieben liegen (4 Felder dauerhaft markiert, Imps idle). Wirkt lebendig am Anfang, spaeter starr; Gold wird nie prioritaer geholt, weil keine Ader erreichbar ist. Imps zogen allein weit hinaus (21,29) und wurden bewusstlos. Ein Hinweis "Imps idle, Aufträge unerreichbar" fehlt.

## 2. Karte und Nebel
65x46, riesig im Vergleich zum Bedarf; Start unten links, Portal 36 Zeilen entfernt. Unerkundetes sieht aus wie Fels, nur Goldadern sichtbar. Fluesse/Wasser (Legende nennt nur ~ Wasser, Rechtsklick unterscheidet Wasser und Lava, Lava braucht Bruecke) zerschneiden die Karte; das Wasser an Ort 0 ist fuer Imps ueberquerbar, aber nicht erobertbar. Grabmarkierungs-Luecken verrieten keine Hoehle; die Hoehle bei (17,44) wurde durch die Imp-Meldung ("hears a hollow") gefunden und gut verstanden. Die Groesse wirkte fuer einen schwachen Start eher entmutigend.

## 3. Raeume und Forschung
| Raum | freigeschaltet | vermutet durch | gebaut | funktioniert |
|---|---|---|---|---|
| Storeroom | von Anfang | - | nein (kein Gold) | - |
| Dormitory | Anfang | - | ja Tick ~1370 (6 Felder, free) | ja, Eidechse schlaeft darin ("carried to bed") |
| Library | Anfang, 100/Feld | - | 3x1 | nein: "still too small, needs 3x3" |
| Chicken Farm | Anfang, 100/Feld | - | nein | - |
Keine Forschung moeglich: Bibliothek zu klein, kein Gold. Weitere Raeume nicht freigeschaltet.

## 4. Meldungen
Texte sind klar ("hears a hollow ... Mark the spot again", "plants its banner at the edge", "Neu im Dungeon: Das Wasser ... hat eine Echse angelockt"). Klick auf ein Meldungssymbol konnte ich im Textmodus nicht pruefen (nicht angeboten).

## 5. Erobern
Nicht erreicht (kein feindlicher Raum im Einflussbereich).

## Bugs und Auffaelligkeiten
1. (hoch, Testumgebung) Fremde Steuerung der Spielserver auf 8761 und 8771 - Spielstand wechselt auf deutsch/"Moorfurt". Schritte: Server starten, ein paar Befehle, look() zeigt anderen Stand. Moeglicher Doppelgaenger-Tester.
2. (mittel) Markierungs-Meldung "imps cannot reach it: marks must touch your ground" erscheint, obwohl ein Feld hinter 1 Wasserfeld doch gegraben wird (21,36 / 18,43); danach nicht mehr. Regel unklar.
3. (mittel) Gesamtes Gold versiegt: nur eine Ader (1 Feld = 100 Gold) erreichbar; Bibliothek 3x3 unbezahlbar - Soft-Lock ohne Hilfe. Startgold 0.
4. (niedrig) Klick auf (18,43) ignoriert, wenn zuvor Fels dort verstaerkt wurde (erst zweiter Klick wirkte).
5. Lord heilt nicht (so gewollt), faellt nach mehreren Einzelangriffen; Imps verstaerken, statt ihm zu helfen.

## Fehlende Uebersetzungen
Keine englischen Luecken im Level gesehen; "Hohenlicht (Hauptstadt des Guten)" und Ortsname "Camelot"/"Alberich's Halls" gemischt; "bewusstlos" blieb im Englischen deutsch ("LP 0/15 bewusstlos").

## Balancing / Spass / Vorschlaege
- Ohne Startgold und mit nur einer erreichbaren Ader ist das Level nicht gewinnbar; Vorschlag: 2-3 Adern in Reichweite oder 300 Startgold, Bibliothek ab 2x2 oder Preis pro Feld senken.
- Feind greift ab Tick ~3400 mit Einzelhelden an, die den Lord abnutzen; ohne Kreaturen unvermeidlich.
- Spass: Anfang (Graben, Hoehle finden) gut; Mitte zaeh (Imps verstaerken stundenlang, nichts zu tun).
- Vorschlag: Hinweis bei idle Imps; Wasser-Regeln in der Legende trennen (Wasser/Lava).
