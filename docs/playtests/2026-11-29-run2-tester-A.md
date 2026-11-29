# Playtest Run 2 - Tester A (methodisch, Englisch)

## Zusammenfassung
- **Ergebnis**: weder Sieg noch Niederlage. Level "Goldford (River Village)" nach **6956 Ticks (~40 min Spielzeit)** abgebrochen. Throne 100 (unangetastet), Gold 73,100, 7 Imps, ca. 10 Kreaturen, Wellenzaehler 10/24+.
- **Warum Schluss**: Zeitlimit; ein Sieg (Weltportal bei 24-26,10 erobern) war nicht in Reichweite: kein koordinierbarer Angriff, Lord im Agenten-Modus nicht kampffaehig, Bau stockt.
- Dateien: Log `docs/playtests/2026-11-29-run2-tester-A-log.md`, history `tests/out/run2-A/history.json`, Bilder `tests/out/run2-A/*.png`.

## Verlauf
1. Weltkarte: nur Goldford erreichbar (6 Wellen, "Easy prey"). Attack.
2. Tick 0-460: Korridor zur Goldader gegraben (100 Gold). Dormitory/Storeroom (gratis) gebaut.
3. Tick 1100-3100: Imp-Zauber (100, 200, 300...), Diamantfeld (endlose Goldquelle) bei 25,22 - extrem langsames Einkommen (weiter Lieferweg).
4. Tick 3165: erster Heldenangriff (Kitsune). Lord erschlaegt sie: Kopfgeld 3,000. Danach Dieb-Kopfgelder. Gold 3k -> 73k.
5. Raeume Training, Chicken Farm, Guard Post, Graveyard, mehr Dormitory markiert; Bau dauert extrem lange.
6. Tick 5800: Lord per Possession zum Portal - verliert, Flucht, bewusstlos. Danach nur noch Zeit abgewartet.

## Bugs / Verdachtsfaelle
1. **Eigene Wesen toeten sich (Verdacht, mittel-hoch)**: Skelett "Clatter" kaempft bei 46-47,36 ohne sichtbaren Helden; Imp "Zick" stirbt dort (Tick ~4197). Spaeter stehen Skelette, Zombies, Goblins und Imp "Zick" alle bei 52,36 "fighting". Mehrere Imp-Tode ohne Held. Siehe history ab Tick ~4200 / ~6400.
2. **Kampf-Stillstand (niedrig-mittel)**: Mira (Thief) und mein Lizard auf demselben Feld 48,31, beide "fighting", ~150 Ticks lang keine LP-Aenderung (Tick 3779-3900).
3. **Bau stockt (mittel, evtl. Balancing/Absicht)**: Bau-Aufgaben bleiben 600+ Ticks unerledigt, weil Imps lieber am Diamantfeld graben oder fliehen; 14 Grabmarken + 30 Baufelder offen bis Ende (Tick 6956).
4. **Uebersetzung (niedrig)**: Imp-Passive "Fluchtinstinkt - weicht Feinden immer aus" erscheint im Rechtsklick-Text beim ersten Aufruf auf Deutsch (Zeile 'Rechtsklick auf ...'), im inspect-Feld englisch. Im Agenten-Text taucht auch "(gesperrt)" und "bewusstlos" auf (Agenten-Ebene, evtl. Absicht).
5. **Rechtsklick im Baumodus (niedrig)**: nach Raumwahl liefert Rechtsklick auf beliebige Felder nur "8 tile(s) marked for Graveyard" statt zu untersuchen; Escape/Overview verlassen den Baumodus nicht. Man kann Wesen so nicht inspizieren.
6. **Rechtsklick auf Held**: Rechtsklick auf Held-Feld (50,34) lieferte "Gold ore - ... (zum Graben markiert)" statt des Helden (Koordinaten von Wesen sind Gleitkomma/gerundet?).
7. **Lord-Kampf unter Possession (Agenten-Modus)**: Klick auf Held schlaegt nicht zu.

## Bedienung und Verstaendlichkeit
- Ziel-Text gut. Kein Hinweis, wie man zu Gold kommt oder was Raeume tun; Raum-Knoepfe zeigen nur Preis, keine Beschreibung/Tooltip (mind. im Text).
- Kosten sind pro Feld (nicht erkennbar vor dem Bauen). Imp-Preis steigt pro Imp - nur nach Druecken sichtbar.
- Boden muss erst beansprucht ("," -> ".") werden, bevor man bauen kann: Meldung fehlt ("No matching tiles in the area" ist nichtssagend). Drag im Baumodus auf Fels markiert stattdessen Graben - ueberraschend.
- Kopfgeld ("Bounty: 3,000 gold for X") wird nirgends erklaert; Kopfgeld nur, wenn der Lord/die Kreaturen toeten. Dass bewusstlose Helden spaeter wieder aufstehen, ist ebenfalls neu.
- "Payday - but nobody achieved anything this round." ist unklar.
- Meldungen sind gut lesbar; "wave 7/24" und "Recruit 8/24 in 3 s" sind kryptisch.

## Balancing
- Start: 1 Imp, 0 Gold, Goldader 100 Gold - die ersten ~3000 Ticks fast ohne Einkommen und ohne Gegner: langweilig/zaeh.
- Kopfgeld 3000 pro Held macht Gold nach dem ersten Kill belanglos (73k am Ende, nichts Sinnvolles zu kaufen). Gegenfrage: Wofuer ist Gold gedacht?
- Helden (Thieves 14-18 LP) toeten Imps (17-27 LP) leicht; Imps verlieren Level-4-Veteranen. Eigene Kreaturen heilen schlecht (LP bleibt 1-9).
- Heldenwellen sehr klein (Thief, Barbarian), das Portal wird nur von 3-4 Helden bewacht - ein Angriff waere machbar, falls Armee steuerbar.

## Was Spaß gemacht hat
- Schnelles Graben, Diamantfeld-Hinweis, "wakes up rested"-Meldungen, Kopfgeld-Ueberraschung, Skelette aus Leichen, Optik (Screenshot gefaellt: lesbare Raeume, Portal-Animation).

## Vorschlaege
- Raumbeschreibungen/Preis pro Feld anzeigen; klare Meldung "Boden zuerst beanspruchen".
- Sammelbefehl/Armee zum Portal senden (z. B. Rallye-Punkt), sonst ist Angriff ungeloest.
- Imps priorisieren Bauauftraege; Lieferweg/Storeroom neben Goldader automatisch vorschlagen.
- Fuer Hilfe: Wesen auf Karte klar auswaehlbar (Rechtsklick auf Wesen).

## Agenten-Modus
- Fehlt: Maus halten (Lord zuschlagen), Auswahl/Befehl einzelner Kreaturen, Kartenspaltenkopf mit Zehnern und korrektem Ursprung (ich musste Koordinaten per Skript aus dem Entrance ableiten), Raumliste mit Zustand, Tooltips mit Beschreibung, aktueller Modus (Bau/Graben/Zauber) klar im Status, Meldungsverlauf nicht abgeschnitten (nur "Neue Meldungen" seit letztem Blick).
- Gut: Zeit steht still, step(n) ist praezise, look() kompakt.
