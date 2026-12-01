# Spieltest Run 6 – Tester B (Bibliothek, Forschung, Raumbau)

## Zusammenfassung
Ergebnis: weder Sieg noch Niederlage; Abbruch bei Tick 17866 (Spielzeit ~104 min), weil seit ~5000 Ticks nichts Neues passiert: Forschung zeigt keinen Fortschritt, Hühnerfarm bleibt leer, Metall/Erz fehlt fuer Gefängnis. Ca. 105 Werkzeugaufrufe. Keine Script-Fehler (errors(): keine).
Ort Moorfurt (Dorf, 4 Wellen). Bis Tick 11400 kein Sieg/keine Niederlage; Lord hält den 1-Feld-Korridor und schlägt Angriffe (7 Mann bei t5840, 4 Mann bei t7140) allein zurück.
Kernbefund: Gebäude-Menü bietet ab Start (fast) alle Räume ohne Forschungssperre an; Hühnerfarm bleibt "Noch keine Hühner", Warlocks verhungern, Forschung zeigt nie eine "Idee"-Meldung oder Freischaltung.

## Tabelle der Räume
| Raum | freigeschaltet bei Tick | wodurch | gebaut | funktioniert? |
|---|---|---|---|---|
| Lagerraum | 0 (frei) | von Anfang an | ja (t~8900) | Ja: "Diamant-Stufe". Gold-Limit trotzdem 2.700/"Lager voll" mehrfach |
| Schlafsaal | 0 | von Anfang an | ja | Ja: "Großer Schlafsaal, 2/2 Betten belegt" |
| Bibliothek | 0 | von Anfang an | ja (t~6400) | Locken Warlocks (2 kamen ~t8200). "Wartet auf einen Warlock..." bleibt trotz schreibendem Warlock; keine Forschungsanzeige |
| Hühnerfarm | 0 | von Anfang an | ja | NEIN: "Noch keine Hühner. 3 Körner liegen aus." (>3000 Ticks) |
| Brücke | 0 | von Anfang an | ja (1 Feld) | Ja |
| Schmelze | 0 | von Anfang an | ja | "Ofen kalt", kein Erz im Level erreichbar |
| Schmiede | 0 | angeboten | nein | - |
| Arena | 0 | angeboten ohne Forschung | ja (t~8900) | Rechtsklick nur "Arena" ohne Zustand; keine Orks bisher |
| Gefängnis | 0 | angeboten | nein | Braucht Metall (0) - nicht baubar ("Nicht genug Metall") |
| Rüstkammer | 0 | angeboten | ja 2x3 (zu klein?) | Rechtsklick nur "Rüstkammer", kein Zustand |
| Taverne | 0 | angeboten ohne Forschung | ja | Rechtsklick nur "Taverne", ungeklärt; kein Huhn für Küche |
| Friedhof | 0 | angeboten ohne Forschung | ja (1x3, zu klein) | Rechtsklick nur "Friedhof"; Leichen werden trotzdem zu Zombies/Skeletten |
| Wachposten | 0 | frei | nein | - |
| Trainingskammer | 0 | angeboten | ja | Ja: lockt Dunkelelfen (t11081, 11264), "training" |
| Tempel | 0 | angeboten | nein | - |
| Fallen und Türen | gesperrt | nie freigeschaltet | - | - |

## Verlauf (Kurz)
- t0-4000: Gold 0, ein Imp; Fluss trennt; Imp verstärkt jede gegrabene Zelle sofort und bleibt idle. Gold kam unerklärt (Imps holen es über das Wasser).
- t5200: 3 weitere Imps. t5840: erster Angriff, Lord gewinnt im Korridor. Bibliothek gebaut, 2 Warlocks kommen.
- t7000+: Brücke, Weg zum Eingang gegraben, Eingang erobert, Imps auf 10 gekauft, Räume gebaut.

## Abweichungen vom Briefing
1. Räume werden nicht durch Forschung freigeschaltet: das Gebäude-Menü bietet ab Tick 0 alle Räume an (nur "Fallen und Türen" ist gesperrt). Taverne, Arena, Friedhof (1x3), Tempel lassen sich bauen, zeigen aber keinen Zustand. Es gab nie eine Freischaltungs-Meldung.
2. Hühnerfarm: nie ein Huhn ("Noch keine Hühner", 8000+ Ticks). Dadurch hungern Warlocks/Echsen, keine Küche/Taverne, keine Gefängnis-Hühner.
3. Zombies/Skelette entstehen aus Leichen schon ab t5550 ohne Friedhof und ohne Erklärung (nur Meldung "Neu im Dungeon").
4. Gold: Lager "voll" bei 2.700 (t5643), dann plötzlich 17.700 (t7751) ohne Erklärung; später wieder um 5.500-6.000 gedeckelt.
5. Angriff mit Banner bei t5840 (7 Mann) lange vor "erste Rekruten" Hinweis (Hinweis sagte erste Rekruten in 955 s am Start, passt grob).

