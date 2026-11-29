# Playtest Run 2, Tester A - Log

Spielsprache Englisch, Blindtest, Agenten-Modus (Port 8711).

## Tick 0 - Start
- **Absicht**: neue Welt, Ort waehlen, Angriff.
- **Aktion**: `press("New World")`, `place(0)` (einziger erreichbarer Ort: Goldford, 6 Wellen, "Easy prey"), `press("Attack")`.
- **Erwartung**: Level startet, kurze Erklaerung.
- **Beobachtung**: Level startet bei Tick 0 sofort mit 1 Imp, Dungeon Lord und Thronraum. Ziel: "Conquer the world portal before the heroes take your throne room". Kein Tutorial; Gold 0. Portal ist am anderen Ende der Karte (24,10), Thron bei (52-54,34-36).
- **Befund**: Ziel klar, Weg/erster Schritt nicht erklaert. Rechtsklick-Untersuchen hilft. Beim allerersten Imp-Untersuchen stand "Fluchtinstinkt" auf Deutsch (Passive), kurz darauf Englisch (Uebersetzungs-Fehler beim ersten Aufruf?).

## Tick 0-460 - Graben
- **Absicht**: Gold finden. **Aktion**: Korridor zur Goldader bei (41,36) markiert (drag). **Beobachtung**: Imp gräbt schnell (11 Felder in ~250 Ticks), liefert Gold: 100. Imp "claiming" (beansprucht) den Boden danach.
- **Befund**: Positiv: Graben fuehlt sich direkt an. Ein Gold-Vorkommen gibt nur 100.

## Tick 460-1110 - Raeume bauen
- **Absicht**: Dormitory und Storeroom (beide "free") bauen. **Aktion**: Raum-Knopf druecken, dann drag.
- **Beobachtung**: Drag in Baumodus auf noch nicht ausgegrabenem Fels markiert stattdessen "Graben" (Meldung "Dig mode", "No matching tiles"). Erst wenn der Boden gegraben UND vom Imp beansprucht ("," -> ".") ist, wird Bau markiert. Beim ersten Versuch mit press("Chicken Farm") + Escape + drag war der Modus unklar.
- **Befund**: Verwirrung: Statuszeile sagt nach Raumwahl "Build mode", dann nach Drag wieder "Dig mode" - unklar, ob der Raum ausgewaehlt bleibt. Es fehlt eine Meldung "Boden muss erst beansprucht werden".

## Tick 1115 - Imp-Zauber
- **Aktion**: Spells > "Imp 100", Klick auf Boden. **Beobachtung**: 2. Imp erscheint, Preis springt auf 200. **Befund**: Gut, aber Preisanstieg war vorher nicht sichtbar (Knopf zeigt nach dem Druck "Imp 200").

## Tick 1415-2015
- Die Imps beanspruchen riesige natuerliche Hoehlen weit weg, statt markierte Grab-Aufgaben zu erledigen ("walking"). Zwei Lizards (Slime) erschienen bei Tick ~2000 (Rekruten) ohne Meldung die ich bemerkt haette. Gold stagniert bei 100.
