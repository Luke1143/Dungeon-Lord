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

## Tick 2015-3165 - Gold-Flaute
- **Absicht**: Gold sammeln (Diamantfeld bei 25,22 "inexhaustible"). **Beobachtung**: 2 Imps graben 1000+ Ticks am gleichen Fleck, Gold bleibt 100; Lieferweg zum Thronraum ~45 Felder. Untersuchen zeigt "Diamond field - inexhaustible! Imps can mine gold here endlessly" - sehr nuetzlicher Text. Meine eigene Fehlaktion: ein Storeroom-Drag auf falsche Koordinaten markierte 20 Felsen zum Graben (Karten-Spaltenkopf "Spalte 3 bis 55" stimmt nicht mehr, wenn die Karte wachsende Hoehlen zeigt; Koordinaten musste ich per Skript aus Entrance-Position herleiten).
- **Befund**: Agenten-Karte: Spaltenkopf unzuverlaessig/unvollstaendig (Zehnerleiste fehlt). Balancing: erste 3000 Ticks fast ohne Einkommen, 1 Imp ist zu langsam.

## Tick 3165 - Erste Heldenwelle (Kitsune "Astrid")
- Astrid greift den Thron an, Lord kaempft, Astrid wird bewusstlos ("falls asleep from exhaustion"), kommt wieder zu sich, wird schliesslich erschlagen: **"Bounty: 3,000 gold for Astrid"**. Gold 200 -> 3,100. Sehr starker Impuls; ohne Erklaerung ("Bounty") aber verblueffend. Spaeter Mira (Thief) 3,000, Cedric 3,000, Sir Aldric 3,000. Kopfgeld macht das Spiel ploetzlich reich - Balancing-Frage: 3000 pro Dieb ist enorm im Vergleich zu 100 pro Goldader.
- Diebe (Thief) streifen allein durch meinen Dungeon und toeten Imps. Lord steht "guarding" am Thron und hilft nicht.
- **Possession** (Spells > Possession, Klick auf Lord): Klick auf Feld = Lord laeuft dorthin (schnell, ~12 Felder/40 Ticks). Ein Klick auf den Helden schlug nicht erkennbar zu (HP unveraendert). Nach Escape kaempfte der Lord von selbst und erschlug Mira. Im Agenten-Modus ist "Maustaste halten = zuschlagen" nicht abbildbar.
- Befund (moeglicher Bug): Mira (Thief) und mein Lizard standen ~150 Ticks lang auf demselben Feld beide "fighting" ohne HP-Veraenderung.
- Befund (moeglicher Bug): "Clatter" (Skelett, meins) steht "fighting" nahe meinen Imps; Imp "Zick" wurde bei 46,36 erschlagen, kein Held in Sicht. Moeglicherweise Friendly Fire.
- Verlust: Imp Mudda und Krix (Lvl 4) starben. Imps fliehen zu spaet.

## Tick 3700-4500 - Aufbau mit Bounty-Gold
- Training Room (18 Felder), Chicken Farm, Guard Post, Graveyard markiert. Bau startete erst nach ~700 Ticks, weil Imps bei Diamantfeld-Graben/Fliehen blieben. Imp-Zauber kostet 100,200,300... je nach Anzahl Imps (steigend).
- Raumkosten offenbar pro Feld (100/Feld), Gold fiel von 3100 auf 1000 nach Training Room + Chicken Farm.
- Hint-Zeile "Recruit 8/24 in 3 s", "wave 7/24" erst bei Tick 4371 klar: Wellen kommen nach Rekruten-Zaehler.

## Tick 4500-5500 - Armee waechst von allein
- Rekruten (Lizards, Skelette aus Leichen, Zombies, Goblins) erscheinen ohne mein Zutun, aber sie sterben und heilen kaum ("wandering" mit 1-9 LP). Hint: "Recruit 8/24", "wave 7/24" = Heldenzaehler des Dorfes (Portal sammelt Helden, "guarding").
- Gold springt durch Kopfgelder (3000 je Held): 6,700 -> 21,700 -> 46,100 -> 73,100. Gold ist ab Tick ~5000 kein Engpass mehr, aber Ausgeben ist unklar: Raeume haben keine Beschreibung, Bau dauert (Imps fliehen/kaempfen statt zu bauen: 14 Grabmarken + 30 Bau-Felder blieben bis Ende offen).
- Moegliche Bugs: Skelette/Zombies/Goblins stehen alle auf Feld 52,36 "fighting" zusammen mit meinen Imps; mehrere Imps starben dort ohne Held in Sicht ("Zick was slain" bei 46,36 und 52,36).

## Tick 5800-6056 - Sturm auf das Portal mit dem Lord
- Possession: Lord zum Portal geschickt (26,16). Dort Thief (18 LP) + Barbarian (43 LP). Lord (81 LP) verlor 80 LP und verursachte praktisch keinen Schaden (Held-LP 18->14, 43->37), weil Zuschlagen in Possession Maustaste halten braucht (im Agenten-Modus nicht moeglich), und im Auto-Kampf traf er schlecht. Flucht, Lord bewusstlos am Thron (LP 0), erholt sich in ~400 Ticks auf 58.
- Befund: "Lord kaempft wie ein Ei" ist wohl am Agenten-Modus, nicht am Spiel.

## Tick 6956 - Abbruch
- 7000 Ticks erreicht, kein Sieg moeglich in realistischem Zeitfenster (keine Armee, die das Portal erreicht; Lord kann nicht effektiv angreifen; Bau stockt).