## Bugs
- B1 (hoch): Hühnerfarm bekommt nie Hühner. Schritte: Hühnerfarm 3x3 bauen, 8000 Ticks warten, Rechtsklick. Erwartet: Imps bringen Hühner / sie wachsen. Beobachtet: "Noch keine Hühner. 3 Körner liegen aus. Die Hühner sehen hungrig aus." (Text widerspricht sich). 10 Imps stehen idle.
- B2 (hoch): Warlock #31 blieb ab ca. t10000 bis t17866 im Zustand "writing" ("schreibt ein neues Buch"), hungernd, nie ein Fund/eine Idee-Meldung, Bibliothek zeigt trotzdem "Wartet auf einen Warlock". Forschung nicht sichtbar. Verdacht: Forschungsschleife haengt.
- B3 (mittel): Imps verstärken frisch gegrabene Zellen im markierten Gang sofort wieder; ein Imp bleibt vor der eigenen verstärkten Wand "idle", die Markierung (x) bleibt stehen. Man muss jede Zelle erneut anklicken. Mit 1 Imp sehr zäh (t0-2700).
- B4 (mittel): Startgold 0 und Fluss zwischen Thron und Gold. Brücke kostet 100 - Weg nur, weil Imps über Wasser laufen und ohne Meldung Gold holen. Ein Spieler glaubt an Deadlock ("Nicht genug Gold: Brücke...").
- B5 (niedrig): Abreißen per Ziehen tut nichts (nur Text), Klick reißt 1 Feld ab; "volle Rückerstattung" = 100 Gold/Feld.
- B6 (niedrig): Die Imp-Schaltflaeche erscheint bei Gold 0 als "(gesperrt) Imp 100" - gut. Der Aufpreis steigt jedoch stark (6 Imps = 4.500 Gold); mit 10 Imps stehen die meisten idle.
- B7 (niedrig): Hover-Inspect bleibt in "inspect:" stehen und ueberdeckt Status.

## Verständlichkeit
- Nicht klar, was die Forschung braucht: weder was ein Warlock gerade untersucht, noch wie lange, noch warum nichts kommt. Es gibt keine Fortschrittsanzeige, keine Meldung "Idee", keine Liste freigeschalteter Räume.
- Gut: "noch zu klein, benötigt mindestens 3x3" bei Hühnerfarm; Lockmeldungen ("Trainingskammer hat einen Dunkelelfen angelockt"); Hinweis "Markierung muss an euren Boden grenzen".
- Schlecht: Taverne/Arena/Friedhof/Tempel/Rüstkammer sagen per Rechtsklick nur ihren Namen, daher unklar, ob sie wirken oder zu klein sind.
- Gefängnis braucht Metall, aber der Weg zu Metall (Erz im Level) ist nicht erkennbar; Schmelze "Ofen kalt", Schmiede "Kein Eisen im Lager!".

## Fehlende Übersetzungen
Keine bemerkt (Deutsch eingestellt, durchgehend deutsch). I18N_MISSES nicht geprüft.

## Balancing
- Lord allein hält den 1-Feld-Korridor gegen 7 Helden (zu leicht), Imps sterben dabei.
- Gold sehr plötzlich: erst 0 (zaeh), dann gedeckelt bei 2.700 und 17.700. Lager-Cap nervt (Lagerraum "Diamant-Stufe" half nicht sichtbar).
- Nach dem Aufbau (t8000) nichts mehr zu tun: 10 Imps idle, kein Ziel.

## Spaß
Anfang zäh (1 Imp, Gold 0), Mitte spaßig (Wellen, Zombies aus Leichen, Dunkelelfen/Priester/Succubus kommen), Ende leer weil Forschung/Hühner/Metall blockieren.

## Vorschläge
- Forschung sichtbar machen (Panel: Warlock untersucht X, Fortschritt, Meldung bei Idee/Freischaltung).
- Räume im Menü bis zur Freischaltung grau/gesperrt zeigen.
- Hühnerquelle klar machen (Starthuhn oder Imp-Auftrag) und Text korrigieren.
- Imps nicht frisch gegrabene Gangzellen sofort verstärken lassen, solange Markierungen dahinter liegen.
- Rechtsklick auf jeden Raum immer Zustand/Mindestgröße zeigen.
