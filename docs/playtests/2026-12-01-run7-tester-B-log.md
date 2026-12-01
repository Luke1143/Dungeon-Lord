# Log Run 7, Tester B (ungeduldig, experimentierfreudig)

| Tick | Absicht | Aktion | Erwartung | Beobachtung | Befund |
|---|---|---|---|---|---|
| 0 | Start | Sprache Deutsch, Neue Welt, Moorfurt (einziger erreichbarer Ort), Angreifen | Level startet | Start mit 0 Gold, 1 Imp, Portal oben bei (26-28,6-8), Thron unten links, Karte 65x46 | Startgold 0: Imps muessen erst Gold graben |
| 0 | Gold erreichen | Ziehen (4,43)-(15,43) Richtung Goldader bei x16 | Imp graebt | 12 Felder markiert, Imp grabt ab Tick ~30 | ok |

## Neustart nach Unterbrechung
Erster Lauf (bis ca. Tick 2190): Moorfurt; 3 Imps, Schlafsaal gebaut, Goldadern in Reichweite aufgebraucht (ca. 800 Gold insgesamt), Bibliothek 2x2 ("noch zu klein, benoetigt mindestens 3x3"), Wasserstreifen bei x=19 (y28-44) versperrt den Weg nach Osten/Norden, Brueckenbau gesperrt. Dabei wurden meine Befehle auf Port 8762 mehrfach von fremden Befehlen (Tester A, englische Namen, anderer Spielstand) ueberlagert; der Server wurde spaeter beendet. Das Spiel selbst ist dafuer nicht verantwortlich (Testumgebung), kostete aber den Spielstand. Neuer Lauf ab Tick 0 mit neuem Server.
Befund aus Lauf 1: Imp-Kaufknopf zeigte "Imp 100", abgebucht wurden 200 (zweiter Imp). Imps verbrachten sehr viel Zeit mit "reinforcing" statt markierte Felder zu graben.

| ~0-1530 (Lauf 2) | Neustart, Gold sammeln | Korridor, Goldadern, 2. Imp (200), Wasser/Lava inspiziert | Brueckenweg finden | Wasser bei x=19 "verlangsamt" Kreaturen, ist aber nicht erobertrbar; Lava "nur eine Bruecke". Gold nur 400 uebrig, Bibliothek 3x3 = 900 | Wirtschaft reicht nicht fuer Bibliothek -> keine Bruecke |
| 1280, 1580->1730 | Weiterspielen | look() ohne eigene Aktion, 20 s Pause | Tick bleibt stehen (Zeit laeuft nur bei step) | Tick stieg von 1580 auf 1730, Zustand englisch, fremde Befehle (Dormitory, Library) in history() | Abweichung vom Briefing/Setup: ein anderer Spieler steuert meinen Server auf Port 8762 (zweimal). Lauf nicht mehr sauber spielbar. |
