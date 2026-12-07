# Dungeon Lord — Design

Dieses Dokument beschreibt das ganze Spiel: was es sein soll, wie es heute gebaut ist und was als Nächstes kommt. Es ist **die eine Wahrheit** des Projekts. Im Dezember 2026 wurden alle früheren Entwürfe hier zusammengeführt (das Gesamtdesign, das Regelwerk „GODHAND“, Kreaturen, Klassen, Fähigkeiten, Vorlieben, Kampfverhalten, Waffen, Kampagne, Ludus, Gaben, Oberfläche, Balancing, Code-Review und die Entwicklungsnotizen). Wo sie sich widersprachen, gilt hier der Stand des Codes und die jüngste Entscheidung des Nutzers. Die alten Fassungen stehen in der Git-Geschichte.

**Wie das Dokument gepflegt wird**

- Wer am Spiel etwas ändert, das eine Regel, eine Zahl oder einen Plan in diesem Dokument berührt, ändert das Dokument im selben Commit. Was nicht mehr stimmt, wird berichtigt oder als früherer Stand markiert, nicht stehen gelassen.
- Widerspricht der Text dem Code, gilt der Code, bis der Nutzer anders entscheidet; der Text wird nachgezogen.
- Jede Regel steht an genau einer Stelle. Andere Stellen verweisen mit „Abschnitt N.M“ oder „Kapitel N“ dorthin; `tests/docs.js` prüft, dass jeder Verweis ein Ziel hat.
- Die Liste der Arten (Abschnitt 6.2) mit ihren Attributen, die geplanten Klassen mit ihren Rollen und die Vorlieben je Art prüft `tests/creature-docs.js` gegen den Code und gegeneinander.
- Es gibt kein eigenes Tagebuch mehr: Was gebaut wurde, steht bei der Regel, die es betrifft; was als Nächstes kommt, in der Roadmap (Kapitel 2).
- Kapitel und Abschnitte sind nummeriert, und das Inhaltsverzeichnis listet sie. Ein neuer Abschnitt kommt ans Ende seines Kapitels, damit sich keine Nummern verschieben; wird doch einer eingefügt oder gestrichen, werden die Verweise im Text und das Inhaltsverzeichnis nachgezogen. Code-Kommentare verweisen mit dem Titel statt der Nummer, zum Beispiel `docs/design.md, "Die Vault"`. `tests/docs.js` prüft die Nummern, das Inhaltsverzeichnis und dass jeder Titel seinen Abschnitt findet.

**Markierungen**

- **Im Spiel**, *(im Spiel)*, *Heute:* — so ist es gebaut.
- *(Entwurf)*, *(geplant)* — entschieden oder ausgearbeitet, aber noch nicht gebaut.
- *(Vorschlag)*, *Vorschlag von Claude* — eine Annahme, noch nicht entschieden.
- *(offen)*, **Offen:** — noch keine Antwort.
- *(Nutzer, Monat Jahr)* — eine Entscheidung oder ein Wunsch des Nutzers. Der **Nutzer** ist der, der das Spiel entwirft; der **Spieler** ist der, der es spielt.

**Neben diesem Dokument**

- `CLAUDE.md`: die Arbeitsregeln für Claude, kurz; die Einzelheiten stehen hier.
- `tests/README.md`: was jeder Test prüft.
- `docs/playtests/`: Berichte und Mitschriften von Spieltests mit Agenten und die Anleitung für die Tester (`briefing.md`). Rohmaterial, kein Entwurf: Was daraus folgt, steht hier.
- `docs/img/`: Vergleichsbilder zu Bildeffekten und Relief (Abschnitt 11.4).
- `docs/sprite-muster.html`: die Muster der alten Pixel-Sprites (Abschnitt 11.1).

**Inhalt**

- **1. Vision und Grundsätze**
  - 1.1 Grundsätze
  - 1.2 Offen und frei: Lizenzen
  - 1.3 Stil
- **2. Die Roadmap**
  - 2.1 Die Stufen
  - 2.2 Stand heute
  - 2.3 Als Nächstes
  - 2.4 Offene Fragen
  - 2.5 Entschieden
  - 2.6 Rückblick: die erste Umsetzungsreihenfolge
- **3. Die Kampagne**
  - 3.1 Ein Lauf
  - 3.2 Die Weltkarte
  - 3.3 Die Weltwirtschaft
  - 3.4 Der Zug der Guten
  - 3.5 Pforten und ihre Herren
  - 3.6 Orte: Rezepte aus Eigenschaften
  - 3.7 Die Level einer Welt
  - 3.8 Belohnungen
  - 3.9 Kreaturen von Level zu Level: Wildnis, Gefolge, Reserve
  - 3.10 Das Finale und Neues Spiel+
- **4. Das Level**
  - 4.1 Ziel, Sieg und Niederlage
  - 4.2 Die Karte
  - 4.3 Die Kernregel: Interact
  - 4.4 Generische Jobs
  - 4.5 Eigenschaften statt Kombinationstabelle
  - 4.6 Kachelbelegung und Bewegungsmalus
  - 4.7 Die Hand des Spielers
  - 4.8 Imps: Graben, Bauen, Erobern
  - 4.9 Die Gegner im Level: die Burg der Guten
  - 4.10 Dauer und Zeitdruck
  - 4.11 Merkliste der Sonderfälle
- **5. Räume**
  - 5.1 Räume sind Vorarbeiter
  - 5.2 Die Räume
  - 5.3 Forschung und Minispiele
  - 5.4 Die Räume im Einzelnen
  - 5.5 Geplante Räume: Labor, Handwerkskammer, Tempel
- **6. Kreaturen**
  - 6.1 Die Begriffe
  - 6.2 Die Arten im Spiel
  - 6.3 Rassen
  - 6.4 Attribute
  - 6.5 Klassen
  - 6.6 Untote, Bestien, Legendäre und Aufstiege
  - 6.7 Aussehen
  - 6.8 Kampfwerte und Wert in Orks
  - 6.9 Vorlieben, Köder und Arbeit
  - 6.10 Fähigkeiten
  - 6.11 Damit die Liste stimmt
- **7. Kampf**
  - 7.1 Feindschaft
  - 7.2 Die Kampfleiste und die Rückmeldung
  - 7.3 Schaden, Tempo und Leben
  - 7.4 Bewusstlos statt tot
  - 7.5 Moral und Flucht
  - 7.6 Ausdauer, Schadensarten und Zustände
  - 7.7 Ausrüstung und Waffen
  - 7.8 Kampfverhalten: wer kämpft, wer flieht, und warum
  - 7.9 Das Kampf-Ökosystem: Hilferuf und Rollen
- **8. Wie Kreaturen entscheiden**
  - 8.1 Bedürfnisse und Wünsche
  - 8.2 Wahrnehmung
  - 8.3 Neubewertung unterwegs
  - 8.4 Freundschaften und Rivalitäten
  - 8.5 Die Wünsche im Code
- **9. Der Dungeon Lord**
  - 9.1 Der Tod des Dungeon Lords
  - 9.2 Fortschritt im Run: Skillpunkte und Perks
  - 9.3 Artefakte und ihre Fundorte
  - 9.4 Seltenheit
  - 9.5 Die Vault
  - 9.6 Gebäude, die man in der Welt findet
  - 9.7 Unendliche Skalierung
- **10. Ludus und Arena**
  - 10.1 Die Arena im Dungeon
  - 10.2 Die Kreaturen-Arena
  - 10.3 Der Ludus: die Kampfschule
  - 10.4 Gaben im Ludus
- **11. Darstellung und Bedienung**
  - 11.1 Figuren: SVG aus beweglichen Teilen
  - 11.2 Gedanke und Schwung
  - 11.3 Sichtplätze und Stapel
  - 11.4 Ansichten, Licht und Bildeffekte
  - 11.5 Ich-Perspektive (Besessenheit)
  - 11.6 Ton und Musik
  - 11.7 Bedienung
- **12. Balancing**
  - 12.1 Ein Level
  - 12.2 Ganze Läufe
  - 12.3 Kämpfe im Ludus (die erste Runde)
- **13. Technik**
  - 13.1 Aufbau des Codes
  - 13.2 Regeln für den Code
  - 13.3 Neue Inhalte
  - 13.4 Sprache und Übersetzung
  - 13.5 Tests und Werkzeuge
  - 13.6 Agenten-Modus
  - 13.7 Das Code-Review (Dezember 2026)

## 1. Vision und Grundsätze

**Dungeon Keeper trifft Roguelike, Tamagotchi und Dwarf Fortress light.**

Das Original *Dungeon Keeper* ist die Hauptinspiration: Man ist der Böse, gräbt sich durch Fels, baut Räume, hält eine Horde bei Laune und wehrt Helden ab. Dazu kommen

- ein **Roguelike-Rahmen**: eine Kampagne aus etwa 10 Leveln, die von Level zu Level härter wird, mit einem Finale und danach einem Neuen Spiel+ (Kapitel 3),
- **Tamagotchi-Kreaturen**: Sie haben Bedürfnisse und Launen und handeln nach eigenem Antrieb, statt Befehle wie RTS-Einheiten abzuarbeiten (Kapitel 8),
- eine **Dwarf-Fortress-artige Kampagnenkarte** (Overworld), auf der jedes Level einen Ort mit eigenem Charakter hat (Abschnitt 3.6).

Daneben gibt es einen zweiten Spielmodus, den **Ludus**: eine Kampfschule, in der der Spieler Kämpfer anwirbt, ausbildet und auf Tournee schickt (Kapitel 10). Er benutzt dieselben Kreaturen und denselben Kampf und ist eingefroren, bis Level und Kampagne rund sind.

### 1.1 Grundsätze

Diese Grundsätze gelten für alles im Spiel. Gibt es einen Widerspruch zwischen einer Regel und einem Grundsatz, ist die Regel falsch.

| Grundsatz | Bedeutung |
|---|---|
| **Ein Verb** | Alles ist Interact (Abschnitt 4.3). Kein zweiter Knopf, keine Sonderaktionen. Was geschieht, bestimmt das Ziel; wie gut, bestimmt der Akteur. |
| **Simpel und sauber** | Wenige Regeln, die überall gelten. Neuer Inhalt ist ein neuer Tabelleneintrag, kein neuer Sonderfall im Code (Abschnitt 13.3). |
| **Erweiterbar** | Neue Objekte bringen ihr Verhalten selbst mit: Rezepte gehören zum Ziel. Es gibt keine zentrale Tabelle der Kombinationen, die mit jedem neuen Ding wächst (Abschnitt 4.5). |
| **Possession-fest** | Der Spieler kann alles, was die KI kann, mit denselben Mitteln. Steuert er eine Kreatur per Besessenheit, funktioniert die Steuerung genau so wie bei der KI. Auch die Gegner benutzen dieselben Systeme wie der Spieler (den Banner, den Nebel, das Gold). Gibt es einen Unterschied, ist es ein Designfehler. |
| **Zwei Agenden** | Räume sind Vorarbeiter: Sie wollen Arbeit erledigt sehen und vergeben Aufträge. Kreaturen haben Wünsche: Sie wollen leben. Aus dem Aufeinandertreffen entsteht das Spiel (Abschnitt 5.1, Kapitel 8). |
| **Götter-Simulation** | Die Welt ist eine Simulation, in der alles **konsistenten, nachvollziehbaren Regeln** folgt. Der Spieler ist ein Gott, der in diese Welt eingreift (Abschnitt 4.7). Was für ein Ding gilt, gilt für alle Dinge dieser Art. |
| **Deterministisch** | Jede Kombination aus Akteur und Ziel hat **genau ein** Rezept. Zufall nur beim Treffer. Derselbe Seed ergibt in jedem Browser dasselbe Spiel (Abschnitt 13.2). |
| **Diegetisch** | Was passiert, passiert sichtbar in der Welt. Keine Zahlen aus dem Nichts. |
| **Fehlbar** | Kreaturen patzen, übersehen Dinge, haben Launen. Keine Roboter. |
| **Emergent** | Regeln erzeugen Geschichten. Es werden keine Ereignisse geschrieben, sondern Bedingungen geschaffen. |
| **Plakativ böse** | Die Ziele sind immer eindeutig böse: ein Dorf untergraben, einen Thronsaal erobern, ein Artefakt stehlen. |
| **Eskalation** | Jedes Level ist schwerer als das vorige. Der Spieler wird stärker, aber die Welt schneller. |
| **Offen und frei** | Das Projekt bleibt so offen wie möglich, damit es ohne rechtliche Hürden veröffentlicht werden kann (siehe unten). |

### 1.2 Offen und frei: Lizenzen

- Alles ist selbst gemacht oder frei lizenziert: Code und Dokumentation unter MIT (`LICENSE`), Grafik unter CC0 (`LICENSE-ART`).
- Fremde Teile nur mit klarer freier Lizenz, jeweils mit ihrer Lizenz daneben: heute three.js (MIT, `lib/`) und die Schriften Cinzel und Inter (SIL Open Font License, `fonts/`, selbst gehostet, damit das Spiel offline läuft und nichts von fremden Servern lädt).
- Keine Namen, Bilder oder Töne aus anderen Spielen. Vorbilder (Dungeon Keeper, Overlord, Dwarf Fortress) sind Inspiration, nicht Vorlage. Bosse und Helden kommen aus Mythen und Sagen, nie aus einer geschützten Film- oder Spielfassung.

### 1.3 Stil

- **Grimmig und plakativ:** Die Figuren sind SVG-Figuren aus beweglichen Teilen im düsteren Stil, gezeichnet als Pixel-Sprite und glatt vergrößert (Abschnitt 11.1).
- **Hände führen** *(Nutzer, November 2026)*: Kreaturen haben Hände, die halten, was sie tragen, und damit schwingen; niemand schwingt, was er nicht hält. Keine eingebauten Werkzeuge.
- **Augen zeigen die Seite:** Spielerseite und Neutrale haben schwarze Augen mit weißen Pupillen, die Heldenseite weiße Augen mit schwarzen Pupillen.
- **Eroberter Boden ist prunkvoll**, neutraler bleibt schlicht; jeder Raum hat eigenen Boden und eigene Wände (Abschnitt 11.4).
- **Sprache:** Das Spiel ist deutsch geschrieben und englisch voreingestellt (Abschnitt 13.4).

## 2. Die Roadmap

Jede Stufe ist **in sich spielbar**: Man kann nach jeder Stufe aufhören und hat ein Spiel. Die vier Stufen sind die des Nutzers; sie stehen kurz auch in `CLAUDE.md`. Ein älterer Vorschlag mit fünf Stufen ist darin aufgegangen: Neues Spiel+, Artefakte und die Vault gehören jetzt zu Stufe 3.

### 2.1 Die Stufen

| Stufe | Inhalt | Fertig, wenn … | Stand (Dezember 2026) |
|---|---|---|---|
| **1 — Ein gutes Level** | Graben, Räume, Kreaturen mit Bedürfnissen, die Burg der Guten, Sieg und Niederlage, Kampf, Besessenheit; Balancing von Angriffen, Thronschaden und Kampf | ein einzelnes Level von Anfang bis Ende Spaß macht | gebaut, gemessen und eingestellt (1.1 bis 1.3, Abschnitt 12.1); die starken Orte werden nach Stufe 2 mit dem Fortschritt des Lords neu gemessen |
| **2 — Kampagnen-Skelett** | Startbildschirm, Weltkarte mit wenigen Leveln, Ergebnis und Fortschritt des Dungeon Lords zwischen den Leveln, Permadeath | man einen kurzen Lauf spielen kann und bei einer Niederlage von vorn beginnt | gebaut; der Rechner-Spieler spielt ganze Läufe (2.1, 2.2). **Jetzt: 2.3**, Läufe reparieren und einstellen (unten) |
| **3 — Volle Kampagne** | ~10 Level mit Eigenheiten und Nebenzielen, Eskalation, Hauptstadt und Boss als Finale; danach Neues Spiel+ ohne Obergrenze; Artefakte, Vault, Kreaturen, die von Level zu Level bleiben | man eine Kampagne durchspielen kann und ein zweiter Durchgang sich anders anfühlt (auch Neues Spiel+ 20 funktioniert noch) | vieles steht schon: elf Spalten, vier Reiche mit ihren Herren, Ortsrezepte, Nebenziele, das Finale gegen Herakles, Neues Spiel+, Artefakte und Perks, die Vault, die endliche Wildnis. Noch zu bauen: Gefolge und Reserve (Abschnitt 3.9), Gebäude in der Welt (Abschnitt 9.6), legendäre Helden als eigene Figuren, mehr Ortsarten |
| **4 — Später** | der Dungeon Lord als Figur mit eigenem Spielstil, Tutorial, mehr Ton (Klänge und Musik gibt es schon, Abschnitt 11.6), Module (`import`/`export`) statt geteilter Namen | — | offen |

### 2.2 Stand heute

Was im Spiel ist, in einer Zeile je Bereich; die Einzelheiten stehen im genannten Abschnitt.

| Bereich | Stand | Wo |
|---|---|---|
| Karte | Größe je Ortstyp (66×44 bis 104×70), der Heimatgürtel aus festem Fels um den Thron, Nebel, Höhlen, Seen, Lava; Flüsse nur, wo der Ort sie ankündigt | Abschnitt 4.2 |
| Graben, Imps | markieren, graben, verstärken, erobern; Höhlen spüren; Arbeit nach Punkten (Gewicht, Weg, Andrang); feindliche Räume werden als Ganzes erobert | Abschnitt 4.8 |
| Räume | Thronsaal, Lager, Schlafsaal, Bibliothek und Hühnerfarm sofort, zwölf weitere über Forschung; Kosten je Feld nach der Raumliste des Nutzers | Kapitel 5 |
| Kreaturen | viele Arten über Köder, Bedürfnisse, Zufriedenheit, Freizeit, Freundschaften, Vorlieben je Raum; Wünsche mit Wahrnehmung und Gedächtnis | Kapitel 6, Kapitel 8 |
| Kampf | Kampfwerte, Ausdauer, Schadensarten, Ausrüstung und Schmiede, bewusstlos statt tot, Moral und Flucht, der Hilferuf | Kapitel 7 |
| Gegner | eine Burg der Guten mit eigener Wirtschaft und eigenem Nebel: Handwerker, Garnison, Späher, Banner und geschlossener Angriff; Wellen nur als Merkmal einzelner Orte | Abschnitt 4.9 |
| Dungeon Lord | Figur mit Reserve, bewacht den Thron; Fertigkeitspunkte, Perks, Artefakte, die Vault | Kapitel 9 |
| Kampagne | Hauptmenü, Weltkarte, Zug der Guten, Pforten mit ihren Herren, Ortsrezepte, endliche Wildnis, Finale (Herakles in der Hauptstadt), Neues Spiel+ | Kapitel 3 |
| Darstellung | SVG-Figuren aus beweglichen Teilen (die Pixel-Sprites als Legacy), 2D und 3D, Ich-Perspektive (Besessenheit); die Figuren-Werkstatt zeigt alle Kreaturen und Gegenstände, auch die geplanten Tränke | Kapitel 11 |
| Ton | Klänge und Musik, synthetisch und räumlich | Abschnitt 11.6 |
| Bedienung | Meldungen als Symbole, aufklappbar; Infos beim Überfahren; Rechtsklick untersucht | Abschnitt 11.7 |
| Ludus | der zweite Spielmodus mit Tournee, Arena und Gaben; eingefroren, bis Level und Kampagne rund sind | Kapitel 10 |
| Balancing | gemessen mit dem Rechner-Spieler über 36 Orte und 16 Läufe und eingestellt; offen: die starken Orte, die Imps in den Angriffen der Burg | Kapitel 12 |
| Technik | `game/` in Dateien, Tabellen statt Verzweigungen, derselbe Seed in jedem Browser, Tests und Messen ohne Browser; offen: Module, Dijkstra-Karten | Kapitel 13 |
| Sprache | deutsch geschrieben, englisch voreingestellt; Code und Kommentare englisch, ältere Kommentare werden beim Anfassen übersetzt | Abschnitt 13.4 |

### 2.3 Als Nächstes

**Stufe 2.3: Läufe reparieren und einstellen** (die Messungen: Abschnitt 12.2):

- **2.3b Die Zwergenpforte:** Alberichs Hallen bleiben offen. Die Imps sterben in den Angriffen der Burg (anfangs 6, ab Tick 5000 nur noch einer), danach kommt kein Gold mehr, und die bezahlte Brücke wird nicht fertig.
- **2.3f Die Imps überstehen die Angriffe der Burg nicht.** Fliehen allein hilft gegen schnellere Helden wenig, und der Hilferuf erreicht selten einen freien Kämpfer. Was die Imps schützt, soll aus dem Kampf kommen, nicht aus dem Weg der Imps: die Rollen (unten).
- **2.3g Die frühe Phase in Spalte 1:** Imps, Gold und das erste Heer gegen die ersten Helden; dazu die Frage, warum das größte eigene Heer seit dem Heimatgürtel kleiner ist.
- **2.3d Neu messen** und das Ergebnis in Abschnitt 12.2 eintragen.

**Darstellung** *(der Nutzer am 6.12.2026: „ja, alles sollte überall gleich aussehen“ und „rüstungsteile benutzen in den icons noch sprites, bitte notieren das das umgestellt werden soll, icons sollen aussehen wie das objekt tatsächlich in der spielwelt.“)*:

Die Bilder der Gegenstände zeichnet seit dem 6.12.2026 der Code der Figuren, im Inventar, in der Werkstatt, am Boden, in den Regalen, in der Hand und in der Ich-Perspektive (Abschnitt 11.1, „Gegenstände überall gleich“). Offen:

- **Das Inventar im Inspektor als Bilder:** Im Text (Inspektor, Meldungen) steht für ein Stück noch das Zeichen seiner Familie, also das Bild ihrer normalen Ausführung: ein krudes Bronzeschwert sieht dort aus wie ein eisernes. Der Inspektor soll das Inventar als Reihe der eigenen Bilder zeigen, wie die Ausrüstung im Ludus.

**Vielfalt bei Waffen, Schilden und Rüstungen** *(der Nutzer am 7.12.2026: „generell würde ich bei den waffen, rüstungen und schilden gerne mehr unterschiede sehen, so das wir prozedural eine große breite an verschiedenen waffen darstellen können, bzw. im spiel schmieden können“; die Reihenfolge entschied Claude)*: Die Waffen, die Schilde und die Rüstungen haben seit dem 7.12.2026 Formen in der Machart ihres Herstellers (Abschnitt 7.7, „Formen und Machart“). Weiter, in dieser Reihenfolge:

1. **Die Ausrüstung der Helden mit eigenem Seed** *(gebaut am 7.12.2026, Abschnitt 7.7, „Formen und Machart“)*: Bis dahin trug jeder Held einer Güte dieselben Teile und Formen. Gemessen mit dem Rechner-Spieler (36 Level in sechs Welten, `tools/autoplay.js`): im Angriff 26 Siege, 7 Niederlagen und 3 Zeitabläufe, wie vorher; nur verteidigend 18, 7 und 11 (vorher 20, 6 und 10). Die einzelnen Kämpfe gehen anders aus, die Bilanz bleibt im Rauschen: Die Teile der Helden streuen, ihr Mittel bleibt.
2. **Schilde** *(gebaut am 7.12.2026, Abschnitt 7.7, „Formen und Machart“)*: Umriss, Buckel, Rand, Bezug, Bemalung nach der Regel der Herolde und ein Zeichen, gewichtet nach der Machart. Nur Aussehen: Schutz und Gewicht kommen weiter aus der Familie des Schilds.
3. **Rüstungen** *(gebaut am 7.12.2026, Abschnitt 7.7, „Formen und Machart“)*: Helm, Brust, Schultern, Arme und Beschläge, gebunden an die Art der Rüstung und gewichtet nach der Machart. Nur Aussehen: Schutz und Gewicht kommen weiter aus Art und Güte.
4. **Die Schmiede:** Der Spieler wählt die Formen, wenn er schmieden lässt; Formen mit kleinen Werten erst nach dem Balancing.

**Danach** *(Vorschlag von Claude, in dieser Reihenfolge)*:

1. **Die Rollen** (Schritt 2 des Kampf-Ökosystems): Frontkämpfer halten die Linie, Wächter bleiben bei den Imps und an der Gefahrengrenze (Abschnitte 7.9 und 7.8).
2. **Die Klassen ins Spiel**, in den Schritten von Abschnitt 6.5. Dazu gehört der Warlock: heute noch eine eigene Art, künftig eine Klasse (Abschnitt 6.2).
3. **Die Attribute** STR, DEX, INT und WIS und die Abwägung „Lage gegen Schwelle“ statt der festen Moralgrenze (Abschnitte 6.4 und 7.8).
4. **Gefolge und Reserve** *(entschieden am 6.12.2026: die Horde wandert)*: erst das Gefolge, dann die Reserve, in den Schritten von Abschnitt 3.9.
5. **Die starken Orte** mit dem Fortschritt des Lords neu messen (Abschnitt 12.1).
6. **Die Spiegelbestien:** der Yulelad als Arbeiter der Burg statt der Handwerker, die Fee als Bestie (Abschnitt 6.3).

### 2.4 Offene Fragen

Fragen, die der Nutzer entscheidet. Ohne Antwort gilt der Vorschlag in Klammern.

1. **Wo Tränke getragen werden:** in den Taschen der Rüstung (Robe 3, leichte Rüstung 2, Kette 1, Platte 0) und in einer freien Hand, statt eines eigenen Gürtelplatzes; die Zauberplätze bleiben den Zaubern. (Abschnitt 5.5, „Wie Tränke funktionieren“; *Vorschlag: so, Taschen und Hand.*)

Zuletzt beantwortet (6.12.2026, in mehreren Runden): die Tränke (die Zutat bestimmt den Trank, Abschnitt 5.5), wie sie aussehen (sie leuchten giftig; statt eines Shaders, der die Flüssigkeit schwappen lässt, flackert ihr Licht, wenn ihr Träger sich bewegt, Abschnitt 5.5), Gefolge und Reserve (die Horde wandert, Abschnitt 3.9), Fee und Yulelad (Bestien, ein lockerer Spiegel von Fliege und Imp, Abschnitt 6.3), das Labor (ein Raum der Untoten, sein Monster aus abgetrennten Gliedern, dazu Tränke, Abschnitt 5.5), das Finale (vorerst nur Herakles, Abschnitt 3.10), die Reserve im bewusstlosen Zustand (nur der Lord, Abschnitt 9.1) und die Gebäude in der Welt (Abschnitt 9.6).

### 2.5 Entschieden

Grundsatzentscheidungen des Nutzers, mit dem heutigen Stand. Was hier steht, gilt, bis der Nutzer es ändert.

| Frage | Entscheidung |
|---|---|
| Weltkarte | Endziel ist immer die Hauptstadt des Guten. Der Spieler bahnt sich den Weg selbst; die Wege verzweigen sich, die Schwierigkeit steigt mit jedem Zug. |
| Niederlage | Permadeath: Ein verlorener Thronsaal beendet den Lauf, und **alles geht verloren**, außer dem, was in der Vault liegt. |
| Meta-Progression | Keine dauerhaften Freischaltungen. |
| Kernablauf | Ist in jedem Level derselbe. Fortschritt kommt durch Fertigkeitspunkte (harte Werte) und Perks (Regeln). |
| Fertigkeitspunkte | Jedes gewonnene Level gibt einen, ein zerschlagenes Heer der Guten einen oder zwei. Einsetzbar im Dungeon Lord oder im Dungeon (Abschnitt 9.2). |
| Artefakte | Sind Perks, wie Überraschungstüten, meist mit Preis. Fundorte: Belohnung für Nebenziele und versteckt auf der Karte. |
| Seltenheit | gewöhnlich, ungewöhnlich, selten, episch, legendär; etwa ein Dutzend Artefakte sind legendär. |
| Vault | Ein Siegel der Stase bringt ein gewähltes Objekt in Stase; keine Obergrenze, die Seltenheit begrenzt. Beim Start einer neuen Welt wählt der Spieler, was er mitnimmt: Ausrüstung geht an den Lord, Kreaturen erscheinen am Eingang. Die Vault ist eine einfache Liste, nach Typ sortiert. |
| Tod des Lords | Im Kampf besiegt, wird er in den Thronsaal teleportiert und liegt bewusstlos; dann zählt seine Reserve. Ist sie aufgebraucht, ist der Lauf vorbei. Die Reserve hat nur der Lord; für alle anderen gilt „bewusstlos statt tot“ (6.12.2026, Abschnitt 9.1). |
| Lord steuern | Setzt den Zauber Besessenheit voraus, wie bei jeder Kreatur. Der Lord ist von Haus aus etwas stärker als eine Kreatur gleicher Stufe. |
| Skalierung | Manche Dinge wachsen ohne Obergrenze; ein Lauf soll bis Neues Spiel+ 900 und weiter möglich sein. Gegner wachsen langsam in den Werten und schneller in der Vielfalt, Fertigkeitspunkte wirken relativ („+X % je Punkt“), Verteidigung hat keinen Deckel (Schaden × K ÷ (K + Rüstung)). |
| Levellänge | Ohne Zeitlimit; mit allen Nebenzielen etwa 20 bis 40 Minuten, stark verschieden je Ort. Manche Orte haben Zeitdruck als Nebenziel (zum Beispiel Atlantis: gewinne, bevor das Dungeon überflutet). |
| Level-Erzeugung | Vollständig prozedural, mit wiederkehrenden Elementen, die der Ortstyp bestimmt (Elfenwald: Wurzeln, Zwergenzivilisation: Zwergenbauwerke). |
| Bosse | Je Biom und Welt verschieden: Karikaturen mythischer Helden (Artus, Beowulf, Herakles), später Götter aus Mythen; eskalierend. |
| Gefallene Helden | Können bekehrt oder korrumpiert statt nur besiegt werden. |
| Gebäude in der Welt | Es soll Gebäude geben, die der Spieler in der Welt findet (die „mythische Zwergenschmelze“ ist ein Platzhalter). Seit dem 6.12.2026: Räume, die man nicht bauen, nur erobern kann, in den Stätten der Level; die legendären Modifikatoren sind die seltensten unter ihnen (Abschnitt 9.6). |
| Gefolge und Reserve | Die Horde wandert: Die Besten folgen dem Lord, wer zurückbleibt, lebt in seinem Dungeon weiter und zieht nach, wenn das neue Dungeon ihm besser gefällt (6.12.2026, Abschnitt 3.9). |
| Fee und Yulelad | Beide sind Bestien: Der Yulelad ist der Spiegel des Imps, die Fee der Spiegel der Fliege. Der Spiegel ist locker: dieselbe Rolle und dieselben Regeln, aber jeder behält seine Gabe. Der Yulelad wird der Arbeiter der Burg und löst die Handwerker ab (6.12.2026, Abschnitt 6.3). |
| Labor | Ein Raum der Untoten: Bestimmte Treffer trennen Glieder ab, Arbeiter sammeln sie, und im Labor wird daraus ein Monster genäht; Leichen nimmt es nicht. Die zweite Aufgabe sind Tränke: Die Zutat bestimmt den Trank (Huhn, Eisen, Glieder, Erz), jede Kreatur trinkt nach ihren Wünschen, Glieder gehen zuerst ans Monster, nur der Alchemist wirft (6.12.2026, Abschnitt 5.5). Wo die Flaschen getragen werden, ist wieder offen (Abschnitt 2.4). |
| Finale | Vorerst nur eines: Herakles in der Hauptstadt (6.12.2026, Abschnitt 3.10). |
| Simulation | Alles folgt konsistenten Regeln. Der Aufheben-Zauber soll auf alles wirken. |
| Offenheit | Das Projekt soll so offen wie möglich sein: nur selbst Gemachtes oder frei Lizenziertes (Abschnitt 1.2). |
| Sprache im Code | Code, Syntax und Kommentare einheitlich auf Englisch. |
| Figuren | SVG-Figuren aus beweglichen Teilen, als Pixel-Sprite von 48 oder 64 Pixeln je Art gezeichnet und glatt vergrößert; Kacheln 32×32; Emojis nur noch, wo es keine eigene Zeichnung gibt. *(Vorher: Pixel-Sprites mit Figuren von 16×16 und bis zu vier Figuren je Feld; ein Wechsel auf 24×24 war erwogen und verworfen.)* |
| Hände | Kreaturen haben Hände, die halten, was sie tragen; der Arm folgt der Hand (inverse Kinematik). *(Vorher: keine sichtbaren Hände, dann schwebende Hände ohne Arme.)* |
| Figurengröße | Imps (wie Goblin, Gnom, Fee und Yulelad) werden kleiner gezeichnet: 48 statt 64 Pixel. *(Vorher: Imps etwa 60 %, alle anderen 16×16 Pixel, zweifach vergrößert.)* |
| Imp-Grundgestalt | Gebückter Sackträger mit großem Kopf, großen schwarzen Augen mit weißen Pupillen, rot-braun, ohne Ohren, Hörner, Schwanz und Mund. |
| Augen | Spielerseite und Neutrale: schwarze Augen, weiße Pupillen. Heldenseite: weiße Augen, schwarze Pupillen. |
| Optik-Vorbild | Texturpakete wie bei Minecraft: Blockgelände mit eigenen Texturen und einfachen Kanten. |
| Eroberter Boden | Prunkvoller als neutraler Boden: Steinplatten mit Einlagen, Fackeln an den Wänden, später Teppiche und Verzierungen. Neutraler Boden bleibt schlicht. |
| Raum-Flair | Jeder Raum hat eigenen Boden und eigene Wände: Thronsaal mit Teppich und Bannern, Bibliothek mit Dielen und Bücherregalen, Schlafsaal mit Teppich und Vorhängen, Lager mit Kisten, Hühnerfarm mit Stroh, Arena mit Sand, Schmelze und Schmiede mit verrußtem Stein und Glut. Die Wände richten sich nach dem Raum, an den sie grenzen. |
| Echte 3D-Objekte | Vorgemerkt für später: Blockobjekte als echte 3D-Modelle statt Sprites, zum Beispiel Bücherregale, Betten, Thron, Amboss und Brennofen, Kisten, Heuballen, Türen, Fackelhalter, Arena-Podeste. |

### 2.6 Rückblick: die erste Umsetzungsreihenfolge

So sah der erste Entwurf des Regelwerks die Reihenfolge vor; alle sechs Schritte sind gegangen.

| # | Schritt | Warum zuerst | Stand |
|---|---|---|---|
| 1 | **Arbeit hat Meinungen** | größte Emergenzlücke; fertig entworfen; wenig Code | im Spiel (`JOB_HAPPINESS`, Abschnitt 6.9) |
| 2 | **Bewegungsmalus** | klein, generisch, sofort spürbar, macht Raumplanung wichtig | im Spiel (Abschnitt 4.6) |
| 3 | **Eigenschaften-Abfrage** | sobald die ersten fragenden Räume existieren | im Spiel (Abschnitt 4.5) |
| 4 | **Passive Fähigkeiten** | baut auf 2 und 3 auf | im Spiel (Abschnitt 6.10) |
| 5 | **Kampfsystem** | Voraussetzung für Arena, Wachposten, Ork-Prügeleien | im Spiel (Kapitel 7) |
| 6 | **Weitere Räume und Kreaturen** | erst, wenn die Systeme darunter tragen | laufend |

## 3. Die Kampagne

### 3.1 Ein Lauf

```
Neues Spiel
   └─ Kampagnenkarte wird erzeugt (Overworld mit verzweigenden Wegen)
        └─ Spieler bahnt sich seinen Weg: pro Zug ein Ort, der angegriffen wird
             └─ Level wird prozedural erzeugt (Ortstyp bestimmt Aussehen und Regeln)
                  ├─ Primärziel: das feindliche Portal erobern (immer)
                  ├─ Nebenziele: je nach Ort (z. B. Thronsaal erobern, Artefakt stehlen)
                  └─ Niederlage: der eigene Thronsaal fällt → der Run ist vorbei (Permadeath)
             └─ Sieg → Belohnung (Artefakt, Zauber, Dungeon Lord wird stärker)
             └─ Schwierigkeit steigt mit jedem Zug
        └─ ... bis zum Endziel: die ultimative Hauptstadt des Guten erobern
             └─ Finale: der Boss der Welt — besiegen oder unterwerfen (bekehren, korrumpieren)
   └─ New Game Plus: neue, härtere Welt;
      der Dungeon Lord bleibt, samt Upgrades und Artefakten
      (und das beliebig oft: NG+ 1, NG+ 50, NG+ 900 ...)
```

Eine Partie ist damit ein **Lauf** (Run, eine Kampagne). Wer verliert, beginnt von vorn. Der Dungeon Lord ist der rote Faden, der von Level zu Level und von Welt zu Welt mitgeht.

**Länge:** Die Karte hat **11 Spalten**. Der kürzeste Weg zur Hauptstadt sind 9 bis 10 Züge (der Rush), mit Umwegen und optionalen Orten 12 bis 15 und mehr. Ein Level dauert je nach Ort und Entwicklungsstufe **10 Minuten bis eine Stunde**, mit allen Nebenzielen meist 20 bis 40 Minuten. Die ganze Kampagne darf 15 Stunden dauern, wenn man jeden Stein umdreht.

### 3.2 Die Weltkarte

Eine Kampagnenkarte im Stil von Dwarf Fortress, erzeugt beim Start eines neuen Spiels.

- **Endziel:** Immer die ultimative Hauptstadt des Guten zu erobern.
- **Der Weg ist frei gewählt:** Der Spieler bahnt sich seinen Weg selbst. Der Weg **verzweigt sich**, jede Abzweigung ist eine Entscheidung.
- **Jeder Zug ein Level:** Jeder Schritt auf der Karte ist ein Angriff auf einen Ort. Die **Schwierigkeit steigt mit jedem Zug**, egal welchen Weg man nimmt.
- **Orte haben einen Typ**, und der Typ prägt das Level (siehe unten).
- Jeder Ort hat **Eigenschaften und Quirks**, **eigene Spielmechaniken** und einen **Nebenauftrag** zusätzlich zum Primärziel.
- Die Karte enthält mehr Orte, als man besucht.

### 3.3 Die Weltwirtschaft *(im Spiel)*

**Leitsatz: „Losing is fun“.** Verlieren soll Spaß machen, weil der Spieler **versteht, warum** er verloren hat, und es im nächsten Run besser machen kann. Wer von Gegnern in epischer Plattenrüstung überrollt wird, greift im nächsten Run früher Schmieden und Bergwerke an. Dafür muss das Spiel offenlegen, woher die Stärke der Gegner kommt, und der Spieler wird **immer zu Kompromissen gezwungen**: Greife ich das Trainingslager an, damit weniger Verstärkung kommt, oder gleich die Schmiede in der Hoffnung auf ein episches Artefakt?

- **Die Welt hat eine Uhr.** Die Overworld läuft in **Runden**. Mit jedem Zug des Spielers (in eine Nachbarregion) vergeht eine Runde, und die gute Seite sammelt Ressourcen aus allen Regionen, die ihr noch gehören. Daraus wächst ihre **Heldenmacht**, und die bestimmt, was in jedem Level und im Finale auf den Spieler wartet.
- **Regionen.** Die Karte besteht aus Regionen (Zellen um die Orte). Das **Gelände** bestimmt ihre Eigenschaft: Gras ergibt Farmland, Dörfer und Trainingslager, Wald Magierhaine und Elfenwälder, Hügel Festungen und Lager, Gebirge Zwergenschmieden und Bergwerke, Sumpf Moorsiedlungen. Flussnähe macht Handelsdörfer.
- **Fünf Werte der Heldenmacht**, jeder mit klarer Wirkung im Level: **Nachschub** (Helden pro Welle), **Rüstung** (Ausrüstungsstufe von krude bis episch), **Ausbildung** (Heldenstufe), **Magie** (Zauberer, stärkerer Boss), **Befestigung** (mehr Wellen). Jede Region liefert pro Runde einen Teil davon.
- **Nachschubwege.** Eine Region liefert nur, solange sie über die Karte mit der Hauptstadt verbunden ist. Wer eine **Engstelle** erobert, schneidet alles dahinter ab, ohne es angreifen zu müssen. Das ist der Hebel fürs Zerlegen der Gegnerwirtschaft. Ein Rush ignoriert das und nimmt mehr Gegnermacht im Finale in Kauf.
- **Jedes gewonnene Level ist eine eroberte Region.** Sie liefert dem Feind nichts mehr, und der **Landstrich verändert sich sichtbar** auf der Karte (verdorrt, dunkel, glühende Adern).
- **Das Level liest die Region:** Der Ortstyp wirkt lokal (eine Schmiede-Region hat bessere Ausrüstung, ein Lager höhere Heldenstufen, eine Festung mehr Wellen, ein Sumpf viel Wasser), dazu kommen die globalen Werte der Heldenmacht. Eine Vorschau vor dem Angriff zeigt, was den Spieler erwartet.
- **Aufklärung.** Von entfernten Regionen sieht man den Typ nicht. Man kennt eroberte Regionen und die Nachbarn der eigenen Position. Ereignisse können weitere Regionen aufdecken.
- **Ereignisse und Würfel.** Auf der Karte liegen **leere Orte** ohne Level, sie lösen nur ein Ereignis aus. Dazu kommen Zufallsereignisse (Verstärkung, Seuche, Spione, Schmuggler). Ereignisse entscheiden per **Würfelwurf**, das Ergebnis wird angezeigt.
- **Niederlage erklärt sich.** Der Endbildschirm zeigt, wie die Heldenmacht entstanden ist (Werte, liefernde Regionen) und gibt Hinweise, was beim nächsten Mal anders laufen könnte.
- Neue Regionstypen, Ereignisse und Modifikatoren sind **Tabelleneinträge**, kein neuer Code.

### 3.4 Der Zug der Guten *(im Spiel bis auf die legendären Helden als eigene Figuren)*

Die Oberwelt ist wirklich rundenbasiert: Spieler zieht und spielt das Level, danach ziehen die Guten, und der Spieler sieht auf der Karte, was passiert ist.
- Alarm: Nachbarn einer frisch eroberten Region würfeln, ob sie alarmiert werden (Würfel, sichtbar im Bericht). Wirkung je nach Regionsart: Hilferuf, Befestigen, Vorrat anlegen, Späher ausschicken.
- Hilferuf: ein Bote wandert pro Runde zur nächsten Festung. Dort entsteht eine Armee, die zur rufenden Region marschiert oder den Spieler jagt. Die Armee ist eine Figur auf der Karte (sichtbar, wenn bekannt), Begegnung heißt Level mit starkem Pool, Ausweichen oder Abfangen ist möglich.
- Legendäre Helden (Oberon, Artus, Alberich) hören vom Spieler: größere Folgen (Boss kommt als Armee zu einem, Pforten werden verstärkt).
- Rundenbericht beim Zurückkehren: was ist passiert (wer wurde alarmiert, wo marschiert wer).
- **Ruhm und Legenden** *(im Spiel)*: Ruhm sind die eroberten Regionen plus 2 je Verbündetem. Bei 4 hören die Herren der Pforten vom Dunkel: Ihre Pforte rüstet auf (eine Welle mehr, eine Stufe mehr). Bei 8 zieht der Herr selbst als Armee los und jagt den Spieler. Erreicht sie ihn, gibt es drei Wellen mehr in der nächsten Schlacht, und er schickt einen benannten Streiter.
- **Armeen** *(im Spiel)*: Eine Armee auf dem Zielfeld wird in der Schlacht getroffen (drei Wellen mehr, eine Heldenstufe mehr). Siegt der Spieler, verschwindet sie und gibt einen Fertigkeitspunkt (eine Legende zwei).

### 3.5 Pforten und ihre Herren

- **Die vier Reiche und ihre Herren** *(im Spiel)*: **Alberichs Hallen**, die Zwergenpforte (der Zwergenkönig Alberich); der **Hain des Weltenbaums**, der Elfenhain (Oberon); **Camelot** (Artus); die **Hauptstadt des Guten** (Herakles, das Finale, Abschnitt 3.10). Die Herren heißen im Entwurf des Nutzers „Lord des Landes“, in der Liste der Kreaturen „die Herren des Landes“ (Abschnitt 6.2).
- **Pforten** sind **natürliche Engstellen** der Karte: 2 bis 3 pro Welt, jeder Weg zur Hauptstadt führt durch sie. Sie sind feste, mythische Orte mit eigener Kartenform, einem **Boss** und zwei Wegen hindurch.
- **Der Kompromiss ist das Herz davon.** Immer gilt: *einfaches Ziel oder die Extrameile für eine besondere Belohnung.*
  - **Der direkte Weg (Rush):** Man stürmt die Festung und besiegt den Boss im epischen Kampf.
  - **Der listige Weg (Planung):** Man erledigt zuerst ein Spezialziel und gewinnt den Boss so für sich. Beispiel Zwergenkönig: ihm das geliebte Gold stehlen und ihn **korrumpieren**, dann dient er als mächtige Einheit. Beispiel Oberon: besiegt der Spieler Oberon, um den heiligen Hain zu entweihen, oder entweiht er den Hain (die Wurzeln des Weltenbaums untergraben), um Oberon zu korrumpieren? Rusht man stumpf durch oder plant man?
- **Orte (nur freie Mythen und Sagen, nichts aus geschützten Werken):** Alberichs Hallen (Zwergenkönig und Nibelungenhort), der Hain des Weltenbaums (Yggdrasil, Oberon), der Sumpf der Hydra, das Labyrinth des Minotaurus, später Kerberos und weitere.
- **Ein Boss pro Rasse** *(Entscheidung des Nutzers)*: Zwerge, Elfen und Menschen haben je eine Pforte, jeder Boss ist eine Anspielung auf eine Sage, Figur oder einen Trope. Heute: **Alberich** (Zwerge, Nibelungenhort: Gold stehlen), **Oberon** (Elfen, Hain des Weltenbaums: Wurzeln überall im Land untergraben, während er seine Krieger schickt, oder ihn direkt stellen) und **Artus** (Menschen, Camelot und die Tafelrunde: Excalibur aus dem Stein ziehen, was nur ein Würdiger kann: Stufe 5 oder ein besessener Verbündeter). Hydra und Labyrinth sind vorbereitet, aber ausgeschaltet.
- **Der Boss bleibt in seinem Reich** *(Dezember 2026, aus der Messung ganzer Läufe)*: 14 Felder um seinen Platz, das deckt seine Halle samt Tor. Einen Feind außerhalb verfolgt er nicht, auch nicht alarmiert; alarmiert jagt er jeden Feind im ganzen Reich. Vorher lief er Feinden bis an den Thron nach und fiel dort, und die Pforte war ohne Kampf gewonnen.
- **Erweiterbar** *(Grundsatz)*: Neue Bosse, Biome und Level sind Tabelleneinträge plus eine Aufbau-Funktion (die Schritte: Abschnitt 13.3).
- **Optionale Level** neben den Pforten sind Vorbereitungen: sie erleichtern die Pforte (schwächerer Boss, verwundbarerer Hain) und kosten dafür Zeit, Risiko und Alarm.
- Das Spezialziel ist ein **zweiter Weg**, kein Ersatz für das Portal als Standard: Das Primärziel eines normalen Levels bleibt das Portal.
- **Bosse sind Karikaturen mythischer Helden** wie Artus, Beowulf oder Herakles. Sie **eskalieren** mit dem Level; in späteren Welten (Neues Spiel+) können es **Götter aus Mythen** sein. Es werden nur Figuren aus Mythen und Sagen verwendet, nie eine geschützte Film- oder Spielfassung. („Gutfried“ war nur ein Platzhalter.)
- **Gefallene Herren:** Wer den listigen Weg geht, **korrumpiert** den Herrn. Er kämpft dann für den Spieler und kommt als Verbündeter in jedes weitere Level (`campaign.allies`).

### 3.6 Orte: Rezepte aus Eigenschaften

**Die Idee** *(Vision des Nutzers, November 2026)*: Ein Ort auf der Kampagnenkarte trägt mehrere **Eigenschaften**, und jede steuert Bausteine bei: zur **Karte** des Levels, zum **Verhalten der Gegner**, zu den **Zielen** und zur **Beute**. Das Level ist die Summe seiner Eigenschaften. Weil man die Eigenschaften auf der Karte sieht, sobald man den Ort kennt, fließen Gelände und Lage in die Wahl des Weges ein.

**Was eine Eigenschaft beisteuern kann** (jedes ein Tabellenfeld):
- **Karte:** Goldadern, Erz, Edelsteine, Höhlendichte, Flüsse, Seen, Lavagruben, Grundfels, Kartengröße und -form, **neutrale Räume** (Ruinen, alte Hallen, zu erobern), **neutrale Fallen**, **neutrale Wesen**, die durch die Höhlen wandern, ein **verstecktes Artefakt**.
- **Gegner-Modus** (einer gewinnt, siehe unten): **Wellen** (aus dem Portal, Pentest), **Wettbewerb** (eine KI zieht ihr Dungeon nach denselben Regeln hoch wie der Spieler, heute der Standard), **vorgebaut** (die KI beginnt mit fertigem Dungeon, erfahrenen Kreaturen mit Klasse, Stufe und Ausrüstung, viel Gold im Schatz), **zwei Fraktionen** (neben dem Spieler kämpfen zwei Gegner auch gegeneinander).
- **Ziele:** das Primärziel (Standard: Portal erobern; bei Pforten Boss oder listiger Weg), Nebenziele je Eigenschaft (Schatzkammer plündern, Artefakt finden, König stellen, Wellen überstehen …), optionale Gegner (der König der Festung).
- **Beute:** Artefakte, Gold, Verbündete (korrumpierte Bosse), Fertigkeitspunkte.

**Beispiel des Nutzers: Berg + Zwergenfeste + vorbereitet**
- *Zwergenfeste:* Die KI startet **vorgebaut**: ein fertiges Zwergen-Dungeon, Zwerge und Gnome mit Erfahrung, Klasse, Stufe und Ausrüstung, viel Gold in der Schatzkammer; der **König der Feste** als optionaler Gegner (Boss); **neutrale Gänge und Tunnel** auf der Karte; ein **mächtiges antikes Zwergenartefakt** irgendwo versteckt.
- *Vorbereitet:* Die KI schickt **periodisch Angriffswellen** aus dem Portal, die einen Weg ins Dungeon des Spielers suchen.
- *Berg:* **mehr Ressourcen** und **natürliche Höhlen**.

#### Entscheidungen *(Nutzer, November 2026)*

1. **Der Sieg bleibt immer das Portal.** Der Dungeon Lord betritt jedes Gebiet über einen Eingang und zieht über ein Portal weiter. Alles andere sind Nebenziele.
2. **Weitere Fraktionen:** zum Beispiel **zwei rivalisierende Könige** einer Feste, die verschiedene Ideen haben, wie man den dunklen Lord aufhält, und sich in ihrer Hybris gegenseitig aufreiben; oder **kleinere Dungeon Lords**, die ein Stück vom Kuchen wollen.
3. **Die Lage entsteht aus Seed, den Taten des Spielers und der Reaktion der KI.** Die Achsen dafür stehen im Katalog unten.
4. **Nebenziele entstehen aus der erzeugten Karte**: aus dem, was auf ihr liegt (der Weltenbaum zum Entwurzeln, eine Ruine mit Artefakt, eine Kreatur zum Einsammeln, ein Buch, eine Waffe).

#### Der Katalog *(Stand des Nutzers, November 2026)*

Ein Ort setzt sich aus **sieben Achsen** zusammen: Biom und Biom-Modifikator prägen die **Karte**, Zivilisationsstufe und Zivilisations-Modifikator die **Startbauten**, Streitkräfte und ihr Modifikator den **Nachschub durch das Portal**, ein Sondermodifikator bringt eine **besondere Lage**. Der Sieg bleibt immer das Portal.

**Biome** (die Erzeugung der Karte)
- *Grasland:* weicher Boden, wenig Gold und Erz.
- *Berg:* viele Ressourcen: Gold, Erz, Edelsteine, große Höhlen, viel Baufläche.
- *Wald:* zähe Wurzeln, Pilzhöhlen, neutrale Bestien, unebenes Gelände (viel Grundfels).
- *See:* viel Wasser.
- *Sumpf:* Schlamm statt Wasser.
- *Vulkan:* Lava, Dämonen.
- *Wüste:* Sand rieselt in Gänge, die nicht verstärkt sind.
- *Unterreich:* riesige Höhlen voller neutraler Bestien.

**Biom-Modifikatoren**
- *Gefroren:* Eis statt Wasser.
- *Magisch:* magische Kreaturen, zufällig auf der Karte verteilt, kämpfen für die Guten; Chance auf versteckte Artefakte und Räume.
- *Heilig:* ein Tempel des Guten mit einem mächtigen Artefakt irgendwo auf der Karte; wer den Tempel erobert, verflucht dieses und die umliegenden Gebiete.
- *Verflucht:* Alles, was stirbt, wacht als Untoter wieder auf (Zombie oder Geist), wenn es nicht begraben wird.
- *Uralt:* neutrale Räume, Gänge, Schatzkammern, Lagerräume, Rüstkammern (zufällig), dafür weniger natürliche Ressourcen.
- *Fluss:* Ein Fluss teilt die Karte in zwei Hälften.

**Zivilisationsstufen** (Startbauten der KI)
- *Verlassen:* neutrale Gebäude mit wenig Ressourcen und Gold, aber keine Einheiten.
- *Unbewohnt:* keine Bauten der KI, nur das Portal.
- *Dorf:* Die KI darf ihr eigenes Dungeon bauen, sie startet mit nichts oder wenig.
- *Siedlung:* einige Räume, eine trainierte Besatzung.
- *Zauberturm:* Ein mächtiger Zauberer beschwört Kreaturen; gute Beute.
- *Festung:* vorgebaut, verstärkte Mauern, Veteranen mit Ausrüstung, eine Schatzkammer und ein Boss.
- *Bergfried:* Mauerringe und Torhäuser, das Portal ganz innen, ein Boss.
- *Besondere Orte:* der Weltenbaum, Camelot, Alberichs Hallen und weitere (die heutigen Pforten).
- Das **Volk** ergibt sich aus Siedlung und Biom: Zwerge im Berg, Elfen im Wald, Menschen im Grasland.

**Zivilisations-Modifikatoren** (zusätzliche Gebäude auf der Karte)
- *Mystische Bibliothek:* irgendwo auf der Karte eine Bibliothek mit vielen Wissensbüchern.
- *Adelshaus:* Die KI hat zusätzliches Gold und einen besonderen Helden.
- *Waffenkammer:* Die KI hat mehr Ausrüstung; irgendwo eine verteidigte Rüstkammer mit Beute.
- *Kerker:* ein bewachtes Gefängnis mit gefangenen Kreaturen der Seite des Spielers.
- *Alte Krypta:* versteckte Räume mit Artefakten, Ausrüstung und Gold.

**Streitkräfte** (Zahl und Güte der Einheiten, die nach und nach durch das Portal kommen)
- *Keine:* keine nachkommenden Einheiten.
- *Kleines Aufgebot:* zuerst nur Arbeiter, später eine kleine Streitmacht ohne Ausbildung und Ausrüstung.
- *Kleine Streitmacht:* zuerst ein paar Arbeiter, dann ein paar Krieger, zuletzt ein Ritter als Boss.
- *Große Streitmacht:* alles, was die KI braucht, um schnell ein Dungeon aufzubauen, dazu Angriffswellen, die das Dungeon des Spielers suchen; ein Ritter als Boss, wenn alle Wellen besiegt sind; mit Erfahrung, Klassen und etwas Ausrüstung.
- *Riesige Streitmacht:* sehr viele Angriffswellen und Verstärkung für das Dungeon der KI; zusätzlich bewacht ein Ritter als Boss das Portal.

**Streitkräfte-Modifikatoren**
- *Keiner.*
- *Demoralisiert:* Die Truppen der KI haben niedrige Zufriedenheit und betreten das Level verletzt.
- *Mobilisiert:* Die Truppen kommen schneller durch das Portal, die KI geht aggressiv vor.
- *Befestigt:* Arbeiter der KI bekommen Bonusstufen, Bonusgold; die KI greift den Spieler nicht an, sie verteidigt nur.

**Sondermodifikatoren**
- *Rivalisierender Dungeon Lord:* hat seinen eigenen Eingang, spielt wie der Spieler, ist mit allen anderen Fraktionen verfeindet.
- *Zwei Könige:* Die Guten und ihre Verstärkung sind gespalten; beide bekommen ein Portal und bekämpfen sich gegenseitig, solange der Spieler nicht entdeckt wurde.
- *Ruine:* mindestens ein Artefakt irgendwo auf der Karte, bewacht oder mit Fallen gesichert.
- *Schlafender Drache:* bewacht seinen Hort; wer ihn weckt, spürt seinen Zorn.

#### Die Regeln *(Nutzer, November 2026)*
- **0 bis 3 Modifikatoren pro Level**, auch mehrere aus einer Kategorie; manche schließen sich aus (Vulkan und gefroren). **Kein Modifikator ist häufig**: Ein Wald ist oft nur ein Wald, sonst verlieren Modifikatoren ihre Besonderheit.
- **Sichtbarkeit auf der Kampagnenkarte:** Biom immer; Biom-Modifikator, Zivilisationsstufe, Streitkräfte und Streitkräfte-Modifikator, wenn der Ort aufgeklärt ist; Zivilisations-Modifikator und Sondermodifikator erst beim Betreten des Levels.
- **Zwei Könige:** Beide Portale müssen fallen, das Böse macht keine halben Sachen.
- **Rivalisierender Dungeon Lord:** Besiegt hat er eine Chance, später als Vasall zu erscheinen; seine Kreaturen übernimmt der Spieler nicht.
- **Legendäre Modifikatoren:** extrem selten, sehr mächtig. Ausgewählt vom Nutzer:
  - *Esse der Urväter* (legendäre Zwergenschmiede): schmiedet einmalig eine legendäre Waffe für den Lord; bewacht von Schmiedegolems.
  - *Herz des Turms* (Zauberturm): ein Artefakt, das allen Kreaturen +10 auf alle Werte gibt.
  - *Drachennest:* Aus einem gestohlenen Ei schlüpft in einem späteren Level der eigene Drache.
  - *Höllenschlund:* Aus einem Riss strömen neutrale Dämonen; erobert lockt er Dämonen auch in späteren Leveln an.
  - *Grab eines gefallenen Gottes:* Der Lord lernt einen göttlichen Zauber.
  - *Sternenfall:* Auf der Karte liegt **Mythrilerz**; Ausrüstung daraus bekommt einen extrem starken Bonus auf ihre Werte.
  - *Quelle der Jugend:* der Dungeon Lord verteilt seine Fertigkeitspunkte neu und bekommt einen dauerhaften positiven Modifikator.
  - *Thron des ersten Herrschers:* Der Lord steigt auf und bekommt ein neues Aussehen, eine Fähigkeit und ein neues Aussehen für den Thronsaal.
  - *Seelenspiegel:* verdoppelt einmal eine Kreatur samt Stufe und Ausrüstung.
  - Seltenheit etwa einmal pro Welt, manchmal gar nicht; auf der Karte vielleicht nur als **Gerücht** zu sehen („man erzählt sich von …“), Genaueres erst beim Betreten.

#### Im Spiel *(`places.js`, seit November 2026)*
- `places.js` (`PLACES`): Tabellen für alle Achsen (Biome, Biom-Modifikatoren, Zivilisationsstufen, Zivilisations-Modifikatoren, Streitkräfte, Streitkräfte-Modifikatoren, Sondermodifikatoren, legendäre). Jeder Eintrag: Name, Text, Seltenheit, Ausschlüsse, Kartenwerte (`gen`), Wirkung auf die Burg (`keep`), `ready`. **Nur was schon wirkt, wird gewürfelt**; die übrigen Einträge stehen bereit und werden mit ihrem Baustein freigeschaltet.
- Beim Erzeugen der Welt würfelt `PLACES.roll` jeden Ort aus einem eigenen Zufallsstrom des Seeds: das Biom aus dem Gelände der Weltkarte (Hügel werden zu Berg, Unterreich oder Grasland, Berge manchmal zum Vulkan, viel Wasser ringsum zum See), die Zivilisationsstufe aus dem Ortstyp (selten verlassen oder unbewohnt), 0 bis 3 Modifikatoren (keiner am häufigsten).
- Die **Streitkräfte** werden nicht gewürfelt: Sie folgen der Heldenmacht der Weltwirtschaft (Größe des Rekrutenpools: bis 6 kleines Aufgebot, bis 14 kleine, bis 26 große, darüber riesige Streitmacht; verlassen: keine).
- Beim Levelstart setzt `PLACES.recipe` alles zusammen: die Kartenwerte des Ortstyps plus Biom plus Modifikatoren (addiert) und die Einstellungen der Burg (`initKeep(..., opt)`): ohne Bautrupp, Poolgröße, fertige Räume, eine Besatzung von Anfang an (Siedlung 3, Festung 5 Veteranen, sonst eine Wache am Portal), Wellen (große und riesige Streitmacht), Aufgebot ohne Ausbildung und Ausrüstung, verletzt ankommende Truppen (demoralisiert), Tempo und Ungeduld (mobilisiert), nur Verteidigung und mehr Gold (befestigt). Das Level meldet zu Beginn, was der Ort ist.
- Die Vorschau auf der Kampagnenkarte zeigt die Eigenschaften nach den Regeln der Sichtbarkeit.
- Schon wirksam: Biome außer Wüste (ohne Wurzeln, Pilze und Schlamm; neutrale Bestien in Wald und Unterreich), uralt, Fluss, verflucht (Leichen stehen als neutrale Untote auf); verlassen, unbewohnt, Dorf, Siedlung, Festung (verstärkte Mauern der Guten um Räume und Portal, die der Spieler nicht markieren kann und die zu Fels werden, wenn er den Boden dahinter nimmt; das Lager voller Gold als Hort; der Burgherr am Portal), Bergfried (mit Mauern) und besondere Orte (die bisherigen Aufbauten); alle Streitkräfte; demoralisiert, mobilisiert, befestigt.
- Als Platzhalter wirksam (Stätten: eine verborgene Kammer im Fels, weit weg von Thron und Portal, gefunden wie jede Höhle; ihr Inhalt steht als Tabelle `site` am Merkmal in `places.js`): Mystische Bibliothek (Schriftrollen), Waffenkammer (Ausrüstung mit Wächtern; die Helden tragen eine Stufe bessere Ausrüstung), Kerker (Gefangene der Spielerseite mit Wächtern; frei, sobald keine Wache mehr steht und eine eigene Kreatur neben ihnen ist), Alte Krypta (Gold, Ausrüstung, ein Relikt, untote Wächter), Ruine (Relikt, Gold, Wächter), schlafender Drache (großer Hort; der Drache erwacht, wenn jemand direkt neben ihm steht oder ihn verletzt, *Nutzer, Dezember 2026*: das Gold am Rand der Kammer lässt sich leise holen). Ein Relikt wird zum Artefakt, wenn sein Feld erobert ist, und gehört dem Spieler mit dem Sieg. Adelshaus: mehr Gold für die Gegner und „Der Adlige“, ein Champion am Portal.
- Noch nicht: gefroren, magisch, heilig, Wüste, Zauberturm, rivalisierender Dungeon Lord, zwei Könige, alle legendären Modifikatoren. Die Stätten sind Platzhalter: eigenes Aussehen, Fallen, Kerker als Raum und die genaue Beute folgen mit den Gebäuden in der Welt (Abschnitt 9.6).

#### Ideen für später *(nicht entschieden)*

Aus der ersten Ideensammlung des Nutzers (November 2026), soweit der Katalog sie nicht schon enthält:

**Ideen: Nebenziele aus der Karte** (ein Fundort trägt sein Ziel)
- *Uralter Baum:* entwurzeln (gibt es als Oberons Weg).
- *Antike Ruine:* ein mächtiges Artefakt bergen, bewacht von Fallen und einem neutralen Wächter.
- *Verlassene Bibliothek:* ein verbotenes Totenbuch finden; mit Bibliothek und Friedhof lässt sich damit ein **Lich heranzüchten**.
- *Gruft eines Kriegsherrn:* eine **verfluchte Waffe** für den Dungeon Lord (stark, mit Preis).
- *Schlafender Drache:* den Hort plündern, ohne ihn zu wecken, oder ihn wecken und zähmen.
- *Kerker der Guten:* gefangene dunkle Kreaturen befreien (ein Vampir, ein Dämon schließt sich an).
- *Heiliger Schrein:* entweihen.
- *Erkaltete Zwergenesse:* wieder anfeuern und eine einmalige Waffe schmieden.
- *Mondquelle:* heilt die eigenen Kreaturen; vergiftet schwächt sie die Helden.
- *Reliquie, Kriegsbanner der Guten:* stehlen senkt die Moral ihrer Helden.
- *Ein Prinz in der Burg:* gefangen nehmen (Lösegeld in Gold oder ein Verbündeter).
- *Zwei Könige:* einen gegen den anderen ausspielen.

**Ideen: neutrale Bausteine**
- *Neutrale Wesen:* wandern durch die Höhlen und greifen jeden an (Höhlenspinnen, Würmer, Trolle); manche schließen sich an, wenn man ihren Raum erobert.
- *Neutrale Fallen:* in Ruinen und alten Gängen (Druckplatten, Fallgitter, Rollsteine); nach dem Erobern gehören sie dem Spieler.
- *Neutrale Räume:* verlassene Bibliothek, Schmiede, Gefängnis mit Insassen, Tempel: erobern statt bauen.
- *Neutrale Abenteurer:* Schatzsucher, die beide Seiten bestehlen.
- *Lavagruben, Giftnebel, Weihwasser:* Gelände, das Wege sperrt oder schadet.

**Weitere Biom-Ideen:** Grasland mit vielen kleinen Höhlen und Flüssen; Berg mit Zwergentunneln; Wald mit Dryaden und Feen; See und Küste mit Inseln, die Brücken brauchen, und Echsen, die sich dort wohlfühlen; Sumpf mit Giftnebel in Senken und Moorleichen als Köder für Untote; Vulkan mit Glutadern (Gold, das nur in Hitze schmilzt) und Dämonenbrut; Wüste mit verschütteten Grabkammern.

**Weitere Lagen:** gesegnet (alles Wasser ist Weihwasser; wer Tempel plündert, bringt Priester dazu, die Nachbarorte zu weihen), Seuche (Hühnerfarm und Tempel werden wichtiger), Flut (der Wasserspiegel steigt, „Atlantis“), Erdbeben (unverstärkte Gänge stürzen ein), ewige Nacht (kleinerer Sichtradius), eine wandernde legendäre Bestie zum Zähmen, ein Pilgerweg (Beute, aber sie rufen Helden), Eis (gräbt sich leicht, schmilzt bei Feuer zu Wasser). *Aus Taten des Spielers:* Korrumpierte Herren und geschändete Heiligtümer verfluchen das Land ringsum; jeder Sieg alarmiert die Nachbarn (im Spiel, Abschnitt 3.4).

### 3.7 Die Level einer Welt

Alle Level werden **vollständig prozedural** erzeugt. Der **Ortstyp** auf der Overworld bestimmt, welche wiederkehrenden Elemente in der Spielkarte vorkommen:

- Ein **Elfenwald** ist auf der Spielkarte von **Wurzeln** durchzogen.
- Eine **Zwergenzivilisation** enthält **Zwergenbauwerke** (Tunnel, Hallen, Strukturen).
- **Flüsse** gibt es nur, wo der Ort sie ankündigt: das Merkmal **Fluss**, das Biom Sumpf, die Moorsiedlung, die Hydra *(Nutzer, Dezember 2026; vorher hatten 97 % der Level einen Fluss, jetzt 12 %)*.

Zwei Elfenwälder sehen also verschieden aus, fühlen sich aber gleich an. Neue Ortstypen sollen als neuer Tabelleneintrag aus Bausteinen entstehen, nicht als neuer Code.

| Ort | Charakter | Beispiel-Nebenziel |
|---|---|---|
| **Weiler** (früher Flusswasser) | Startdorf. Eine schlichte Karte ohne Wasser *(Nutzer, Dezember 2026: in beiden gespielten Leveln zog ein Fluss quer durch die Karte)*. Leichter Einstieg. | Das gesamte Dorf untergraben |
| **Zwergberg** | Siedlung des Zwergenkönigs. Viele Tunnel und Strukturen. | Gegnerischen Thronsaal erobern und ein mächtiges Artefakt stehlen; oder die Schatzkammer des Zwergenkönigs plündern |
| **Elfenwald** | Auf der Spielkarte von Wurzeln durchzogen. | Oberon unterwerfen und den Weltenbaum entwurzeln |
| **... (weitere Orte)** | Je Ortstyp ein eigener Flavour. | Noch zu entwerfen |
| **Hauptstadt des Guten** | Endziel der Kampagne. Dort wartet der Boss der Welt. | Den Boss besiegen oder unterwerfen |

### 3.8 Belohnungen

Ein Artefakt kann eine **Waffe**, eine **Rüstung** oder ein **Zauber** sein und geht **direkt an den Dungeon Lord**. Der Dungeon Lord wird mit jedem gewonnenen Level etwas stärker.
Was es gibt und wie es wirkt: Kapitel 9 (Artefakte, Fertigkeitspunkte, Perks).

### 3.9 Kreaturen von Level zu Level: Wildnis, Gefolge, Reserve

**Die Gedanken des Nutzers** (November und Dezember 2026):
- Kreaturen sind **persistent**: Wer überlebt, kommt in die nächste Region mit (Stufe, Ausrüstung, Fähigkeiten, Narben). Ein Skelett namens Kevin, das sechs Karten dabei war, kann im Finale gegen Oberon den entscheidenden Schlag tun, bevor es fällt. Das gibt dem Spiel Bindung: Verlust zählt.
- **Ein Pool je Region:** Jede Region hat nur eine begrenzte Zahl anlockbarer Kreaturen. Der Spieler lernt, mit welchem Köder er welche Kreatur anlockt, und probiert in jedem Level aus, welche er hier „extrahieren“ kann. Biom und Modifikatoren bestimmen mit, wer wo lebt.
- **Persistenz ohne das Balancing umzuwerfen:** Nähme der Spieler alle Kreaturen mit, würde die eine Hälfte verhungern, bevor die Hühnerfarm steht, und die andere rebellieren, bevor Taverne oder Arena stehen.
- Die **Gegner wachsen mit der Region, nicht mit dem Kader.** Ein Kader-Limit und die Vault (Stase) bleiben der Ausgleich nach oben. Kämpfer aus dem Ludus können später in die Kampagne wechseln.

**Drei Wege ins Level:**
- **Gelockt:** Ein Köder holt wilde Kreaturen aus der Region, in der das Level spielt *(im Spiel)*.
- **Gefolgt:** Die besten Imps und Kreaturen gehen mit dem Lord ins nächste Level *(geplant)*.
- **Nachgezogen:** Kreaturen früherer Level kommen von selbst, wenn das neue Dungeon ihnen gefällt *(geplant: die Horde wandert, unten)*.

**Ein Tor für alle:** Eine Kreatur kommt nur in ein Dungeon, das ihren Köder bietet, und nur, solange dort Platz ist (die Obergrenzen der Köder). Darum kommt nie eine Menge an, die verhungert oder rebelliert. Die einzige Ausnahme ist das Gefolge, und das ist klein.

**Gemessen vor der Wildnis** (Dezember 2026): Der Computer-Spieler hat 36 Level gespielt, sechs Welten, die ersten vier Spalten der Karte, jeweils als Angriff. Gezählt wurde jede Kreatur des Spielers, im Schnitt je Level:

| | je Level |
|---|---|
| Kreaturen, die kommen | 29 (19,5 durch den Eingang gelockt, 10 aus Leichen und Gräbern aufgestanden) |
| davon getötet | 17 |
| verhungert, Wutanfälle | 0 |
| am Ende noch da | 12, fast alle auf Stufe 1 (428 von 441) |
| Imps am Ende | 5, zwei Drittel davon auf Stufe 3 bis 5 |

- **Die Köder waren ein Fließband:** In einem Level kamen 49 Warlocks, und 95 Kreaturen starben. Ein Tod kostete nur die Wartezeit, bis der Ersatz kam, beim Warlock 50 bis 90 Ticks. Die Wildnis hat das beendet.
- **In einem Level steigt eine Kreatur kaum auf.** Erst über mehrere Level wird aus einem Rekruten ein Veteran. Das ist der Wert der Persistenz.
- **Die Imps lernen dagegen schnell.** Die besten mitzunehmen ist ein spürbarer Gewinn und ohne Risiko: Imps essen nicht, schlafen nicht und wollen keinen Lohn.
- **Der Zeitplan eines Levels** (Median): Der Schlafsaal steht bei Tick 440, die Hühnerfarm bei 750, die Bibliothek bei 1110. Die erste gelockte Kreatur kommt meist zwischen Tick 1000 und 2000. Eine Kreatur sucht nach etwa 770 Ticks Essen und beginnt nach etwa 1400 Ticks ohne Essen zu verhungern. Ein kleines Gefolge vom Start an bekommt also Essen, bevor es hungert, eine ganze Armee nicht.
- **Der Computer-Spieler baut wenige Köder** (Schlafsaal, Hühnerfarm, Bibliothek); Orks kommen bei ihm nie. Ein Mensch baut mehr.

#### Die Wildnis *(im Spiel seit dem 5.12.2026)*

**Wer wo lebt:** eine Tabelle (`FAUNA` in `game/15-horde.js`), eine Zeile je Art. Sie sagt, wie viele davon in einer gewöhnlichen Region leben und was Biom und Modifikatoren daran ändern. Eine neue Art ist eine neue Zeile. Die Zahlen sind ein Startpunkt, eingestellt wird nach Messung.

| Art | gewöhnlich | mehr im | weniger im |
|---|---|---|---|
| Fliege | 8 | Sumpf, See (×1,5) | |
| Goblin | 3 | Berg, Grasland (×1,5) | Wald |
| Ork | 3 | Grasland (×1,5) | Unterreich |
| Dunkelelf (heute der Warlock) | 4 | Unterreich, uralt (×1,5) | |
| Troll | 2 | Berg (×2), Vulkan (×1,5) | Sumpf, See |
| Echse | 2 | Sumpf, See (×3) | Berg, Vulkan |
| Spinne | 2 | Wald (×2), Unterreich (×2,5) | Grasland |
| Käfer | 2 | Unterreich (×2,5), Wald (×1,5) | |
| Höllenhund | 2 | Wald, Vulkan (×2) | |
| Dämonenbrut | 4 | Vulkan (×3) | |
| Werwolf | 1 | Wald (×2) | |
| Geist | 1 | verflucht (×3), uralt (×2) | |
| Succubus, Dunkler Priester, Dunkler Ritter | je 1 | | |
| Banshee, Vampir (selten) | meist 0 | verflucht: oft 1 | |
| Dämon (selten) | meist 0 | Vulkan: manchmal 1 | |
| Lich, Drache (selten) | meist 0 | Lich: verflucht, uralt; Drache: Berg, Vulkan | |

**Die Regeln:**

- **Gewürfelt wird je Region aus dem Seed:**
  - die Zahl aus der Tabelle, mal Biom und Modifikatoren;
  - dazu ein Zufall zwischen halb und anderthalbfach.
  - Eine gewöhnliche Art fehlt in etwa jeder siebten Region ganz. So gibt es die meisten Arten fast überall, in sehr verschiedener Zahl (Regel des Nutzers).
- **Die erste Spalte der Karte** bekommt eine feste, großzügige Wildnis. Ihre Orte sind heute schon schlicht: ein ruhiger Einstieg, auch für die Messläufe.
- **Nicht aus der Wildnis kommen:**
  - Skelette und Zombies, die aus Leichen aufstehen;
  - Ghule aus Gräbern;
  - bekehrte Gefangene.
  - Die macht das Dungeon selbst, sie bleiben unbegrenzt wie heute.
  - Gefangene in einem Kerker der Region sind schon heute begrenzt: Wer sie befreit, hat sie.
- **Die Köder bleiben, wie sie sind.** Ihre Obergrenze sagt weiter, wie viele das Dungeon halten kann. Neu ist nur: Ist die Wildnis einer Art leer, kommt keine mehr.
- **Dunkler Priester und Dunkler Ritter** verlassen die Tabelle, sobald sie korrumpierte Helden werden. Der Warlock wird dann zum Dunkelelf (Abschnitt 6.9). Heute zieht der Warlock aus den Dunkelelfen der Region.

**Was der Spieler sieht** *(entschieden am 5.12.2026: Das Spiel verrät nicht, wer wo lebt)*:

- **Herausfinden gehört zum Spiel.** Weder das Biom noch eine Nachricht sagt, wer in einer Region lebt oder nicht lebt. Der Spieler baut einen Köder und sieht, wer kommt. So lernt er, welche Kreaturen wo zu finden sind.
- **Eine einzige Nachricht**, wenn alle geködert sind: „Die Wildnis von Grünfurt ist erschöpft: Alle Kreaturen, die hier lebten, dienen euch.“
- **Die Weltkarte** zeigt nur, was der Spieler selbst aus einer Region geholt hat, etwa „von hier: 2 Orks, 1 Spinne“. Was dort noch lebt, zeigt sie nie.

**Die Zahlen:** Die Tabelle sagt, wie die Arten zueinander stehen, `FAUNA_SCALE` (heute 3), wie viele es sind. Bei Maßstab 1 gingen dem Computer-Spieler die Warlocks aus (er baut als Köder fast nur eine Bibliothek); Maßstab 3 hält das Balancing. Das Fließband ist trotzdem weg: Vorher kamen in einem Level bis zu 49 Warlocks, jetzt höchstens die Dunkelelfen der Region. Die erste Spalte bekommt das Anderthalbfache, ohne Zufall. **Später:** Bringen Gefolge und Reserve ihre Stärke, wird der Maßstab gesenkt, in Richtung des Beispiels des Nutzers (3 Fliegen, 2 Orks, 1 Höllenhund je Region).

**Im Code:** `FAUNA`, `rollFauna`, `wildHas` und `wildTake` (`game/15-horde.js`). Die Wildnis jeder Region steht in `campaign.fauna` (beim ersten Bedarf aus einem eigenen Strom `Seed|fauna|Region` gewürfelt, dann gespeichert), im Level in `state.war.fauna`, was der Spieler geholt hat in `campaign.lured`. Alle Köder ziehen daraus: die Köder-Tabelle `LURES` und die vier Sonderwege für Fliegen, Höllenhunde, Käfer und Warlocks (der Warlock zieht aus den Dunkelelfen). Die Sonderwege sind noch eigene Funktionen; besser würden sie Zeilen von `LURES` *(offen)*. Außerhalb der Kampagne (Sandkasten, Tests) gibt es keine Wildnis.

#### Das Gefolge *(geplant; der Nutzer: „unsicher, erst einmal so, darauf aufbauen und testen“, und am 6.12.2026 mit der Horde, die wandert, bestätigt)*

- Nach einem gewonnenen Level gehen die **besten Imps und Kreaturen** mit dem Lord ins nächste Level.
  - Sie stehen beim Start am Thron, satt und ausbezahlt.
  - Heute schon kommen so die bekehrten Bosse (`campaign.allies`) in jedes Level.
- **Wie viele:**
  - Der Grundwert sind 2 Imps und 1 Kreatur.
  - Die neue Fertigkeit **„Gefolge“** bringt mehr: je Punkt 2 Imps oder 1 Kreatur. Das sind zwei Zeilen in der Fertigkeitenliste.
- **Wer mitgeht:**
  - Zuerst die höchste Stufe, dann die meiste Erfahrung.
  - Ein Fenster nach dem Sieg zeigt die Auswahl, so wie beim Start einer Welt das Fenster der Stase.
  - Der Spieler kann tauschen, muss aber nicht.
- **Warum es klein bleibt:**
  - Am Start gibt es noch keine Hühnerfarm und wenig Gold.
  - Zwei, drei Kreaturen bekommen Essen, bevor sie hungern (Messung oben).
  - Imps brauchen nichts, darum dürfen es mehr sein.
- **Was es bringt:**
  - Ein Imp auf Stufe 4 gräbt vom ersten Tick an schneller.
  - Eine starke Kreatur schützt die ersten Ticks.
  - Das hilft genau dort, wo der Lauf heute wackelt: in der frühen Phase gegen die ersten Helden.
- **Spezialisierung** *(Idee des Nutzers)*: Das Gefolge könnte ein Wert der Spezialisierung sein: Untote, Bestien oder Horde. Am Gipfel jeder Spezialisierung könnte eine legendäre Einheit stehen (der Lich bei den Untoten, der Drache bei den Bestien; für die Horde offen). Das passt zu „ein Lich je Dungeon“ (Abschnitt 6.6, „Der Lich: der Traum jedes Zauberers“).

#### Die Reserve *(entschieden am 6.12.2026: die Horde wandert, unten)*

**Was der Nutzer will** (5.12.2026): Wer nicht folgt, bleibt zurück und lebt im Dungeon, das der Spieler gebaut hat. Vielleicht greifen die Guten diese Regionen an, um sie zurückzuerobern. Vielleicht wandern Kreaturen von selbst in Dungeons, die ihnen besser gefallen: Die böse Horde ist nicht diszipliniert. Veteranen kommen nicht einfach von selbst; sie ziehen nach, wenn alle Wilden ihrer Art in der Region geködert sind und mindestens zwei weitere Bedingungen gelten. Eine riesige Reserve darf kein automatischer Sieg sein.

Zur Wahl standen zwei Wege; der Nutzer hat den Vorschlag gewählt, der beide verbindet.

**Weg A, die lebende Reserve:**
- Wer nicht folgt, bleibt im Dungeon seiner eroberten Region und lebt dort.
- Er zieht nach, wenn die Wildnis seiner Art im neuen Level erschöpft ist und weitere Bedingungen gelten.
- Die Guten greifen besetzte Regionen an.
- Kreaturen wandern in Dungeons, die ihnen besser gefallen.

**Weg B, zurück in die Wildnis** (einfacher):
- Ein Wert (Stufe oder Fertigkeit) sagt, wie viele Kreaturen mitkommen.
- Der Rest geht zurück in die Wildnis und kann wieder geködert werden, mit Ausrüstung, Klasse und Stufe.
- Die Entdeckung, dass Kreaturen aus früheren Leveln wieder zur Hilfe kommen, könnte das Schöne daran sein.
- Ein Spieler kann sagen: „Ich gehe nur auf Orks.“ Er rollt langsam an, weil die Horde nach und nach eintrifft, wenn sein Dungeon für sie attraktiver wird.

#### Die Horde wandert (A und B in einem) *(geplant; Vorschlag von Claude, vom Nutzer am 6.12.2026 gewählt: „ja, stimme zu“)*

Die Reserve ist kein Lager, aus dem der Spieler schöpft. Sie ist eine Bevölkerung, die lebt und wandert.

- **Wer nicht folgt, bleibt zurück**, mit Namen, Stufe, Klasse und Ausrüstung. Er lebt im Dungeon seiner eroberten Region (A).
- **Die Horde ist nicht diszipliniert.**
  - Ohne Lord sinkt ihre Laune dort langsam: kein Lohn, keine Ordnung.
  - Wem es nicht mehr gefällt, der verlässt das Dungeon und ist wieder ein Wilder (B).
  - So schrumpft eine große Reserve von selbst, wenn niemand sich um sie kümmert.
- **Sie zieht in ein neues Dungeon nach**, wenn drei Dinge zusammenkommen:
  1. Die Wildnis ihrer Art in der Region des neuen Levels ist erschöpft. Erst wird vor Ort extrahiert (Bedingung des Nutzers).
  2. Das neue Dungeon gefällt ihr besser als ihr jetziges (die Vorlieben, Abschnitt 6.9). Wer ein gutes Dungeon für Orks baut, bekommt seine Ork-Veteranen zurück. Das ist das „Ich gehe nur auf Orks“ des Nutzers, das langsam ins Rollen kommt.
  3. Es ist Platz: die Obergrenzen der Köder, wie heute.
  - Dazu vielleicht der Weg: Aus fernen Regionen dauert er länger.
- **Die Entdeckung:**
  - Eines Tages steht am Eingang ein Ork mit Namen, auf Stufe 4, mit dem Schwert aus dem dritten Level.
  - Niemand hat ihn gerufen. Er kam, weil das Dungeon ihm gefällt.
- **Die Guten greifen besetzte Regionen an**, um sie zurückzuerobern.
  - Wer dort lebt, verteidigt sie.
  - Fällt eine Region, sterben ihre Kreaturen oder fliehen in die Wildnis.
- **Warum das kein „Ich gewinne“-Knopf ist:**
  - Der Spieler kann nichts abrufen. Er kann nur Dungeons bauen, die gefallen, und Regionen halten.
  - Veteranen kommen spät im Level, erst nach der Wildnis, einzeln und nur so viele, wie Platz ist.
  - Eine große Reserve ist verteilt, wandert ab und muss verteidigt werden.
- **Bauen in Schritten:**
  - Weg B ist der Kern davon: Wer nicht folgt, wird ein wandernder Veteran.
  - Mit B anfangen und A darauf aufbauen: das lebende Dungeon, die Laune ohne Lord, die Angriffe auf besetzte Regionen.

**Verworfen: der Ruf** *(Nutzer, 5.12.2026)*: ein Zauber, der Veteranen und Wilde aus eroberten Regionen ins Level holt. „Das ist mir zu einfach, weil es ein ‚Ich bekomme Macht‘-Knopf ist, der andere Spielmechaniken trivialisiert, ohne Spielspaß.“ An seine Stelle tritt das Nachziehen.

**Was bleibt, wie es ist:** Die Vault bleibt der einzige Weg über das Ende eines Laufs hinaus; Gefolge und Reserve gelten nur innerhalb eines Laufs. Die Karte ändert sich nicht (`WORLD_GEN` bleibt).

#### In Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen.
1. **Die Wildnis** *(im Spiel, mit der Nachricht „Die Wildnis ist erschöpft“ und der Weltkarte „Von hier geholt“)*.
2. **Das Gefolge:** die Auswahl nach dem Sieg (wie das Fenster der Stase beim Start einer Welt), der Start am Thron, die Fertigkeit „Gefolge“ (`campaign.follow`, im Format der Vault: `vaultEntryOf`, `restoreFromVault`). Messen mit ganzen Läufen: die frühe Phase, Hunger und Unmut am Anfang.
3. **Die Reserve:** Weg B zuerst (wer nicht folgt, wird ein wandernder Veteran), danach Weg A (das lebende Dungeon, die Laune ohne Lord, die Angriffe auf besetzte Regionen). Messen: Wird der Lauf zu leicht?
4. **Später:** Die Besatzung verteidigt ihre Region gegen die Heere der Guten. Ein Bestiarium merkt sich über Läufe hinweg, welcher Köder welche Art lockt (nur Wissen, keine Stärke).

### 3.10 Das Finale und Neues Spiel+ *(im Spiel)*

- **Das Finale: Herakles in der Hauptstadt.** Eine große ummauerte Halle mit einem Tor, in der Mitte Herakles, vier Paladine als Wächter und am Altar gegenüber das Löwenfell. Zwei Wege wie bei den Pforten: direkt (ihn besiegen) oder listig (das Fell nehmen, dann ihn korrumpieren). Solange das Fell hängt, erleidet er nur ein Viertel des Schadens. Bei halbem Leben tobt er (schneller, ruft Paladin, Ritter, Bogenschütze).
- **Neues Spiel+:** Der Sieg in der Hauptstadt beginnt eine neue Welt aus dem Seed des Laufs. Behalten werden Fertigkeiten, Artefakte, der Fluch, die Verbündeten, die Welt-Uhr (die Runden zählen weiter) und die Fertigkeitspunkte (+3). Die Heldenmacht wächst je Neues Spiel+ um ein Viertel, der Dungeon Lord startet drei Stufen höher. Niederlage bleibt Permadeath. Ohne Obergrenze (Abschnitt 9.7).
- **Ein Finale, vorerst** *(Nutzer, 6.12.2026: „vorerst einer“)*: Das Finale ist immer Herakles. Andere Herren je Welt können später dazukommen.

## 4. Das Level

Das Regelwerk des Levels ist der Entwurf des Nutzers „GODHAND“: ein einziges Verb, das definiert, wie jedes Wesen in diesem Dungeon mit allem interagiert, ob von der KI gesteuert oder vom Spieler besessen. Seine Teile stehen in diesem Kapitel (die Kernregel, die Hand des Spielers, die Imps) und in den Kapiteln 5 (Räume), 6 (Kreaturen), 7 (Kampf), 8 (Entscheiden) und 11 (Darstellung). **Wer Spielregeln ändert, liest zuerst diese Kapitel.**

### 4.1 Ziel, Sieg und Niederlage

Jedes Level ist ein Spielabschnitt im Stil der Dungeon-Aufbauspiele. Sein **Kern ist Aufbau und Verteidigung des Dungeons**: graben, bauen, Kreaturen versorgen, Helden abwehren.

**Primärziel — immer gleich:** das feindliche Portal erobern.
**Nebenziele — je Ort verschieden** (Abschnitt 3.6), z. B. „plündere die Schatzkammer des Zwergenkönigs“. Sie belohnen den Spieler, zum Beispiel mit einem Artefakt.
**Niederlage:** der eigene Thronsaal geht verloren. Das beendet den ganzen Run (Permadeath).

**Zwei Spielweisen, ein Dungeon Lord:**

| Dungeon Lord … | Spielgefühl |
|---|---|
| sitzt auf dem Thron | Management-RTS: graben, bauen, Kreaturen und Räume verwalten |
| steht auf (per Besessenheit) | Top-down-Action wie *Overlord*: der Lord kämpft und erledigt persönlich, was nur er kann |

Den Dungeon Lord selbst zu steuern setzt den Zauber **Besessenheit** voraus, genau wie bei jeder anderen Kreatur. Der Lord ist von Haus aus **etwas stärker** als eine Kreatur derselben Stufe.

### 4.2 Die Karte

- **Größe** je Ortstyp S, M, L oder XL (66×44 bis 104×70 Felder), je Ort 90 bis 115 % aus dem Seed. In Thronnähe liegen immer mindestens 12 Goldfelder. Der erste Ort ist schlicht: keine Modifikatoren, Grasland, ohne Wasser.
- **Gelände:** Biome, Höhlen, Seen, Lava, Grundfels; Flüsse nur, wo der Ort sie ankündigt (Merkmal Fluss, Sumpf, Moorsiedlung; Abschnitt 3.7).
- **Der Heimatgürtel** *(Nutzer, Dezember 2026: man grub schnell in eine große Höhle, die das eigene Dungeon mit dem des Gegners verband, und der Aufbau fiel weg)*: Um den Thron liegt ein Ring aus festem Fels (`HOME_BAND` in `terrain.js`, etwa 22 bis 28 Felder Weg vom Thron mal der Wurzel der Kartengröße, der innere Rand wellig). Keine Höhle, kein Tunnel, Fluss oder See, keine Lava, Stätte oder Bosshalle öffnet sich darin. Drinnen liegen das eigene Gebiet mit eigenen kleinen Höhlen und der Eingang, dahinter beginnt die Welt mit dem Portal. Hindurch kommt nur, wer gräbt, der Lord wie die Helden.
- **Nebel:** Ungesehenes sieht aus wie Fels. Gold und Grundfels sind immer sichtbar; ein Diamantfeld sieht vor dem Fund wie Gold aus.
- **Die Wildnis im Heimatbereich:** neutrale Tiere und bewachte Kammern (Abschnitt 3.9).

#### Höhlen spüren *(Nutzer, November 2026: „Imps sind erfahrene Gräber, die merken, wenn sie sich auf einen Hohlraum zugraben“)*
- Unentdeckte Höhlen sehen aus wie Fels, auch ihr Wasser (vorher sah man Höhlenwasser durch die Wand, sobald der Nebel dort aufhellte). Markierungen und Klicks auf getarnte Höhlenfelder verhalten sich wie auf Fels, auch in 3D (vorher verriet eine Lücke in den Markierungen die Höhle).
- **Aufdecken:** Eine Höhle deckt sich ganz auf, sobald ein Wesen im Licht darin steht oder eine eigene Kreatur oder eigener Boden direkt daneben liegt (`updateFog`). Ein laufender Körper versteckt sich nie im Fels.
- Steht ein Imp vor der letzten Wand zu einer unentdeckten Höhle, hört er den Hohlraum und gräbt nicht weiter: Alle Markierungen entlang dieser Höhle verschwinden, eine Meldung sagt es. Markiert der Spieler die Stelle erneut, bricht der Imp durch (`breakIn`). Wer durchbricht, bekommt „Höhle entdeckt“ (mit Wasser oder ohne), die ganze Höhle wird sichtbar.
- Vorbild ist das Graben auf eine Wasserader zu; die Höhle bleibt dabei verborgen, nur dass dort etwas ist, wird verraten.

### 4.3 Die Kernregel: Interact

> Jede Handlung ist ein **Interact** auf eine Kachel.
> Was geschieht, bestimmt das **Ziel**. Wie gut, bestimmt der **Akteur**.

**Auch Bewegung ist Interact.** Außer Reichweite → hinlaufen. In Reichweite → Rezept ausführen. Die Trennung zwischen Wegsuche und Arbeit entfällt vollständig.

Reichweite gehört zum **Rezept**, nicht zur Kreatur: Graben 1, Blitzstab 4, Teleport sehr viel mehr. Damit entfällt jede Blickrichtung.

#### Ablauf

1. **Zielen** — Kachel innerhalb der Rezeptreichweite.
2. **Rezept bestimmen** — aus Akteur (Art, Beruf, Inventar, Checkliste, Eigenheiten) und Ziel (Typ, Markierung, Inhalt, Besitz). **Immer genau eines.**
3. **Annähern** — außer Reichweite: hinlaufen, bei Ankunft neu bewerten.
4. **Würfeln** — Treffer oder Fehlschlag.
5. **Wirken** — Arbeitspunkte des Ziels sinken, Akteur erhält Erfahrung.
6. **Auslösen** — bei null greift der Effekt.

**Ein Fehlschlag bewirkt exakt nichts.** Bei Wand, Huhn oder Gegner gleichermaßen.
**Interact ins Leere** = Inspizieren.

#### Arbeitspunkte liegen am Ziel

- Zwei Imps an derselben Wand addieren ihre Arbeit.
- Wird eine Kreatur weggenommen, bleibt der Fortschritt.
- Kein Killstealing — wer schlägt, bekommt Erfahrung.

| Ziel | Arbeitspunkte |
|---|---|
| Gegenstand aufheben | 1 |
| Territorium beanspruchen | 3 |
| Fels abbauen | 20 |
| Bedrock | unendlich |

#### Eindeutigkeit bei mehrdeutigen Zielen

Ein **sichtbarer Zustand in der Welt** entscheidet — nie ein zweiter Knopf.

| Ziel | Zustand | Ergebnis |
|---|---|---|
| Fels | **markiert** | abbauen |
| Fels | unmarkiert, an eigenem Gebiet | verstärken |
| Fels | unmarkiert, ohne eigenes Gebiet | nichts |

### 4.4 Generische Jobs

Ein Job ist kein Verhalten, sondern ein **Auftrag mit Parametern**. Erz holen und Eisen holen sind derselbe Job mit anderem Ziel. Ein Buch schreiben und an der Puppe trainieren sind derselbe Interact mit anderem Ziel.

| Job | Was die Kreatur tut | Parameter |
|---|---|---|
| **holen** | Objekt nach Filter suchen und aufnehmen | Objektfilter |
| **bringen** | Getragenes zum passenden Ziel tragen | Zielfilter |
| **bedienen** | Eine Station bearbeiten, bis ein Ergebnis entsteht | Station, Aufwand, Ergebnis |
| **suchen** | Umherziehen und Unbekanntes prüfen | Prüffilter, Ergebnis |
| **üben** | Auf ein Ziel einwirken, das nicht zerstört wird | Ziel, Belohnung |
| **bewachen** | In Raumnähe bleiben, Feinde angreifen | Radius |
| **bekehren** | Auf einen Gefangenen einwirken | Zielkreatur |
| **opfern** | Kreatur oder Gegenstand auf einem Altar darbringen | Ziel, Gegenleistung |
| **kämpfen** | Gegner angreifen, bis er besiegt ist | Zielkreatur |
| **verwahren** | Etwas an seinen Platz räumen | Zielfilter |
| **entlassen** | *Systemjob — jeder Raum besitzt ihn* | — |

**`entlassen` hat jeder Raum.** Er ist die einzige Möglichkeit, wie eine arbeitende Kreatur wieder zu ihren eigenen Wünschen kommt. Ausgelöst durch Bedürfnis-Schwellenwert oder den Spieler.

#### Beispiel: derselbe Job, verschiedene Ziele

| Aufgabe | Job | Ziel |
|---|---|---|
| Gold einlagern | bringen | Lagerkachel, Filter Gold |
| Erz zur Schmelze | bringen | Rennofen |
| Buch ins Regal | bringen | freies Regal |
| Leiche zur Farm | bringen | Futtertrog |
| Eisen schmieden | bedienen | Schmiedestation |
| Luppe hämmern | bedienen | Amboss |
| Wissen finden | suchen | alles Unbekannte |
| Trainieren | üben | Trainingspuppe |
| Buch schreiben | bedienen | Schreibpult |

### 4.5 Eigenschaften statt Kombinationstabelle

#### Warum keine N:N-Matrix

Bei 45 Kreaturen, 18 Räumen und 45 Gegenständen hätte eine echte Kombinationstabelle mehrere tausend Felder. Sie wäre nach zwei Erweiterungen unpflegbar, und jede neue Kreatur bräuchte Dutzende neuer Zellen.

> **Umkehrung: Der Empfänger stellt eine Frage. Das Objekt antwortet.**

Der Tempel fragt nicht „was bist du?", sondern „welchen Opferwert hast du?". Er kennt keine einzige Kreatur und keinen einzigen Gegenstand.

| Raum | Frage | Wer antwortet |
|---|---|---|
| **Tempel** | Opferwert? | alles — Kreatur: Stufe × Seltenheit · Ausrüstung: Materialwert |
| **Arena** | Kampfwert? | Kreaturen; Gegenstände antworten **null** und liegen nur herum |
| **Taverne** | Nährwert? | Huhn, Leiche |
| **Schmelze** | Metallgehalt? | Erz, Ausrüstung |
| **Gefängnis** | Bekehrbar? | feindliche Kreaturen |
| **Friedhof** | Bestattbar? | Leichen |
| **Schmiede** | Rohstoff? | Eisen |
| **Labor** *(geplant)* | Essenz? | Huhn, Eisen, Erz, Glieder (Abschnitt 5.5) |

**Der Aufwand wächst additiv statt multiplikativ.** Eine neue Kreatur braucht eine Handvoll Eigenschaftswerte, keine Zeile in jeder Tabelle.

#### Kein Interact ist ein Blindgänger

Jeder Raum hat ein **Rückfall-Rezept**: Passt nichts, liegt das Ding einfach da und kann wieder aufgehoben werden. Besser als eine erfundene Wirkung.

Viele vermeintliche Sonderfälle lösen sich dadurch von selbst — und werden zu Spielzügen:

| Fall | Was geschieht | Warum es gut ist |
|---|---|---|
| Waffe in die **Arena** | liegt da, der nächste Kämpfer hebt sie auf | Der Spieler kann seinen Champion heimlich aufrüsten |
| Waffe ins **Gefängnis** | der Gefangene hebt sie auf | Bewaffneter Gefangener wehrt sich, bricht vielleicht aus |
| Waffe in den **Tempel** | Opferwert = Materialwert | Meisterliche Ware bringt mehr Gunst |
| Feind **opfern** | Opferwert = Stufe × Seltenheit | Ein gefangener Paladin ist ein großes Opfer |
| Feind in die **Arena** | er kämpft | Genau das, was die Arena tut |

### 4.6 Kachelbelegung und Bewegungsmalus

Jede Kachel bremst nach dem, was auf ihr liegt — **ohne Unterscheidung**, ob Gegenstand oder Kreatur. Der Malus stapelt mit der Anzahl.

| Ursache | Wirkung |
|---|---|
| Eigenes Territorium | volle Geschwindigkeit |
| Neutraler oder feindlicher Boden | leichte Verlangsamung |
| Wasser | starke Verlangsamung |
| Jedes lose Objekt auf der Kachel | stapelnder Malus |
| Jede weitere Kreatur auf der Kachel | derselbe stapelnde Malus |

**Auch Verstautes bremst** *(Nutzer, Nachtrag; zuerst war Verstautes ausgenommen)*: Lagerräume kosten nichts zu bauen; ohne Malus würde der Spieler schlicht jeden Korridor zum Lager erklären. Diegetisch ist es ohnehin stimmiger: Eine Kreatur, die sich durch eine prallgefüllte Kammer schiebt, kommt langsamer voran.

Das macht Ordnung mechanisch wertvoll und Raumplanung wichtig: Ein Engpass voller herumliegender Beute wird zum echten Nadelöhr.

**Gemessen:**

| Lage | Kachelkosten | 10 Kacheln mit Tempo 1,0 |
|---|---|---|
| Eigener Boden, leer | 1,00 | 10 Ticks |
| Neutraler Boden | 1,30 | 13 Ticks |
| Eigener Boden, 2 Gold | 1,70 | 18 Ticks |
| Eigener Boden, 3 Gold | 2,05 | 19 Ticks |
| 3 Gold + 3 Kreaturen | 3,55 | — |
| **Deckel** | **6,00** | niemand bleibt völlig stecken |

Je Gegenstand +0,35 · je weiterer Kreatur +0,50.

Ein volles Lagerhaus halbiert also grob das Tempo — spürbar, aber nicht lähmend. Genau der beabsichtigte Preis dafür, dass Lagerräume nichts kosten.

**Ausnahmen** sind die passiven Fähigkeiten einiger Arten: Fliegen fliegen, Geister sind körperlos, Trolle schieben sich durch (Abschnitt 6.10).

### 4.7 Die Hand des Spielers

Der Spieler ist ein Gott, der in die Simulation eingreift. Er hat dafür wenige Werkzeuge, und jedes folgt den Regeln der Welt.

#### Der Aufheben-Zauber

**Absolute Autorität.** Die Interventionsfunktion des Spielers gewinnt immer.

| Aktion | Folge |
|---|---|
| Kreatur in vollen Raum setzen | Raum entlässt eine andere |
| Imp neben Grabauftrag setzen | Imp gräbt diesen Bereich |
| Kreatur in verstärkten Eingang setzen | verlässt das Dungeon endgültig |
| Ausrüstung auf Kreatur fallen lassen | wird ausgerüstet, wenn nutzbar |

**Alles ist aufhebbar** *(Ziel)*: Der Aufheben-Zauber soll auf **alles** in der Welt wirken: Kreatur, Stein, Artefakt, Waffe, Huhn, Imp. Dafür gibt es keine Ausnahmeliste, nur eine Regel. *(Heute greift die Hand Kreaturen, Imps, Bewusstlose, Leichen, Gold und Gegenstände.)*

#### Besessenheit

Mit dem Zauber **Besessenheit** übernimmt der Spieler eine Kreatur und steuert sie selbst (Ich-Perspektive). Er kann damit genau das, was die KI mit derselben Kreatur kann, über dieselben Wege (Possession-fest, Kapitel 1). Auch den Dungeon Lord steuert man nur so (Kapitel 9).

#### Zauber, die in jedem Modus gelten

**Wo ein Zauber wirkt (Kampagne, Dezember 2026):** Boden der Gegner sind ihre Räume, Gänge, die Schatzkammer, das Weltportal und Ruinen (`enemyGround`).

| Wirkt auf | Wo | Beispiele |
|---|---|---|
| nur eigene Kreaturen und Imps | überall, auch im Feindgebiet | Rückzug, Berserk, Besessenheit, eigene Kreaturen aufheben |
| die Welt oder den Gegner | nur auf eigenem oder neutralem Boden | Gold, Gegenstände, Leichen und fremde Wesen aufheben, alles Absetzen, künftige Schadenszauber (`homeOnly:true` in `GOD_SPELLS`) |
| Angriff | überall | Banner |

Die Hand greift überhaupt nur **eigene Kreaturen, Bewusstlose und Leichen** (dazu Gold und Gegenstände); einen fremden Helden auf den Beinen hebt sie nicht auf (Dezember 2026).

So holt man eigene Kreaturen aus dem Feindgebiet zurück, kann aber kein Gold aus der Schatzkammer der Gegner nehmen und dort nichts hineinzaubern: Der Verteidiger hat mit Zaubern einen kleinen Heimvorteil (`spellGroundOk`, `ownPickAt`).

**Rückzug** (Reichweite 3, Wartezeit 300 Ticks)
- Kampagne: Die eigenen Kreaturen und Imps um das gewählte Feld werden in den Thronsaal versetzt.
- Arena und Ludus: beendet den Kampf. Niemand geht verloren. Im Ludus zählt es als Niederlage ohne Tod (+2 Gold Trost), auch in einer Turnierrunde; die Runde ist nicht gewonnen.

**Berserk** (Reichweite 2, Wartezeit 200 Ticks)
- Betroffene Kreaturen kämpfen bis in den Tod: sie fliehen nicht und geben nicht auf. Dazu kommt ein Kampfbonus: Stärke ×1,35, Tempo ×1,15. In der Kampagne hält es 400 Ticks, in einem Kampf bis zu dessen Ende.
- **Imps:** Stehen Feinde im Thronsaal, werden alle Imps von selbst berserk (solange sie dort stehen). Im Ludus bekommt ein gerufener Imp (Schriftrolle „Imp rufen") sofort Berserk; er geht nach dem Kampf verloren.

**Banner** (nur Kampagne, 200 Gold) *(Nutzer, November 2026: „ein Zauber: man zahlt etwas Gold, platziert ein Banner als Sammelpunkt; Kreaturen, die kämpfen wollen, laufen hin und greifen alles auf ihrem Weg an; ein Banner im feindlichen Thronraum ist der finale Angriff“)*
- Auf gesehenen, freien Boden. Eine Seite hat einen Banner; neu gesetzt wandert er, ein Klick auf ihn holt ihn ein.
- Kreaturen, die kämpfen wollen (kämpfen können, kein Arbeiter, Moral ab 45, nicht verhungert oder erschöpft, nicht an einen Wachposten gebunden; nicht der Dungeon Lord, er hält den Thron), lassen alles liegen und laufen hin; was ihnen unterwegs begegnet, greifen sie an (der Kampf geht vor). Am Banner sammeln sie sich. Im Weltportal ist er der letzte Angriff.
- Die Burg der Guten benutzt denselben Banner, nur auf Boden, den sie gesehen hat (`placeBanner`, `keepDirector`, Abschnitt 4.9).

**Schriftrollen im Ludus:** Rückzug 50 Gold, Berserk 35, Imp rufen 25 (Bücherei, Beute, Ereignisse), Abschnitt 10.3.

Code: `spells.js` (Rückzug, Berserk, Imp-Berserk, Banner), Anbindung in `arena.js` (`arenaCast`), im Zauber-Reiter des Spiels und in `game/03-combat.js` (`shouldFlee`).

### 4.8 Imps: Graben, Bauen, Erobern

- **Markieren** (auch über Getarntem, ohne verräterische Lücken), **graben**, **verstärken**, **erobern**. Feindliche Räume werden als Ganzes erobert (`enemyRoomTiles`, `state.roomClaims`): ein gemeinsamer Arbeitsvorrat, so groß wie alle Felder zusammen. Abreißen nimmt auch Baupläne und Grabaufträge zurück.
- **Imps fliehen immer** vor Feinden (ihre passive Fähigkeit, Abschnitt 6.10). Die Arbeiter beider Seiten (Imps und die Handwerker der Gegner) kämpfen nur gegen die Arbeiter der anderen Seite und fliehen vor allen anderen (`isLaborer`, `laborerAvoids`); Berserk hebt das auf. Wie Imps vor schnellen Helden geschützt werden, soll aus dem Kampf kommen, nicht aus dem Weg der Imps (Abschnitt 7.9).
- **Arbeit nach Punkten** *(Dezember 2026)*:
  - Vorne und fest kommen: Abliefern, was getragen wird; Gefangene füttern; die Taverne (ein Imp); die Hühnerfarm füttern; das Badehaus heizen.
  - Der Rest wird gewogen (`IMP_JOBS`, `chooseImpJob`): Jede Arbeitsart bietet ihr nächstes Ziel. Punkte = Gewicht − Weg × `IMP_DIST_W` − `IMP_CROWD_W` je anderem Imp an derselben Arbeit im Umkreis.
  - Gewichte: Gefangenen einsammeln 80, Gold 60, Graben 58, Bauen und Brücke 52, Erz 48, Eisen 46, Schmelze beliefern 44, Erobern 42, Diamantfeld 32 (mit 8 unter dem Verstärken blieb der Schatz in einem Level 5000 Ticks leer), Leiche 30, Gegenstand 28, Verstärken 22.
  - Der Weg zählt bei Graben, Bauen und Brücke nur so weit, dass ein Auftrag des Spielers einen Punkt über dem Verstärken bleibt (`IMP_ORDER_FLOOR`).
  - Die Arten werden nach Gewicht absteigend geprüft; sobald ein Gewicht die beste Punktzahl nicht mehr schlagen kann, endet die Suche.
  - Es fehlen noch Trägheit, ein abklingender Hinweis des Spielers und Zufall je Imp (der Plan „Nähe schlägt Priorität“, Abschnitt 13.2).
- **Verstärkte Wände** *(Regeln des Originals, Entscheidung des Nutzers, November 2026; vorher ein Tauziehen um die Mehrheit der Felder rings um die Wand, das jede Ecke verwundbar machte)*: Die andere Seite kann eine verstärkte Wand **gar nicht** aufgraben. Eine verstärkte Wand fällt in normales Gestein zurück, wenn kein Boden ihres Besitzers mehr an sie grenzt: Wer sie abschneiden will, muss den Boden dahinter nehmen. Helden vor einer verstärkten Wand belagern sie (graben den Fels davor aus und warten auf einen Weg). Diamantfelder rührt kein Held an. Später: Spezialisten oder ein teurer Zauber zum Mauerbrechen, sobald die Gegner selbst Wände verstärken; die Fähigkeit Mauerbruch (Zwerg, Troll, Riese, Gnom) bricht eine Wand heute schon, wenn der Spieler die Kreatur übernimmt.

### 4.9 Die Gegner im Level: die Burg der Guten

*(Richtung vom Nutzer vorgegeben; Stufe 1 bis 4 im Spiel, `keep.js`)* Die Kräfte des Guten bekommen eine **spielergleiche Wirtschaft**, plus die **Kartenboni** der Region. Sie bauen ein eigenes Dungeon auf (die Guten nennen es Burg, Lager oder Hain), mit **denselben Räumen** wie der Spieler, nur mit anderem Aussehen, und mit **Kreaturen, die die des Spielers spiegeln**: dieselben Klassen, je Seite ein anderer Name (Abschnitt 6.5). Das ersetzt die starren Wellen aus dem Portal: Heldentrupps sind das, was die Wirtschaft der Guten hervorbringt.

- **Das Portal ist ihr Herz.** Es entspricht dem Thronsaal des Spielers. Das Portal zu erobern bleibt der Sieg, und wer den Bau der Guten stört, sabotiert ihre Truppen schon im Level.
- **Spiegel statt Sonderregeln.** Gleiche Räume (Lager, Schlafsaal, Bibliothek, Hühnerfarm, Arena, Schmelze, Schmiede) mit gleicher Wirkung, gleiche Bedürfnisse der Kreaturen. Die Guten bauen mit eigenen Arbeitern (Spiegel der Imps; heute die Handwerker, geplant der Yulelad, Abschnitt 6.3), graben, bauen Räume und stellen Wachen auf.
- **Kartenboni statt Kampagnen-Zahlen.** Die Heldenmacht der Overworld (Nachschub, Rüstung, Ausbildung, Magie, Befestigung) bestimmt Startvorrat, Baugeschwindigkeit, Raumstufen und freigeschaltete Technik: Eine Zwergenschmiede liefert Plattenrüstung früh, Farmland mehr Rekruten, ein Magierturm mehr Zauberer.
- **Lernbar:** Der Spieler sieht, was die Guten gebaut haben (Schmiede steht, Lager läuft) und kann gezielt dort angreifen. „Greife ich die Schmiede an, damit die Helden keine Plattenrüstung tragen?“ gilt dann innerhalb des Levels wie auf der Karte.
- **Bosse** wohnen in diesem Bau und führen ihn: Alberichs Hallen sind ein Zwergen-Dungeon, Oberons Hain ein Elfen-Dungeon, Camelot eine Menschenburg.
- **Stufen der Umsetzung:** (1) der Bau der Guten ist sichtbar und angreifbar, mit abstrakter Produktion, und speist die Trupps; (2) Besitz von Boden und Räumen wird verallgemeinert (Spieler und Gute), Arbeiter der Guten bauen selbst; (3) Kreaturen und Bedürfnisse der Guten spiegeln die des Spielers; (4) Kartenboni steuern Startvorrat, Raumstufen und Technik.

**Was die Gegner heute tun:**

- **Gegner warten nicht auf den Spieler.** Handwerker und Rekruten arbeiten ab Levelbeginn; ein Späher sucht den Spieler.
- **Späher graben sich selbst zum Spieler durch** und suchen dabei die Wände nach Schwachstellen ab: Helden graben durch jede unverstärkte Wand, die Route bevorzugt unverstärkte Wände.
- **Feste Feindmenge pro Level** *(Entscheidung des Nutzers)*: Jedes Level hat einen festen Pool an Feinden, **keine Endloswellen**. Der Pool ist die Summe seiner Wellen (`keepPoolTotal`); ihre Zahl wächst mit der Heldenmacht des Ortes (Abschnitt 3.4). Die Burg rekrutiert daraus und greift mit dem Banner geschlossen an. Der letzte Rekrut ist **der Ritter**, zwei Stufen über den anderen und schwer gerüstet, wenn der Ort keine Nebenziele hat; auf ihn steht ein Kopfgeld. Sind alle besiegt, bleibt nur das Portal.
- **Gegner bringen Ausrüstung mit:** Helden tragen Waffen, Rüstung und Schilde nach Klasse und Stufe (Barbar Axt, Dieb Schwert und Buckler, Magier Zauberstab, Ritter Plattenrüstung und Schild). Man sieht sie an der Figur.
- **Die Angriffe sind der Pentest gegen die Verteidigung des Spielers** *(Entscheidung des Nutzers)*: Dass Helden eine perfekt verstärkte Wand nicht durchbrechen, ist kein Fehler. Ein echter Spieler wartet nicht statisch, er wägt zwischen **Expansion und Verteidigung** ab: Bei Goldmangel muss er zur nächsten Ader durchgraben und riskiert damit einen Durchbruch. Schwachstellen sind ein Risiko, aber auch ein Werkzeug: Der Spieler kann sein Dungeon so bauen, dass die Feinde gezielt an einer Stelle durchbrechen, die er vorher mit **Fallen** ausgekleidet hat. Stellschrauben dafür: eine lange **Verstärkungsdauer** (eine Wand ist eine Investition), **gute Kartenerzeugung** mit zusammenhängenden Höhlen, **Flüssen und Gewässern**, die ein vollständiges Absichern erschweren (Wasser lässt sich nicht verstärken), und später Fallen. Der „Rush mit einem Imp“ zum Portal ist nicht risikofrei, weil die Burg vorher angreift.
- **Gefallene Helden** *(Entscheidung des Nutzers)*: Besiegte Helden kann der Spieler bekehren, statt sie nur zu töten: im Gefängnis (Abschnitt 5.4; ab Stufe 5 wird daraus ein Gefallener Held). Den Herrn einer Pforte korrumpiert der listige Weg (Abschnitt 3.5).
- **Später:** Die Gegner bauen ein **eigenes Dungeon** auf wie der Spieler (der Generator dafür steht schon: `dungeon-gen.js`, der Ludus baut damit seine Dungeons aus Kampagnenräumen) und verstärken eigene Wände.
- **Die Gegner benutzen denselben Banner** (Besessenheits-Prinzip): Standardmäßig schicken sie **keine Wellen**. Rekruten warten am Portal, trainieren und essen aus dem Vorrat. Ist die Kaserne voll und die Geduld des Profils um, oder der Pool erschöpft, pflanzt die Burg ihren Banner in den Thronsaal des Spielers und die ganze Besatzung marschiert. Ist der Angriff zurückgeschlagen, holen sie ihn ein und sammeln neu. Hunger treibt die ganze Besatzung früher hinaus (wer ihre Vorratskammer zerstört, erzwingt einen verfrühten Angriff), nicht mehr Einzelne.
- **Gleiche Regeln für die KI** *(Nutzer: „Banner nur dort, wo sie schon erkundet haben“)*: Die Guten haben ihren eigenen Nebel (`seenGood`: ihre Einheiten sehen 3 Felder, ihr Boden 2, das Portal). Ihr Banner geht nur auf Boden, den sie gesehen haben: in den Thronsaal des Spielers erst, wenn sie ihn kennen, sonst an den nächsten bekannten Rand seines Gebiets; halten sie dort eine Weile, rückt der Banner zum tiefsten bekannten Boden vor, bis der Thronsaal gefunden ist. Kennen sie nichts vom Spieler, schickt die Burg bei voller Kaserne einen Späher, der sich ins Unbekannte gräbt. Helden marschieren zum Banner, nicht mehr zu einem Thronsaal, den sie nie gesehen haben; ohne Banner kehren sie auf ihren Posten zurück. Wellen-Profile (Oberon, große und riesige Streitmacht) schicken Späher sofort und pflanzen den Banner, sobald sie ein Ziel kennen und ihre nächste Welle steht: so viele Helden, wie der Pool für diese Welle vorsieht (der „Nachschub“), höchstens so viele, wie die Kaserne fasst *(Stufe 1.3, Dezember 2026: vorher zog jeder Rekrut allein los, Abschnitt 12.1)*.
- Wellen bleiben ein Merkmal einzelner Orte (`waves`: Oberons Hyperaggression, die große und die riesige Streitmacht); das Verhalten nach Region kommt später.
- **Arbeiter** (Imps und die Handwerker der Gegner) kämpfen nur gegen die Arbeiter der anderen Seite und fliehen vor allen anderen; Berserk hebt das auf.
- **Gold der Gegner** *(Nutzer: „alle Fraktionen rivalisieren um Ressourcen und Territorium, natürliche Expansion lässt sie aufeinandertreffen“)*: Die Burg hat eigenes Gold (Start 4 plus Nachschub). Räume kosten wie beim Spieler eine Einheit pro Feld, ein Rekrut eine Einheit (dazu Nahrung). Ihre Handwerker tragen lose Goldhaufen außerhalb des Spielergebiets heim und graben die nächste Goldader, die ihre Seite gesehen hat; das Gold geht ans Portal. Hat die Burg ihren Vorrat (20) und kennt keine Ader mehr, erkunden die Handwerker das Unbekannte. Arbeiter beider Seiten treffen so an den Adern aufeinander.
- Offen: Balance (Kopfgeld, Startgold, Vorrat), Gegner verstärken eigene Wände, mehrere Fraktionen auf einer Karte.

### 4.10 Dauer und Zeitdruck

Normalerweise gibt es **kein Zeitlimit**. Zum Sieg samt aller Nebenziele braucht man etwa **20 bis 40 Minuten**, mit **starker Variation** je nach Ort. Manche Orte bringen **Zeitdruck als Nebenziel** mit: Auf einer Karte wie „Atlantis“ lautet es zum Beispiel „gewinne, bevor das Dungeon überflutet“.

### 4.11 Merkliste der Sonderfälle

Aus dem Entwurf des Nutzers; die Regeln gelten, wo es die Dinge schon gibt (Lich und Vampir-Nahrung gibt es noch nicht).

| # | Fall | Regelung |
|---|---|---|
| 1 | Ausrüstung ablegen, kein Lagerplatz frei | auf Schmiedestation oder in die Schmelze werfen |
| 2 | Herrenlose Ausrüstung in der Schmelze | wird wie Erz eingeschmolzen |
| 3 | Kreatur findet bessere Ausrüstung | Tausch, altes Stück fällt zu Boden |
| 4 | Imp trägt Gold **und** Erz, zielt auf Lager | Kachel prüft der Reihe nach; erstes Passendes wird abgelegt, Rest beim nächsten Interact |
| 5 | Mehrere Waffen auf einer Kachel | Der Stapel gibt das beste Stück her, **das der Zugreifende benutzen kann**. Ein Ork greift durch den Zauberstab hindurch zum Schwert. |
| 6 | Bibliothekar/Schmelzer verlässt den Raum | bleibt angestellt: Auftrag, nicht Standort |
| 7 | Ziel verschwindet während der Anreise | Neubewertung bei Ankunft |
| 8 | Spieler untersucht gezielt und scheitert | Objekt für diese Kreatur gesperrt |
| 9 | Imps | Bestien mit Inventar, ohne Ausrüstungsnutzen; Thronsaal ist ihr Mutterraum |
| 10 | Kritisch verletzte Kreatur | Imp trägt sie zum Lair — derselbe Transportjob wie Gold |
| 11 | Vampir braucht lebende Humanoide | Nahrungsquelle ist eine andere Kreatur |
| 12 | Lich greift Warlocks an | Kreatur wird zum Feind im eigenen Dungeon |

## 5. Räume

### 5.1 Räume sind Vorarbeiter

> **Die Kreatur sagt, was sie will. Der Raum sagt, was sie soll.**

#### Räume sind die Wildcards

Ein Raum vergibt **unsichtbare Werkzeuge**, die Rezepte verändern, und erteilt **Arbeitsaufträge**.

| Kreatur will | Raum antwortet |
|---|---|
| arbeiten | „Schmiede eine Waffe." |
| arbeiten | „Such nach Inspiration." |
| arbeiten | „Halte die Hitze." |

Das ist alles. Für Essen, Ausrüstung, Einlagern oder Lohn braucht es **keine** Ansage — dort geht die Kreatur hin und prüft die Kacheln selbst.

**Der Raum weist Arbeit zu, er zaubert nicht.** Gegenstände erscheinen nie in Händen.

#### Kein Auskunftsdienst — die Kachel antwortet selbst

Der Raum nennt **keine** Kacheln. Das wäre für einen besessenen Spieler nicht nachvollziehbar und damit ein Verstoß gegen die Possession-Regel.

Stattdessen:

> **Geh in den Raum. Prüf die Kacheln, bis eine passt.**

Ein Imp mit Gold betritt das Lager (Raumlagen sind öffentlich bekannt) und geht die Kacheln durch, bis eine das Gold annimmt. Er muss den Raum nicht auf einen Schlag erfassen — eine nach der anderen genügt.

Für den besessenen Spieler ist das identisch: Er klickt auf eine Lagerkachel, und entweder greift das Rezept oder nicht.

Der Raum behält damit **genau eine** Aufgabe: Arbeit vergeben und Werkzeuge ausgeben.

#### Der Raum ist der Boss

Eine arbeitende Kreatur hat **kein Freispiel**. Sie sieht nur: *Ich arbeite in der Bibliothek, das ist mein Auftrag.* Arbeit **ersetzt** ihr normales Verhalten vollständig.

Der Raum spielt dabei ein völlig anderes Spiel. Er sieht keine Bedürfnisse, keine Gefühle. Er sieht nur: *Ich brauche x Arbeiter, ich habe Werkzeug Lupe und Werkzeug Federkiel zu vergeben.*

**Meldet eine Kreatur, dass ein Bedürfnis unter den Schwellenwert fällt, entlässt der Raum sie** — und sucht den Nächsten. Ob sie sich danach tatsächlich kümmert, sieht der Raum nicht und interessiert ihn nicht.

Diegetisch ist das die Gnade des Dungeon Lords: „Geh essen. Der Nächste."

**Schalter „Kreaturen behalten"** (z. B. Wachposten): Der Raum entlässt nicht. Die Kreatur arbeitet trotz Bedürfnis weiter — mit allen Folgen.

**Bei Rückkehr wird der Stammarbeiter bevorzugt**, sonst entsteht eine Abwärtsspirale.

#### Anstellung ist volatil

- Vergeben durch Interact mit einer freien Arbeitsstation.
- **Angestellt heißt: hat einen Auftrag** — nicht: steht in diesem Raum. Bibliothekare und Schmelzer bleiben angestellt, während sie durchs Dungeon laufen.
- Wer weggeht, hat Freizeit. Kein Kündigen nötig.
- Der besessene Spieler kündigt, indem er weggeht.

#### Werkzeuge gehören dem Raum

Abstrakt, nicht als Gegenstand. **Grund:** Echte Werkzeuge erzeugen ein Henne-Ei-Problem — kein Eisen ohne Spitzhacke, keine Spitzhacke ohne Eisen. Diese Tür bleibt zu.

Der Beruf **ersetzt** keine Grundfähigkeiten, er **erweitert** sie.

**Eine Tabelle für alles** *(Referenz-Architektur)*: Alles im Spiel steht in einer Tabelle und trägt eine eindeutige Kennung. Jeder Eintrag darf auf jeden anderen verweisen; es gibt keine Sonderfälle im Code, nur Einträge, die aufeinander zeigen. Ein neuer Inhalt ist ein neuer Tabelleneintrag, kein neuer Code: Braucht eine Erweiterung eine neue Verzweigung, ist die Tabelle falsch geschnitten. Die Tabellen heute: `SPECIES` (Arten), `ROOM_TYPES` (Räume), `RECIPES` (was eine Kachel anbietet und tut), `CARGO` (Fracht), `BRAINS` (wie eine Art denkt), `TIMED_EFFECTS` (anhaltende Wirkungen), `TUNING` (die Wünsche), `RESEARCH_TOPICS` (Ideen), `ITEMS`/`WEAPONS` (Ausrüstung), `GOD_SPELLS` (Zauber).

### 5.2 Die Räume

Jeder Raum vergibt Jobs unter Bedingungen. Alle besitzen zusätzlich `entlassen`.

| Raum | Baubar | Mindestgröße | Jobs | Bedingung für Vergabe |
|---|---|---|---|---|
| **Thronsaal** | nein (Start) | 3×3 | — | Sitz des Dungeon Lords. **Verlust = Niederlage** |
| **Eingang** | nein | 3×3 | — | Portal aus der Anderswelt; neue Kreaturen erscheinen hier |
| **Weltportal** | **nein** | — | — | **immer feindlich**; Eroberung = Sieg über die Karte |
| **Schlafsaal** | ja | 1 | — | Kreaturen richten selbst ein Lair ein |
| **Hühnerfarm** | ja | 3×3 | füttern | Futtervorrat unter Schwelle oder keine Hühner |
| **Lagerhaus** | ja | 1 | verwahren | freie Kachel und Filter passt |
| **Bibliothek** | ja | 3×3 | suchen, bedienen *(schreiben)* | 1) Wissen unentdeckt · 2) Kreatur trägt eine Idee |
| **Schmelze** | ja | 3×3 | bedienen *(Balg, Amboss)* | Roherz vorhanden bzw. Luppe glüht |
| **Schmiede** | ja | 3×3 | bedienen | Sollbestand unterschritten und Eisen vorrätig |
| **Rüstkammer** | ja | 1 | verwahren | freie Kachel, Ausrüstungsfilter passt |
| **Handwerkskammer** | ja | 3×3 | bedienen | Komponentenbedarf für Türen und Fallen |
| **Trainingskammer** | ja | 3×3 | üben | freie Puppe und Kreatur unter Höchststufe |
| **Taverne** | ja | 3×3 | bedienen *(kochen: Huhn in die Küche, Mahlzeit auf den Tisch)*, **erfüllt Wünsche** | Hühner vorrätig und ein Tisch frei |
| **Tempel** | ja | 3×3 | beten, opfern | Altar frei |
| **Friedhof** | ja | 3×3 | verwahren *(bestatten)* | Leiche vorhanden — Untote können auferstehen |
| **Gefängnis** | ja | 2×2 | füttern *(zu wenige Hühner hineinwerfen)* | Gefangener hungert; Gemüt 0 → er läuft über, Leben 0 → Leiche *(Dezember 2026)* |
| **Wachposten** | ja | 1 | bewachen | immer; Schalter **Kreaturen behalten** |
| **Arena** | ja | 3×3 | kämpfen | zwei Kreaturen eingeworfen — eine kommt heraus |
| **Brücke** | ja | 1 | — | überbrückt Wasser und Abgründe |
| **Badehaus** | ja | 3×3 | heizen | Wärme unter Schwelle; warm: Kreaturen baden, erholen sich, heilen *(Dezember 2026)* |

**Kosten und Ideen** *(aus dem Code, `ROOM_TYPES` und `RESEARCH_TOPICS` in `game/01-core.js`; die Kosten nach der Raumliste des Nutzers, Dezember 2026)*: Lager, Schlafsaal, Bibliothek und Hühnerfarm sind von Anfang an baubar. Für jeden anderen Raum muss erst ein Forscher die Idee finden, beim Anblick dessen, wofür der Raum da ist (Abschnitt 5.3).

| Raum | Gold je Feld | Die Idee kommt beim Anblick von … |
|---|---|---|
| Lagerraum, Schlafsaal | frei | — (von Anfang an) |
| Bibliothek, Hühnerfarm | 100 | — (von Anfang an) |
| Brücke | 100 | Wasser |
| Schmelze | 100 | Erz im Lager |
| Schmiede | 200 | Eisen im Lager |
| Rüstkammer | 100 | herumliegender Ausrüstung |
| Gefängnis | 200 und 1 Metall | einem bewusstlosen Helden |
| Taverne | 200 | einer unzufriedenen Kreatur und einem Huhn |
| Friedhof | 300 | fünf Leichen |
| Trainingskammer | 300 | zwei Kriegern der Horde |
| Badehaus | 400 | einem Tempel, einer Schmelze und einer unzufriedenen Kreatur |
| Arena | 500 | einem von Verbündeten Erschlagenen |
| Tempel | 500 | einer Kreatur mit geringer Treue (unter 55) |
| Wachposten | frei | einer Kreatur mit Waffe und Rüstung |

Abreißen gibt die Kosten zurück. Was ein Raum für die Vorlieben der Kreaturen ist (laut, hell, heiß …), steht in Abschnitt 6.9.

### 5.3 Forschung und Minispiele

Jeder Raum bekommt eine eigene Mechanik, die seine Arbeit charakterisiert.

| Raum | Minispiel |
|---|---|
| **Bibliothek** | Ostereiersuche — Objekte untersuchen, bis eine Idee kommt |
| **Schmelze** | Timing — Hitze aufbauen, Luppe schmieden, bevor sie erkaltet |
| **Schmiede** | Produktion nach Sollbestand |
| **Rüstkammer** | Lager nur für Ausrüstung, je Raum nach Art filterbar |
| *weitere* | *noch zu entwerfen* |

#### Forschung im Detail

Jeder Bibliothekar führt eine eigene Liste untersuchter Dinge. Ein Objekt bleibt für **alle** interessant, bis ein Buch daraus entstanden ist — so sammeln mehrere Angestellte Erfahrung.

**Heureka-Wurf:** Ein steigender Zähler erhöht die Chance bei jedem weiteren Blick. Erfolg ist auf Dauer garantiert, der Zeitpunkt offen.

**Wissen ist ein Überraschungsei.** Wer etwas findet, weiß nur, *dass* er etwas hat. Erst das Buch verrät was. Eine Kreatur kann mit einer ungeschriebenen Idee sterben — die Erkenntnis liegt dann bei ihrer Leiche.

**Risiko bei gezielter Untersuchung:** Untersucht der besessene Spieler gezielt und scheitert, ist das Objekt **für diese Kreatur dauerhaft verbrannt**. Ohne dieses Risiko könnte der Spieler das System auswendig lernen und umgehen. Ein Softlock ist ausgeschlossen, weil Kreaturen über den Eingang entlassen werden können.

**Eigenheiten sperren Rezepte.** *Warlocks rühren keine Leichen an.* Arbeiten nur Warlocks in der Bibliothek, bleibt der Friedhof unentdeckt. Der Ekel-Emoji beim Vorbeigehen macht es diagnostizierbar.

**Im Spiel** *(Dezember 2026)*: Heute forschen Warlocks: Sie untersuchen Dinge im Dungeon, manche Ideen brauchen mehrere Funde (eine Zahl verschiedener Dinge je Teil). Was eine Idee braucht, verrät das Spiel nicht. **Geplant** *(Nutzer, 5.12.2026)*: Forschen darf jede Kreatur, die Geistesarbeit liebt; der Warlock entsteht aus der Arbeit, als Klasse (Abschnitt 6.5).

### 5.4 Die Räume im Einzelnen

**Hühnerfarm.** Hühner wachsen, Imps füttern. Eine Leiche ist kräftiges Futter. Jede Hühnerfarm hat in ihrem Raumfenster den Schalter „Leichen als Futter annehmen“ *(Nutzer, Dezember 2026: vorher ein Kästchen für das ganze Dungeon)*; Imps tragen eine Leiche zu einer Hühnerfarm, die sie annimmt, oder zu einem freien Grab, sonst bleibt sie liegen.

**Friedhof.** Imps bestatten Leichen in Gräbern (`state.graves`). Aus alten Gräbern steigt ein **Ghul** (höchstens drei). Untote heilen auf dem Friedhof. Ein großer Friedhof lockt den Vampir (12 Felder, ein zweiter ab 24).

**Gefängnis und Bekehren** *(Neuregel Dezember 2026, nach dem Original, wo Gefangene verhungern und nur Folter bekehrt; eine Folterkammer gibt es bewusst nicht)*: Bewusstlose Helden (keine Bosse) trägt ein Imp in eine freie Zelle (Zellen auf jedem zweiten Feld, mindestens 4 Felder). Dort ist der Gefangene **wach**.
- Zwei Werte: Leben und Gemüt (0 bis 100). Der Hunger sinkt; hungert er, sinkt das Gemüt (bei höherer Stufe langsamer); bei Hunger 0 sinkt auch das Leben.
- **Gemüt 0** bei Leben über 0: er läuft über (ab Stufe 5 als Gefallener Held, Abschnitt 6.1). **Leben 0:** er verhungert und ist eine Leiche.
- Futter: Imps werfen ein Huhn aus der Hühnerfarm hinein, aber nur, wenn ein Gefangener hungert, keins daliegt und das letzte eine Weile her ist, und immer nur ein Imp: **absichtlich zu wenige**. Der Spieler kann selbst Hühner hineinwerfen.
- Gefangene laufen zum Huhn; steht ein zweiter hungriger daneben, prügeln sie sich. Ein Toter dabei ist „von Verbündeten erschlagen“ (die Idee der Arena).
- Ohne Futter stirbt ein Gefangener nach etwa 450 Ticks mit Gemüt um 40; mit den Imps läuft er nach etwa 450 Ticks über (`tests/prison.js`). Fehlt das Gefängnis (abgerissen), ist er frei.

**Taverne mit Küche** *(Raumliste des Nutzers, Dezember 2026)*: Das erste Möbelfeld ist die Küche, die übrigen sind Tische. Imps holen Hühner aus der Hühnerfarm in die Küche und kochen; die Mahlzeit kommt auf einen freien Tisch. Immer nur ein Imp arbeitet in der Taverne. Hungrige Kreaturen setzen sich zuerst an einen gedeckten Tisch, erst dann in die Hühnerfarm; eine Mahlzeit macht satt und froh. In der Freizeit trinken Kreaturen in der Taverne.

**Badehaus** *(Raumliste des Nutzers, Dezember 2026)*: Das erste Möbelfeld ist der Ofen, die übrigen sind Becken. Die Wärme sinkt; ein Imp heizt ein, sobald sie unter die Schwelle fällt (einer je Bad). In der Freizeit baden Kreaturen nur in warmen Bädern; alle mögen es, Verletzte und Müde mehr. Danach: volle Energie, etwas Leben und Zufriedenheit.

**Tempel.** Freizeit „beten“, stärkt die Treue; ein Altar je 3×3-Block. Lockt den Dunklen Priester. **Idee des Nutzers:** Die Zauber des Dungeon Lords werden über den Tempel freigeschaltet statt über die Bibliothek. Der Tempel wäre dann der Raum des Lords, die Bibliothek der Raum der Kreaturen *(noch nicht entschieden)*.

**Trainingskammer.** Puppen; Kreaturen schlagen auf sie ein und sammeln Erfahrung.

**Wachposten.** Kreaturen stehen Wache und bemerken Feinde im Umkreis von 14 Feldern. Schalter „Kreaturen behalten“: Der Raum entlässt sie nicht.

**Arena.** Zwei Kreaturen kämpfen, eine kommt heraus; niemand kämpft dort aus Hass, und wer aufgibt, überlebt (Abschnitt 10.1).

**Bibliothek, Schmelze, Schmiede, Rüstkammer:** Abschnitt 5.3 und Abschnitt 7.7.

### 5.5 Geplante Räume: Labor, Handwerkskammer, Tempel

- **Labor** *(Raumliste des Nutzers)*: ein Raum der Untoten, in dem aus abgetrennten Gliedern ein Monster genäht wird und Tränke entstehen; der zweite Raum der Intelligenz (unten, „Das Labor“).
- **Handwerkskammer** *(in der Raumtabelle oben)*: baut Komponenten für Türen und Fallen; Eigenschaften Laut, Sperrig, Interessant (Abschnitt 6.9). Türen und Fallen gibt es noch nicht.
- **Tempel als Raum des Lords** (oben).

#### Das Labor *(geplant, Nutzer, 6.12.2026)*

**Was der Nutzer will:** Das Labor gehört zu den Räumen der Untoten, wie der Friedhof. Bestimmte Treffer trennen Glieder ab, „vielleicht Overkill-Angriffe oder Crits“; Arbeiter sammeln die Glieder, und im Labor wird daraus ein Monster gebaut. Leichen nimmt das Labor nicht (der Nutzer: „nicht mit den Leichen“). Die zweite Aufgabe des Labors sind Tränke.

**Wie es nach den Regeln des Spiels laufen kann** *(Vorschlag von Claude)*:

- **Die Glieder kommen aus dem Kampf.** Ein tödlicher Treffer, der schneidet und kritisch ist oder weit über null hinausgeht, trennt einen Arm, ein Bein oder den Kopf ab (die Regel steht beim Schaden, Abschnitt 7.6). Das Glied bleibt sichtbar liegen und weiß, von welchem Toten es stammt.
- **Arbeiter sammeln sie ein.** Imps tragen die Glieder ins Labor wie jede Fracht, so wie das Huhn in die Küche der Taverne; der Spieler kann sie auch mit der Hand hineinwerfen. Im Labor halten sie sich in Gläsern und auf Regalen, draußen verwesen sie wie eine Leiche.
- **Das Monster erbt seine Teile.** Liegen ein Kopf, zwei Arme und zwei Beine bereit, nähen die Arbeiter des Labors sie zusammen; den Rumpf näht das Labor selbst. Halb fertig liegt die Gestalt auf dem Tisch, wo jeder sie sieht. Die Arme geben STR, die Beine DEX, der Kopf INT und WIS, und das Leben wächst mit der Größe der Arten, von denen die Teile stammen. Ein Trollarm macht es stark, Elfenbeine machen es schnell, Teile von Helden machen es besser. Kein neuer Kennwert, nur die Attribute der Arten (Abschnitt 6.2).
- **Arbeitsname: Flickwerk.** Gezeichnet wird es aus den Teilen der Arten, aus denen es genäht ist: Der Baukasten der Figuren teilt die Namen der Teile über alle Arten (Abschnitt 11.1), darum passen sie aneinander.
- **Ein Untoter** (Abschnitt 6.6): keine Furcht, kein Schlaf, kein Lohn, heilt nicht von selbst. Geflickt wird es im Labor, mit neuen Teilen.
- **Wer dort arbeitet:** Kreaturen mit Verstand. Die Arbeit im Labor braucht und übt INT (Abschnitt 6.4), am besten kann sie der Alchemist (Abschnitt 6.5). Skelette und Zombies arbeiten nicht mit dem Kopf (Abschnitt 6.6), und wer sich vor Leichen ekelt wie der Warlock, ekelt sich auch vor ihren Gliedern (Abschnitt 5.3).
- **Wie viele:** Die Größe des Labors begrenzt die Zahl, so wie die Größe des Friedhofs den Vampir lockt (Abschnitt 5.4).
- **Leichen bleiben, wo sie heute hingehören:** in der Hühnerfarm, auf dem Friedhof und im verfluchten Land. Wer Glieder will, braucht keine Leichen, sondern Klingen: Nur was schneidet, trennt ab.

**Die zweite Aufgabe: Tränke** *(Nutzer, 6.12.2026, nach dem Vorschlag von Claude)*:

- **Tränke und Brandbomben:** Der Alchemist braut sie im Labor und wirft sie im Kampf (Abschnitte 6.5 und 7.8). Ein Trank ist ein Gegenstand wie eine Waffe: im Raum gemacht, von Imps getragen, verwahrt, von einer Kreatur getrunken. Seine Wirkung ist eine anhaltende Wirkung (`TIMED_EFFECTS`), etwa heilen, stärken oder beschleunigen. Wie das im Einzelnen gehen kann, steht unten („Wie Tränke funktionieren“).
- **Zauber und Fähigkeiten bleiben, wo sie sind:** Bücher der Bibliothek und Schriftrollen besiegter Helden lehren Fähigkeiten (Abschnitt 6.10), die Klassen bringen Zauber (Abschnitt 6.5). Machte auch das Labor sie, hätte eine Sache zwei Orte. Ein Trank kann eine Fähigkeit nur einmal geben, als Zauber in der Flasche (unten); dauerhaft gelernt wird in der Bibliothek.

**Wie Tränke funktionieren** *(geplant; Vorschlag von Claude auf die Frage des Nutzers „wie sollen tränke funktionieren, was schlägst du vor?“, vom Nutzer am 6.12.2026 bestätigt: „ja passt“)*:

- **Eine Flasche, die einmal wirkt.** Das Labor braut sie, Imps tragen sie in die Rüstkammer (eine Rüstkammer lässt sich auch auf Tränke stellen, wie heute auf Waffen, Rüstungen und Schilde) oder ins Lager, und eine Kreatur holt sie sich, wie sie sich Ausrüstung holt. Man sieht jede Flasche, die sie trägt, in der Farbe ihres Tranks, und der Inspektor nennt sie. Die Hand des Spielers gibt einer Kreatur eine Flasche, indem sie sie auf ihr fallen lässt, wie eine Waffe (Abschnitt 4.7).
- **Wo die Flaschen getragen werden** *(offen, Abschnitt 2.4)*. Der Nutzer am 6.12.2026: „ich bin mir noch nicht sicher ob ich mag, das tränke einen extra inventarslot bekommen“. Seine Ideen: Zauber und Tränke teilen sich die Zauberplätze, oder die Rüstungen bekommen Plätze für Tränke, und wer keine hat, nimmt den Trank in die Hand. Der Vorschlag von Claude folgt den beiden letzten, statt eines eigenen Gürtelplatzes:
  - **In den Taschen der Rüstung.** Jede Rüstung hat Taschen für Flaschen, eine Zahl je Rüstungsart in der Tabelle der Gegenstände, wie ihre Verteidigung: Robe 3, leichte Rüstung 2, Kettenrüstung 1, Plattenrüstung 0, ohne Rüstung keine. So bekommt die leichte Rüstung einen eigenen Vorteil (heute schützt sie nur weniger und behindert etwas weniger), und weil die Zauberrobe INT verlangt (Abschnitt 6.5, „Mindestwerte“), tragen die Gelehrten die meisten Flaschen. Man sieht sie hängen: am Brustgurt der leichten Rüstung, am Strick der Robe, in einem Beutel an der Kette.
  - **In der Hand.** Eine freie Hand kann eine Flasche halten, statt eines Schilds oder einer zweiten Waffe. Wer eine Zweihandwaffe führt und Platte trägt, hat keine Tränke dabei: eine klare Wahl zwischen Schutz und Flaschen.
  - **Nicht in den Zauberplätzen.** Die Plätze sind knapp: Heute hat die Horde einen freien (Abschnitt 6.10), nach dem Plan bringt jede Klasse einen, und ein Rekrut hat keinen (Abschnitt 6.5). Ein Zauber kommt nach seiner Abklingzeit wieder, ein Trank ist weg, also gewönne im selben Platz fast immer der Zauber. Und Wissen ist ein zweites Inventar (Abschnitt 6.10): Eine Flasche kann man fallen lassen, erbeuten, weitergeben und sehen, einen Zauber nicht. In der Aktionsleiste des Besessenen stehen Zauber und Flaschen trotzdem nebeneinander (Abschnitt 11.5).
- **Wer trinkt:** wer Hände hat und lebt, also die Horde, die Helden und der Lord. Bestien haben keine Hände und tragen keine Rüstung, Imps tragen Flaschen nur, wie Ausrüstung. Untote trinken nicht: Was im Labor geflickt wird, heilt kein Trank (Abschnitt 6.6).
- **Trinken ist eine Handlung, die man sieht.** Eine Hand nimmt die Flasche aus der Tasche, wenn sie sie nicht schon hält, und führt sie zum Mund (Hände führen, Abschnitt 1.3). Das dauert so lange wie ein Schlag, und so lange schlägt die Kreatur nicht. Die leere Flasche fällt zu Boden und zerspringt.
- **Wann getrunken wird, sagen die Wünsche** (Abschnitt 8.5): Jede Flasche, die eine Kreatur trägt, bietet ihr eine Tat an, so wie ein Raum eine Arbeit anbietet, und jeder Trank nennt, worauf er antwortet (Tabelle unten). Der Heiltrank antwortet auf die Wunden; das Bedürfnis gibt es schon, es regt sich ab 90 % Leben und ist ab der Hälfte voll. Im Kampf trinkt, wer sonst fliehen würde, zuerst (Abschnitt 7.8), und der Kopf (INT) trinkt früher als der Muskel. Eingestellt wird das mit Zahlen in `TUNING`, nicht mit neuen Zweigen. Wer besessen ist, trinkt mit einer Taste der Aktionsleiste (Abschnitt 11.5), auf demselben Weg.
- **Die Zutat bestimmt den Trank** (Abschnitt 4.5, „Eigenschaften statt Kombinationstabelle“): Das Labor fragt jedes Ding nach seiner **Essenz**. Was eine hat, wird gebraut; was keine hat, liegt nur da. Jede Zutat wird schon für etwas anderes gebraucht, darum ist jeder Trank eine Entscheidung. Der Anfang:

| Zutat | Essenz | Trank | Wirkung | getrunken, wenn | sonst gebraucht für |
|---|---|---|---|---|---|
| Huhn | Leben | **Heiltrank** (blutrot) | heilt sofort 40 % des Lebens (die Fähigkeit Heilung: 25 %) | die Wunden drängen; im Kampf, bevor sie flieht | Essen |
| Eisen | Härte | **Trank der Eisenhaut** (quecksilbertürkis) | Verteidigung +30 für 40 Ticks, wie die Panzerhaltung | mehrere Feinde auf sie einschlagen | Waffen und Rüstungen der Schmiede |
| Arm | Kraft | **Trank der Wut** (glutorange) | schlägt fester (×1,4) wie nach dem Wutschrei, umso länger, je höher die STR der Art, von der der Arm stammt | sie einen Stärkeren angreift | das Flickwerk |
| Bein | Schnelligkeit | **Trank der Eile** (giftgrün) | schneller (×1,6) wie mit der Eile, umso länger, je höher die DEX der Art, von der das Bein stammt | sie einen Fliehenden verfolgt oder selbst flieht | das Flickwerk |
| Kopf | der Zauber des Toten | **Zauber in der Flasche** (violett) | einmal die aktive Fähigkeit des Toten: Der Kopf eines Zauberers gibt einen Feuerball | die Fähigkeit es selbst täte (ihre eigene Regel, `ABILITIES`) | das Flickwerk |
| Erz | Schwefel | **Brandbombe** (schwefelgelb in schwarzem Glas) | nur zum Werfen: birst auf drei mal drei Feldern und setzt Feinde in Brand (Abschnitt 7.6) | der Alchemist eine Gruppe Feinde sieht | Eisen aus der Schmelze |

- **Die Stärke kommt aus der Zutat,** so wie das Flickwerk seine Teile erbt: Ein Trollarm gibt einen längeren Trank der Wut als ein Goblinarm. Ein Kopf ohne aktive Fähigkeit hat keine Essenz und bleibt fürs Flickwerk.
- **Glieder gehen zuerst ans Flickwerk,** Tränke werden aus den übrigen: Bei fünf Armen und einem Bein werden drei Arme Tränke der Wut. Was das Labor annimmt, stellt der Spieler in seinem Menü ein, wie den Schalter „Leichen als Futter annehmen“ der Hühnerfarm (Abschnitt 5.4): Hühner, Eisen, Erz, und ob Glieder auch zu Tränken werden dürfen.
- **Brauen ist Kopfarbeit.** Eine Flasche braucht Zeit am Tisch, etwa 60 Ticks bei INT 10 und weniger mit mehr INT (Abschnitt 6.4); wer dort arbeitet, steht oben. Fertige Flaschen stehen auf den Regalen des Labors, bis Imps sie holen. Wie viele auf einmal brodeln, begrenzt die Größe des Labors.
- **Nur der Alchemist wirft** (Abschnitte 6.5 und 7.8), alle anderen trinken. Er wirft einen Heiltrank auf einen verwundeten Verbündeten (die Flasche zerspringt und heilt ihn wie die Heilung, aber ohne Abklingzeit, solange er Flaschen hat) und die Brandbombe, seinen eigenen Zauber, auf eine Gruppe Feinde; wie der Feuerball trifft sie nur Feinde. Mehr Flaschen trägt er ohne eigene Regel: Er trägt die Robe mit den meisten Taschen.
- **Gleiche Regeln für alle:** Helden tragen Tränke wie ihre Ausrüstung, so viele, wie ihr Ort reich ist, und trinken nach denselben Wünschen. Wer fällt, lässt seine Flaschen vielleicht fallen wie seine Ausrüstung, und die Horde hebt sie auf. So kommen die ersten Tränke ins Dungeon, lange bevor es ein Labor hat. Eine Brauerei der Burg, als Spiegel des Labors, kommt später.
- **Wie sie aussehen** *(der Nutzer am 6.12.2026: „die tränke sollten auch in giftigen farben leuchten, ich denke das würde richtig gut kommen“; seine Frage nach einem vereinfachten Flüssigkeits-Shader, wie ihn Matthew Wilde für Half-Life: Alyx gebaut hat, beantwortete Claude mit einem Vorschlag, und der Nutzer entschied am selben Tag: „das schwappen lassen wir erstmal weg … selbst wenn wir so komisch groß zeichnen wäre der effekt kaum sichtbar im normalen spiel“; stattdessen sein Vorschlag, das Schwappen über das Licht zu zeigen)*:
  - **Sie leuchten, überall.** Die Flüssigkeit jedes Tranks leuchtet in ihrer giftigen Farbe (Tabelle oben), auch im Dunkeln und in den Taschen einer Kreatur, mit einem weichen Lichthof. Die nächsten wenigen werfen echtes farbiges Licht, aus demselben Vorrat an Lichtern wie Kerzen und Feuer, und das Nachleuchten heller Stellen im Bild verstärkt es von selbst (Abschnitt 11.4). Im Stimmungslicht kommt es am stärksten heraus; in der 2D-Ansicht bleibt der Lichthof. Damit man die Sorten auch ohne Farbe erkennt, hat jede ihre eigene Flaschenform: der Heiltrank einen bauchigen Kolben, die Eisenhaut eine eckige Flasche, die Wut einen Kegel, die Eile eine schlanke Phiole, der Zauber in der Flasche einen Tropfen mit Kristallstopfen, die Brandbombe eine Kugel mit Lunte.
  - **Das Licht schwappt** *(Idee des Nutzers: „trägt eine kreatur einen trank und bewegt sich, tun wir so als wenn sich die giftig leuchtende flüssigkeit darin bewegt, das geworfene licht mutiert ein wenig, flackern, intensitivität?“)*. Steht die Flasche still, leuchtet sie ruhig und atmet nur langsam. Bewegt sich ihr Träger, kommt Unruhe hinein: Das Licht flackert, wird kurz heller und dunkler und wandert ein wenig in der Flasche hin und her, als liefe die Flüssigkeit gegen das Glas. Je schneller und ruckartiger die Bewegung (Rennen, ein Schlag, ein Treffer, ein Wurf), desto stärker; bleibt der Träger stehen, beruhigt es sich wie eine gedämpfte Feder. Die Unruhe hat jede Flasche einzeln, und sie wirkt auf alles, was der Trank leuchtet: den Lichthof, die Flüssigkeit selbst und das Licht, das er wirft. So sieht man es auch in der Draufsicht, wo die Flasche nur ein paar Pixel groß ist. In der Figuren-Werkstatt ist es zu sehen (Abschnitt 11.1).
  - **Nur fürs Auge:** Flackern und Unruhe sind nur Bild: Felder mit `_`, nicht gespeichert, Zufall aus `Math.random` (Abschnitt 13.2). Der Füllstand einer Flasche, die auf dem Tisch des Labors gebraut wird, ist der Fortschritt der Arbeit.
  - **Vorerst nicht:** ein Shader, der die Flüssigkeit in der Flasche schwappen lässt. Er käme höchstens dort in Frage, wo eine Flasche groß ist (die Ich-Ansicht, der Tisch des Labors). Aus Half-Life käme ohnehin nur die Idee, nichts davon ins Spiel (Abschnitt 1.2).
  - **Wann:** Leuchten und flackerndes Licht kommen mit dem ersten Schritt (unten). Wie die Flaschen aussehen, zeigt die Figuren-Werkstatt schon heute (Abschnitt 11.1).
- **In Schritten:** 1. Taschen und Hand (die Robe kommt mit den Mindestwerten), Trinken und der Heiltrank, zuerst als Beute von Helden, dann aus dem Labor mit Hühnern; dazu der Trank der Eisenhaut aus Eisen. 2. Wut, Eile und der Zauber in der Flasche, sobald Glieder abgetrennt werden (Abschnitt 7.6). 3. Werfen und die Brandbombe mit der Klasse Alchemist (Abschnitt 6.5).
- **Im Code:** eine Tabelle `POTIONS`, je Trank eine Zeile: Essenz, Farbe, Wirkung (sofort oder ein Eintrag in `TIMED_EFFECTS`) und das, worauf er antwortet. Ein neuer Trank ist eine neue Zeile, eine neue Zutat eine Essenz an einem Ding. Die Taschen sind eine Zahl je Rüstung in der Tabelle der Gegenstände.

## 6. Kreaturen

Dieses Kapitel ist die Referenz für alle Kreaturen *(angelegt am 5.12.2026, damit es keine Verwechslungen mehr gibt; Nutzer: „ganz besonders wichtig bei: Attribute, Klassen, Rassen“)*. Die Liste der Arten (Abschnitt 6.2) kommt aus dem Code; `tests/creature-docs.js` prüft, dass sie mit ihm übereinstimmt. Kommt eine Art dazu oder geht eine, schlägt der Test fehl, bis sie hier steht.

### 6.1 Die Begriffe

| Begriff | heißt | heute | geplant |
|---|---|---|---|
| **Art** | jede Sorte Kreatur, die das Spiel kennt: Ork, Ritter, Höllenhund, Zwergenkönig | 52 Arten (Code: `SPECIES`, die Art einer Kreatur ist `c.kind`). Eine Art bringt alles mit: Körper, Kampfwerte, Fähigkeiten, Verhalten. Manche Arten sind eigentlich Rasse und Klasse in einem: Der Ritter ist ein Mensch, der Waffenmeister wurde. | Das Wort bleibt. Bei Horde und Helden setzt sich die Art aus Rasse und Klasse zusammen. |
| **Rasse** | was eine Kreatur von Geburt ist: Körper, Natur, angeborene Fähigkeiten, ihre Attribute zu Beginn | nur eine Beschriftung im Inspektor („Rasse Mensch“), aus der Art abgeleitet (`RACES`, `RACE_CLASS`). Sie wirkt nicht. | 21 Rassen (Abschnitt 6.3). Ältere Texte sagen „Spezies“; gemeint ist dasselbe. |
| **Klasse** | was eine Kreatur gelernt hat | nur eine Beschriftung im Inspektor („Klasse Ritter“), aus der Art abgeleitet (`CLASSES`). Sie wirkt nicht, und die Namen sind die alten (Abschnitt 6.5). | Vier Grundklassen, acht Spezialisierungen, acht Endgame-Klassen (Abschnitt 6.5). Eine Klasse hebt die Attribute, bringt Zauber und gibt die Rolle im Kampf. |
| **Attribute** | STR, DEX, INT, WIS: Muskel, Gewandtheit, Kopf, Erfahrung | gibt es noch nicht | 10 ist ein gewöhnlicher Mensch, 7 Punkte mehr sind doppelt so viel. Sie formen Aussehen, Arbeit, Kampf und Verhalten. Die Attribute je Art stehen in Abschnitt 6.2. |
| **Kampfwerte** | Leben, Stärke, Verteidigung, Geschick, Tempo; dazu Glück und Ausdauer | das, womit das Spiel heute rechnet (Abschnitt 6.8) | Sie bleiben, werden aber aus Rasse, Attributen, Klassen und Ausrüstung berechnet. |
| **Wert in Orks** | wie viel eine Kreatur im Kampf taugt, gemessen in Orks: Ein Ritter ist 1,5 Orks wert, ein Goblin 0,4 | aus Duellen gemessen, mit der Stufe (`CREATURE_WORTH` in `budget.js`, Abschnitt 6.8); danach stellt der Ludus seine Kämpfe zusammen. Jede Art hat dazu eine **Budgetstufe** (Gering bis Legendär), die sagt, was sie wert sein soll. | auch die Lage im Kampf wird in Orks gemessen (Abschnitt 7.8) |
| **Stufe** | die Erfahrungsstufe einer Kreatur | ohne Obergrenze; jede Stufe hebt Leben und Stärke um 20 % des Grundwerts | Bei Horde und Helden ist jede Klasse eine Stufe: zwei Klassen heißt Stufe 2. Bestien steigen weiter klassisch in Stufen. |
| **Klassenstufe** | Stufe 1 Grundklasse, Stufe 2 Spezialisierung, Stufe 3 Vereinigung | — | Abschnitt 6.5. Nicht verwechseln mit den Ausbaustufen der Roadmap (Stufe 1 bis 4, Kapitel 2) und den Budgetstufen (Abschnitt 6.8). |
| **Gruppe** | Bestien, Horde, Untote, Legendär; auf der guten Seite Fabelwesen, Legion, Himmlische, Legendär | die Gruppen aus dem Entwurf des Nutzers (GODHAND). Im Code steht nur die gröbere Kategorie (`category`: beast, humanoid, undead, hero, boss, worker). | Die Gruppe bestimmt die Regeln: Horde und Helden lernen Klassen, Untote genau eine, Bestien keine (Abschnitt 6.6). |
| **Seite** | dunkel (der Spieler) oder gut (die Gegner); dazu neutral (Wildnis, Wächter in Kammern) und gefangen | `factionOf(c)`: evil, good, neutral, captive | — |
| **Rolle** | gegen wen sie kämpft | der Stil je Art (`style`): Kämpfer (`fighter`), Assassine (`assassin`), Unterstützer (`support`) | vier Rollen aus der Klasse: Frontliner, Wächter, Attentäter, Unterstützer (Abschnitt 7.8, Frage 2). Der Stil „Assassine“ heißt dort Attentäter, weil Assassine eine Klasse der Stufe 3 wird. |
| **Kampfstil** | wie sie kämpft | fest je Art (`STANCE_OF`): angriffslustig, standhaft, Kiter | die Haltung: stürmen, halten oder plänkeln, aus der lautesten Stimme und der Rolle (Abschnitt 7.8, Frage 3). Wer schießt, hält Abstand. |
| **Fähigkeit** | was eine Kreatur tun kann (Feuerball) oder immer hat (Wiedergeburt) | zwei je Art, angeboren auf Stufe 5 und 10; dazu Bücher (`creatures.js`) | je Rasse eine aktive und eine passive, angeboren; Zauber kommen aus den Klassen (Abschnitt 6.10; die Zauber der Klassen: Abschnitt 6.5, „Zauber“) |
| **Eigenheit** | der kurze Text je Art („Raufbold: liebt die Arena“) | `SPECIES.passive`, meist nur Text | wird die passive Fähigkeit der Rasse |
| **Gabe** | ein gewürfelter Zug des Charakters (furchtlos, flink) | im Ludus (Abschnitt 10.4) | — |
| **Vorliebe** | was eine Kreatur gern tut, und wo | was sie gern arbeitet (`JOB_PREFS`) und wo sie ihre Freizeit verbringt (`LEISURE_PREFS`) | Jede Art mag zwei oder drei Eigenschaften von Räumen und hasst zwei. Daraus folgt der Wohlfühlwert jedes Raums für sie (Abschnitt 6.9). |
| **Eigenschaft** eines Raums | eine von sieben Gegensatzpaaren: Dunkel – Hell, Leise – Laut, Sauber – Schmutzig, Geräumig – Sperrig, Interessant – Langweilig, Gemütlich – Ungemütlich, Heiß – Kalt | gibt es noch nicht | Jeder Raum hat drei (Abschnitt 6.9). |
| **Köder** | was eine Art in den Dungeon lockt: ein Raum, Wasser, Lava, Hühner, Gold | `LURES` in `game/15-horde.js` und einige eigene Regeln (Warlock, Käfer, Höllenhund) | Ein Köder-Raum darf nichts haben, was die Art hasst. Was sich ändert: Abschnitt 6.9. |
| **Korrumpierter Held** | ein Held, der im Gefängnis bekehrt wurde und nun der dunklen Seite dient | `convertPrisoner`: Er behält seine Art (`corrupted`). Ab Stufe 5 heißt er **Gefallener Held** (`fallen`): mehr Leben und Stärke. | Er behält auch seine Klassen, nur ihr Name wechselt die Seite. Er hat eigene Vorlieben (Abschnitt 6.9). Dunkler Ritter und Dunkler Priester sind dann korrumpierte Helden. |

**Drei Namen, die zweimal vorkommen:**
- **„Grundwerte“** hieß im Entwurf des Nutzers (GODHAND) Leben, Stärke, Verteidigung, Geschick und Tempo, in seinen Notizen zu den Klassen aber STR, DEX, INT und WIS. Darum gilt: **Kampfwerte** sind das eine, **Attribute** das andere.
- **Stärke und Geschick** sind heute Kampfwerte auf eigenen Skalen: Stärke ist der Schaden eines Schlags (Ork 4, Drache 14), Geschick die Chance auszuweichen in Prozent. **STR und DEX** sind Attribute auf der Menschen-Skala. Ein Ork hat Kampfwert Stärke 4 und STR 14.
- **Barbar, Paladin, Zauberer, Priester, Mönch** sind heute Arten und werden Klassennamen. „Der Paladin“ kann also die Art von heute meinen (ein menschlicher Held) oder die Klasse (Krieger und Mönch, auch für einen Ork). In den Texten steht darum „die Klasse Paladin“, wenn die Klasse gemeint ist.

### 6.2 Die Arten im Spiel

**52 Arten**, dazu eine aus dem Spiel genommene. Spalten:
- **heute:** Rasse · Klasse, wie der Inspektor sie zeigt (nur eine Beschriftung, „—“ = keine).
- **geplant:** was die Art im Klassensystem wird (Abschnitt 6.5).
- **STR, DEX, INT, WIS:** die Attribute zu Beginn. Vorschlag vom 5.12.2026, vom Nutzer angenommen („ich vertraue deiner intuitiven Einstellung der Werte, das passt, ändern können wir es immer“). Wie sie entstanden sind und was sie im Kampf bewirken: Abschnitt 7.8.
- **kommt heute ins Spiel:** was sie bringt.

Für alle gilt:
- **Kampagne:** Die Wildnis jeder Region begrenzt, wie viele Kreaturen einer Art kommen können (`FAUNA`, Abschnitt 3.9). Die Aufgestandenen, die Bekehrten und die Befreiten kommen wie immer.
- **Ludus und Arena:** Dort kämpft jede Art außer Imp, Fliege, Handwerker, den Herren des Landes und dem Dungeon Lord.
- **Heldenburg:** Was sie schickt, hängt von ihren Räumen ab (`keepPickKind` in `keep.js`). Ohne Heldenburg kommen Wellen aus Barbar, Dieb, Zauberer und Ritter.
- **Pforten:** Die vier Reiche der Herren des Landes schicken ihre eigenen Helden. Das sind die Zwergenpforte, der Elfenhain, Camelot und die Hauptstadt (`heroPool` in `overworld.js`).

#### Die dunkle Seite

##### Bestien

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Imp | `imp` | — | Bestie, der Arbeiter | 7 | 11 | 7 | 5 | zum Start; weitere kauft man am Thron |
| Fliege | `fly` | — | Bestie | 1 | 17 | 1 | 2 | Schlafsaal |
| Käfer | `beetle` | — | Bestie | 17 | 8 | 2 | 8 | verstärkter Schlafsaal, Hühnerfarm und Erz im Lager |
| Höllenhund | `hound` | — | Bestie | 7 | 19 | 4 | 5 | viele Hühner |
| Echse | `lizard` | — | Bestie | 13 | 10 | 3 | 6 | Wasser am eigenen Boden |
| Spinne | `spider` | — | Bestie | 11 | 12 | 6 | 9 | viele Fliegen; Wächter in Kammern |
| Dämonenbrut | `brood` | — | Bestie; wird mit Stufe 5 zum Dämon | 8 | 14 | 4 | 3 | Lava am eigenen Boden |

##### Horde

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Goblin | `goblin` | Goblin · Krieger | Rasse Goblin, lernt Klassen | 5 | 15 | 9 | 5 | Gold im Lager; Gefangene in Kammern |
| Ork | `ork` | Ork · Krieger | Rasse Ork, lernt Klassen | 14 | 9 | 6 | 7 | Arena; Gefangene in Kammern |
| Troll | `troll` | Troll · Krieger | Rasse Troll, lernt Klassen | 19 | 7 | 4 | 8 | Schmiede oder Schmelze mit Erz; Gefangene in Kammern |
| Dunkelelf | `darkelf` | Dunkelelf · Krieger | Rasse Dunkelelf, lernt Klassen | 10 | 16 | 14 | 10 | Trainingskammer; Gefangene in Kammern |
| Warlock | `warlock` | Mensch · Warlock | verschwindet als Art: Warlock wird der Name der Klasse Zauberer auf der dunklen Seite; die Bibliothek lockt dann den Dunkelelf (Abschnitt 6.9) | 7 | 10 | 15 | 10 | Bibliothek |
| Dunkler Priester | `priest` | Mensch · Priester | kein Köder mehr: ein korrumpierter Held mit der Klasse Priester (dunkle Seite: Dunkler Priester) | 9 | 10 | 11 | 15 | Tempel |
| Dunkler Ritter | `darkknight` | Mensch · Dunkler Ritter | kein Köder mehr: ein korrumpierter Held mit der Klasse Paladin (dunkle Seite: Dunkler Ritter) | 21 | 8 | 10 | 12 | Wachposten und Schmiede |
| Succubus | `succubus` | Succubus · — | Rasse Succubus, lernt Klassen | 13 | 16 | 13 | 13 | Taverne und Tempel |
| Dämon | `demon` | Dämon · — | Rasse Dämon, lernt Klassen; der Hauptweg ist die Dämonenbrut | 23 | 9 | 11 | 6 | Lava und Tempel |

##### Untote

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Skelett | `skeleton` | Skelett · Krieger | Rasse Skelett; erbt Attribute und erste Klasse des Toten | 10 | 11 | 3 | 4 | alte Leichen; der Lich beschwört sie; Wächter in Kammern |
| Zombie | `zombie` | Zombie · — | Rasse Zombie; erbt wie das Skelett | 17 | 6 | 1 | 2 | alte Leichen; Wächter in Kammern |
| Ghul | `ghoul` | Ghul · — | Rasse Ghul; eine Klasse | 16 | 10 | 4 | 5 | alte Gräber |
| Geist | `ghost` | Geist · — | Rasse Geist; eine Klasse | 10 | 23 | 8 | 11 | großer Friedhof; Wächter in Kammern |
| Banshee | `banshee` | Banshee · — | Rasse Banshee; eine Klasse | 10 | 19 | 9 | 13 | Friedhof und Tempel |
| Vampir | `vampire` | Vampir · — | Rasse Vampir: ein Magier, der starb, und behält seine Klassen | 17 | 13 | 16 | 14 | Friedhof |
| Werwolf | `werewolf` | Werwolf · — | Rasse Werwolf: lernt Klassen, ist im Rudel stärker | 19 | 13 | 7 | 6 | viele Hühner |

##### Legendär

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Lich | `lich` | Lich · — | Aufstieg eines Magiers (Necronomicon); behält seine Klassen, ist untot | 8 | 11 | 20 | 17 | Bibliothek, Friedhof und Tempel |
| Drache | `dragon` | — | Einzelstück: steigt in Stufen und lernt Klassen | 29 | 9 | 16 | 18 | ein Goldhort von 1500; schläft in Kammern |

Der **Korrumpierte Held** ist keine eigene Art. Ein Held, der im Gefängnis bekehrt wird, dient der dunklen Seite und behält seine Art. Ab Stufe 5 wird er ein **Gefallener Held**: mehr Leben und Stärke, ein neuer Name (`convertPrisoner`). Geplant behält er auch seine Klassen, nur ihr Name wechselt die Seite: Paladin → Dunkler Ritter, Zauberer → Warlock, Priester → Dunkler Priester. Er hat eigene Vorlieben (Abschnitt 6.9).

#### Die gute Seite

##### Legion

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Ritter | `knight` | Mensch · Ritter | Mensch, Klasse Waffenmeister, Plattenrüstung | 17 | 7 | 10 | 13 | Heldenburg mit Schmiede; Camelot, Hauptstadt; die letzte Welle; Champion der Menschen; Wächter in Kammern |
| Paladin | `paladin` | Mensch · Paladin | Mensch, Klasse Paladin | 18 | 8 | 10 | 15 | Heldenburg mit zwei Schmieden und drei Schlafsälen; Camelot, Hauptstadt |
| Barbar | `barbarian` | Mensch · Barbar | Mensch, Klasse Barbar | 13 | 10 | 7 | 6 | Heldenburg (immer); Zwergenpforte, Camelot; Champion der Zwerge; Wächter in Kammern |
| Dieb | `thief` | Mensch · Dieb | Mensch, Klasse Schurke | 6 | 18 | 12 | 7 | Heldenburg (immer, mehr mit drei Schlafsälen) |
| Bogenschütze | `archer` | Mensch · Bogenschütze | Mensch, Klasse Scharfschütze | 9 | 15 | 10 | 11 | Heldenburg mit Arena; alle vier Pforten |
| Zauberer | `wizard` | Mensch · Zauberer | Mensch, Klasse Zauberer | 10 | 10 | 16 | 12 | Heldenburg mit Bibliothek; Elfenhain, Camelot, Hauptstadt |
| Mönch | `monk` | Mensch · Mönch | Mensch, Klasse Mönch | 10 | 17 | 11 | 17 | Heldenburg mit Bibliothek; Elfenhain, Hauptstadt |
| Elfenkrieger | `elf` | Elf · Waldläufer | Rasse Elf, Klasse Jäger | 12 | 16 | 13 | 14 | Elfenhain, auch als Wächter der Wurzeln; Champion der Elfen |
| Zwerg | `dwarf` | Zwerg · Krieger | Rasse Zwerg, lernt Klassen | 15 | 8 | 10 | 13 | Heldenburg mit Schmiede; Zwergenpforte, Hauptstadt |
| Riese | `giant` | Riese · Krieger | Rasse Riese, lernt Klassen | 23 | 6 | 6 | 8 | Heldenburg, spät; Hauptstadt |
| Handwerker | `worker` | Mensch · Handwerker | wird abgelöst: Der Arbeiter der Burg wird der Yulelad (Abschnitt 6.3) | 5 | 10 | 8 | 8 | baut die Heldenburg |

##### Fabelwesen

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Yule | `yule` | Gnom · Dieb | eigene Art „Yulelad“, kein Gnom mehr: eine Bestie, der Spiegel des Imps und der Arbeiter der Burg (Abschnitt 6.3); eigene Vorlieben (Abschnitt 6.9) | 9 | 20 | 9 | 8 | Heldenburg mit Lager; Zwergenpforte |
| Gnom | `gnome` | Gnom · Handwerker | Rasse Gnom, lernt Klassen | 10 | 17 | 15 | 10 | Heldenburg mit Schmiede; Zwergenpforte |
| Fee | `fairy` | Fee · — | eine Bestie, der Spiegel der Fliege (Abschnitt 6.3) | 6 | 22 | 12 | 9 | Heldenburg mit Bibliothek; Elfenhain |
| Greif | `griffin` | — | Bestie | 19 | 14 | 4 | 9 | Heldenburg mit drei Arenen und guter Ausrüstung; Camelot, Hauptstadt |
| Einhorn | `unicorn` | — | Bestie | 18 | 18 | 9 | 16 | Heldenburg mit zwei Bibliotheken, starke Helden; Elfenhain |
| Golem | `golem` | Golem · — | Bestie (ein Gebilde) | 21 | 5 | 2 | 10 | Heldenburg mit drei Schmieden und guter Ausrüstung; Zwergenpforte |

##### Himmlische

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Irrlicht | `wisp` | — | Bestie | 4 | 23 | 6 | 10 | Heldenburg mit Bibliothek; Elfenhain |
| Engel | `angel` | Engel · Priester | Rasse Engel, Klasse Priester | 23 | 12 | 16 | 20 | Heldenburg mit zwei Bibliotheken, sehr starke Helden; Hauptstadt |
| Phönix | `phoenix` | — | Bestie | 18 | 16 | 8 | 15 | Heldenburg, spät, sehr starke Helden; Hauptstadt |
| Dryade | `dryad` | Dryade · — | Rasse Dryade, lernt Klassen | 10 | 13 | 12 | 16 | Heldenburg mit zwei Bibliotheken; Elfenhain |
| Schutzengel | `guardian` | Engel · Paladin | Rasse Engel, Klasse Paladin | 13 | 15 | 12 | 16 | Heldenburg mit zwei Schmieden, drei Schlafsälen, guter Ausrüstung; Camelot |

##### Legendär: die Herren des Landes

Die Bosse der vier Pforten. Im Entwurf des Nutzers heißen sie „Lord des Landes“.

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Zwergenkönig | `dwarfking` | Zwerg · Krieger | Einzelstück: Rasse Zwerg mit Klassen | 23 | 8 | 12 | 15 | Herr der Zwergenpforte |
| Artus | `arthur` | Mensch · Ritter | Einzelstück: Mensch mit Klassen | 21 | 9 | 13 | 16 | Herr von Camelot |
| Herakles | `herakles` | Mensch · Barbar | Einzelstück: Mensch mit Klassen | 26 | 9 | 9 | 10 | Herr der Hauptstadt |
| Oberon | `oberon` | Elf · Waldläufer | Einzelstück: Rasse Elf mit Klassen | 20 | 16 | 17 | 17 | Herr des Elfenhains |

#### Der Dungeon Lord

| Art | Code | heute | geplant | STR | DEX | INT | WIS | kommt heute ins Spiel |
|---|---|---|---|---|---|---|---|---|
| Dungeon Lord | `dungeonlord` | Mensch · — | offen: der Lord als Figur (Roadmap Stufe 4) | 22 | 12 | 14 | 12 | der Spieler; sitzt auf dem Thron |

#### Aus dem Spiel genommen

| Art | Code | seit | was das heißt |
|---|---|---|---|
| Kitsune | `kitsune` | 5.12.2026 (Nutzer) | Nichts bringt sie mehr: weder die Heldenburg noch die Hauptstadt, weder Ludus noch Arena. Ihr Eintrag im Code bleibt mit `retired`, damit alte Spielstände laden. Ihre Figur bleibt im Baukasten (`sprite-kit.js`, `svg-rig.js`). |

### 6.3 Rassen

**Heute** gibt es die Rasse nur als Beschriftung im Inspektor, abgeleitet aus der Art (`RACES` und `RACE_CLASS` in `game/02-species.js`). Es sind 23 Namen:

Mensch, Ork, Goblin, Troll, Elf, Dunkelelf, Zwerg, Riese, Vampir, Skelett, Lich, Ghul, Zombie, Dämon, Succubus, Werwolf, Banshee, Geist, Dryade, Engel, Fee, Gnom, Golem.

**Geplant** (Vorschlag vom 26.11.2026 in Abschnitt 6.5, hier auf den Stand gebracht) sind es 21 Rassen:

| Gruppe | Rassen |
|---|---|
| Horde und Legion | Mensch, Ork, Goblin, Troll, Dunkelelf, Elf, Zwerg, Riese, Gnom |
| Dämonen | Dämon, Succubus |
| Untote | Skelett, Ghul, Zombie, Vampir, Werwolf, Banshee, Geist, Lich |
| Himmlische und Fabelwesen | Engel, Dryade |

Was sich gegenüber dem Vorschlag vom 26.11. geändert hat, und warum:
- **Gnom statt „Wichtel“:** Gemeint ist dasselbe kleine Volk. Das Spiel nennt es seit dem Gnom „Gnom“.
- **Der Yule ist kein Gnom mehr:** In der Liste des Nutzers ist er der **Yulelad**, mit eigenen Vorlieben (Abschnitt 6.9). Im Code ist er noch ein Gnom.
- **Fee und Yulelad sind Bestien** *(Nutzer, 6.12.2026)*: Die Fee ist keine Rasse mehr (unten, „Spiegelbestien“).
- **Lich:** eine Rasse, die ein Magier durch den Aufstieg bekommt (Abschnitt 6.6), so wie die Dämonenbrut die Rasse des Dämons bekommt.
- **Golem:** keine Rasse, sondern eine Bestie, ein Gebilde. Im Code steht er noch unter `RACES`.

**Ohne Rasse** sind die Bestien: Imp, Fliege, Käfer, Höllenhund, Echse, Spinne, Dämonenbrut, Greif, Einhorn, Phönix, Irrlicht, Golem, Yulelad und Fee. Der Drache ist ein Einzelstück. Bestien lernen keine Klasse; sie steigen in Stufen (Abschnitt 6.6).

**Spiegelbestien** *(Nutzer, 6.12.2026)*: Der Yulelad ist der Spiegel des Imps, die Fee der Spiegel der Fliege: dieselbe Rolle, auf der Seite der Guten (die Spiegelkreaturen, Abschnitt 6.5).
- **Der Spiegel ist locker** (der Nutzer: „relaxed“, nach dem Vorschlag von Claude): dieselben Regeln wie Imp und Fliege, aber jeder behält seine Gabe.
- Der Yulelad wird der Arbeiter der Burg: Er gräbt, trägt und baut für die Guten, kämpft nur gegen Arbeiter, isst nicht und will keinen Lohn. Er stiehlt weiter Gold. Er löst die Handwerker ab.
- Die Fee wird die kleine fliegende Bestie der Guten, die früh kommt, und heilt weiter aus der Ferne.
- **Im Code** sind beide heute noch Helden: der Yule ein Gnom und Dieb, der Gold aus dem Schatz stiehlt, die Fee eine Rasse ohne Klasse.

**Die Attribute einer Rasse zu Beginn** sind vorerst die ihrer Art (Abschnitt 6.2). Wo die Art heute schon eine Klasse enthält (Zwerg, Elfenkrieger, Engel), wird die Klasse beim Bauen abgezogen. Der Mensch beginnt mit 10 in allem.

**Die Natur einer Rasse** ist das Attribut, das sie schneller übt, und sein Gegensatz, den sie langsamer übt (Abschnitt 6.5). Ein Ork übt STR schneller und INT langsamer.

### 6.4 Attribute

| Attribut | Stimme | im Kampf | bei der Arbeit | Aussehen |
|---|---|---|---|---|
| **STR** | Muskel: „Ich bin stärker.“ | Nahkampfschaden, ein Teil des Lebens; senkt die Schwelle zum Angriff | Graben, Schmieden, Schmelzen, Schleppen | Muskeln, Körper, Arme |
| **DEX** | Gewandtheit: „Ich bin schneller.“ | Treffen, Ausweichen, Schlagtempo, Fernkampf; plänkeln, früher gehen | Hühnerfarm, Taverne, Handwerk, Fallen | Beine, Flügel |
| **INT** | Kopf: „Rechne nach.“ | arkane Zauber; das klügste Ziel, die Schwelle zur Vernunft | Forschen, Schreiben, Lesen, Labor | Kopf |
| **WIS** | Erfahrung: „Bleib ruhig.“ | Heilung, Segen, Flüche, Widerstand, Moral; länger bleiben, geordnet zurück | Beten, Bestatten, Bekehren, Wachen | Hauer, Hörner, Haare |

- **Skala:** 10 ist ein gewöhnlicher Mensch. 7 Punkte mehr sind doppelt so viel.
- **Wachsen:** durch Tun („Lernen durch Tun“ unten) und durch Klassen (Abschnitt 6.5).
- **Gegensätze:** STR gegen INT, DEX gegen WIS. Sie sperren nichts, sie machen den Weg teurer.

Drei Festlegungen zu den Notizen des Nutzers (Vorschlag von Claude, angenommen):

- **Intelligenz bekommt mehr.** Sie beschleunigt Forschen und die Arbeit im Labor, und arkane Zauber setzen sie voraus („Zauber“ unten). Sonst wäre sie nur ein Faktor auf den Zauberschaden. Ein Gelehrter hätte dann außerhalb des Kampfes nichts von ihr.
- **Tempo:** DEX beschleunigt den Schlag, nicht das Laufen. Das Laufen bleibt Sache der Rasse, sonst wäre DEX das stärkste Attribut.
- **Leben** kommt vor allem aus der Rasse und den Klassen, STR gibt nur einen Teil dazu. Die Verteidigung bleibt bei Rasse und Rüstung.

Die Figuren haben diese vier Regler schon: `klug`, `stark`, `flink` und `wild` in `svg-rig.js`. Sie würden dann an INT, STR, DEX und WIS hängen.

**Die Gegensätze** sind die Paare des Nutzers: Stärke ↔ Intelligenz und Geschick ↔ Weisheit. Sie sperren nichts *(Nutzer, 5.12.2026)*, sie machen den Weg teuer:

- Jede Klasse eines Attributs übt dessen Gegensatz langsamer. Ein Krieger übt Intelligenz mit halber Geschwindigkeit, ein Barbar (zweimal Krieger) mit einem Viertel.
- Die Natur der Rasse wirkt genauso („Die Natur der Rasse“): Ein Ork übt Stärke schneller und Intelligenz langsamer.
- Wer einen Gegensatz trotzdem vereint, bekommt die stärksten Klassen (Stufe 3, „Die Vereinigung der Gegenpole“).

**Wie aus Attributen später die Kampfwerte werden:** Stärke kommt aus STR und der Waffe. Leben kommt vor allem aus der Rasse und den Klassen; STR gibt nur einen Teil dazu. Geschick kommt aus DEX. Tempo bleibt Sache der Rasse, nicht von DEX. Verteidigung kommt aus der Rasse und der Rüstung.

**Woher die Zahlen in Abschnitt 6.2 kommen** (die Rechnung steht in Abschnitt 7.8, „Die Attribute jeder Art“): STR aus Kampfwert Stärke und Leben, also aus der Körpermasse; DEX aus dem Kampfwert Geschick; INT und WIS von Hand, nach der Natur der Art.

#### Lernen durch Tun

- **Jede Handlung übt ein Attribut**, jeder Schwung gibt einen Punkt Übung. Im Code ist das eine Spalte in der Tabelle der Rezepte (`RECIPES`). Eine neue Arbeit ist eine neue Zeile mit ihrem Attribut.
- **Ein Attribut steigt um eins**, wenn seine Übung eine Schwelle erreicht. Die Schwelle wächst mit dem Attribut: Je höher es ist, desto langsamer steigt es.
- **Klassen und Natur beschleunigen das Lernen** (Frage des Nutzers: ja). Jede Klasse übt ihr Attribut schneller und den Gegensatz langsamer. Ein Beispiel: Ein Krieger übt Stärke um 50 % schneller und Intelligenz um 50 % langsamer. Ein Barbar, also zweimal Krieger, übt Stärke doppelt so schnell und Intelligenz viermal so langsam. Die Natur der Rasse kommt dazu. Die Zahlen werden gemessen.
- **Der Inspektor zeigt, woher ein Attribut kam:** „STR 12 (+3 aus der Schmiede, +1 aus der Arena)“.

| Handlung | Attribut |
|---|---|
| Graben, Schmieden, Schmelzen, Tragen, Heizen, an der Trainingspuppe | STR |
| Nahkampf mit schwerer Waffe oder mit der Faust | STR |
| Nahkampf mit leichter Waffe (Dolch, Schwert), Fernkampf, Ausweichen | DEX |
| Hühner füttern und fangen, Kochen und Ausschenken, Handwerk, Fallen bauen, an der Zielscheibe | DEX |
| Forschen, Schreiben, Lesen, Arbeit im Labor | INT |
| Arkane Zauber wirken (Feuer, Teleport, Beschwören) | INT |
| Beten, Opfern, Bestatten, Bekehren, Wachen | WIS |
| Heilen, Segnen, Verfluchen, einem Fluch widerstehen | WIS |

#### Die Räume und ihre Attribute

| Raum | übt | Raum | übt |
|---|---|---|---|
| Schmiede | STR | Bibliothek | INT |
| Schmelze | STR | Labor (später) | INT |
| Lager (Schleppen) | STR | Tempel | WIS |
| Trainingskammer | STR an der Puppe, DEX an der Zielscheibe | Friedhof | WIS |
| Arena | STR oder DEX, je nach Waffe | Gefängnis (Bekehren) | WIS |
| Hühnerfarm | DEX | Wachposten | WIS |
| Taverne | DEX | Schlafsaal, Badehaus, Rüstkammer | keinen (erholen, ausrüsten) |
| Handwerkskammer | DEX | | |

Intelligenz hat die wenigsten Räume. Das Labor aus der Raumliste des Nutzers wird ihr zweiter: Dort wird aus abgetrennten Gliedern ein Monster genäht, und es entstehen Tränke (Abschnitt 5.5).

### 6.5 Klassen

**Heute** gibt es die Klasse nur als Beschriftung im Inspektor, abgeleitet aus der Art (`CLASSES`). Es sind 14 alte Namen, und sie wirken nicht:

Krieger, Barbar, Warlock, Zauberer, Priester, Schamane, Ritter, Dunkler Ritter, Paladin, Dieb, Bogenschütze, Waldläufer, Mönch, Handwerker.

**Geplant** (entschieden am 5.12.2026, Einzelheiten unten): Gelernt werden nur vier Grundklassen. Zwei oder drei davon ergeben einen Namen.

| Klassenstufe | Klassen |
|---|---|
| 1, Grundklasse | Krieger (STR), Jäger (DEX), Gelehrter (INT), Mönch (WIS) |
| 2, Spezialisierung | Barbar, Waffenmeister, Paladin, Scharfschütze, Schurke, Alchemist, Zauberer, Priester |
| 3, Vereinigung | Runenkrieger, Kriegsmagier, Assassine, Kleriker, Kampfmönch, Rattenfänger, Druide, Gaukler |

**Die Namen wechseln mit der Seite:** Paladin → Dunkler Ritter, Zauberer → Warlock, Priester → Dunkler Priester. Bei Orks und Goblins heißt der Priester Schamane.

**Was aus den alten Namen wird:**

| alter Name (heute) | geplant |
|---|---|
| Krieger | Krieger, Klassenstufe 1 |
| Barbar | Barbar: Krieger und Krieger |
| Ritter | Waffenmeister: Krieger und Jäger |
| Paladin | Paladin: Krieger und Mönch |
| Dunkler Ritter | der Paladin der dunklen Seite |
| Bogenschütze | Scharfschütze: Jäger und Jäger |
| Waldläufer | Jäger, Klassenstufe 1 |
| Dieb | Schurke: Jäger und Gelehrter |
| Zauberer | Zauberer: Gelehrter und Mönch |
| Warlock | der Zauberer der dunklen Seite |
| Priester | Priester: Mönch und Mönch |
| Schamane | der Priester der Orks und Goblins |
| Mönch | Mönch, Klassenstufe 1 |
| Handwerker | keine Klasse: ein Arbeiter |

**Was eine Klasse bewirkt** (geplant):
- **Attribute:** Jede Klasse hebt alle vier um 1. Ihren eigenen Wert übt die Kreatur danach schneller, den Gegensatz langsamer (Abschnitt 6.4).
- **Zauber:** Plätze und Zauberlisten (unten, „Zauber“).
- **Rolle im Kampf und Grundton der Haltung** (Abschnitt 7.8, „Wie die Klasse das Verhalten ändert“). Dort steht auch, wie sich ein Ork als Krieger, Barbar, Paladin oder Schurke verhält.

#### Der Entwurf

**Stand:** Am 4.12.2026 aus den Notizen des Nutzers gefasst („erst einmal Ideen gesponnen“), mit Vorschlägen von Claude. Am 5.12.2026 nach seinen Antworten überarbeitet: kein Sperren, drei Stufen von Klassen, Aufstiege statt Klassen für Lich und Dämon, Mindestwerte für Ausrüstung. **Nichts davon ist im Spiel;** was es heute gibt, steht oben.

**Kurzfassung:**

- **Vier Attribute, zwei Gegensätze** (die Paare des Nutzers, Abschnitt 6.4): Stärke gegen Intelligenz (Muskel gegen Kopf), Geschick gegen Weisheit (Hast gegen Ruhe). Gegensätze sperren nichts. Wer ein Attribut zu seiner Klasse macht, übt den Gegensatz langsamer. Die Natur der Rasse wirkt genauso.
- **Drei Stufen** (die Tabelle oben): Grundklasse, Spezialisierung aus zwei Klassen ohne Gegensatz, Vereinigung aus dreien, die einen Gegensatz vereinen.
- **Von selbst und mit Absicht:** Die Klasse folgt dem, was eine Kreatur am meisten übt. Ein Ork wird von selbst Krieger und Barbar. Ein Kleriker aus einem Ork braucht einen Spieler, der ihn lange in Bibliothek und Tempel schickt, gegen seine Natur.
- **Aufstiege:** Die Dämonenbrut wird auf einer Stufe zum Dämon (ihre passive Fähigkeit). Der Lich ist der Traum jedes Zauberers: über den Tod, den Vampir und das Necronomicon, auf mehreren Wegen.
- **Mindestwerte** für Waffen, Rüstungen und Bücher: Der Zweihänder braucht Stärke, der mystische Bogen Geschick, die Zauberrobe Intelligenz.
- **Zauber** brauchen das Attribut ihrer Schule: Weisheit für Heilung, Segen und Flüche, Intelligenz für Feuer, Teleport und Beschwören. Die Plätze kommen aus den Klassen.
- **Untote** sind erstarrt: Attribute und Klasse stammen aus ihrem früheren Leben, durch Tun lernen sie nichts.
- **Bestien** steigen in Stufen, jede hebt ihre Attribute.
- **Legendäre** folgen den Regeln zweier Arten zugleich.

#### Die Leitlinien des Nutzers

1. **Vier Attribute:** Stärke (STR), Geschick (DEX), Intelligenz (INT) und Weisheit (WIS, statt „Wille“). Sie formen das Aussehen.
2. **Lernen durch Tun:** Wer Stärke braucht, übt Stärke. Jede Handlung im Spiel, jeder Schwung, übt ein Attribut. Jeder Raum übt seine Attribute.
3. **Angeborene Fähigkeiten:** Jede Rasse hat eine aktive und eine passive.
4. **Horde (Humanoide):** Die klassischen Stufen fallen weg, jede Klasse ist eine Stufe. Eine Klasse hebt alle Attribute (in den Notizen: „Grundwerte“), bringt Zauberplätze und schaltet neue Klassen frei. Jede Klasse macht die nächste exponentiell teurer.
5. **Klassen lassen sich stapeln:** Aus zweien wird eine neue, etwa aus Krieger und Priester der Paladin.
6. **Zauber gehören zu Klassen:** Mächtige Zauber gibt es nur für mächtige Klassen. Welche Art Zauber eine Kreatur lernen kann, hängt von ihrer Klasse und ihrer Weisheit ab.
7. **Untote** lernen eine einzige Klasse. Ihre Attribute sind starr und kommen aus ihrem früheren Leben. Danach wachsen alle Attribute gleichmäßig und langsam.
8. **Bestien** lernen keine Klasse. Sie steigen klassisch in Stufen, sobald die Summe ihrer Übung eine Schwelle erreicht. Jede Stufe hebt alle Attribute.
9. **Legendäre** verbinden die Vorteile zweier Arten: Lich = Horde + Untot, Drache = Bestie + Horde.
10. **Klassen, die nicht ins Spiel passen,** werden konsequent gestrichen.
11. **Drei Stufen von Klassen** *(5.12.2026, daran hält der Nutzer fest)*:
    - Stufe 1: die Grundklasse.
    - Stufe 2: die Spezialisierung.
    - Stufe 3: die Vereinigung von Gegenpolen zu mächtigen Endgame-Klassen.
12. **Aufwand und Risiko statt Sperren** *(5.12.2026)*: Nichts ist verboten. Was der Natur einer Kreatur folgt, geschieht fast von selbst: Ein Ork wird Krieger, ein Zauberer trainiert sich selbst. Die mächtigsten Kombinationen kosten Mikromanagement und Grinden mit den Lieblingskreaturen. Das System soll zum Experimentieren einladen.
13. **Die Ameisenfarm bleibt** *(5.12.2026)*: Vieles soll von selbst passieren oder möglich sein, wenn der Spieler nur zuschaut.
14. **Aufstiege sind Spielmechanik, keine Klassen** *(5.12.2026)*: Die Dämonenbrut wird zum Dämon, ein Magier zum Lich. Das sind Easter Eggs und eigene Wege, nicht die dritte Klasse.
15. **Attribute als Voraussetzung** *(5.12.2026)*: Rüstungen, Waffen und Bücher haben Mindestwerte. Das ist der Hebel dafür, dass ein Zauberer Roben trägt und ein Krieger Platten.

#### Wie eine Kreatur eine Klasse lernt

- **Erfahrung:** Alle Übung zusammen ist die Erfahrung. Erreicht sie die Schwelle, lernt die Kreatur eine Klasse. Es ist die Grundklasse des Attributs, das sie seit ihrer letzten Klasse am meisten geübt hat.
- **Jede Klasse ist eine Stufe.** Sie bringt:
  - +1 auf alle vier Attribute und mehr Leben (die „Erhöhung aller Grundwerte“ des Nutzers),
  - einen neuen Zauberplatz,
  - den nächsten Zauber ihrer Liste.

  Die nächste Klasse kostet doppelt so viel Erfahrung.
- **Eine Klasse zieht ihre Kreatur zu ihrer Arbeit.** Sie bekommt einen kleinen Bonus in der Abwägung der Wünsche, ein Krieger geht also lieber in die Schmiede. Das verstärkt die Spezialisierung, und der Spieler sieht es.
- **Der Spieler lenkt** über die Arbeit, denn die Räume sind die Vorarbeiter. Er lenkt auch durch Besessenheit: Was er mit der Kreatur tut, übt sie. Die Kreatur entscheidet nach der Regel, ohne Fenster und ohne Zufall. Der Inspektor zeigt, wohin es geht („wird Krieger, 80 %“).

#### Die drei Stufen

| Stufe | Klassen | Namen | wie man hinkommt |
|---|---|---|---|
| 1 Grundklasse | eine | Krieger, Jäger, Gelehrter, Mönch | von selbst |
| 2 Spezialisierung | zwei, ohne Gegensatz | acht Namen (unten) | meist von selbst: Die Natur der Rasse und die Räume, die sie mag, führen sie hin |
| 3 Vereinigung | drei, die einen Gegensatz vereinen | acht Endgame-Klassen (unten) | mit Absicht: Der Spieler schickt die Kreatur an Arbeit gegen ihre Natur, lange |

- **Ab der vierten Klasse** vertieft jede weitere nur: höhere Ränge der Zauberlisten, höhere Attribute. Der Name bleibt.
- **Wer beide Gegensätze vereint** (alle vier Attribute), könnte später eine eigene Krönung bekommen. Das wird aufgehoben, bis sich zeigt, wie weit Kreaturen in einem Lauf kommen.

#### Stufe 1 und 2: die vier Grundklassen und ihre Namen

Gelernt werden nur die vier Grundklassen, jede kann man mehrmals lernen. Die ersten beiden geben der Kreatur ihren Namen (die Reihenfolge ist gleich):

| | Krieger (STR) | Jäger (DEX) | Gelehrter (INT) | Mönch (WIS) |
|---|---|---|---|---|
| **Krieger** | Barbar | Waffenmeister | *Gegensatz* | Paladin |
| **Jäger** | Waffenmeister | Scharfschütze | Schurke | *Gegensatz* |
| **Gelehrter** | *Gegensatz* | Schurke | Alchemist | Zauberer |
| **Mönch** | Paladin | *Gegensatz* | Zauberer | Priester |

- Mit nur einer Klasse heißt die Kreatur wie diese, mit keiner Rekrut.
- **Gegensatz:** Zwei Klassen, die Gegensätze sind (Krieger und Gelehrter, Jäger und Mönch), sind erlaubt. Sie haben aber noch keinen eigenen Namen. Die Kreatur heißt nach ihrer ersten Klasse, und der Inspektor zeigt, welche Endgame-Klassen die dritte daraus machen kann. Erst die dritte Klasse macht sie zur Stufe 3.

| Name | aus | Rolle | eigener Zauber | ersetzt heute |
|---|---|---|---|---|
| Barbar | Krieger + Krieger | wütet, steckt ein, liest nie | Raserei (neu: je weniger Leben, desto mehr Schaden) | Barbar |
| Waffenmeister | Krieger + Jäger | der vollständige Kämpfer, trifft und hält | Panzerhaltung | Ritter |
| Paladin | Krieger + Mönch | heiliger Kämpfer, heilt und segnet; auf der bösen Seite heißt er **Dunkler Ritter** | Richten | Paladin, Dunkler Ritter |
| Scharfschütze | Jäger + Jäger | Fernkampf | Pfeilhagel (neu) | Bogenschütze |
| Schurke | Jäger + Gelehrter | Fallen, Schlösser, Angriffe aus dem Schatten | Stehlen (aus der Schatzkammer des Gegners) | Dieb |
| Alchemist | Gelehrter + Gelehrter | braut im Labor Tränke und Brandbomben, forscht am schnellsten | Brandbombe (neu) | neu |
| Zauberer | Gelehrter + Mönch | Feuer, Flüche, Teleport, Beschwören; auf der bösen Seite heißt er **Warlock** | Fluch | Zauberer, Warlock |
| Priester | Mönch + Mönch | heilt, segnet, weckt; auf der bösen Seite **Dunkler Priester**, bei Orks und Goblins **Schamane** | Wecken | Priester, Dunkler Priester |

Die Helden werden **Voreinstellungen** aus Rasse, Klassen und Ausrüstung. Eine Klasse hat ja kein eigenes Aussehen, die Kleidung zeigt es (Leitlinie vom November):

| Held | Rasse | Klassen | Ausrüstung |
|---|---|---|---|
| Ritter | Mensch | Waffenmeister | Plattenrüstung |
| Bogenschütze | Mensch | Scharfschütze | Bogen |
| Dieb | Mensch | Schurke | — |
| Mönch | Mensch | Mönch | — |
| Waldläufer | Elf | Jäger | — |
| Handwerker | Mensch | keine | — |

#### Die Vereinigung der Gegenpole (Stufe 3)

Eine Kreatur, deren drei Klassen einen Gegensatz vereinen, wird eine Endgame-Klasse. Der Name hängt nur davon ab, welche drei Attribute es sind, nicht von der Reihenfolge. Damit gibt es genau acht:

| Name | Attribute | zum Beispiel aus | Rolle | eigener Zauber (Vorschlag) |
|---|---|---|---|---|
| **Runenkrieger** | STR STR INT | Barbar + Gelehrter | Waffen mit eingeritzter Macht: Jeder Hieb trifft auch mit Magie | Runenklinge |
| **Kriegsmagier** | STR INT INT | Alchemist + Krieger | zaubert mitten im Getümmel, im Panzer | Donnerschlag (trifft alle Angrenzenden und wirft sie zurück) |
| **Assassine** | STR DEX INT | Schurke + Krieger, Waffenmeister + Gelehrter | tötet aus dem Schatten, mit Gift | Meucheln (ein Schlag aus dem Verborgenen, vielfacher Schaden) |
| **Kleriker** | STR INT WIS | Paladin + Gelehrter, Zauberer + Krieger | Kämpfer, Heiler und Gelehrter zugleich (Liste des Nutzers: WIS + INT + STR) | Bannen (hebt Flüche und Segen auf) |
| **Kampfmönch** | DEX DEX WIS | Scharfschütze + Mönch | ein Streich folgt dem anderen, weicht allem aus (Liste des Nutzers) | Wirbel (viele schnelle Schläge) |
| **Rattenfänger** | DEX WIS WIS | Priester + Jäger | lockt und lenkt Bestien mit seiner Flöte: der Spielmann des Dungeons | Locken (eine wilde Bestie schließt sich an) |
| **Druide** | STR DEX WIS | Paladin + Jäger, Waffenmeister + Mönch | Wurzeln, Moos und Pilze der Tiefe, ruft Bestien (Liste des Nutzers: WIS + STR + DEX) | Dornen (heute bei Elf und Dryade) |
| **Gaukler** | DEX INT WIS | Zauberer + Jäger, Schurke + Mönch | Trugbilder und Taschenspiele | Trugbild (ein Doppelgänger zieht die Gegner auf sich) |

**Was Stufe 3 kostet** (Aufwand und Risiko statt Sperren, Leitlinie 12):

- **Aufwand:**
  - Die dritte Klasse kostet viermal so viel Erfahrung wie die erste.
  - Der Gegensatz wird langsam geübt, bei einem Barbar mit einem Viertel, bei einem Ork noch langsamer.
  - Ein Ork braucht also lange in der Bibliothek, bis er Runenkrieger wird.
- **Risiko:**
  - **Arbeit gegen die eigene Natur macht unzufrieden** (die Vorlieben, Abschnitt 6.9: Orks hassen Schreibkram). Wer zu lange unglücklich ist, verlässt das Dungeon. Der Spieler muss ihn bei Laune halten: Lohn, Taverne, sein Lieblingsraum.
  - **Die Klasse folgt der meisten Übung.** Muss die Kreatur zwischendurch viel kämpfen, lernt sie womöglich eine andere Klasse als geplant, und die Mühe ist verloren.
  - **Solange sie übt, fehlt sie** im Kampf und an ihrer eigentlichen Arbeit.
- **Von selbst** entsteht Stufe 3 selten, aber es kommt vor: Eine Kreatur mit Vorlieben auf beiden Seiten (ein Dunkelelf, der die Bibliothek und die Arena liebt) kann ohne Zutun dahin finden. Das ist die Überraschung in der Ameisenfarm.

#### Die Natur der Rasse

Jede Rasse der Horde hat eine Natur: ein Attribut, das sie schneller übt, und dessen Gegensatz, den sie langsamer übt (ein Vorschlag: um die Hälfte). Dazu ziehen ihre Vorlieben sie in die passenden Räume. So entsteht der Ork-Krieger von selbst, wie der Nutzer es beschreibt.

| Rasse | übt schneller | übt langsamer | wird von selbst meist |
|---|---|---|---|
| Ork | STR | INT | Krieger, Barbar |
| Troll | STR | INT | Krieger, Barbar |
| Goblin | DEX | WIS | Jäger, Scharfschütze, Schurke |
| Dunkelelf | INT | STR | Gelehrter, Schurke, Zauberer |
| Succubus | WIS | DEX | Mönch, Priester, Zauberer |
| Mensch | nichts | nichts | alles; der beste für Mischungen und für Stufe 3 |

Der Mensch hat keine Natur. Er ist darum nie der Beste auf einem geraden Weg, aber der leichteste Weg zu den Endgame-Klassen.

#### Zauber

- **Zauberlisten:** Jede Grundklasse hat eine Zauberliste in Rängen. Rang 1 kommt mit der ersten Klasse dieser Art, Rang 2 mit der zweiten, Rang 3 mit der dritten. So gibt es mächtige Zauber nur für mächtige Klassen. Jeder Name hat zusätzlich einen eigenen Zauber (Tabellen oben).
- **Ein Zauber braucht das Attribut seiner Schule** *(entschieden)*:
  - Weisheit für Heilung, Segen, Wecken, Flüche, Lähmen und Verzaubern,
  - Intelligenz für Feuerball, Teleport und Beschwören,
  - Stärke oder Geschick für Kampftechniken.

  So hängt die Art der Zauber an Klasse und Weisheit, wie der Nutzer es will, und Intelligenz hat ihre eigenen.
- **Plätze:** Jede Klasse bringt einen, nur Klassen bringen Plätze *(entschieden)*. Weisheit gibt keine: Sie hat schon Heilung, Flüche, Widerstand und Moral. Kämen Plätze dazu, wollte jede Kreatur vor allem Weisheit.
- **Bücher** brauchen Mindestwerte statt einer Klasse („Mindestwerte“). Ein Krieger mit genug Intelligenz kann also ein Feuerball-Buch lesen; er braucht nur einen freien Platz.
- **Die angeborenen Fähigkeiten** der Rasse, eine aktive und eine passive, brauchen keinen Platz.

Eine erste Ordnung der Fähigkeiten, die es heute gibt:

| Grundklasse | Rang 1 | Rang 2 | Rang 3 |
|---|---|---|---|
| Krieger | Rundumhieb | Wutschrei | Mauerbruch |
| Jäger | Ausfallschritt | Eile | gezielter Schuss (neu) |
| Gelehrter | Feuerball | Teleport | Beschwören |
| Mönch | Heilung | Segen | Lähmen |

Den Rassen und Bestien bleiben als angeborene Fähigkeiten, was der Körper kann: Atem (Drache, Dämon), Schwarm (Fliege), Heulen (Höllenhund), Selbstzerstörung (Dämonenbrut), Verzehren (Ghul, Zombie), Verzaubern (Succubus, Vampir), Sturzflug (Greif), Dornen (Dryade, Elf), Wiedergeburt (Phönix).

#### Mindestwerte: Attribute als Voraussetzung

Der Hebel des Nutzers dafür, dass ein Zauberer Roben trägt und ein Krieger Platten *(Nutzer, 5.12.2026)*. Jede Waffe, jede Rüstung und jedes Buch hat Mindestwerte:

| Gegenstand | braucht |
|---|---|
| Zweihänder, Streitaxt | viel STR |
| Schwert, Plattenrüstung | STR |
| Dolch, Bogen, leichte Rüstung | DEX |
| mystischer Bogen | DEX und INT |
| Zauberstab, Zauberrobe | INT |
| heiliges Symbol, Gebetskette, Priesterrobe | WIS |
| Buch | das Attribut seiner Schule: Feuerball INT, Heilung WIS, Rundumhieb STR |

- **Bessere Stufen** der Ausrüstung (gewöhnlich, selten, episch) brauchen höhere Mindestwerte. Starke Ausrüstung will starke Kreaturen.
- **Die Kreaturen wählen von selbst** nur, was sie tragen können. So trägt der Zauberer die Robe und der Krieger die Platte, ohne eine Regel „nur für Krieger“.
- **Unter dem Mindestwert** kann man es trotzdem tragen, aber schlecht: Je fehlendem Punkt sinken Treffen und Tempo. Der Spieler kann es also erzwingen, mit Risiko *(entschieden)*.

#### Gestrichen, zurückgeholt, und warum

Die Antwort des Nutzers auf die Frage nach den Streichungen war „deine Entscheidung“ (an Claude). Mit den drei Stufen passt seine alte Liste plötzlich genau: Kleriker, Druide, Spielmann und Kampfmönch vereinen alle einen Gegensatz. Darum:

- **Zurück als Stufe 3:** Kleriker (WIS + INT + STR), Druide (WIS + STR + DEX) und Kampfmönch (DEX + WIS).
- **Der Spielmann** (WIS + DEX) wird der **Rattenfänger**: dieselben Attribute, aber der Spielmann des Dungeons, der Bestien lockt, statt in der Taverne zu singen.
- **„Priest = INT“** aus der ersten Liste des Nutzers: Gemeint ist wohl der Gelehrte. Der Priester ist hier reine Weisheit.
- **Ritter, Bogenschütze, Dieb, Waldläufer, Warlock, Dunkler Ritter, Dunkler Priester und Schamane** sind keine eigenen Klassen mehr. Sie werden Namen (je nach Seite) oder Voreinstellungen der Helden.

#### Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen. Die Spielstärke soll gleich bleiben, wo sie sich nicht mit Absicht ändert.

1. **Die vier Attribute** als Zahlen, im Panel und im Aussehen. INT und WIS wirken zunächst noch nicht. Das Spiel spielt gleich (Golden-Läufe).
   - *5.12.2026:* Die Attribute entscheiden danach auch, wer kämpft und wer flieht (Abschnitt 7.8). Die Attribute je Art hat der Nutzer am 5.12.2026 angenommen (Abschnitt 6.2).
2. **Lernen durch Tun:** Übung je Schwung, die Natur der Rasse, die Attribute wirken auf Arbeit und Kampf.
3. **Mindestwerte** für Waffen, Rüstungen und Bücher.
4. **Stufe 1 und 2:** die vier Grundklassen und ihre acht Namen für die Horde, mit Zauberlisten und Plätzen. Die Stufen fallen weg, der Warlock wird ein Name.
5. **Stufe 3:** die acht Endgame-Klassen.
6. **Untote, Bestien und Legendäre;** die Aufstiege (Dämonenbrut, Lich).
7. **Die Helden als Voreinstellungen.**
8. **Später:** das Labor (Abschnitt 5.5) und der Alchemist.

#### Entschieden am 5.12.2026 (erste Runde)

1. **Gegensätze:** Stärke–Intelligenz und Geschick–Weisheit, ja. Sie sperren aber nicht, sie kosten Aufwand und bergen Risiko.
2. **Klassen:** vier lernbare Grundklassen, drei Stufen, mehr Mischen und Ausprobieren statt fester Deckel.
3. **Streichungen:** Claude entscheidet. Kleriker, Druide und Kampfmönch kommen als Stufe 3 zurück, der Spielmann wird der Rattenfänger („Gestrichen, zurückgeholt“).
4. **Zauber:** Sie brauchen das Attribut ihrer Schule, die Plätze kommen nur aus Klassen.
5. **Untote:** wie vorgeschlagen.
6. **Bestien:** Stufen heben die Attribute; größere Formen vorerst nur auf dem Papier.
7. **Labor und Alchemist:** ja, aber später. Seit dem 6.12.2026 ist das Labor ein Raum der Untoten, in dem aus abgetrennten Gliedern ein Monster genäht wird und der Alchemist Tränke braut (Abschnitt 5.5).
8. **Lich und Dämon** sind Aufstiege, keine Klassen. Die Dämonenbrut steigt als ihre passive Fähigkeit zum Dämon auf, das ist der Hauptweg zu Dämonen.
9. **Mindestwerte** für Rüstungen, Waffen und Bücher.

#### Entschieden am 5.12.2026, zweite Runde

Die Antwort des Nutzers: „ja zu allem“.

10. **Stufe 3:** die acht Endgame-Klassen mit ihren Rollen („Die Vereinigung der Gegenpole“). Namen und Zauber bleiben Vorschläge, die sich beim Bauen noch ändern dürfen.
11. **Gegensatz als zweite Klasse** (etwa Krieger, dann Gelehrter): Die Kreatur bekommt erst mit der dritten Klasse einen Namen.
12. **Der Weg zum Lich:** beide Wege („Der Lich“). Der Magier stirbt, steht als Vampir auf, schreibt das Necronomicon und wird zum Lich. Oder ein gefundenes Buch macht einen lebenden Magier direkt zum Lich.
13. **Unter dem Mindestwert** trägt man mit Abzug („Mindestwerte“). Die Kreaturen wählen von selbst nur, was sie tragen können. Der Spieler kann es erzwingen, auf eigenes Risiko.
14. **Höllenreife:** Die Brut wird mit Stufe 5 zum Dämon („Die Dämonenbrut wird zum Dämon“). Danach wird gemessen und nachgestellt.
15. **Ein Lich je Dungeon:** Er ist legendär. Solange einer lebt, träumt kein zweiter Magier den Traum („Der Lich“, Schritt 1).

Offene Fragen gibt es zu den Klassen gerade keine. Die nächsten kommen beim Bauen („Umsetzung in Schritten“).

#### Mit der Seite wechselt der Name

Viele Kreaturen des Guten sind mechanisch dieselben wie die der dunklen Seite; nur Name, Aussehen und Seite unterscheiden sich *(Spiegelkreaturen, aus dem Entwurf des Nutzers)*. Beide Seiten brauchen Arbeiter, Kundschafter, Gelehrte und Schläger. Heute: die Arbeiter (Imp und Handwerker). Entschieden *(Nutzer, 6.12.2026)*: Der Yulelad ist der Spiegel des Imps, die Fee der Spiegel der Fliege. Für sie gilt der Spiegel locker: dieselbe Rolle und dieselben Regeln, aber jeder behält seine Gabe (Abschnitt 6.3). Mit dem Klassensystem wird daraus eine Regel: Dieselbe Klasse heißt auf der dunklen Seite anders (Paladin → Dunkler Ritter, Zauberer → Warlock, Priester → Dunkler Priester), und ein korrumpierter Held behält seine Klassen, nur ihr Name wechselt die Seite.

### 6.6 Untote, Bestien, Legendäre und Aufstiege

**Heute** gelten je Gruppe diese Grundregeln *(GODHAND)*:

| Typ | Zufriedenheit | Lohn | Schlaf | Nahrung | Inventar | Arbeit | Grundwerte (Kampfwerte) |
|---|---|---|---|---|---|---|---|
| **Bestie** | nein | nein | ja | ja | nein | keine | hoch |
| **Horde** | ja | ja | ja | ja | ja (3) | alle Arten | mittel |
| **Untot** | ja | ja | **nein** | ja | ja (3) | keine intellektuelle | mittel |

**Bestien** — nicht humanoid, keine Zufriedenheit, keine Bezahlung. Nur Energie und Hunger. Können nicht arbeiten, tragen nichts, sind dafür körperlich stark. Früh im Spiel überlegen.
*Höllenhund, Spinne, Käfer, Fliege, Echse, Dämonenbrut …*

**Horde** — das Heer der dunklen Mächte. Eigenwillig, mit Vorlieben und Abneigungen. Können jede Arbeit erledigen, müssen aber teils dazu gezwungen werden (Aufheben-Zauber) und werden dabei unglücklich. Ausschließlich humanoid.
*Ork, Warlock, Succubus, Troll, Dunkelelf …*

**Untote** — rastlose Tote ohne Gehirn. Keine intellektuelle Arbeit, **kein Zufriedenheitsmalus durch Arbeit**, kein Schlafbedarf. Nahrung brauchen sie weiterhin.
*Skelett, Zombie*

**Spezialkreaturen** *(erster Entwurf, noch nicht final)*: Das Gerüst braucht Platz für Hybride, die mehreren Gruppen angehören, extrem mächtig, aber mit besonderen Ansprüchen. Sie sind Ausnahmen **innerhalb** der Regeln, nicht daneben. *(Den Lich plant das Klassensystem heute als Aufstieg, unten; Vampir-Nahrung gibt es noch nicht, Abschnitt 4.11.)*

| Kreatur | Zugehörigkeit | Besonderheit |
|---|---|---|
| **Geist** | untot, nicht humanoid | mechanisch wie eine Bestie |
| **Vampir** | untot mit Gehirn | verweigert Handwerk; **schläft zur Zufriedenheitsregeneration**; gestörter Schlaf bringt ihn aus der Fassung; sehr langsamer Hunger, aber braucht **lebende Humanoide** als Nahrung |
| **Drache** | humanoider Wyvern | bevorzugt intellektuelle Arbeit, mächtiger Krieger; **Horde-Kreaturen verlieren Zufriedenheit durch seine Präsenz** |
| **Lich** | untot **und** Horde | Aufstieg: Warlock auf Stufe 10 liest das Necronomicon. Greift alle anderen Warlocks an, damit niemand sein Wissen erlangt; jeder Gefallene wird zum Untoten seiner Privatarmee. Eigene Schlafkammer, arbeitet ausschließlich in der Bibliothek. |

#### Untote

*Entschieden: ja.* Der Gedanke des Nutzers war, dass ihre Attribute starr sind und aus dem früheren Leben kommen. Darum sind sie **„erstarrt“**:

- **Sie erben ihr früheres Leben.** Ein Untoter, der aus einer Leiche aufsteht, bekommt die Attribute und die erste Klasse des Toten, etwas schwächer.
  - Ein Skelett aus einem Ritter ist ein starker Krieger, eines aus einem Goblin ist schwach.
  - Ein mächtiger Magier steht als Vampir auf („Der Lich“ unten).
  - Damit werden Leichen wertvoll: Wen man begräbt oder liegen lässt, bestimmt, wer aufsteht.
  - Die Leiche merkt sich dafür, wer sie war. Heute merkt sie sich schon Art und Stufe.
  - Das Flickwerk aus dem Labor *(geplant, Abschnitt 5.5)* folgt derselben Regel, nur aus vielen Leben statt aus einem: Jedes abgetrennte Glied bringt die Attribute seines Toten mit, die Arme die Stärke des einen, die Beine das Geschick des anderen.
- **Sie lernen nicht durch Tun.** Ihre Attribute sind starr.
  - Wer keine Klasse mitbringt, etwa eine Bestie, lernt genau eine und danach nichts mehr. Das gilt auch für Untote, die nicht aus einer Leiche kommen (Banshee, Geist): Sie haben die Attribute ihrer Rasse.
  - Sie wachsen nur langsam und gleichmäßig, wie im Entwurf des Nutzers. Was sie wachsen lässt, ist der Tod um sie herum: jeder Tod in ihrer Nähe, jede verzehrte Leiche.
- **Keine Furcht, keine Heilung.** Sie fliehen nie und sind immun gegen Verzauberung und Furcht. Dafür heilen sie nicht von selbst, sondern nur auf dem Friedhof, durch Verzehren oder durch die Hand des Lords.

Einiges davon gibt es heute schon:
- Skelette stehen aus alten Leichen auf, Ghule aus Gräbern.
- Untote schlafen und essen nicht.
- Untote heilen auf dem Friedhof.

#### Bestien

*Entschieden:*

- **Stufen:** keine Klasse. Sie steigen in Stufen, sobald die Summe ihrer Übung eine Schwelle erreicht, und jede Stufe hebt alle Attribute. Vorerst wachsen sie nur so.
- **Größere Formen** gibt es vorerst nur auf dem Papier *(Nutzer, 5.12.2026)*: An festen Stufen könnte eine Bestie eine Größenklasse wachsen, mit neuem Merkmal im Aussehen und stärkerer angeborener Fähigkeit. Beispiele: Der Höllenhund bekommt einen zweiten Kopf, die Spinne wird zur Riesenspinne, der Käfer zum Panzerkäfer.
- **Rudel:** Bestien derselben Art machen einander in der Nähe stärker, etwa Höllenhunde, Fliegen und Brut. Bestien sind dann viele Schwache statt weniger Starker.
- **Die Dämonenbrut** ist die Ausnahme: Sie steigt zum Dämon auf. Das ist ihre passive Fähigkeit, kein Wachstum („Die Dämonenbrut wird zum Dämon“).

Lohn wollen Bestien schon heute keinen, nur Futter und ihr Revier. Bezahlt werden nur die Humanoiden.

#### Legendäre: zwei Arten in einer

| Legendär | Arten | was das heißt |
|---|---|---|
| Lich | Horde + Untot | Lernt Klassen und hat viele Plätze (Horde). Seine Attribute wachsen aber nur langsam und gleichmäßig, er kennt keine Furcht und heilt nicht von selbst (Untot). Der Weg dorthin ist ein Aufstieg, keine Klasse („Der Lich“). |
| Drache | Bestie + Horde | Steigt in Stufen (Bestie), lernt dazu Klassen und Plätze (Horde). |
| Vampir | Horde + Untot | Ein mächtiger Magier, der untot wurde („Der Lich“). Wie der Lich, dazu heilt er sich an jedem Biss. |
| Werwolf | Horde + Bestie | Lernt Klassen (Mensch) und ist im Rudel stärker (Wolf). |
| Korrumpierter Held | Held + Horde | Behält seine Klassen, der Name wechselt auf die böse Seite: Paladin → Dunkler Ritter, Priester → Dunkler Priester, Zauberer → Warlock. |

#### Aufstiege: Spielmechanik, keine Klassen

Der Wunsch des Nutzers: Aufstiege nicht an Klassen koppeln, sondern als Easter Eggs und eigene Wege. Und die Ameisenfarm soll bleiben: Das meiste davon soll von selbst geschehen können, wenn der Spieler nur zuschaut.

##### Die Dämonenbrut wird zum Dämon

- **Höllenreife** ist die angeborene passive Fähigkeit der Dämonenbrut. Sie ersetzt das heutige „kommt im Rudel“.
- Erreicht die Brut **Stufe 5** *(entschieden; danach messen)*, wird sie zum **Dämon**. Sie bekommt die Rasse und die Attribute des Dämons, Name und Erfahrung bleiben.
- **Das ist der Hauptweg zu Dämonen** *(Nutzer)*. Heute kommen Dämonen über einen Köder; der fällt dann weg oder wird selten.
- **Von selbst:** Brut, die kämpft und an der Schmelze arbeitet, wächst ohne Zutun heran. Der Spieler kann es beschleunigen, mit Kämpfen und Training.

##### Der Lich: der Traum jedes Zauberers

„Jeder Zauberer träumt davon, der Mächtigste zu sein; das gipfelt im Lich“ (Nutzer). Der Vorschlag nimmt seine Idee vom Vampir auf. Der Weg ist eine Kette, und jeder Schritt kann von selbst geschehen:

1. **Der Traum:** Der Zauberer (oder Warlock) mit der höchsten Intelligenz im Dungeon bekommt einen Wunsch: Macht über den Tod. Er forscht dann am liebsten in der Bibliothek, an verbotenem Wissen. Es gibt nur **einen Lich je Dungeon** *(entschieden)*: Solange er lebt, träumt keiner den Traum.
2. **Der Tod:** Stirbt ein Magier mit hoher Intelligenz und Weisheit, und liegt seine Leiche auf dem Friedhof oder in verfluchtem Land, steht er nicht als Skelett auf, sondern als **Vampir**. Der Vampir ist also ein mächtiger Magier, der untot wurde (die Vermutung des Nutzers). Das passt zu den Untoten: Sie erben ihr früheres Leben.
3. **Das Buch:** Nur wer gestorben ist, kennt den Tod von innen. Darum kann **nur ein Vampir das Necronomicon schreiben** (Frage des Nutzers: ja). Das ist eine lange Arbeit in der Bibliothek und braucht Mindestwerte in Intelligenz und Weisheit.
4. **Der Aufstieg:** Liest der Vampir sein Necronomicon, wird er zum **Lich**.

**Andere Wege zum Buch** (mehrere Wege, wie der Nutzer es will):

- **Finden:** in einer verborgenen Kammer, in der verlassenen Bibliothek (einer der Orte aus Abschnitt 3.6: „ein verbotenes Totenbuch finden“) oder als Beute eines feindlichen Nekromanten.
- Ein gefundenes Necronomicon kann **jeder Magier lesen, der die Mindestwerte hat**. Ein lebender Magier wird dadurch zum Lich, ohne den Umweg über den Vampir.

**Was der Spieler tun kann** (er muss nicht): die Leiche des toten Magiers auf den Friedhof tragen lassen statt zu den Hühnern; den Vampir in die Bibliothek schicken; nach dem Buch graben.

### 6.7 Aussehen

Der offene Punkt des Nutzers „für jede Spezies ausarbeiten“; ein erster Vorschlag, nach seiner Regel: STR für Muskeln, Körper und Arme, DEX für Beine und Flügel, INT für den Kopf, WIS für Hauer, Hörner und Haare. Wo die Art das nicht hat, steht ein Ersatz.

| Art | STR | DEX | INT | WIS |
|---|---|---|---|---|
| Goblin | Arme, Bauch | Beine | Kopf | Ohren |
| Ork | Schultern, Arme | Beine | Kopf | Hauer |
| Troll | Rumpf, Arme | Beine | Kopf | Hauer, Haar |
| Dunkelelf | Schultern, Arme | Beine | Kopf | Haar |
| Succubus | Arme | Flügel | Kopf | Hörner, Haar |
| Dämon | Rumpf, Arme | Beine, Schwanz | Kopf | Hörner |
| Mensch | Schultern, Arme | Beine | Kopf | Haar, Bart |
| Skelett | dickere Knochen | Beine | Schädel | Glut in den Augen |
| Zombie | Rumpf | Beine | Kopf | Haarreste |
| Ghul | Arme, Krallen | Beine | Kopf | Rückenkamm |
| Banshee | Arme | Schleppe (sie schwebt) | Kopf | Haar |
| Geist | Größe | Schweif | Kopf | Glühen |
| Vampir | Schultern | Beine | Kopf | Fangzähne, Haar |
| Werwolf | Oberkörper | Beine | Kopf | Mähne |
| Lich | bleibt dürr | bleibt dürr | Schädel | Krone, Glut |
| Fliege | Leib | Flügel | Kopf, Augen | Fühler |
| Käfer | Panzer | Beine | Kopf | Horn |
| Höllenhund | Brust | Beine | Kopf | flammende Mähne |
| Echse | Rumpf | Schwanz, Beine | Kopf | Kamm |
| Spinne | Leib | Beine | Kopf, Augen | Borsten |
| Dämonenbrut | Leib | Beine | Kopf | Hörnchen |
| Drache | Rumpf, Arme | Flügel | Kopf | Hörner |
| Imp | Rumpf | Flügel | Kopf | Hörnchen |

### 6.8 Kampfwerte und Wert in Orks

Jede Kreatur würfelt bei ihrer Geburt die Kampfwerte ihrer Art mal 0,9 bis 1,1 (Leben, Stärke, Verteidigung, Geschick, Tempo). So gleicht keine der anderen (`rollStats`, `game/05-items.js`).

| Kampfwert | was er tut | wächst mit der Stufe |
|---|---|---|
| **Leben** | wie viel sie aushält | +20 % des Grundwerts je Stufe |
| **Stärke** | Schaden eines Schlags, dazu die Waffe | +20 % je Stufe |
| **Verteidigung** | mindert den Schaden: Schaden × 60 ÷ (60 + Verteidigung); aus Art und Rüstung | nein |
| **Geschick** | Chance auszuweichen in Prozent (Deckel 40 %); hilft auch beim Treffen, bis +20 Prozentpunkte | langsam, je Art (`dexGrowth`) |
| **Tempo** | Bewegung und wie schnell sie handelt; dazu Ausrüstung | nein |
| **Trefferchance** | 60 % auf Stufe 1, +4,5 Prozentpunkte je Stufe, dazu das Geschick | ja |
| **Glück** | einmal gewürfelt, Deckel 25 % | nein |
| **Ausdauer** | 100; Schläge, Sprint und Flucht kosten sie | nein |
| **Stufe** | Erfahrung aus Arbeit, Treffern, Training und Tötungen; jede Stufe kostet mehr | — |

Dazu gibt es Treue, Zufriedenheit, Hunger und Energie. Sie sind keine Kampfwerte, aber die Moral kommt aus ihnen.

- **Zufriedenheit ist Kampfgeist:** Schaden × (0,8 + 0,2 × Zufriedenheit/100), also voll bei 100, ein Fünftel weniger bei 0; Bestien und Untote schlagen immer voll zu (`moodMul`).
- **Zusammengelegt:** Tempo und Arbeitstempo. Wer rennt wie der Blitz, schlägt auch schnell zu.
- **Nicht eingeführt:** ein eigener Wahrnehmungswert; Geschick übernimmt das (später auch Verstecken und Entdecken).

#### Der Wert in Orks (Budget)

Jede Art gehört zu einer **Budgetstufe** (`budget.js`), und jede Budgetstufe ist eine Anzahl **Orks auf Stufe 1** wert:

| Budgetstufe | Budget | Arten |
|---|---|---|
| Gering | 0,5 | Goblin, Warlock, Dunkler Priester, Skelett, Dieb, Irrlicht, Fee, Höllenhund, Dämonenbrut |
| Gewöhnlich | 1 | Ork, Barbar, Zombie, Echse, Spinne, Yule, Gnom, Succubus, Zauberer, Banshee, Geist, Mönch, Bogenschütze, Dunkelelf, Dryade, Elfenkrieger |
| Stark | 1,7 | Käfer, Ghul, Troll, Ritter, Zwerg, Golem, Paladin, Riese, Schutzengel |
| Episch | 2,8 | Dunkler Ritter, Werwolf, Vampir, Phönix, Einhorn, Greif, Lich, Dämon |
| Legendär | 5 | Engel, Drache |

Die Kitsune ist seit dem 5.12.2026 aus dem Spiel (Abschnitt 6.2). Ihre Einträge in `budget.js` bleiben, damit alte Spielstände laden.

**Regel:** Eine Art wird nicht abgeschwächt, damit ein Kampf ausgeglichen ist. Ein Drache bleibt ein Drache; ausgeglichen wird, **was ihm gegenübersteht**: wie viele und wie starke Gegner. Im Ludus baut `ludusCandidate` jeden Kampf aus dem Budget (ein Drache trifft auf einen Schwarm aus Orks, ein Goblin auf einen Goblin), und die Probekämpfe der Grube wählen aus den Kandidaten die passenden. Nur sehr schwache Arten werden angehoben (auf mindestens 0,7 Orks), nie umgekehrt.

##### Gemessen: Stufe 1
`CREATURE_WORTH` ist, was Duelle ergeben haben (eine Art auf Stufe 1 mit grober Ausrüstung gegen N Orks, Ludus-Regeln, 20 Kämpfe je Probe). Der Ork ist die Einheit. Abweichungen vom Budget der Budgetstufe:

- **Drache: gemessen 12, Soll 5** (rund 2,4-fach über dem Budget). Das ist die auffälligste Abweichung. Schwächer machen kostet ihm nichts von seinem Status (fünf Orks sind immer noch eine Legende); ob man das will, ist eine Entscheidung für den Spielwert in der Kampagne.
- Engel gemessen 5,7 (Soll 5), Dämon 3,1, Greif 2,8, Einhorn 2,8, Vampir, Werwolf und Phönix 2,7, Lich 2,6 (Soll 2,8): passen.
- Riese 2,1 und Paladin 1,9 liegen leicht über „Stark“. Elf 1,15, Dunkelelf 0,77, Dryade 0,71 und Bogenschütze 0,77 sind leicht schwächer als „Gewöhnlich".
- Der Wert wächst mit dem Quadrat der Stufe (Leben und Stärke wachsen beide); bei Stufe 6 ist der Drache sogar etwa 24 Orks wert, er wächst also stärker als der Ork.

##### Grenzen
Die Messung ist ein Duell gegen Orks. Gegen Fernkämpfer (Elf, Zauberer) oder Fliegende kann dieselbe Art deutlich besser oder schlechter abschneiden. Die Kampfwahl im Ludus gleicht das mit den Probekämpfen aus.

##### Gemessen: Stufe 4 mit schlichter Ausrüstung (November 2026)
Die erste Messung (Stufe 1, grobe Ausrüstung) trifft nicht, was im Ludus meist kämpft: mittlere Stufen mit schlichter Ausrüstung. Bewaffnete Arten wachsen mit ihrer Ausrüstung (Helden bekommen ab Stufe 3 bessere Rüstung, alle Arten Waffen und Rüstung in der Güte ihrer Gruppe), Bestien nicht. Darum gibt es jetzt zwei Werte: `CREATURE_WORTH` (Stufe 1, grob) und `CREATURE_WORTH_L4` (Stufe 4, schlicht). `creatureWorthAt` geht von Stufe 1 bis 4 vom einen zum anderen und hält ab Stufe 4 den zweiten; `creatureLevelFor` sucht die passende Stufe dazu.

Messung (`tools/worth-measure.js 4 1 30`): die Art gegen Orks derselben Stufe und Güte, offene Grube, Ludus-Regeln; jeder Kampf mit neu gewürfelter Ausrüstung (die Teile einer Waffe machen viel aus) und eigenem Gelände, die Seiten wechseln jeden zweiten Kampf (sonst hat eine Seite einen Vorteil: Ork gegen Ork kam auf 65 %). Stärker als ein Ork: einer gegen N Orks; schwächer: M der Art gegen einen Ork; der Wert ist die Anzahl, bei der es ausgeglichen steht. Die Streuung liegt bei etwa ±15 % (Ork gegen Ork: 47 % bis 60 %).

Vorher behoben: (1) Monster bekamen in der Arena immer ihre grobe Startausrüstung, Helden dagegen Ausrüstung in der Güte der Gruppe (Ork 4 gegen Ritter 4: 2 zu 28) — jetzt haben alle die Güte ihrer Gruppe, und wer eine Waffe führt, bekommt ab „schlicht“ eine leichte Rüstung. (2) Ein Nahkämpfer, der einem zurückweichenden Schützen nachsetzte, schlug auf das Feld, auf dem der Schütze beim Ausholen stand (Elf 2 schlug Ork 8 in 6 von 10, Banshee 8 in 9 von 10) — jetzt zielt neu, wer nachsetzt oder neu heranrückt.

| Art | Stufe 1, grob | Stufe 4, schlicht |
|---|---|---|
| dragon | 12 | 8.33 |
| angel | 5.7 | 3 |
| vampire | 2.7 | 2.73 |
| darkknight | 2.4 | 2.14 |
| giant | 2.1 | 2 |
| griffin | 2.8 | 1.8 |
| werewolf | 2.7 | 1.8 |
| lich | 2.6 | 1.71 |
| demon | 3.1 | 1.67 |
| unicorn | 2.8 | 1.63 |
| dwarf | 1.4 | 1.58 |
| golem | 1.6 | 1.5 |
| troll | 1.5 | 1.48 |
| paladin | 1.9 | 1.44 |
| phoenix | 2.7 | 1.41 |
| knight | 1.5 | 1.4 |
| monk | 0.92 | 1.4 |
| barbarian | 1.06 | 1.35 |
| zombie | 1.08 | 1.25 |
| ork | 1 | 1 |
| skeleton | 0.55 | 1.06 |
| beetle | 1.5 | 0.94 |
| elf | 1.15 | 0.94 |
| ghoul | 1.5 | 0.83 |
| kitsune | 1.7 | 0.83 |
| guardian | 1.2 | 0.82 |
| thief | 0.55 | 0.76 |
| lizard | 1.05 | 0.74 |
| succubus | 1 | 0.69 |
| brood | 0.6 | 0.67 |
| ghost | 0.85 | 0.66 |
| spider | 1 | 0.65 |
| hound | 0.56 | 0.63 |
| yule | 1 | 0.62 |
| archer | 0.77 | 0.61 |
| goblin | 0.42 | 0.61 |
| darkelf | 0.77 | 0.59 |
| banshee | 0.84 | 0.57 |
| dryad | 0.71 | 0.53 |
| wizard | 0.84 | 0.45 |
| priest | 0.45 | 0.42 |
| wisp | 0.55 | 0.35 |
| fairy | 0.62 | 0.34 |
| warlock | 0.38 | 0.15 |

### 6.9 Vorlieben, Köder und Arbeit

**Stand:** Entwurf des Nutzers (Dezember 2026), am 5.12.2026 angenommen („ja zu allem“). **Noch nicht im Spiel:** Es kommt mit dem Klassensystem, vor dessen Schritt 4 (Abschnitt 6.5). Wie die Tabellen gegen das Spiel geprüft wurden, steht unten („Was die Prüfung ergab“).

#### Die Arten nach dem Plan des Nutzers

Die Liste des Nutzers zählt auf der dunklen Seite Arten, auf der guten Seite **Rassen**. Wer heute mehrere Arten ist, teilt sich darum eine Zeile:
- **Mensch:** Ritter, Paladin, Barbar, Dieb, Bogenschütze, Zauberer, Mönch und Handwerker, dazu Artus und Herakles.
- **Elf:** Elfenkrieger und Oberon. **Zwerg:** Zwerg und Zwergenkönig. **Engel:** Engel und Schutzengel.
- **Yulelad:** der Yule von heute. Er ist kein Gnom mehr, sondern eine Bestie mit eigenen Vorlieben, der Spiegel des Imps (Abschnitt 6.3).
- **Korrumpierter Held:** ein Held, der im Gefängnis bekehrt wurde (im Code `corrupted`), gleich welcher Rasse. Er steht in der Liste auf der dunklen Seite, mit eigenen Vorlieben. Ab Stufe 5 heißt er Gefallener Held.

Ohne eigene Zeile:
- **Imp:** der Arbeiter; die Liste des Nutzers gibt ihm keine Vorlieben.
- **Warlock, Dunkler Ritter, Dunkler Priester:** Sie verschwinden als Arten und werden Namen von Klassen (unten, „Die Köder“).
- **Dungeon Lord:** der Spieler.

#### Die Räume und ihre Eigenschaften

Sieben Gegensatzpaare: **Dunkel – Hell, Leise – Laut, Sauber – Schmutzig, Geräumig – Sperrig, Interessant – Langweilig, Gemütlich – Ungemütlich, Heiß – Kalt.** Jeder Raum hat drei Eigenschaften. Jede Art mag zwei oder drei und hasst zwei.

| Raum | Eigenschaften |
|---|---|
| Schlafsaal | Dunkel, Leise, Gemütlich |
| Hühnerfarm | Laut, Schmutzig, Sperrig |
| Lagerraum | Sperrig, Leise, Langweilig |
| Rüstkammer | Geräumig, Interessant, Ungemütlich |
| Taverne | Laut, Hell, Gemütlich |
| Bibliothek | Leise, Dunkel, Sperrig |
| Schmelze | Heiß, Laut, Schmutzig |
| Schmiede | Heiß, Hell, Schmutzig |
| Tempel | Sauber, Kalt, Geräumig |
| Friedhof | Dunkel, Langweilig, Schmutzig |
| Gefängnis | Sperrig, Dunkel, Ungemütlich |
| Trainingskammer | Laut, Sperrig, Hell |
| Arena | Hell, Interessant, Geräumig |
| Wachposten | Kalt, Langweilig, Ungemütlich |
| Handwerkskammer | Laut, Sperrig, Interessant |
| Badehaus | Heiß, Sauber, Gemütlich |

- **Arena und Wachposten** haben am 5.12.2026 eine Eigenschaft getauscht. Die Arena ist eine große offene Grube: Geräumig statt Kalt. Der Wachposten ist ein zugiger Posten am Rand: Kalt statt Geräumig.
- Die **Handwerkskammer** gibt es noch nicht im Spiel. Thronsaal, Eingang, Brücke und Weltportal haben keine Eigenschaften.

#### Was jede Art mag und hasst

**Lieblingsräume** und **meidet** folgen aus den Eigenschaften: ein + für jede Eigenschaft, die die Art in dem Raum mag, ein − für jede, die sie dort hasst. Die Summe ist der **Wohlfühlwert** des Raums für sie (−3 bis +3). `tests/creature-docs.js` rechnet beide Spalten nach.

##### Die dunkle Seite

| Art | mag | hasst | Lieblingsräume | meidet |
|---|---|---|---|---|
| Goblin | Schmutzig, Heiß | Sauber, Geräumig | Schmelze ++, Schmiede ++, Hühnerfarm +, Friedhof + | Tempel −−, Rüstkammer −, Arena − |
| Ork | Laut, Interessant | Leise, Sauber | Handwerkskammer ++, Hühnerfarm +, Rüstkammer +, Taverne +, Schmelze +, Trainingskammer +, Arena + | Schlafsaal −, Lagerraum −, Bibliothek −, Tempel −, Badehaus − |
| Troll | Gemütlich, Dunkel, Heiß | Ungemütlich, Kalt | Schlafsaal ++, Badehaus ++, Taverne +, Bibliothek +, Schmelze +, Schmiede +, Friedhof + | Wachposten −−, Rüstkammer −, Tempel − |
| Dunkelelf | Dunkel, Leise, Sauber | Schmutzig, Laut | Schlafsaal ++, Bibliothek ++, Lagerraum +, Tempel +, Gefängnis +, Badehaus + | Hühnerfarm −−, Schmelze −−, Taverne −, Schmiede −, Trainingskammer −, Handwerkskammer − |
| Succubus | Heiß, Interessant, Gemütlich | Langweilig, Kalt | Badehaus ++, Schlafsaal +, Rüstkammer +, Taverne +, Schmelze +, Schmiede +, Arena +, Handwerkskammer + | Wachposten −−, Lagerraum −, Tempel −, Friedhof − |
| Dämon | Heiß, Geräumig | Kalt, Sauber | Rüstkammer +, Schmelze +, Schmiede +, Arena + | Tempel −, Wachposten − |
| Skelett | Kalt, Leise | Heiß, Gemütlich | Lagerraum +, Bibliothek +, Tempel +, Wachposten + | Badehaus −−, Taverne −, Schmelze −, Schmiede − |
| Banshee | Dunkel, Kalt | Hell, Laut | Schlafsaal +, Bibliothek +, Tempel +, Friedhof +, Gefängnis +, Wachposten + | Taverne −−, Trainingskammer −−, Hühnerfarm −, Schmelze −, Schmiede −, Arena −, Handwerkskammer − |
| Ghul | Schmutzig, Dunkel | Sauber, Hell | Friedhof ++, Schlafsaal +, Hühnerfarm +, Bibliothek +, Schmelze +, Gefängnis + | Taverne −, Tempel −, Trainingskammer −, Arena −, Badehaus − |
| Zombie | Langweilig, Dunkel | Interessant, Heiß | Friedhof ++, Schlafsaal +, Lagerraum +, Bibliothek +, Gefängnis +, Wachposten + | Rüstkammer −, Schmelze −, Schmiede −, Arena −, Handwerkskammer −, Badehaus − |
| Geist | Leise, Geräumig | Sperrig, Laut | Schlafsaal +, Rüstkammer +, Tempel +, Arena + | Hühnerfarm −−, Trainingskammer −−, Handwerkskammer −−, Taverne −, Schmelze −, Gefängnis − |
| Fliege | Schmutzig, Hell | Sauber, Kalt | Schmiede ++, Hühnerfarm +, Taverne +, Schmelze +, Friedhof +, Trainingskammer +, Arena + | Tempel −−, Wachposten −, Badehaus − |
| Käfer | Dunkel, Sperrig | Hell, Geräumig | Bibliothek ++, Gefängnis ++, Schlafsaal +, Hühnerfarm +, Lagerraum +, Friedhof +, Handwerkskammer + | Arena −−, Rüstkammer −, Taverne −, Schmiede −, Tempel − |
| Höllenhund | Heiß, Laut | Kalt, Leise | Schmelze ++, Hühnerfarm +, Taverne +, Schmiede +, Trainingskammer +, Handwerkskammer +, Badehaus + | Schlafsaal −, Lagerraum −, Bibliothek −, Tempel −, Wachposten − |
| Echse | Heiß, Gemütlich | Kalt, Ungemütlich | Badehaus ++, Schlafsaal +, Taverne +, Schmelze +, Schmiede + | Wachposten −−, Rüstkammer −, Tempel −, Gefängnis − |
| Spinne | Dunkel, Leise | Hell, Laut | Schlafsaal ++, Bibliothek ++, Lagerraum +, Friedhof +, Gefängnis + | Taverne −−, Trainingskammer −−, Hühnerfarm −, Schmelze −, Schmiede −, Arena −, Handwerkskammer − |
| Dämonenbrut | Schmutzig, Heiß | Sauber, Kalt | Schmelze ++, Schmiede ++, Hühnerfarm +, Friedhof + | Tempel −−, Wachposten − |
| Vampir | Dunkel, Sauber, Leise | Hell, Schmutzig | Schlafsaal ++, Bibliothek ++, Lagerraum +, Tempel +, Gefängnis +, Badehaus + | Schmiede −−, Hühnerfarm −, Taverne −, Schmelze −, Trainingskammer −, Arena − |
| Werwolf | Geräumig, Laut | Sperrig, Langweilig | Rüstkammer +, Taverne +, Schmelze +, Tempel +, Arena + | Lagerraum −−, Bibliothek −, Friedhof −, Gefängnis −, Wachposten − |
| Lich | Leise, Kalt, Interessant | Laut, Heiß | Schlafsaal +, Lagerraum +, Rüstkammer +, Bibliothek +, Tempel +, Arena +, Wachposten + | Schmelze −−, Hühnerfarm −, Taverne −, Schmiede −, Trainingskammer −, Badehaus − |
| Drache | Geräumig, Heiß, Gemütlich | Sperrig, Kalt | Badehaus ++, Schlafsaal +, Rüstkammer +, Taverne +, Schmelze +, Schmiede +, Arena + | Hühnerfarm −, Lagerraum −, Bibliothek −, Gefängnis −, Trainingskammer −, Wachposten −, Handwerkskammer − |
| Korrumpierter Held | Interessant, Ungemütlich | Langweilig, Gemütlich | Rüstkammer ++, Gefängnis +, Arena +, Handwerkskammer + | Schlafsaal −, Lagerraum −, Taverne −, Friedhof −, Badehaus − |

##### Die gute Seite

| Art | mag | hasst | Lieblingsräume | meidet |
|---|---|---|---|---|
| Mensch | Gemütlich, Sauber | Langweilig, Ungemütlich | Badehaus ++, Schlafsaal +, Taverne +, Tempel + | Wachposten −−, Lagerraum −, Rüstkammer −, Friedhof −, Gefängnis − |
| Zwerg | Heiß, Laut, Sperrig | Kalt, Geräumig | Hühnerfarm ++, Schmelze ++, Trainingskammer ++, Handwerkskammer ++, Lagerraum +, Taverne +, Bibliothek +, Schmiede +, Gefängnis +, Badehaus + | Tempel −−, Rüstkammer −, Arena −, Wachposten − |
| Elf | Sauber, Leise, Hell | Schmutzig, Dunkel | Lagerraum +, Taverne +, Tempel +, Trainingskammer +, Arena +, Badehaus + | Friedhof −−, Hühnerfarm −, Schmelze −, Gefängnis − |
| Riese | Geräumig, Gemütlich | Sperrig, Ungemütlich | Schlafsaal +, Taverne +, Tempel +, Arena +, Badehaus + | Gefängnis −−, Hühnerfarm −, Lagerraum −, Bibliothek −, Trainingskammer −, Wachposten −, Handwerkskammer − |
| Gnom | Interessant, Laut, Sperrig | Langweilig, Leise | Handwerkskammer +++, Hühnerfarm ++, Trainingskammer ++, Rüstkammer +, Taverne +, Schmelze +, Gefängnis +, Arena + | Schlafsaal −, Lagerraum −, Friedhof −, Wachposten − |
| Dryade | Hell, Leise, Sauber | Heiß, Schmutzig | Schlafsaal +, Lagerraum +, Taverne +, Bibliothek +, Tempel +, Trainingskammer +, Arena + | Schmelze −−, Hühnerfarm −, Schmiede −, Friedhof − |
| Golem | Langweilig, Leise | Interessant, Heiß | Lagerraum ++, Schlafsaal +, Bibliothek +, Friedhof +, Wachposten + | Rüstkammer −, Schmelze −, Schmiede −, Arena −, Handwerkskammer −, Badehaus − |
| Irrlicht | Hell, Kalt, Leise | Dunkel, Laut | Lagerraum +, Schmiede +, Tempel +, Arena +, Wachposten + | Hühnerfarm −, Schmelze −, Friedhof −, Gefängnis −, Handwerkskammer − |
| Fee | Hell, Interessant, Sauber | Dunkel, Schmutzig | Arena ++, Rüstkammer +, Taverne +, Tempel +, Trainingskammer +, Handwerkskammer +, Badehaus + | Friedhof −−, Schlafsaal −, Hühnerfarm −, Bibliothek −, Schmelze −, Gefängnis − |
| Greif | Geräumig, Kalt | Sperrig, Heiß | Tempel ++, Rüstkammer +, Arena +, Wachposten + | Hühnerfarm −, Lagerraum −, Bibliothek −, Schmelze −, Schmiede −, Gefängnis −, Trainingskammer −, Handwerkskammer −, Badehaus − |
| Einhorn | Sauber, Leise, Gemütlich | Schmutzig, Laut | Schlafsaal ++, Badehaus ++, Lagerraum +, Bibliothek +, Tempel + | Hühnerfarm −−, Schmelze −−, Schmiede −, Friedhof −, Trainingskammer −, Handwerkskammer − |
| Yulelad | Gemütlich, Sauber, Leise | Schmutzig, Laut | Schlafsaal ++, Badehaus ++, Lagerraum +, Bibliothek +, Tempel + | Hühnerfarm −−, Schmelze −−, Schmiede −, Friedhof −, Trainingskammer −, Handwerkskammer − |
| Engel | Hell, Sauber, Geräumig | Dunkel, Schmutzig | Tempel ++, Arena ++, Rüstkammer +, Taverne +, Trainingskammer +, Badehaus + | Friedhof −−, Schlafsaal −, Hühnerfarm −, Bibliothek −, Schmelze −, Gefängnis − |
| Phönix | Heiß, Hell, Geräumig | Kalt, Dunkel | Schmiede ++, Arena ++, Rüstkammer +, Taverne +, Schmelze +, Trainingskammer +, Badehaus + | Schlafsaal −, Bibliothek −, Friedhof −, Gefängnis −, Wachposten − |

#### Die Köder

**Die Regel des Nutzers:** Ein Raum, der eine Art anlockt, hat für sie einen Wohlfühlwert von mindestens 0, besser +1. Kein Köder-Raum hat also eine Eigenschaft, die die Art hasst.

Was sich ändert (entschieden am 5.12.2026). Die übrigen Köder bleiben, wie sie in Abschnitt 6.2 unter „kommt heute ins Spiel“ stehen.

| Art | Köder heute | geplant | warum |
|---|---|---|---|
| Dunkelelf | Trainingskammer | Bibliothek | sein Lieblingsraum; die laute Trainingskammer hasst er. Er übernimmt die Rolle des Warlocks. |
| Succubus | Taverne und Tempel | Taverne und Badehaus | Den kalten Tempel hasst sie, das Badehaus ist ihr liebster Raum. Das Badehaus braucht ohnehin den Tempel als Idee, sie kommt also etwa zur selben Zeit. |
| Dämon | Lava und Tempel | Lava und Schmiede | Den kalten, sauberen Tempel hasst er. „Glut und Esse“. |
| Vampir | Friedhof | Gefängnis | Den schmutzigen Friedhof hasst er. Ein Gefängnis voller Gefangener ist frisches Blut. |
| Fliege | Schlafsaal | Hühnerfarm | Sie schwirrt um die Hühnerfarm, und die wird früh gebaut. |
| Höllenhund | viele Hühner | Trainingskammer (Vorschlag) | Sonst lockt die Trainingskammer niemanden mehr. Die Hühner bleiben dem Werwolf. |
| Warlock | Bibliothek | keiner: Die Art verschwindet. | Warlock wird der Name der Klasse Zauberer auf der dunklen Seite. Alte Spielstände laden einen Warlock als Dunkelelf mit seiner Idee. |
| Dunkler Ritter | Wachposten und Schmiede | keiner: ein korrumpierter Held | ein bekehrter Held mit der Klasse Paladin (Abschnitt 6.5: die Namen wechseln mit der Seite) |
| Dunkler Priester | Tempel | keiner: ein korrumpierter Held | ein bekehrter Held mit der Klasse Priester |

Danach lockt der Wachposten niemanden mehr und der Tempel nur noch zusammen mit dem Friedhof: die Banshee, und mit der Bibliothek dazu den Lich.

**Reihenfolge:** zuerst der Warlock, weil der Dunkelelf schon da ist; danach Dunkler Ritter und Dunkler Priester. Jeder Schritt wird mit dem Computer-Spieler gemessen, denn heute ist der Warlock die erste Kreatur eines Levels, und der Dunkelelf ist ein stärkerer Kämpfer.

#### Arbeitsvorlieben

Was eine Kreatur gern **tut**, steht getrennt davon in `JOB_PREFS` (`game/04-mood.js`): Geist, Soziales, Handwerk und Kampf, je „liebt“, „neutral“ oder „hasst“. Die Eigenschaften sagen, **wo** sie gern ist. Damit niemand eine Arbeit liebt, deren Räume er hasst, ändert sich (entschieden am 5.12.2026):
- **Troll:** Kampf von „liebt“ auf „neutral“, denn er hasst den kalten Wachposten. Handwerk liebt er weiter.
- **Succubus:** Geist von „liebt“ auf „neutral“, denn sie hasst Tempel und Friedhof. Soziales liebt sie weiter.
- **Dunkelelf:** Kampf von „liebt“ auf „neutral“, denn er hasst die laute Trainingskammer. Geistesarbeit liebt er weiter.
- **Forschen** darf jede Kreatur, die Geistesarbeit liebt: heute nur der Warlock, geplant Dunkelelf und Lich. Wer forscht, übt INT und wird Gelehrter; mit WIS dazu wird er Zauberer, auf der dunklen Seite Warlock.

Eine Arbeit zu hassen, deren Raum man mag, ist kein Widerspruch: Die Succubus mag die warme Schmiede, schwingt aber keinen Hammer.

#### Wie die Vorlieben wirken werden (entschieden am 5.12.2026)

- **Wohlfühlwert:** eine Zahl je Raum und Kreatur, im Inspektor sichtbar.
- **Zufriedenheit:** Solange eine Kreatur in einem Raum ist, ändert sich ihre Zufriedenheit jeden Tick um den Wohlfühlwert mal eine kleine Rate, bei Arbeit, Essen, Schlaf und Freizeit (so wie heute jeder Arbeitsschwung, `JOB_HAPPINESS`).
- **Wahl:** Freizeit und Lager gehen bevorzugt in Räume mit hohem Wert, als ein Faktor der Abwägung (`TUNING`, `game/13b-desires.js`). Das ersetzt die handgeschriebenen Freizeit-Vorlieben (`LEISURE_PREFS`).
- **Ein Test** prüft im Spiel die Regel der Köder, und dass niemand eine Arbeit in einem Raum liebt, den er hasst.
- **Anzeige:** Das Raum-Menü zeigt die drei Eigenschaften als Symbole, das Kreaturen-Panel Vorlieben und Abneigungen, der Inspektor, wie wohl sich die Kreatur gerade fühlt.
- **Später:** Eigenschaften strahlen auf die Nachbarräume aus. Der Lärm der Schmiede dringt in den Schlafsaal nebenan, der Dreck der Hühnerfarm in die Taverne. Dann zählt der Grundriss.
- **Anspruch** stellt man über die Zahl der Abneigungen ein, nicht über die der Vorlieben: Wer drei Dinge mag, findet mehr Räume, die ihm gefallen. Der Vampir mit drei Vorlieben ist also eher genügsam als anspruchsvoll.
- **Passive und Vorlieben** *(Idee)*: Eine passive Fähigkeit könnte an die Vorlieben anknüpfen, etwa: Der Troll regeneriert in einem Raum, den er mag, doppelt so schnell. Untote heilen heute schon auf dem Friedhof.
- **Passiv-Texte, die den Köder beschreiben** (etwa „kommt zur Trainingskammer“ beim Dunkelelf), brauchen eine echte Eigenart, sobald sich die Köder ändern.

#### Was die Prüfung ergab

Claude hat den Entwurf des Nutzers im Dezember 2026 gegen das Spiel geprüft. Die Regel dafür: **Vorlieben stimmen mit den Ködern überein, oder beißen sich zumindest nicht** (oben, „Die Köder“). Gefunden wurden vier Köder-Räume mit einer gehassten Eigenschaft (Goblin, Dunkelelf, Succubus, Dämon), drei Widersprüche zwischen den Notizen des Nutzers und den Ködern (Vampir, Troll, Fliege) und drei Arten, die eine Arbeit in Räumen lieben, die sie hassen (Troll, Succubus, Dunkelelf). Zwei Änderungen an Räumen (Arena und Wachposten tauschen eine Eigenschaft) und eine Handvoll an Arten und Ködern machen alles widerspruchsfrei; am 5.12.2026 angenommen. Die Köder und Arbeitsvorlieben stehen oben, die Arten änderten sich so:

| Art | Änderung | Grund |
|---|---|---|
| Goblin | hasst Geräumig statt Langweilig | Gold im Lager lockt ihn, und das Lager ist langweilig. Ein Goblin mag es eng und vollgestopft; Tempel und große Hallen sind ihm zuwider. |
| Ork | hasst Sauber statt Gemütlich | Er passt in die Taverne, und die ist gemütlich. Ein Ork hasst Stille und Ordnung. |
| Troll | mag zusätzlich Heiß | Die Hitze von Schmiede und Schmelze lockt ihn heute. Trolle lieben warme, dunkle Höhlen. |

**Wie oft jede Eigenschaft vorkommt** (Räume, die sie haben / Arten, die sie mögen / Arten, die sie hassen; nachgezählt aus den Tabellen oben):

| Eigenschaft | Räume | mögen | hassen | Eigenschaft | Räume | mögen | hassen |
|---|---|---|---|---|---|---|---|
| Dunkel | 4 | 8 | 5 | Hell | 4 | 7 | 5 |
| Leise | 3 | 12 | 3 | Laut | 5 | 5 | 8 |
| Sauber | 2 | 9 | 6 | Schmutzig | 4 | 4 | 8 |
| Geräumig | 3 | 8 | 3 | Sperrig | 6 | 3 | 5 |
| Interessant | 3 | 6 | 2 | Langweilig | 3 | 2 | 5 |
| Gemütlich | 3 | 8 | 2 | Ungemütlich | 3 | 1 | 4 |
| Heiß | 3 | 10 | 6 | Kalt | 2 | 5 | 10 |

- **Leise:** Zwölf Arten mögen es, aber nur drei Räume sind leise. Die Ruhigen drängen sich in Schlafsaal und Bibliothek.
- **Sauber:** Neun Arten mögen es, aber nur Tempel und Badehaus sind sauber, beide teuer und spät. Die meisten davon gehören zur guten Seite, die ihre eigene Burg hat.
- **Langweilig und Ungemütlich** stören fast nur. Das passt zu Zweckräumen, in denen niemand seine Freizeit verbringt.
- **Kalt:** Nur zwei Räume sind kalt. Zehn Arten hassen Kälte, deshalb stört sie selten.
- **Die gute Seite** brauchte keine Änderung: Die Guten bauen dieselben Räume (die Burg), deshalb gelten ihre Vorlieben dort.
- **Zur Raumliste des Nutzers:** Die Kosten stimmen mit dem Spiel überein (100 Gold je Einheit und Feld, Abschnitt 5.4); neu sind nur Handwerkskammer und Labor (Abschnitt 5.5).

#### Arbeit hat Meinungen

Jede Art bewertet jeden Job. Die Bewertung wirkt **bei jeder abgeschlossenen Arbeit** auf die Zufriedenheit.

Die Wirkung hängt **am einzelnen Schwung**, nicht am fertigen Werkstück. Zufriedenheit entsteht direkt aus dem Zusammenspiel von Interact und Objekt: Schwung aufs Schreibpult hebt, Schwung auf den Amboss senkt.

| Bewertung | Wirkung je Schwung | Freiwillig? |
|---|---|---|
| **liebt** | Zufriedenheit steigt | sucht ihn aktiv |
| **neutral** | keine Änderung | nimmt ihn, wenn nichts anderes da ist |
| **hasst** | Zufriedenheit sinkt | **nie freiwillig** — nur durch den Aufheben-Zauber |

**Jeder Fehlschlag nagt zusätzlich ein wenig** — unabhängig davon, ob die Arbeit geliebt wird. So haben Kreaturen manchmal einfach einen schlechten Tag.

**Beispiel Warlock:** liebt *suchen* und *schreiben*, duldet *verwahren*, **hasst** *bedienen* in Schmelze und Schmiede. Er wird dort nie von allein arbeiten. Wirft der Spieler ihn hinein, arbeitet er — und wird mit jedem Hammerschlag unglücklicher.

**Untote sind ausgenommen:** Sie empfinden keine verhasste Arbeit, nur Unfähigkeit zu intellektueller.

##### Stimmung sichtbar machen

Ein gleitender Durchschnitt über etwa hundert Ticks. Ein Emoji erscheint **nur bei deutlicher Abweichung oder anhaltendem Trend** — nicht als Dauerdekoration.

| Zustand | Anzeige |
|---|---|
| sehr zufrieden | 😄 |
| sinkender Trend | 😟 |
| kurz vor dem Ausbruch | 😡 |
| Ekel vor einem Objekt | 🤢 |

Das macht die Ursache-Wirkung-Kette lesbar: Bibliothek erschöpft → nur noch verhasste Arbeit → 😟 → 😡 → Ausbruch. Der Spieler sieht das Problem kommen und kann handeln.

**Vier Arbeitskategorien** *(Nachtrag des Nutzers)*: Statt Vorlieben je Raum werden **Räume kategorisiert** und Arten bewerten die Kategorie.

| Kategorie | Räume |
|---|---|
| **Geistesarbeit** | Bibliothek, Tempel, Friedhof |
| **Soziales** | Taverne, Gefängnis |
| **Handwerk** | Schmelze, Schmiede, Handwerkskammer |
| **Kampf** | Arena, Wachposten, Trainingskammer |

Alle übrigen Räume sind neutral.

**Kampf wurde ergänzt**, weil der Ork sonst keine Kategorie hätte, die er liebt — er wäre ohne eigenes Verschulden dauerhaft unzufrieden. Mit der vierten Kategorie macht ihn sowohl Wachdienst als auch Training zufrieden.

##### Regeln für die Zuweisung

| Regel | Begründung |
|---|---|
| **Mindestens eine Kategorie „liebt"** | sonst ist die Art überall unglücklich — ein Defekt, kein Charakter |
| **Höchstens zwei „liebt"** | sonst fehlt die Spannung |
| Beliebig viele „hasst" | ein Spezialist darf zwei Kategorien ablehnen |

**Beispiele:** Warlock liebt Geistesarbeit, hasst Handwerk, neutral bei Sozialem und Kampf. Troll liebt Handwerk und Kampf, hasst Geistesarbeit.

##### Untote

Untote können **nur Handwerk** — für Geistesarbeit fehlt der Verstand, für Soziales die Ausstrahlung. Sie sind dabei **immer neutral**: Sie leiden nicht unter der Arbeit, gewinnen aber auch nie Zufriedenheit daraus.

### 6.10 Fähigkeiten

**Heute** hat jede Art zwei angeborene Fähigkeiten, eine auf Stufe 5 und eine auf Stufe 10; dazu kommen Bücher und Beute (`creatures.js`). **Geplant** *(Nutzer, Dezember 2026)*: Jede Rasse bekommt eine angeborene **aktive** und eine angeborene **passive** Fähigkeit; was eine Kreatur darüber hinaus lernt, hängt von Klasse und WIS ab (Abschnitt 6.5, „Zauber“). Bis das Klassensystem steht, spielt das Spiel nach diesem Abschnitt.

#### Eine Fähigkeit ist ein anderes Rezept

Fähigkeiten sind **kein zweites System neben Interact**. Eine ausgewählte Fähigkeit verändert nur, welches Rezept ein Interact auslöst.

> Teleport ausgewählt → Klick auf Kachel = dorthin teleportieren.
> Nichts ausgewählt → Klick auf Kachel = das übliche Rezept.

Daraus folgt: Die **Zauberleiste bei Besessenheit ist dieselbe Liste**, aus der die KI wählt. Kein Parallelsystem, kein Sonderpfad.

**Keine Mana-Ressource.** Nur Abklingzeiten. Ein weiterer Balken würde die Tabelle aufblähen, ohne Charakter zu erzeugen.

#### Aufbau

| Feld | Bedeutung |
|---|---|
| `id`, `label`, `icon` | Kennung und Anzeige |
| `ziel` | selbst · Kachel · Kreatur · Fläche |
| `reichweite` | in Kacheln; Nahkampf = 1 |
| `abklingzeit` | Ticks bis zur Wiederverwendung |
| `wirkung` | was beim Auslösen geschieht |
| `bedarf` | Wissensplätze, die sie belegt |
| `stil` | welcher Kampfstil sie bevorzugt einsetzt |

#### Zielarten decken alles ab

| Zielart | Beispiele |
|---|---|
| **selbst** | Eile, Verteidigungshaltung, Wutschrei |
| **Kachel** | Teleport, Feuerball, Fallgrube |
| **Kreatur** | Heilung, Fluch, Ausfallschritt |
| **Fläche** | Rundumhieb, Kettenblitz, Segen |

#### Wissen ist ein zweites Inventar

Eine Kreatur kann nur so viele Fähigkeiten halten, wie sie **Wissensplätze** hat. Gleiche Mechanik wie das Gegenstands-Inventar, gleiche Regeln: Ist es voll und sie lernt etwas Besseres, vergisst sie das Schwächste. Zwei Plätze belegen die angeborenen Fähigkeiten, der Rest ist frei für Bücher und Schriftrollen (`knowSlots` in `creatures.js`).

| Wer | Wissensplätze | frei für Gelerntes |
|---|---|---|
| Dungeon Lord | 5 | alle (er hat keine angeborenen, er lernt über Artefakte) |
| Lich, Drache | 4 | 2 |
| Horde und Legion | 3 | 1 |
| Bestien, Untote | 2 | keiner (Untote haben keinen Verstand für Komplexes) |

**Woher Fähigkeiten kommen:** angeboren auf Stufe 5 und 10; aus einem Buch der Bibliothek; aus der Schriftrolle eines besiegten Helden; Zombie und Ghul beim Verzehren von Leichen. Alle Wege enden im selben Ergebnis: ein Eintrag mehr in der Wissensliste (die Einzelheiten unten, *Wie sie gelernt werden*).

**Die Rolle wählt die Fähigkeit** *(Entwurf; heute hat jede Fähigkeit ihre eigene Bedingung)*: Was das Ziel wählt (der Stil, künftig die Rolle, Abschnitt 7.8), wählt auch, wofür eine Fähigkeit dient. Ein Dunkelelf nutzt Teleport, um an den Rittern vorbeizukommen und direkt den Priester anzugreifen; ein Kämpfer nutzt dieselbe Fähigkeit nur zum Aufholen. So entsteht Taktik ohne Taktik-Code: Wenige Arten, ein Ziel zu wählen, ergeben mit Reichweiten und Fähigkeiten ein Schlachtbild, das niemand skriptet.

**Anzeige:** ein Symbol über dem Kopf beim Auslösen, ein Eintrag im Log nur bei Auffälligem; im Inspektor die gelernten Fähigkeiten mit Abklingzeit.

#### Die Bibliothek der Fähigkeiten

Die Tabelle, aus der alle Arten wählen. Jede Zeile ist ein Eintrag, den man auch in einem Buch finden kann.

| Fähigkeit | Ziel | Reichweite | Abklingzeit | Wirkung | Heute schon als |
|---|---|---|---|---|---|
| **Eile** | selbst | — | 90 | Tempo ×1,6 für 24 Ticks | Imp, Stufe 5 |
| **Teleport** | Kachel | 10 | 80 | springt auf eigenes Gebiet | Imp, Stufe 10 |
| **Rundumhieb** | Fläche | 1 | 50 | trifft alle Angrenzenden | `quake`/`club` der Bosse |
| **Ausfallschritt** | Kreatur | 3 | 60 | springt heran und schlägt zu | Greif (Sturzflug) |
| **Feuerball** | Kachel | 5 | 70 | Schaden im kleinen Umkreis | Lich/Drache (ähnlich) |
| **Heilung** | Kreatur | 3 | 40 | stellt Leben wieder her | Heil-Auren |
| **Fluch** | Kreatur | 4 | 60 | schwächt das Ziel (−30 % Stärke, 40 Ticks) | Geist |
| **Lähmen** | Fläche | 5 | 70 | Gegner stehen still | Banshee |
| **Verzaubern** | Kreatur | 6 | 90 | Held kämpft 30 Ticks für die dunkle Seite | Succubus |
| **Beschwören** | selbst | 8 | 140 | ruft zwei Verbündete | Lich, Oberon |
| **Wutschrei** | selbst | — | 100 | Stärke ×1,4 für 20 Ticks | neu |
| **Mauerbruch** | Kachel | 1 | 60 | zerstört Räume und Brücken | neu |
| **Dornen** | Kreatur | 4 | 60 | hält ein Ziel fest (Wurzeln) | Oberon |
| **Atem** | Fläche | 5 | 70 | Feuer auf alles in Reichweite | Drache |

#### Wer hat was

Je Art: **Stufe 5 / Stufe 10**. Die Vorschläge bauen auf dem Charakter der Art auf (Passiv, Stil, Aussehen).

##### Die dunkle Seite

| Art | Stufe 5 | Stufe 10 | Gedanke |
|---|---|---|---|
| **Imp** | Eile | Teleport | schon so |
| **Fliege** | Eile | Schwarm (zieht Feinde an) | Plagegeist |
| **Käfer** | Rundumhieb | Panzerhaltung (Verteidigung ×2 kurz) | Bollwerk |
| **Höllenhund** | Eile | Heulen (Fluch auf alle in 3) | Rudelgeist |
| **Echse** | Eile | Zungenschlag (Ausfallschritt) | Jäger |
| **Dämonenbrut** | Wutschrei | Selbstzerstörung (Fläche, tötet sich) | Kamikaze |
| **Ork** | Wutschrei | Rundumhieb | Raufbold |
| **Goblin** | Eile | Ausfallschritt | Schlitzohr |
| **Troll** | Rundumhieb | Mauerbruch | schiebt sich durch |
| **Warlock** | Feuerball | Fluch | Gelehrter |
| **Dunkelelf** | Ausfallschritt | Teleport | Attentäter |
| **Dunkler Priester** | Heilung | Fluch | Unterstützer |
| **Dunkler Ritter** | Wutschrei | Rundumhieb | schwerer Kämpfer |
| **Succubus** | Fluch | Verzaubern | Unterstützer |
| **Dämon** | Feuerball | Atem (Feuer, reichweitenarm) | Brandstifter |
| **Skelett** | Rundumhieb | — (nur 1) | Untote 2 Plätze, einfach |
| **Ghul** | Ausfallschritt | Verzehren (heilt, frisst Leichen) | Aasfresser |
| **Zombie** | Rundumhieb | Verzehren | Brocken |
| **Banshee** | Lähmen | Fluch | Geist |
| **Geist** | Fluch | Teleport | körperlos |
| **Vampir** | Ausfallschritt | Verzaubern | Attentäter |
| **Werwolf** | Wutschrei | Ausfallschritt | Jäger |
| **Lich** | Feuerball | Beschwören | Legendär (4 Plätze) |
| **Drache** | Atem | Rundumhieb | Legendär |

##### Die gute Seite

| Art | Stufe 5 | Stufe 10 | Gedanke |
|---|---|---|---|
| **Barbar** | Wutschrei | Rundumhieb | |
| **Dieb** | Eile | Ausfallschritt | |
| **Zauberer** | Feuerball | Teleport | |
| **Ritter** | Rundumhieb | Wutschrei | |
| **Paladin** | Heilung | Segen (Verteidigung ×1,5 für alle in 3) | |
| **Bogenschütze** | Ausfallschritt (zurück) | Feuerball (Brandpfeil) | |
| **Mönch** | Eile | Rundumhieb | |
| **Elfenkrieger** | Dornen | Heilung | |
| **Zwerg** | Panzerhaltung | Mauerbruch | |
| **Riese** | Rundumhieb | Mauerbruch | |
| **Golem** | Panzerhaltung | Rundumhieb | |
| **Dryade** | Dornen | Heilung | |
| **Yule** | Eile | Ausfallschritt | |
| **Fee** | Heilung | Eile (auf andere) | |
| **Greif** | Ausfallschritt | Rundumhieb | |
| **Einhorn** | Heilung | Wecken (Gefallene) | |
| **Irrlicht** | Eile (auf andere) | Blenden (Lähmen) | |
| **Engel** | Heilung | Richten (Fläche, doppelter Schlag) | |
| **Phönix** | Feuerball | Wiedergeburt | |
| **Schutzengel** | Schutz (fängt einen Schlag ab) | Heilung | |

Die Kitsune (Fluch, Verzaubern) ist seit dem 5.12.2026 aus dem Spiel (Abschnitt 6.2).

#### Wie sie gelernt werden *(entschieden und gebaut)*

1. **Stufe 5 und 10 für alle Arten**, einheitlich. Bestien auch (zwei Fähigkeiten, aber kein Platz für gelernte).
2. **Die bisherigen angeborenen Fähigkeiten wandern auf Stufe 5 und 10.** Kreaturen zu trainieren und wachsen zu lassen lohnt sich damit. Ausnahmen: Yule stiehlt von Anfang an (`BASE_ABILITIES`), Wiedergeburt (Phönix) und Schutz (Schutzengel) sind Fähigkeiten auf Stufe 10 beziehungsweise 5.
3. **Anzeige:** im Inspektor eine Zeile mit gelernten Fähigkeiten (mit Abklingzeit), gesperrten (🔒 mit Stufe) und freien Bücherplätzen. In der Ego-Sicht die Leiste unten mit den Tasten 2 bis 6 und Abklingbalken.
4. **Der Lord lernt über Artefakte** (acht neue, `abilities` in `artifacts.js`: Eile, Wutschrei, Heilung, Rundumhieb, Teleport, Feuerball, Beschwören, Atem), nicht über Stufen. Als Besessener benutzt der Spieler sie mit 2–6. Im Wachzustand setzt die KI sie im Kampf ein, aber ohne den Thron zu verlassen (kein Teleport, kein Ausfallschritt).
5. **Gute Seite:** Helden lernen mit der Stufe wie alle anderen. Besiegte Helden lassen mit 30 % eine **Schriftrolle** mit einer ihrer Fähigkeiten fallen.
6. **Bücher:** Schreiber in der Bibliothek schreiben nach einer Forschung mit 35 % eines ihrer Fähigkeiten in ein Buch und mit 8 % eine neue Idee, passend zum Archetyp (`ARCHETYPE_POOL`). Wer ein Buch liest (Freizeit), lernt mit 40 %. Wissensplätze: 5 Lord, 4 Lich und Drache, 3 Horde und Legion, 2 Bestien und Untote. Zwei davon belegen die angeborenen Fähigkeiten, der Rest ist für Bücher frei. Ist alles voll, ersetzt eine stärkere Fähigkeit die schwächste.
7. **Nicht gebaut:** Verzehren als Lernweg für Zombie und Ghul ist nur die Fähigkeit "Verzehren" (Leichen fressen heilt, mit 25 % lernt er etwas); eine eigene Zauberleiste für den Lord außerhalb der Besessenheit; das Vergessen auf Wunsch.

#### Passive Fähigkeiten

Jede Art bekommt eine dauerhafte Eigenheit. Die meisten sind **Ausnahmen von den Kachelregeln** (Abschnitt 4.6) und brauchen daher kein eigenes System.

| Kreatur | Passiv |
|---|---|
| **Fliege** | fliegt — ignoriert Wasser und Gedränge |
| **Geist** | körperlos — ignoriert alle Kachelmali |
| **Troll** | schiebt sich durch — ignoriert Gedränge |
| **Dieb** | schlängelt sich durch — kein Malus durch Objekte |
| **Golem** | unbeirrbar — immun gegen Verlangsamung, aber grundsätzlich langsam |
| **Höllenhund** | nervös — doppelter Malus auf feindlichem Boden |
| **Käfer** | Chitinpanzer — hohe Verteidigung, meidet Wasser vollständig |
| **Imp** | Fluchtinstinkt — flieht immer vor Feinden |

Weitere Arten bekommen ihre Passive beim Einbau. **Richtlinie:** Ein Passiv soll die Kreatur *charakterisieren*, nicht nur ihre Zahlen verschieben — und möglichst als Ausnahme einer bestehenden Regel formulierbar sein.

**Was kein Passiv ist** *(Nachtrag des Nutzers)*: Die bisherige Imp-Fähigkeit **Extra-Gold-Chance** fällt weg. Sie verschiebt nur eine Zahl und erzeugt keinen Charakter. Der Imp behält seinen **Fluchtinstinkt**.

**Prüffrage für jedes Passiv:** Könnte ein Zuschauer es beim Beobachten erkennen, ohne die Zahlen zu sehen? Wenn nein, ist es kein Passiv, sondern ein Bonus — und gehört in die Grundwerte.

### 6.11 Damit die Liste stimmt

- **Neue Art:** eine Zeile in Abschnitt 6.2, mit Code, Rasse · Klasse von heute, geplant, Attributen und wie sie ins Spiel kommt. Ohne die Zeile schlägt `tests/creature-docs.js` fehl. Dazu ihre Vorlieben in Abschnitt 6.9 (oder die ihrer Rasse).
- **Eigenschaft eines Raums ändern:** in Abschnitt 6.9. Der Test rechnet dann Lieblingsräume und meidet nach und sagt, welche Zeilen nicht mehr stimmen.
- **Art aus dem Spiel nehmen:** `retired:true` an ihrem Eintrag in `SPECIES` (dann bringt sie nichts mehr, und alte Spielstände laden weiter), aus den Listen der Heldenburg, der Pforten und der Wildnis streichen, und die Zeile hierher unter „Aus dem Spiel genommen“.
- **Attribute ändern:** in Abschnitt 6.2 und in Abschnitt 7.8 gleich. Der Test vergleicht beide.
- **Begriffe:** Abschnitt 6.1. Ein neues Wort, das zwei Dinge heißen könnte, bekommt dort eine Zeile.

## 7. Kampf

### 7.1 Feindschaft

Kreaturen tragen **kein Feindbild** mit sich herum. Stattdessen lässt sich jederzeit fragen: *Sind diese beiden gerade feindlich?* Die Antwort hat drei Quellen.

| Quelle | Entsteht durch | Dauer |
|---|---|---|
| **Fraktion** | Böse gegen Gut | dauerhaft |
| **Groll** | Tantrum · Angriff erlitten · Ork-Infighting bei niedriger Zufriedenheit | **läuft ab** |
| **Auftrag** | Arena, Wachposten | endet mit dem Job |

**Groll ist zeitlich begrenzt — das ist entscheidend.** Zwei Orks prügeln sich, danach ist es vorbei. Genau daraus entstehen Geschichten statt Dauerfehden.

#### In der Arena kämpft niemand aus Hass

Die Arena vergibt den Job **kämpfen** mit einem Ziel — genau wie die Schmiede *bedienen* vergibt. Der Kämpfer ist angestellt, nicht verfeindet. Deshalb kann er danach problemlos neben seinem Gegner schlafen.

Das erklärt zugleich, warum Arenakämpfe milder ausgehen dürfen als echte Gefechte.

### 7.2 Die Kampfleiste und die Rückmeldung

Auf der Karte ist ein Kampf kaum von zwei herumstehenden Kreaturen zu unterscheiden. Die Leiste am unteren Rand löst das (`combatBar`, `game/19-hud.js`).

| Element | Zweck |
|---|---|
| Streifen am unteren Rand | erscheint nur, solange gekämpft wird |
| Links eigene, rechts gegnerische Teilnehmer | sofortige Übersicht über das Kräfteverhältnis |
| Gekreuzte Schwerter in der Mitte | eindeutig: hier wird gekämpft |
| Lebensbalken unter jedem Symbol | Verlauf ohne Zahlen lesbar |
| **Zauber wirken auf die Symbole** | einziger Weg, im Getümmel gezielt einzugreifen |

**Bei Infighting stehen beide Seiten in der eigenen Farbe** — kein Sonderfall, sondern die sofortige Meldung, dass etwas schiefläuft.

Die Symbole sind für GODHAND schlicht weitere Ziele: Ein Zauber darauf ist derselbe Interact wie auf eine Kachel.

**Textlog bleibt knapp:** je ein Eintrag bei Kampfbeginn, bei Bewusstlosigkeit und bei Tod. Die laufende Information liefert die Leiste, nicht der Text.

**Fliehende in der Leiste** *(Feinheit aus der Praxis)*: Fliehende Kreaturen blieben zunächst dauerhaft in der Leiste stehen: Ein verwundeter Höllenhund (Tempo 2,8) entkommt einem Käfer (Tempo 0,5) für immer, und der Kampf endet nie formal.

**Regel:** Fliehende zählen nur, solange sie in den letzten Sekunden getroffen wurden.

Das entstandene Verhalten ist dabei genau richtig und bleibt erhalten — **ein schneller Verwundeter entkommt einem langsamen Verfolger.** Wer ihn erwischen will, braucht Reichweite oder Geschwindigkeit.

#### Treffer-Rückmeldung

Ohne Animation ist ein Treffer auf der Karte nicht zu erkennen. Deshalb bekommt jede getroffene Kreatur eine kurze Rückmeldung von rund einer Viertelsekunde:

| Ereignis | Rückmeldung |
|---|---|
| Treffer | Zittern und roter Schleier |
| Kritischer Treffer (Glück) | stärkeres Zittern, kräftigeres Rot |
| Ausgewichen | kurzes seitliches Wegducken, kein Rot |

Der Zeitstempel des letzten Treffers dient zugleich der Kampfleiste als Hinweis, wer noch beteiligt ist.

### 7.3 Schaden, Tempo und Leben

Die Kampfwerte und wie ein Schlag gerechnet wird, stehen in Abschnitt 6.8; die Schadensarten unten in Abschnitt 7.6.

Weil Tempo **auch die Schlagrate** bestimmt (Abschnitt 6.8), ist der Schaden je Zeit das Produkt aus Stärke und Tempo. Damit schnelle Kreaturen nicht automatisch überlegen sind, gilt:

> **Langsam = wuchtig. Schnell = leicht.**

| Art | Tempo | Stärke | Schaden je 10 Ticks |
|---|---|---|---|
| Käfer | 0,5 | 8 | 14,4 |
| Höllenhund | 2,8 | 2 | 18,5 |
| Warlock | 1,0 | 2 | 6,8 |
| Fliege | 1,8 | 1 | 6,1 |

Ergebnis im Tick-Betrieb: Käfer gegen Höllenhund steht bei 42 zu 58 — Panzer gegen Geschwindigkeit ist ein echtes Duell.

**Beim Einbau neuer Arten** gilt diese Faustregel: Stärke × Tempo ergibt den Schaden. Ein Troll mit Tempo 0,5 braucht hohe Stärke, eine Assassine mit Tempo 3 kommt mit wenig aus.

**Warnung aus der Praxis:** `actionCount` ruft den Tick bei schnellen Kreaturen mehrfach je Tick auf. Funktionen, die darin laufen — Bewegung, Schwung — dürfen das Tempo **nicht erneut** anwenden, sonst skaliert es quadratisch. Beide Stellen addieren deshalb je Aufruf genau 1.

**Lebenspunkte statt Dämpfung** *(Nachtrag des Nutzers)*: Ein Faktor, der den Kampfschaden gegenüber der Arbeitswucht dämpfte (0,5), ist **entfernt**. Stattdessen wurden die Grundlebenspunkte in der Artentabelle angehoben: dieselbe Wirkung, aber ohne Sonderregel im Kampfcode. Ergebnis: 8 bis 10 Schlagabtausche statt 3, lang genug, um einzugreifen. Der Käfer ist dabei der harte Konter zum Höllenhund: Panzer gegen einen Glaskanonier, genau die Art Paarung, die Aufstellung wichtig macht.

### 7.4 Bewusstlos statt tot

Verliert eine Kreatur alle Lebenspunkte, ist sie nicht zwangsläufig tot. Die Chance auf Bewusstlosigkeit stammt aus **bereits vorhandenen Werten** — kein neuer Kennwert.

| Faktor | Wirkung |
|---|---|
| **Überschussschaden** | Wie weit ging der Treffer über null hinaus? Knapp = gute Chance · über die halbe Maximalgesundheit = **immer tödlich** |
| **Glück** | Der einzige Wert, der nie skaliert. Wer Glück hat, wacht später wieder auf |
| **Kontext** | Arena erhöht deutlich · Gefecht am Weltportal senkt |

Damit bekommt Glück endlich einen zweiten, spürbaren Auftritt, und die Overkill-Regel braucht keine eigene Mechanik.

#### Bewusstlose sind Fracht

Eine bewusstlose Kreatur ist ein Transportgut wie jedes andere — das System steht bereits (Abschnitt 4.11, Fall 10).

| Wessen Kreatur | Ziel |
|---|---|
| Eigene | Schlafsaal, zum Erholen: Dort wacht sie schneller auf |
| Feindliche | Gefängnis, zur Bekehrung |
| Feindliche | Tempel, als Opfer: Der Spieler legt sie mit der Hand auf den Altar (Abschnitt 4.5) |

**Darstellung:** Die Figur liegt am Boden.

**Gemessen** (Anteil bewusstlos statt tot): normaler Kampf 53 %, **Arena 91 %**, Weltportal 35 %. **Massiver Überschussschaden tötet immer**, auch in der Arena.

**Im Spiel** *(`knockOutOrKill`, `faintCreature`, `tickUnconscious` in `game/03-combat.js`)*:
- **Bewusstlos oder tot:** Ging der letzte Treffer mehr als die halbe Maximalgesundheit unter null, stirbt die Kreatur. Sonst ist die Chance auf Bewusstlosigkeit 15 %, dazu ihr Glück (Glück ÷ 100 × 1,2) und bis zu 25 % für knapp Besiegte; in der Arena 40 % mehr, am Weltportal 20 % weniger.
- **Wer bewusstlos liegt,** bekommt eine Narbe, wird von niemandem mehr angegriffen (auch nicht von Flächenangriffen) und blutet nicht weiter. Nach 180 Ticks steht er mit einem Viertel seines Lebens auf; ins Bett getragen schon 72 Ticks nach der Ankunft.
- **Wer vor Erschöpfung umfällt,** schläft nur: keine Narbe, nach 90 Ticks wach (Abschnitt 7.6).
- **Eine Reserve im Liegen hat nur der Dungeon Lord** *(Nutzer, 6.12.2026)*: Ihn dürfen die Helden auch bewusstlos schlagen, bis seine Reserve aufgebraucht ist (Abschnitt 9.1).

**Geplant** *(Nutzer, 6.12.2026)*: Ein tödlicher Treffer kann ein Glied abtrennen; wer überlebt, behält seine Glieder und bekommt nur die Narbe (Abschnitt 7.6, „Abgetrennte Glieder“).

### 7.5 Moral und Flucht

**Heute** gilt die Moral aus dem Entwurf des Nutzers. **Geplant** ist, dass jede Kreatur die Lage gegen ihre Schwelle abwägt (Abschnitt 7.8); dann fliehen auch die Helden.

**Kein eigener Kennwert.** Die Kampfmoral wird aus vorhandenen Werten abgeleitet:

> Moral = Lebensanteil + (Loyalität − 50) × 0,4 + (Zufriedenheit − 50) × 0,2

Rückzug unter Moral 40 (`shouldFlee`, `moraleOf` in `game/03-combat.js`). Imps fliehen immer. Untote, Helden und der Lord fliehen nie, ebenso wer die Gabe „furchtlos“ hat oder im Berserker-Rausch ist. Gemessene Fluchtschwellen:

| Kreatur | Flieht unter |
|---|---|
| **Imp** | immer — kämpft nie |
| Fliege, Höllenhund | 19 % Leben |
| Käfer | 20 % |
| Warlock (Standard) | 22 % |
| **Warlock, zufrieden und treu** | **7 %** |
| **Warlock, mürrisch und illoyal** | **57 %** |

Damit wird Zufriedenheitspflege unmittelbar kampfrelevant: Eine vernachlässigte Truppe bricht, bevor sie den Feind erreicht. **Untote kennen keine Furcht** und fliehen nie.

### 7.6 Ausdauer, Schadensarten und Zustände

Anlass: Wer in der Arena flieht, endet meistens in einem Patt. Beide laufen gleich schnell, der Flüchtende sucht das nächste Feld mit Abstand 7, der Verfolger holt auf, und beide wandern wie Krabben seitwärts durch den Hof, bis die Zeit abläuft (heute begrenzt nur die Aufgabe nach etwa 20 Sekunden Flucht das Ganze). Das Ziel dieses Entwurfs: **Flucht darf kein Dauerzustand sein, den der Verfolger nicht beenden kann.**

#### Ausdauer und Flucht *(im Spiel)*

Die **Energie** (`energy`, Schlaf im Dungeon) bleibt als Müdigkeit: Sie trägt Schlafsaal, Arbeitstage und Hunger. Die **Ausdauer** (`stamina`) ist die kurze Kampfressource: schnell leer, schnell wieder voll. Weiche Kopplung statt harter Sperren (harte Sperren erzeugen Todesspiralen, weiche einen Unterschied, den man sieht). Wer in die Enge getrieben ist, dreht sich um und kämpft.

- **Ausdauer** (`stamina`, 0 bis 100): Ein Hieb kostet 4 + 7 × Schlagdauer-Faktor (Dolch ≈ 8, Schwert 11, Axt 14, Hammer 17), eine Fähigkeit 12, ein Fluchtschritt 7. Nach einer Handlung 1 Tick Pause (nach einem Fluchtschritt 2), dann +8 pro Tick, mal 0,6 bis 1 je nach Ausgeschlafenheit (`energy`), ×0,6 bei Blutung (kommt mit Stufe 2), ×0,25 auf der Flucht. Unter 30 % läuft das Tempo linear bis auf 60 % herunter (`staminaTempoF` in `statTempo`), bei 0 ist die Kreatur erschöpft (`exhausted`): keine Hiebe, keine Fähigkeiten, bis wieder 15 % da sind.
- **Flucht** (`fleePlan`): Kämpfer rennen (Tempo ×1,3, kostet Ausdauer) zum erreichbaren Feld mit dem größten Abstand zum Verfolger (mindestens 3 Felder mehr als jetzt), legen sich auf diesen Weg für 5 Schritte fest (kein Hin und Her) und kämpfen weiter ("verzweifelt", 8 Ticks), wenn es keinen solchen Weg gibt. Imps behalten die alte Flucht.
- **Zielen im Nahkampf**: Gegen einen Läufer wird auf sein nächstes Feld gezielt, wenn es in Reichweite liegt (Wahrscheinlichkeit nach Stufe und Geschick).
- **Ludus**: Ausgeschlafenheit (`energy`) sinkt mit jedem Kampf (−12) und Training (−15), Schlafen setzt sie auf 100, ein Huhn gibt +10; sie bestimmt, wie schnell die Ausdauer im Kampf zurückkommt.
- Anzeige: Ausdauer als gelber Streifen unter dem Lebensbalken in der Arena-Liste, die blaue Kugel der Ich-Ansicht zeigt jetzt die Ausdauer (grün).
- **Befund aus dem Test** (60 Duelle mit gemischten Arten): Der Krabbenlauf (Flüchtender mit Feind in zwei Feldern Nähe) ist um etwa 30 % seltener geworden; ein schnellerer Flüchtender (Echse, Werwolf) bleibt auch erschöpft schneller als sein Verfolger und wird erst durch die Aufgabe nach 60 Ticks Flucht beendet. Dafür sind die Zustände der Stufe 2 gedacht (Verlangsamung, Blutung).

#### Schaden: ein Vektor aus Schnitt, Stich und Hieb *(im Spiel)*

**Jeder Schlag ist ein Vektor aus Schnitt, Stich und Hieb.** Der Gesamtschaden kommt aus Stärke und Waffe (`resolveAttack`); die Profile bestimmen, *wie er sich aufteilt* und *wie er verteidigt wird*.
- **Aufteilung**: Der Anteil `conv` des Schadens geht nach dem Profil der Waffe, der Rest ist Hieb (die Faust, der Griff, das Gewicht). `conv` steigt mit der Güte (krude ≈ 0,6, gewöhnlich 0,8, fein 0,9, episch 1,0, mal der Verarbeitung): Ein krudes Schwert ist mehr Keule als Messer. Ohne Waffe gilt das **natürliche Profil der Art**: Faust = Hieb, Krallen = Schnitt, Hörner und Fangzähne = Stich (kleiner Aufschlag auf den Grundschaden, wie das Horn des Einhorns).
- **Profil der Waffe** folgt der **Kopfform** (die Teile sind schon da): Klinge Schnitt 0,7 / Stich 0,3; Dolch Stich 0,55 / Schnitt 0,45; Axt Schnitt 0,7 / Hieb 0,2 / Stich 0,1; Speer Stich 0,8 / Schnitt 0,1 / Hieb 0,1; Morgenstern Hieb 0,6 / Stich 0,4; Hammer und Keule Hieb 1,0. Einzelne Köpfe verschieben das (Breitklinge mehr Schnitt, Stachelkopf mehr Stich, Hakenspitze etwas Schnitt). Magie: Feuer = Schnitt, Eis = Stich, Blitz = Hieb.
- **Verteidigung je Art**: Jede Rüstung gewichtet ihre Verteidigung nach der Schadensart (Mittel über die drei ≈ 1, damit die heutige Balance hält): Plattenrüstung stark gegen Stich (Pfeile, Speere), Kettenrüstung stark gegen Schnitt, Leder und Polster stark gegen Hieb, jede schwach gegen eine andere (Platte gegen Hieb, Kette gegen Stich, Leder gegen Schnitt): ein Dreieck, das auch historisch stimmt. Der Vorschlag des Nutzers (Platte gegen Schnitt, Kette gegen Stich) ist eine Alternative mit derselben Struktur. Schilde: gleichmäßig.
- **Arten**: Jede Art bekommt Faktoren auf den erlittenen Schaden je Art (`resist`): Skelett Schnitt 0,4 / Stich 0,5 / Hieb 1,5; Golem 0,5 / 0,5 / 0,9; Zombie 0,8 / 0,9 / 1,1; Käfer 0,8 / 1,0 / 1,1; Drache 0,7 / 0,8 / 1,0. Kein Faktor = 1.
- **Größe**: kleiner Aufschlag, nicht mehr: Große Kreaturen nehmen etwas mehr Stich (+20 %) und weniger Hieb (−15 %), kleine mehr Hieb (+15 %). Speere gegen Riesen, Hämmer gegen Imps.
- **Zusammen**: `Schaden = Σ über Art: Anteil × Gesamtschaden × (1 − Verteidigung_Art) × Artfaktor × Größenfaktor`, anschließend wie bisher (mindestens 1, Leben, bewusstlos oder tot).

**Hieb enthält die Erschöpfung.** Die Hälfte des Hiebschadens geht als **Müdigkeit** an die Ausgeschlafenheit statt an das Leben. Fällt sie vor dem Leben auf 0, schläft die Kreatur ein (bewusstlos, nie tot), nur Lebensverlust tötet. So werden Fäuste, Keulen und Hämmer die bewusste "Kampfsport"-Wahl (ohnmächtig statt tot), und ein Ludus-Kämpfer mit Keule überlebt öfter. Untote, Golems und Geister sind immun gegen die Müdigkeit.

**Zustände und Wirkung**: Jede Art würfelt mit der Chance `Anteil_Art × Schaden ÷ Maximalleben`, vermindert durch die Verteidigung gegen diese Art: Hieb → **Betäubung** (kurz kein Handeln), Schnitt → **Blutung**, Stich → **Verlangsamung**. **Blutung und Brand sind kein Schaden über Zeit, sondern ein Malus-Wurf bei jeder Handlung** (Schritt, Hieb, Fähigkeit: mit der Stärke der Blutung die Chance, 1 Leben zu verlieren); wer ruht, blutet nicht weiter. Stapel bis 3. Untote bluten nicht, Golems sind betäubungsfest.

**Abgetrennte Glieder** *(geplant; der Nutzer, 6.12.2026: „bestimmte Treffer trennen Gliedmaßen ab, vielleicht Overkill-Angriffe oder Crits“; die Einzelheiten nach dem Vorschlag von Claude)*:
- **Welche Treffer:** nur der tödliche, und nur wenn er schneidet (Schnitt ist sein größter Anteil) und dazu kritisch ist oder weit über null hinausgeht, also der massive Überschussschaden, der heute schon immer tötet (Abschnitt 7.4). Hieb zermalmt, Stich durchbohrt, nur Schnitt trennt ab, so wie Hieb betäubt und Schnitt blutet. Wer Glieder will, gibt seinen Kriegern Klingen und Äxte.
- **Welches Glied:** gewürfelt, ein Arm, ein Bein oder der Kopf.
- **Was liegen bleibt:** die Leiche ohne das Glied und daneben das Glied, beide sichtbar. Das Glied weiß, von welcher Art und welchem Toten es stammt. Holt es niemand, verwest es wie eine Leiche.
- **Lebende verlieren keine Glieder.** Wer überlebt, bekommt eine Narbe (Abschnitt 7.4). Verstümmelte Überlebende bräuchten eigene Regeln für Hände, Waffen und Figuren; vorerst nicht.
- **Wozu:** Aus den Gliedern näht das Labor sein Monster (Abschnitt 5.5).

**Überlegungen**
- Abwärtskompatibel: Ohne Profile (Imps, Bosse, Fähigkeiten) gilt "alles Hieb mit Faktor 1", die heutige Rechnung bleibt wirksam, bis die Tabellen gefüllt sind.
- Lesbarkeit: Im Inspektor und im Ludus-Reiter steht das Profil als drei farbige Punkte (Schnitt rot, Stich grau, Hieb braun); beim Treffer zeigt die Zahl die Hauptart ("durchschlägt Kette").
- Prüfung: Duell-Test mit allen Waffen gegen alle drei Rüstungen und gegen Skelett, Golem und Käfer: kein Paar darf das Ergebnis zu weit kippen (Ziel 35:65 im ungünstigen Fall).
- Quellen: In *Dark Souls 3* hat jede Rüstung getrennte Werte für Hieb, Schnitt und Stich, schwere Sets sind gegen genau eine Art schwach ([Wiki](https://darksouls.fandom.com/wiki/Smough%27s_Set_(Dark_Souls_III)), [Wiki](https://darksouls.fandom.com/wiki/Fallen_Knight_Set)); in *RimWorld* wird Schaden in scharf, stumpf und Hitze geteilt, getroffene Rüstung wandelt scharf teilweise in stumpf um ([Wiki](https://rimworldwiki.com/wiki/Armor_-_Sharp)). Das entspricht der Idee des Nutzers von der Umwandlung: ein stumpfes Schwert wird zur Keule.

**Im Spiel:**

- **Vektor**: `attackProfile(c)` (weapons.js) = Anteil der Waffe (Familienprofil, verschoben durch die Kopfform, mal Güte × Verarbeitung, 60 bis 100 %) plus Rest als Hieb; ohne Waffe das natürliche Profil der Art (`NATURAL_PROFILE`, Standard Hieb). **Verteidigung** `defenseVs(c,Art)`: Körper plus Rüstung gewichtet (`ARMOR_MULT`: Leder gut gegen Hieb, Kette gegen Schnitt, Platte gegen Stich, je eine Schwäche), bei Kreaturen ohne eigene Ausrüstungswerte (Helden) gewichtet die getragene Rüstung die Grundverteidigung; dazu Artfaktoren (`SPECIES_RESIST`) und Größe (`SIZE_DMG`). Inspektor und Reiter zeigen Schadensart, Rüstungsstärken und Widerstände.
- **Zustände** (bei `tickStamina`): Hieb betäubt (2 bis 3 Ticks, danach 4 Ticks Schutz), Schnitt lässt bluten (bis 3 Stapel, bei Feuer "Brand"), Stich verlangsamt (Tempo ×0,7, 8 Ticks); Chance = durchgekommener Schaden der Art ÷ Maximalleben × Faktor (Blutung 1,6, Stich 1,8, Hieb 0,8), höchstens 50 %, durch Rüstung vermindert. Blutung kostet nur bei **Handlungen** (Schritt, Hieb, Fähigkeit): 10 % je Stapel, 4 % des Maximallebens. Immunitäten in `STATUS_IMMUNE` (Skelett, Zombie, Ghul, Lich, Banshee: kein Bluten; Golem: auch keine Betäubung; Geist und Irrlicht: nichts).
- **Erschöpfung**: Die Hälfte des durchgekommenen Hiebschadens geht (×2) als Müdigkeit an `energy`; bei 0 schläft die Kreatur ein (`faintCreature(c,true)`, Leben bleibt, kein Tod), wacht nach 90 Ticks mit 45 Ausgeschlafenheit auf. Untote, Golems, Geister gelten als nicht müde.
- **Test** (72 Dreierkämpfe, gemischte Arten und Rüstungen): Zustände greifen ordentlich (Betäubung 64, Blutung 91, Verlangsamung 175), 14 Einschlafen, 140 bewusstlos, 88 gefallen. Der Duell-Test der Waffen bleibt zwischen 39 % und 54 %, nur die Armbrust liegt mit 77 % vorn (Balancing später).

**Noch offen** aus der Idee „Schlaf als vierte Schadensart“: eigene Quellen von Müdigkeit (Schlafstaub der Fee und der Dryade, die Klage der Banshee, der Kuss der Succubus, ein Schlafzauber, Knüppel und Netz als gewaltlose Waffen; dagegen hilft ein Huhn ein wenig, das Bett ganz) und eine eigene Anzeige (ein blauer Balken unter dem Leben, ein „Z“ über dem Kopf kurz vor dem Einschlafen). Nur Lebensverlust tötet; Erschöpfung ist immer der gewaltlose Weg (Gefangene, Bekehren, der Ludus).

### 7.7 Ausrüstung und Waffen

*(Entschieden mit dem Nutzer; im Spiel, auch die Schmiede: `smithParts`.)*

- **Drei Plätze:** Rüstung, rechte Hand, linke Hand. Waffe in die rechte, Schild in die linke Hand, Rüstung an den Körper. Eine **Zweihandwaffe** (Kriegshammer, Bögen, schwere Stäbe) belegt beide Hände. Ein Streitkolben ist die einhändige Alternative für Kämpfer mit Schild. Pro Platz zählt das beste Stück; alles andere ist Gepäck. Imps behalten ihr altes Trageverhalten. *(Geplant: Rüstungen haben Taschen für Tränke, und eine freie Hand kann eine Flasche halten, Abschnitt 5.5; offen, Abschnitt 2.4.)*
- **Prozedural:** Eine Waffe besteht aus **Kopf, Schaft und Knauf**, jeder Teil ist gewürfelt (`partsOf` in `game/05-items.js`, Formen in `sprites.js`). Pro Waffenart gibt es feste Rezepte mit zufälligen Teilen: ein Hammer bleibt ein Hammer, aber keiner sieht gleich aus. Der Kopf gibt Stärke, der Schaft und seine Länge das Tempo, der Knauf gleicht aus. Das Material folgt der Güteklasse (krude Bronze, normal Eisen, fein und episch Stahl). Wie die Teile innerhalb ihrer Maße aussehen (Klingenform, Parierstange, Griff, Knauf, Beschläge), sagen ihre Formen, gewichtet nach der Machart des Schmieds; sie sind nur Aussehen (unten, „Formen und Machart“). Bei Rüstungen würfeln Helm, Brust, Schultern, Arme und Beschläge ihre Formen, ebenso nur Aussehen (unten, „Formen und Machart“); Rüstungsteile mit eigenen Werten kommen später.
- **Rassen haben Vorlieben:** Jede Art mag bestimmte Waffenkategorien und Gewichte (`WEAPON_AFFINITY`, `GEAR_PREFS`). Ein Ork nimmt schwere Nahkampfwaffen, ein Goblin leichte und Fernkampf, ein Troll Hämmer, ein Dunkelelf Bögen, ein Priester Stäbe. Was eine Art nicht mag, hebt sie nicht auf. Die Horde bringt eine einfache Startwaffe mit.
- **Beute:** Stirbt eine Kreatur, hat jedes getragene Stück eine Chance, auf den Boden zu fallen (krude 60 %, normal 50 %, fein 35 %, episch 20 %). Der Rest ist verloren. Bewusstlose behalten ihre Ausrüstung. Gefallene Stücke tragen Imps ein oder Kreaturen heben sie auf.
- **Schmiede:** Der Schmied wählt die Teile einer Waffe nach dem Geschmack seiner Art (Ork: schwerer Kopf, langer Eisenschaft; Goblin: leichte Spitze, Knochenschaft), geübte Schmiede treffen die Wahl sicherer und setzen einen Knauf auf. Ungeübte nehmen, was gerade da ist.
- **Rüstkammer:** Lager nur für Ausrüstung (drei Stücke je Kachel), je Raum nach Waffen, Rüstungen und Schilden filterbar. Imps räumen herumliegende Ausrüstung dorthin, Kreaturen holen sich, was sie mögen.
- **Offen:** Teile als eigenes Lager (erst Teile schmieden, dann zusammensetzen), Zuteilung durch den Spieler, Abnutzung.

#### Waffen aus Teilen

Ziel: Eine Waffe ist die Summe ihrer Teile. Größe, Länge, Breite und Balance der Teile bestimmen Aussehen und Werte zugleich, und auch lächerliche Waffen sind spielbar (ein Goblin mit riesigem Schwert, ein Riese mit Dolch). Das Aussehen *ist* der Wert: Wer die Waffe sieht, sieht ihre Stärken (die Prüffrage der passiven Fähigkeiten, Abschnitt 6.10). Der Prototyp der Formeln liegt in `tools/weapon-model-proto.js` (`node tools/weapon-model-proto.js`).

**Vorbilder:**

- **Mount & Blade Bannerlord** trennt Länge (= Reichweite), Gewicht und Gewichtsverteilung. Zu schwere Waffen treffen, bevor sie ihr Tempo erreichen, und sind kraftlos; das Schwungtempo hängt an der Verteilung um den Drehpunkt, nicht nur am Gewicht ([Developer Blog](https://gamebanshee.com/k43ha), [Wiki](https://mountandblade.fandom.com/wiki/Melee_weapons)).
- **Echte Schwerter**: Handling folgt dem Trägheitsmoment um die Hand, nicht nur dem Schwerpunkt; ein Knauf gleicht nur dann aus, wenn er zur Klinge passt ([MyArmoury](https://myarmoury.com/talk/viewtopic.php?p=163480), [Uni Kiel](https://www.tf.uni-kiel.de/matwis/amat/iss/kap_c/advanced/ac_3_2.html), [r/wma](https://lr.us.psf.lt/r/wma/comments/1etss4w/pommel_weight)). Genau das „Knauf balanciert die Klinge“ des Nutzers.
- **Noita** macht Wände aus Teilen mit klar getrennten Werten (Zauberverzögerung, Nachladezeit, Streuung); die Absurdität entsteht aus Kombinationen, nicht aus Sondertabellen ([Wiki](https://noita.wiki.gg/wiki/Wand_Generation)).
- **Veloren / Sands of Aura**: Der Kopf legt Schadenscharakter und Rolle fest, Griff und Schaft Tempo und Skalierung, ein Knauf ist optional ([Veloren](https://hackmd.io/@veloren/H1UwcDpi_), [Sands of Aura](https://sandsofaura.wiki.gg/wiki/Head)).

#### Das Modell
Alle Maße sind **Sprite-Pixel** und werden gezeichnet, wie sie sind. So folgt das Aussehen den Werten ohne Zusatzregel.

**Teile (je ein Paar stetiger Werte, nicht mehr nur Varianten):**
- **Kopf**: Länge `hl`, Breite `hw`, Material (Dichte). Die Form legt den *Modus* fest: Klinge (schneidet, fegt), Spitze (stößt, Linie), Wucht (schmettert).
- **Schaft**: Länge `sl`, Material (Holz leicht, Knochen mittel, Eisen schwer).
- **Knauf**: Größe `pm` (0 = keiner), Gegengewicht.

**Abgeleitet:**
- **Masse** M = Kopf (Fläche × Dichte) + Schaft + Knauf.
- **Trägheitsmoment** I um die Hand (Massen × Abstand²). Die Hand sitzt am Schaftende; ein Knauf hinter der Hand senkt I.
- **Schwerpunkt** b = Abstand des Schwerpunkts von der Hand geteilt durch die Gesamtlänge (0 = an der Hand, 1 = an der Spitze).
- **Reichweite in Felder** = 1 + ⌊ Gesamtlänge × Größe des Trägers ÷ 12 ⌋. Dieselbe Waffe reicht für einen Riesen weiter als für einen Goblin.
- **Breite des Schlags** (Felder neben dem Ziel): aus `hw` × Größe des Trägers: schmal = 1, breit = 3, riesig = 5.
- **Schlagdauer** T ∝ (I / I_ref)^0,33 ÷ (Stärke / S_ref)^0,4. Exponenten unter ½, damit der Wahnsinn begrenzt bleibt (Bannerlord: zu schwer = kraftlos).
- **Schaden** D ∝ (I / I_ref)^0,38 × (Stärke / S_ref)^0,45. Schaden wächst mit der Waffe *und* dem Träger, deshalb zählt ein starker Träger mehr als ein großer Dolch.
- **Trefferchance je Feld** wächst mit der Schlagfläche (Breite × Kopflänge), gedeckelt zwischen 20 % und 97 %. Kleine Waffen schlagen oft zu, treffen aber seltener; riesige treffen fast immer, sind aber lahm und leicht zu meiden.

**Balance** (der "gute Schwertschmied"): Jede Kopfform hat einen Zielwert für b (Klinge etwa 0,30, Axt 0,52, Speer 0,42, Wucht 0,62). Nahe am Ziel gibt eine *Balance-Güte* bis 1: −15 % Schlagdauer, +10 % Schaden, +8 % Trefferchance. Weit weg: keine Boni, aber kein Strafmalus. Eine **Memewaffe** (Riesenkopf, winziger Knauf) bekommt dafür einen Wucht-Bonus auf den Schaden, der ihr Tempo nicht ausgleicht: Das Ergebnis liegt knapp unter der ausgewogenen Waffe, aber mit Ein-Schlag-Potenzial. Das ist der Handel: Balance = rundum am besten, Extreme = Spezialisten.

**Hände** ergeben sich aus der Masse relativ zum Träger. Was ein Träger nur mit zwei Händen schwingt, nimmt den Schild-Platz (heutiger Platz 'lh') mit.

**Tile-Muster** (aus Länge und Breite statt aus Tabellen): Reichweite n = n Felder in der Blickrichtung. Breite 3 = die beiden Nachbarfelder des vordersten Feldes (Fegen). Modus Spitze = nur die Linie, kein Fegen. Modus Wucht = Zielfeld plus ein Stoß-Feld dahinter. Jedes Feld würfelt einzeln, nur Feinde werden getroffen (kein Eigenbeschuss).

#### Fernkampf und angeborene Waffen (entschieden)
- **Bogen**: Pfeil = Kopf (Schaden, Trefferfläche), Bogen = Schaft (Länge und Zuggewicht: Reichweite und Stärke des Trägers, der ihn spannen kann), Sehne = Knauf (Spannung: eine straffe Sehne gibt Wucht und Reichweite, kostet aber Zeit zum Spannen; Balance-Wert wie beim Knauf). Armbrust, Stäbe und Wurfspeere folgen derselben Zuordnung (Stab: Kristall = Kopf, Stab = Schaft, Fokus = Knauf). Fernkampf zielt weiter auf das Ziel, nicht auf ein Feld.
- **Angeborene Waffen** (Horn, Klauen, Chitin) sind **keine Teile**, sondern abstrakte Werte der Art: ein Einhorn hat etwas mehr Grundschaden, der Käfer etwas mehr Rüstung. Sie wandern in die Artentabelle (`SPECIES`), nicht in das Waffensystem.

#### Aussehen und Schmiede

- Kopf, Schaft und Knauf werden mit ihren echten Maßen gezeichnet (heute an den SVG-Figuren, Abschnitt 11.1).
- Schilde und Rüstung folgen derselben Regel: Größe ≈ Verteidigung (ein sehr gepanzerter Buckler ist groß).
- Die Schmiede wählt Teile nach Vorliebe des Schmieds und seiner Geschicklichkeit (Zielbalance trifft nur ein geschickter Schmied). Güte (krude bis episch) hebt die *Effizienz* (kleinere Strafen, höhere Balance-Boni), nicht die Größe.

#### Formen und Machart

*(Der Nutzer am 7.12.2026: „generell würde ich bei den waffen, rüstungen und schilden gerne mehr unterschiede sehen, so das wir prozedural eine große breite an verschiedenen waffen darstellen können, bzw. im spiel schmieden können, das selbe mir rüstungen und schilden.“ Entschieden von Claude: zuerst die Waffen, dann die Schilde, dann die Rüstungen. Im Spiel seit dem 7.12.2026 für alle drei, `gear-forms.js`.)*

Was eine Waffe wert ist, sagen ihre Teile (Kopf, Schaft, Knauf: ihre Maße und ihr Metall, oben). Wie sie innerhalb dieser Maße aussieht, sagen ihre **Formen**, die Hand des Schmieds. Ein Säbel und ein gerades Schwert mit demselben Kopf sind gleich lang, gleich breit und gleich schwer; der eine ist gebogen, der andere nicht. So bleibt die Regel „das Aussehen ist der Wert“ wahr: Größe und Masse, die man sieht, sind die Werte, die Form ist der Stil. Beim Schild ebenso: Schutz, Tempo und Gewicht kommen aus seiner Familie (Buckler, Dreiecksschild, Turmschild; Abschnitt 7.7 oben), seine Formen sind nur Aussehen. Bei der Rüstung auch: Schutz und Gewicht kommen aus ihrer Art (leicht, mittel, schwer) und Güte.

- **Die Plätze** (`SLOTS`), je Waffenart; jeder Platz hat seine Formen (`OPTS`), jede mit einem Grundgewicht:
  - **Schwert und Dolch:** Klinge (gerade, Keil, Blatt, Falchion, Säbel, Haken, Flamme, Sägerücken, Sax), Hohlkehle (keine, eine, zwei; nur in geraden, Keil-, Blatt-, Säbel- und Saxklingen), Parierstange (gerade, nach vorn, zur Hand, S, Scheibe, Flügel, Mond, Klotz, Dornen, keine), ihre Enden (glatt, Kugel, Vierpass, Schnecke, Dorn; nur an einer Stange), Griff (Leder, Kordel, blank, Draht), Knauf (Scheibe, Kugel, Birne, Facetten, Zier, Dorn, Ring, Schädel) und Beschläge (aus dem Metall der Klinge, Messing, Gold, Bronze, geschwärzt, Knochen, Silber).
  - **Axt:** Blatt (Beil, Bart, Mond, Haken, breit, schmal), Nacken (glatt, Dorn, Hammer; das Doppelbeil hat keinen), Aufsatz (Dorn oder keiner), Griff, Knauf, Beschläge.
  - **Hammer:** Kopf (kantig, tailliert, rund, achteckig), Rückseite (zwei Bahnen, Rabenschnabel, Klaue), Aufsatz, Griff, Knauf, Beschläge.
  - **Keule:** Kopf (Stacheln, Flansche, Knollen, Rippen, glatt), Aufsatz, Griff, Knauf, Beschläge.
  - **Speer:** Spitze (Lorbeerblatt, Dreikant, Flügel, Widerhaken, Ahle, Schwertform), Quaste (keine, rot, weiß, schwarz), Griff, Knauf, Beschläge.
  - **Schild:** Umriss (der Buckler rund, achteckig oder viereckig; der Dreiecksschild als Dreieck, Mandel oder Halbrund; der Turmschild gerade, gerundet, oval oder als Pavese mit Grat), Buckel (Kuppel, Kegel, Dorn, flach, keiner), Rand (Eisen, breit, genietet, Rohhaut, keiner), Bezug (bemalt, blankes Holz mit Fugen, Leder mit Naht, beschlagen mit Blech und Nieten), Teilung (einfarbig, gespalten, geteilt, geviert, schräg geteilt, Sparren, Kreuz, Schrägkreuz, Balken, Pfahl, Bord), Feld und Farbe (Rot, Blau, Grün, Schwarz und Purpur, dazu die Metalle Gelb und Weiß) und Zeichen (keines, Sonne, Stern, Mond; Schädel, Baum, Hammer, Auge, Hauer und Flamme nur in den Macharten, die sie nennen). Teilung, Feld und Farbe zeigt nur ein bemalter Schild; das Zeichen trägt jeder, auf blankem Holz und Leder im Metall, auf Blech in der Farbe.
  - **Rüstung:** Helm (Nasalhelm, Kappe, Kammhelm, Hörnerhelm, Eisenhut, Visierhelm, Kettenhaube, ohne Helm; Flügel-, Stachel- und Maskenhelm nur in den Macharten, die sie nennen), Brust je Art (leicht: Lederwams, beschlagenes Leder, Gambeson, Lederschuppen, Fellwams; mittel: Kettenhemd, Schuppen-, Lamellenpanzer, Brigantine; schwer: Brustplatte mit Grat, glatt, geriefelt, Muskelpanzer), Schultern (keine, Kuppeln, Dornen, gestuft, mit Brechrand, Kettenkragen, Leder, Fellkragen), Arme (bloß, Lederhandschuhe, Armschienen, Kettenärmel, Plattenarme) und Beschläge (aus dem Metall der Rüstung, Messing, Gold, Bronze, geschwärzt, Knochen, Silber; an Rändern, Graten, Folgen, Nieten, Dornen und Flügeln). Das Fellwams und der Fellkragen gehören den Macharten, die sie nennen.
  - Stäbe, Bögen und die Spitzhacke des Imps haben noch keine Formen und zeigen ihre Teile wie bisher.
- **Die Machart** (`STYLES`): Wer eine Waffe geschmiedet hat, gewichtet ihre Formen (ein Faktor auf das Grundgewicht) und färbt ihren Griff. Neun Macharten: **Menschenwerk** (gerade Klingen, Stangen nach vorn), **Zwergenwerk** (Sax, Klotzparier, Facettenknauf, Gold und Bronze, Bartaxt, achteckiger Hammer), **Elfenwerk** (Blatt und Säbel, Mondparier, Schneckenenden, Birnenknauf, Silber), **Dunkelelfenwerk** (Säbel und Flamme, Mond- und S-Parier, Dornen, geschwärzt), **Orkwerk** (Haken, Falchion, Sägerücken, Dornenparier, Dornknauf, geschwärzt und Knochen, Widerhaken, rote Quaste), **Goblinwerk** (Sägerücken, kein Parier, Kordel, Ringknauf, Bronze und Knochen), **Trollwerk** (Haken, Klotzparier, blanker Griff, Kugelknauf, breites Blatt, glatte Keule), **Gruftwerk** (Flamme, Säge und Sax, Schädelknauf, Knochen und geschwärzt) und **Höllenwerk** (Flamme, Dornen, Flügelparier, Klaue, rot und schwarz). Verwandte Rassen teilen eine (`STYLE_OF_RACE`): der Gnom Zwergenwerk, Dryade und Fee Elfenwerk, der Vampir Dunkelelfenwerk, der Werwolf Orkwerk, Riese und Golem Trollwerk, die Untoten Gruftwerk, Dämon und Sukkubus Höllenwerk, der Engel Menschenwerk. Die Machart wiegt nur: auch ein Ork schmiedet mal ein gerades Schwert. Bei den Schilden: Menschenwerk bemalt, meist in Blau und Rot, mit Sonne und Stern; Zwergenwerk mit Blech beschlagen, breitem oder genietetem Rand, Kegel- oder flachem Buckel, achteckig, halbrund oder als Pavese, geviert oder mit Balken in Schwarz, Rot und Gelb, mit dem Hammer; Elfenwerk Mandel und Oval ohne Buckel, Rohhautrand, Leder oder Grün mit Bord und Pfahl, Mond und Baum; Dunkelelfenwerk Dornbuckel, Schwarz und Purpur schräg geteilt, das Auge; Orkwerk Dornbuckel, Holz und Leder, Rot und Schwarz, Hauer und Schädel; Goblinwerk viereckig, ohne Rand, blankes Holz; Trollwerk gerade Bretter mit flachem Buckel; Gruftwerk Schwarz und Purpur mit Weiß, Schrägkreuz, der Schädel; Höllenwerk Dornbuckel und Blech, Rot und Schwarz mit Gelb, Sparren, Flamme und Auge. Bei den Rüstungen: Menschenwerk Eisenhut und Visier, Gambeson, Brigantine, Kuppeln und Brechrand; Zwergenwerk Maske und Eisenhut, beschlagenes Leder, Schuppen, geriefelte Platten, gestufte Schultern; Elfenwerk Flügelhelm oder keiner, Schuppen, glatte und Muskelplatten, Brechrand, Armschienen; Dunkelelfenwerk Maske und Stacheln, Lamellen, Dornschultern; Orkwerk Hörner und Stacheln, Fellwams, Dornschultern und Fellkragen; Goblinwerk Kappe oder keiner, beschlagenes Leder, Lederschultern, bloße Arme; Trollwerk ohne Helm, Fell, glatte Platte, Fellkragen; Gruftwerk Maske, Stacheln und Kettenhaube, Kettenhemd, Dornschultern und Kettenkragen; Höllenwerk Hörner und Stacheln, Schuppen, Dornschultern. Die Beschläge wie die der Waffen der Machart; Stoff (Gambeson, Brigantine) in der Farbe ihrer Kordel, Leder in ihrem Leder, Fell im Fell ihres Volkes.
- **Wer die Machart setzt** (`mk` am Stück, die Rasse des Herstellers): der Schmied der Schmiede (`forgeItem`), die Horde für ihre Startwaffen und die Helden für ihre Ausrüstung (die Rasse des Trägers). Ein Stück ohne bekannten Hersteller ist Menschenwerk. Fällt ein Stück zu Boden oder geht es in die Vault, behält es Machart und Formen.
- **Die Ausrüstung der Helden** (`heroGear` mit ihrem Träger): Jedes Stück hat einen eigenen Seed aus der Nummer seines Trägers (nicht aus dem Zufallsstrom des Spiels) und die Machart seiner Rasse; kein Held trägt dasselbe Schwert wie der nächste. Vorher hatten die Stücke keinen Seed, und jeder Held einer Güte trug dieselben Teile; ein fallengelassenes Stück würfelte dann sein Aussehen neu. Die Teile ändern bei Helden Schlagdauer, Reichweite und Breite des Schlags (ihr Schaden hängt nicht an der Waffe).
- **Gewürfelt aus dem Seed des Stücks**, auf einem eigenen Strom (`GearForms.roll`): Die Simulation würfelt keine Form, und der Strom der Teile bleibt, wie er war. Je Platz fällt genau ein Wurf, gleich welche Gewichte gelten; ein neuer Platz kommt ans Ende, damit die Formen aller anderen Stücke bleiben.
- **An den Kopf gebunden** (`HEAD_BOUND`): Wo ein Kopf eine eigene Gestalt hat, bleibt sie lesbar. Der Stachelkopf behält seinen Dorn, die Bartaxt ihren Bart, die Stachelkugel ihre Stacheln, die Nadel ihre Spitze ohne Hohlkehle, die Hünenklinge ihre Breite. Beim Schild die Familie (`FAMILY_BOUND`): Der Buckler hat immer einen Buckel (über der Faust, die ihn hält) und kein Zeichen (zu klein dafür). Bei der Rüstung ihre Art: Leder trägt keinen geschlossenen Helm (Visier, Maske) und keine Kettenhaube, an den Schultern nur Leder oder Fell, an den Armen nur Handschuhe; Kette keinen Visierhelm und an Schultern und Armen keine Platte außer Kuppeln; Platte immer einen Helm, Schultern aus Platte (oder Fell) und gerüstete Arme. Die Art lehnt sich zudem an ihre Formen (`FAMILY_W`, ein Faktor wie der der Machart): Leder oft mit Kappe oder ohne Helm, Kette mit Kettenhaube, Kettenkragen und Kettenärmeln, Platte mit Visier und Plattenarmen.
- **Die Regel der Herolde** (`DEPENDS`): Eine Farbe steht auf einem Metall, ein Metall auf einer Farbe (Metalle sind Gelb und Weiß, Farben Rot, Blau, Grün, Schwarz und Purpur). Die zweite Farbe eines Schilds folgt aus seinem Feld; so bleibt jedes Wappen auf Abstand lesbar. Das Zeichen trägt auf einem einfarbigen Schild die zweite Farbe, auf einem geteilten eine dritte (Schwarz, Weiß oder Gelb).
- **Von Hand gewählt** (`pf` am Stück): Eine Form, die jemand bestimmt hat, gilt vor dem Wurf, auch eine, die die Art der Rüstung nie würfelt. Die Rüstung, die eine Figur trägt, gilt vor der Rüstung ihrer Art (`wornArmour` in `svg-rig.js`: der Ritter trägt sonst Platte mit Visier). Heute in der Werkstatt (Abschnitt 11.1: die Machart und je Platz eine Wahl, „gewürfelt“ zeigt, was der Seed gibt); später wählt der Spieler in der Schmiede (unten).
- **Zu sehen** überall, wo die Waffe erscheint (an der Figur, im Inventar, am Boden, in 3D und in der Ich-Perspektive; Abschnitt 11.1, „Gegenstände überall gleich“). Gezeichnet wird mit den Maßen der Teile: die Klinge so lang wie der Kopf und so breit wie seine Pixel im Mittel, die Parierstange so breit wie ihre Pixel (`GearForms.shapes`, gezeichnet von `vecWeapon`). Der Inspektor nennt die Machart und die Formen, die von der schlichten abweichen, in einer Zeile (`GearForms.text`), etwa „Orkwerk: Hakenklinge, Dornenparier, Kordelgriff, Dornknauf, geschwärzte Beschläge“. Der Schild zeigt vorn Umriss, Rand, Bezug, Bemalung, Zeichen und Buckel (`GearForms.shield`, gezeichnet von `shield3d`; das Zeichen über dem Buckel, ohne Buckel groß in der Mitte), von hinten im selben Umriss Bretter, Leisten und Riemen; der Inspektor etwa „Gruftwerk: gerader Turmschild, Dornbuckel, Rohhautrand, geviert in Purpur und Weiß, Zeichen des Mondes“. Die Rüstung zeigt Helm, Brust, Schultern und Arme an der Figur und im Bild des Stücks (`armour` in `Rig3D`: der Eisenhut mit Krempe, Visier und Maske bis zum Kinn mit Sehschlitz oder Augen, Flügel, Stacheln; Reihen von Ringen, Schuppen oder Lamellen, die der Schale folgen, die Nieten der Brigantine, die Steppung des Gambesons, Fell als Kragen und Saum mit Büscheln, Grat, Riefen oder Muskeln auf der Platte; Kuppeln mit Folgen, Dorn oder Brechrand, ein Kettenkragen, ein Fellkragen über beiden Schultern; die Arme in Kette, Platte, Armschienen oder Handschuhen, die Hände in ihrer Farbe); der Inspektor etwa „Zwergenwerk: Maskenhelm, geriefelte Brustplatte, gestufte Schultern, Plattenarme, Goldbeschläge“ (ohne Schulterstücke, bloße Arme und Beschläge aus dem Rüstungsmetall nennt er nicht).

**Die Stufen** *(Vorschlag von Claude)*:

1. **Waffen** *(gebaut)*.
2. **Schilde** *(gebaut)*.
3. **Rüstungen** *(gebaut)*.
4. **Danach:** Der Spieler wählt die Formen in der Schmiede. Formen mit kleinen Werten (eine Säge reißt, ein Haken zieht den Schild weg) erst nach dem Balancing (Abschnitt 2.3).

#### Im Spiel

- **Stufe 1 ist drin** (`weapons.js`, `partsOf`, `swingFactorOf`, `reachOf`, `itemDescription`): Köpfe haben echte Pixelmaße, Schäfte echte Längen, der Knauf hat die Größen 0, 1, 2. Aus Masse, Trägheitsmoment und Schwerpunkt folgen Schadensfaktor, Schlagdauer und Balance; die Reichweite in Feldern folgt aus der Gesamtlänge mal Größe des Trägers (Speer +3,5 Pixel für den Stoß). Alle Werte sind *relativ zur typischen Waffe der Familie*, deshalb behalten die Familientabellen ihre Bedeutung (Axt schwer, Dolch schnell).
- Seltene Extreme (Hünenklinge, Riesenbeil, Felsklotz, Riesenkeule, Hellebardenspitze, extrem lange Schäfte, großer Knauf) fallen mit 6 % (normal), 12 % (fein) und 20 % (episch) pro Teil; Schmiede wählen nur gewöhnliche Teile.
- Der Träger geht in die Schlagdauer ein ((8 / Stärke)^0,4, begrenzt auf 0,6 bis 1,8); der Schaden bleibt wie bisher additiv zur Grundstärke.
- Duell-Test (Ork gegen Ork, 14 Waffen je Familie, 5 Läufe): alle Familien liegen zwischen 45 % und 58 % Siegen.

**Schläge und Schüsse als eine Regel:**

- Code: `strikeSpec`, `aimTile`, `blowTiles`, `doStrike`, `tickProjectiles` (bei `tickCombat`); `windup()` trennt das Ausholen vom Treffer.
- **Zielfeld wird beim Ausholen festgelegt.** Wer das Feld bis zum Schlag verlässt, wird nicht getroffen: langsame Hiebe sind ausweichbar, schnelle kaum.
- **Hieb** = Feldlinie bis zur Reichweite (Speer trifft beide Felder), Äxte und breite Köpfe decken zusätzlich die Seitenfelder ab (Breite 3 oder 5). Jedes Feld und jedes Ziel würfelt einzeln (`hitChance`, danach Ausweichen). Wände enden die Linie, Verbündete werden nie getroffen.
- **Schuss** = Geschoss, das nach dem Ausholen losfliegt und Feld für Feld wandert (Geschwindigkeit je Waffe); pro Feld: Treffer, wenn ein Feind darauf steht, und ein Wurf, ob es hier liegen bleibt. Verfehlte Pfeile fliegen weiter. Ein Schütze zielt auf das Feld, wo das Ziel gleich sein wird: Vorhalt und Zielgenauigkeit steigen mit der Stufe und dem Geschick, sonst driftet der Schuss ein Feld.
- Ein Nahkämpfer mit Reichweite 2 stellt sich so, dass der Feind auf seiner Linie steht (nicht diagonal).

**Warum ein Schuss ein echtes Objekt ist:** Ein Gegner kann in einen Pfeil hineinlaufen, und ein Schütze trifft einen Läufer nicht von selbst. Das ist die Umkehrung des Ausweichens vor langsamen Hieben und trennt den Bogen mechanisch vom „besseren Speer“. Verbündete werden überflogen, Wände halten das Geschoss auf.

**Zwei Waffen** *(entschieden und gebaut)*: Einhandwaffen passen in jede Hand; zwei Einhandwaffen ersetzen den Schild (Stil des Diebes). Ein Schild bringt Verteidigung, die zweite Waffe mehr Angriffe: eine echte Wahl.

- `wornSlots(c)` belegt die Hände: eine Einhand-Nahkampfwaffe darf in jede Hand; zwei davon ersetzen das Schild. Zweihandwaffen nehmen beide Hände, Schilde die linke. Die zuletzt im Ludus angelegte Waffe (`pin`) wird zuerst platziert.
- Die Hände schlagen abwechselnd (`handTurn`, `activeWeapon`); Schaden, Schlagdauer, Reichweite und Muster kommen von der Waffe der schlagenden Hand. Die Nebenhand schlägt mit 80 % Stärke, außer bei Artisten (`DUAL_KINDS`: Dieb, Dunkelelf, Goblin), die auch eine zweite Waffe einem Schild vorziehen.
- Sprite: zweite Waffe auf der Schildseite, Ich-Ansicht: zweite Waffe in der linken Hand, die abwechselnd schwingt. Arena-Aufstellung: Feld "Zweite Waffe".
- Duelle mit zwei Waffen gegen Waffe und Schild liegen etwa gleichauf.

**Offen:** Fernkampf nach Pfeil, Bogen und Sehne; Hände aus der Masse; eine Vorwarnung, die die Felder eines kommenden Schlags leuchten lässt (das Zielfeld wird heute schon beim Ausholen festgelegt).

- Soll die Schlagdauer von Wesen mit Größe 0,7 oder 1,4 mehr vom Träger oder von der Waffe abhängen?
- Zuggewicht und Stärke: ab welcher Stärke spannt ein Träger einen schweren Bogen noch (sonst Schlagdauer ×2)?

### 7.8 Kampfverhalten: wer kämpft, wer flieht, und warum

*(Entwurf von Claude nach dem Wunsch des Nutzers, am 5.12.2026 in vier Runden besprochen: Der Nutzer hat die vier Stimmen, den Wächter und gleiche Regeln für alle angenommen; die Attribute sollen entscheiden, nicht die Rasse; die Attribute jeder Art hat er angenommen („ich vertraue deiner intuitiven Einstellung der Werte, das passt, ändern können wir es immer“). Die Fähigkeiten der Rassen werden noch eigens besprochen. **Nichts davon ist im Spiel:** erst besprechen, dann bauen.)* Die Begriffe (Art, Rasse, Klasse, Attribute, Kampfwerte) erklärt Abschnitt 6.1; dort steht auch die Liste aller Arten mit ihren Attributen.

#### Der Wunsch des Nutzers

> „Ich würde gerne dynamisches Verhalten mit Bias aus Rasse, Klasse und Situation haben, eventuell auch durch Stats: Wer haushoch unterlegen ist, flieht sofort. Ein Ork nimmt den Kampf mit schlechteren Chancen vielleicht an, ein Dunkelelf nur, wenn er die Oberhand hat. […] Wenn der Spieler im Kampf zuschaut, sollte diegetisch verständlich sein, warum eine Kreatur so handelt: Orks stürmen rein, Goblins rennen weg, wenn sie dem Ritter begegnen. […] STR = Körpermasse (Bruteforce), DEX = Beweglichkeit (elegant), INT = Intelligenz (taktisch), WIS = Weisheit (strategisch). Passt das? […] Es sollte nicht überkomplex sein. Ich stelle mir die Attribute etwas vor wie ein pseudo-neuronales Netzwerk oder einen Teil des Gehirns, wobei jedes Attribut eine Stimme hat: je größer der Wert, desto lauter die Stimme.“

Dazu die drei Rollen des Nutzers (Frontliner, Attentäter, Unterstützer), die Frage nach einer vierten, und als erste Idee für die Orks ein Rudelgefühl und ein Kriegsschrei.

#### Entschieden am 5.12.2026

1. **Die vier Stimmen:** STR Muskel, DEX Gewandtheit, INT Kopf, WIS Erfahrung. Ja.
2. **Der Wächter** ist die vierte Rolle. Ja.
3. **Gleiche Regeln für alle**, auch für die Helden („gleiche Regeln für alle (sim)“). Heute fliehen Helden nie; das ändert sich.
4. **Die Attribute entscheiden, nicht die Rasse** (Nutzer: „vielleicht sollten eher Stats Entscheider sein als Rasse“). Claude stimmt zu: Die Rasse wirkt über ihre Attribute (Abschnitt „Die Schwelle“).
5. **Offen:** ob ein einzelner Ork einen Ritter angreift. Mit Punkt 4 entscheidet das jeder Ork selbst, über seine Attribute.
6. **Die Fähigkeiten der Rassen** (Rudel, Kriegsschrei, Gebrüll) sind Ideen, keine Entscheidung. Sie kommen, wenn Nutzer und Claude die aktiven und passiven Fähigkeiten der Rassen besprechen (Abschnitt 6.10). Das Gerüst braucht sie nicht.

#### Was es heute gibt

- **Flucht:** Eine Kreatur flieht, wenn ihre Moral unter 40 fällt (`shouldFlee`, `game/03-combat.js`).
  - Die Moral kommt aus Leben, Treue und Zufriedenheit (`moraleOf`).
  - Imps fliehen immer. Untote, Helden und der Lord fliehen nie, ebenso wer die Gabe „furchtlos“ hat oder im Berserker-Rausch ist.
  - **Der Gegner zählt nicht.** Ein Goblin vor einem Ritter flieht erst, wenn er verwundet ist, genau wie ein Ork. Das ist der Kern dessen, was sich ändern soll.
- **Drei Stile** (`style` je Art, die Rollen von heute) wählen das Ziel (`pickFightTarget`):
  - Kämpfer nehmen den Nächsten.
  - Assassinen nehmen den, der viel austeilt und wenig Leben hat.
  - Unterstützer nehmen den, der einen Verbündeten bedrängt. Heiler heilen.
- **Kampfstil** je Art (`stanceOf`, `creatures.js`): angriffslustig (setzt mit dem Schlag nach), standhaft (ein Schlag bewegt nichts) oder Kiter (weicht einen Schritt zurück).
- **Der Hilferuf** (seit 5.12.2026, `TUNING.help`): Wer getroffen wird, ruft. Kämpfer kommen, Unterstützer etwas, Assassinen nicht.
- **Der Wert jeder Art in Orks** (`budget.js`, Abschnitt 6.8): aus Duellen gemessen, mit der Stufe. Ein Ritter ist 1,5 Orks wert, ein Goblin 0,4, ein Drache 12.
- **Attribute gibt es noch nicht.** Heute rechnen nur die Kampfwerte: Leben, Stärke, Verteidigung, Geschick, Tempo (Abschnitt 6.8). Die Attribute STR, DEX, INT und WIS kommen mit Abschnitt 6.5, Schritt 1.
- **Klassen gibt es noch nicht.** Der Inspektor zeigt eine Klasse, aber sie ist nur eine Beschriftung aus der Art.

#### Die Idee: ein kleines Gehirn mit drei Fragen

Eine Kreatur im Kampf beantwortet immer wieder drei Fragen:

1. **Kämpfe ich?** Angreifen oder abbrechen. Das ist die neue Flucht.
2. **Gegen wen?** Das ist ihre **Rolle** (Frontliner, Wächter, Attentäter, Unterstützer).
3. **Wie?** Stürmen, halten oder plänkeln. Das ist ihre **Haltung**.

Auf jede Frage reden mit, von fest bis wechselnd:

| | was es ist | was es beiträgt | ändert sich |
|---|---|---|---|
| **Rasse** | die Natur | ihre Attribute zu Beginn, welches sie schneller übt (Abschnitt 6.5), ihre Rolle, solange sie keine Klasse hat; dazu wenige feste Eigenheiten (Untote kennen keine Furcht). Bis es Rassen gibt, steht die Art für sie. | nie |
| **Klasse** | die Ausbildung | die Rolle und den Grundton der Haltung; hebt die Attribute (Abschnitt „Wie die Klasse das Verhalten ändert“) | mit jeder Klasse |
| **Attribute** (STR, DEX, INT, WIS) | die vier Stimmen | **entscheiden**: wie laut Muskel, Gewandtheit, Kopf und Erfahrung reden | wachsen durch Tun |
| **Gaben** | der Charakter | Ausreißer: furchtlos, später vielleicht Hitzkopf, Feigling | selten |
| **Lage** | die Situation | Kräfteverhältnis, Wunden, eigener Boden, Rufe | jeden Augenblick |

Das ist das „pseudo-neuronale Netz“ des Nutzers, und zwar genau so klein: **ein Neuron je Frage.**
- Die Lage gibt die Eingänge.
- Jedes Attribut ist eine Stimme: je höher, desto lauter (10 = ein gewöhnlicher Mensch).
- Gewichte werden nicht trainiert, sondern stehen in `TUNING`: lesbar, einstellbar, messbar (`tools/tune.js`).
- **Lernen tut das Netz trotzdem: über die Attribute.** Ein Ork, der lange in der Bibliothek sitzt, wird klüger und kämpft dann auch klüger. Ein Goblin, der viele Kämpfe überlebt, wird weise und rennt nicht mehr bei jedem Ritter.
- Am Anfang handelt jede Art erkennbar gleich (der Spieler lernt: Orks stürmen, Goblins rennen). Mit der Zeit wachsen die Attribute auseinander, und aus „einem Ork“ wird „mein alter Ork, der als Einziger überlebt hat“.

#### Frage 1: Kämpfe ich? Lage gegen Schwelle

##### Die Lage: gemessen in Orks

- **Wert in Orks:** was eine Kreatur im Kampf taugt (`creatureWorthAt` in `budget.js`: aus Duellen gemessen, mit der Stufe). Wunden mindern ihn, gute Ausrüstung hebt ihn. Rüstung macht also mutiger, weil sie den eigenen Wert hebt.
- **Lage** = der Wert der eigenen Seite ÷ der der Gegner. Gezählt wird nur, wen die Kreatur **sieht**: im Umkreis (etwa 8 Felder, Weisheit sieht weiter) und ohne Wand dazwischen (`lineClear`). Sonst flieht sie vor einem Gegner hinter der Wand, und das wirkt willkürlich.
- Der Spieler kann es lesen: „Wir sind 3 Orks wert, sie 1,5.“
- Beispiele (Wert in Orks auf Stufe 1):

  | wer gegen wen | Lage |
  |---|---|
  | Goblin gegen Ritter | 1 : 3,5 |
  | Ork gegen Ritter | 1 : 1,5 |
  | zwei Orks gegen Ritter | 1,3 : 1 |
  | fünf Goblins gegen Ritter | 1,4 : 1 |
  | Troll gegen Ritter | 1 : 1 |
  | Troll gegen Drache | 1 : 8 |
  | Dieb gegen Imps | unendlich (Imps sind nichts wert) |
  | Dieb gegen Imps mit einem Käfer daneben | 1 : 2,7 |

- **Grenze:** Der Wert in Orks ist im Nahkampf gegen Orks gemessen. Gegen Schützen oder Fliegende kann eine Art besser oder schlechter sein (Abschnitt 6.8, „Grenzen“). Für eine erste Schätzung reicht das; die Probe beim Bauen zeigt, ob es trägt.

##### Die Schwelle: aus den Attributen

Die Kreatur greift an, wenn die Lage mindestens die **Schwelle** erreicht. Unter 1 heißt mutig (kämpft auch unterlegen), über 1 heißt vorsichtig (will die Oberhand).

- **Für alle gleich:** Wer nur auf die Lage schaut, kämpft ab 1 : 1. Das ist die Grundschwelle.
- **Muskel (STR):** Wer doppelt so stark ist wie ein Mensch, braucht nur die halbe Lage; wer halb so stark ist, die doppelte.
- **Kopf (INT):** zieht die Schwelle ein Stück zur Vernunft, und vernünftig ist **1,3 : 1**, nicht 1 : 1: Ein Kampf bei Gleichstand ist ein Münzwurf um das eigene Leben. So wird ein kluger Ork vorsichtiger und ein kluger Goblin mutiger.
- **Gewandtheit (DEX):** ändert nicht, *ob* sie angreift, sondern *wie* (plänkeln) und dass sie **früher geht**: zuschlagen und weg.
- **Erfahrung (WIS):** Sie bleibt länger, wenn es knapp wird. Kleine Wunden und Furcht machen ihr weniger aus, und sie sieht weiter.
- **Gaben:** furchtlos (gibt es), später vielleicht Hitzkopf oder Feigling.
- **Wenige feste Eigenheiten,** die kein Attribut ausdrückt, bleiben wie heute: Untote kennen keine Furcht, Arbeiter kämpfen nur gegen Arbeiter, der Lord hält den Thron, Berserker und der Kampf auf Leben und Tod in der Arena kennen kein Abbrechen.

**Die Rasse wirkt über ihre Attribute.** Es gibt keine Tabelle mit einer Schwelle je Art, sondern eine Regel für alle. Ein Ork bleibt trotzdem ein Ork, weil er viel STR und wenig INT hat.

**Die Kehrseite:** Ein Attribut trägt dann zwei Dinge, Kampfkraft und Charakter. Wer einer Art beim Balancing STR nimmt, macht sie auch zaghafter. Das ist stimmig (ein schwächerer Ork ist vorsichtiger), aber man muss es wissen. Feiner stellt man über Leben, Rüstung und Waffen.

##### Die Prüfsteine: welche Bilder herauskommen sollen

Die Attribute jeder Art und die Gewichte der Stimmen werden so eingestellt, dass diese Bilder stimmen. Jedes wird ein Test in `tests/`, damit eine Änderung, die ein Bild bricht, auffällt.

| Art | soll | weil |
|---|---|---|
| Ork | stürmt, sobald ein Kamerad da ist; allein gegen einen Ritter ist es knapp, das entscheidet sein Kopf | viel STR, wenig INT |
| Troll | stürmt fast immer, aber nicht in den Drachen | sehr viel STR, haushoch unterlegen |
| Goblin | rennt allein vor dem Ritter, im Rudel frech | wenig STR, viel DEX, wenig WIS |
| Dunkelelf | greift nur mit der Oberhand an, dann die Verwundbaren | wenig STR, viel INT |
| Ritter, Paladin | weichen nur dem Hoffnungslosen, und dann geordnet | viel STR und WIS |
| Dieb | meidet jeden fairen Kampf, jagt Wehrlose | wenig STR, viel DEX |
| Imps | fliehen vor allem, was kämpft | feste Eigenheit |

##### Die Wunden

- Wunden heben die Schwelle: Wer halb tot ist, braucht eine bessere Lage. Erfahrung dämpft das.
- Das ersetzt die heutige Moral-Grenze 40. Treue und Zufriedenheit bleiben drin, wie in `moraleOf`: Unzufriedene kämpfen schlechter.

##### Hin und zurück (damit niemand zappelt)

- Angreifen ab **Lage ≥ Schwelle**. Abbrechen erst unter **¾ der Schwelle**.
- Wer abgebrochen hat, kehrt erst bei der **1,2-fachen Schwelle** zurück.
- So hält ein Kampf, der knapp kippt, und eine Kreatur pendelt nicht an der Grenze hin und her (bekannt von den Imps, Abschnitt 12.2).
- Entschieden wird alle paar Ticks und bei Ereignissen (neuer Gegner, Treffer, Ruf), nicht jeden Tick.

##### Fluchtlawinen

Wer flieht, fehlt seiner Seite: Die Lage der anderen sinkt, vielleicht fliehen sie auch. Das ist gewollt, so sieht eine Schlacht aus, die bricht. Weisheit bremst es. Messen, ob es zu leicht kippt.

##### Die Formel als Skizze

Zahlen sind Vorschläge, alles in `TUNING`, geeicht an den Prüfsteinen:

```
muskel   = 2 ^ (−(STR − 10) / 7)                  STR 17 (doppelt so stark wie ein Mensch) → 0,5
schwelle = muskel + (1,3 − muskel) × min(0,8; 0,03 × INT)     Kopf: 3 % je Punkt zur Vernunft (1,3)
schwelle × Wunden × Gaben × Fähigkeiten (später)  Wunden: kleine schrecken Erfahrene kaum, große schon
gehen    = schwelle × (0,75 + 0,01 × (DEX − 10) − 0,015 × (WIS − 10))
Umkreis der Lage = 8 + WIS/4 Felder               Weitblick
angreifen ab Lage ≥ schwelle; gehen unter „gehen“; zurück ab 1,2 × schwelle
```

Verworfen nach der Rechnung (siehe „Die Attribute jeder Art“): „Gewandtheit traut sich mehr, wenn sie schneller ist als der Gegner“, und der Kopf zieht zu 1 : 1.

#### Die vier Stimmen (entschieden)

INT ist der Augenblick (ist *dieser* Kampf klug, wen treffe ich, wo stehe ich), WIS das Ganze (Ruhe, Zusammenhalt, rechtzeitig und geordnet zurück). Das passt zu Abschnitt 6.4: Dort gibt Weisheit schon Widerstand und Moral, und Intelligenz bekommt außerhalb der Zauber eine Aufgabe im Kampf.

| Stimme | sagt | Frage 1: kämpfe ich? | Frage 2: gegen wen? | Frage 3: wie? |
|---|---|---|---|---|
| **STR**, Muskel | „Ich bin stärker.“ | senkt die Schwelle; Wunden schrecken weniger | den Größten, den Nächsten | **stürmen**: nachsetzen, mitten hinein |
| **DEX**, Gewandtheit | „Ich bin schneller.“ | geht früher, wenn es eng wird: zuschlagen und weg | wen sie erreicht, ohne festzustecken | **plänkeln**: zuschlagen, zurück, an die Flanke, Abstand halten |
| **INT**, Kopf | „Rechne nach.“ | zieht die Schwelle zur Vernunft (1,3 : 1): weniger tollkühn, weniger feige | das klügste Ziel: Heiler, Schützen, Verwundete | die beste Stelle: Flanke, nicht vor den Schild |
| **WIS**, Erfahrung | „Bleib ruhig, bleib bei den Deinen.“ | bleibt länger, wenn es knapp wird; sieht weiter (wer noch kommt, wer ruft); kleine Wunden und Furcht machen weniger Panik | wer einem Verbündeten droht | **halten**: die Linie, den Schützling; Rückzug geordnet zu den Eigenen statt kopflos weg |

So entstehen die Bilder des Nutzers:
- **Der Ork** (viel STR, wenig INT und WIS): Der Muskel schreit, der Kopf flüstert. Er stürmt, auch wenn es nicht klug ist.
- **Der Goblin** (viel DEX, wenig STR und WIS): Allein vor dem Ritter rennt er. Kommen Orks dazu, dreht er um und sticht von der Flanke.
- **Der Dunkelelf** (viel DEX und INT): Er rechnet. Mit der Oberhand schlägt er zu, und zwar beim Zauberer, nicht beim Ritter. Kippt die Lage, ist er weg.
- **Der weise alte Ork** (ein Ork mit gewachsener WIS): Er stürmt immer noch, aber er bleibt bei den anderen und zieht sich zurück, bevor er stirbt.

#### Die Attribute jeder Art (angenommen am 5.12.2026)

Der Nutzer hat die Zahlen angenommen: „Ich vertraue deiner intuitiven Einstellung der Werte, das passt, ändern können wir es immer.“ Die Referenz ist die Liste der Arten in Abschnitt 6.2. Hier stehen dieselben Zahlen noch einmal, mit dem Verhalten, das aus ihnen folgt; `tests/creature-docs.js` prüft, dass beide gleich bleiben. Die Gruppen sind die aus dem Entwurf des Nutzers (Abschnitt 6.2).

**Wie die Zahlen entstehen:**
- **Skala:** 10 ist ein gewöhnlicher Mensch.
- **STR** kommt aus dem heutigen Kampfwert Stärke und dem Leben, also aus der Körpermasse. Gemessen wird, wie viel rohe Kraft in ihr steckt, verglichen mit einem Menschen. **7 Punkte mehr heißt doppelt so viel.** Eine Fliege hat 1, ein Goblin 5, ein Ork 14, ein Troll 19, ein Drache 29.
  - Rechnung: STR = 10 + 7 × log₂ √(Stärke/3 × Leben/22).
- **DEX** kommt aus dem heutigen Kampfwert Geschick: Geschick 11 ergibt 10 (DEX = 5 + Geschick ÷ 2,2).
- **INT und WIS** gibt es noch nicht. Sie sind von Hand gesetzt, nach der Natur der Art (Abschnitt 6.5) und ihrem Bild.
- **Eine Ausnahme von der Rechnung:** Der Lich bekäme aus seinem Leben STR 20, soll aber dürr bleiben (Abschnitt 6.7). Er bekommt 8; seine Macht ist der Kopf.
- **Die Helden der Legion** sind heute eigene Arten, später Mensch und Klasse (Abschnitt 6.5, Schritt 7). Bis dahin gelten ihre Zeilen.

**Gerechnet ist mit der Skizze oben.** Die Lage misst den Wert in Orks auf Stufe 1 (`budget.js`).

**Lesart:**
- „Greift an ab 1 : 1,3“: Sie greift auch dann an, wenn die Gegner 1,3-mal so stark sind wie ihre Seite.
- „Greift an ab 1,5 : 1“: Ihre Seite muss anderthalbmal so stark sein.
- „Geht unter“: Ist die Lage schlechter, zieht sie sich zurück.
- Dazwischen hält sie stand, greift aber nicht an.

| Bezug | STR | DEX | INT | WIS | greift an ab | geht unter |
|---|---|---|---|---|---|---|
| Mensch | 10 | 10 | 10 | 10 | 1,1 : 1 | 1 : 1,2 |

##### Die dunkle Seite: Bestien

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Imp | 7 | 11 | 7 | 5 | — | — | Arbeiter: weicht allem aus, was kämpft (feste Eigenheit) |
| Fliege | 1 | 17 | 1 | 2 | 2,4 : 1 | 2,3 : 1 | allein winzig und scheu; ihr Bild, der Schwarm, braucht eine Fähigkeit |
| Käfer | 17 | 8 | 2 | 8 | 1 : 1,8 | 1 : 2,4 | stur und gepanzert: ein Kandidat für den Wächter |
| Höllenhund | 7 | 19 | 4 | 5 | 1,3 : 1 | 1,2 : 1 | allein vorsichtig, zu dritt eine Meute; das Rudel braucht eine Fähigkeit |
| Echse | 13 | 10 | 3 | 6 | 1 : 1,3 | 1 : 1,6 | mutig wie ein Ork |
| Spinne | 11 | 12 | 6 | 9 | 1 : 1 | 1 : 1,3 | nüchtern; das Lauern wäre ihre Haltung |
| Dämonenbrut | 8 | 14 | 4 | 3 | 1,2 : 1 | 1,1 : 1 | jung und schreckhaft; wächst in den Mut hinein (Höllenreife) |

##### Die dunkle Seite: Horde

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Ork | 14 | 9 | 6 | 7 | 1 : 1,3 | 1 : 1,6 | stürmt, sobald ein Kamerad da ist; Hitzkopf |
| Troll | 19 | 7 | 4 | 8 | 1 : 1,9 | 1 : 2,6 | geht in fast alles hinein, nur nicht in den Drachen |
| Goblin | 5 | 15 | 9 | 5 | 1,5 : 1 | 1,4 : 1 | rennt vor jedem Starken; frech nur in großer Überzahl, und schnell wieder weg |
| Dunkelelf | 10 | 16 | 14 | 10 | 1,1 : 1 | 1 : 1,1 | rechnet: greift nur mit der Oberhand an und geht, sobald sie kippt |
| Succubus | 13 | 16 | 13 | 13 | 1 : 1 | 1 : 1,4 | nüchtern, bleibt bei den Ihren |
| Dämon | 23 | 9 | 11 | 6 | 1 : 1,6 | 1 : 2 | groß und zornig |
| Warlock | 7 | 10 | 15 | 10 | 1,3 : 1 | 1 : 1 | ein Gelehrter: meidet faire Kämpfe |
| Dunkler Priester | 9 | 10 | 11 | 15 | 1,2 : 1 | 1 : 1,3 | vorsichtig, aber ruhig |
| Dunkler Ritter | 21 | 8 | 10 | 12 | 1 : 1,6 | 1 : 2,3 | ein Wächter, der stürmt: bleibt beim Schützling und rennt nieder, wer ihm droht |

##### Die dunkle Seite: Untote, die keine Furcht kennen

Ihre Attribute entscheiden nicht, *ob* sie kämpfen, nur *gegen wen* und *wie*.

| Art | STR | DEX | INT | WIS | Bild |
|---|---|---|---|---|---|
| Skelett | 10 | 11 | 3 | 4 | aus einer Leiche erbt es die Attribute des Toten (Abschnitt 6.6) |
| Zombie | 17 | 6 | 1 | 2 | schwer und hirnlos |
| Ghul | 16 | 10 | 4 | 5 | ein Fresser |
| Geist | 10 | 23 | 8 | 11 | flüchtig |
| Banshee | 10 | 19 | 9 | 13 | klagt aus der Ferne |
| Vampir | 17 | 13 | 16 | 14 | ein Magier, der starb |
| Werwolf | 19 | 13 | 7 | 6 | ein Raubtier |

##### Die dunkle Seite: Legendär

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Lich | 8 | 11 | 20 | 17 | furchtlos | — | untot; bleibt dürr, seine Macht ist der Kopf |
| Drache | 29 | 9 | 16 | 18 | 1 : 1,4 | 1 : 2,3 | stolz, aber nicht dumm: acht Ritter greift er an, zwölf nicht |

##### Die gute Seite: Legion

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Ritter | 17 | 7 | 10 | 13 | 1 : 1,4 | 1 : 2 | hält die Linie; weicht erst bei 1 gegen 2 |
| Paladin | 18 | 8 | 10 | 15 | 1 : 1,4 | 1 : 2,2 | wie der Ritter, noch ruhiger |
| Zwerg | 15 | 8 | 10 | 13 | 1 : 1,2 | 1 : 1,8 | stur |
| Riese | 23 | 6 | 6 | 8 | 1 : 2,2 | 1 : 2,9 | groß, und weiß es |
| Barbar | 13 | 10 | 7 | 6 | furchtlos | — | Berserker: kämpft bis zum Ende (seine Eigenheit) |
| Elfenkrieger | 12 | 16 | 13 | 14 | 1 : 1 | 1 : 1,3 | nüchtern |
| Mönch | 10 | 17 | 11 | 17 | 1,1 : 1 | 1 : 1,3 | gewandt und ruhig |
| Bogenschütze | 9 | 15 | 10 | 11 | 1,2 : 1 | 1 : 1,1 | schießt lieber aus der Deckung |
| Zauberer | 10 | 10 | 16 | 12 | 1,1 : 1 | 1 : 1,2 | hält Abstand und rechnet |
| Dieb | 6 | 18 | 12 | 7 | 1,4 : 1 | 1,2 : 1 | meidet jeden fairen Kampf, jagt Wehrlose |
| Handwerker | 5 | 10 | 8 | 8 | — | — | Arbeiter (feste Eigenheit) |

##### Die gute Seite: Fabelwesen

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Yule | 9 | 20 | 9 | 8 | 1,2 : 1 | 1 : 1 | frech, aber schnell weg |
| Gnom | 10 | 17 | 15 | 10 | 1,1 : 1 | 1 : 1,1 | ein Tüftler, kein Kämpfer |
| Fee | 6 | 22 | 12 | 9 | 1,4 : 1 | 1,3 : 1 | scheu; heilt aus der Ferne |
| Greif | 19 | 14 | 4 | 9 | 1 : 1,9 | 1 : 2,4 | ein Raubtier: stürzt sich hinein |
| Einhorn | 18 | 18 | 9 | 16 | 1 : 1,5 | 1 : 2 | stolz und ruhig |
| Golem | 21 | 5 | 2 | 10 | furchtlos | — | ein Gebilde ohne Angst, wie die Untoten (Vorschlag) |

##### Die gute Seite: Himmlische

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Irrlicht | 4 | 23 | 6 | 10 | 1,7 : 1 | 1,5 : 1 | flackert davon |
| Engel | 23 | 12 | 16 | 20 | 1 : 1,3 | 1 : 2,1 | unerschütterlich |
| Phönix | 18 | 16 | 8 | 15 | 1 : 1,5 | 1 : 2,1 | brennt, und steht wieder auf |
| Dryade | 10 | 13 | 12 | 16 | 1,1 : 1 | 1 : 1,3 | heilt lieber, als zu kämpfen |
| Schutzengel | 13 | 15 | 12 | 16 | 1 : 1,1 | 1 : 1,5 | bleibt bei seinem Schützling |

##### Die Herren des Landes und der Dungeon Lord

Die Herren des Landes weichen nicht in ihrem Reich, der Lord hält den Thron.

| Art | STR | DEX | INT | WIS |
|---|---|---|---|---|
| Zwergenkönig | 23 | 8 | 12 | 15 |
| Artus | 21 | 9 | 13 | 16 |
| Herakles | 26 | 9 | 9 | 10 |
| Oberon | 20 | 16 | 17 | 17 |
| Dungeon Lord (hält den Thron) | 22 | 12 | 14 | 12 |

##### Durchgerechnet: die Prüfsteine

| Begegnung | Lage | braucht | was geschieht | |
|---|---|---|---|---|
| ein Goblin trifft einen Ritter | 1 : 3,6 | 1,5 : 1 | zieht sich zurück | ✓ |
| fünf Goblins gegen einen Ritter | 1,4 : 1 | 1,5 : 1 | greifen nicht an, halten aber stand | erst sieben greifen an |
| drei Goblins und ein Troll gegen einen Ritter | 1,8 : 1 | 1,5 : 1 | die Goblins greifen mit an | ✓ ein Troll macht Goblins mutig |
| ein Ork gegen einen Ritter | 1 : 1,5 | 1 : 1,3 | greift nicht an, hält aber stand | das war Frage E |
| zwei Orks gegen einen Ritter | 1,3 : 1 | 1 : 1,3 | stürmen | ✓ |
| ein Ork gegen einen Zauberer | 1,2 : 1 | 1 : 1,3 | stürmt | ✓ |
| ein Troll gegen einen Ritter | 1 : 1 | 1 : 1,9 | stürmt | ✓ |
| ein Troll gegen den Drachen | 1 : 8 | 1 : 1,9 | zieht sich zurück | ✓ haushoch unterlegen |
| ein Dunkelelf gegen einen Zauberer | 1 : 1,1 | 1,1 : 1 | greift nicht an | ✓ nur mit der Oberhand |
| Dunkelelf und zwei Orks gegen Ritter und Zauberer | 1,2 : 1 | 1,1 : 1 | greift an, den Zauberer | ✓ |
| ein Ritter gegen zwei Orks | 1 : 1,3 | 1 : 1,4 | greift an | ✓ |
| ein Ritter gegen drei Orks | 1 : 2 | 1 : 1,4 | greift nicht an, hält aber stand | ✓ |
| ein Ritter gegen drei Trolle | 1 : 3 | 1 : 1,4 | zieht sich zurück | ✓ |
| ein Dieb gegen Imps | unendlich | 1,4 : 1 | greift an | ✓ |
| ein Dieb gegen Imps mit einem Käfer | 1 : 2,7 | 1,4 : 1 | dreht ab | ✓ der Wächter schützt |
| ein Dieb gegen einen Warlock | 1,45 : 1 | 1,42 : 1 | greift an, knapp | ✓ er jagt Zauberer |
| ein Dieb gegen einen Ork | 1 : 1,8 | 1,4 : 1 | dreht ab | ✓ |
| ein Höllenhund gegen einen Dieb | 1 : 1 | 1,3 : 1 | dreht ab; drei Hunde greifen an | Rudel |
| der Drache gegen acht Ritter | 1 : 1 | 1 : 1,4 | greift an | ✓ |

**Frage E** (einzelner Ork gegen Ritter) beantworten jetzt die Attribute:
- Ein frischer Ork greift allein nicht an, hält aber stand, wenn der Ritter kommt.
- Ist ein Kamerad da, stürmen beide.
- Ein Ork, der durch viele Kämpfe auf STR 17 gewachsen ist, stürmt auch allein: Er ist dann etwa 1,35 Orks wert und braucht nur noch 1 : 1,55.

##### Was die Rechnung gezeigt hat

1. **Die meisten Bilder kommen aus den Attributen allein:** Goblin, Ork, Troll, Dunkelelf, Ritter, Dieb und Drache, ohne eine einzige Zahl je Rasse.
2. **„Mutiger, wenn schneller als der Gegner“ ist gestrichen.** Fast jeder ist schneller als ein Ritter. Die Regel machte Goblins und Diebe mutig und verwischte genau die Bilder, um die es geht. Gewandtheit wirkt jetzt nur darauf, *wie* sie kämpft und *wann* sie geht.
3. **Der Kopf zieht zu 1,3 : 1, nicht zu 1 : 1.** Erst so greift der kluge Dunkelelf nur mit der Oberhand an.
4. **Rudel und Schwarm kommen nicht aus den Attributen.**
   - Höllenhunde, Fliegen und Goblins in kleiner Zahl sind allein vorsichtig, wie ihre Körper es sagen.
   - Ihr Bild als Meute braucht eine Fähigkeit der Rasse.
   - Das ist eine Frage für das Gespräch über die Fähigkeiten.
5. **Wer wächst, wird mutiger.** Die Dämonenbrut ist jung und schreckhaft und wächst in den Mut hinein. Ein Ork, der viel gekämpft hat, stürmt am Ende auch allein.
6. **Der Barbar** ist heute schwächer als der Ritter (STR 13 gegen 17), obwohl er der Muskelberg sein soll. Für sein Verhalten ist das egal, er ist Berserker; für sein Aussehen nicht.
7. **Der Handwerker** hat aus den heutigen Zahlen STR 5. Nach dem Klassen-Entwurf wäre ein Mensch ohne Klasse 10. Als Arbeiter kämpft er nicht; es zählt erst bei der Arbeit.
8. **STR passt zum gemessenen Kampfwert.**
   - Aus STR allein lässt sich der Wert in Orks bei 29 der 44 gemessenen Arten auf ein Viertel genau vorhersagen: 2 hoch ((STR − 14) ÷ 7). Zum Beispiel Goblin 0,41 statt 0,42, Troll 1,6 statt 1,5, Ritter 1,35 statt 1,5.
   - Weit darunter liegen nur Arten, deren Macht nicht im Körper steckt, sondern in Feuer, Flug, Heilung oder Zaubern: Drache, Engel, Lich, Vampir, Einhorn, Phönix, Greif, Werwolf.
   - Die Skala trägt also. Für die Fliege, die Herren des Landes und den Dungeon Lord, die nie gemessen wurden, und für den Menschen ohne Klasse schätzt der Mut-Rechner den Wert in Orks so.

**Zum Ausprobieren:** Der Mut-Rechner (eine Seite in claude.ai, privat) rechnet genau so. Man stellt zwei Gruppen zusammen und sieht, wer angreift, standhält oder geht, und warum; die Attribute lassen sich dort ändern.

#### Frage 2: gegen wen? Die vier Rollen (entschieden)

| Rolle | wen | wo | so sieht es aus | heute |
|---|---|---|---|---|
| **Frontliner** | den nächsten Gegner, am liebsten den, der schon kämpft | vorne, mittendrin; bindet und tankt | Die Orks stürmen in die Helden. | Stil `fighter` |
| **Wächter** *(neu)* | wer seinem Schützling droht | bei seinem Schützling: Imps, Heiler, Thron, Tür | Der Käfer trottet hinter den Imps her. Der Dieb sieht ihn und lässt die Imps in Ruhe. | neu |
| **Attentäter** | den Verwundbaren: Heiler, Schützen, Zauberer, Verwundete | um die Front herum | Der Dunkelelf schleicht am Ritter vorbei zum Zauberer. | Stil `assassin` |
| **Unterstützer** | Verbündete: heilen, stärken, verfluchen; Gegner nur zur Not | hinten, bei den Verbündeten | Die Succubus bleibt hinter den Orks und verflucht die Gegner. | Stil `support` |

**Warum der Wächter:**
- Er trennt die Rolle des Unterstützers in zwei klare Bilder: der **Schild** (Konter gegen den, der Verbündete bedroht, dazwischen stellen) und die **Hand** (heilen, stärken). Den Konter macht heute der Stil `support`.
- Er ist die Antwort auf die Imp-Sonde (Abschnitt 7.9): Bei 91 von 109 toten Imps stand kein freier Kämpfer in der Nähe. Ein Frontliner sucht den Kampf, ein Wächter bleibt.
- Mit Frage 1 und gleichen Regeln für alle schützt er schon dadurch, dass er da ist: Der Dieb sieht neben den Imps einen Käfer (Lage 1 : 2,7) und dreht ab. Man sieht, warum die Imps leben.
- Er passt zu „Räume sind Vorarbeiter“: Eine Wache, ein Wachposten oder der Imp-Trupp gibt ihm seinen Schützling.
- Kandidaten: Ritter, Dunkelritter, Zwerg, Golem, Käfer.

**Erwogen und nicht als Rolle:**
- **Schütze:** Abstand halten ist eine Haltung (Frage 3), keine Rolle. Ein Bogenschütze kann Frontliner sein (schießt den Nächsten) oder Attentäter (schießt den Heiler).
- **Anführer:** Rufen, Sammeln und Anfeuern sind Fähigkeiten, die jede Rolle haben kann.

**Rolle aus Rasse und Klasse:** Bis es Klassen gibt, gibt die Rasse die Rolle (wie heute der Stil). Später gibt die Klasse sie. Alle Klassen mit ihrer Rolle stehen im Abschnitt „Wie die Klasse das Verhalten ändert“, dort auch der Ork in jeder Klasse.

#### Frage 3: wie? Die Haltung

- Die lauteste der drei Stimmen STR (stürmen), DEX (plänkeln) und WIS (halten) gibt die Haltung, mit einem Grundton aus der Rolle. Die Rolle gibt ihrer Stimme 4 Punkte dazu (Vorschlag, Abschnitt „Wie die Klasse das Verhalten ändert“).
- Heute steht die Haltung fest je Art (`STANCE_OF`). Künftig kann ein Frontliner-Ork stürmen und ein Frontliner-Zwerg die Linie halten: beide vorne, aber man sieht den Unterschied.
- Reichweite bleibt wichtig: Wer schießt, hält Abstand, egal wie laut der Muskel ist.

#### Wie die Klasse das Verhalten ändert (Vorschlag, 5.12.2026)

> „Was mir hier fehlt, ist zu sehen, wie die Klassen das Verhalten verändern. Ein Ork könnte ja ebenfalls Krieger oder gar Paladin sein.“ (Nutzer)

Die Klasse ändert das Verhalten auf drei Wegen, einen für jede Frage:

1. **Kämpfe ich? Über die Attribute.**
   - Jede Klasse hebt alle vier Attribute um 1 (Abschnitt 6.5).
   - Dazu kommt die Übung, die zu ihr geführt hat: Wer Krieger wird, hat vorher viel gekämpft und geschmiedet. **Annahme für die Beispiele:** Bis zur Klasse wächst ihr eigenes Attribut um 2 mehr als die anderen. Ein Krieger hat also STR +3 und die anderen drei +1. Die echten Zahlen kommen, wenn das Lernen durch Tun gebaut ist (Abschnitt 6.4).
   - Mehr STR macht stärker und mutiger, mehr INT vernünftiger, mehr WIS ruhiger.
   - Der Wert in Orks ist geschätzt: 7 Punkte STR mehr sind doppelt so viel wert. Was Leben, DEX und Zauber dazugeben, ist nicht gerechnet.
2. **Gegen wen? Über die Rolle.** Die Klasse gibt die Rolle (Tabelle „Alle Klassen und ihre Rollen“ unten). Ohne Klasse gibt sie die Rasse, wie heute der Stil der Art.
3. **Wie? Über den Grundton der Haltung.**
   - Die Rolle gibt ihrer Stimme 4 Punkte dazu (Vorschlag): Frontliner STR (stürmen), Attentäter DEX (plänkeln), Wächter und Unterstützer WIS (halten).
   - Dann spricht die lauteste Stimme. Bei Gleichstand gewinnt die der Rolle.
   - Wer schießt, wirft oder zaubert, hält Abstand.

**Die Klasse sagt, *was* eine Kreatur tut, die Rasse, *wie*.** Ein Ork-Paladin ist ein Wächter wie jeder Paladin. Aber sein Muskel ist lauter als seine Erfahrung: Er stürmt, wo ein Mensch-Paladin die Linie hält.

##### Der Ork in jeder Klasse

Gerechnet mit der Skizze oben (Abschnitt „Die Formel als Skizze“). Ein Ritter ist 1,5 Orks wert. In der Spalte „Haltung“ stehen die drei Stimmen, mit den 4 Punkten der Rolle.

| Ork als | STR | DEX | INT | WIS | Wert in Orks | Rolle | Haltung |
|---|---|---|---|---|---|---|---|
| Ork (ohne Klasse) | 14 | 9 | 6 | 7 | 1 | Frontliner (aus der Rasse) | stürmt (STR 18, DEX 9, WIS 7) |
| Ork-Krieger | 17 | 10 | 7 | 8 | 1,35 | Frontliner | stürmt (STR 21, DEX 10, WIS 8) |
| Ork-Jäger | 15 | 12 | 7 | 8 | 1,1 | Attentäter | plänkelt (STR 15, DEX 16, WIS 8) |
| Ork-Gelehrter | 15 | 10 | 9 | 8 | 1,1 | Attentäter | hält Abstand |
| Ork-Mönch | 15 | 10 | 7 | 10 | 1,1 | Unterstützer | stürmt (STR 15, DEX 10, WIS 14) |
| Ork-Barbar (Krieger + Krieger) | 20 | 11 | 8 | 9 | 1,81 | Frontliner | stürmt (STR 24, DEX 11, WIS 9) |
| Ork-Waffenmeister (Krieger + Jäger) | 18 | 13 | 8 | 9 | 1,49 | Wächter | stürmt (STR 18, DEX 13, WIS 13) |
| Ork-Paladin (Krieger + Mönch) | 18 | 11 | 8 | 11 | 1,49 | Wächter | stürmt (STR 18, DEX 11, WIS 15) |
| Ork-Scharfschütze (Jäger + Jäger) | 16 | 15 | 8 | 9 | 1,22 | Attentäter | hält Abstand |
| Ork-Schurke (Jäger + Gelehrter) | 16 | 13 | 10 | 9 | 1,22 | Attentäter | plänkelt (STR 16, DEX 17, WIS 9) |
| Ork-Alchemist (Gelehrter + Gelehrter) | 16 | 11 | 12 | 9 | 1,22 | Unterstützer | hält Abstand |
| Ork-Zauberer (Gelehrter + Mönch) | 16 | 11 | 10 | 11 | 1,22 | Attentäter | hält Abstand |
| Ork-Priester (Mönch + Mönch) | 16 | 11 | 8 | 13 | 1,22 | Unterstützer | hält (STR 16, DEX 11, WIS 17) |

| Ork als | greift an ab | geht unter | allein gegen einen Ritter | gegen zwei Ritter |
|---|---|---|---|---|
| Ork (ohne Klasse) | 1 : 1,3 | 1 : 1,6 | hält stand (1 : 1,5) | geht (1 : 3) |
| Ork-Krieger | 1 : 1,5 | 1 : 1,9 | greift an (1 : 1,1) | geht (1 : 2,2) |
| Ork-Jäger | 1 : 1,3 | 1 : 1,7 | hält stand, greift fast an (1 : 1,4) | geht (1 : 2,7) |
| Ork-Gelehrter | 1 : 1,3 | 1 : 1,6 | hält stand (1 : 1,4) | geht (1 : 2,7) |
| Ork-Mönch | 1 : 1,3 | 1 : 1,8 | hält stand, greift fast an (1 : 1,4) | geht (1 : 2,7) |
| Ork-Barbar | 1 : 1,7 | 1 : 2,2 | greift an (1,2 : 1) | greift an, knapp (1 : 1,7) |
| Ork-Waffenmeister | 1 : 1,5 | 1 : 1,9 | greift an (1 : 1) | geht (1 : 2) |
| Ork-Paladin | 1 : 1,5 | 1 : 2 | greift an (1 : 1) | hält stand, geht fast (1 : 2) |
| Ork-Scharfschütze | 1 : 1,4 | 1 : 1,7 | greift an (1 : 1,2) | geht (1 : 2,5) |
| Ork-Schurke | 1 : 1,3 | 1 : 1,6 | greift an (1 : 1,2) | geht (1 : 2,5) |
| Ork-Alchemist | 1 : 1,2 | 1 : 1,6 | hält stand, greift fast an (1 : 1,2) | geht (1 : 2,5) |
| Ork-Zauberer | 1 : 1,3 | 1 : 1,7 | greift an (1 : 1,2) | geht (1 : 2,5) |
| Ork-Priester | 1 : 1,4 | 1 : 1,9 | greift an (1 : 1,2) | geht (1 : 2,5) |

„Knapp“ und „fast“ heißen: Ein paar Prozent mehr oder weniger, und es kippt.

**Was man sieht:**
- **Ork ohne Klasse:** Allein gegen einen Ritter hält er stand, greift aber nicht an. Kommt ein Kamerad, stürmen beide (Abschnitt „Durchgerechnet“).
- **Ork-Krieger:** der Ork, nur mehr davon. Er ist stärker und mutiger und greift einen Ritter jetzt auch allein an.
- **Ork-Barbar:** greift sogar zwei Ritter an. Seine Raserei (Abschnitt 6.5) könnte im Verhalten heißen: Wunden machen ihn nicht vorsichtiger, sondern wilder.
- **Ork-Paladin, im Dungeon „Dunkler Ritter“:** ein Wächter.
  - Er bleibt bei seinem Schützling, etwa den Imps, einem Heiler oder dem Thron, und greift an, wer ihm droht.
  - Weil sein Muskel lauter ist als seine Erfahrung, stürmt er dabei: Wer dem Schützling zu nahe kommt, den rennt er nieder.
  - Gegen zwei Ritter hält er stand, wo der Krieger geht. Das ist seine Weisheit.
- **Ork-Waffenmeister:** auch ein Wächter, mit der Gewandtheit des Jägers statt der Ruhe des Mönchs. Gegen zwei Ritter geht er.
- **Ork-Priester, bei Orks „Schamane“:** Er bleibt hinten bei den Seinen, heilt und segnet. Er ist der einzige Ork in der Tabelle, bei dem die Erfahrung lauter spricht als der Muskel: Er hält.
- **Ork-Schurke:** plänkelt. Er schlägt zu, weicht zurück und sucht die Flanke.
- **Ork-Zauberer, im Dungeon „Warlock“:** Er hält Abstand und wirkt aus der Ferne. Sein Muskel macht ihn trotzdem mutiger als einen menschlichen Zauberer.
- **Die erste Klasse** ist ein Zwischenschritt: Der Ork-Jäger plänkelt schon, der Ork-Mönch stürmt noch.

**Wie ein Ork dahin kommt** (Abschnitt 6.5: Ein Ork übt STR schneller und INT langsamer):
- **Krieger und Barbar:** von selbst, durch Kämpfen, die Schmiede und die Trainingspuppe.
- **Waffenmeister:** fast von selbst. Die Zielscheibe, die Hühnerfarm und die Taverne üben DEX.
- **Paladin und Priester:** mit etwas Lenkung. Der Spieler schickt ihn auf Wache, in den Tempel oder auf den Friedhof; das übt WIS.
- **Schurke, Alchemist und Zauberer:** gegen seine Natur.
  - Er muss lange in die Bibliothek, denn INT übt er nur halb so schnell.
  - Orks hassen Schreibkram (Abschnitt 6.9): Der Spieler muss ihn bei Laune halten.

##### Dieselbe Klasse, andere Rasse

Gerechnet wie oben, gegen einen Ritter.

| | STR | DEX | INT | WIS | greift an ab | geht unter | allein gegen einen Ritter | Haltung |
|---|---|---|---|---|---|---|---|---|
| Mensch-Krieger | 13 | 11 | 11 | 11 | 1 : 1,1 | 1 : 1,4 | geht (1 : 1,7) | stürmt |
| Ork-Krieger | 17 | 10 | 7 | 8 | 1 : 1,5 | 1 : 1,9 | greift an (1 : 1,1) | stürmt |
| Troll-Krieger | 22 | 8 | 5 | 9 | 1 : 2,2 | 1 : 3 | greift an (1,3 : 1) | stürmt |
| Goblin-Krieger | 8 | 16 | 10 | 6 | 1,2 : 1 | 1,1 : 1 | geht (1 : 2,7) | plänkelt |
| Dunkelelf-Krieger | 13 | 17 | 15 | 11 | 1 : 1 | 1 : 1,3 | geht (1 : 1,4) | stürmt |
| Succubus-Krieger | 16 | 17 | 14 | 14 | 1 : 1,2 | 1 : 1,5 | greift an, knapp (1 : 1,1) | stürmt |
| Mensch-Paladin | 14 | 12 | 12 | 14 | 1 : 1,1 | 1 : 1,6 | hält stand (1 : 1,5) | hält |
| Ork-Paladin | 18 | 11 | 8 | 11 | 1 : 1,5 | 1 : 2 | greift an (1 : 1) | stürmt |
| Troll-Paladin | 23 | 9 | 6 | 12 | 1 : 2,2 | 1 : 3,1 | greift an (1,5 : 1) | stürmt |
| Goblin-Paladin | 9 | 17 | 11 | 9 | 1,2 : 1 | 1 : 1 | geht (1 : 2,4) | plänkelt |
| Dunkelelf-Paladin | 14 | 18 | 16 | 14 | 1 : 1 | 1 : 1,3 | hält stand, geht fast (1 : 1,3) | hält |
| Succubus-Paladin | 17 | 18 | 15 | 17 | 1 : 1,2 | 1 : 1,6 | greift an (1 : 1) | hält |

- **Krieger:** Ork, Troll und Succubus greifen einen Ritter allein an. Mensch und Dunkelelf gehen: Sie sind zu schwach, und der Kopf rechnet nach. Der Goblin-Krieger bleibt ein Goblin: Er plänkelt und geht.
- **Paladin:** Alle sind Wächter, aber jeder auf seine Art. Ork und Troll stürmen. Mensch, Dunkelelf und Succubus halten die Linie. Der Goblin plänkelt um seinen Schützling herum.

##### Alle Klassen und ihre Rollen

| Klasse | Klassenstufe | Rolle | Grundton | |
|---|---|---|---|---|
| Krieger | 1 | Frontliner | stürmen | |
| Jäger | 1 | Attentäter | plänkeln | |
| Gelehrter | 1 | Attentäter | Abstand | zaubert (Feuerball) |
| Mönch | 1 | Unterstützer | halten | heilt |
| Barbar | 2 | Frontliner | stürmen | Raserei |
| Waffenmeister | 2 | Wächter | halten | |
| Paladin | 2 | Wächter | halten | auf der dunklen Seite: Dunkler Ritter |
| Scharfschütze | 2 | Attentäter | Abstand | schießt |
| Schurke | 2 | Attentäter | plänkeln | |
| Alchemist | 2 | Unterstützer | Abstand | wirft Tränke und Brandbomben |
| Zauberer | 2 | Attentäter | Abstand | auf der dunklen Seite: Warlock |
| Priester | 2 | Unterstützer | halten | auf der dunklen Seite: Dunkler Priester, bei Orks und Goblins: Schamane |
| Runenkrieger | 3 | Frontliner | stürmen | |
| Kriegsmagier | 3 | Frontliner | stürmen | zaubert mitten im Getümmel |
| Assassine | 3 | Attentäter | plänkeln | |
| Kleriker | 3 | Wächter | halten | Kämpfer, Heiler und Gelehrter zugleich |
| Kampfmönch | 3 | Frontliner | stürmen | mit seiner hohen DEX plänkelt er meist |
| Rattenfänger | 3 | Unterstützer | halten | lockt Bestien |
| Druide | 3 | Wächter | halten | |
| Gaukler | 3 | Attentäter | plänkeln | Trugbilder |

**Untote, Bestien und Helden:**
- **Bestien** lernen keine Klasse (Abschnitt 6.6). Ihre Stufen heben alle Attribute, die Rolle bleibt die ihrer Art.
- **Untote** lernen genau eine Klasse und behalten sie (Abschnitt 6.6). Sie kennen keine Furcht: Ihre Klasse ändert nicht, *ob* sie kämpfen, nur *gegen wen* und *wie*.
- **Die Helden** werden Voreinstellungen aus Rasse, Klassen und Ausrüstung (Abschnitt 6.5), etwa der Ritter als Mensch-Waffenmeister.
  - **Achtung:** Nach der Annahme oben hätte ein Mensch-Waffenmeister STR 14, der heutige Ritter hat 17.
  - Die Voreinstellungen brauchen also mehr Klassen, Stufen oder Ausrüstung. Das wird gemessen, wenn sie gebaut werden (Abschnitt 6.5, Schritt 7).

**Zum Ausprobieren:** Im Mut-Rechner hat jede Kreatur eine Klasse. Der Klassen-Vergleich zeigt eine Rasse in allen Klassen gegen einen Gegner.

#### Fähigkeiten der Rassen: nur eine Ideensammlung

**Nicht entschieden** (Nutzer: „nur ein Spitball“). Das wird eigens besprochen, zusammen mit allen aktiven und passiven Fähigkeiten der Rassen (Abschnitt 6.10).

**Was das Gerüst verlangt, ist nur eines:** Jede Fähigkeit wirkt über die Lage, die Schwelle oder die Rolle. Dann bleibt das System verständlich, egal wie viele Fähigkeiten es gibt. Furcht zum Beispiel hebt die Schwelle der Gegner, und Frage 1 erledigt den Rest: Sie fliehen.

Die Ideen bisher:
- **Rudel** (Orks, Goblins, Hunde): Artgenossen in der Nähe senken die Schwelle; Orks unter Orks sind zufriedener. Das passt zur Idee einer Spezialisierung auf die Horde (Abschnitt 3.9).
- **Rufe als Tabelle,** neben dem Hilferuf, der schon im Spiel ist:
  - der Kriegsschrei der Orks: stärkt die eigene Seite kurz;
  - das Gebrüll von Troll, Drache oder Dämon: macht den Gegnern Angst;
  - das Heulen der Hunde: ruft das Rudel.
- **Die Kette des Nutzers:** Wer einen Ruf hört und selbst einen hat, stimmt mit seinem eigenen ein. Die Horde rollt als Welle an. Begrenzt dadurch, dass jede Kreatur nur alle paar hundert Ticks ruft und ein Rausch sich nicht stapelt.

#### Lesbarkeit: warum tut sie das?

- **Gedanken über dem Kopf**, wenn sich eine Antwort ändert (wie heute 🆘): 💢 greift an, 😱 flieht, 🛡️ wacht, 🗡️ jagt, 😨 hat Angst.
- **Eine Warum-Zeile** im Panel der Kreatur, in Worten, zum Beispiel:
  - „Greift an: Wir sind 3 Orks wert, sie 1,5. Ich brauche 1 : 2.“
  - „Flieht: allein gegen einen Ritter (1 : 3,5).“
  - „Hält: bewacht die Imps.“
- Das ist dieselbe Art Anzeige wie die Abwägung der Wünsche im Inspektor (Abschnitt 8.5).

#### Wo es scheitern kann, und was dagegen hilft

1. **Die Schätzung trifft nicht.** Flieht ein Ork vor einem Kampf, den er gewonnen hätte, wirkt er dumm statt vorsichtig. Dagegen: die gemessenen Werte in Orks; beim Bauen eine Probe, ob die Lage den Ausgang echter Kämpfe vorhersagt.
2. **Unsichtbare Gründe.** Dagegen: nur zählen, was die Kreatur sieht; die Warum-Zeile.
3. **Kämpfe zerfasern.** Zu viel Flucht heißt, es passiert nichts: Pendeln, zwei vorsichtige Gruppen belauern sich, Helden fliehen endlos, und das Level läuft in die Zeit. Dagegen:
   - Abstand zwischen Angreifen und Abbrechen;
   - Flucht kostet Ausdauer (gibt es);
   - Ziele schieben: Die Helden wollen zum Thron, die Horde verteidigt ihr Dungeon.
   - Offene Regelfrage für später: Was tut ein Held, der flieht? Zurück zu seiner Gruppe, oder verlässt er das Dungeon und gilt als vertrieben?
4. **Zu viel Mechanik.** Dagegen: Jede Stimme ist ein Satz, und alles wirkt über zwei Zahlen (Lage und Schwelle).
5. **Fluchtlawinen zu heftig.** Dagegen: Weisheit; messen.

#### Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen (`tools/autoplay.js`: Ausgang der Level, tote Imps, wie oft welche Art flieht).

1. **Die vier Attribute als Zahlen für jede Art** (Abschnitt 6.5, Schritt 1). Die Zahlen stehen oben („Die Attribute jeder Art“); der Nutzer hat sie am 5.12.2026 angenommen. Ändert am Spiel noch nichts.
2. **Lage und Schwelle** statt „Moral unter 40“, für beide Seiten; Warum-Zeile und Gedanken; die Prüfsteine als Tests.
3. **Die Rollen:** der Wächter neu; Frontliner, Attentäter und Unterstützer an ihren Platz. Das ist Schritt 2 des Kampf-Ökosystems (Abschnitt 7.9). Die Rolle kommt zuerst aus der Art, mit den Klassen (Abschnitt 6.5, Schritt 4) aus der Klasse.
4. **Die Fähigkeiten der Rassen**, nach einem eigenen Gespräch.

### 7.9 Das Kampf-Ökosystem: Hilferuf und Rollen

„Der Schutz sollte diegetisch sein … Eine Kreatur, die angegriffen wird, ruft immer nach Hilfe. Bestimmte Klassen fokussieren Gegner, die um Hilfe Rufende angreifen. Das Kampfverhalten aller Klassen sollte unterschiedlich sein: Frontkämpfer, Assassinen, die Supporter oder Backliner fokussieren, Supporter, die heilen und unterstützen. Dass Imps beschützt werden, sollte ein natürlicher Teil dieses Ökosystems sein.“ *(Nutzer, 5.12.2026, auf die Frage, wie Imps vor schnellen Helden geschützt werden; Abschnitt 12.2, „Imps an der Gefahrengrenze“)*

**Was es heute gibt:**
- **Drei Kampfstile** (`style` je Art, `pickFightTarget` in `game/03-combat.js`):
  - Kämpfer nehmen den nächsten Gegner. Ein Gegner, den schon Kameraden bedrängen, zählt weniger, so verteilt sich ein Team.
  - Assassinen nehmen den, der viel austeilt und wenig Leben hat.
  - Unterstützer nehmen den, der gerade einen Verbündeten bedrängt.
- **Ein erster Ruf:** Wer einen Verbündeten angreift, fällt Kreaturen in 16 Feldern auf, einem Freund in 24 (`noticesFoe`).
- **Heiler** (Paladin, Dryade, Fee, Einhorn, Engel) heilen Verbündete in der Nähe.

**Was fehlt:** Der Ruf macht den Angreifer nur sichtbar. Ob jemand kommt, hängt davon ab, ob er der nächste Gegner ist. Ein Dieb, der einen Imp jagt, ist das selten, und er läuft schneller als jeder Retter.

**Der Plan in Schritten:**
1. **Der Hilferuf:**
   - Wer getroffen wird oder flieht, ruft. Verbündete in Hörweite hören den Ruf.
   - Der Angreifer gilt eine Weile als „Angreifer eines Rufenden“.
   - Wie stark eine Kreatur darauf antwortet, hängt von ihrem Stil ab: Kämpfer stark, Unterstützer etwas, Assassinen nicht.
   - Nur wenige antworten auf einen Ruf, damit nicht das ganze Dungeon zu jedem Kratzer rennt.
   - Dieselbe Regel gilt für die Helden: Was die eine Seite kann, kann die andere.
   - Alle Zahlen stehen in `TUNING.help` (`game/13b-desires.js`).
2. **Die Rollen:**
   - Frontkämpfer stellen sich vor die Rufenden und halten die Gegner.
   - Assassinen suchen die hinteren Reihen: Schützen, Zauberer, Heiler.
   - Unterstützer heilen und stärken und halten Abstand.
   - Aus den drei Stilen werden so die Rollen der Klassen (Abschnitt 6.5): Krieger und Barbar vorne, Schurke und Jäger als Assassinen, Priester und Mönch als Unterstützer.
   - *Weitergedacht im Entwurf Abschnitt 7.8 (5.12.2026):* wer kämpft und wer flieht (Lage gegen Schwelle), die Werte als Stimmen, der Wächter als vierte Rolle, Kriegsschrei und Gebrüll.
3. **Die Flucht zur Hilfe:** Ein Imp, der ruft, flieht zu dem, der antwortet, statt nur weg. *(versucht und verworfen, siehe „Stand“)*
4. **Messen** mit dem Computer-Spieler (tote Imps, Ausgang der Level) und mit den Zahlen einstellen.

**Stand am 5.12.2026: Schritt 1 ist im Spiel.**
- **Der Hilferuf** (`helpCall`, `pickFightTarget` in `game/03-combat.js`, die Zahlen in `TUNING.help`):
  - Wer getroffen wird (auch bei einem Fehlschlag) oder flieht, ruft. Über ihm steht kurz 🆘.
  - Seine Seite hört den Ruf 12 Felder weit, 40 Ticks lang. Der Ruf wird mit dem Level gespeichert.
  - Kämpfer gehen für den Angreifer eines Rufenden 12 Felder weiter als für ihren nächsten Gegner, Unterstützer 6, Assassinen gar nicht.
  - Höchstens drei nehmen denselben Angreifer, die anderen bleiben bei ihren Gegnern.
  - **Ein Held antwortet so stark, wie seine Burg koordiniert ist.** Die Persönlichkeiten der Burg in `keep.js` hatten die Zahl `coordination` schon, nur las sie bisher niemand: das panische Dorf 0,15, das vorsichtige 0,5, das gedrillte Lager 0,9.
- **Gemessen** (36 Orte von Alpha bis Zeta; Sieg, Niederlage, Zeitablauf; tote Imps):

  | | Angriff | Verteidigung |
  |---|---|---|
  | ohne Ruf | 27-7-2, 120 | 21-5-10, 136 |
  | Helden antworten voll | 24-8-4, 111 | 17-8-11, 141 |
  | Helden antworten nicht | 27-6-3, 118 | 16-6-14, 145 |
  | **Helden nach Koordination** (im Spiel) | **27-7-2, 112** | **19-7-10, 121** |

  - Antworteten die Helden voll, fielen die Helden vorsichtiger Burgen gemeinsam über den Lord her. Drei Orte gingen in beiden Spielweisen verloren.
  - Ein einzelner Ort kippt bei jeder kleinen Änderung. In Gamma Stonelookout zum Beispiel fallen bei Tick 989 drei Helden über den Lord her, der allein am Thron steht. Keiner von ihnen hat einen Ruf gehört. Das ist die frühe Phase (2.3g), nicht der Ruf.
- **Was der Ruf für die Imps tut: wenig.** Eine Sonde hat den Moment vor jedem Imp-Tod festgehalten (109 Tode, Angriff, Helden voll):
  - 93 Imps waren auf der Flucht, meist vor einem Barbaren, Dieb oder einer Kitsune.
  - Bei 91 stand kein freier eigener Kämpfer in 12 Feldern: 42 Mal war gar keiner da, sonst kämpften alle schon selbst.
  - Der Ruf findet dann niemanden, der kommen kann. Schritt 2 muss also Kämpfer dorthin bringen, wo die Imps arbeiten, oder die Jäger aufhalten, bevor sie die Imps erreichen.
- **Schritt 3, die Flucht zur Hilfe: versucht und verworfen.**
  - So war sie gebaut: Ein fliehender Imp lief zu einem eigenen Kämpfer in 12 Feldern, der seinen Verfolger schon aufgenommen hatte, auf einem Weg, der dem Verfolger fernblieb. Neben dem Retter wartete er den Kampf ab.
  - Gemessen (Angriff, 36 Orte): 135 tote Imps statt 112, 25-7-4 statt 27-7-2. Die Imps liefen mitten ins Getümmel.
  - Schon früher hatte die Flucht zu den eigenen Kämpfern nichts gebracht (Abschnitt 12.2, „Imps an der Gefahrengrenze“). Der Schutz muss von den Kämpfern kommen (Schritt 2), nicht vom Weg der Imps.

## 8. Wie Kreaturen entscheiden

Kreaturen führen keine Aufgabenliste ab: Sie haben Wünsche. Dieses Kapitel beschreibt zuerst die Idee (Bedürfnisse, Wahrnehmung, Neubewertung, Bindungen), dann, wie der Code sie heute umsetzt (das Gerüst der Wünsche, `game/13b-desires.js`). Was eine Art mag und welche Arbeit sie gern tut, steht in Abschnitt 6.9; wie sie im Kampf entscheidet, in Abschnitt 7.8.

### 8.1 Bedürfnisse und Wünsche

#### Die Kette

> **Bedürfnis → Wunsch → Objekt**

Ein niedriger Wert erzeugt einen Wunsch. Welchen, hängt von der Art ab. Und **jeder Wunsch kann über mehrere Objekte befriedigt werden**.

| Bedürfnis | mögliche Wünsche |
|---|---|
| Hunger | essen |
| Energie | schlafen |
| Zufriedenheit | Unterhaltung **oder** essen **oder** schlafen **oder** arbeiten **oder** … |
| Bezahlung | Lohn holen |

Ein Ork frisst aus Vergnügen. Ein Warlock isst, um sich zu heilen. Eine wütende Kreatur stopft im Fressanfall Hühner in sich hinein oder legt sich aus Trotz in ihr Lair statt zu arbeiten.

**Das System muss offen genug sein, jedes Objekt sinnvoll mit jedem Bedürfnis zu verknüpfen — je nach Kreatur.**

Wünsche entstehen nur in der **Freizeit**. Wer arbeitet, hat keine.

#### Zwei Zustände: Arbeit oder Freizeit

Es gibt genau zwei Zustände. Sie schließen sich aus.

| Zustand | Wer entscheidet | Bedürfnisse |
|---|---|---|
| **Arbeit** | der Raum | kann sich nicht darum kümmern |
| **Freizeit** | die Kreatur selbst | kümmert sich selbst |

Eine arbeitende Kreatur kann sich **nicht** um ihre Bedürfnisse kümmern. Sie meldet nur, wenn ein Schwellenwert unterschritten wird — den Rest entscheidet der Raum.

*Heute:* Die Stelle `needs` prüft Hunger und Schlaf auch bei der Arbeit, handelt dort aber nur, wenn es sein muss (Dringlichkeit 1, *Wollen und Müssen* in Abschnitt 8.5); dann verlässt die Kreatur die Arbeit. Das Wollen wiegt nur in der freien Zeit mit.

#### Gelegenheiten

In der **Freizeit** prüft eine Kreatur beiläufig, was sie sieht — mechanisch identisch zum Aufheben von Waffen oder zum Untersuchen in der Bibliothek:

| Wer sieht was | Frage an sich selbst |
|---|---|
| Bibliothekar sieht Huhn | „Habe ich das schon abgehakt?" |
| Kreatur in Freizeit sieht Huhn | „Habe ich genug Hunger, dass es sich lohnt?" |
| Ork sieht Schwert | „Ist das besser als meins?" |

Wer ausgeschlafen zur Arbeit unterwegs ist und an einem gedeckten Tisch vorbeikommt, frühstückt — auch ohne kritischen Hunger. Das verhindert, dass er kurz darauf erneut entlassen wird. *(Heute die Mahlzeit in der freien Zeit, 80 × Dringlichkeit − Weg; Hühner sind dabei bewusst ausgenommen, weil halb satte Esser die Hühnerfarm zu schnell leerten.)*

Eine **arbeitende** Kreatur läuft vorbei. Sie hat einen Auftrag.

### 8.2 Wahrnehmung

| Wissen | Verfügbarkeit |
|---|---|
| **Wo Räume liegen** | gesehen oder erzählt: Die Horde kennt die Räume, die sie in 10 Feldern um sich gesehen oder beim Plaudern erfahren hat (`TUNING.memory`, seit Dezember 2026; davor kannte jeder jeden Raum). Imps kennen das ganze Dungeon. |
| **Was in Räumen ist** | nur durch Hinsehen |
| **Lose Objekte** | Sichtradius, gekoppelt an Geschicklichkeit |

#### Der Wurf fällt im Moment der Entscheidung

Wahrnehmung ist **kein Scan**. Es wird nicht jeden Tick für jedes sichtbare Objekt gewürfelt — das wären viele Operationen für wenig Ertrag.

> **Standard: Die Kreatur sieht alles in Reichweite.**
> Gewürfelt wird erst, wenn eine Gelegenheit tatsächlich auslösen *würde*.

Ein Wurf pro echter Gelegenheit. Misslingt er, wird **dieses eine Objekt** für **diese eine Kreatur** kurz als übersehen vermerkt; nach Ablauf des Cooldowns ist es wieder im Spiel. Die Chance zu scheitern ist gering und hängt an der Geschicklichkeit. *(Im Spiel: `overlooks` in `game/13-creature-ai.js`, 24 % − 0,6 × Geschick, mindestens 3 %; übersehen für 25 bis 60 Ticks. Es gilt für Ideen der Forscher, Freizeitangebote und herumliegende Ausrüstung.)*

**Nur für unaufgeforderte Gelegenheiten.** Was die Kreatur aktiv verfolgt, kann sie nie übersehen — ein hungriger Ork, der vor seinem Huhn steht und es nicht bemerkt, wirkt nicht eigenwillig, sondern kaputt.

Daraus entstehen die gewünschten Quirks:

| Beobachtung | Bedeutung |
|---|---|
| Ork geht an der Waffenkammer vorbei, ohne zuzugreifen | hatte gerade anderes im Sinn |
| Kreatur in Freizeit läuft am Buch vorbei | hat es nicht bemerkt |
| Bibliothekar passiert das Wasser ohne Geistesblitz | die Brücke bleibt noch unerforscht |

**Kritische Bedürfnisse reichen weiter.** Wer verhungert, sucht gezielt statt beiläufig.

**Leere Räume werden gemerkt.** Findet eine Kreatur in Hühnerfarm 1 nichts, streicht sie diese kurz und geht zu Farm 2.

**Später im Kampf:** Dieselbe Geschicklichkeit steuert automatisch **Verstecken** und **Entdecken versteckter Feinde**. Kein neues System nötig.

### 8.3 Neubewertung unterwegs

Ein Weg ist kein Versprechen: Ändert sich unterwegs etwas, entscheidet die Kreatur neu. **Diegetisch:** Die Kreatur sieht erst vor Ort, dass die Wand weg ist.

**Bei Feindkontakt entscheidet der Raum:**

| Situation | Verhalten |
|---|---|
| in Wachposten angestellt | greift an |
| in zivilem Raum angestellt | wird entlassen, entscheidet selbst |
| in Freizeit | entscheidet selbst |

**Imps fliehen immer** und merken sich, wo (*Wahrnehmung und Gedächtnis* in Abschnitt 8.5). Wie eine Kreatur selbst entscheidet, ob sie kämpft: Abschnitt 7.8.

### 8.4 Freundschaften und Rivalitäten

Kreaturen führen `c.bonds` (Wert −100 bis 100 je anderer Kreatur). Plaudern stärkt (+8, gleiche Art +11), Streit schwächt (−12), Plaudern mit einer ungeliebten Art (`DISLIKES`) schwächt (−6); ab +30 Freunde, ab −30 Rivalen (Meldung im Log), ohne Gesellschaft verblassen Bindungen langsam. Freunde werden bevorzugt als Gesprächspartner gewählt und besucht (`following`, Marotte „follow“), Rivalen meiden das Plaudern und streiten eher. Fällt ein Freund, trauert der andere (Marotte „grief“, Zufriedenheit −20, Groll gegen den Mörder); Freunde im Kampf werden aus größerer Entfernung bemerkt. Der Inspektor zeigt Freunde und Rivalen. `tickAntics` ist die Stelle dafür.

### 8.5 Die Wünsche im Code

Seit Dezember 2026 (Code-Review, Stufe 6; Abschnitt 13.2) entscheiden Kreaturen über ein gemeinsames Gerüst, das man verstellen kann, ohne Code umzuschreiben. Code: `game/13b-desires.js`, alle Zahlen in der Tabelle `TUNING`.

#### Die Idee in drei Sätzen

1. Eine Kreatur hat **Bedürfnisse** (Hunger, Schlaf, Antrieb, Langeweile, Wunden, ausstehender Lohn …). Jedes Bedürfnis macht aus einem Wert der Kreatur eine **Dringlichkeit** zwischen 0 und 1, über eine **Kurve**.
2. Eine Kreatur kennt **Taten** (essen, schlafen, Arena, Schmiede, Freizeit …). Jede Tat gehört zu einem Bedürfnis und hat ein **Gewicht**. Ihre Punktzahl ist *Gewicht × Dringlichkeit*.
3. An einer **Entscheidungsstelle** probiert die Kreatur die Taten von der höchsten Punktzahl abwärts; die erste, die geht, wird gemacht (gibt es kein Futter, keinen freien Podest …, kommt die nächste dran). Punktzahl 0 wird nie probiert.

#### Was man verstellen kann

| Stellschraube | Wo | Beispiel |
|---|---|---|
| Kurve eines Bedürfnisses | `TUNING.needs.hunger.curve` | `[[0,1],[0.45,1],[0.7,0],[1,0]]` (der Standard): über 70 % satt egal, darunter immer lieber, ab 45 % muss sie essen |
| Gewicht einer Tat | `TUNING.deeds.arena.weight` | `85` statt `80` |
| Für wen eine Tat gilt | `TUNING.deeds.research.only` | `['warlock']` |
| Reihenfolge an einer Stelle (bei gleicher Punktzahl) | `TUNING.points.free` | Liste der Taten |
| Wie eine Stelle abwägt | `TUNING.measures.free` | `{ mode:'best', dist:2 }`: der Weg zählt doppelt |
| Eine Art anders | `TUNING.kinds.ork` | `{ deeds:{ arena:1.5 }, needs:{ hunger:{ curve:[[0,1],[1,0]] } } }`: Faktor auf ein Gewicht, eigene Kurve |

Beim Einführen jeder Stelle waren die **Standardwerte die alten Regeln** (Hunger und Schlaf als Schwellen `HUNGER_SEEK_THRESHOLD`, `ENERGY_SEEK_THRESHOLD`, die freie Zeit in fester Reihenfolge, Lohn, Eigenleben und Helden wie zuvor); `tools/golden.js` hat jedes Mal bestätigt, dass das Spiel damit Bit für Bit gleich lief. Erst danach wurde gezielt etwas verändert (Essen nach Weg, Gedächtnis, freie Zeit nach Weg, Langeweile).

#### Drei Arten zu entscheiden

- **Der Reihe nach** (`needs`, `wage`, `hero`): die Taten nach Punktzahl probieren, die erste, die geht, wird gemacht.
- **Das Beste mit Weg** (`TUNING.measures[stelle]` mit `mode:'best'`): jede Tat, die ein Ziel findet, bekommt *Gewicht × Dringlichkeit − `dist` × Weg in Feldern − `crowd` × andere schon dort*; die beste wird gemacht. So wählen die **Imps** ihre Arbeit (`imp`: Weg 1, bei Aufträgen des Spielers nur so weit, dass sie einen Punkt über dem Verstärken bleiben, Gedränge 15 im Umkreis 4), hungrige Kreaturen ihr **Essen** (`food`: gedeckter Tisch 80, Huhn 50, Aas 20, Weg 1 Punkt je Feld) und die Horde ihre **freie Zeit** (`free`: Weg 1 Punkt je Feld; eine Freizeit nebenan schlägt so eine Arena am anderen Ende des Dungeons). Solche Taten bestehen aus zwei Teilen in `MEASURED`: `find` (Ziel und Weg suchen) und `start` (beginnen). `maxWay` einer Tat (`TUNING.deeds[id].maxWay`) begrenzt, wie viele Felder ihres Wegs zählen; bei den Aufträgen des Spielers an die Imps Graben 35 und Bauen und Brücke 29 Felder (`IMP_ORDER_FLOOR` in game/17-imps.js: ein Auftrag ist so mindestens 23 wert, einen Punkt mehr als das Verstärken). So schlägt ein Auftrag aus jeder Entfernung die Wand nebenan (Verstärken 22), aber sonst nichts: nahe Arbeit geht vor wie zuvor, und die eigene Arbeit der Imps (Gefangene, Gold, Erobern, Diamantfeld, Leichen, Gegenstände) geht weiter nach ihrem ganzen Weg. Zum Auftrag gehört auch, was das Graben freilegt: Gold und Erz aus einer Ader oder einem Diamantfeld (dazu, was ein Imp fallen lässt und was die Hand hinlegt; das eigene Gold, `t.ownPile`) holen die Imps von überall, wo es liegt, und es zählt wie ein Auftrag (`goldOwn` 37 Felder, `oreOwn` 25). Anderes Gold holen sie nur in der Nähe des eigenen Gebiets (`nearHome`: höchstens drei Felder Höhle zwischen ihm und dem eigenen Boden). Vorher blieb ausgegrabenes Gold jenseits einer breiteren Höhle für immer liegen: In Gamma Moormarket lagen 60 Einheiten hinter Fluss und Höhle, und die Kasse stand 4000 Ticks lang bei 4 (Dezember 2026, Abschnitt 12.2). Vorher wartete ein Tunnel zu einem fernen Boss für immer (Dezember 2026, Zwergenpforte in Iota: Graben −1 mit 59 Feldern Weg, Verstärken 22 direkt daneben). Mit einer Grenze von 24 Feldern auf allen Arbeiten holten Imps auch Gefangene und Gold aus 80 Feldern Entfernung, und in Gamma Stonelookout tötete der schlafende Drache dort 34 von ihnen nacheinander; mit 24 Feldern nur auf den Aufträgen (ein Auftrag mindestens 34 wert) eroberten sie den Eingang später, weil ein ferner Auftrag auch das Erobern nebenan schlug (Abschnitt 12.2).
- **Das Los** (`mode:'lottery'`, das **Eigenleben**: Umschauen, Gähnen, Plaudern, Streiten, Folgen …): mit der Wahrscheinlichkeit `chance` je Tick wird überhaupt gelost, dann eine Tat, jede so wahrscheinlich wie ihre Punktzahl. `boost` hebt die Wahrscheinlichkeit mit einem Bedürfnis: *chance × (1 + factor × Dringlichkeit)*, Standard Langeweile × 3. Die Taten sind die Einträge von `ANTICS` (game/13-creature-ai.js) mit ihren Gewichten und Arten; `TUNING.kinds.ork={ deeds:{ quarrel:2 } }` macht Orks doppelt so streitlustig.

#### Wollen und Müssen (weiche Kurven)

Hunger und Schlaf haben weiche Kurven: unter 70 % satt (65 % ausgeruht) steigt die Dringlichkeit von 0 an, an der Schwelle (`HUNGER_SEEK_THRESHOLD` 45, `ENERGY_SEEK_THRESHOLD` 40) ist sie 1.

- **Müssen:** Die Stelle `needs` handelt nur bei Dringlichkeit 1 (`TUNING.measures.needs.minUrgency`). Erst dann unterbricht Hunger oder Müdigkeit die Arbeit, wie bisher (`tools/golden.js`: Bit für Bit gleich).
- **Wollen:** Davor wiegt der Wunsch in der freien Zeit mit, das Beste mit Weg: `meal` (ein gedeckter Tisch, 80 × Dringlichkeit − Weg) und `rest` (ein Nickerchen im eigenen Bett, 60 × Dringlichkeit − Weg). Wer fast hungrig an einem gedeckten Tisch vorbeikommt, isst; wer müde wird und nah am Bett ist, legt sich hin, bevor er muss. Hühner (`chicken`) sind bewusst nicht dabei: halb satte Esser leerten die Hühnerfarm schneller (wer es will: `point.free=…,chicken`).

Gemessen (Dezember 2026, drei Welten × Testszene und Stadt, je 2000 Ticks): der Anteil „muss schlafen“ sinkt von 12,1 % auf 9,6 % (200 Nickerchen), 12 Mahlzeiten nebenbei; der Hunger bleibt gleich (12,3 % → 12,5 % „muss essen“), weil gedeckte Tische selten frei herumstehen.

#### Langeweile

`TUNING.needs.boredom`: `c.idle` zählt die Ticks, die eine Kreatur der Horde untätig herumsteht (in `tickWarlock`, wenn die freie Zeit nichts findet); jede getane Tat (außer dem Eigenleben) setzt ihn zurück. Nach 20 Ticks steigt die Dringlichkeit, nach `BORED_TICKS` (200) ist sie 1. Was sie bewirkt:

- **Umherstreifen** (`stroll`, Gewicht 25, in der freien Zeit): zu einem bekannten Raum (oder irgendwohin auf eigenem Grund) gehen und schauen, was dort los ist. Dabei lernt die Kreatur Räume kennen.
- Mehr **Eigenleben** (`boost` der Stelle `antics`).

Gemessen (Dezember 2026, Testszenen, je 1500 Ticks), alte Regeln → neue: untätig 32,8 % → 20,0 %, Umherstreifen 0 → 12 %, Freizeit 26,8 % → 31,2 %, Eigenleben 4,1 % → 1,8 % (wer streift, plaudert nicht), Essen 4,4 % → 2,1 %. Niemand hungert sich mehr bis 0 herunter (niedrigster Hunger am Ende 29 statt 0): wer umherstreift, findet Tavernen und Hühnerfarmen. Die Untätigen waren danach vor allem Arten ohne Freizeitvorlieben: dafür siehe *Die Untoten, der Dämon und der Drache*.

#### Die Untoten, der Dämon und der Drache

Wer keine Freizeitvorlieben hatte (`LEISURE_PREFS`), stand herum oder streifte gelangweilt umher. Das betraf die Untoten, die nichts empfinden (keine Zufriedenheit, also keine Freizeit), und den Dämon und den Drachen, die nicht arbeiten (`noWork`).

- **Die Untoten gehören auf den Friedhof** (`game/14-leisure.js`):
  - **Grabesruhe** (`mend`, Bedürfnis `wounds`, Gewicht 65): eine verwundete Untote geht auf den Friedhof und bleibt dort, bis sie heil ist. Der Boden der Toten heilt jede Untote der Horde, die auf ihm steht, um 1 Leben alle `MEND_EVERY` (5) Ticks. Untote heilen sonst nirgends (sie schlafen nicht und haben keine Freizeit, also kein Badehaus).
  - **Totenwache** (`vigil`, Gewicht 35): eine freie Untote stellt sich für 50–90 Ticks neben ein Grab, eines mit einem Toten darin zuerst. Ein Grab, neben dem eine Untote steht, altert schneller (`VIGIL_STIR`: doppelt so schnell), seine Toten steigen also eher als Ghule heraus (wie bisher höchstens einer je zwei Gräber, drei höchstens).
  - Beides hängt daran, wo die Untote steht, nicht an der Tat: eine besessene Untote heilt und weckt die Toten genauso.
- **Der Dämon** wärmt sich an der Lava des Dungeons (neue Freizeit `baskLava`, ein Feld des eigenen Bodens neben Lava: dasselbe, was ihn gerufen hat). Er mag außerdem die Arena, den Tempel und die Taverne.
- **Der Drache** ruht auf dem Goldhort (neue Freizeit `hoard`, im Thronsaal, solange dort Gold liegt). Er liest auch gern (Abschnitt 6.6) und sieht Kämpfen zu.

Gemessen in der Stadt (`town`, drei Welten, je 2000 Ticks), Anteil der Zeit untätig und umherstreifend, vorher → nachher:

| Art | untätig | streift umher | was sie jetzt tut |
|---|---|---|---|
| Banshee | 44 % → 5 % | 50 % → 2 % | Totenwache 91 % |
| Dämon | 35 % → 3 % | 30 % → 0 % | Freizeit 94 % (mit dem Weg dorthin) |
| Zombie | 29 % → 1 % | 18 % → 0 % | Totenwache 90 % |
| Skelett | 25 % → 8 % | 21 % → 6 % | Totenwache 68 % |
| Ghul | 25 % → 2 % | 19 % → 0 % | Totenwache 95 % |
| Vampir | 24 % → 8 % | 21 % → 6 % | Totenwache 60 %, Wache am Posten 18 % |

Die Stadt hat für Untote kaum Arbeit; in einem Dungeon mit Schmiede und Schmelze, in denen etwas zu tun ist, gehen sie zuerst dorthin (Schmiede 60, Schmelze 50 gegen Totenwache 35). Untote, auf 30 % ihres Lebens gesetzt, waren in drei Welten nach 84 bis 1979 Ticks wieder heil (je nachdem, wie weit der Friedhof war und was sie vorher taten); in jeder Welt stieg aus vier Gräbern ein weiterer Ghul (mehr erlaubt die Grenze bei vier Gräbern nicht).

#### Die Bestien

Fliegen, Käfer, Höllenhunde, Echsen, Spinnen und die Dämonenbrut zogen fest verdrahtet umher (ein paar Felder irgendwohin, `pickWanderTarget`). Jetzt entscheidet die Stelle `beast`, sobald eine Bestie keinen Weg mehr vor sich hat, und die Arten tun, was ihre Beschreibung sagt (`game/02-species.js`; der Code in `game/13-creature-ai.js`, *The beasts' own ways*):

- **Die Spinne jagt Fliegen** (`hunt`, Bedürfnis Hunger, Gewicht 60, nur Spinnen): Möchte sie etwas essen, pirscht sie sich an eine Fliege des Dungeons heran (höchstens 12 Felder weit; keine, die schon eine andere Spinne jagt, keine in der Hand, keine besessene). Steht sie daneben, fängt sie sie mit 50 % je Versuch; eine Fliege macht sie um 35 satter. Nach 90 Ticks gibt sie auf. Muss sie essen, steht die Jagd auch an der Stelle `food` (zwischen gedecktem Tisch 80 und Huhn 50). Gefressene Fliegen kommen wie bisher durch den Eingang nach.
- **Die Spinne lauert im Dunkeln** (`lurk`, nur Spinnen): Satt sucht sie sich eine dunkle Ecke und lauert dort 40–90 Ticks. Eine dunkle Ecke ist ein Feld des eigenen Gangs außerhalb der Räume, mit Wand auf einer waagrechten und einer senkrechten Seite, also eine Ecke oder ein Sackgassenende, höchstens 10 Felder weit.
- **Heimischer Grund** (`home`, Echse und Brut): Die Echse geht ans Wasser („liebt feuchte Gänge“), die Brut an die Lava („vom Feuer der Lava gerufen“), jeweils auf ein Feld 3 bis 8 Felder weiter.
- **Zum Rudel** (`pack`, nur Brut): Ist die nächste ihrer Art mehr als 4 Felder fort, geht sie zu ihr („kommt im Rudel“).
- **Umherziehen** (`roam`) bleibt für alle das Letzte, was geht. Fliegen, Käfer und Höllenhunde haben bisher nur das.
- Nur der **Höllenhund** lenkt Arbeiter ab. Vorher taten das alle Bestien, die sein Gehirn teilten (Echse, Spinne, Brut), samt der Meldung „vom Höllenhund abgelenkt“.
- **Gedeckte Tische sind für die Horde**: Eine Mahlzeit in der Taverne nimmt nur, wer Zufriedenheit kennt, also nicht Bestien und Untote. Echsen fressen Hühner, Spinnen Fliegen.

Gemessen in `scene` und `town` (drei Welten, je 2000 Ticks; dazu vier Brut, sechs Fliegen und ein Becken Wasser und eines Lava am Gang), vorher → nachher:

| | vorher | nachher |
|---|---|---|
| Spinne | zieht 63 % der Zeit umher | lauert 83 % (mit dem Weg in die Ecke), jagt 2 % |
| gefangene Fliegen | 0 | 29 von 36 |
| Echse neben Wasser | 9 % der Zeit | 65 % |
| Brut: Abstand zur nächsten | 9,7 Felder | 4,3 Felder |
| Bestien an gedeckten Tischen | 60 Ticks | 0 |

Die Brut steht in dieser Messung ein Fünftel der Zeit herum und sucht einen Schlafplatz: Der Schlafsaal war für die vier zusätzlichen voll (vorher genauso).

#### Räume bieten an

`ROOM_OFFERS` sagt, welche Taten ein Raum möglich macht: Taverne → Mahlzeit, Hühnerfarm → Huhn, Schlafsaal → Schlaf, Bibliothek → Idee aufschreiben und Forschen, Friedhof → Grabesruhe und Totenwache, Arena, Schmiede, Schmelze, Trainingskammer und Wachposten → ihre Taten. Daraus ergibt sich, was eine Kreatur kennen muss, um eine Tat zu wählen, und woher das Essen kommt. Ein neuer Raum, der ein Bedürfnis stillt: ein Eintrag hier und seine Tat.

#### Wahrnehmung und Gedächtnis

`TUNING.memory`: Kreaturen der Horde kennen nur Räume, die sie gesehen haben (`radius` Felder um sich, alle `every` Ticks) oder von denen ihnen beim Plaudern erzählt wurde (`share`). Essen (Tische, Hühner), Betten und die Taten der freien Zeit zählen nur bekannte Räume; in der Abwägung steht dann „kein Raum bekannt“. Wer hungrig oder müde ist und keinen passenden Raum kennt, geht **erkunden** (Bedürfnis `lost`, Tat `explore`, Weite `explore` Felder). Imps kennen das ganze Dungeon (sie arbeiten die Markierungen des Spielers ab), Helden haben ihre eigenen Wege. `on:false` = alle kennen alles (wie früher). Das Gedächtnis wird mitgespeichert (`c.mem.rooms`).

Gemessen (Dezember 2026, Testszenen, je 2000 Ticks): Gedächtnis an gegen aus verändert die Zeitanteile nur wenig (Freizeit 28,6 % gegen 26,8 %, Kampf 6,0 % gegen 8,7 %); niemand verhungert. Ein kleinerer `radius` macht Erkunden und Weitersagen wichtiger.

**Wo ein Imp floh** (`TUNING.danger`, seit Dezember 2026): Flieht ein Imp vor einem Feind (`tickCombat`), merkt er sich die Stelle (`rememberScare`, die letzten `keep` Stellen; eine neue Stelle nah an einer bekannten verschiebt diese). Eine Arbeit, deren Ziel höchstens `radius` Felder von einer solchen Stelle liegt oder deren Weg so nah und näher, als der Imp steht, an ihr vorbeiführt, zählt `weight` Punkte weniger, bis der Schreck `ticks` alt ist (`danger:true` im Maß `imp`). Andere Arbeit geht so vor; gibt es keine, geht er trotzdem hin. In der Abwägung steht dann „fürchtet sich dort“. Das Abliefern einer Last und die festen Arbeiten (Kochen, Füttern) wägt der Imp nicht ab, für sie gilt es nicht. Vorher ging ein Imp, sobald kein Feind mehr in 5 Feldern stand, an dieselbe Arbeit zurück, floh wieder und starb oft dort (Zeta Bearfarm). Gemessen über 36 und 39 Orte (Angriff): ein Drittel weniger Fluchten, 5 bis 10 % weniger tote Imps; längere oder weitere Angst war nicht messbar besser (Abschnitt 12.2).

#### Entscheidungsstellen heute

- **`needs`** (jede wache Kreatur mit Hunger oder Schlaf, `tickCreatureNeeds`, auch bei der Arbeit): essen, schlafen, erkunden, nur was sein muss (`minUrgency`). Danach **`antics`**, das Eigenleben (das Los), danach das Gehirn der Art.
- **`wage`** (die Horde mit ausstehendem Lohn, `tickWarlock`): zur Schatzkammer, den Lohn holen (die Kasse wird nach einem leeren Versuch erst nach 30–60 Ticks wieder gefragt).
- **`free`** (die Horde, wenn nichts anderes sie hält, `tickWarlock`): Idee aufschreiben, forschen (nur Warlocks), Arena, Ausrüstung holen, Grabesruhe (nur Untote), Schmiede, Schmelze, Üben und Wachen, Totenwache (nur Untote), Freizeit, Mahlzeit, Ausruhen, Umherstreifen; das Beste mit Weg.
- **`hero`** (ein Held ohne Weg vor sich, `tickHero`): eine Wurzel bewachen, einen Posten halten, kundschaften, zum Banner marschieren.
- **`food`** (wer essen will, `nudgeEat`): gedeckter Tisch (nur wer Zufriedenheit kennt, also die Horde, nicht Bestien und Untote), Huhn, eine Fliege (nur Spinnen), Aas, das Beste mit Weg.
- **`beast`** (eine Bestie ohne Weg vor sich: Fliege, Käfer, Höllenhund, Echse, Spinne, Brut; `tickFly`, `tickBeetle`, `tickHound`): Fliegen jagen (nur Spinnen, die etwas essen möchten), zum Rudel (nur Brut), heimischer Grund (Echse am Wasser, Brut an der Lava), lauern (nur Spinnen), umherziehen; der Reihe nach.
- **`imp`** (ein Imp ohne Arbeit, `chooseImpJob`): die Jobs aus `IMP_JOBS`, das Beste mit Weg und Gedränge.

#### Messen statt raten

```
node tools/tune.js deed.leisure=95 ork.arena=1.5
node tools/tune.js need.hunger=0:1,0.7:1,0.75:0,1:0
node tools/tune.js ork.need.hunger=0:1,0.8:0,1:0
node tools/tune.js memory.on=false memory.radius=6
node tools/tune.js measure.free.dist=2 need.boredom=0:1,0.8:0,1:0
node tools/tune.js measure.free.mode=first deed.stroll=0 measure.antics.boost.factor=0
WORLD=Testwelt,Nordmark,Aschental TICKS=2000 node tools/tune.js point.free=idea,research,arena,gear,forge,smelter,drill,leisure,stroll
```

(Die vorletzte Zeile spielt die freie Zeit wie vor Dezember 2026: der Reihe nach, ohne Langeweile; die letzte ohne Mahlzeit und Ausruhen, in drei Welten.)

Über ganze Level misst der Rechner-Spieler mit geänderten Zahlen: `CAMPAIGN=1 TUNE=danger.weight=0 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3` spielt die 36 Orte des Level-Satzes ohne die Angst der Imps (`TUNE=` nimmt Pfade in `TUNING`, durch Kommas getrennt).

Spielt feste Szenen einmal mit den Standardwerten und einmal mit den Änderungen und zeigt nebeneinander, wie die Horde ihre Zeit verbringt (essen, schlafen, arbeiten, Freizeit, untätig …), wie oft sie unter die Schwellen fällt (muss essen, muss schlafen) und wie oft welche Tat gewählt wurde. Die Szenen: `scene` ist die Testszene der Tests (Schlafsaal, Hühnerfarm, Lager, Schmiede, Bibliothek, Schmelze, elf aus der Horde), `town` dieselbe mit mehr Räumen (Taverne, Arena, Tempel, Badehaus, Training, zweite Hühnerfarm, Wachposten, Friedhof, zweiter Schlafsaal), mehr Arten und mehr Imps (`extendToTown` in `tests/lib.js`); `col0`, `col1` … sind Orte, wie ein Level beginnt. `TICKS=3000`, `SCENES=scene,town`, `WORLD=Testwelt` ändern die Messung; mehrere Welten (durch Komma getrennt) gleichen den Zufall eines einzelnen Laufs aus.

Die Messbank spielt ohne Browser (seit Dezember 2026): `tools/headless.js` führt das Spiel in Node aus, Bit für Bit wie in Chromium (`tests/headless.js` prüft es), jede Szene jeder Welt in einer eigenen Seite, so viele zugleich, wie der Rechner Kerne hat (`JOBS=2` begrenzt sie auf zwei). Eine Messung dauert so lange wie ihr längster Lauf (die Stadt mit 3000 Ticks: etwa 25 Sekunden); mehr Welten oder eine Änderung kosten erst dann mehr Zeit, wenn es mehr Läufe als Kerne sind. Gemessen: eine Änderung in drei Welten mit 2000 Ticks (zwölf Läufe) 52 Sekunden statt 142 im Browser, mit denselben Zahlen. `BROWSER=1` spielt wie früher in Chromium, einen Lauf nach dem anderen. Ein Tick ist in Node nicht schneller als im Browser (eher ein Viertel langsamer); der Gewinn ist das gleichzeitige Spielen ohne Browserstart. Wo die Zeit bleibt, zeigt `node --cpu-prof tools/tune.js`: Es legt im aktuellen Ordner je Lauf ein Profil an (`.cpuprofile`, zu öffnen in den Chrome DevTools, Reiter Performance; die kleinste Datei ist das Hauptprogramm).

„Untätig“ heißt: steht herum (Zustand `wandering` ohne Weg); Bestien, die umherziehen, zählen als „roam“. Stand mit den Standardwerten: siehe *Langeweile*.

#### Warum tut sie das?

Der Inspektor (Rechtsklick auf eine Kreatur oder einen Imp; seit Dezember 2026 für jede Art, vorher nur für Imps, Warlocks, Fliegen, Käfer und Höllenhunde) zeigt die letzte Abwägung: „Abwägung: Arena 80 (kein Raum bekannt) · Ausrüstung holen 70 · … · Freizeit 30 ✓“ (✓ = gemacht), bei gemessenen Taten mit Weg und Gedränge („Graben 27 (Weg 1, 2 dort) ✓“), und was die Kreatur kennt („Kennt: Schlafsaal, Hühnerfarm, Bibliothek“). Die Abwägung wird nicht gespeichert (`c._why`).

#### Erweitern

- **Neue Tat:** Eintrag in `TUNING.deeds` (Bedürfnis, Gewicht), Funktion in `DEEDS` (versucht die Tat, gibt `true` zurück, wenn sie begonnen wurde, sonst `false`), Name in `TUNING.points`, Bezeichnung in `DEED_LABELS` (deutsch, und englisch in `lang-en.js`).
- **Neue Tat mit Weg** (an einer Stelle `mode:'best'`): statt `DEEDS` ein Eintrag in `MEASURED` mit `find(c)` (gibt `{ path, target }` zurück oder `null`) und `start(c,gefunden)`.
- **Neues Eigenleben:** ein Eintrag in `ANTICS` (wird von selbst eine Tat der Stelle `antics`).
- **Neues Bedürfnis:** Eintrag in `TUNING.needs` mit `value` (ein Wert der Kreatur, 1 = erfüllt) und `curve`.
- **Neue Entscheidungsstelle:** Liste in `TUNING.points`, Aufruf `decide(c,'name')` dort, wo die Kreatur heute fest verdrahtet entscheidet.

## 9. Der Dungeon Lord

- Der Dungeon Lord ist der **Avatar des Spielers**.
- Er wächst mit **jedem gewonnenen Level**: Seine Stufe hängt an den eroberten Regionen, dazu kommen die Fertigkeitspunkte (Abschnitt 9.2).
- **Artefakte** (Waffen, Rüstungen, Zauber) stecken in seinem Besitz.
- Im **Neuen Spiel+** nimmt er alles mit: Stufe, Upgrades und Artefakte. Die Welt dagegen wird neu und schwerer erzeugt (Abschnitt 3.10).
- **Permadeath:** Fällt der Thronsaal, geht **alles** verloren. Es gibt **keine Meta-Progression** im Sinne von dauerhaften Freischaltungen.

**Im Spiel** *(`dungeonlord`, `spawnDungeonLord`)*: Der Lord trägt eine schwarze Plattenrüstung, eine Stachelkrone und einen Streitkolben. Er entsteht zu Beginn jedes Levels am Thron und bewacht ihn wie ein Boss. Er verlässt den Thron nicht weiter als 8 Felder und flieht nicht (Abschnitt 12.2). Er kann besessen werden: Den Lord selbst zu steuern heißt, ihn mit dem Zauber Besessenheit zu übernehmen (Abschnitt 4.7). Was ihn als Figur zu einem eigenen Spielstil macht, ist Roadmap Stufe 4 (Kapitel 2).

### 9.1 Der Tod des Dungeon Lords

Wird der Dungeon Lord im Kampf **besiegt**, ist er nicht gleich tot: Er wird **in den Thronsaal teleportiert** und liegt dort **bewusstlos**. Bewusstlos hat er einen **neuen Lebenspool**. Ist dieser Pool **ganz aufgebraucht**, ist der Lord **verloren** und der **Run vorbei**.

Der bewusstlose Lord ist verwundbar, denn der Thronsaal ist das Ziel der Helden.

**Nur der Lord** *(Nutzer, 6.12.2026)*: Den eigenen Lebenspool im bewusstlosen Zustand hat nur er. Für alle anderen Kreaturen bleibt es bei „bewusstlos statt tot“ (Abschnitt 7.4): Massiver Überschussschaden tötet immer, und wer bewusstlos liegt, wird nicht weiter geschlagen.

**Im Spiel** *(`faintLord`, `game/03-combat.js`)*: Fällt der Lord auf 0, wird er in den Thronsaal teleportiert und liegt dort bewusstlos. Treffer gehen dann von seiner Reserve ab (`state.war.lordPool`; zu Beginn sein Höchstleben mal die Fertigkeit „Lebensreserve“). Ist die Reserve leer, ist der Lauf verloren. Nach 240 Ticks (`LORD_FAINT_TICKS`) steht er mit halbem Leben wieder auf. Die Zeile „Dungeon Lord“ der Anzeige zeigt sein Leben oder „bewusstlos · Reserve“. Ein besessener Lord wird beim Umfallen freigegeben.

### 9.2 Fortschritt im Run: Skillpunkte und Perks

Der Kernablauf eines Levels bleibt **immer derselbe**: graben, bauen, versorgen, verteidigen, Portal erobern. Was sich ändert, sind die **Zahlen** und die **Regeln**, die der Spieler sammelt. So wird der Dungeon-Keeper-Ablauf zu einem **inkrementellen Roguelike**.

**Skillpunkte (harte Werte).** Jedes gewonnene Level gibt dem Dungeon Lord **einen Skillpunkt**. Der Spieler setzt ihn selbst ein, entweder

- **in den Dungeon Lord** (Leben, Stärke, Mana usw.) oder
- **in den Dungeon** (z. B. Rüstung +1 für die Kreaturen).

*Im Spiel* *(`SKILLS`, `skillMult` in `game/05-items.js`)*: Jeder Punkt wirkt in Prozent auf den aktuellen Wert, also mit Zinseszins. Die Punkte werden auf der Weltkarte ausgegeben (Knopf in der rechten Leiste), ohne Rückgabe; Artefakte können Ränge schenken.

| Gruppe | Fertigkeit | je Punkt |
|---|---|---|
| Dungeon Lord | Leben, Stärke | +6 % |
| Dungeon Lord | Lebensreserve (bewusstlos) | +10 % |
| Dungeon | Kreaturen: Leben, Stärke (alle Wesen der Spielerseite, auch Imps) | +5 % |
| Dungeon | Imps: Eifer (Tempo) | +4 % |
| Dungeon | Startgold | +200 Gold zu Levelbeginn |

**Perks (veränderte Regeln).** Wie in jedem guten Roguelike verändern Perks die Regeln und verschieben nicht nur Zahlen. Beispiele:

- Vampire haben 10 % mehr Lebensraub, fressen aber doppelt so viel.
- Skelette können in der Bibliothek arbeiten, hassen aber Warlocks.

**Artefakte sind Perks, wie Überraschungstüten.** Ein Artefakt kann alles Mögliche sein: ein Perk, ein Kreatureneffekt (siehe oben) oder eine Waffe. Gute Perks haben meist einen Preis, damit eine echte Entscheidung entsteht.

*Im Spiel (acht Perks):* Perks sind Artefakte mit einer Regel (`PERKS`, `hasPerk` in `artifacts.js`); der Preis ist der übliche Fluch (stärkere Helden). Ein Perk ist ein Schalter, den die Regel liest, die er verbiegt:

| Perk | Regel |
|---|---|
| Eiserner Magen | Hunger halb so schnell |
| Drillmeister | Übungspuppen geben dreimal so viel Erfahrung |
| Trinklieder | Getränke umsonst und 60 % wohltuender |
| Sparsame Tote | Löhne −30 % |
| Trollblut | Trolle regenerieren doppelt so schnell und doppelt so viel |
| Schattenpfeile | Fernkampf der dunklen Seite +1 Feld Reichweite |
| Grabflüstern | Ghule steigen eher und zahlreicher (+2) |
| Blutpakt | Lebensraub der Vampire 80 % |

Perks fallen wie jedes Artefakt (ungewöhnlich bis episch) und zeigen ihre Regel in der Artefaktliste der Weltkarte. Ein neuer Perk ist eine Zeile in `PERKS`, eine Zeile in `ARTIFACTS` und eine Abfrage `hasPerk` an der Regel.

*Hinweis zur Umsetzung:* Ein Perk soll sich als **Eigenschaft oder Ausnahme einer bestehenden Regel** ausdrücken lassen (Abschnitte 4.5 und 6.10), nicht als eigener Code. Dann kostet ein neuer Perk nur einen Tabelleneintrag.

### 9.3 Artefakte und ihre Fundorte

Artefakte kommen auf zwei Wegen ins Spiel:

- als **Belohnung für Nebenziele** (z. B. die Schatzkammer des Zwergenkönigs plündern),
- **versteckt auf der Karte**: etwa in einem Labyrinth oder am Rand der Welt, wie im Original *Dungeon Keeper*.

Viele Artefakte wirken auf die Kreaturen statt auf den Lord. Beispiele:

- eine **Kreatur mit ins nächste Level nehmen**,
- **alle Kreaturen steigen eine Stufe auf**,
- eine **Kreatur vom Feind stehlen**,
- **etwas in die Vault transferieren** (Abschnitt 9.5).

**Im Spiel** *(`ARTIFACTS` in `artifacts.js`; Nebenziele in `objectives.js`)*: Ein Artefakt hat einen Namen, eine Seltenheit, einen Platz (Waffe, Rüstung oder Talisman), optional ein Stück aus `ITEMS`, geschenkte Fertigkeitsränge und einen Preis (`curse`: dauerhafte Heldenmacht). Die Seltenheit wird nach dem Fortschritt gewürfelt, höchstens episch; Legendäres kommt nur von den Pforten (direkter Weg: Trophäe, listiger Weg: legendär). Der Lord trägt die beste Waffe und Rüstung unter seinen Artefakten. Jede Regionsart hat ein Nebenziel (`SIDE_GOALS`); die Zielbox im Level zeigt den Stand. Die Beute wird beim Sieg aus dem Seed geplant (`planReward`, nicht neu würfelbar) und im Bericht gemeldet; die Weltkarte hat einen Knopf „Artefakte“.

### 9.4 Seltenheit

Artefakte haben fünf Seltenheitsstufen: **common, uncommon, rare, epic, legendary**. Etwa **ein Dutzend** Artefakte sollen legendär sein. *(Geplant war, dass auch „In die Vault transferieren“ legendär ist; im Spiel ist es heute das Siegel der Stase, ein Relikt aus Ruinen, Abschnitt 9.5.)*

### 9.5 Die Vault

Die Vault ist ein Lager **außerhalb einer Kampagne**. Was in der Vault liegt, überlebt Permadeath. Sie ist die einzige Ausnahme von „alles geht verloren“ und **kein Fortschrittsbaum**: Man bringt nur mit, was man selbst gefunden und eingelagert hat.

**So kommt etwas hinein (Regel statt Menü):**

1. Der Spieler findet ein **Siegel der Stase** (das Artefakt „In die Vault transferieren“).
2. **Imps tragen es in die Bibliothek.**
3. Dort lässt der Spieler mit dem Aufheben-Zauber **ein Objekt darauf fallen**.
4. Das gewählte Objekt **verschwindet aus der Welt und landet in der Vault**, egal ob Kreatur, Rüstung, Huhn oder Imp.

**So kommt etwas heraus:** Beim **Start eines neuen Runs** wählt der Spieler, was er aus der Stase holt, und eine **neue Welt wird erzeugt**. Ausrüstung geht an den Dungeon Lord. Kreaturen, zum Beispiel ein Drache auf Stufe 10, erscheinen am Eingang des ersten Levels. Danach geht es los.

**Wie viel man mitnehmen darf:** So viel, wie der Spieler **tragen und benutzen kann**. Es gibt dafür keine eigene Vault-Regel, sondern die normalen Regeln der Welt. Hat der Dungeon Lord Slots für Kopf, Brust, Beine und Waffen- bzw. Armplätze, bringt es nichts, fünf Brustrüstungen mitzunehmen. Es sei denn, eine Spielmechanik macht daraus etwas (siehe unten).

**Was die Vault ist:** eine **Stase**. Das Objekt ist aus der Welt entfernt, wie in einem Pokéball oder bei Gordon Freeman: *wake me when you need me*. Es altert und lebt dort nicht weiter.

**Im Spiel** *(`seal_stasis`, `tryStasis`, `offerVault`, `applyCarry`)*: Das Siegel der Stase liegt als Relikt in Ruinen (jede fünfte). Imps tragen es in eine Bibliothek, dort bleibt es lose liegen. Lässt der Spieler mit dem Aufheben-Zauber eine eigene Kreatur (auch einen Imp; nicht Boss, Dungeon Lord oder Feind) oder ein Stück Ausrüstung darauf fallen, verlässt das Objekt die Welt, und das Siegel zerfällt. Der Eintrag (Art, Name, Stufe, Erfahrung, Grundwerte, Inventar mit Teilen) wird unter einem eigenen Schlüssel gespeichert (`VAULT_KEY`) und überlebt so den Permadeath. Eine neue Welt zeigt die Vault mit Häkchen; Ausrüstung geht ins Inventar des Lords, Kreaturen erscheinen im ersten Level am Eingang, mit ihren Werten. Das Hauptmenü zeigt, was in Stase liegt. **Offen:** Hühner einlagern; die Vault außerhalb einer neuen Welt ansehen und ordnen; das Siegel als Belohnung einer Pforte.

**Aufbau:** Die Vault ist eine **einfache Liste, nach Typ sortiert**.

**Keine Obergrenze beim Einlagern.** Das Einlagern ist selten (es braucht ein Siegel der Stase), und der Gewinn beim Mitnehmen ist hoch. Die **Seltenheit** ist die Begrenzung, nicht eine Platzgrenze.

Wichtig für den Entwurf: Die Vault darf nicht zur versteckten Meta-Progression werden. Sie bleibt aktiver Eingriff des Spielers in eine Simulation, nicht ein Konto, das von selbst wächst.

### 9.6 Gebäude, die man in der Welt findet *(geplant)*

Neben den Räumen, die der Spieler selbst baut, soll es **Gebäude geben, die man in der Welt findet** (Nutzer). Die „mythische Zwergenschmelze“ ist dafür vorerst nur ein Platzhalter. Eine Idee des Nutzers für eines davon: überzählige Gegenstände hineinwerfen und etwas Neues herausbekommen.

Was es an Stätten heute schon gibt (Ruinen, Gruften, Schreine als Platzhalter): Abschnitt 3.6 („Der Katalog“).

#### Wie sie wirken *(Vorschlag von Claude, vom Nutzer am 6.12.2026 bestätigt: „vorschlag passt“)*

Ein Gebäude in der Welt ist ein **Raum, den der Spieler nicht bauen, nur erobern kann**. Es folgt denselben Regeln wie jeder Raum; neu ist nur, was es anbietet.

- **Wo es steht:** in einer Stätte eines Levels (Abschnitt 3.6), einer verborgenen Kammer im Fels, weit weg von Thron und Portal, gefunden wie eine Höhle und meist bewacht. Höchstens eines je Level. Auf der Weltkarte steht es nur als Gerücht („man erzählt sich von einer kalten Esse im Berg“), wie die legendären Modifikatoren.
- **Wie man es bekommt:** Sind die Wächter besiegt, erobern die Imps es wie jeden feindlichen Raum. Dann gehört es zum Dungeon.
- **Wie man es benutzt:** über ein Rezept am Gebäude (`RECIPES`), ohne Menü. Kreaturen arbeiten dort wie in jedem Raum, oder der Spieler lässt mit dem Aufheben-Zauber etwas hineinfallen, wie beim Siegel der Stase und beim Altar. Was hineingeht und was herauskommt, liegt sichtbar da.
- **Was bleibt:** Das Gebäude bleibt im Level. Was es macht, geht mit dem Lauf weiter: ein Stück Ausrüstung, ein Artefakt, eine Kreatur, ein Zauber des Lords. *(Später, mit der Horde, die wandert: Solange der Spieler die Region hält, bleibt das Gebäude seins, Abschnitt 3.9.)*
- **Eine Zeile je Gebäude:** Name, Aussehen, Wächter, Rezept und wie oft es wirkt. Ein neues Gebäude ist eine neue Zeile.
- **Die legendären Modifikatoren sind Gebäude dieser Art** (Abschnitt 3.6): Esse der Urväter, Herz des Turms, Seelenspiegel, Quelle der Jugend, Thron des ersten Herrschers, Grab eines gefallenen Gottes. Sie sind die seltensten.

**Die ersten Gebäude** (Namen vorläufig):

| Gebäude | Was es tut | Wie oft |
|---|---|---|
| **Zwergenschmelze** (der Platzhalter des Nutzers) | Drei überzählige Stücke gleicher Güte hinein, ein Stück der nächsten Güte heraus (krude, gewöhnlich, meisterlich, episch) | beliebig oft |
| **Mondquelle** (aus den Ideen des Nutzers, Abschnitt 3.6) | heilt, wer daraus trinkt; vergiftet schwächt sie die Helden | immer |
| **Verlassene Bibliothek** | voller Schriftrollen; darin ein Necronomicon, mit dem ein Magier zum Lich wird (Abschnitt 6.6) | einmal |
| **Seelenspiegel** (legendär) | verdoppelt einmal eine Kreatur samt Stufe und Ausrüstung | einmal |

**Warum so:**
- Es braucht kein neues System: Räume, Erobern, Rezepte, die Hand und Artefakte gibt es schon. Ein Gebäude ist eine Zeile.
- Die Stätten, heute Platzhalter, bekommen einen Zweck, und es lohnt sich, weit zu graben.
- Kreaturen und Spieler benutzen es auf demselben Weg, besessen oder nicht.
- Es gilt nur im Lauf und schaltet nichts dauerhaft frei (keine Meta-Progression, Kapitel 9).

### 9.7 Unendliche Skalierung

Manche Spielelemente sollen sich **ohne Obergrenze** skalieren lassen, sodass ein guter Run bis **NG+ 900 und weiter** gehen kann. Das heißt:

- **Schwierigkeit** wächst als Formel pro Zug und läuft über das New Game Plus **weiter** (der Zug-Zähler wird nicht zurückgesetzt).
- Mitgenommene Stärke (Lord, Kreaturen, Artefakte) muss **ebenfalls ohne feste Obergrenze** wachsen können, sonst ist der Run irgendwann nicht mehr zu gewinnen.
- Im Code gibt es für die skalierenden Werte **keine festen Obergrenzen** und keine Tabellen, die irgendwann enden. Werte kommen aus Formeln. Zahlen müssen sehr groß werden dürfen, ohne dass etwas überläuft oder falsch angezeigt wird.

**Das Kernproblem *(Hinweis, Lösung offen)*:** Ein Skillpunkt pro Level wächst **linear**. Eine Schwierigkeit, die jede Runde um einen festen Prozentsatz steigt, wächst **exponentiell** und läuft davon. Ein „+1 Rüstung“ ist bei kleinen Werten viel und bei großen kaum etwas. Außerdem rechnete das Kampfsystem die Verteidigung früher in **Prozent** (z. B. Käfer 35 %), und Prozent hören bei 100 auf.

**Gewählte Lösung:** Die Punkte 1, 2 und 4. Punkt 3 ist nicht gewählt, bleibt aber für einzelne Perks möglich.

1. **Gegner wachsen langsam in den Werten** (etwa polynomial) und **qualitativ schneller**: mehr Gegner, neue Typen, neue Regeln.
2. **Skillpunkte wirken relativ**, zum Beispiel „+5 % pro Punkt“ auf den aktuellen Wert, statt fest „+1“.
3. **Perks stapeln sich als Multiplikatoren**, damit die Spielerstärke geometrisch wachsen kann.
4. **Verteidigung ohne Deckel**, etwa Schaden × K ÷ (K + Rüstung). Dann bringt jede Rüstung etwas, und nichts erreicht 100 %.

**Im Spiel:**
- Punkt 2: Die Fertigkeitspunkte wirken in Prozent (Abschnitt 9.2).
- Punkt 4: Verteidigung ohne Deckel: `defenseReduction(c) = d/(d+60)` (`DEFENSE_K`); die Anzeige nennt Wert und Schadensminderung.
- Stufen ohne Obergrenze: `MAX_LEVEL` ist unendlich; `xpForLevel` hat eine Tabelle bis Stufe 10 und verdoppelt die Kosten danach.
- Wellen ohne Obergrenze; Rüstung über „episch“ hinaus hebt die Stufe der Helden (`gearExcess` in `OW.levelMods`).
- Neues Spiel+: Die Heldenmacht wächst je Durchgang um ein Viertel, die Welt-Uhr läuft weiter (Abschnitt 3.10).

## 10. Ludus und Arena

Neben der Kampagne gibt es drei Orte, an denen Kreaturen um ihrer selbst willen kämpfen. Alle drei benutzen dieselbe Kampf-Engine wie das Level (Kapitel 7): die **Arena im Dungeon** (ein Raum), die **Kreaturen-Arena** (ein eigener Modus im Hauptmenü und die Testbank für den Kampf) und den **Ludus**, eine Kampfschule als zweiter Spielmodus.

### 10.1 Die Arena im Dungeon

#### Form statt Fläche

**Bewusste Ausnahme vom allgemeinen Stufenschema.** Bei allen anderen Räumen zählen Fläche und Verstärkung; bei der Arena zählt die **Geometrie** — sie braucht einen Ring aus Zuschauerplätzen um eine Grube. Gestaffelt wird daher nach Kantenlänge.

| Kantenlänge | Name | Stufe | Gemessen bei quadratischem Bau |
|---|---|---|---|
| unter 4 | — | keine Arena | — |
| 4 | **Kampfgrube** | 1 | 4 Grubenkacheln, 12 Plätze |
| 5 | **Arena** | 2 | 9 Grubenkacheln, 16 Plätze |
| 6+ | **Kolosseum** | 3 | 16 Grubenkacheln, 20 Plätze |

**Randkacheln sind Zuschauerplätze, das Innere ist die Grube.** Zwei Podeste liegen oben und unten in der Mitte der Grube.

#### Wie Kämpfe zustande kommen

| Weg | Ablauf |
|---|---|
| **Freiwillig** | Eine Kreatur, die Kampf *liebt*, stellt sich auf ein freies Podest und wartet |
| **Durch den Spieler** | Aufheben-Zauber auf die Arena setzt die Kreatur auf ein freies Podest |

Findet sich kein Gegner, verlässt der Wartende nach einer Weile den Ring.

**Es wird nicht aus Hass gekämpft.** Die Arena weist die Gegner über `fightTarget` zu — der Auftrag-Zweig der Feindschaftsabfrage (Abschnitt 7.1). Danach können beide problemlos nebeneinander schlafen.

#### Zuschauer brauchen keine Ankündigung

Zuschauen ist eine Freizeitbeschäftigung wie das Hühnerbeobachten. Ihre Suchfunktion findet Zuschauerplätze an Arenen mit **laufendem** Kampf. Wer in Freizeit ist und einen Platz erreichen kann, geht hin.

Kein Meldesystem, kein Aushang — der Kampf ist sichtbar, das genügt.

#### Aufgeben statt sterben

Flucht bedeutet in der Arena **Aufgabe**. Die Moralregel (Abschnitt 7.5) greift unverändert.

| Verlierer | Folge |
|---|---|
| **Eigene Kreatur** | wird verschont, verlässt den Ring, verliert etwas Zufriedenheit |
| **Feindliche Kreatur** | kommt nicht heraus — bleibt liegen, bis ein Imp sie fortschafft |

**Der Daumen ist der Spieler.** Mit dem Aufheben-Zauber lässt sich der Unterlegene herausholen, ins Gefängnis bringen oder auf den Altar werfen. Keine neue Oberfläche nötig.

Der Sieger erhält Erfahrung und Zufriedenheit.

### 10.2 Die Kreaturen-Arena

*(Im Spiel, `arena.js`; Hauptmenü „Kreaturen-Arena“.)*

- **Aufbau:** zwei Teams (die dunkle Seite und die Helden, gleich welcher Art), jedes mit beliebig vielen Gruppen: Art, Anzahl, Stufe 1 bis 40, Ausrüstung (Standard nach Güte, keine oder eigene Waffe, Rüstung und Schild), eine zusätzliche Fähigkeit. Eine Gruppe lässt sich kopieren, das Aussehen ihrer Ausrüstung neu würfeln. Dazu eine prozedurale Karte (offene Grube, Höhlen, Hallen, Schlucht, Tunnel; Größe, Seed, Lava, Wasser, Kristall, Abstand beim Start). Der Aufbau wird gespeichert.
- **Der Kampf** benutzt den Bildschirm des Levels: Die Kreaturen kämpfen nur (`arenaTick`), jeder sieht jeden. Die Teams tragen einen roten oder blauen Ring; eine Seitenleiste zeigt alle mit Lebensbalken und einem Auge, das die Besessenheit startet (Ich-Perspektive, Fähigkeiten 2 bis 6). Ein Kampf endet, wenn auf einer Seite niemand mehr bei Bewusstsein ist, nach 4000 Ticks unentschieden.
- **Zauber:** Aufheben und Besessenheit, dazu die Zauber der Götterhand (`ARENA_SPELLS`): heilen, wecken, verfluchen, Eile, Feuerball, Blitz, lähmen und herbeirufen (jede Art, Stufe und Seite, auf das angeklickte Feld). Ein Klick ohne Zauber zeigt den Inspektor.
- **Testbank:** `ArenaLab.simulate(setup, n)` spielt n Kämpfe ohne Bild (je Lauf eine eigene Karte) und gibt Siege, Unentschieden, mittlere Dauer und Überlebende zurück; der Knopf „Simulieren“ tut dasselbe. Damit werden die Kampfwerte gemessen (Abschnitt 6.8).
- **Aussehen:** Die Karten tragen den Boden und die Wände des Arena-Raums. Kampfleiste und Liste zeigen Sprites statt Emojis; ein Klick auf ein Bild holt die Kamera, wählt die Kreatur und richtet einen Zauber auf sie.
- **Größenklassen** (`SIZE_CLASS`): klein (0,7: Imps, Fliegen, Goblins, Brut, Feen, Irrlichter, Yule), normal (1) und groß (1,4: Drachen, Riesen, Trolle, Golems, Dämonen, Greife, Einhörner, Herakles).

### 10.3 Der Ludus: die Kampfschule

*(Entwurf des Nutzers, seit November 2026 im Spiel und im Ausbau.)* Der Spieler führt eine Kampfschule (Ludus), trainiert und rüstet Gladiatoren aus und schickt sie durch Grube, Arena und Turniere, Region für Region über die Weltkarte (die **Tournee**). Ein Kampf läuft von selbst oder wird per Besessenheit gesteuert, mit denselben Regeln wie im Hauptspiel: Was die KI kann, kann der Spieler. Ein Roguelike mit Permadeath; wer ohnmächtig wird, statt zu sterben, überlebt. Eine neue Schule beginnt mit einer Kreatur der Stufe 1, 40 Gold und ohne Ausrüstung.

Leitsatz des Nutzers: **Simulation zuerst, Spiel danach.** Die anderen Gladiatoren sollen wie der Spieler leben (kämpfen, aufsteigen, Beute sammeln, sterben), unabhängig von ihm. Zuerst wird das Gerüst umgebaut, die lebende Welt kommt danach darauf.

#### Teams (Umbau beschlossen und umgesetzt im November 2026)
Vom Nutzer: Vorbild ist Sport (Blood Bowl, The Finals, echte Ligen).
- **Jeder Gladiator gehört immer zu einem Team**; ein Einzelner ist ein Team mit einem Mitglied. Teams entstehen, wachsen, schrumpfen und lösen sich auf; die Schule des Spielers ist eines davon und lebt nach denselben Regeln.
- **Beides wird geführt:** eine Tabelle der Teams und die Statistik der einzelnen Gladiatoren (wie Mannschafts- und Spielerwertung).
- **Teams dürfen groß sein**, auch beim Spieler: viele schwache Gladiatoren oder wenige Profis; Verletzte ruhen, die Ersatzbank springt ein. Das Gleichgewicht kommt über die Kosten je Gladiator (Kost und Logis), keine feste Obergrenze.
- **Diplomatie:** die Beziehung bestimmt direkt, wie sich die KI nach dem Kampf verhält (bei guter Beziehung keine Hinrichtung). Ein **Schonungsabkommen** schließt aus, dass man sich gegenseitig hinrichtet. Bei einem **Bündnis** steigt man gar nicht mehr gegeneinander in den Ring, außer in der Grube.
- **Abwerben:** mit Gold kann man Gladiatoren aus anderen Teams kaufen; die KI ebenso.

Von Claude entschieden (änderbar):
- **Gold gehört dem Team**, nicht dem einzelnen Gladiator: Kost und Logis, Arbeitslohn, Preise, Lösegeld, Einkäufe laufen über die Teamkasse.
- **Entstehen:** beim Füllen einer Region bilden die Gladiatoren Teams aus 1 bis 3; jeder Neuling gründet sein eigenes Team („Haus“ und sein Familienname). **Wachsen:** ein Team mit genug Gold heuert einen Einzelnen an (derselbe Preis wie für die Schule); zwei kleine Teams, die sich mögen, schließen sich zusammen. **Auflösen:** wenn niemand mehr übrig ist.
- **Team-Beziehung** wird nicht gespeichert, sondern aus den Beziehungen der Mitglieder gemittelt. Abkommen und Bündnisse mit der Schule des Spielers entstehen nur auf sein Angebot (wegen des Patents, siehe *Der Rivale*: kein Gegner ändert sich von selbst, weil der Spieler mit einem anderen etwas getan hat).
- **Keine Rangordnung im Team** (kein Kapitän, der wechselt), aus demselben Grund.
- **Turnier der Teams:** jedes Team stellt bis zu drei Gladiatoren je Kampf. Treffen zwei Verbündete aufeinander, lässt das schwächere Team (Tabelle) dem stärkeren den Vortritt.
- **Schritte:** 1. Teams in der Welt (Entstehen, Kasse, Tabelle). 2. Kämpfe und Turnier nach Teams. 3. Abkommen und Bündnisse. 4. Abwerben. 5. Doku, Bot, Balancing.
- **Stand Schritt 1** (`ludus-teams.js`): Teams entstehen beim Füllen einer Region (der Boss mit den zwei Stärksten, der Rest zu 1 bis 4, meist 2 oder 3), Neulinge und Wanderer gründen ihr eigenes. Die Kasse gehört dem Team (Kost und Logis je Mitglied, Lohn, Arenagold, Lösegeld, Handel, Einkäufe). Ein Team heuert einen Einzelnen an, wenn es dessen Preis (20 + 22 × Stufe) und 5 Tage Kost für alle zahlen kann und der Einzelne es nicht ablehnt (Beziehung zu den Mitgliedern mindestens 0); zwei Teams von höchstens drei, die sich mögen (Beziehungen beider Richtungen zusammen 2 oder mehr), schließen sich zusammen. Je Region und Tag höchstens ein Anheuern und ein Zusammenschluss. Ein Team zieht als Ganzes weiter, wenn die Durchschnittsstufe seiner Gladiatoren 2 über der Region liegt; das Team eines Rivalen jagt mit ihm. Die Rangliste zeigt die Tabelle der Teams (Ehre der Mitglieder zusammen, Siege, Kasse) und darunter die Gladiatoren mit ihrem Team; die Karte nennt Team, Kameraden und Kasse. Anheuern kann die Schule vorerst nur Einzelne (die anderen stehen unter Vertrag; Abwerben folgt in Schritt 4).
- **Stand Schritt 2:** Platz 1 einer Region hält ein **Team** (anfangs das Team des Bosses); seine Mitglieder kämpfen nicht in der freien Arena (trainieren aber in der Grube). Das **Turnier** ist ein K.-o.-Baum von 8 Teams (der Champion an 1, die Schule immer dabei, dann die Tabelle); in jedem Kampf schickt jedes Team bis zu drei Gladiatoren (die Schule: wer heute auf Kämpft steht, sonst die Gesündesten; ein Team der Welt: seine Stärksten, die nicht verletzt sind). Wer siegt, bekommt je Kämpfer 15 Ehre. Die anderen Regionen schätzen ihr Turnier nach den drei Stärksten jedes Teams. In der **Arena** sind Doppel und Trio zwei oder drei aus einem Team, „Jeder gegen jeden“ einer aus jedem von drei bis vier Teams, „Drei Teams zu zwei“ zwei echte Teams. Am Abend kämpfen nie zwei aus einem Team gegeneinander (in der Grube dürfen sie üben).
- **Stand Schritt 3 (Abkommen):** zwei Arten zwischen Teams (die Schule ist eines): **Schonungsabkommen** (niemand richtet einen des anderen hin) und **Bündnis** (dazu nie gegeneinander in der Arena: keine Angebote, keine Herausforderung, kein Schuldkampf, abends keine Paarung; in der Grube schon; im Turnier lässt das in der Tabelle schwächere Team dem stärkeren den Vortritt). Die Beziehung eines Teams wird gemittelt (zur Schule: die Beziehung seiner Gladiatoren zu ihr; zwischen Teams: beider Richtungen). Die Schule bietet auf der Karte eines Gladiators an (Schonung ab 1, Bündnis ab 2) und kündigt selbst (die Gladiatoren des Teams −1); Teams der Welt schließen und beenden ihre Abkommen jeden Abend selbst (ab 1 und 2, enden unter 0,5 und 1,5). Die Tabelle zeigt die Abkommen der Schule. **Urteil:** ein Abkommen oder eine Beziehung von 2 und mehr verschont sicher, darunter wiegt die Beziehung stärker gegen das Beil (−0,4 je Stufe statt −0,25). Das Bündnis für einen einzelnen Kampf („Jeder gegen jeden“, gegen Gold) heißt jetzt **Kampfbündnis**.
- **Stand Schritt 4 (Abwerben):** einen Gladiator unter Vertrag kauft man seinem Team ab; die Ablöse geht in dessen Kasse: 2 × (20 + 22 × Stufe), für die Schule 10 % weniger je Stufe seiner Beziehung zu ihr. Er darf die Schule nicht ablehnen (Beziehung über −2); nicht der Boss, kein Champion, kein Rivale, niemand aus einem verbündeten Team. Ein Team, das nur aus ihm besteht, ist kein Wechsel (er wird angeheuert). Teams der Welt werben ebenso ab: das reichste einer Region, wenn es Ablöse und 5 Tage Kost für einen mehr zahlen kann, kauft den Besten eines anderen, nicht verbündeten Teams, der besser ist als sein eigener Schwächster und es nicht ablehnt; ein Wechsel je Region und Tag. **Angebote an die Schule (Ereignis):** ein Team der Region, das Ablöse und 5 Tage Kost für einen mehr zahlen kann, will den besten Gladiator der Schule, der besser ist als sein eigener Schwächster (nie den letzten, höchstens alle 5 Tage). Der Spieler verkauft oder lehnt ab; ist er unzufrieden (unter 40), will er gehen, und eine Ablehnung kostet ihn 10 Zufriedenheit. Verkauft, geht er ohne Groll zu diesem Team.
- **Schritt 5 (Gleichgewicht):** die Schule hat keine Platzgrenze der Taverne mehr (nur 12 als Obergrenze für die Anzeige); Kost und Logis je Gladiator halten sie im Zaum. Teams der Welt: Anheuern ab 5 Tagen Kost Reserve, Zusammenschluss ab Beziehung 2 und bis zu drei je Seite, Füllen meist zu zweit oder dritt.
- Gemessen (zwei Bots, 90 Tage, nach Schritt 5): 90 bis 100 Teams in der Welt, gut die Hälfte Einzelne (Neulinge beginnen allein), 24 Zweier, 6 bis 12 Dreier, 7 bis 13 mit vier oder fünf; 155 bis 200 Zusammenschlüsse, 21 bis 23 Anheuerungen. Der Bot hielt bis zu 10 Gladiatoren, gewann 6 von 8 Turnieren und kam bis Spalte 6 (ein Lauf endete an Tag 67 durch Hinrichtung).

#### Zufriedenheit (`ludus-mood.js`, beschlossen im November 2026)
Vom Nutzer: Zufriedenheit beeinflusst die Kampfleistung und umgekehrt; wer verliert, ist unglücklich, wer verletzt wird, noch mehr; wer ruht oder einen Tag im Badehaus verbringt, wird deutlich zufriedener; wer sich das Zimmer mit vielen teilt, ist unzufriedener als ein Einzelner; die Ansprüche wachsen mit der Stufe. Keine Unzufriedenheit durch Ersatzbank oder Ruhen (zu viel Kleinkram). Gebäude wie im Hauptspiel (Taverne, Tempel) und ein Badehaus. Wer ganz unzufrieden ist, verlässt das Team oder geht zu einem anderen; umgekehrt bitten unzufriedene Gladiatoren, in die Schule aufgenommen zu werden. Die Kampfkraft gilt auch im Hauptspiel.
- **Kampfkraft (Engine, beide Spiele):** Schaden × (0,8 + 0,2 × Zufriedenheit/100): voll bei 100, ein Fünftel weniger bei 0. Bestien und Untote fühlen nichts und schlagen immer voll zu. Dazu wirkt die Zufriedenheit wie bisher auf die Moral (wer zufrieden ist, hält länger durch).
- **Der Abend:** jeder Gladiator (Schule und Welt) rückt ein Drittel des Wegs auf seinen Zielwert zu: 80 − 5 je weiterem Gladiator im Team (das Zimmer) − 2 je Stufe über 1 (Ansprüche) + Komfort + 4 je Freund im Team (−4 je Feind, höchstens ±12).
- **Komfort:** Taverne 4 je Stufe, Tempel 6 je Stufe, Badehaus 3 je Stufe (zusammen höchstens 39). Ein Team der Welt lebt so bequem, wie seine Kasse erlaubt (1 je 10 Gold pro Kopf, höchstens 30).
- **Der Tag wirkt sofort:** Sieg +8, Niederlage −8, verletzt (unter halbem Leben nach dem Kampf) −6 dazu, ein Ruhetag +5, ein Tag im Badehaus (neue Aufgabe **Badet**: heilt wie das Bett) +15/+20/+25 je Stufe.
- **Weggang:** wer am Ende eines Tages unter 20 steht, verlässt sein Team (bei der Schule einer je Abend, der Letzte bleibt): ein Gladiator der Schule wird ein Einzelner der Region (der Schule etwas verstimmt), einer der Welt gründet sein eigenes Team und kann von anderen angeheuert werden.
- **Aufnahmegesuch (Ereignis):** ein Gladiator der Region unter 25, der die Schule nicht ablehnt, bittet darum, aufgenommen zu werden; aufnehmen kostet nichts.
- Gemessen (zwei Bots, 90 Tage, erste Werte): die Welt im Schnitt bei 68 bis 69, kaum jemand unter 30; ein Bot-Kader von 8 mit vollem Tempel und Badehaus über 80 (deshalb: Gedränge −5 statt −4, Komfort etwas kleiner). Ein voll ausgebauter Kader von 12 Gladiatoren der Stufe 6 strebt jetzt zu etwa 54, ein Einzelner zu 100.
- **Neue Räume:** Tempel (20/60/130 Ansehen) und Badehaus (25/70/150), mit eigenem Tab und Raum im Dungeon. Anzeige: Laune in der Kaderleiste, Zufriedenheit mit ihren Teilen auf dem Werteblatt, auf der Karte fremder Gladiatoren.

#### Die Regeln auf einen Blick (gilt für die Schule des Spielers und alle Gladiatoren der Welt gleich)
1. **Ein Tag:** Jeder Gladiator hat eine Aufgabe: **Kämpft**, **Ruht**, **Trainiert** oder **Arbeitet**. Pro Tag hat die Schule höchstens einen Kampf (Grube oder Arena); es treten die an, die auf Kämpft stehen. Der Kampf beendet den Tag, sonst „Tag beenden“.
2. **Am Abend** tut jeder seine Aufgabe: Ruhen heilt (das Bett der Taverne, 50 bis 85 %), Training gibt Erfahrung gegen Gold (Trainingsraum nötig), Arbeit bringt das Doppelte der eigenen Kost. Wer auf Kämpft stand und nicht gekämpft hat, ruht. Wer gekämpft hat, heilt an diesem Abend nicht (ein Huhn hilft sofort).
3. **Kost und Logis:** Jeden Abend kostet jeder Gladiator 2 Gold + 1 je Spalte der Karte. Kann die Schule nicht zahlen, zahlt sie nichts, und am nächsten Morgen muss einer die Schuld in der Arena abkämpfen, ohne jeden Lohn; dafür isst er an diesem Tag umsonst (sonst käme eine Schule mit einem einzigen Kämpfer nie mehr aus der Schuld heraus).
4. **Grube:** niemand stirbt, kein Gold; Erfahrung und das beste Stück des Besiegten. **Arena:** Lebensgefahr (Aufgeben und Ohnmacht gehen); Gold, Ruhm, Ansehen, Ehre, je schlechter die Aussichten, desto mehr. Gegner sind immer Gladiatoren, die sich an diesem Tag für Grube oder Arena entschieden haben.
5. **Turnier alle 10 Tage** (Tag 10, 20, 30 …) in jeder Region, für ihre Teams: 8 Plätze, drei Tage (Viertelfinale, Halbfinale, Finale); jedes Team schickt bis zu drei Gladiatoren je Kampf. Wer gewinnt, ist Platz 1 der Region.
6. **Tournee:** Weiter nach rechts geht es erst als Platz 1 der Region; eine Etappe kostet einen Tag (unterwegs ruhen alle ein wenig). Platz 1 der Hauptstadt gewinnt den Lauf. Stirbt der letzte Gladiator, ist der Lauf vorbei.
7. **Wanderung:** Nach jedem Turnier zieht weiter, wer 2 Stufen über seiner Region steht (Champions bei 3); in der letzten Spalte tritt er als Legende ab. Neulinge beginnen ganz links.

#### Vom Nutzer festgelegt
- **Jede Runde ist ein Tag.**
- **Pflichtkämpfe fast ganz weg.** Es bleiben nur der Mietkampf und das Turnier.
- **Kost und Logis (früher Miete):** täglich ein kleiner Satz Gold je eigenem Kämpfer (vorher: jede Woche). Fehlt das Gold, wird er stattdessen in einen **Arenakampf ohne jede Belohnung** geworfen.
- **Nicht jeder Tag ist ein Kampf:** Das Management drumherum ist ein ständiges Abwägen zwischen Kämpfen und anderen Tätigkeiten. Die Regeln sollen klar verständlich, nicht willkürlich und in sich logisch sein; der Roguelike-Kern bleibt.
- **Grube (Pit):** immer verfügbar, gibt **kein Gold**, nur Erfahrung und den **besten Gegenstand des Gegners**. **Niemand stirbt** (auf beiden Seiten).
- **Arena:** echte Kämpfe um Ruhm, Gold und Ehre, mit Lebensgefahr (Regeln wie bisher: Aufgeben und Ohnmacht sind möglich). Hohes Risiko, hoher Lohn. Verschiedene **Kampfarten**: verschiedene Arenen und Teamgrößen (1 gegen 1, 3 gegen 3, Jeder gegen jeden usw.).
- **Turnier:** alle **10 Tage** (vorher 30). Alle Kämpfer am Ort **müssen** teilnehmen. Der **Endgegner (Boss)** muss besiegt werden; danach geht es auf der Weltkarte in die nächste Region (Tournee), wo das nächste Turnier mit dem nächsten Boss wartet.
- **Kaderverwaltung:** Der Spieler entscheidet, wer heute antritt, wer geheilt wird, wer für welchen Kampf passt.
- **Jede Region hat eine Rangliste, der Boss steht immer auf Platz 1.** Besiegt der Spieler den Boss, ist er der neue Platz 1 und muss den Titel verteidigen, bis er selbst weiterzieht.
- **Neue Gladiatoren** entstehen links auf der Karte als Neulinge (wie der Spieler) und kämpfen sich nach rechts. Nur die Bosse entstehen mit der Welt (oder aus früheren Läufen).

#### Von Claude entschieden (änderbar)
- **Ein einziger Ludus-Modus:** die Tournee auf der Karte. Der klassische Modus (Wochenrangliste, Wochenkampf, Pflichtkampf nach 3 Tagen) und die Städteturniere des alten Kartenmodus entfallen.
- **Region = eine Stadt der Karte** (auch der Startort). Wegpunkte mit Ereignis bleiben Zwischenhalte ohne Rangliste. Weiterreisen geht nur nach rechts und erst, wenn man in der Region Platz 1 geworden ist. Eine Reise kostet einen Tag je Etappe. Platz 1 der Hauptstadt (letzte Spalte) gewinnt den Lauf.
- **Kalender:** Turnier an jedem 10. Tag (Tag 10, 20, 30 …), unabhängig davon, wann man angekommen ist.
- **Tagesaufgaben** statt eines Ruhetags für alle: siehe die Regeln oben.
- **Arena-Angebote** kommen aus der Rangliste der Region: Man kämpft gegen deren Gladiatoren (nie gegen den Boss außerhalb des Turniers). Ein Arenasieg bringt **Ehre** (Punkte der Rangliste), Gold, Ruhm und Ansehen; die Ehre bestimmt die Plätze unter dem Boss.
- **Kampfarten:** Duell (1:1), Doppel (2:2), Trio (3:3), Rudel (einer gegen eine Meute) und **Jeder gegen jeden** (einer der eigenen unter drei bis vier Gladiatoren, jeder für sich, der Letzte gewinnt; ab vier Gladiatoren in der Arena). Die Arena-Engine kennt dafür beliebig viele Seiten: Seite 0 ist 'evil', Seite 1 'good', jede weitere eine eigene Fraktion 'ffa2', 'ffa3' … (`arenaSideFaction`), sodass niemand Verbündeter eines Fremden ist; jede weitere Seite startet so weit wie möglich von den anderen; gewonnen hat die letzte Seite, die noch steht (bei Zeitablauf die mit dem meisten Leben).
- **Turnier:** ein K.-o.-Baum mit 8 Plätzen, 1 gegen 1, eine Runde pro Tag (Viertelfinale, Halbfinale, Finale). Der Boss ist an 1 gesetzt, dazu alle eigenen Kämpfer und die Besten der Rangliste. Kämpfe ohne eigene Beteiligung werden simuliert (mit der echten Engine). Turnierkämpfe folgen den Arenaregeln. Wer das Finale gewinnt, ist Platz 1 (auch ein fremder Gladiator, der den Boss schlägt).
- **Kost und Logis:** 2 Gold + 1 je Spalte, je Gladiator und Tag (Arbeit bringt das Doppelte).

#### Stand der Umsetzung (`ludus-tour.js`)
- **Karte und Regionen:** Die Welt kommt aus `buildWorld` (aus dem Lauf-Seed, nicht gespeichert). Jede Stadt ist eine Region (`ludusRegionEnsure`): ein Boss (`ludusBossMake`, Stärke 1,6 Orks der Regionsstufe, eine Güte besserer Ausrüstung; ein Geisterteam früherer Läufe, dessen Stufe passt, nimmt seinen Platz ein) und 9 Gladiatoren (0,6 bis 1,15 Orks der Regionsstufe). Regionsstufe = 1 + Spalte (höchstens 9), stärkere Arten gibt es erst weiter rechts (`ludusRegionKinds`).
- **Rangliste** (`ludusBoard`): der Champion (anfangs der Boss) auf Platz 1, dann alle nach Ehre. Eigene Kämpfer starten in jeder neuen Region mit 0 Ehre. Arenasieg: +10 Ehre je Gegner (+10, wenn ein Gegner mehr Ehre hatte), die Besiegten −5; Niederlage: −5, die Sieger +8. Turniersieg je Runde +15.
- **Aufstellung:** Am Kämpferkärtchen schaltet das Schwert-Symbol, wer heute antritt (`ludus.pick`). Die Grube nimmt alle Aufgestellten, die Arena die ersten so viele, wie die Kampfart braucht. Wer an einem Tag nicht kämpft, erholt sich um eine halbe Bettruhe.
- **Grube:** wie früher zwei oder drei Angebote (leicht, fair, mit ausgebauter Grube schwer), für die Aufstellung ausgesucht; `noDeath` in der Arena-Engine: niemand stirbt, auf keiner Seite. Lohn: Erfahrung (Grube Stufe 3: +25 %) und das teuerste Stück aus der Ausrüstung der Gegner.
- **Arena** (`ludusArenaOffers`): Angebote aus den Gladiatoren, die heute in die Arena gekommen sind (siehe die lebende Welt), nie der Champion. Die Aussichten werden mit 4 Probekämpfen geschätzt; der Preis ist (14 + 9 × Stufe) × Faktor der Kampfart × (1,6 − 1,1 × Aussichten), zwischen halb und doppelt. Dazu Ruhm, Ansehen (5 bis 12 nach Risiko) und Ehre. Die Turnierhalle hebt Arena- und Turnierpreise um 25 % bzw. 50 %.
- **Kost und Logis** (`ludusPayUpkeep`): jeden Abend; reicht das Gold nicht, wird nichts bezahlt und am nächsten Morgen kommt der Schuldkampf (Duell gegen einen Gladiator der Region) ohne Gold, Erfahrung oder Ehre; fällt er auf einen Turniertag, kommt er nach dem Turnier. Die Gladiatoren der Welt zahlen dasselbe; wer weniger als drei Tage Kost hat, arbeitet oder geht (wenn wagemutig) in die Arena.
- **Turnier** (`ludusTourneyStart`): an jedem 10. Tag in der Region, in der man ist. 8 Plätze für Teams: das Champion-Team an 1, die Schule, die Besten der Tabelle; gesetzt wie üblich (1–8, 4–5, 2–7, 3–6). Eine Runde pro Tag; eigene Kämpfe gegen Fremde werden gespielt, alle anderen mit der Engine ausgefochten (`ludusTourneySim`). Sieger des Finales wird Champion: ein eigener Kämpfer bringt 40 + 30 × Spalte Gold, Ruhm, Ansehen und eine Gabe, und die Region gilt als gewonnen. Danach ändert sich die Region (20 % gehen, die anderen wachsen, Neulinge kommen).
- **Reise:** nur nach rechts und erst, wenn die Region gewonnen ist (Wegpunkte dazwischen sind frei); eine Etappe kostet einen Tag. Wer geht, gibt den Titel ab (der Beste der Region wird Champion). Platz 1 in der letzten Spalte gewinnt den Lauf.
- Entfallen: Wochenrangliste und Herausforderungen, Wochenkampf, Pflichtkampf nach 3 Tagen, Städteturniere, Aufrüstung der Städte, Referenzteams (der alte Kartenmodus und seine Bots).
- **Bot** (`tools/ludus-tour-bot.js`): spielt ganze Läufe. Erste Läufe (100 Tage): eine Ork-Schule gewann das erste Turnier an Tag 30 und verlor die nächsten zwei in Spalte 1; eine Goblin-Schule gewann erst das dritte. Gold sammelt sich an (über 500), die Miete drückt kaum. Das Balancing der Tournee steht noch aus.

#### Gnade oder Hinrichtung (`ludusVerdict` in `ludus-life.js`)
- Vom Nutzer: Wer in der Arena gewinnt, entscheidet über einen Verlierer, der noch lebt. Hinrichten bringt Ruhm, proportional zum Ruhm des Verlierers (wer oft hinrichtet, hat viel Ruhm und ist eine Ruhm-Piñata, wenn er selbst verliert); Verschonen bringt Gold und eine gute Beziehung zum Verlierer. Wer oft hinrichtet, läuft Gefahr, selbst hingerichtet zu werden. So hat die KI einen Anreiz und der Spieler eine Abwägung.
- **Regeln:** gilt in der Arena und im Turnier (nicht in der Grube, nicht beim Schuldkampf). Hinrichten: der Verlierer stirbt, der Sieger bekommt 2 + die Hälfte von dessen Ruhm. Verschonen: der Verlierer zahlt Lösegeld aus seinem Gold (höchstens 10 + 6 × Regionsstufe) und ist dem Sieger verbunden (+2, wer nichts zahlen kann +3). Jeder Arenasieg bringt 1 Ruhm. Jeder Gladiator hat eigenen Ruhm und eine Henker-Bilanz (`execs`).
- **Die KI** (auch über die eigenen Gladiatoren, wenn sie verlieren) richtet hin, wenn 0,7 × Wagemut + 0,03 × Ruhm des Verlierers + 0,12 × seine Hinrichtungen − 0,25 × Beziehung über 0,55 liegt; kein Würfel. In den ersten drei Kämpfen eines Laufs bleiben die eigenen verschont (wie bisher).
- **Der Spieler** entscheidet nach einem gewonnenen Arenakampf für jeden lebenden Verlierer (Tafel „Das Urteil“); bis dahin geht der Tag nicht weiter.
- Gemessen (drei Bots, 120 Tage): 100 bis 120 Hinrichtungen in der ganzen Welt, die drei Berühmtesten mit Ruhm 23 bis 60; die Bots richteten 6 bis 15 Mal hin und verschonten 51 bis 73 Mal (sie richten hin, wenn es mindestens 5 Ruhm bringt).

#### Beziehungen und Handel
- **Beziehung** (−3 … 3): ein Gladiator der Welt zur Schule (`bond`) und zu jedem anderen (`rel`). Verschonen: der Verschonte +2 zum Sieger (+3, wenn er nichts zahlen konnte). Hinrichten: wer mit dem Hingerichteten befreundet war (+1 und mehr), −2 zum Henker. Ein Geschenk (5 Gold je Stufe des Beschenkten) +1. Ein Verkauf an ihn +1.
- **Handel auf der Karte:** seine Stücke kaufen für Wert × (1,3 − 0,1 × Beziehung); ihm Stücke aus dem Vorrat verkaufen, die besser sind als was er trägt, für Wert × (0,6 + 0,05 × Beziehung), wenn er so viel Gold hat (er legt das Stück gleich an).
- **Die KI handelt auch:** Wer knapp bei Kasse ist (weniger als drei Tage Kost), verkauft am Abend sein bestes Stück an den Reichsten seiner Region, der es brauchen kann, für Wert × (0,8 + 0,05 × Beziehung).

#### Herausforderungen (`ludusChallenge` in `ludus-life.js`)
- **Fordern:** auf der Karte eines Gladiators der Region fordert der ausgewählte eigene Kämpfer ihn zum Duell am nächsten Tag in der Arena. Nicht den Champion oder Boss (die trifft man im Turnier), nicht kurz vor oder während eines Turniers, nicht wer schon eine Verabredung hat.
- **Annahme ohne Würfel:** er nimmt an, wenn er der Schule grollt (Beziehung −1 oder schlechter), wenn er sich für ebenbürtig hält (Stärke mindestens 0,8 der des eigenen Kämpfers) oder wenn er wagemutig ist (0,7 und mehr). Sonst lehnt er ab und verliert 5 Ehre. Die Karte sagt vorher, was er tun wird.
- **Das Duell** steht am Tag als eigenes Angebot oben in der Arena, mit dem genannten eigenen Kämpfer (egal welche Aufgabe er hat). Es zahlt den anderthalbfachen Preis, der Sieger bekommt 10 Ehre mehr und 1 Ruhm mehr. Der Herausgeforderte steht an dem Tag für niemand anderen bereit.
- **Wer nicht antritt, kneift:** endet der Tag ohne das Duell, verliert der eigene Kämpfer 10 Ehre, der andere bekommt 5. Die Abendvorschau warnt davor. Wer eine Verabredung hat, kämpft vorher nicht mehr (er schont sich); fällt der Gegner trotzdem aus (tot), verfällt das Duell ohne Strafe.
- **Die KI fordert auch:** jeden Morgen (höchstens alle 3 Tage, nicht vor einem Turnier) fordert der eifrigste Gladiator der Region den eigenen Kämpfer mit der meisten Ehre heraus, für heute. Eifer = Wagemut + 0,3 × Groll gegen die Schule + 0,3, wenn der Eigene höchstens 30 Ehre vor ihm liegt; ab 1,15 fordert er.
- **Fehden unter sich:** in der Arena des Abends kämpfen verfeindete Gladiatoren (Beziehung −2 oder schlechter, in eine Richtung reicht) zuerst gegeneinander, auch in den anderen Regionen; die Chronik nennt es Fehde.

#### Bündnisse bei „Jeder gegen jeden“ (`ludusPacts` in `ludus-life.js`, `arenaAllied` in `arena.js`)
- **Regel:** Verbündete greifen einander nicht an, solange noch irgendeine andere Seite steht; danach ist das Bündnis vorbei, und sie fechten es unter sich aus. Die Engine fragt das in `areHostile` ab, also gilt es für Spieler, Besessene und KI gleich.
- **Die Schule fragt** im Angebot je Gegner: wer ihr wohlgesinnt ist (Beziehung 1 und mehr), kommt umsonst; neutral oder misstrauisch für 6 Gold je seiner Stufe (das Gold geht an ihn); verfeindet (−2 und schlechter) gar nicht. Ein Bündnis je Kampf.
- **Die KI verbündet sich selbst:** zwei Gegner im Feld, deren Beziehungen in beide Richtungen zusammen 3 oder mehr ergeben, stehen zusammen (paarweise). Das Angebot zeigt es vorher an.
- **Nach dem Kampf:** ein gehaltenes Bündnis macht den Verbündeten der Schule um 1 gewogener. Wer einen Verbündeten schlägt, solange das Bündnis gilt (geht nur mit einem besessenen Gladiator), begeht Verrat: das Bündnis bricht sofort, der Verratene wird zum Feind (−3), die Chronik erzählt es.
- **Drei Teams zu zwei** (`teams`, ab zwei eigenen Gladiatoren und vier in der Arena): zwei eigene gegen zwei Teams der Region. Die Teams bilden sich selbst: erst wer sich mag (Beziehungen beider Richtungen zusammen 2 oder mehr), der Rest nach Stärke. Ein Bündnis schließt man mit einem ganzen Team (Preis = Summe der Einzelpreise, keins, wenn einer verfeindet ist); zwei Teams verbünden sich selbst, wenn sie sich im Schnitt je Paar mit 3 oder mehr mögen. Preis 2,2-fach.
- **Abends unter sich:** kommen mindestens fünf Gladiatoren in die Arena der Region, tragen die vier schwächsten ein „Jeder gegen jeden“ aus, mit denselben Bündnisregeln (von der Engine ausgefochten). Ein gehaltenes Bündnis (beide leben) bringt beiden +1 zueinander; so wachsen Freundschaften und Lager. Die Chronik nennt Bündnisse und den Letzten, der stehen bleibt.
- Leitsatz (Nutzer): „Verlieren macht Spaß“ — der Modus spielt sich wie ein Roguelike; Tod und Hinrichtung der ganzen Schule bleiben hart.

#### Der Rivale (`ludus-ghosts.js`, nach dem Leitsatz „Verlieren macht Spaß“)
- **Wer einen Gladiator der Schule tötet oder hinrichtet, wird zum Rivalen** (`ludusMeta.rivals`, die fünf mit den meisten Opfern): er überlebt den Lauf mit Name, Art, Ausrüstung, Ruhm, Hinrichtungen und seinen Opfern (wen, wie, an welchem Tag). Er ist der Schule verfeindet (−3) und wagemutig, fordert also gern heraus und richtet gern hin.
- **Rang:** Opfer + überlebte Läufe ergeben den Titel: Rivale, ab 3 Erzrivale, ab 6 Angstgegner (Begriffe aus dem Sport). Ein Aufstieg steht in der Chronik; Karte und Rangliste zeigen den Titel.
- **Er wächst und jagt:** mit jedem neuen Lauf eine Stufe mehr; er beginnt in der Region, deren Stufe zu ihm passt (Regionsstufe = seine Stufe − 1, mindestens die erste). Alle 4 Tage zieht ein Rivale, der woanders ist, eine Region näher an die Schule (auf den Wegen, Wegpunkte werden durchquert; nicht während eines Turniers, nicht als Champion). Er wandert nicht nach rechts ab und tritt nicht als Legende ab.
- **Rache:** wer aus der Schule ihn tötet oder hinrichtet, bekommt +5 Ruhm, und er ist für immer fort (stirbt er anders, ebenso). Seine Freunde (Beziehung zu ihm 1 und mehr) grollen der Schule (−2). Keiner von ihnen tritt an seine Stelle: Rivale wird man nur durch eigene Tat (einen Gladiator der Schule töten oder hinrichten).
- **Abgrenzung zu einem fremden Patent** (US 10,926,179 B2 und Fortsetzungen, Warner Bros., bis etwa 2036; geprüft im November 2026, keine Rechtsberatung): dessen Hauptansprüche decken ab, dass eine Begegnung des Spieler-Avatars mit Gegner A die Werte eines **anderen** Gegners B ändert (auch über einen Rang in einer Fraktionshierarchie). Regel für dieses Spiel: eine Tat der eigenen Gladiatoren ändert nur den Betroffenen selbst und die eigene Schule; Ausnahme ist der allgemeine Groll von Freunden eines Getöteten (verbreitete Mechanik mit Vorbildern vor 2015). Kein Nachfolger übernimmt die Rolle eines Rivalen. Er heißt schlicht „Rivale“ (englisch „Rival“, im Code `ludusRival…`).
- **Eigenheiten** (echte Kampfregeln, als Gabe „Rivale“): beim Entstehen eine Stärke und eine Schwäche, mit jedem Rang eine Stärke mehr (Erzrivale 2, Angstgegner 3). Feste Regel aus seiner Kennung, kein Würfel; nie dieselbe Art doppelt. Stärken: flieht nie, immun gegen Betäubung oder Blutung, Lebensraub, Dornen, Berserker, Leben, Stärke, Verteidigung, Heilung beim Fall eines Feindes, weniger Schaden durch Schnitt, Stich oder Hieb. Schwächen: mehr Schaden durch Schnitt, Stich oder Hieb (×1,6: die richtige Waffe wählen), zerbrechlich, kann nicht sprinten, hohe Ausdauerkosten, langsam. Die Karte zeigt sie.
- **Die Bühne:** steht ein Rivale im Kampf, hält der Kampf am Anfang an: Name und Rang, Art, Stufe und Ruhm, seine Opfer, seine Eigenheiten und ein Spruch. „Kämpfen“ lässt ihn los.
- Ein nicht beendeter Lauf schreibt seine Rivalen so zurück, wie sie gerade sind; die Tafel am Ende eines Laufs zeigt alle.

#### Das Vermächtnis (`ludus-legacy.js`, Leitsatz „Verlieren macht Spaß“)
- **Arten lernt man durch Taten:** eine neue Schule kann eine der sechs Anfangsarten sein oder jede Art, gegen die eine frühere Schule einen Kampf gewonnen hat oder die für sie gekämpft hat (angeheuert). Die Chronik meldet jede neu gelernte Art. Der Debug-Schalter „alle Kreaturen“ ist aus (alte Spielstände werden einmal umgestellt).
- **Das Erbstück:** am Ende eines Laufs (Tod, Hinrichtung oder Titel des Landes) bietet die Tafel die drei besten Stücke der Schule an (was die letzten Kämpfer trugen und was im Vorrat lag); eins wählt der Spieler, sonst gilt das beste. Der erste Gladiator der nächsten Schule trägt es.
- **Trophäen:** jeder Rivale, an dem der Spieler Rache nimmt, ist eine Trophäe; jede gibt neuen Schulen 5 Gold mehr zum Start, höchstens 50.
- **Halle der Gefallenen:** die letzten 24 Toten der eigenen Schulen: Name, Art, Stufe, Tag, gefallen oder hingerichtet und durch wen. Der Startbildschirm zeigt die letzten acht.

#### Das Dungeon der Region (`ludus-hub.js`, `dungeon-gen.js`)
- Vom Nutzer: Die 3D-Ansicht im Ludus ist ein prozedural erzeugtes, zusammenhängendes Dungeon, neu für jede Region; alle Gladiatoren sind darin sichtbar, in dem Raum, der zu ihrer Tätigkeit passt.
- Vom Nutzer (November 2026): **Parität mit der Kampagne.** Das Dungeon wird aus denselben Bausteinen gebaut wie die Kampagne und sieht genauso aus; der Generator ist derselbe, mit dem später die KI im Kampagnenmodus eigene Dungeons baut.
- **Der Generator** (`dungeon-gen.js`, `dungeonGen`): nimmt eine Liste von Räumen (Kampagnen-Raumtyp, Breite, Höhe, Becken, Bauplatz) und einen Seed. Die Räume liegen gemischt auf einem lockeren Raster aus Zellen (feste Zellgröße, damit ein Ausbau den Raum nicht verschiebt), etwas versetzt; Gänge verbinden Nachbarn (ein Baum und drei Schleifen mehr) und schneiden nie durch einen Raum. Wände am Boden sind verstärkt (der Look eines eroberten Dungeons), der Rand ist Grundgestein. Ergebnis: das Kachelraster der Kampagne (`emptyTile`) und die Lage jedes Raums. `dungeonState` legt den Zustand drumherum an, den der Zeichencode der Kampagne liest.
- **Die Räume des Ludus als Kampagnenräume:** Taverne → Taverne (Fässer), Grube und Arena → Arena (Bänke, Podeste), Trainingsraum → Trainingskammer (Puppen), Schmiede → Schmiede (Esse, Regale), Bücherei → Bibliothek (Regale), Tempel → Tempel (Altäre), Turnierhalle → Thronsaal (Sitz des Champions), Werkstatt → Lagerraum (mit Erz und Barren), Badehaus → Raum mit Wasserbecken, die Gasse der Ereignisse → ein Raum mit dem Eingangsschacht (3 × 3; Gäste kommen aus ihm und gehen hinein zurück). Die Größe wächst mit der Ausbaustufe; ein nicht gebauter Raum ist ein Bauplatz (unbeanspruchter Boden).
- **Gezeichnet wird mit dem Code der Kampagne:** die 3D-Ansicht ist eine zweite Instanz von `view3d.js` (`makeView3D`), gefüttert von `draw2d` im Sammelmodus wie im Level. Während der Ludus zeichnet, leiht er dem gemeinsamen Code seine Welt (`state`, Weltgröße, Kamera, `View3D`) und gibt sie danach zurück. Darum gelten Relief, Bildeffekte, Stimmungslicht und Schatten aus den Optionen auch hier, und jede neue Kampagnen-Grafik erscheint ohne Zusatzarbeit im Ludus.
- **Wer wo steht:** Gladiatoren der Region nach ihrem Tagesplan (Grube, Arena, Ruhe in der Taverne, Arbeit in der Werkstatt), der Champion in der Turnierhalle. Die eigenen mit rotem Ring nach ihrer Aufgabe (Kämpft: Turnierhalle, Ruht: Taverne, Badet: Badehaus, Trainiert: Trainingsraum, Arbeitet: Werkstatt), der ausgewählte und ein angeklickter mit goldenem Ring; während eines Ereignisses steht der ausgewählte in der Gasse. Alle sind echte Kreaturen mit ihrer Ausrüstung; sie warten und laufen Kachel für Kachel durch ihren Raum, nie durch ein Möbelstück.
- **Kamera:** ein Reiter fährt sie zu seinem Raum (Karte und Rangliste: Turnierhalle), ein angeklickter Gladiator holt sie zu seinem. Ziehen dreht die Sicht etwas, das Rad zoomt.
- **Anklicken:** ein eigener wird ausgewählt; ein Fremder zeigt seine Karte (Art, Stufe, Platz, Ehre, Siege, Niederlagen, Getötete, Leben, heutiger Plan, Ausrüstung, Geschichte mit der Schule) mit „Anheuern“ (jeder außer dem Champion, wenn ein Platz frei ist).

#### Bedienung (aus einem Durchgang über die echte Seite, `tests/ludus-walk.js`)
- **Heute Abend:** Die Kämpferkarte zeigt, was der Abend bringt, wenn der Tag jetzt endet: je Gladiator die Wirkung seiner Aufgabe (Heilung, Lohn, Erfahrung und Kosten des Trainings, oder warum er stattdessen ruht), Kost und Logis, und Warnungen (wer mit weniger als 35 % Leben kämpfen soll, wenn das Gold nicht für Kost und Logis reicht).
- **Grube:** bis zu drei Angebote, mit der besten Aussicht zuerst; „Leicht/Fair/Schwer“ richtet sich nach der Aussicht selbst (ab 65 % leicht, ab 35 % fair). Keine Lava-Arenen in der Grube (dort stirbt niemand). Der Ausbau der Grube gibt +25 % und +50 % Erfahrung.
- **Ergebnis** nennt auch nach einer Niederlage die gewonnene Erfahrung; die Tagesnotiz (Aufgaben, Kost) steht dahinter, mit „·“ getrennt.
- **Obere Leiste:** Kost und Logis pro Tag (mit Warnung, wenn das Gold nicht reicht), Tage bis zum Turnier bzw. die laufende Turnierrunde.
- **Wo was ist (Stand nach dem Team-Umbau):**
  - **Kaderleiste** (links oben): jeder eigene Gladiator mit Leben und Laune, daneben seine Aufgabe (Kämpft, Ruht, Badet, Trainiert, Arbeitet). „Heute Abend“ darunter warnt vor Unglücklichen (unter 30; unter 20 gehen sie am Abend).
  - **Rangliste:** oben die Tabelle der Teams (mit den Abkommen der Schule), darunter die Gladiatoren mit ihrem Team; dazu die Chronik.
  - **Karte eines fremden Gladiators** (im Dungeon anklicken): Werte, Team und Kasse, Zufriedenheit, Rivale; darunter eine Reihe Knöpfe (Herausfordern, Geschenk, Schonungsabkommen, Bündnis, Anheuern oder Abwerben) mit je einer Zeile, was folgt; Handel und die Regeln zum Aufklappen.
  - **Werte** (Tab): die Zufriedenheit mit ihren Teilen (Kameraden im Raum, Ansprüche, Komfort, Freunde) und die Kampfkraft, die daraus folgt.
  - **Tempel, Badehaus** (Tabs): Ausbau und die Stimmung der Schule.
  - **Arena:** Doppel und Trio nennen das Team vorn; bei „Jeder gegen jeden“ stehen Kampfbündnisse für den einen Kampf.
  - **Ereignisse:** Angebote anderer Teams für Gladiatoren der Schule, unglückliche Fremde, die zur Schule wollen.
  - **Ende eines Laufs:** Vermächtnis (Erbstück wählen, gelernte Arten, Trophäen), Halle der Gefallenen, die Rivalen.

#### Die lebende Welt (`ludus-life.js`)
Vom Nutzer: Die Gegner in Grube und Arena sind echte Gladiatoren, die sich selbst entscheiden, dort anzutreten.
- **Gladiatoren sind Kämpfer wie die eigenen:** derselbe Datensatz wie ein Mitglied des Teams (Stufe, Erfahrung, Leben, Ausgeruhtheit, echtes Inventar, Fähigkeiten, Gaben) plus Gold, Ehre, Siege, Niederlagen, Getötete und Wagemut (`bold`). Sie kämpfen mit genau diesen Werten (`ludusOppGroup` nimmt ihren Datensatz), und was ein Kampf mit ihnen macht, bleibt (Wunden, Erfahrung, verlorene Ausrüstung). Wer sich der Schule anschließt, bringt alles mit; wer sie verlässt, nimmt es mit.
- **Das ganze Land lebt vom ersten Tag an:** Alle Regionen werden zu Beginn gefüllt.
- **Morgens** entscheidet jeder Gladiator der eigenen Region (`ludusLifePlan`): unter 55 % Leben, verletzt oder am Tag vor dem Turnier ruht er; sonst Grube oder Arena (Wagemutige öfter Arena) oder Ruhe. Der Champion geht nur ab und zu in die Arena und ist außerhalb des Turniers nicht herausforderbar. Die Rangliste zeigt, wer heute wo ist.
- **Grube und Arena des Spielers** bieten nur, wer heute dort ist: in der Grube Gruppen so groß wie die Aufstellung, nach Stärke gestaffelt, die Aussichten werden geprüft und leicht/fair/schwer ausgewählt; in der Arena zwei Duelle (Mitte und Spitze), Doppel oder Trio, und ein Rudel aus den Schwächsten. Ist niemand da, gibt es heute nichts. Wer gegen den Spieler gekämpft hat, kämpft an diesem Tag nicht mehr. In der Grube nimmt der Spieler dem Besiegten sein bestes Stück wirklich ab.
- **Abends** kämpfen die übrigen gegeneinander (`ludusLifeEvening`), Paare ähnlicher Stärke: in der eigenen Region mit der echten Engine (`ludusLifeBout`), in den anderen Regionen geschätzt (Siegchance nach Stärke hoch 1,5; Stärke = Art und Stufe, Ausrüstung, Wunden; der Verlierer eines Arenakampfs stirbt mit 6 %). Folgen wie beim Spieler: Erfahrung (gleiche Formel), Wunden, in der Grube das beste Stück des Verlierers (getragen, wenn besser, sonst verkauft), in der Arena Gold und Ehre, Tote. Wer ruht, heilt die Hälfte.
- **Einkauf:** Gladiatoren mit Gold kaufen bessere Ausrüstung, eine Güte über der getragenen, bis eine Güte über dem Üblichen der Region.
- **Turniere:** Alle Regionen haben am selben Tag Turnier; außerhalb der eigenen Region wird es aus den besten acht geschätzt. Turnierkämpfe in der eigenen Region ohne Spieler laufen mit der echten Engine und können töten.
- **Wanderung:** Nach den Turnieren zieht, wer 2 Stufen über der Stufe seiner Region steht (und nicht Champion ist), in die am wenigsten volle Region rechts davon (über Wegpunkte hinweg). Neulinge entstehen nur in der ersten Spalte; eine Region mit weniger als 6 Gladiatoren bekommt Zugereiste.
- **Chronik:** In der Rangliste steht alles aus der eigenen Region (Beute in der Grube, Tote, Turniersieger, wer weiterzieht oder ankommt, Neulinge), aus anderen Regionen nur Tode und Turniersieger der nächsten zwei Spalten (dorthin geht der Weg).
- **Namen:** Jeder Gladiator hat Vor- und Beinamen (20 × 22), eindeutig im ganzen Land.
- **Champions ziehen auch weiter**, eine Stufe später als die anderen (3 über der Regionsstufe); den Titel übernimmt der mit der meisten Ehre. In der letzten Spalte tritt ab, wer herauswächst (als Legende).
- **Gemessen** (Bot, `tools/ludus-tour-bot.js`, vier Arten, 180 Tage; der Bot geht in die Arena ab 60 % Aussicht, sonst in die Grube, ruht unter 50 % Leben):
  - Vorher (Champions blieben für immer): 1 bis 4 Regionen; ein Bot hing über 90 Tage an einem Elfen der Stufe 7 in einer Region der Stufe 2; rechts Stufe 12 bis 13 im Schnitt (Spitzen 17); bis 3700 Gold übrig.
  - Jetzt: 17 von 20 Turnieren gewonnen, 3 bis 5 Regionen in 180 Tagen. Das Feld einer Region liegt im Schnitt 1 bis 2 Stufen über der Regionsstufe, der Champion 2 bis 3; die eigenen Kämpfer liegen zur Turnierzeit 3 bis 5 Stufen über der Regionsstufe (sie kämpfen jeden Tag). Die letzte Spalte hat Stufe 8 bis 10. Gold am Ende 40 bis 1500.
  - Damals offen: Ein ganzer Lauf über alle 11 Spalten dauerte 330 bis 360 Tage (30 Tage je Turnier). Gelöst mit Turnier alle 10 Tage und Tagesaufgaben (nächster Punkt).
- **Gemessen mit Tagesaufgaben, täglicher Kost und Turnier alle 10 Tage** (vier Bots, 150 Tage; der Bot lässt Verletzte ruhen, einen arbeiten, wenn das Gold knapp ist, den Schwächsten trainieren, wenn genug da ist):
  - 2 von 4 Schulen gewannen den Lauf (Tag 113 und 133), eine stand an Tag 150 in Spalte 5, eine rutschte ab (ab Spalte 3 elf Turniere verloren, oft verschuldet).
  - 24 bis 45 Tage ohne Kampf (Ruhe, Arbeit, Training). Gold am Ende 215 bis 3500.
  - Vorher gefunden und behoben: (1) Ein einzelner Kämpfer kam aus der Schuld nie heraus (jeden Morgen Schuldkampf, abends wieder keine Kost) — jetzt isst, wer die Schuld abkämpft, an dem Tag umsonst. (2) Gaben „Goldgierig“ stapelten sich bis ins Vielfache (eine Schule hatte 38 790 Gold) — Gold und Erfahrung aus Gaben sind jetzt insgesamt auf das Doppelte begrenzt.
  - Ein Tag dauert etwa eine halbe Sekunde (vier Bots gleichzeitig: 1,7 s).

#### Läden, Räume, Team und Vorrat

Aus den ersten Fassungen des Ludus gilt noch:

- **Schmiede:** täglich wechselndes Angebot, Verkauf, das Aussehen eines Stücks neu würfeln. Zwei Waffen und das Waffensystem gelten auch im Ludus (Abschnitt 7.7); zwei Einhandwaffen heißen Doppelführung.
- **Bücherei:** drei Bücher am Tag (Fähigkeiten passend zur Art, Preis nach Kraft); gelernt wird mit den Regeln des Hauptspiels (Plätze, die schwächste wird ersetzt), von einem gewählten Mitglied aus dem Vorrat. Dazu zwei **Schriftrollen** am Tag.
- **Räume** (`LUDUS_ROOMS`) werden mit Ansehen gebaut und in Stufen ausgebaut. Sie gehören zum Lauf und beginnen mit jeder neuen Schule von vorn: Taverne (3 Stufen, von Anfang an: besseres Huhn, stärkerer Schlaf), Grube (3, Stufe 1 kostenlos: Erfahrung +25 % und +50 %), Schmiede (4: die Güte der Ware und die **Sorten** einzeln, `LUDUS_CATS`), Bücherei (3: die Stärke der Fähigkeiten), Turnierhalle (2: höhere Preise), Trainingsraum (3: eine Runde am Dummy gibt Erfahrung ohne Schaden, kostet Gold), Tempel und Badehaus (je 3). Ein ungebauter Raum ist ein Bauplatz. Über die Läufe bleiben nur Rekorde, Rivalen, Geister und das Vermächtnis; eine eigentliche Meta-Progression ist **offen**.
- **Team:** Jedes Mitglied hat eigene Ausrüstung, Wunden, Erfahrung, Fähigkeiten, Bücher und Gaben. Fällt eines, ist es weg (und in der Welt tot); der Lauf endet, wenn die ganze Schule gefallen ist. Nach einem Turniersieg wählt der Spieler auch, wer die Gabe bekommt.
- **Gemeinsamer Vorrat** (`ludus.stash` für Ausrüstung, `ludus.bookbag` für Bücher): Ein Mitglied trägt nur, was es anhat; Einkäufe, Beute und Funde landen im Vorrat. Der Reiter „Inventar“ zeigt alles als Gitter mit den Bildern des Spiels (der Rand zeigt die Güteklasse, ein Buchstabe in der Ecke den Träger). Ein Stück wird angelegt, weitergegeben oder abgelegt.
- **Schriftrollen:** Die Zauber der Götterhand (heilen, wecken, Fluch, Eile, Feuerball, Blitz, lähmen) gibt es im Ludus nur als Schriftrollen zum einmaligen Gebrauch: aus der Bücherei, als Beute (15 % nach einem Kampf, 40 % nach einem Turnier) oder aus Ereignissen. Herbeirufen gibt es nicht.
- **Ereignisse** (`ludus-events.js`): kurze Geschichten mit Wahlmöglichkeiten, dazu Möglichkeiten, die ein Merkmal der Art freischaltet (Skelett: Falle stellen, Dieb: Beutel stehlen, Troll: Armdrücken). Sie spielen in einem eigenen Raum des Dungeons (der Gasse), in dem die Beteiligten mit ihrer echten Ausrüstung stehen, sodass sich die Lage lesen lässt (sind die Banditen schlecht bewaffnet?). Nach der Wahl kommt ein Nachspiel. Ein Ereignis ist Daten: `make()` (kann es jetzt passieren, wer spielt mit?), `text()`, `options` mit `run()`.
- **Arenen** (`arena-stages.js`): Neben der offenen Grube und den Höhlen gibt es geformte Kampfplätze: Engpass, Brücke über Lava, Ring, Lavainsel, Säulenhalle und Gassen. Die Probekämpfe der Grube spielen auf derselben Karte wie der echte Kampf (`fixedMap`), sonst stimmte die Schätzung nicht.
- **Tempo:** Ein Kampf gibt dreieinhalbmal so viel Erfahrung wie in der Kampagne (`LUDUS_XP_MULT`), denn ein Lauf ist kurz.
- **Seltenheit:** Späte Arten sind mit Absicht stärker (Abschnitt 6.8) und seltener unter den Gegnern: Episch etwa ein Fünftel so oft wie Gewöhnlich, Legendär etwa ein Zwanzigstel, Lich und Drache fast nie (`creatureRarity` in `budget.js`).
- **Seiten:** Wer in welchem Lager beginnt, wird je Kampf aus dem Seed gewürfelt (`swapSides`), damit Karten ohne Gleichgewicht nicht immer dieselbe Seite begünstigen.
- **Geister** (`ludus-ghosts.js`): Endet ein Lauf, wird das ganze Team (Kreaturen, Stufen, Ausrüstung, Gaben, Fähigkeiten) gespeichert, höchstens zehn. In einem späteren Lauf wird ein Geisterteam, dessen Stufe passt (Regionsstufe + 2, ±1), Boss einer Region; im Turnier geschlagen, tritt es ab.
- **Früher:** Wochen- und Pflichtkämpfe, Wochenturniere mit Seed-Rangliste, der klassische Modus und der alte Kartenmodus mit Städteturnieren sind durch die Tournee ersetzt (die Einzelheiten stehen in der Git-Geschichte).

#### Offen und Vorschläge

- **Globale Rangliste ohne Server** *(Vorschlag)*: ein fester Seed je Woche (aus dem Datum), alle Spieler treffen dieselben Gegner, die Ergebnisse lassen sich vergleichen; ein echtes Online-Ranking später als optionales Backend.
- **Kopplung Hauptspiel ↔ Ludus** *(Vorschlag)*: lose und einseitig stark. Das Hauptspiel schaltet Inhalte frei, der Ludus gibt Sachwerte zurück (Zauber, Artefakt-Funde, Ruhm-Titel), aber keine Zahlenvorteile für die Kampagne. Kreaturen aus der Vault als Startoption; aus dem Ludus ins Hauptspiel nur als Verbündeter über die Vault.
- **Meta-Progression** über Läufe: offen (die alte Idee, den Ludus mit Ruhm dauerhaft auszubauen, ist verworfen; die Räume gehören zum Lauf).
- Das Balancing der Tournee steht noch aus.

### 10.4 Gaben im Ludus

*(Im Spiel, `gifts.js`.)* Nach jeder gewonnenen Turnierrunde wählt ein Kämpfer eine von drei **Gaben**. Sie halten den Lauf über, stapeln sich und können ihn verbiegen: von „+20 % Tempo“ bis „immun gegen Betäubung, aber jeder Schlag kostet 30 % mehr Ausdauer“ oder „Zweihänder in einer Hand, aber keine Rüstung“.

- **Eine Gabe ist Daten:** `{id, name, rarity, power, fx:[{k, v, role}], wild}`, gespeichert in `ludus.fighter.gifts` und für den Kampf auf die Kreatur kopiert (`creature.gifts`). Ein neuer Effekt ist ein Eintrag im Katalog und ein Haken an der Regel, keine Verzweigung je Gabe.
- **Bausteine:** Faktoren auf Werte (`GIFT_MUL`: Stärke, Leben, Verteidigung, Tempo, Schlagtempo, Ausdauerkosten und -erholung, Ausweichen, erlittener Schaden, Erschöpfung, Zustandschance, Erfahrung, Gold) und Regeln (`GIFT_FLAG`: Immunitäten, Lebensraub, Dornen, dem Tod entgehen, Raserei, Ausfall- und Schützenhaltung, beidhändig, Zweihänder in einer Hand …). Lasten (keine Rüstung, kein Schild, kein Sprint, zerbrechlich) sind ebenfalls Regeln.
- **Kraft nach Seltenheit** (gewöhnlich 1,1 … legendär 5,6). Eine Last **erhöht** das Budget um 0,9 × ihre Kosten: Pakte sind stark, wenn sie wehtun. Manche Gaben *brauchen* eine Last (der Riese: Zweihänder in einer Hand braucht „keine Rüstung“ oder „kein Schild“).
- **Die Seltenheit** verschiebt sich mit dem Ruhm (Glück). Faktoren bleiben zwischen 0,35 und 3; Gold und Erfahrung aus Gaben zusammen höchstens das Doppelte.
- **Neigung:** Gaben werden nach dem gewichtet, was der Kämpfer besitzt (ein Zweihänder macht den Riesen dreimal so wahrscheinlich, ein Bogen den Schützen …), so entstehen Builds. Die dritte Karte ist die **Wildkarte**: eine Seltenheit höher und ohne Neigung gezogen, sie kann in eine neue Richtung zeigen.
- **Possession-fest und deterministisch:** Gaben ändern nur Zahlen und Regeln der bestehenden Systeme. Die Haken: `giftMul(c,key)` (Produkt), `giftOn(c,key)` (Regel vorhanden), `giftParam(c,key)` (Stärke der Gabe).
- **Noch nicht gebaut:** Sets (Gaben, die aufeinander reagieren), neu würfeln gegen Ruhm, Gaben im Eroberungsmodus (Kreaturen, die von Level zu Level bleiben), eine Gabe verbannen.
- **Vorbilder** (nur als Muster, keine Inhalte): Angebote mit Neigung und einer Wildkarte, Gaben als Daten, Seltenheit mit Glück, drei Karten je Aufstieg mit Stapeln, Pakte mit echtem Preis, wie in bekannten Roguelikes.

## 11. Darstellung und Bedienung

### 11.1 Figuren: SVG aus beweglichen Teilen

**Die Regeln heute** *(Nutzer, November 2026; die Stilregel steht auch in `CLAUDE.md`)*:

- **Kunstrichtung:** Das Spiel stellt auf SVG-Figuren aus beweglichen Teilen um (`svg-rig.js`, ein Baukasten von Kreaturenarten, die sich Teile, Bewegung und Werte teilen), im düsteren Stil. Gezeichnet werden sie als Pixel-Sprite (48 oder 64 Pixel hoch je Art, `SvgFigures.KINDS`) und glatt vergrößert. Alles wird Schritt für Schritt ersetzt; die Pixel-Sprites bleiben bis dahin als Legacy (Optionen → Kreaturen: Figuren oder Pixel (alt)).
- **Hände:** Kreaturen haben Hände, die halten, was sie tragen (der Griff einer Waffe liegt in der Faust), und damit schwingen; niemand schwingt, was er nicht hält. Die Hand führt: Sie bewegt sich von selbst, der Arm verbindet sie nur mit der Schulter, ohne eigenen Willen (zwei Knochen, inverse Kinematik, `armParts` in `svg-rig.js`; seit Ende November 2026). Keine eingebauten Werkzeuge.
- **Legacy:** Die alten Pixel-Sprites folgen noch der alten Regel: keine Hände, das Gehaltene ist die Hand, eine Handlung mit leeren Händen ist ein Schwungbogen (`anim.js`).

- **Augen zeigen die Seite** *(entschieden)*: Alles auf der Seite des Spielers oder neutral hat schwarze Augen mit weißen Pupillen, nur die Heldenseite hat weiße Augen mit schwarzen Pupillen. So erkennt man auch aus der Ferne, wer Freund und wer Feind ist.
- **Schwebende Hände** *(entschieden mit dem Nutzer, November 2026; vorher: keine sichtbaren Hände; seit Ende November 2026 mit Armen, siehe *Arme* unten)*: Kreaturen haben Hände, die frei neben dem Körper schweben. Die Hände halten, was die Kreatur trägt (der Griff einer Waffe liegt in der Faust), pendeln beim Gehen und schwingen mit dem Gehaltenen. Die alten Pixel-Sprites folgen bis zu ihrem Ersatz noch der alten Regel (das Gehaltene ist die Hand).
- **SVG-Figuren** *(entschieden mit dem Nutzer, November 2026; Umstieg nach und nach)*: Figuren werden aus Vektor-Teilen gebaut, die sich einzeln bewegen (`svg-rig.js`): Beine, Körper, Kopf mit Kiefer, Augen, Lidern und Brauen, Ausrüstung an den Teilen, schwebende Hände. Stil: düster (der Nutzer: der düstere Ork gewinnt gegen den klassischen). Ausgegeben werden sie als Pixel-Sprite, glatt hochgerechnet; die Pixelgröße ist noch offen und darf je Kreaturtyp verschieden sein (Idee des Nutzers: Bestien 24, Humanoide 48 oder 64, Riesen mehr; heute: Imp 24, Ork 48). Die Pixel-Sprites bleiben als Legacy im Spiel, bis alles ersetzt ist. Erste Arten: Ork, Imp (beide im Spiel; der Ork trägt seine echte Ausrüstung, *SVG-Figuren im Spiel* unten). Alle Arten teilen Teilenamen, Bewegung, Werte und einen Körperplan (siehe unten); Gene wählen das Aussehen, Werte formen den Körper, ein Seed würfelt beides und die Ausrüstung.
- **Gene für alle Kreaturen** *(Richtung mit dem Nutzer, November 2026; bei Imp und Ork umgesetzt)*: Jede Kreatur würfelt zuerst aus ihren **Genen** ihr Grundaussehen, danach formen ihre **Werte** es weiter.
  - **Kosmetische Gene:** Hautfarbe (zwischen zwei, drei Tönen der Art), Kopfform, Körperform, Beinform, Füße, Augenfarbe, Ohrform; später **Hautdetails** (Unreinheiten, Pickel, Vitiligo, Sommersprossen als zufällige Flecken-Ebene).
  - **Form-Achse:** ein Regler zwischen Extremen, links oval (schmaler, gestreckt), in der Mitte rund, rechts eckig; gebaut als Superellipse (Form zwischen Ellipse und Rechteck). Ein spitzes Kinn kommt obendrauf.
  - **Werte formen** (für alle Humanoiden gleich): Klugheit macht den Kopf größer (und den Kiefer kleiner), Stärke verbreitert die Schultern viel stärker als die Hüfte (Schultern ×0,8 bis ×1,3, Hüfte ×0,95 bis ×1,05) und macht die Hände größer, Gewandtheit gibt längere Beine und macht schlanker, Wildheit längere Hauer und finsterere Brauen.
  - **Narben:** wer k.o. geht, bekommt automatisch eine Narbe; jede hat einen festen Platz aus dem Seed, abwechselnd an Kopf und Körper.
  - **Fest je Art:** was eine Art ausmacht, bleibt (beim Imp: große Augen, kein Mund, Ohren, die mit der Stufe wachsen).
  - **Ansichten:** jede Figur hat eine Rückenansicht (kein Gesicht, Wirbelsäule, Getragenes auf dem Rücken vorn, gespiegelt), für Kreaturen, die von der Kamera weglaufen.
  - **Ebenen-Regel** *(vom Nutzer, für alle Kreaturen)*: Die Hierarchie der Teile bestimmt nur, wie sie sich bewegen; was vor was liegt, legt eine Tabelle je Ansicht fest (`LAYERS` in `svg-rig.js`, von hinten nach vorn). Vorn: Schatten, Schwanz, getragener Sack, Beine, Körper mit Bauch, Panzer, Gürtel, Schnalle, Schurz, Schulterplatten, Ohren (hinter dem Kopf), Kopf mit Gesicht, Waffe und Hände zuletzt. Hinten: Schatten, Schurz ganz unten, Beine, Waffe und Hände, Kopf mit Ohren (hinter dem Rücken), Rücken mit Wirbelsäule, Panzer, Gürtel, Schulterplatten, der Sack, der Schwanz ganz oben. Ein Teil, das nicht in der Tabelle steht, liegt mit dem Teil, an dem es hängt.
  - **Ein Körperplan für alle Humanoiden** *(vom Nutzer, November 2026)*: Alle Humanoiden kommen aus demselben Generator (`humanoidShapes` in `svg-rig.js`) und teilen Bewegung, Kleidung, Ausrüstung und Rüstung. Eine Art ist ein Tabelleneintrag (`HUMANOIDS`): Spannen ihrer Maße (Hüfthöhe, Rumpfhöhe, Hüft- und Schulterbreite, Beine, Kopf, Hände), Hauttöne und Augenfarben, ihr Gesicht (`FACES`: der Imp mit großen Augenhöhlen und ohne Mund, der Ork mit Schlitzaugen, Unterbiss und Hauern), ihre drei Fußarten, Gürtel (Strick oder Band), Extras (Ohren, Sack, Schwanz), Waffen und Voreinstellungen (Imp: Bestie, Wicht, Knolle; Ork: Krieger, Koloss, Späher). Aus den Genen entstehen Messpunkte (Schulterlinie und -breite, Taille, Hüfte, Beine, Kopfmitte, -breite und -höhe, Kinn, Handpunkte). Die Rüstung wird aus diesen Messpunkten berechnet, nicht gezeichnet (`GEAR`): der Helm ist der obere Teil des Schädels, etwas größer, bis zu den Brauen (mit Rand, Grat, Nasenschutz, beim Ork Hörnern); der Brustpanzer folgt dem Umriss des Körpers von den Schultern bis zur Taille; die Schulterplatten sitzen auf den Schultern und sind so groß, wie die Schultern breit sind; Gürtel und Schurz liegen an der Hüfte. So sitzt jedes Teil bei jeder Größe an der richtigen Körperpartie, wie die Waffe in der Faust. Ein Test prüft das für jede Art, jede Voreinstellung und schwache wie starke Figuren (`tests/smoke.js`). Neue Humanoiden (Goblin, Dunkelelf, Helden) brauchen nur einen Eintrag und, wenn nötig, ein Gesicht.
  - **Bausteine der Arten** (wie der alte Pixel-Baukasten `sprite-kit.js`: Kopf, Aufsatz, Körper, Beine, Rücken, Merkmale): Gesichter (`FACES`: Imp, Ork, Goblin mit Schlitzaugen, Hakennase und Grinsen voller Zähne, Rohling für den Troll mit Stirnwulst, Knollnase und kurzen Hauern, fein für Dunkelelf und Vampir mit schrägen glühenden Augen, auf Wunsch mit Fangzähnen, Schädel für das Skelett, Kapuzendunkel mit zwei Lichtpunkten für den Warlock), große Ohren (Goblin seitlich, Elf lang und hoch), Haare (lang mit Scheitel, zurückgekämmt mit Witwenspitze; ein Teil hinter dem Kopf), Kapuze, hoher Kragen, Umhang (von vorn das Futter, von hinten die Außenseite, schwingt beim Gehen), Robe statt Beinen (schwingt beim Gehen), Steinstacheln auf dem Schädel, ein Körper aus Knochen (Schlüsselbein, Rippen, Wirbelsäule, Becken, Beine aus je einem Knochen mit Knie; der Umriss bleibt unsichtbar erhalten, damit Rüstung passt), Kleidung statt Haut am Körper (`clothed`: Wams mit Ausschnitt, Hose an den Beinen). Alle hängen an denselben Messpunkten wie die Rüstung. Neue Füße: barfuß, spitze Schuhe, Knochen. Arten ohne Augenlider (das Skelett) blinzeln nicht.
  - **Der Mensch als Grundlage** *(vom Nutzer, November 2026: erst eine Kreatur, iterieren, bis der Stil sitzt; dann schneller oder mit mehreren Agenten)*: alle Kreaturen bringen einen gewissen **grimdark Realismus** mit, die Filter stilisieren genug. Referenz des Nutzers: ein Krieger in Plattenrüstung, ein Skelettkrieger in derselben Rüstung (ein Skelett ist ein Mensch ohne Fleisch), ein Mann in Leinenhemd und -hose, barfuß. Umsetzung: ein realistischer Körperplan (`realShapes`): etwa siebeneinhalb Kopflängen, Hals, abfallende Schultern mit Schulterkappe (keine Arme, die Hände schweben), Brustkorb, Taille, Becken, Ober- und Unterschenkel mit Knie (beim Gehen hebt sich das Bein, das Knie beugt sich), Formen als weiche Kurven durch Messpunkte. Gesicht mit Augenweiß, Iris, Lidfalte, Augenhöhlenschatten, Nase, Falten, Mund; kurze Haare, Bart nach Gen (Stoppeln, kurz, voll), Haarfarbe nach Gen (dunkel bis grau). Kleidung: ärmelloses Leinenhemd mit Falten und ausgefranstem Saum, Leinenhose (ohne Naht am Knie), barfuß oder Stiefel. Rüstung wie in der Referenz: Hörnerhelm mit Nasal, Kettenhaube (Ringe, das Gesicht frei), gestachelte Schulterplatten, Brustpanzer mit Folgen und Nieten, Gürtel mit Tasche, zerfetzter Wappenrock, Beinschienen mit Kniekacheln, Eisenschuhe, Dreiecksschild mit Totenkopf (die Hand hält ihn von hinten), Langschwert. Das Skelett übernimmt die Maße des Menschen, also sitzt dieselbe Rüstung genauso. Voreinstellungen: Veteran, Söldner, Bauer. Wenn der Stil sitzt, folgen die anderen Arten darauf.
    - **Grundform nach Maß** (Nutzer: erst die Basisform, Details wie Gesicht, Falten, Bart später; Referenz: ein Mann in Leinen als Pixelbild): die Maße sind an der Referenz abgemessen (77 Einheiten von den Sohlen zum Scheitel): Kopf schmal (etwa 7 breit, 10 hoch), kurzer dicker Hals, die Schultern hoch, breit und rund (Deltamuskel, wo der Arm hinge, etwa 22 breit), darunter der Brustkorb als Kasten (kaum Taille), das Hemd gerade bis knapp über den Schritt, die Hüfte etwa 16 breit, der Schritt auf knapp halber Höhe, die Hose weit, die Beine in leichtem A (Knie und Knöchel weiter außen als die Hüfte), die Füße etwas nach außen, die Hände hängen auf Hüfthöhe unter den Schultern. Ohne Rüstung kein Gürtel; mit Rüstung sitzt er schmal auf den Hüftknochen. **Arme** (Nutzer: in der Referenz hängen die Arme; wer Waffe oder Schild trägt, hat sie in der Regel angewinkelt): eine leere Hand hängt an der Hüfte, eine Hand mit Waffe oder Schild ist angewinkelt, auf Taillenhöhe und etwas vor dem Körper.
  - **Das Skelett, Knochen für Knochen** (Nutzer: die Einzelteile müssen korrekt aussehen; Referenzen: Schädel von vorn, Becken mit Oberschenkelknochen, Brustkorb mit Wirbelsäule, Unterschenkel und Fuß): Schädel aus Hirnschädel (Schläfen schmaler, Jochbögen unter den Augen breiter, Nähte), eckig-runden Augenhöhlen mit Brauenwulst, birnenförmiger Nasenöffnung mit Scheidewand, Oberkiefer mit acht Zähnen; der Unterkiefer ist ein eigenes Teil mit acht Zähnen (klappt beim Brüllen auf). Sieben Halswirbel, zwölf Brustwirbel, fünf Lendenwirbel mit Querfortsätzen; S-förmige Schlüsselbeine mit Schultergelenk, Schulterblätter hinter dem Brustkorb; Brustbein aus Griff, Körper und Schwertfortsatz; zwölf Rippenpaare (sieben über Knorpel zum Brustbein, drei zum Rippenbogen, zwei freie), ihr hinterer Teil dunkler zwischen den vorderen. Becken aus zwei Darmbeinschaufeln, Kreuzbein mit Löchern, den Löchern unten im Becken, Schambeinfuge. Oberschenkelknochen mit Kopf in der Hüftpfanne, Hals, großem Rollhügel, nach innen geneigtem Schaft und Gelenkknorren am Knie; Kniescheibe; Schienbein mit Gelenkfläche und Innenknöchel, dünnes Wadenbein außen mit Außenknöchel; Fuß aus Fußwurzel, fünf Mittelfußknochen und Zehen. Knöcherne Fäuste. Von hinten: keine Zähne, kein Brustbein, kein Knorpel; Schulterblätter und die Dornfortsätze der Wirbelsäule über den Rippen, am Schädel das Hinterhauptsloch. Die Maße bleiben die des Menschen, die Rüstung sitzt gleich. Der Brustkorb endet auf Taillenhöhe (Nutzer: er darf nicht bis zum Becken reichen): darunter nur die Lendenwirbel, dann die Beckenschaufeln.
  - **Das zweite Skelett, „Fantasy“** (Nutzer: schwarze Augenhöhlen statt Augenfarbe; weniger Detail, mehr Fantasy, weil die Figuren ohnehin auf mindestens 64 px heruntergerechnet werden): eine eigene Art `skeleton2` neben dem anatomischen (in der Figuren-Werkstatt „Skelett (Fantasy)“). Der Nutzer: beide gut, die zweite etwas besser; die Skelette im Spiel sind seitdem diese (`rig` in `SvgFigures.KINDS`), das anatomische bleibt in der Werkstatt. Die Wirbelsäule läuft auch von vorn durch (hinter den Rippen, unter dem Brustbein). Derselbe Körperplan, weniger und schwerere Teile, kräftigere Umrisse: ein etwas größerer Schädel mit Riss, schräg-grimmige schwarze Augenhöhlen ohne Glühen, schwarze Nase, je sechs große Zähne oben und unten; drei Halswirbel; sechs breite Rippen je Seite direkt am Brustbein (kein Knorpel, keine hinteren Rippen); drei klobige Lendenwirbel; ein einfaches Becken mit zwei schwarzen Löchern; dicke Knochen mit knotigen Gelenken, ein Knochen je Armglied, drei Zehenknochen; grobe Knochenfäuste.
  - **Haupthand rechts** (Nutzer: die Haupthand war die linke, die Nebenhand die rechte): die Vorderansicht ist gespiegelt gezeichnet, die Rückansicht nicht. So hält jede Figur die Waffe in ihrer rechten Hand: von vorn auf der linken Bildseite, von hinten auf der rechten; der Schild in der linken. Drehung und Blick beim Gehen behalten ihre Richtung auf dem Bild. Ein Schlag nach rechts dreht die Figur dorthin.
  - **Seitenansicht, ein Test** (Nutzer: zu vorn und hinten links und rechts dazu, testweise beim Skelett): das Fantasy-Skelett hat ein Profil, nach rechts schauend, nach links gespiegelt; nach links ist die rechte Hand die ferne: die Waffe liegt hinter dem Körper, der Schild vorn (eine eigene Ebenen-Reihenfolge, `LAYERS.sideL`). Schädel im Profil (Augenhöhle, Nasenloch, Jochbogen, Kiefergelenk), die Wirbelsäule als S (Hals vor, Rücken rund, Kreuz hohl), Rippen vom Rücken nach unten vorn zum Brustbein, das Schulterblatt darüber, das Becken von der Seite, das Bein mit der Kniescheibe vorn, der Fuß mit Ferse und Zehen nach vorn. Beim Gehen schwingen die Beine vor und zurück, das Knie beugt sich im Schwung, der Fuß bleibt waagrecht, die Hände pendeln gegen die Beine; die Arme knicken nach hinten. Ebenen: der ferne Arm und das ferne Bein hinter dem Körper, das nahe Bein und der nahe Arm davor (`LAYERS.side`). Rüstung von der Seite (auf denselben Maßen wie die des Menschen): Hörnerhelm mit Nasal und Nackenschutz, Kettenhaube um Hinterkopf und Hals (das Gesicht frei), Brust- und Rückenpanzer als eine Schale mit Folgen, Schulterplatte als Kuppel über dem Gelenk mit Dorn, Gürtel mit Schnalle vorn und Tasche an der Seite, der Wappenrock als vordere und hintere Bahn (das nahe Bein dazwischen), Beinplatte, Kniekachel mit Dorn, Beinschiene, Eisenschuh. Der Schild zeigt seine Kante. Im Spiel zeigt ein seitlich laufendes Skelett sein Profil; in der Werkstatt „Ansicht: links/rechts“.
  - **2,5D-Figuren, ein Test** (Nutzer: Schrägansichten; die Sorge, dass hochaufgelöste Figuren in der Draufsicht wie aufgestellte Aufkleber wirken): das Fantasy-Skelett aus einfachen 3D-Formen auf Gelenken im Raum (`Rig3D` in `svg-rig.js`): Knochen als Röhren, Gelenke als Kugeln, die Rippen als Bögen um eine Ellipse (Rücken, Seite, Brustbein), Becken und Schulterblätter als Platten, der Schädel als Hülle aus zwei Ellipsoiden mit Augenhöhlen, Nasenloch und Zähnen auf der Oberfläche (sichtbar nur von vorn), der Kiefer als Band (klappt beim Brüllen auf). Alles wird orthografisch projiziert (Drehung um die Hochachse, Kamerahöhe als Blick von oben), gefüllt, umrandet, auf der lichtabgewandten Seite schattiert und nach seiner Tiefe von hinten nach vorn gezeichnet; die Ebenen-Tabellen entfallen dort. Gehen, Arme (IK im Raum, der Ellbogen nach hinten und außen), Schlag, Waffe (flach an der Hand) und Schild (eine Platte am Arm mit Rand als Dicke, von hinten Bretter und Riemen) kommen aus demselben Gerüst; die Maße sind die des Menschen (`SvgRig.plan`). In der Figuren-Werkstatt „3D (Test)“ mit Drehung und Kamerahöhe; im Spiel unter Optionen → Kreaturen „Skelette in 2,5D (Test)“: Blickrichtung in Achteln aus der Laufrichtung zur Kamera, die Kamerahöhe in 3D 49°, in 2D keine. Gegenüber den aufrechten Figuren wirken sie von oben kleiner (die Höhe verkürzt sich wie bei den Wänden). Die Rüstung sitzt auf denselben Maßen (`armour` in `Rig3D`): der Helm als Kappe des Schädels (abgeschnittenes Ellipsoid) mit Rand, Grat, Nasenschutz, Hörnern oder Kamm; die Kettenhaube als Hülle um Kopf, Hals und Schulteransatz, hinter dem Gesicht gezeichnet, das Gesicht als Öffnung vorn; die Brustplatte als eine Schale um den Rumpf (Brust, Schultern, Taille, gerade am Hals abgeschnitten, vorn ein Grat und eine Spitze, unten Folgen und ein kurzer Schurz über dem Becken); Schulterplatten als Kuppeln mit zwei Folgen und Dorn, die Arme darunter in Eisen; der Gürtel als Ring (nur die vordere Hälfte sichtbar) mit Schnalle und Tasche; der Wappenrock als Platte vorn und hinten, die vordere schwingt mit dem vorderen Knie; Beinschienen als Oberschenkelplatte, Kniekachel mit Dorn, Schienbeinplatte und Eisenschuh. Was die Rüstung verdeckt (Rippen, Brustbein, Schlüsselbeine, Schulterblätter, Brust- und Halswirbel, Becken, Beinknochen), wird nicht gezeichnet. Ringe und Grate zeigen nur den Teil, der zur Kamera zeigt (`seen`, `ring`).
  - **Größe in der Welt** (Nutzer: der Ork wirkte deutlich kleiner als der Mensch; Orks mindestens so groß wie Menschen, eher größer): jede Art hat eine Größe am Menschen gemessen (`height` in `HUMANOIDS`: Mensch und Skelett 1, Ork 1,12, Dunkelelf 1,03, Troll 1,45, Goblin 0,75, Imp 0,6). Die Figuren-Werkstatt zeigt alle im selben Maßstab (die Bühne ist 1,7 Menschen hoch). Im Spiel steht der Ork innerhalb seiner Größenklasse um 12 % höher (`tall` in `SvgFigures.KINDS`); die anderen Arten bleiben, wie die Größenklassen sie machen. Mit seinen gedrungenen Proportionen (großer Kopf, kurze Beine) wirkt der Ork neben dem realistischen Menschen trotzdem kleiner als er ist; das löst erst ein Ork auf dem realistischen Körperplan.
  - **Der Baukasten in 2,5D** *(Nutzer, November 2026: jede Kreatur aus dem Teile-Baukasten, keine von Grund auf)*: Körper aus Fleisch in `Rig3D` sind Teile auf den Gelenken des Skeletts. Rumpf, Glieder und die Hülle des Kopfes kommen aus den Maßen des Körperplans (die Arme aus `armW`, die Beine aus `legW`), die Teile des Gesichts aus Tabellen: `HEAD3D` (Kopfform: menschlich, lang), `FACE3D` (je Gesicht der Art: Augen menschlich oder glühend, Brauen schmal oder schwer, Nase menschlich oder flach, Mund, Hauer, Bemalung), `PART3D` (die Teile selbst, dazu Ohren menschlich oder wild, Haar kurz oder wild, Bart). Kleidung nach den Schaltern der Art: `clothed` gibt Hemd (ärmellos, Halsausschnitt, Falten) und Hose, `feral` Riemen, Zahnkette und Hüftwickel; die Füße nach dem Gen (barfuß oder Stiefel; beim wilden Ork umwickelt oder mit Krallen). Ein Mensch und ein Ork sind so dieselben Teile mit anderen Einträgen; eine neue Art ist ein Tabelleneintrag mit `flesh3d:true`. Der Mensch steht damit auch in 2,5D (in der Werkstatt „3D (Test)“).
  - **Der Goblin aus dem Baukasten** *(Nutzer, November 2026: weiter mit der nächsten Kreatur)*: `goblinB`, im Spiel die Art Goblin. Drei Viertel eines Menschen, großer Kopf auf dünnem Körper, lange Arme, große Hände. Er wird nur aus dem Baukasten in 2,5D gezeichnet (`only3d`): vorn, hinten und im Profil sind Ansichten der 2,5D-Figur, eine eigene flache Zeichnung gibt es nicht (ein Test, ob das reicht; dann kämen alle weiteren Kreaturen so schneller). Neue Teile im Baukasten, für alle nutzbar: Kopfform `goblin` (breiter Schädel, breite Wangen, spitzes Kinn), Schlitzaugen (gelb, schräg, Schlitzpupille), Hakennase, Grinsen mit spitzen Zähnen, große Ohren zur Seite; am Rumpf Rippen statt Muskeln (`kit3d`), Lendenwickel, die Füße nach `feet3d` (Krallen, barfuß, umwickelt). Der alte Goblin bleibt in der Werkstatt als „Goblin (alt)“. Nebenbei: die Keule hatte relative Pfadbefehle, die in 2,5D lange Striche gaben (jetzt absolut).
  - **Die erste Welle aus dem Baukasten** *(Nutzer, November 2026: „mach weiter“)*: Troll, Dunkelelf, Vampir und Warlock wie der Goblin nur aus dem Baukasten (`trollB`, `darkelfB`, `vampireB`, `warlockB` über `KIT_BASE`; im Spiel ihre Arten, die alten in der Werkstatt als „(alt)“). Troll: 1,45 Menschen, gebeugt (der Kopf nach vorn, `headFwd`), wuchtige Kopfform mit massigem Kiefer und Hauern, Mähne, riesige Hände und Füße. Dunkelelf: 1,03, schlank, lange spitze Ohren nach oben und hinten, langes weißes Haar, Mandelaugen, dunkle Kleidung mit Ärmeln, Stiefel. Vampir: bleich, glattes Haar mit Spitze in der Stirn, Fangzähne, rote Augen, Umhang (innen rot) und hoher Kragen. Warlock: Kapuze über Kopf und Schultern, das Gesicht im Schatten, nur die Augen leuchten, Robe bis zum Boden (sie folgt dem Schritt, der Saum mit Borte), weite Ärmel, barfuß. Neue Teile, für alle nutzbar: Kopfformen `brute` und `fine`, Mandelaugen, Elfenohren, Haar lang, glatt und Mähne, Fangzähne, Kapuze, Robe (`lower:'robe'`), Umhang und Kragen (`cape`, `collar`), Ärmel (`sleeves`).
  - **Die zweite Welle aus dem Baukasten** *(Nutzer, November 2026: „mach weiter“)*: Ghul, Zombie, Dunkler Priester, Dunkler Ritter, Succubus, Dämon, Lich und Werwolf, alle nur in 2,5D und im Spiel (`P2W` die Vorlagen, je zwei). Ghul: gebeugt, hager, grau, Rippen, Klauen, Grinsen. Zombie: zerlumptes Hemd und Hose, die Arme vorgestreckt (`reach`), eine offene Wange (`wounds`), trübe Augen. Dunkler Priester: Robe mit Ärmeln, Stola und goldenes Zeichen auf der Brust (`stole`, `pendant`), kahl mit Bart. Dunkler Ritter: trägt immer schwarzen Plattenpanzer (`wear`: was eine Art immer trägt) mit geschlossenem Visierhelm (`helmStyle:'visor'`: der Helm bis zum Kinn, ein Sehschlitz mit glühenden Augen, Atemlöcher) und Umhang. Succubus: schmale Taille, Hörner nach hinten gebogen, Fledermausflügel, Schwanz mit Spitze, langes Haar. Dämon: 1,6 Menschen, rot, große Hörner, große Flügel, Schwanz, Fangzähne, Klauen. Lich: das Fantasy-Skelett in Robe (`robeTop`: die Knochen des Rumpfes darunter verborgen, die Arme in weiten Ärmeln), Krone, glühende Augenhöhlen. Werwolf: 1,2 Menschen, gebeugt, Wolfskopf mit Schnauze, aufrechte Ohren, Fellkragen, buschiger Schwanz, Klauen. Neue Teile, für alle nutzbar: Kopfform Wolf, Schnauze, Wolfsohren, Flügel (`wings`, ihre Größe), Schwanz (`tail`: Spitze oder Fell), Hörner (`horns3d`: gebogen oder groß), Krone, Klauen, Fellkragen, Stola, Visierhelm. Nebenbei: der Helm lag in der Tiefe hinter dem Kopf (sein Mittelpunkt etwas weiter hinten); jetzt liegt er darüber, wie die Kettenhaube.
  - **Die Helden aus dem Baukasten** *(Nutzer, November 2026: „mach mit den Kreaturen weiter“)*: Ritter, Paladin, Barbar, Dieb, Zauberer, Bogenschütze, Mönch, Handwerker, Elfenkrieger, Zwerg und Riese, alle nur in 2,5D und im Spiel (`HERO`: der Mensch mit Kleidung und Ausrüstung der Art). Ritter: Stahlplatte mit Visierhelm, blauer Wappenrock und Umhang. Paladin: Stahlplatte ohne Helm, weißer Wappenrock, weißer Umhang mit goldenem Futter. Barbar: nackter Oberkörper, Riemen, Lendenwickel, langes Haar, Bart. Dieb: offene Kapuze, Tuch vor dem unteren Gesicht, dunkle Kleidung. Zauberer: blaue Robe, Spitzhut mit Krempe und Band, langer weißer Bart. Bogenschütze: grüne Kapuze und Wams, Köcher auf dem Rücken. Mönch: braune Robe mit Strick, Tonsur, barfuß. Handwerker: Hemd und Hose, Hammer. Elfenkrieger: hell, blondes langes Haar, Elfenohren, grün, Köcher. Zwerg: 0,72 eines Menschen, breit, langer Bart bis auf die Brust. Riese: 2,2 Menschen, grobes Hemd, barfuß, Keule. Neue Teile: offene Kapuze (`hood:'cowl'`, das Gesicht sichtbar), Tuch vor dem Gesicht (`mask`), Spitzhut (`hat`), Köcher (`quiver`), langer Bart (`beardLong`), Tonsur; die Hosenfarbe kommt bei den Helden aus der Kleidung, nicht aus der Haut. Nebenbei: Brauen und Nase schienen von hinten durch den Hinterkopf (jetzt nur, solange das Gesicht zur Kamera zeigt).
  - **Spezies und Klasse getrennt** *(das Wort ist heute „Rasse“; die Begriffe und der Stand der Kreaturen: Abschnitt 6.1)* *(Nutzer, November 2026: Kreaturen wie Mensch oder Ork und Kreaturen wie Zauberer oder Warlock überlappten; „Kreaturen müssen sich für eine Klasse entscheiden: ein Mensch, der in der Bibliothek arbeitet, wird irgendwann zum Warlock, ein Ork zum Schamanen, ein Ork, der viel trainiert, zum Ork-Krieger“; dann: „Klassen sollten kein eigenes Aussehen haben, die Ausrüstung sollte die Präferenz der Klasse widerspiegeln: ein Warlock holt sich Zauberhut und Robe aus dem Lager, ein Krieger die Plattenrüstung, ein Jäger bevorzugt Leder; das Aussehen hängt weiterhin diegetisch davon ab, was sie tragen“)*: Eine Kreatur hat eine **Spezies** (ihr Körper: Mensch, Ork, Goblin, Troll, Elf, Dunkelelf, Zwerg, Riese, Vampir, Skelett, Lich, Ghul, Zombie, Dämon, Succubus, Werwolf) und eine **Klasse** (was sie geworden ist: Krieger, Barbar, Warlock, Zauberer, Priester, Schamane, Ritter, Dunkler Ritter, Paladin, Dieb, Bogenschütze, Waldläufer, Mönch, Handwerker). Die Klasse hat **kein eigenes Aussehen**: die Figur zeigt, was die Kreatur trägt. Figuren: die Spezies ist der Körper aus dem Baukasten (`HUMANOIDS`; Haar, Bart und Augen bleiben die der Spezies und der Gene), darüber das Getragene (`OUTFITS` in `svg-rig.js`: Robe mit Kapuze, Robe mit Spitzhut, Robe mit Stola, Kutte, Plattenpanzer, Wams und Köcher, Kapuze und Tuch, Fell und Riemen, Hemd und Hose …), `kitOf(Spezies, Kleidung)` setzt beides zusammen; Waffen kommen nur aus der Ausrüstung. In der Figuren-Werkstatt die Auswahl „Kleidung“. Im Spiel (`RACES`, `CLASSES`, `RACE_CLASS`, `raceOf`, `classOf`, `KIND_OUTFIT`, `outfitOf` in `game/02-species.js`): Spezies, Klasse und Kleidung kommen vorerst aus der Art der Kreatur (die Kleidung als Platzhalter, bis Kleidung ein Ding im Lager ist), ihre Werte bleiben, wie sie sind; das Kreaturen-Panel zeigt „Spezies … · Klasse …“. Der Entwurf des Klassensystems (Werte, Lernen durch Tun, Grundklassen und ihre Namen, Untote, Bestien, Legendäre) steht in Abschnitt 6.5. **Offen, festzulegen** (Nutzer: „die Regeln sind momentan messy, das müssen wir solidifizieren“): wie eine Kreatur ihre Klasse wählt (ihr Tun, die Räume als Vorarbeiter), was die Klasse an Werten und Fähigkeiten gibt, welche Kleidung und Rüstung sie bevorzugt und sich aus dem Lager holt (Kleidung als Gegenstände), und wie das mit den heutigen Arten zusammengeht. *(Die Antworten stehen als Entwurf in Abschnitt 6.5; im Spiel kommen Rasse und Klasse noch aus der Art.)*
  - **Bosse und Geisterwesen aus dem Baukasten** *(Nutzer, November 2026: erst die fehlenden Kreaturen reinbringen)*: Zwergenkönig (Zwerg im Königsornat: Krone, Plattenpanzer, Umhang), Artus (Mensch im Königsornat), Herakles (Mensch im Löwenfell: Fellkapuze und -umhang, Lendenwickel), Oberon (Elf im Gewand des Elfenkönigs), Dungeon Lord (Mensch in schwarzer Platte mit Hörnerhelm und rotem Umhang; seine eigene Gestalt ist noch offen), Banshee und Geist (schwebend, `hover`: der Körper hebt sich, die Robe läuft zu einem Schleier aus, der Schatten kleiner; die Banshee bleich mit weißem Haar und glühenden Augen, der Geist unter der Kapuze), Dryade (rindenfarben, grünes Haar), Engel (Flügel, Heiligenschein `halo`, weiße Robe), Schutzengel (Engel in Platte), Fee (klein, Flügel), Yule (ein Wichtel in roter Kapuze), Golem (Stein, glühende Augen, kein Mund). Neue Spezies: Banshee, Geist, Dryade, Engel, Fee, Wichtel, Golem; neue Kleidung: Königsornat, Gewand des Elfenkönigs, Löwenfell, Rüstung des Dungeon Lords, weiße Robe, rote Kapuze. Es fehlen noch die Tiere (Imp, Fliege, Käfer, Höllenhund, Echse, Spinne, Dämonenbrut, Drache, Greif, Einhorn, Phönix, Kitsune, Irrlicht): sie brauchen einen eigenen Körperbau.
  - **Die Bestien aus dem Baukasten** *(Nutzer, November 2026: „mach weiter mit den Bestien“)*: ein zweiter Körperbau in `Rig3D` (`beast`) für Tiere auf vier, sechs oder acht Beinen, mit Flügeln oder ohne Beine; jede Bestie ein Eintrag in `BEASTS` (`svg-rig.js`) in Menschen-Einheiten (ein Mensch 80 hoch), nach vorn (+Z) blickend: der Rumpf als Hüllen von Ellipsoiden entlang der Wirbelsäule (Gruppen, z. B. Vorderleib und Hinterleib der Spinne), Zeichnungen auf dem Rücken, Stacheln; Beine aus zwei Knochen (gelöst wie die Arme, das Knie zu seinem Pol), der Fuß als Pfote, Huf, Kralle oder Spitze, im Gang der Tabelle (Vierbeiner über Kreuz, Insekten drei zugleich, die Spinne in einer Welle; Fliegende lassen die Beine hängen); Hals als Kette von Röhren, Kopf als Hülle mit Schnauze, Schnabel, Augen (glühend, Knopfaugen, Facetten, die Augengruppe der Spinne), Ohren, Hörner, Reißzähne, Maul (öffnet sich beim Brüllen), Kamm, Mähne; Schwanz als Kette (dünn, buschig, mehrere wie bei der Kitsune, mit Quaste oder Spitze), Flügel (Fledermaus, Federn, Insekt) und Licht (das Irrlicht). Im Spiel: Höllenhund, Echse, Spinne, Käfer, Fliege, Dämonenbrut, Drache, Greif, Einhorn, Phönix, Kitsune, Irrlicht; Farben je Kreatur aus drei Varianten; in Ruhe von schräg vorn gezeigt (von vorn wären sie kaum lesbar), seitwärts im Profil. Der Imp (der Arbeiter) bleibt seine Figur (Nutzer: „den Imp finde ich gut, wie er ist“). In der Figuren-Werkstatt stehen die Bestien unter „Bestien“ in der Auswahl der Art: nur ihre Farbe ist zu wählen (die Zeilen der Gene, Werte und Ausrüstung blenden sich aus), sie gehen im Profil auf und ab, in Ruhe von schräg vorn, mit „3D (Test)“ aus jeder Richtung.
  - **Ein Weg für alle Figuren** *(Nutzer, November 2026: „einen Weg für alle Figuren: ja, absolut“)*: auch Mensch, Ork und das Fantasy-Skelett werden nur noch aus dem Baukasten in 2,5D gezeichnet (vorn, hinten, Profil sind Ansichten derselben Figur). Die flachen Zeichnungen (`realShapes`, `humanoidShapes`) bleiben nur für den Imp und die alten Arten in der Werkstatt und liefern weiter die Maße des Körperplans. Die Option heißt jetzt „Figuren aus Sicht der Kamera (Test)“: Blickrichtung in Achteln und Kamerahöhe statt aufrecht von vorn, hinten oder der Seite.
  - **Die letzten Pixelbilder ersetzt** *(Nutzer, November 2026: „mach bitte erstmal die fehlenden Figuren als SVGs“)*: die Bilder der Kreaturen in Listen und Kampfleiste (`SvgFigures.iconCanvas`: die Figur, auf sich selbst zugeschnitten), die Kreatur in der Hand des Dungeon Lords (ihre Figur, die Beine laufen weiter), die Hühner und Küken der Hühnerfarm (zwei Tiere im Baukasten, je drei Farben nach ihrer Nummer, ab und zu ein Picken), die Leichen (`SvgFigures.corpseCanvas`: die gefallene Kreatur selbst, ein Mensch auf der Seite, eine Bestie im Profil auf dem Rücken mit den Beinen nach oben, dunkler; Leichen merken sich dafür Art und Stufe). Pixelbilder sind damit nur noch die Dinge im Dungeon (Möbel, Werkzeuge, Waren). **Der Imp im Baukasten** *(Nutzer: „konvertier den Imp, versuch aber den jetzigen Stil so gut es geht beizubehalten“)*: `impB`, im Spiel die Art Imp. Klein, der große runde Kopf tief zwischen den Schultern (`headSink`), große glühende Bernsteinaugen in dunklen Höhlen (Augen `big`), schwere Brauen, spitze Ohren zur Seite mit Knick oder breite Lappen (Gen `ohren`), die mit der Stufe wachsen (bis 1,6-fach), ein runder Bauch (`kit3d.belly`), Krallenfüße, der Schwanz mit Spitze, der zerfetzte Lendenschurz, der Sack auf dem Rücken über der Schulter mit rotem Band und Gold oder Erz (nur wenn er etwas trägt), die Spitzhacke in der Hand; bei der Arbeit (graben, beanspruchen, verstärken, bauen) holt er aus. Der alte Imp bleibt in der Werkstatt als „Imp (alt)“.
  - **Der Gnom** *(Nutzer, November 2026: „dann machen wir mit dem Gnom weiter“)*: eine eigene Kreatur der guten Seite (`gnome`), nicht mehr nur der Körper des Yule. Körper im Baukasten: klein (0,6 eines Menschen, im Spiel Größe „klein“), kurze Beine, schmaler Rumpf, großer Kopf mit runder Knollennase (Nase `bulb`, Gesicht `gnome`), schweren Brauen und Bart, weißes, graues oder rotbraunes Haar. Er trägt Zipfelmütze und Kittel (Kleidung `tinker`); eine Rüstung bringt ihren Helm mit, der dann die Mütze ersetzt. Spezies Gnom, Klasse Handwerker. Werte: 20 Leben, Stärke 3, Verteidigung 4, Geschick 26, flink (1,2), Kiter; er trägt eine Armbrust und leichte Rüstung, lernt Eile und Mauerbruch. Wert gemessen: 0,83 Orks auf Stufe 1, 0,88 auf Stufe 4 (wie der Bogenschütze). Er kommt mit den Zwergen: im Heldenpool von Alberichs Hallen und bei Burgen mit Schmiede. Der Yule ist ein Gnom als Dieb (rote Kapuze) und hat damit denselben Körper bekommen.
  - **Der neue Ork** *(vom Nutzer, November 2026: der alte Stil passte nicht mehr zum neuen; zwei Kandidaten verglichen, „der schlanke Wilde“ gewählt; die Form ist nur die Grundlinie, Gene und Werte verändern sie)*: `orkB` auf dem realistischen Körperplan, 1,18 Menschen groß, im Spiel die Art Ork (`rig:'orkB'` in `SvgFigures.KINDS`, 64 px, `tall` 1,18). Lange Glieder, breite knochige Schultern, schmale Taille, der Kopf geduckt zwischen hohen Schultern. Langer schmaler Kopf (`FACES.orkFeral`): hohe Wangenknochen, vorgeschobener Unterkiefer mit zwei langen Hauern (sie hängen am Kiefer und wachsen mit der Wildheit), schmale glühende Augen unter schwerer Braue, flache gebrochene Nase; lange spitze Ohren nach hinten, ein Eisenring. Gene: das Gen `bart` ist beim Ork die Haartracht (geschoren, Knoten, Kamm mit Zopf; in der Werkstatt „Haartracht“), `bemalung` die Zeichnung (Rußband über den Augen oder Ritualnarben). Ohne Rüstung: Brustriemen, Zahnkette, Lederstreifen an den Unterarmen, Lendenschurz bis zum Knie, umwickelte Füße oder Krallenfüße. Vorlagen Pirscher und Schinder. Der alte Ork bleibt in der Werkstatt als „Ork (alt)“. In 2,5D (`fleshTrunk`, `fleshHead`, `fleshLeg` in `Rig3D`, Schalter `flesh3d` in der Art): derselbe Gelenkbau wie beim Skelett, statt Knochen Fleisch: der Rumpf als zwei Hüllen (Brust und Schultern bis zur Taille, Bauch und Becken; so bleibt die Taille schmal), die Muskelkanten als dünne Linien, wo sie zur Kamera zeigen, Brustriemen mit Eisenring rundum, Zahnkette, Lederwickel um die Hüften; der Kopf als Hülle aus Schädel, Wangenknochen und breitem Kiefer, Braue, Augenhöhlen mit glühenden Augen, Bemalung oder Narben, Nase, Mund (öffnet sich beim Brüllen), Hauer am Kiefer, Ohren als Platten nach hinten (unter der Kettenhaube verborgen), Haar nach dem Gen (Stoppeln, Knoten mit Zopf den Rücken hinab, Kamm mit Zopf über die linke Schulter; unter dem Helm nur Zopf); Arme und Beine als Röhren mit runden Gelenken dahinter, Lederstreifen am Unterarm, umwickelte Schienbeine und Füße oder Krallenfüße. Die Rüstung des Skeletts passt ohne Änderung (Arme in Eisen etwas dicker). Im Spiel mit „Skelette und Orks in 2,5D (Test)“. Die Seitenansicht des Orks (seitwärts gehend, in der Werkstatt „links“ und „rechts“) kommt ohne eigene flache Zeichnung aus dem 2,5D-Gerüst (90° gedreht, auf Augenhöhe; `side3d` in `SvgFigures.KINDS`). Unter der Kettenhaube ist die Gesichtsöffnung des Orks größer (`coifFace`). In Ruhe neigt sich die Waffe in 2,5D nach außen, weg vom Kopf (Nutzer: die Axt verdeckte das Gesicht).
  - **Schild von hinten**: die Rückseite, Bretter und zwei Lederriemen, kein Wappen.
  - **Schild schräg** (Nutzer: von vorn und in der Draufsicht wirkte er klobig): der Schild ist etwas gedreht, schmaler (58 %), seine Kante zeigt zum Körper hin als Dicke (Holz hinter der Fläche, Eisenrand), oben leicht nach außen geneigt; Wappen und Buckel drehen mit. Zum Vergleich in der Werkstatt „Schild flach“.
  - **Arme** *(Idee des Nutzers, November 2026; nach dem Test entschieden: „vor allem im herunterskalierten Look sehr stimmig“, alle SVG-Figuren haben Arme)*: Arme ohne eigene Kraft, die nur Hand und Brustkorb verbinden. Drei Gelenke (Schulter, Ellbogen, Handgelenk), Zwei-Knochen-IK: die Schulter sitzt fest am Körper, das Handgelenk an der schwebenden Hand (die ihre Bewegung behält), der Ellbogen folgt aus dem Kosinussatz; er zeigt nach hinten und etwas nach außen, von vorn sieht man nur einen Teil des Knicks (der hängende Arm wirkt fast gerade, der angewinkelte verkürzt); ist die Hand außer Reichweite, wird der Arm gestreckt. Längen: beim Menschen und Skelett anatomisch, bei den anderen aus dem Abstand in Ruhe (leicht angewinkelt). Haut, beim Skelett Oberarmknochen sowie Elle und Speiche, Eisen mit schwerer Rüstung, Ärmel bei bekleideten Arten; die Schulterplatte liegt darüber. Die Formen entstehen je Pose neu (`armParts`). Schalter in der Figuren-Werkstatt: „Arme“ (Standard an); im Spiel an. Eine Art kann sie mit `arms:false` in ihrem Eintrag abschalten.
  - **Wellen** *(vom Nutzer, November 2026: erst alle Kreaturen als SVG, dann Waffen)*: 1. Goblin, Troll, Dunkelelf, Vampir, Warlock, Skelett (fertig, im Spiel; die Farben heller als beim Ork, Nutzer: die nächsten Kreaturen etwas heller). 2. die übrigen der Horde (Ghul, Zombie, Dunkler Priester, Dunkler Ritter, Succubus, Dämon, Lich, Werwolf; dafür Flügel, Wolfskopf, Knochenkrone). 3. die Helden und Bosse (menschliches Gesicht, Bärte, Hüte, Heiligenschein). 4. die Bestien (eigener Körperplan auf vier Beinen).
  - **Waffen, als Nächstes nach den Kreaturen** (vom Nutzer): Zweihandwaffen (beide Hände am Schaft), Bogen spannen (nur die Hände und ein Pfeil bewegen sich, die Sehne nicht), zwei Waffen (die zweite in der linken Hand). **Umgesetzt in 2,5D** (`Rig3D`): Speer, Kriegshammer und Stab halten beide Hände, die zweite tiefer am Schaft (sie folgt der Waffe in Ruhe und im Schlag; einen Schild gibt es dann nicht). Der Bogen zielt vom Körper weg (in Ruhe nach außen, im Profil in Blickrichtung); die Zughand liegt an der Sehne und zieht beim Ausholen zurück, der Pfeil liegt von der Hand durch den Bogen und ist nach dem Schuss weg; die Sehne bleibt, wie sie ist. Zwei Waffen (`weapon2` aus `equipLook`, im Spiel Dieb, Dunkelelf, Goblin mit zwei Klingen): die zweite gespiegelt in der linken Hand, es schlägt die Hand, die das Spiel gerade führt (`handTurn`). Die flachen Figuren (Ork vorn und hinten, Skelett, Mensch in der Werkstatt) halten weiter einhändig. **Waffen als Vektoren aus ihren Teilen** *(Nutzer: „sollen wir die Waffen auch auf SVGs umschalten? die Regeln mit den Teilen waren ja schon ähnlich wie die Regeln, die unsere Kreaturen jetzt haben“)*: jede Waffe wird aus den Teilen der Schmiede gezeichnet (`TOOLGEN.shape`: Kopf, Länge, Schaft, Knauf, Metall; `wparts` aus `equipLook`; eine Waffe ohne Teile mit den typischen Teilen ihrer Familie). Der Kopf wird um seine Pixel nachgezogen (`tracePix`): Klingen und Speere laufen spitz zu (dazu eine Hohlkehle), Äxte, Keulen, Hacken und Kristalle werden an den Ecken gerundet, Hämmer bleiben kantig; Parierstange und Knauf im dunklen Ton des Metalls, der Schaft als Band in Holz, Knochen oder Eisen. Die Pixelform bleibt die Grundlage der Werte (Masse, Balance, Reichweite in `weapons.js`); was die Schmiede baut, sieht man also wie es wirkt. Der Bogen bleibt der gezeichnete (Pfeil und Sehne).
  - **Beine und Füße** (Vorschlag angenommen): dieselbe Form-Achse wie Kopf und Körper (oval und schlank, rund und stämmig, eckig und klotzig), die Dicke wächst mit dem Körper; die Füße als eigenes Gen (Imp: Krallen, Pfoten, Klumpen; Ork: Stiefel, Wickel, Krallen).
- **Später, auf dem Figurensystem** *(Ideen des Nutzers, noch auszuarbeiten)*:
  - **Zusammengenähte Kreatur:** eine Kreatur aus den Teilen anderer Kreaturen (Kopf des einen, Körper des anderen, Beine eines dritten). Geht, weil alle Arten dieselben Teilenamen und Drehpunkte haben. *(Seit dem 6.12.2026 geplant: das Flickwerk aus dem Labor, Abschnitt 5.5.)*
  - **Abgetrennte Gliedmaßen:** ein tödlicher kritischer Treffer könnte ein Glied abtrennen, das als Teil liegen bleibt (und vielleicht Material für die zusammengenähte Kreatur ist). *(Seit dem 6.12.2026 geplant: die Regel in Abschnitt 7.6, die Glieder sind das Material des Labors.)*
  - **Item- und Figuren-Viewer im Spiel:** alle Gegenstände und Kreaturen ansehen, jede Kreatur und jede Waffe oder Rüstung frei zusammenstellen, alle Parameter des Aussehens einstellbar. Zuerst ein Werkzeug zum Debuggen (Kombinationen finden, die schlecht aussehen oder nicht zusammenpassen), später die Vorlage für einen Charakter-Editor, die zusammengenähte Kreatur und mehr. Der SVG-Viewer (`#svgork`) ist der Anfang. *(Seit dem 6.12.2026 zeigt die Figuren-Werkstatt auch alle Gegenstände: unten.)*

#### Die Figuren-Werkstatt (`svg-rig.js`, `item-workshop.js`)
**Figuren-Werkstatt** (vom Nutzer: der Viewer gehört ins Spiel, nicht in ein Artefakt): im Hauptmenü und in den Optionen (auch mitten im Level; das Spiel pausiert, solange sie offen ist), `#svgork` am Ende der Adresse geht weiter. Escape oder „Zurück“ schließt sie. Sie hat zwei Seiten, „Kreaturen“ und „Gegenstände“, oben zum Umschalten. Die Kreaturen: jede Art mit Genen, Werten und Ausrüstung; sie beginnt mit dem Menschen in dessen Pixelgröße, und die Bühne wächst mit der Figur (der Mensch ist größer als der Ork).

**Die Gegenstände** *(der Nutzer am 6.12.2026: „figuren werkstatt sollte auch items haben, generell sollte die werkstatt mächtig sein und alle objekte darstellen können. ich möchte zum beispiel rüstung und waffen darstellen, so wie sie im spiel vorkommen, mit reglern wie bei den kreaturen. dann könnten wir hier auch die tränke visualisieren.“)* (`item-workshop.js`): jeder Gegenstand so, wie das Spiel ihn baut und zeichnet, durch den Code des Spiels selbst: dieselbe Tabelle (`ITEMS`), dieselben Teile (`partsOf`), dasselbe Bild wie im Inventar, am Boden und in der Hand (`itemPicture`, unten „Gegenstände überall gleich“; groß in ganzen Pixeln und in den Größen des Spiels von 14 bis 56 Pixeln), derselbe Text wie im Inspektor (`itemDescription`), und der Träger so, wie das Level ihn zeichnet (`equipLook`, `SvgFigures.canvasFor`). Drei Felder nebeneinander: der Gegenstand groß, sein Träger, sein Text.
- **Waffe:** Familie, Güte, Verarbeitung und Seed; dazu die Teile, die das Spiel sonst aus dem Seed des Stücks würfelt: Kopf (auch die seltenen), Länge, Schaft, Knauf, Metall. Ein gewähltes Teil kommt ins Stück wie die Wahl eines Schmieds (`pp`, wie bei `smithParts`); „Wie gewürfelt“ und ein neuer Seed nehmen wieder die Teile des Seeds. Bogen und Armbrust haben noch keine Teile. Darunter die Machart und die Formen (Abschnitt 7.7, „Formen und Machart“): je Platz „gewürfelt“ (die Form, die der Seed in dieser Machart gibt) oder eine Form von Hand (`pf`); „Wie gewürfelt“ nimmt auch sie zurück, „Alles würfeln“ würfelt die Machart mit.
- **Schild:** Form, Güte, Verarbeitung, Seed; darunter wie bei der Waffe die Machart und die Formen (Umriss, Buckel, Rand, Bezug, Teilung, Feld, Farbe, Zeichen), je Platz „gewürfelt“ oder von Hand. Eine Wahl von Hand gilt vor der Regel der Herolde (die Werkstatt zeigt auch Rot auf Blau).
- **Rüstung:** Art, Güte, Verarbeitung, Seed, die Machart und je Platz eine Form (Helm, Brust, Schultern, Arme, Beschläge; „gewürfelt“ zeigt, was der Seed gibt), wie beim Schild. „Wie gewürfelt“ nimmt wieder die Formen des Seeds.
- **Trank:** jede Sorte in ihrer Flasche und Farbe (Abschnitt 5.5, `potion-look.js`), in Pixelhöhen von 6 bis 48, mit Füllstand und Leuchtkraft, ihr Lichthof und ihr Licht auf dem Boden. Trägt der Träger die Flasche am Gürtel, fällt ihr Licht auf ihn, und es flackert, während er geht oder rennt; ein „Stoß“ rührt die Flüssigkeit auf einen Schlag auf (wie später ein Treffer); Licht und Unruhe stehen als Zahlen darunter. Beim ersten Blick auf einen Trank trägt der Träger ihn im Dunkeln, wo sein Licht zu sehen ist.
- **Einrichtung:** jedes Ding auf einem Feld (Bett, Thron, Amboss, Fackel, Grab, ...) in seinem Bild von 16 × 16 Pixeln, mit den Bildern seiner Bewegung.
- **Der Träger:** jede Art, die Ausrüstung trägt, auch mit anderem Aussehen; Waffe, zweite Waffe, Schild, Rüstung und Trank einzeln an und aus; er steht, geht oder rennt auf und ab, schlägt zu, dreht sich; „Dunkel“ zeigt das Licht eines Tranks. „Alles würfeln“ würfelt alles auf einmal.
- Eine neue Art von Gegenstand ist eine neue Zeile in `TYPES` und ihre Bilder. Die Werkstatt ändert nichts an einem Spiel, auch mitten im Level nicht (`tests/workshop.js` prüft es, mit allem, was sie kann).

#### SVG-Rig (`svg-rig.js`)

Vom Nutzer (November 2026): SVG weiter testen, mit Kopf, Körper, Beinen und Augen als eigenen Teilen, die sich unabhängig bewegen (Blinzeln, leichtes Hin-und-her-Gehen), eventuell mit Nachbearbeitung. Der Ork ist ein Rig aus 17 Teilen mit eigenen Drehpunkten (Beine an der Hüfte, Körper, Bauch, Gürtel, Schnalle, Kopf, Schädel, Kiefer mit Hauern, Mund, Augen, Pupillen, Lider, Brauen). Er geht auf und ab (Beine heben sich abwechselnd, der Körper wippt, der Kopf folgt verzögert), atmet, blinzelt zufällig (manchmal doppelt), schaut in Gehrichtung, sieht sich im Stehen um oder folgt der Maus, brüllt (Kiefer auf, Brauen wütend, Kopf zittert) und hat Stimmungen über die Brauen. Beim Gehen rutschen Gesicht, Kiefer und Bauch unterschiedlich weit zur Seite: das wirkt wie eine halbe Drehung, obwohl alles flach ist. Dieselben Pfaddaten gehen als echtes SVG und als Canvas (Path2D) aus; daraus die Nachbearbeitungen Wackel-Linie (SVG-Turbulenz), Pixel (der Vektor-Ork als kleines Sprite), Pixel glatt (EPX) und Weich. Unten im Viewer läuft derselbe Ork live als Sprite in 16, 24 und 32 Pixeln: Vektor-Animation mit Pixel-Ausgabe könnte später direkt in die Sprite-Pipeline. Im Spiel: `#svgork` am Ende der Adresse.
- **Baukasten** (Nutzer: Ausrüstung als SVG, Aussehen würfeln oder an Werte koppeln, ein zweiter, düsterer Entwurf): zwei Stile, Klassisch und Düster (schlanker, kantig, dunklere Haut, kleine glühende Augen, Narbe, Hörnerhelm, Stachel-Schulterplatten, zerrissener Schurz), mit denselben Teilen und Bewegungen. Die Werte formen den Körper über Ruhe-Transformationen der Teile: Klugheit vergrößert den Kopf und verkleinert den Kiefer, Stärke macht breiter (und die Schulterplatten größer), Gewandtheit gibt längere Beine und macht schlanker, Wildheit verlängert die Hauer und senkt die Brauen. Ausrüstung (Helm, Brustpanzer, Schulterplatten, Lendenschurz) sind Teile an Kopf und Körper und machen jede Bewegung mit, der Schurz schwingt beim Gehen; die Waffe (Axt, Keule, Schwert) schwebt daneben und schwingt beim Brüllen hoch (keine Hände, Stilregel). „Würfeln“ zieht aus einem Seed Stil, Werte, Hautton, Narbe und Ausrüstung (gleicher Seed, gleicher Ork). Voreinstellung der Ausgabe nach dem Nutzer: 48 px, glatt hochgerechnet (64 px als Mischung aus Stil und Lesbarkeit). Die Texte stehen deutsch im Code, Englisch kommt aus `lang-en.js`.
- **Schwebende Hände** (vom Nutzer, die Stilregel in `CLAUDE.md`; seit Ende November 2026 mit Armen): zwei Fäuste mit Abstand neben dem Körper (Klassisch grün, Düster Eisenhandschuhe mit Knöchelstacheln). Beim Gehen pendeln sie gegenläufig, sie wippen dem Körper etwas nach, beim Brüllen gehen beide hoch. Die rechte hält die Waffe: die Waffe hängt an der Hand (ihr Griff in der Faust, die Faust über den Stiel gezeichnet) und holt beim Brüllen aus. Schalter „Hände“: ohne sie schwebt die Waffe allein. 

- **Kreaturen-Baukasten** (vom Nutzer: auf SVG umsteigen, als nächstes ein Imp; der düstere Ork noch düsterer): `SvgRig` kennt Arten (Ork, Imp) mit Stilen (der Ork: Düster und Klassisch, der Imp: Düster). Alle Arten teilen Teilenamen, Drehpunkt-Logik, Bewegung und Werte, jede bringt ihre eigenen Formen und Farben und eigene Teile mit (der Ork Hauer, der Imp Ohren, die zucken, einen peitschenden Schwanz und den Sack auf dem Rücken mit Gold oder Erz). Der Imp: klein und gebückt, dunkle Glut-Rost-Haut, Hörner, tiefe Augenhöhlen mit glühendem Funken, Grinsen mit Fangzähnen, Spitzhacke in der Krallenhand. Der düstere Ork ist dunkler geworden: entsättigte Haut, eine Schattenseite auf Körper, Kopf, Kiefer, Helm und Panzer, stärker glühende Augen. Jede Art füllt ihr Sprite (ein Imp ist so viele Pixel hoch wie ein Ork). Spiegeln von Pfaden kann auch Bögen (für Ellipsen).
- **Hände und Pixelgröße je Art** (vom Nutzer): die Hände sind bei allen Arten runde Fäuste mit angedeuteten Fingern (drei Fugen vorn, der Daumen auf der Seite zum Körper), keine Krallen, kein eigener Handschuh-Umriss. Sie haben die Farbe der Haut; trägt die Kreatur Schulterplatten, die der Rüstung (Eisen, dunkle Fugen). Jede Art hat ihre Pixelgröße als Voreinstellung (Imp 24, Ork 48), der Viewer springt beim Wechsel der Art darauf. Der Nutzer zum Imp in 24 px: die Ohren wirken flapsig, Schwanz und Spitzhacke sind erkennbar, das Gehirn füllt die Lücken; die großen glühenden Augen leisten viel.
- **Imp als Bestie** (vom Nutzer: weniger humanoid, mehr bestialisch): ein zweiter Stil des Imps ohne Ohren, Hörner und Mund, der Kopf tief zwischen die Schultern gesetzt; Augen, Brauen, Schwanz, Sack und Spitzhacke bleiben. Im Viewer: Art Imp, Stil Bestie. Der Nutzer: Imps sind beschworene Arbeiter, die nicht fressen und sich nie beschweren, kein Mund passt also. Der Kopf der Bestie ist oben rund und läuft unten spitz zu; Hörner hat sie keine (der düstere Imp behält sie, mit eigenem Schalter, und dort wachsen sie mit der Stufe). Stattdessen wachsen bei der Bestie die **Ohren mit der Stufe** (Regler „Stufe“ 1 bis 12), Idee des Nutzers: ein Imp mit hoher Stufe ist ein Imp, der gut gehorcht. Auf Stufe 1 klein und keck abstehend, mit jeder Stufe länger, breiter und tiefer hängend, auf Stufe 12 schwer wie Hundeohren. Leichte Ohren zucken, schwere schlackern beim Gehen nach jedem Schritt nach. Danach (Nutzer: die spitzen Ohren des früheren Entwurfs als Grundlage; harte Kriterien für den Imp: große Augen, kein Mund, wachsende Ohren): das spitze Ohr besteht aus zwei Teilen, Wurzel und Spitze, mit einem Gelenk dazwischen. Bis Stufe 6 wächst es heraus (auf Stufe 6 so groß wie im früheren Entwurf), danach sackt die Wurzel ab und die Spitze knickt immer weiter nach unten; beim Gehen schlackert vor allem die geknickte Spitze nach.
- **Imp-Stile zum Vergleich** (alle mit großen Augen, ohne Mund, mit den wachsenden Knick-Ohren): Bestie (Kopf oben rund, unten spitz, tief zwischen den Schultern; die Voreinstellung des Imps), Wicht (hager, lange dürre Beine, Rippen, großer Kopf mit riesigen Augenhöhlen, aschfahl, kalt blau glühende Augen), Knolle (ein runder Klumpen, der Kopf fast ganz im Körper, Stummelbeine, riesige Augen), Schatten (fast schwarz mit glutroter Kontur, nur die Augen leuchten stark). Der düstere Imp mit Hörnern, Mund und den alten Ohren bleibt zum Vergleich.
- **Der Imp prozedural** (vom Nutzer: der Imp ist die zahlreichste Kreatur und die, die man in der Kampagne am meisten sieht; alle Stile prozedural abbilden, beide Ohrformen, Haut- und Augenfarbe zwischen den Stilen): Fest sind große Augen, kein Mund und Ohren, die mit der Stufe wachsen. Alles andere kommt aus Genen (0 bis 1): Kopfgröße, Kinn (rund bis spitz), wie tief der Kopf sitzt, Körper (hager mit Rippen bis rund mit Bauch), Beinlänge (und -dicke mit dem Körper), Augengröße, Haut (helle Glut über Rost bis Asche), Augenfarbe (Bernstein bis Eis), Ohren (spitz mit Knick oder Lappen). Kopf, Körper, Beine, Augen, Brauen, Lider und Ohransatz werden aus den Genen berechnet; Schwanz, Sack, Schurz und Last kommen aus der Vorlage. Bestie, Wicht und Knolle sind Voreinstellungen der Gene, „Würfeln“ mischt frei (jeder gewürfelte Imp hat Ohren, sie zeigen seine Stufe), jedes Gen hat im Viewer einen Regler (der Imp heißt dann „Eigen“). Die anderen festen Imp-Stile sind dafür entfallen.
- **Formen, Stärke, Narben, Rücken** (vom Nutzer): Kopf und Körper des Imps entstehen aus einer Form-Achse (Gene „Kopf: oval, rund, eckig“ und „Körper: oval, rund, eckig“; eine Superellipse mit 56 Punkten, oval heißt schmaler, eckig nähert sich dem Rechteck; das Kinn und die Verjüngung von Schultern zu Hüfte kommen dazu, die Schattenseite wird aus derselben Form geschnitten). Stärke verbreitert beim Imp die Schultern deutlich mehr als die Hüfte. Narben: der Knopf „K.o.“ gibt eine Narbe mehr, jede an einem festen Platz aus dem Seed (abwechselnd Kopf und Körper, auch beim Ork); „Narben weg“ setzt zurück. Alle Ohren liegen von vorn hinter dem Kopf (keine Naht). Rückenansicht („Ansicht: hinten“): kein Gesicht, keine Schnalle, keine Bauchfläche, eine Wirbelsäule; Schwanz und Sack vor dem Körper; die ganze Figur gespiegelt (die Waffe wechselt die Seite).
- **Ebenen und Sack** (vom Nutzer): gezeichnet wird nicht mehr in der Reihenfolge des Teilebaums, sondern nach der Ebenen-Tabelle je Ansicht (`LAYERS`, die *Ebenen-Regel* oben): jedes Teil bekommt seine ganze Transformation als Matrix (aus dem Baum) und wird flach in Tabellenordnung gezeichnet, im SVG wie auf der Canvas. Der Sack des Imps ist größer und bauchig, mit einer Schnur zugebunden, oben gerüscht; Gold oder Erz lugt oben heraus (Cartoon, nach einer Stilvorlage des Nutzers, eigene Zeichnung). Beine und Füße aus Genen: Beinform auf der Form-Achse, Füße Krallen, Pfoten oder Klumpen. Danach (Nutzer): der Sack mittiger, größer und schräg, je Imp aus dem Seed zwischen −45 und +45 Grad, in beide Richtungen (ohne Seed 25); die Schnur ein dunkles, sattes Rot; die Füße sind ein eigenes Teil, vorn vor dem Bein, hinten dahinter, Krallen zeigen nach vorn und fehlen von hinten.
- **Hände gedreht** (vom Nutzer): die Finger zeigen vom Körper weg nach außen, der Daumen liegt oben; bei allen Arten. Weil alle Imps dieselbe Hand und denselben Griffpunkt haben, sitzt die Faust immer an derselben Stelle am Stiel.
- **Ein Körperplan für alle Humanoiden** (vom Nutzer: Stärke vergrößert Oberkörper und Schultern mehr als den Unterkörper; alle Humanoiden teilen ein Gerüst für Animation, Kleidung, Ausrüstung und Rüstung; Rüstung landet skaliert an der richtigen Körperpartie, wie die Waffe in der Hand): Imp und Ork kommen aus demselben Generator (`humanoidShapes`), eine Art ist ein Eintrag in `HUMANOIDS` (Regeln oben). Der Ork ist dafür prozedural geworden, mit denselben Genen wie der Imp (Hautton: Moos, Oliv, Asche; Augen: Glut bis Schwefelgelb; Füße: Stiefel, Wickel, Krallen) und den Voreinstellungen Krieger, Koloss und Späher; die alten festen Ork-Stile (Klassisch, Düster) sind entfallen, der düstere Look ist die Grundlage. Helm, Brustpanzer, Schulterplatten, Gürtel und Schurz werden aus den Messpunkten des Körpers berechnet und passen auf jede Form (oval, rund, eckig; hager bis rund; schwach bis stark). Im Viewer haben jetzt alle Arten die Gen-Regler und alle Rüstungsknöpfe; Imps im Spiel tragen keine Rüstung (sie arbeiten).
- **Die erste Welle der anderen Kreaturen** (vom Nutzer: alle Kreaturen als SVG bauen, die nächsten etwas heller als der Ork): Goblin (Pixelgröße 32: Flitzer, Grinser), Troll (64: Fels, Moor), Dunkelelf (48: Klinge, Hexe), Vampir (48: Graf, Bleich), Warlock (48: Seher, Irrer), Skelett (48: Krieger, Uralt). Jede Art ist ein Eintrag in `HUMANOIDS` mit ihren Maßen, Farben, Gesicht und Bausteinen (Regeln oben); im Viewer unter „Art“, im Spiel als Figuren mit ihrer echten Ausrüstung. Die Bilder im Spiel sind 1,4 bis 1,5 Felder breit (Platz für Waffe und Schild).

#### SVG-Figuren im Spiel (`svg-figures.js`)
Vom Nutzer (November 2026): der Imp als erste SVG-Figur im Spiel, danach der Ork; die Pixel-Sprites bleiben als Legacy (Optionen → Kreaturen: Figuren oder Pixel (alt)).
- **Ein Bild je Kreatur und Pose:** `drawCreatureSprite` fragt für Arten mit Rig (bisher Imp, Ork, Goblin, Troll, Dunkelelf, Vampir, Warlock, Skelett) `SvgFigures.canvasFor` statt `spriteCanvas`. Das Aussehen kommt aus Genen, gewürfelt aus Art und Id (derselbe Imp sieht immer gleich aus), dazu Stufe (Ohren), Narben (je K.o. eine, `faintCreature`, gespeichert), Last (Gold oder Erz im Sack aus `carryAmount`/`carryOre`) und die Spitzhacke in der Hand.
- **Bewegung:** Laufen (4 Schritte), Stehen (2 Atemzüge), Arbeiten (ein Schwung der Spitzhacke beim Graben, Beanspruchen, Verstärken, Bauen), Blinzeln ab und zu.
- **Der Ork im Spiel** (vom Nutzer, November 2026): der zweite Humanoide aus dem gemeinsamen Körperplan. Er trägt, was er im Spiel trägt (`equipLook`): die Waffe in der Faust (Axt, Schwert, Keule, Hammer, Dolch, Speer, Bogen, Stab; neu als SVG), den Schild in der linken Hand (Buckler, Dreiecksschild, Turmschild), Rüstung nach Gewicht (leicht und mittel: Helm und Brustpanzer, schwer zusätzlich Schulterplatten und Rüstungsfarbe an den Händen) in ihrem Material (Leder, Bronze, Eisen, Stahl, düster abgetönt) und die gewürfelte Helmform (schlicht, Kamm, Hörner). Ohne Rüstung steht er im Schurz da. Seine Werte formen ihn (für alle SVG-Figuren, auch den Imp): die Schultern aus der Stärke, mit der er geboren wurde, und breiter mit jeder Stufe; die Beine aus seiner Geschicklichkeit. Ein Schlag (die Pose aus `anim.js`) schwingt die Waffe in der Hand: ausholen hebt die Hand und kippt die Waffe zurück, der Schlag führt sie nach vorn unten; zielt er nach links, ist die Figur gespiegelt. Vom alten Schwung bleibt nur der Lichtbogen (`drawSwing` ohne Werkzeug). Sein Bild ist anderthalb Felder breit (Platz für Waffe und Schild), die Figur so hoch wie das Feld. Im Viewer: Schild, Material und Helmform als Auswahl.
- **Ansicht:** läuft die Kreatur von der Kamera weg, zeigt sie den Rücken, kommt sie darauf zu, das Gesicht, seitlich das Gesicht halb gedreht (in 3D nach dem Kamerawinkel, in 2D: nach oben ist weg); im Stehen das Gesicht.
- **Bild:** ein quadratisches Canvas in der Pixelgröße der Art (heute 48 oder 64, `SvgFigures.KINDS`; anfangs Imp 24, Ork 48), die Figur fast so hoch wie das Feld, einmal mit EPX vergrößert; markiert als `_svg` (in 2D und 3D weich gelesen, in 3D mit Mipmaps) und `_cells` (wie viele Felder breit, egal wie viele Pixel: der Imp eins, der Ork anderthalb). Bilder werden je Kreatur und Pose gespeichert, die ältesten zuerst verworfen (höchstens 1600), ihre Texturen mit ihnen (`View3D.dropCanvas` in allen 3D-Ansichten).
- **Licht, Schatten, Hand** (vom Nutzer, nach dem ersten Blick im Spiel): alle Lichtquellen reichen ein Viertel weiter. Die SVG-Figuren werfen einen echten Schatten: ihre Silhouette (das eigene Bild, schwarz) liegt flach auf dem Boden, weg vom nächsten Licht dieses Bilds, länger je weiter das Licht, dunkler je näher (zusätzlich zum weichen Fleck unter den Füßen; Optionen → Schatten unter Kreaturen). In der 3D-Ansicht ist der Zeiger über dem Brett die **schwebende Hand des Dungeon Lords** (offene, düstere Hand mit leuchtenden Fingerspitzen, ein Ring am Boden markiert den Punkt, auf den sie zeigt); sie ist ein Licht (violett, mit eigener Reichweite), also werfen die Kreaturen auch von ihr Schatten. Der Systemzeiger ist dann über dem Brett ausgeblendet, über den Menüs bleibt er. Optionen → Hand als Zeiger.
- **Die Hand mit Charakter** (vom Nutzer: böse und dämonisch, eine Animation je Kontext, damit man sieht, was ein Klick tut; sie zeigt vom Spieler weg in den Bildschirm; beim Aufheben kneifen Daumen und Zeigefinger zusammen wie am Kragen): `hand.js` zeichnet sie jedes Bild aus Teilen, abgerissenes, glimmendes Handgelenk, Handrücken mit verzweigten Glutadern und Knöchelstacheln, fünf Finger mit zwei Gliedern, lange schwarze Klauen. Posen sind Tabelleneinträge (Krümmung je Finger, Spreizung, Eindrehen, Länge, Bewegung): nichts zu tun (die Klauen spielen langsam), graben (die Zeigeklaue klopft, Gold; über markiertem Fels Rot: der Klick nimmt die Markierung weg), untersuchen (zeigt, ein Auge öffnet sich auf dem Handrücken), aufheben (Daumen und Zeigefinger kneifen auf und zu), halten (zugekniffen, schwankt mit der Last), Zauber (gespreizt über einer flackernden Kugel in der Farbe des Zaubers: Berserk rot, Rückzug blau; `GOD_SPELLS.color`), Raum bauen (offene Hand schwebt, in der Farbe des Raums), abreißen (die Faust schlägt zu), besetzen (ein Seelenwirbel). Welche Pose, entscheidet `handContext` in `game/25-input.js` aus Modus und Feld unter dem Zeiger. Ein Klick drückt die Hand kurz zusammen. Ihr Leuchten färbt das Licht der Hand und den Ring am Boden. Der Klickpunkt ist die Spitze der Zeigeklaue (`HandArt.tip`), in 3D wie in 2D, wo die Hand der Mauszeiger selbst ist (ein Standbild der Pose).
- **Optionen in Reitern:** Ansicht (3D/2D, Hand als Zeiger), Licht (Stimmungslicht, Schatten, Relief), Bild (Bildeffekt, Filter der Figuren, Figuren glatt, Umriss), Kreaturen (Darstellung: Figuren oder alte Pixel, Tiefe der alten Pixel-Sprites). Zeilen mit vielen Wahlmöglichkeiten stellen die Knöpfe unter den Text.
- **Testszene Licht:** `tools/light-scene.js` stellt Imps in einen dunklen Gang, an eine Wandfackel, drei Schritte davon weg, an Lava, an die Esse der Schmiede und unter die Hand, dazu ohne Stimmungslicht und mit den alten Pixel-Imps (Bilder `tests/out/light-*.png`, Übersicht `light-sheet.png`).
- **Rig:** neu ein Arbeitsschwung (`swing`: die rechte Hand hebt das Werkzeug, die linke geht mit) und das Zeichnen ohne eigenen Schatten (das Spiel hat seinen).

#### Gegenstände überall gleich (`Rig3D.item`, `itemPicture`)
*(Der Nutzer am 6.12.2026: „ja, alles sollte überall gleich aussehen“ und „icons sollen aussehen wie das objekt tatsächlich in der spielwelt“.)* Ein Gegenstand hat ein Aussehen, und ein Code zeichnet es: der der Figuren (`svg-rig.js`).
- **Ein Aussehen:** `gearLookOf` (`game/18-render2d.js`) sagt, wie ein Stück aussieht: eine Waffe ihre Teile, ihr Metall und ihre Formen in der Machart ihres Schmieds (Abschnitt 7.7, „Formen und Machart“), ein Schild seine Familie, das Metall seiner Güte (krude Bronze, normal Eisen, gut und episch Stahl, `TOOLGEN.matOfTier`) und seine Formen in der Machart seines Herstellers, eine Rüstung ihr Gewicht, ihr Material und ihre Formen in der Machart ihres Herstellers (die Helmform darunter; die alten Pixel-Sprites lesen aus ihr Kamm oder Hörner). Daraus nimmt die Figur, was sie trägt (`equipLook`), und daraus entsteht das Bild des Stücks allein.
- **Das Bild** (`Rig3D.item`): derselbe Code wie an der Figur. Die Waffe als Vektor, schräg wie in der Hand (der Kopf oben rechts); der Schild von vorn, ein wenig gedreht, mit seinen Formen (Umriss, Rand und Buckel aus seinem Metall, Bezug, Bemalung, Zeichen), und von hinten (`back`, die Ich-Perspektive; dieselbe Rückseite zeigt eine Figur, die sich abwendet: die Fugen der Bretter, beim Turm- und Drachenschild die Querleisten und zwei genietete Riemen für den Arm, beim Buckler die Mulde des Buckels mit dem Griff quer darüber, `shieldBack`); die Rüstung so, wie ein Mann sie trägt (Helm, Brust, Schultern und Arme in ihren Formen), der Mann weggelassen. Wie eine Figur wird es in halber Größe in ganzen Pixeln gezeichnet und mit EPX verdoppelt (ab 24 Pixeln, kleiner in ganzen Pixeln). Ein Schild des Spiels hat sein eigenes Holz, Metall und seine Formen, wer ihn auch trägt; ein Schild, der zu einer Art gehört (der Ork der Horde ohne Gegenstand), bleibt der alte mit dem aufgemalten Schädel.
- **Wo es erscheint:** im Inventar (`itemIconCanvas`, `itemIconURL`: die Ausrüstung im Ludus), in der Werkstatt (groß und in den Größen des Spiels), am Boden und in den Regalen (in 3D steht es als Ding auf dem Boden; 64 Pixel, so fein wie eine Figur), in der Hand eines Trägers ohne Figur wie des Imps, der es zur Rüstkammer bringt (es schwebt neben ihm wie früher das Emoji), unter der Hand des Spielers, wenn er es trägt, und in der Ich-Perspektive (Abschnitt 11.5). `itemPicture` behält jedes Bild (höchstens 400; die ältesten gehen, ihre Texturen mit ihnen).
- **Nicht aus acht Richtungen** *(der Nutzer am 7.12.2026: „waffen und schilde auch aus 8 seiten zeichnen wie kreaturen“, dann: „oder wäre das overkill?“; entschieden von Claude)*: Eine Waffe ist dünn und lang und liest sich nur von der Breitseite; von vorn oder von der Kante bliebe ein Strich. In der Hand schwingt sie in der Bildebene, wie in Pixelspielen üblich, am Boden ist sie klein. Sie zeigt deshalb überall ihre Breitseite. Ein Schild ist an der Figur räumlich (seine Seite folgt der Blickrichtung); sein Bild gibt es von vorn und von hinten.
- **Im Text** (Inspektor, Meldungen) steht für ein Stück das Zeichen seiner Familie, ein Emoji, das als Bild der normalen Ausführung der Familie erscheint (`EMOJI_ITEMS` in `icons.js`), nicht als das Stück selbst (offen, Abschnitt 2.3).
- Die eigenen Pixelbilder der Rüstung im Inventar (`ARMOR_ICON_ROWS`) sind entfallen; die Schildzeilen (`SHIELDGEN`) und die Pixel der Waffen (`toolCanvas`) zeichnen nur noch die alten Pixel-Sprites. `tests/items.js` prüft, dass Bild und Figur dieselben Farben zeigen (das Metall der Rüstung, Holz und Buckel des Schilds oder seine Bemalung, das Metall der Waffe) und dass Boden, Imp, 3D-Ansicht und Ich-Perspektive das Bild des Stücks zeigen.

#### Figuren-Labor (`figure-lab.js`, Experiment)
Vom Nutzer (November 2026): ausprobieren, wie echte 3D-Figuren und Vektor-Figuren (SVG) aussähen. Das Labor öffnet sich mit `#figuren` am Ende der Spieladresse und zeigt den Ork vier Mal nebeneinander auf einem Dungeonboden unter einer Fackel (Ziehen dreht die Sicht): Pixel (das Sprite wie heute), Voxel (das Sprite selbst, jedes Pixel ein Würfel, in der Mitte jedes Teils dicker: geht automatisch für jede Kreatur), Klötzchen (ein Quadermodell im Stil von Würfelwelten, ohne Arme nach der Stilregel, mit Laufanimation) und SVG (ein von Hand gezeichneter Vektor-Ork mit dunklem Umriss, im Raum und flach in drei Größen neben dem Sprite). Das Spiel selbst benutzt nichts davon.

#### Die alten Pixel-Sprites (Legacy)

Bis alle Figuren ersetzt sind, bleiben die Pixel-Sprites wählbar (Optionen → Kreaturen). Für sie galt:

- **Sprites statt Emojis** für Figuren, Kacheln und Beute. Einfache Pixel-Sprites, selbst gezeichnet.
- **Maßstab:** Figuren sind 16×16 Pixel, Kacheln 32×32, beides mit gleich großen Pixeln. Eine Figur ist halb so breit wie eine Kachel, also passen **bis zu vier Figuren auf ein Feld**. Das passt zu den Regeln der Kachelbelegung (Abschnitt 4.6: jede weitere Kreatur bremst).
- **Paletten statt neuer Zeichnungen:** Fraktionen und Perks färben dasselbe Sprite um (Eis-Imp, Gift-Imp, Nekromant).
- **Emojis bleiben** für Gedanken und Stimmung in Sprechblasen (Abschnitt 11.2; heute eigene Pixel-Blasen, wo es eine Zeichnung gibt).
- **Kreaturen aus Teilen** *(Vorschlag, erprobt)*: Kopf, Körper, Beine und Tragegut sind getrennte kleine Sprites, die der Code zusammensetzt. Animiert wird durch Verschieben um ganze Pixel, nie durch Drehen. Der Sack erscheint nur, wenn die Kreatur etwas trägt (diegetisch). Paletten färben dieselben Teile um.
- **Ausrüstung verändert die Silhouette mit der Stufe** *(Vorschlag, erprobt im Prototyp `prototypes/equipment.html`, seit Dezember 2026 nur noch in der Git-Historie: `git show b992d7a:prototypes/equipment.html`)*: Rüstung ist eine Regel auf den Pixeln der Kreatur (Helm färbt den Kopf, Panzer den Rumpf, Schienen die Beine), kein Sprite pro Kreatur. Niedrige Stufen färben nur um, höhere Stufen dürfen die Silhouette verändern (Schulterplatten, Gesichtsschutz, Helmkamm), über Ankerpunkte der Kreatur (Kopf, Schulter, Rücken, Griff). Bestien tragen keine Rüstung und keine Werkzeuge. Material (Leder, Bronze, Eisen, Stahl) ist eine Palette.
- **Der Imp** *(Stand der Prototypen)*: Profilansicht, gebückt, großer Kopf mit zwei großen schwarzen Augen mit weißen Pupillen und sonst keinem Gesichtsdetail, rot-brauner Grundton, Sack auf dem Rücken beim Tragen von Gold oder Erz. 16×16, flach, ohne Kontur.
- **Sprites im Spiel** *(umgesetzt)*: Alle Kreaturen (Imp, Fliege, Käfer, Höllenhund, Warlock, vier Heldenklassen) und die Einrichtung (Bett, Thron, Kerze, Regal, Feuer, Amboss …) kommen aus `sprites.js`, ebenso die Kachel-Texturen. Heldenrüstung und Waffen folgen den Ausrüstungsregeln (Stufe ändert die Silhouette, Material ist eine Palette). Noch Emoji: Metall-Kette (Barren, Erzhaufen), Effekte, Overworld, Oberflächen-Symbole.
- *Hinweis:* Abschnitt 11.3 beschreibt die Darstellung noch mit Emojis auf 32 Pixeln und muss für Sprites angepasst werden.
- Ein Muster mit Imp, Dungeon Lord, Held und Warlock liegt als `docs/sprite-muster.html` vor.

**Der Baukasten der Pixel-Sprites** *(`sprite-kit.js`)*:

Alle Zweibeiner (Helden, Bosse, Horde: 32 Arten) werden aus **drei Teilen** zusammengesetzt, jedes in eigener Farbe: **Kopf, Körper, Beine**. Dazu kommen kleine Zusätze. Eine neue Kreatur ist eine neue Zeile in `KIT_LOOKS` (ein Rezept), kein neuer Zeichen-Code. Eine neue Form ist ein neuer Eintrag in einer Teile-Tabelle und steht danach jedem Rezept offen.

##### Teile
- **Köpfe** (`HEADS`): `human`, `fine` (schmal: Elfen, Vampire), `ork`, `imp` (rund, breiter Mund), `brute` (schwere Stirn), `skull`, `wolf`, `block` (Stein), `helm` (geschlossener Helm).
- **Aufsätze** (`TOPS`): `hair`, `long`, `mohawk`, `tonsure`, `hood`, `cowl`, `wizhat`, `crown`, `horns`, `hornsHair`, `ears`, `bigears`, `wolfears`, `leaves`, `plume`, `spikes`, `halo`, `bonecrown`. Was über den Kopf hinausragt, schiebt den Kopf von selbst tiefer in die Schultern.
- **Körper** (`BODIES`): `tunic`, `slim`, `broad`, `bulk` (Riesen, Trolle), `small`, `stout` (Zwerge), `stone`, `ribs`, und bodenlange `robe`, `gown` (brauchen keine Beine).
- **Beine** (`LEGS`): `boots`, `stumps`, `short`, `thin`, `pillars`, `paws`, `bones`.
- **Hinten** (`BACKS`): `cape`, `tail`, `wolftail`, `batwings`, `wings`, `pack`, `quiver`.
- **Zeichen vorn** (`MARKS`): `beard`, `fangs`, `collar`, `rot`, `moss`, `pelt`, `sash`.

##### Rezept
`L(Name, Kopf, Aufsatz, Körper, Beine, Farben, mehr)`. Farben: `skin`, `hair`, `body`, `legs`, `trim` (Gürtel, Saum), `extra` (Hörner, Federbusch, Helmschlitz), `back` (Umhang, Flügel, Schwanz), `feet`. Je Farbe werden heller und dunkler Ton von selbst abgeleitet. `good:true` gibt weiße Augen mit schwarzer Pupille und erzeugt die bekehrte Fassung (`_ally`, dunkler, Augen der Horde). `wear` legt einem Boss feste Rüstung an.

Beispiel: `goblin:L('Goblin','imp','bigears','small','short',{ skin:'#8aa83a', body:'#7a6a3a', legs:'#5a4a2a', trim:'#5a3a24' })`.

##### Wie es zusammengesetzt wird
Die Figur wird vom Boden nach oben gestapelt (Beine, Körper, Kopf), dadurch ergeben sich die Größen von selbst: Goblin und Zwerg sind klein, Troll, Riese und Golem breit und massig. Laufbewegung (Wippen, Schritte, Nicken) ist für alle gleich. Die Pixel sind markiert (Kopf, Körper, Beine), deshalb passen die Ausrüstungsregeln aus `sprites.js` (Helm, Brust, Beinschienen, Waffe, Schild) auf jede Kombination.

##### Tiere (derselbe Gedanke für Vierbeiner)
Rezept: `Q(Name, Rumpf, Kopf, Beine, Schwanz, Farben, mehr)` in `BEAST_LOOKS`.
- **Rumpf** (`BEAST_BODIES`): `barrel`, `lean`, `low`, `big`, `shell` (gewölbter Panzer), `orb` (Brust und runder Hinterleib); `box` im Rezept verschiebt oder streckt ihn.
- **Kopf** (`BEAST_HEADS`): `cat`, `fox`, `horse`, `lizard`, `dragon`, `eagle`, `bug`, `spider`.
- **Beine** (`BEAST_LEGS`): `thin`, `thick`, `paws`, `splay` (gespreizt, Echsen), `talons` (vorn Vogelklauen), `insect` (sechs Beine im Dreibeingang), `spider` (acht hoch gewölbte Beine).
- **Schwanz** (`BEAST_TAILS`): `stub`, `drag`, `up`, `bushy` (mit `tails:3` drei Stück), `hair`, `spade`, `lion`.
- **Extras** (`BEAST_EXTRAS`): `ridge`, `featherwings`, `batwings`, `horn`, `cap`, `belly`, `stripes`.
- Farben: `body`, `head`, `legs`, `snout`, `accent`, `wing`, `horn`.

Damit gebaut: Echse, Drache, Einhorn, Kitsune (aus dem Spiel genommen), Julkatze, Greif, Käfer und Spinne. Ein neues Tier ist eine Zeile, zum Beispiel ein Wolf: `Q('Wolf','lean','fox','paws','bushy',{ body:'#6a6a72' })`.

##### Noch nicht im Baukasten
Imp, Dämonenbrut, Warlock, Skelett, Dungeon Lord (eigene Zeichnungen), Höllenhund und Fliege (eigene Zeichnungen, sie waren schon gut) sowie Phönix, Geist, Banshee, Irrlicht und Fee (eigene Grundformen in `sprites.js`).

##### Platz: jedes Teil hat ein eigenes Feld
Die Figur selbst (Kopf, Körper, Beine) steht in einem Feld von 16 × 16 Pixeln. Was darüber hinausreicht (Flügel, Schwänze, Umhänge, Hüte, Hörner), wird nicht mehr abgeschnitten und nicht mehr in die Figur gequetscht: Das Bild wächst dann auf 32 × 32, das Feld der Figur liegt unten in der Mitte. `spriteCanvas` liefert beide Größen; `spriteK(cv)` sagt, wie viele Felder das Bild breit ist, `spriteCell(cv)` gibt nur das Feld (für Symbole und Porträts). Alle Zeichenstellen (2D, 3D, Arena-Leiste, Ludus-Halle) stellen die Figur mit ihrem Feld auf die Kachel, das Übrige ragt hinaus.

##### Tiefe
Jede Kreatur (nicht nur die aus dem Baukasten) bekommt beim Zeichnen eine dunkle Kopie, die einen Pixel nach hinten versetzt ist (`spriteCanvas` in `game/18-render2d.js`, Stärke `SPRITE_DEPTH`). So wirkt die Figur wie ein dicker Ausschnitt. Möbel, Irrlicht, Geist und Banshee bleiben flach (`SPRITE_FLAT`).

### 11.2 Gedanke und Schwung

Statt mehrerer Einzellösungen gibt es **zwei Ebenen**, die jede Kreatur gleich behandelt.

| Ebene | Ort | Zeigt | Quelle |
|---|---|---|---|
| **Gedanke** | über dem Kopf | was sie will oder gerade beschäftigt | eine Funktion, eine Rangfolge |
| **Schwung** | auf der Kachel | die laufende Handlung als Bewegung | `swingBudget` |

Das ersetzt das bisherige Hin- und Herblinken zwischen Kreatur und Werkzeug sowie die separate Stimmungsanzeige.

*Heute:* Der Schwung ist eine Tabelle von Bewegungen je Tat (`ACT_ANIM` in `anim.js`: Angriff, Graben, Verstärken, Bauen, Erobern, Ziehen, Werkstatt). Die SVG-Figuren schwingen, was ihre Hand hält; nur die alten Pixel-Sprites zeigen eine leere Hand als gefärbte Faust. Die Werkzeug-Emojis der Tabelle unten sind damit überholt. Die Gedanken zeigt eine eigene Pixel-Blase (`THOUGHT_SHAPES` in `icons.js`), wo es eine Zeichnung gibt, sonst das Emoji.

#### Der Schwung braucht keinen neuen Zustand

`swingBudget` zählt bereits von 0 bis `SWING_COST` und wird beim Treffer zurückgesetzt. Das ist eine **fertige Animationsphase**:

> Phase = swingBudget / SWING_COST

Das Werkzeug holt sichtbar aus, während die Phase steigt, und schlägt beim Nulldurchgang zu. Ein Fehlschlag sieht anders aus als ein Treffer — ohne dass irgendwo etwas gespeichert wird.

##### Das Werkzeug ergibt sich aus dem Kontext

Dieselbe Animation, nur ein anderes Symbol:

| Handlung | Symbol |
|---|---|
| Graben | ⛏️ |
| Verstärken | 🧱 |
| Schmieden | 🔨 |
| Blasebalg | 💨 |
| Schreiben | ✒️ |
| Kampf mit Waffe | das Symbol der getragenen Waffe |
| Kampf ohne Waffe | ✊ |

**Eine Funktion, eine Tabelle.** Ein Angriff ist dieselbe Animation wie ein Grabschlag — nur mit Schwert statt Spitzhacke. Das ist die visuelle Entsprechung dazu, dass beides derselbe Interact ist.

#### Der Gedanke folgt einer Rangfolge

Genau **ein** Emoji über dem Kopf, nach fester Ordnung — das erste Zutreffende gewinnt:

| # | Zustand | Symbol |
|---|---|---|
| 1 | bewusstlos | 💫 |
| 2 | auf der Flucht | ❗ |
| 3 | im Kampf | ⚔️ |
| 4 | kurz vor dem Ausbruch | 😡 |
| 5 | kritischer Hunger | 🍗 |
| 6 | kritische Müdigkeit | 💤 |
| 7 | Ekel vor einem Objekt | 🤢 |
| 8 | Stimmung deutlich abweichend | 😟 / 😄 |
| 9 | aktuelle Arbeit | 📖 · 🔥 · 🔨 … |
| 10 | Freizeit | die Tätigkeit |
| — | sonst | nichts |

**Warum eine Rangfolge und keine Sammlung:** Zwei Emojis über einem Kopf sind unlesbar, und bei 20 Kreaturen auf dem Bildschirm entsteht Rauschen. Die Ordnung sorgt dafür, dass immer das Dringendste sichtbar ist.

**Nichts anzeigen ist erlaubt.** Eine zufriedene Kreatur bei gewöhnlicher Arbeit braucht kein Symbol.

### 11.3 Sichtplätze und Stapel

Kacheln und Kreaturen nutzen **dieselbe Geometrie**. Drei Plätze — dieselbe Zahl wie Inventarplätze und Lagerstufen.

| Platz | Bei Kreaturen | Bei Kacheln |
|---|---|---|
| **rechts** | Waffe | erster Gegenstand |
| **links** | Schild | zweiter Gegenstand |
| **unten Mitte** | Rüstung | dritter Gegenstand |

Andere getragene Dinge belegen freie Plätze der Reihe nach: Ein Imp mit zwei Goldstücken zeigt sie rechts und links. Ein Stück Ausrüstung zeigt dabei sein eigenes Bild (Abschnitt 11.1, „Gegenstände überall gleich“): im Regal und in der Hand eines Trägers ohne Figur; in 3D steht es auf dem Boden, Getragenes schwebt neben dem Träger.

**Unterschieden wird über Radius und Größe:** Kachelinhalte sitzen außen und größer, Getragenes enger und kleiner. So bleibt auf einen Blick lesbar, was nur herumliegt und was jemand bei sich trägt — auch wenn eine Kreatur über einen Goldhaufen läuft.

#### Stapel sind Sammlungen, keine Zustände

Drei Goldmünzen statt 🪙 → 💰 → 💎. Man sieht die Menge, statt sie am Symbol ablesen zu müssen.

**Bei mehr als drei Dingen** werden die ersten drei gezeigt. Vier Symbole auf 32 Pixeln wären unlesbar; die genaue Menge nennt der Inspektor.

**Preis dieser Entscheidung:** Die Lagerstufe ist nicht mehr am Symbol einer teilgefüllten Kachel ablesbar. Bewusst in Kauf genommen — der Inspektor nennt sie.

### 11.4 Ansichten, Licht und Bildeffekte

- **3D-Optik** *(umgesetzt als zweite Ansicht, Stand heute)*: Gelände als Blöcke mit Pixel-Texturen, Kreaturen und Gegenstände als Billboard-Sprites, Kerzen, Feuer und Brennofen werfen Licht. Umschalten mit `V`, Kamera drehen mit Q/E. Die 2D-Ansicht bleibt als Alternative erhalten. Prototyp: `prototypes/3d-spike.html` (in der Git-Historie, `git show b992d7a:prototypes/3d-spike.html`), Code: `view3d.js`.
- **Effekte und Partikel** *(umgesetzt als System, wird nach und nach erweitert)*: Ein kleines Partikelsystem (`fx.js`) für alles, was spritzt, staubt und funkelt. Ein neuer Effekt ist ein neuer Tabelleneintrag. Heute: Splitter und Staub beim Graben (an der getroffenen Wandseite, im Moment des Schlags), Funken beim Schmieden, Glut am Schmelzofen, Wände bekommen **Risse** (vier Stufen, je nach Grabfortschritt), beim Durchbruch zerbricht der Block in Teile mit **Staubwolke**, beim Erobern entsteht eine kleine **magische Wolke**, dazu Funken beim Verstärken, Baustaub und Rauch beim Ausknocken. Wirkt in 2D und 3D. Weitere Effekte (Treffer, Zauber, Portal) kommen mit den jeweiligen Systemen.
- **Kampfgefühl** *(umgesetzt, wird ausgebaut)*: Treffer lassen die Figur **weiß aufblitzen**, sie wird kurz **zurückgestoßen** (weg vom Angreifer), und es spritzt **Blut**: dicke Blobs und Tropfen fliegen aus der Kreatur, landen auf dem Boden oder klatschen an Wände und **bleiben eine Weile kleben**. Tote zerplatzen in Brocken (Knochen, Fleisch) mit einer Blutlache. Jede Art hat ihre Farbe (Käfer grün, Fliege gelbgrün, Warlock violett, Skelette Knochensplitter statt Blut). Für Imps, Käfer und alle anderen Arten, in 2D und 3D.
- **Wandfackeln** *(umgesetzt)*: Fackeln sind echte kleine Objekte, fest an einer Wandseite und von der Wand weg geneigt (ähnlich Minecraft). Sie stehen auch frei aufrecht auf dem Boden, wenn man sie dort braucht. Jede Fackel ist eine Lichtquelle.

#### Relief (Bump-Mapping) in 3D
Wände und Böden (in der Kampagne und im Ludus, der seit November 2026 mit derselben 3D-Ansicht zeichnet, `ludus-hub.js`) haben ein Relief (Optionen → Relief: Aus, Leicht, Stark; voreingestellt Leicht). Die Höhenkarte ist die Helligkeit des Musters jeder Pixel-Textur, genommen bevor Licht- und Schattenkanten aufgemalt werden (hell = hoch: Fugen und Risse liegen tief, Steine und Bretter hoch; Risse werden zusätzlich schwarz eingeschnitten). Die Höhenkarte wird weich ausgelesen, damit an den Pixelgrenzen Schrägen entstehen statt dünner Linien; Three.js neigt damit das Licht je Bildpunkt (`bumpMap`, `RELIEF_SCALE` in `postfx.js`). Stufe **Tief** (3) fügt Parallax-Occlusion-Mapping hinzu (Nutzer, November 2026): bevor die Textur gelesen wird, geht ein kurzer Strahl vom Auge in die Höhenkarte hinein (8 bis 24 Schritte, mehr bei flachem Blick), bis er auf die Oberfläche trifft; Textur und Relief werden dort gelesen. So verschieben sich die Muster mit dem Blickwinkel, hohe Steine verdecken die Fugen dahinter. Eingehängt in Three.js' eigenen Lambert-Shader (`onBeforeCompile`, `pomInstall` in `postfx.js`); die Tangenten kommen aus den Bildschirm-Ableitungen, die Geometrie braucht keine. Tiefe `POM_SCALE` = 0,07 der Texturbreite. Die Wand- und Bodentexturen wiederholen sich dafür (der Strahl darf ein Stück über den Rand lesen). Das Zusammenspiel mit den Bildeffekten (Gemalt, Pixel glatt, Röhre) ist noch auszuprobieren.

#### Eingang und Weltportal in 3D
Beide sind 3 × 3 Kacheln groß (Nutzer, November 2026; vorher 2 × 2). In 2D bleiben sie Bilder auf dem Boden; in 3D (`view3d.js`, „gates“) ist der **Eingang ein runder Schacht**: eine flache Scheibe über dem Boden, deren Shader für jeden Bildpunkt einen Strahl in einen gedachten Brunnen schickt und die gemauerte Wand oder unten die drehende blaue Spirale zeichnet (Tiefe ohne Geometrie, derselbe Gedanke wie beim Parallax-Relief); ein Ring aus Steinen fasst ihn. Im Schacht liegen hintereinander (Nutzer): eine Nebelschicht knapp unter dem Rand (wabernd), drei durchscheinende Spiralscheiben in wachsender Tiefe, jede mit eigenem Tempo und abwechselnder Drehrichtung, und unten die volle Spirale; der Strahl mischt sie von vorn nach hinten, und Nebel verdichtet sich mit der Tiefe. Das **Weltportal ist ein stehendes Steintor** mit einer lodernden Feuermembran. Beide werden je Ort einmal gebaut und behalten.

#### Bildeffekt in 3D
Über das 3D-Bild der Level-Ansicht legt `view3d.js` einen kleinen Nachbearbeitungsschritt: Das Bild wird zuerst in eine Textur gerendert, dann weichzeichnet ein Shader es leicht (die harten Pixelkanten der Sprites verschmelzen mit der Welt), helle Stellen leuchten etwas nach, die Ecken werden dunkler. Stufen: aus, weich, dunstig (Knopf 🌫 oder Taste F, wird gemerkt). Die Stufe „weich" ist voreingestellt.

Stufen 2 und 3 ahmen einen Röhrenmonitor nach (Taste F / Knopf 🌫 📺): Das Bild wird klein gerendert, die Farbe verschmiert seitlich wie bei Composite-Video (Farbe breiter als Helligkeit), Scanlines lassen dunkle Lücken zwischen den Zeilen, eine feine Maske aus Rot-Grün-Blau-Streifen liegt darüber; Stufe 3 reduziert zusätzlich die Farben mit geordnetem Dithering. Das Glas ist flach (Nutzer, November 2026: die Krümmung an den Rändern sollte weg, der Effekt bleiben).

Stufen 4 und 5 (Idee des Nutzers: das Bild erst verzerren, dann mit einer Art Anti-Aliasing oder Hochskalieren wiederherstellen; das systematische Raten der Wiederherstellung wird zum Stil):
- **Pixel glatt** (4): das 3D-Bild wird klein gerendert (halbe Größe, davon je vier Bildpunkte gemittelt, damit Texturen nicht flimmern) und mit einem eigenen kantengerichteten Hochskalierer zurückgeholt: eine Ecke, deren zwei Nachbarn einander gleichen, aber deutlich vom Bildpunkt abweichen, wird weich entlang der Diagonale abgeschnitten (bei längeren Kanten flacher). Die ganze Welt hat so dieselbe Pixelgröße wie die Sprites, mit sauberen Kanten.
- **Emotes und Gedankenblasen** über den Köpfen gehen durch keinen Filter (Nutzer: sonst unleserlich): sie liegen in `view3d.js` auf einer eigenen Ebene (Layer 1) und werden nach dem Filter direkt aufs Bild gezeichnet, immer obenauf.
- **Gemalt** (5): ein Kuwahara-Filter (klassisches, freies Verfahren): von den vier Quadraten um einen Punkt gibt das mit der geringsten Farbstreuung seinen Mittelwert. Flächen werden zu Pinselstrichen, Kanten bleiben scharf. Gemalt wird nur die Umgebung (Nutzer: für die Kreaturen zu aggressiv, sie waren kaum noch zu erkennen): die Figuren liegen auf einer eigenen Ebene (Layer 2, `FIGURE_LAYER` in `postfx.js`), werden in ein zweites Bild gezeichnet, das die Tiefe der Welt teilt (Wände verdecken sie weiter), und ungemalt darübergelegt.

#### Figuren-Stil in 3D (`postfx.js`, `FIG_LOOKS`)
Vom Nutzer (November 2026): Jede Kreatur muss erkennbar bleiben, das Parallax der Umgebung darf nicht von einem anderen Effekt überschwemmt werden. Gleichzeitig darf mit verwaschenen oder verpixelten Figuren experimentiert werden: das Gehirn des Spielers ergänzt, was nur angedeutet ist (wie bei einer Röhre, die aus wenigen Pixeln ein ganzes Bild macht).
- **Getrennt gezeichnet:** Mit einem eigenen Figuren-Stil (Optionen → Figuren) werden die Figuren (Ebene `FIGURE_LAYER`) nicht durch den Bildeffekt der Umgebung geschickt, sondern in voller Auflösung in ein eigenes Bild gezeichnet: erst nur die Tiefe der Welt (die Farbe ist gesperrt), damit Wände und Möbel sie weiter verdecken, dann die Figuren. Dieses Bild wird im Stil gefiltert und über die gefilterte Umgebung gelegt. Die Umgebung behält also ihren Filter und ihr Relief, die Figuren bekommen ihren eigenen.
- **Stile:** Wie die Welt (kein eigener Stil; beim Gemalt-Effekt bleiben die Figuren trotzdem ungemalt), Scharf, Weich (auf Zellen von einem Sprite-Pixel verkleinert und weich wieder vergrößert), Grob (Zellen von zwei Sprite-Pixeln), Röhre (Zeilen von einem Sprite-Pixel, seitlich verschmiert, helle Zeilen sind dickere Strahlen, dazu das Streifenmuster der Röhre), Schichten (innen grob, außen die scharfe Silhouette mit Umriss), Schein (die scharfe Figur in einem weichen Hof aus ihren eigenen Farben).
- **Figuren glatt** (eigener Schalter, mit jedem Stil kombinierbar): die Sprite-Bilder der Kreaturen werden vor dem Zeichnen zweimal mit EPX vergrößert (ein freies, kantengerichtetes Pixel-Art-Verfahren: eine Ecke nimmt die Farbe zweier gleicher Nachbarn an), also auf das Vierfache; Treppen werden zu Schrägen und Rundungen, die Kanten bleiben scharf. Gelesen werden sie weich (linear, Mipmaps). Weil das an den Texturen geschieht und die Stile am fertigen Figurenbild, stapeln sich beide: Glatt + Weich, Glatt + Röhre usw.
- **Abstand je Figur:** die Zellgröße der Stile kommt aus der Tiefe der Figur selbst (Tiefenpuffer des Figurenbilds, nächste Figur im Umkreis), nicht aus einem Wert fürs ganze Bild. In der Ich-Sicht wird eine ferne Figur also nicht mit den groben Zellen einer nahen verschmiert. „Weich“ nimmt kleine (ferne) Figuren zusätzlich zurück, damit sie lesbar bleiben.
- **Mit dem Zoom:** Die Zellen richten sich nach der Größe eines Sprite-Pixels auf dem Schirm (`setTexel`, aus Kameraabstand und Auflösung), damit ein Stil weit weg und nah gleich viel andeutet.
- **Umriss** (Optionen → Umriss der Figuren): eine dunkle Linie von einem Bildschirmpixel um die Silhouette, bei jedem eigenen Stil.
- **Das Relief bleibt unter dem Malfilter:** „Gemalt“ nimmt die Farbe aus dem ruhigsten Viertel (Kuwahara), legt aber das feine Hell-Dunkel wieder darüber (die Helligkeit des Punkts gegen die seiner Umgebung, `detail`). Fugen, Schattierung des Reliefs und das Parallax bleiben so sichtbar, die Flächen trotzdem gemalt.
- **Vergleichsbogen:** `tools/look-sheet.js` fotografiert dieselbe Szene (Relief Tief) in drei Zoomstufen: Figuren-Stile, Stile mit Umriss, Bildeffekte der Umgebung und einige Mischungen (Bilder in `tests/out/look-*.png`).

#### Eigene Pixelsymbole
`icons.js` zeichnet alle Symbole des Menüs selbst (12 × 12, aus Rechtecken, Kreisen und Linien, mit dunklem Rand): Gebäude, Zauber, Reiter und die Meldungen. Die Brücke in den Arenen hat jetzt die Bohlen der Kampagnenbrücke. Der Bildeffekt liegt in `postfx.js` und gilt auch für den Ludus-Hof.

**Emojis werden zu Pixelbildern**: `EMOJI_SHAPES` in `icons.js` ordnet einem Emoji ein eigenes Bild zu (eigene Form, ein Menüsymbol `ui:id` oder der Gedanke `th`). Ausrüstung (Waffe, Rüstung, Schild) bekommt automatisch das Bild eines Gegenstands mit diesem Emoji, der normalen Ausführung seiner Familie zuerst (`EMOJI_ITEMS`, gezeichnet wie an der Figur, Abschnitt 11.1); bis der Code der Figuren geladen ist, bleibt es ein Emoji. Der Tausch passiert dort, wo der Text auf den Bildschirm kommt, wie bei der Übersetzung: im Dokument ersetzt ein Beobachter jedes bekannte Emoji durch ein kleines Bild (14 px, in großer Schrift 28 px, Klasse `emi`), und eine Leinwand, die ein bekanntes Emoji allein zeichnet (`fillText`), zeichnet stattdessen das Bild in Schriftgröße (Spielwelt 2D und 3D, Arena, Ludus). Ein Emoji ohne Eintrag bleibt ein Emoji; ein neues Bild ist ein neuer Tabelleneintrag. Eingang und Heldenportal haben eigene größere Bodenbilder (32 × 32: Wirbel mit drei Armen, flackernder Flammenring; `portalArt`, `drawFloorArt`).

#### Optionen und Bildstimmung
- **Optionen** (`options.js`, Zahnrad in der Leiste, Knopf im Hauptmenü, Taste O): Ansicht 3D/2D, Stimmungslicht, Schatten unter Kreaturen, Tiefe der Figuren, Bildeffekt. Eine neue Einstellung ist eine neue Zeile in `OPTION_ROWS`. Gespeichert im Browser (`dungeon-lord-options`, dazu wie bisher `dungeon-lord-3d` und `dungeon-lord-post`).
- **3D ist die Standardansicht**; 2D bleibt in den Optionen und auf Taste V.
- **Stimmungslicht** (`View3D.setMood`): das gleichmäßige Tageslicht ist gedämpft und kühler, Fackeln und Feuer leuchten stärker und weiter, der Bildrand dunkelt ab (`#vignette`). Fackeln hängen jetzt an jeder Wand eines Raums, nicht nur an verstärkten Wänden; Thronsaal und Lava leuchten selbst.
- **Schatten**: ein weicher Fleck unter jeder Kreatur (`View3D.setShadows`); Kreaturen sind in 3D etwas größer.
- **Fels und Wände** (3D): Fels ohne offene Seite ist oben eine dunkle Masse; die Oberkante einer Wand über offenem Boden fängt Licht (heller Rand); die Wandfläche wird zum Boden hin dunkler. Verstärkte Wände tragen eine Abdeckung aus versetzten Steinplatten statt der flachen blaugrauen Fläche (`rim`, `mass`, `face`, `cap` in `tileInfo3d` und der Textur in `view3d.js`).
- **Gedankenblasen**: Was eine Kreatur denkt (Kampf, Hunger, Schlaf, Laune, Freizeit ...), zeigt eine eigene Pixel-Blase (`THOUGHT_SHAPES`, `thoughtCanvas` in `icons.js`, gezeichnet von `drawThought`) statt eines Emojis; was noch keine Zeichnung hat, bleibt Emoji. In 3D schwebt die Blase über dem Kopf, bei großen Kreaturen höher.
- **Tränke** *(geplant, Abschnitt 5.5, „Wie sie aussehen“)*: Sie leuchten in giftigen Farben, mit Lichthof; die nächsten werfen Licht wie Kerzen. Bewegt sich ihr Träger, flackert das Licht und schwankt in der Stärke, als schwappe die Flüssigkeit; einen eigenen Shader für die Flüssigkeit gibt es vorerst nicht. Die Flaschen und ihr Licht zeigt schon die Figuren-Werkstatt (`potion-look.js`, Abschnitt 11.1).

- **Wasser und Lava** (3D): je eine lebende Textur, die einige Male pro Sekunde neu gezeichnet wird (Wellen und Glanzlichter auf dem Wasser, fließende Glut in der Lava). Jede Kachel zeigt ein eigenes Viertel davon, damit sich das Muster nicht kachelweise wiederholt. Lava ist unbeleuchtet (sie glüht selbst) und wirft Licht auf ihre Umgebung (`liquidTex`, `drawLiquid` in `view3d.js`).
- **Arena** (2D und 3D, nur Aussehen, die Regeln bleiben gleich): der Bedrock um den Kampfplatz ist die Arenamauer (Sandsteinziegel mit roter Borte, Steinkappe, Fackeln). Hinter jedem Lager hängen bis zu drei Banner in den Teamfarben (rot mit Hörnern für die dunkle Seite, blau mit Krone für die Helden). Frei stehende Blöcke im Hof sind niedrige Steinblöcke, in der Säulenhalle bleiben es hohe Säulen (`arenaDressWalls` in `arena.js`, `arenaBannerItems` in `game/18-render2d.js`, `lowGeo` und `MODELS.wallBanner0/1` in `view3d.js`).
- **Weltkarte**: die Namen der Orte überlappen nicht mehr. Jede Beschriftung nimmt den ersten freien Platz (unter dem Ort, rechts, links, darüber); ein „Unbekannt“, das keinen Platz findet, entfällt (`owDrawLabels` in `game/28-overworld-ui.js`).
- **Kleine Effekte**: Splitter und Staub beim Graben springen von der getroffenen Wandseite (in 3D vorher in der Wand versteckt), Funken beim Schmieden und am Amboss der Schmelze, Glut am Schmelzofen. Alle erscheinen im Moment des Schlags, wie der Ton (`strikeDelay`).

#### Bewegung, Haufen und Porträts

- **Weiche Bewegung:** Die Logik bewegt in Schüben (Bewegungsbudget, Feldkosten, mehrere Schritte je Tick). Die gezeichnete Figur läuft die Felder ab, die die Logik betreten hat (`noteStep`, `MOTION`), statt dem aktuellen Feld in gerader Linie nachzulaufen: keine abgeschnittenen Ecken, keine übersprungenen Felder. Ihr Tempo ist das Schritttempo der letzten Ticks (`pace`). Ein Sprung über mehr als ein Feld (Teleport, die Hand, Laden) wird nicht gelaufen; in der Pause steht die Figur (`tests/motion.js`).
- **Haufen** aus Gold, Erz und Eisen sind in 3D kleine Modelle (`MODELS` in `view3d.js`), die sich mit der Kamera drehen; in 2D bleiben es Pixelbilder.
- **Porträts:** Die Kreaturenliste zeigt je Art die SVG-Figur eines Mitglieds (`uiPortrait`).
- **Grundfels** hat eine eigene Textur: kalter, kantiger Basalt mit tiefen Fugen.

### 11.5 Ich-Perspektive (Besessenheit)

*(Im Spiel.)* Die Besessenheit (Abschnitt 4.7) schaltet in die Ich-Perspektive: die 3D-Ansicht mit der Kamera auf Augenhöhe der Kreatur (`fpActive`; ist 3D aus, wird es dafür ein- und danach wieder ausgeschaltet).

- **Steuerung:** W und S vor und zurück, A und D seitwärts, Q und E oder die Maus drehen; die linke Maustaste schlägt zu oder arbeitet an der Kachel davor; die Tasten 2 bis 6 lösen Fähigkeiten aus (mit Abklingzeit); Esc verlässt die Kreatur.
- **Flüssige Bewegung:** Der Besessene hat eine Position mit Kommastellen (`fpMove`, in jedem Bild), gleitet an Wänden entlang und weicht anderen Körpern aus. Für die Spiellogik gilt weiter seine Kachel: Was er kann, kann die KI mit derselben Kreatur auch, und Graben bleibt an Markierungen gebunden.
- **Zielen:** ein Feind im Kegel vor ihm (Reichweite `FP_REACH`), sonst die Kachel am besten in Blickrichtung (`fpPickTarget`). Die Zielanzeige nennt Namen oder Aktion.
- **Anzeige** (`#fpHud`): Lebens- und Energiekugel, Aktionsleiste, Name, Stufe, Erfahrung, Zielanzeige, Fadenkreuz. Menü, Hinweiszeile und Minikarte sind aus, der eigene Körper (Symbole, Gedanken, Ring) ist ausgeblendet. Die gehaltene Waffe zeigt sich unten rechts und schwingt mit, der Schild links (`drawFpHand`): so, wie die Figuren sie zeichnen (die Waffe aufrecht, ihr Griff in der Faust, so lang wie früher ihr Pixelbild; Abschnitt 11.1, „Gegenstände überall gleich“). Den Schild sieht der Träger von hinten *(der Nutzer am 7.12.2026: er hatte keine Rückseite)*: Bretter, Querleisten und die genieteten Riemen, beim Buckler die Mulde des Buckels mit dem Griff.
- **Höhlendecke** (nur hier, `buildCeiling`): ein Höhenfeld über den Kachelecken. An Wänden liegt es auf Wandhöhe und steigt mit dem Abstand zur nächsten Wand: Große Höhlen bekommen eine Kuppel, enge Gänge ein niedriges Gewölbe.

### 11.6 Ton und Musik

*(Im Spiel, `audio.js`.)* Alles wird live mit der Web-Audio-API erzeugt, ohne Klangdateien. Ein neuer Klang ist ein neuer Eintrag in der Tabelle der Klänge. Der Ton hat eigene Zufallszahlen und berührt den Spielzustand nie.

- **Klänge** (`SFX.play`) sind räumlich: Die Lautstärke fällt mit der Entfernung zum Hörer (Kamera oder Besessener), links und rechts über Panning, ab 20 Kacheln ist es still. Sie fallen auf den Moment des Schlags, wie die Funken (`strikeDelay`): Schwünge (Hieb, Klopfen, Stampfen, Bauen), Treffer, kritische Treffer und Tod, brechende Wände, Erobern, Schritte in der Ich-Perspektive, ein Horn bei jedem Rekruten am Portal, dazu ab und zu ein Tropfen.
- **Musik:** prozedural, ein Pad auf einer langsamen phrygischen Folge, ein Bass, spärliche Leadnoten mit Echo und Hall, Schlagwerk bei Gefahr. Ihre Stärke (`SFX.setIntensity`, 0 bis 2) folgt der Lage (`moodLevel`): ruhig, Helden im Dungeon, Kampf.
- **Schalter:** Ton mit N oder 🔊, Musik mit B oder 🎵 (beides wird gemerkt). Der Ton beginnt erst nach der ersten Eingabe, so verlangen es die Browser.

### 11.7 Bedienung

Die Welt füllt das ganze Fenster, links liegt das Menü (`ui-panel.js` und das Panel in `index.html`), daneben fallen die Meldungen als Symbole ein. Kein Herunterscrollen: Jede Seite des Menüs passt in den festen Rahmen.

- **Menü** von oben: Minimap, Gold/Erz/Eisen/Imps, fünf Reiter, die Kachelfläche, darunter ein Streifen mit dem Erklärtext (Hinweis zur Kachel unter der Maus, Modus, Untersuchung).
- **Reiter:** ❔ Übersicht (Welle, Lohn, Nebenziel, Graben/Untersuchen, Einstellungen, Debug), 🏰 Gebäude, ✨ Zauber, 🪤 Fallen und Türen (noch nicht vorhanden, gesperrt), 🐲 Kreaturen (eine Kachel je Art mit Porträt und Zahl; Klick springt reihum zu einer Kreatur).
- **Kacheln** (`.tile`): Symbol, Name, Preis; sie sind die alten Knöpfe (`.roomBtn`, `#summonBtn` …) mit neuem Aussehen, die Spiellogik hat sich nicht geändert. Die Hinweistexte stehen in `UI_HINTS`. Die Symbole sind vorerst Emoji; eigene Pixelsymbole kommen später.
- **Meldungen** (`#eventStack`): Jede Meldung des Ereignisprotokolls ist ein Symbol, das von oben auf den Stapel fällt. Die Form verrät die Art (Stufenaufstieg, Tod, Gefahr, Lager voll, Bau, Graben, Gold, Idee). Ein Klick springt zum Ort und zeigt den Text im Erklärstreifen; die Meldung verschwindet danach (oder nach etwa 1500 Ticks).
- **Meldung aufgeklappt** (`#evPanel`, Dezember 2026, nach dem Original): Ein Klick auf ein Symbol öffnet unten im Bild ein Fenster mit Art, Anzahl, Alter und dem ganzen Text; „Zeigen“ springt zum Ort, „Erledigt“ entfernt die Meldung, die Pfeile blättern zu älteren und neueren.
- **Infos beim Überfahren** (`#hoverTip`, Dezember 2026): Bleibt die Maus etwa eine halbe Sekunde auf einem Feld, steht neben dem Zeiger, was dort ist (Kreatur mit Stufe, Leben und Tätigkeit, Leiche, Gegenstand, Gold, Raum oder Bauplan, Gelände, Grabmarkierung). Der Nebel gilt: Ungesehenes ist „Fels“. Abschaltbar in den Optionen (Ansicht).
- **Raus:** die Legende der Materialien (Erz, Eisen, Bronze, Stahl), die Ereignisliste, die Tastenleiste am unteren Rand (steht jetzt in der Übersicht).
- **Arena und Ludus-Kampf** nutzen dasselbe Menü ohne Reiter: oben die Teams und Zauber, darunter der Zauberreiter.

## 12. Balancing

Balancing wird gemessen, nicht geraten. Ein Rechner-Spieler spielt ganze Level und Läufe nur mit den Mitteln des Spielers, ohne Browser und auf allen Kernen (Abschnitt 13.5). Wie sich Kreaturen entscheiden, wird an den Zahlen der Wünsche eingestellt (Abschnitt 8.5); wie stark eine Art ist, am Wert in Orks (Abschnitt 6.8).

### 12.1 Ein Level

Stufe 1 der Roadmap heißt „Ein gutes Level“: ein einzelnes Level soll von Anfang bis Ende Spaß machen. Dazu gehören Heldenwellen (heute die Angriffe der Burg der Guten), Thronschaden und Kampf. Hier steht, wie sie gemessen werden, was die Messung zeigt und was danach eingestellt wurde.

#### Wie gemessen wird

Ein Rechner-Spieler (`tools/autoplay.js`, Stufe 1.1) spielt ganze Level, nur mit den Mitteln des Spielers: Grabmarken, Räume, Imps kaufen, der Banner. Er gräbt zum Eingang und zum Gold, baut Schlafsaal, Hühnerfarm, Bibliothek und Lager, kauft Imps, gräbt einen Tunnel zum Weltportal und pflanzt seinen Banner hinein, sobald seine Armee steht (6 Kämpfer). Stehen Wachen der Burg am Ende des Tunnels, pflanzt er den Banner zuerst davor; seit dem Einstellen holt er ihn wieder ein, wenn dort knapp drei Minuten lang kein Held mehr stand (siehe unten). Er nimmt nichts in die Hand, übernimmt keine Kreatur, stellt keine Fallen, reißt nichts ab und zieht sich nie zurück. Was er schafft, schafft ein echter Spieler also mindestens; was ihn aufhält, kann einen echten Spieler aufhalten, muss aber nicht.

```
CAMPAIGN=1 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3
CAMPAIGN=1 DEFEND=1 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3
```

- **36 Orte** aus sechs Welten, aus den Spalten 0 bis 3 der Weltkarte (ohne Pforten und Hauptstadt). `CAMPAIGN=1`: der Fortschritt der Welt wie bei einem Spieler, der je Spalte einen Ort genommen hat (Spalte 3: dritte Runde, drei Orte erobert).
- **Angriff**: der Spieler wie oben. **Verteidigung** (`DEFEND=1`): er baut nur und gräbt nie zum Portal; gemessen wird, wie lange der Thron gegen die Burg hält.
- **9000 Ticks** je Level. Ein Tick dauert bei Tempo 1 etwa 0,35 s, 9000 Ticks sind also gut 52 Minuten. Das Design wünscht 20 bis 40 Minuten für einen Sieg.
- Beide Läufe zusammen dauern ohne Browser auf vier Kernen etwa 20 Minuten.

#### Stand vor dem Einstellen (Stufe 1.2)

Messung vom 3. Dezember 2026 (Stand `7b84531`). Die Namen der Orte stehen so, wie das Werkzeug sie ausgibt (Welt und Ort).

| | Angriff | Verteidigung |
|---|---|---|
| gewonnen | 23 von 36, im Median nach 30 min (14 bis 52 min) | 3 (die Imps nahmen das Portal, als es leer stand) |
| verloren | 7: viermal fiel der Thron, dreimal der Dungeon Lord | 5 |
| nach 52 min nicht entschieden | 6 | 28 (der Thron hielt) |
| Angriffe der Burg | 50 in 21 Leveln, im Median 2,5 Helden, 18 davon ein einzelner Held | 84 in 29 Leveln, im Median 2, 34 einzelne |

Nach der Art der Burg (Angriff): die panischen Dörfer (Flussdorf, Handelsdorf, Moorsiedlung) 15 von 15 gewonnen, im Median nach 27 min; die vorsichtigen (Farmland, Schmiede, Bergwerk, Magierturm, Ereignisorte) 6 von 13; die gedrillten Trainingslager 2 von 5; die Festungen 0 von 2; der aggressive Elfenwald 0 von 1.

Was die Messung zeigt:

1. **Der Thron fällt in Sekunden.** Ein Tick kostet den Thron die Stärke aller Helden im Saal mal 0,25 (`SIEGE_DAMAGE_FACTOR`). Wo 7 bis 10 Helden in den Thronsaal kamen, war er meist nach 10 bis 32 Ticks bei null (3 bis 11 Sekunden), bevor der Kampf im Saal entschieden war; der Spieler hatte keine Zeit zu reagieren. Selbst ein einzelner Held nahm den Thron in 50 Ticks (Alpha Wolfpath).
2. **Die Festung greift nach vier Minuten an.** Delta Bearwatch (Festung): fünf Veteranen stehen von Anfang an am Portal. Die Festung baut keine Vorratskammer, die Besatzung hungerte nach 160 Ticks, die Burg schickte einen Späher und griff nach 740 Ticks mit acht Helden an. Der Spieler hatte da noch keine einzige Kreatur; nach 6 Minuten war das Level verloren, in beiden Läufen. Auch Trainingslager, Schmiede und Bergwerk bauen meist keine Vorratskammer: ihre Besatzung hungert, sobald der Vorrat vom Start verbraucht ist, und Hunger treibt sie hinaus, ob der Spieler schon steht oder nicht.
3. **Die Wellen der großen Streitmacht kommen einzeln.** Hat die Burg eine große Streitmacht (ab 15 Helden im Pool; in der Messung die Orte mit vier oder fünf Wellen), schickt sie Angriffswellen: sobald sie ein Ziel kennt, zieht jeder Rekrut allein los. Alpha Mistmist: acht Angriffe, sieben davon mit einem einzigen Helden; Alpha Wolfpath: neun Angriffe, fünf mit einem. Das macht keinen Druck, es füttert nur die Kreaturen des Spielers. Und der Wert „Nachschub“ der Heldenmacht (Helden pro Welle) ändert so nichts an der Größe einer Welle.
4. **Das leere Portal.** Die Dörfer (Flussdorf, Handelsdorf, Moorsiedlung, Farmland) und die Ereignisorte beginnen ohne Besatzung; bis zum ersten Rekruten (panisch nach 2730 Ticks, 16 min; vorsichtig nach 1880, 11 min) steht niemand am Portal. Ein Tunnel dorthin gewinnt dann ohne Kampf: drei Siege kamen, bevor die Burg überhaupt jemanden rekrutiert hatte (Delta Goldford nach 14, Epsilon Lindenham nach 16, Gamma Goldstone nach 19 Minuten; dazu Alpha Nightfield nach 30, ein verlassener Ort ohne Streitkräfte, wo das so gewollt ist). Das Design sagt dagegen: „Der Rush mit einem Imp ist nicht mehr risikofrei.“
5. **Die Verteidigung hält sonst.** Wer nur baut und nie angreift, hielt den Thron in 28 Leveln 52 Minuten lang. Verloren gingen Bearwatch (6 min), Epsilon Falconham (Trainingslager, 13 min), Zeta Moorwood (Elfenwald, 17 min), Zeta Falconwatch (Festung, 28 min, der Dungeon Lord fiel) und Gamma Moormarket (38 min, sieben Helden nahmen den Thron in 32 Ticks).

Wo der Rechner-Spieler hängen blieb (die sechs offenen Level im Angriff). Das sind Grenzen des Rechner-Spielers, aber auch Fallen, in die ein echter Spieler laufen kann:

- **Epsilon Moorshaft** (Bergwerk mit schlafendem Drachen): Der Drache liegt nahe am Weg zum Portal. Imps, die neben ihm graben, wecken ihn, er tötet sie, und der Weg wird nie fertig.
- **Alpha Bearcamp, Zeta Moorwatch** (Trainingslager, wenig Gold): Die Arbeiter der Burg graben an denselben Adern; der Spieler kann Räume und Imps kaum bezahlen, seine Armee kommt nicht zusammen.
- **Beta Goldhill** (Bergwerk voller Höhlen): Die Imps beanspruchen erst die Höhlen ringsum; der Tunnel zum Portal wird nicht fertig.
- **Alpha Wolfshaft, Gamma Stonelookout**: Der Weg war offen (nach 3150 und 7160 Ticks), die Armee aber erst spät bereit (Banner nach 7400 und 8300 Ticks).

#### Eingestellt (Stufe 1.3)

Vier Änderungen, alle als Zahl oder Tabelleneintrag:

1. **Thronschaden** (`SIEGE_DAMAGE_FACTOR` in `game/20-war.js`): 0,25 → 0,04. Acht Helden allein im Thronsaal brauchen jetzt etwa 40 Ticks, ein einzelner Held mit Stärke 8 etwa 300. Der Thron fällt erst, wenn der Kampf im Saal entschieden ist.
2. **Jede Burg, die rekrutiert, baut eine Vorratskammer** (die Bauliste der Ortstypen in `overworld.js`): Trainingslager, Schmiede, Bergwerk und Festung bekamen eine. Bei der Festung ersetzt sie die zweite Schmiede, denn eine Schmiede ab vier Feldern reicht schon für alle Heldenarten. Die Besatzung hungert nicht mehr nach wenigen Minuten und zieht nicht mehr los, bevor der Spieler steht.
3. **Eine Wache am Portal** (`KEEP_PORTAL_GUARDS` in `keep.js`): Eine Burg mit Streitkräften, die keine eigene Besatzung mitbringt (die Dörfer, die Ereignisorte), stellt von Anfang an einen ausgebildeten Helden ans Portal. Der Rush mit einem Imp ist nicht mehr umsonst.
4. **Wellen haben eine Größe** (`keepWaveSize` und `keepDirector` in `keep.js`): Eine Burg mit Wellen schickt ihre n-te Welle erst, wenn so viele Helden bereitstehen, wie der Pool für diese Welle zählt (1 + 0,7 · n + Nachschub, höchstens so viele, wie die Kaserne fasst). Vorher zog jeder Rekrut allein los.

`tests/banner.js` prüft die Wache, die Welle und die Vorratskammern.

Messung danach (dieselben 36 Orte, Stand nach diesen Änderungen):

| | Angriff vorher | Angriff nachher | Verteidigung vorher | Verteidigung nachher |
|---|---|---|---|---|
| gewonnen | 23, im Median nach 30 min | 24, im Median nach 33 min (17 bis 50) | 3 | 3 |
| verloren | 7 (viermal der Thron, dreimal der Dungeon Lord) | 6 (alle durch den Dungeon Lord) | 5 | 5 (alle durch den Dungeon Lord) |
| nicht entschieden | 6 | 6 | 28 | 28 |
| Thron unter 50 | in 5 Leveln | nie (zuletzt bei 62) | in 6 Leveln | nie |
| Angriffe der Burg | 50, im Median 2,5 Helden, 18 einzeln | 35, im Median 4, 5 einzeln | 84, im Median 2, 34 einzeln | 53, im Median 4, 10 einzeln |
| erster Angriff (Median) | Tick 2340 | Tick 3200 | Tick 2980 | Tick 3920 |
| Sieg vor dem ersten Rekruten | 4 | 1 (Nightfield, verlassen) | – | – |

Was sich zeigt:

- Verloren wird jetzt, wenn der Kampf im Thronsaal verloren ist: Der Dungeon Lord fällt, und die Helden zehren seine Reserve auf. Der Thron hielt überall.
- Die Festung Bearwatch greift nach 2140 Ticks (12 min) an statt nach 740, dafür mit elf Veteranen statt acht; das Level geht nach 20 statt 6 Minuten verloren. Moormarket hält in der Verteidigung jetzt (der Thron blieb bei 82).
- Die Wellen sind Trupps: Mistmist schickt 5 und 4 Helden statt 5 und danach sieben Einzelne, Wolfpath zweimal 6 statt neun Angriffen mit 1 bis 4 Helden. Gegen Wolfpath geht die Verteidigung jetzt nach 27 Minuten verloren: Eine große Streitmacht ist wieder eine Gefahr.
- Die gedrillten Trainingslager gewinnt der Rechner-Spieler jetzt in 4 von 5 Fällen (vorher 2). Bearcamp und Moorwatch, vorher ohne Ende, sind gewonnen.
- 16 der 24 Siege liegen in den 20 bis 40 Minuten, die das Design wünscht; zwei kamen früher (nach 17 und 19 Minuten), sechs später (nach 41 bis 50 Minuten).

##### Der Rechner-Spieler holt seinen Banner ein

In der Messung nach dem Einstellen blieb Gamma Goldstone offen: Die Bibliothek stand nach 4910 Ticks, ein Hexer war da, aber die Idee der Brücke kam nie. Der Grund lag beim Rechner-Spieler. Er hatte seinen Banner vor den Wachen am Portal gepflanzt und ließ ihn stehen, als die Wachen tot waren; 3500 Ticks lang standen alle Kämpfer daran, auch die Hexer, und wer am Banner steht, forscht nicht. Ein Spieler hätte den Banner eingeholt.

Der Rechner-Spieler holt ihn jetzt ein, wenn 500 Ticks lang (knapp drei Minuten) kein Held in 8 Feldern Abstand vom Banner und keiner in 6 Feldern vom Ende des Tunnels stand (`CALM`). Holt er ihn sofort ein, sobald dort kein Held mehr steht, ist Goldstone zwar gewonnen, aber die Armee verlässt die Front, während neue Wachen kommen: In Wolfshaft war der Weg dann 1300 Ticks später offen und das Level nicht mehr gewonnen, in Mistmist 2300 Ticks später.

Mit diesem Rechner-Spieler über dieselben 36 Orte (die Verteidigung ändert sich nicht, sie pflanzt keinen Banner): **25 gewonnen**, im Median nach 33 Minuten (17 bis 50), **6 verloren** (dieselben Orte), **5 nicht entschieden**; mit dem alten Rechner-Spieler 24, 6 und 6. Neu gewonnen sind Goldstone (nach 43 Minuten) und Stonelookout (nach 33, vorher offen); Ironham ist dafür offen: Sein Weg war früher frei, der Angriff auf das Portal kam mit 11 statt 19 Kämpfern und blieb stecken. Ein einzelnes Level reagiert also empfindlich auf kleine Änderungen im Spiel des Rechner-Spielers; aussagekräftig ist die Summe. 16 der 25 Siege liegen in den 20 bis 40 Minuten. Die Tabelle oben ist vorher wie nachher mit dem alten Rechner-Spieler gemessen, damit der Vergleich gilt.

#### Offen

- **Die starken Orte** (die Festungen Bearwatch und Falconwatch, der Elfenwald Moorwood, das Trainingslager Falconham und der Ereignisort Wolfpath, alle mit großer Streitmacht): Ihre Burg greift nach 12 bis 16 Minuten mit 6 bis 11 Helden an. Der Rechner-Spieler hat 4 bis 9 Kämpfer und verliert nach 14 bis 27 Minuten. Dazu kommt das Farmland Goldfarm, eine kleine Streitmacht ohne Wellen: Die Burg sammelt, bis ihre Kaserne voll ist, und greift nach etwa 22 Minuten an, seit dem Einstellen mit 9 bis 10 Helden statt 5; verloren war es vorher wie nachher. Der Rechner-Spieler spielt aber ohne die Fortschritte des Dungeon Lords aus der Kampagne und ohne Hand, Besessenheit, Fallen und verstärkte Wände. Ob diese Orte zu schwer sind, zeigt erst ein Spiel von Hand oder eine Messung mit dem Fortschritt des Dungeon Lords. Entschieden (Nutzer, 3. Dezember 2026): jetzt nicht abschwächen, nach Stufe 2 mit dem Fortschritt neu messen.
- **Der schlafende Drache** (Epsilon Moorshaft): Er liegt mitten in seiner verborgenen Kammer (6 × 5 Felder, 3000 Gold) und wacht auf, sobald jemand bis auf 2 Felder an ihn herankommt (`tickNeutral` in `game/15-horde.js`); das sind 25 der 30 Felder der Kammer. Imps beanspruchen jeden freien Boden neben dem eigenen Gebiet: Ist die Kammer offen, gehen sie von selbst hinein, wecken ihn, und er tötet sie. In der Messung vor dem Einstellen starben so alle fünf Imps des Rechner-Spielers zwischen Tick 2000 und 2500, und der Weg zum Portal blieb zu; in der Messung nach dem Einstellen war er erst nach 8910 Ticks offen. Das Design will aber auch „den Hort plündern, ohne ihn zu wecken“, und das geht so kaum. Entschieden (Nutzer, 3. Dezember 2026): Er wacht erst auf, wenn jemand direkt neben ihm steht (`DRAGON_WAKE_RANGE`, 1 statt 2; `tests/places.js` prüft beides). Dann holen die Imps das Gold am Rand leise, und erst wenn sie sich bis zu ihm vorgearbeitet haben, wacht er auf; der Spieler hat die gefundene Kammer als Warnung und Zeit, seine Armee davor zu sammeln. Nachgemessen: Der Weg zum Portal war nach 6700 statt 8910 Ticks offen. Gewonnen hat der Rechner-Spieler Moorshaft trotzdem nicht, sein Angriff auf das Portal blieb stecken (wie in Birchacre).
- **Grenzen des Rechner-Spielers** (die offenen Level der letzten Messung außer Moorshaft): Beta Goldhill (er beansprucht Höhlen statt den Tunnel zu graben), Delta Birchacre und Gamma Ironham (sein Angriff auf das Portal blieb stecken; er zieht sich nie zurück). Und Gamma Oakmarsh: Das nahe Gold war nach 2000 Ticks verbaut, der Rest liegt hinter Wasser, die Idee der Brücke war da, aber 6500 Ticks lang hatte er kein Gold für sie (100 Gold je Feld). Ein echter Spieler kommt da heraus: Wer ein Feld eines Raums abreißt, bekommt dessen Kosten ganz zurück. Der Rechner-Spieler reißt nichts ab und spart nicht für die Brücke.

### 12.2 Ganze Läufe

Stufe 2 der Roadmap heißt „Kampagnen-Skelett“: Startbildschirm, Weltkarte, Ergebnis und der Fortschritt des Dungeon Lords zwischen den Leveln. Das Gerüst stand schon (Hauptmenü, Weltkarte mit Pforten und Hauptstadt, Fertigkeitspunkte, Artefakte, Permadeath, Neues Spiel+). Es fehlte der Nachweis, dass ein ganzer Lauf trägt: dass man von Ort zu Ort bis zur Hauptstadt kommt und dass der Dungeon Lord mit der Welt mitwächst. Hier steht, wie das gemessen wird, was die Messung zeigt und was danach eingestellt wurde.

#### Wie gemessen wird

Der Rechner-Spieler aus Stufe 1 (`tools/autoplay.js`) spielt mit `RUN=1` ganze Läufe, je einen für jeden Seed: vom ersten Ort bis die Hauptstadt fällt, ein Level verloren geht (der Lauf ist vorbei) oder ein Level nach der Zeit nicht entschieden ist. Auf der Weltkarte nimmt er die Knöpfe des Spielers:

- **Meldungen** (der Zug der Guten, Ereignisse) liest er und schließt sie.
- **Fertigkeitspunkte** gibt er sofort aus, reihum in einer festen Folge: Stärke der Kreaturen, Leben der Kreaturen, Leben des Lords, Stärke des Lords, Reserve des Lords, Eifer der Imps, Startgold (`SKILLS=…` ändert die Folge).
- **Der nächste Ort:** so weit nach vorn, wie er kommt (die höchste Spalte, die er erreicht), ein Ort, den er noch nicht hat; davon einer ohne Armee, dann der, an dem die wenigsten Helden warten; Ereignisorte zuletzt. Er nimmt also den kürzesten Weg zur Hauptstadt, wie ein Spieler, der auf Tempo spielt.
- **Im Level** spielt er wie in Stufe 1. In einer Pforte und in der Hauptstadt gewinnt das Portal nichts: dort gräbt er zum Boss und pflanzt den Banner auf ihn (folgt ihm, wenn er seinen Platz verlässt). Den listigen Weg geht er nicht absichtlich.

```
RUN=1 node tools/autoplay.js 12000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta,Eta,Theta,Iota,Kappa,Lambda,My,Ny,Xi,Omikron,Pi
```

- **12000 Ticks** je Level (gut 70 Minuten bei Tempo 1); ein Level, das dann nicht entschieden ist, beendet den Lauf als „offen“.
- Je Zug eine Zeile: Spalte, Ortstyp, Ort, Runde, ob dort eine Armee stand, die Helden der Burg, die Werte des Levels (Wellen, Größe, Stufe, Ausrüstung, Zauberer), die Stufe des Lords, die ausgegebenen Punkte, die Artefakte, das Ende des Levels und die Heldenmacht der Welt.
- 16 Läufe dauern ohne Browser auf vier Kernen etwa eine Viertelstunde bis eine halbe Stunde, je nachdem, wie weit sie kommen.

#### Was beim Bau des Lauf-Modus auffiel

Zwei Fehler, die erst ein ganzer Lauf zeigt; behoben, bevor gemessen wurde:

- **Startgold war hundertmal zu hoch.** Die Fertigkeit gab 150 Einheiten je Punkt, angezeigt 15.000 Gold, ihr Text versprach 150. Ein ganzes Level bringt etwa 50 Einheiten ein: ein Punkt hätte jedes weitere Level entschieden. Jetzt sind es 2 Einheiten (200 Gold) je Punkt, ganze Einheiten, denn ein Lager hält nur ganze Münzen (mit 1,5 Einheiten brach das Zeichnen des Lagers ab).
- **Die Halle des Herakles fehlte.** In der Hauptstadt der Welt Alpha fand die Halle keinen Platz: die Karte aus Hallen, Höhlen und Seen ließ nur 46 von 6144 möglichen Blöcken frei, und die Suche probierte nur 700 zufällige Stellen. Ohne Herakles war das Finale nicht zu gewinnen. Jetzt geht die Suche, wenn der Zufall nichts findet, alle Blöcke der Reihe nach durch (zuletzt auch über Wasser und Grundfels) und nimmt den fernsten vom Thron. Alle Pforten und Hauptstädte, die vorher gelangen, bleiben genau so; `tests/places.js` prüft, dass jede Pforte und jede Hauptstadt ihren Boss hat und dass der Thron ihn grabend und mit Brücken erreicht.

#### Die erste Messung (16 Läufe)

| | |
|---|---|
| Läufe | 16: einer kam bis zur Hauptstadt und gewann sie (Alpha), 10 gingen verloren, 5 blieben offen |
| Level | 68 gespielt, 53 gewonnen |
| Verloren | alle 10 durch den Tod des Dungeon Lords (seine Reserve war aufgebraucht); der Thron fiel in keinem Level |
| Offen | die Zwergenpforte zweimal (Spalte 2: der Banner kam nie bis zu Alberich), ein Turm, ein Lager, die Hauptstadt von Delta |

| Spalte | gespielt | gewonnen | verloren | offen | Helden der Burg (Mitte, höchstens) | Stufe des Lords | Punkte |
|---|---|---|---|---|---|---|---|
| 0 | 16 | 16 | 0 | 0 | 9 (18) | 2 | 0 |
| 1 | 16 | 12 | 3 | 1 | 9 (13) | 2 | 1 |
| 2 | 9 | 6 | 1 | 2 | 18 (45) | 3 | 2 |
| 3 | 8 | 5 | 2 | 1 | 18 (24) | 3 | 3 |
| 4 | 5 | 3 | 2 | 0 | 13 (61) | 4 | 4 |
| 5 | 3 | 2 | 1 | 0 | 30 (45) | 4 | 5 |
| 6 | 3 | 3 | 0 | 0 | 6 (13) | 4 | 6 |
| 7 | 2 | 1 | 1 | 0 | 37 | 5 | 7 |
| 8 | 2 | 2 | 0 | 0 | 54 | 6 | 8 |
| 9 | 2 | 2 | 0 | 0 | 13 | 6 | 9 |
| 10 | 2 | 1 | 0 | 1 | 24 | 7 | 10 |

Was sie zeigt:

- **Die meisten Pforten fielen ohne Kampf.** 7 der 12 gewonnenen Pforten gewann der Rechner-Spieler, ohne anzugreifen (kein Banner), manche nach 5 bis 15 Minuten. Der Boss verließ seine Halle, lief bis zu 110 Felder weit ins Dungeon und sank dort nieder, meist vor Erschöpfung (stumpfe Schläge ermüden). Artus tat es, weil sein Schlachtruf „Für Camelot!“ auch ihn selbst alarmierte. Oberon tat es, weil ein Imp beim Graben eine Wurzel durchtrennte: das alarmiert ihn, und ein alarmierter Boss jagte jeden Feind auf der ganzen Karte. Alberich tat es ohne Alarm: er folgte einem einzigen Feind, der in seine Nähe kam, bis an den Thron. Der direkte Weg soll aber heißen: die Festung stürmen und den Boss dort im epischen Kampf besiegen.
- **Verloren wird durch den Tod des Lords**, nie durch den Thron.
- **Lager sind gefährlich:** 4 der 10 Niederlagen waren Lager (Spalte 1 bis 4).
- **Manche Orte sind viel stärker als ihre Spalte:** wo eine Armee steht oder die Nachbarn alarmiert sind, warten 45 bis 61 Helden (die Mitte liegt bei 9 bis 18).

#### Erste Reparatur: der Boss bleibt in seinem Reich

- **Ein Boss und seine Wachen haben ein Reich:** 14 Felder um ihren Platz (`BOSS_REALM`), das deckt die größte Halle samt Tor. Einen Feind außerhalb verfolgen sie nicht, auch nicht alarmiert, und sie gehen auch keinen Umweg aus dem Reich hinaus, um einen Feind darin zu erreichen (Oberon lief sonst 125 Felder außen herum zu einer Eidechse hinter seiner Mauer). Ist keiner mehr im Reich, gehen sie heim. Es ist dieselbe Leine, die die neutralen Bestien schon haben.
- **Alarmiert** heißt jetzt: der Boss jagt jeden Feind in seinem ganzen Reich, nicht nur die in seiner Nähe. Der Dieb aus Alberichs Hort muss also aus dem Reich entkommen, und wer bei Oberon eine Wurzel kappt, bekommt seine Krieger zu spüren, nicht ihn selbst. Die Meldung sagt es: „In seinem Hain jagt er nun jeden Eindringling.“
- **Artus' Schlachtruf** macht seine Ritter schneller, wie sein Text sagt, und alarmiert niemanden mehr.
- `tests/places.js` prüft es für alle vier Bosse: ein naher Feind lockt sie, aber sie folgen ihm nicht über ihr Reich hinaus; alarmiert lassen sie einen Feind draußen in Ruhe und jagen einen drinnen; der Schlachtruf alarmiert keinen. Mit dem alten Verhalten schlägt die Prüfung bei allen vier fehl.

#### Der Rechner-Spieler reißt für eine Brücke ab

Zweimal blieb die Zwergenpforte offen (Iota und Omikron, Spalte 2): Die Goldadern waren nach gut 20 Minuten leer gegraben, zwischen dem Dungeon und Alberichs Halle lag ein Fluss, die Idee der Brücke war bekannt, aber kein Gold mehr da, um sie zu bezahlen. Die Burg hatte ihre Helden längst verloren, der Spieler stand also sicher, kam aber nie hinüber. Ein Spieler reißt in so einem Fall ein Raumfeld ab (Abreißen gibt die vollen Kosten zurück) und bezahlt damit die Brücke. Das tut der Rechner-Spieler jetzt auch: Fehlt ihm das Gold für eine Brücke auf seinem Weg und ist sein Schatz 300 Ticks lang nicht gewachsen, reißt er ein Feld ab, die am wenigsten gebrauchten Räume zuerst (Arena, Training, Tempel, Friedhof, Gefängnis, Taverne, dann Bibliothek und Brutstätte), nie ein Feld mit einem Buch oder mit Hühnern. Zuerst wartete er, solange noch eine Goldader markiert war; das traf in Iota nie ein, denn die markierten Adern lagen 70 bis 85 Felder von den Imps entfernt und wurden nie gegraben (dazu der nächste Abschnitt).

#### Die Imps und ferne Aufträge

Auch mit dem Abreißen kam die Zwergenpforte von Iota nicht weiter: Die bezahlte Brücke bauten die Imps erst nach 3000 Ticks, den Tunnel zu Alberich gruben sie nie. Die Arbeit der Imps wird gewogen (`game/17-imps.js`): ihr Wert minus ein Punkt je Feld Weg. Graben ist 58 wert, eine Wand verstärken 22. Mit 59 Feldern Weg war der Tunnel −1 wert, und eine Wand zum Verstärken findet sich immer direkt daneben. Ein ferner Auftrag des Spielers wartete so für immer.

- **Erster Versuch:** Der Weg zählt bei jeder Arbeit höchstens 24 Felder. Dann holten die Imps auch Gefangene und Gold aus 80 Feldern Entfernung, und in Gamma Stonelookout tötete der schlafende Drache dort 34 Imps nacheinander.
- **Zweiter Versuch:** höchstens 24 Felder nur bei den Aufträgen des Spielers (Graben, Bauen, Brücke); ein Auftrag ist so mindestens 34 wert. Dann eroberten die Imps den Eingang später als vorher (in 13 von 36 Orten später, in 9 früher): ein ferner Auftrag schlug nun auch das Erobern nebenan.
- **Jetzt:** Der Weg eines Auftrags zählt nur so weit, dass er einen Punkt über dem Verstärken bleibt (`IMP_ORDER_FLOOR`: Graben höchstens 35 Felder, Bauen und Brücke 29). Ein Auftrag schlägt so aus jeder Entfernung die Wand nebenan, aber sonst nichts. Der Anfang eines Levels bleibt, wie er war (der Eingang ist im Mittel genauso früh erobert), nur der Tunnel zum Feind ist früher offen (im Mittel Tick 2490 statt 3160). `tests/desires.js` prüft es.

Gemessen an 36 Orten (Welten Alpha bis Zeta, Spalten 0 bis 3, `CAMPAIGN=1`, 9000 Ticks), jede Regel mit demselben Rechner-Spieler:

| Regel | gewonnen | verloren | offen | Heer am Banner (Mitte) |
|---|---|---|---|---|
| alt: der ganze Weg zählt | 26 | 7 | 3 | 9 |
| höchstens 24 Felder bei Aufträgen | 24 | 7 | 5 | 9 |
| einen Punkt über dem Verstärken | 23 | 9 | 4 | 7 |

- Die alte Regel gewann in vier Messungen 25 bis 27 Orte (der Rechner-Spieler änderte sich dazwischen), die neuen Regeln 23 bis 25. Einzelne Orte kippen bei jeder Änderung: zwischen den beiden neuen Regeln 7 Orte, in beide Richtungen.
- Ein Teil des Unterschieds ist der Rechner-Spieler: Er greift an, sobald der Tunnel offen ist und 6 Kämpfer bereitstehen. Ist der Tunnel früher offen, greift er mit kleinerem Heer an.
- Gewählt ist die dritte Regel: Sie schließt die Lücke (ein Auftrag des Spielers wartet nie für immer) und ändert sonst am wenigsten.

#### Die Zwergenpforte: ein Feind hinter der Wand

Mit der neuen Regel gruben die Imps bis an Alberichs Halle und flohen dann. Die Halle ist ringsum aus festen Wänden, ohne Tür. Die Prüfung „kann dieser Gegner mich erreichen?“ (`canReach`, `game/03-combat.js`), nach der Imps und furchtsame Kreaturen fliehen, zählte ein Feld neben dem Ziel auch dann, wenn es Fels war: Ein Gegner eine Wand weit weg galt als erreichbar. Jeder Imp, der an die Hallenwand kam, floh vor Alberich, 5000 Ticks lang, und die Halle wurde nie geöffnet. Ein Spieler wäre so auch nie hineingekommen. Jetzt zählt nur ein begehbares Feld neben dem Ziel; `tests/hostility.js` prüft es.

Dazu drei Gewohnheiten des Rechner-Spielers:

- **Wachen an der Front** sind alle Kämpfer der Gegenseite (vorher nur die Helden der Burg), also auch ein Boss hinter seiner Wand. Die Front ist das erste Feld des Wegs jenseits des eigenen Bodens oder das erste, das noch gegraben oder überbrückt werden muss. Der Banner kommt auf eigenen Boden daneben, sonst auf ein Feld daneben, auf dem ein Banner stehen darf, sonst auf das letzte solche Feld des Wegs davor.
- **Fehlt das Gold für den Banner**, den sein bereites Heer braucht, reißt er ab wie für eine Brücke.
- **Eine markierte Goldader** hält fernere nicht mehr zurück, wenn 600 Ticks lang kein Gold kam (die markierten Adern in Iota lagen für die Imps unerreichbar).

Pforten lassen sich jetzt direkt messen: `GATES=1` spielt die Pforten und die Hauptstadt der gewählten Spalten statt der gewöhnlichen Orte, `POINTS=1` gibt dem Spieler dazu die Fertigkeitspunkte eines Laufs (einen je Spalte, in der Folge des Laufs). Die Welt Iota damit, 12000 Ticks:

- **Camelot** gewonnen.
- **Alberichs Hallen** offen, jetzt aus einem anderen Grund: Die Imps sterben in den Angriffen der Burg (anfangs 6, ab Tick 5000 nur noch einer), danach kommt kein Gold mehr, und der letzte Imp baut die bezahlte Brücke nie, weil er nahe Arbeit immer vorzieht. Die Burg ist ab Tick 5500 leer, das Heer (15 bis 18 Kämpfer) wartet. Das gehört zum nächsten Schritt: wie die Imps die Angriffe überstehen.
- **Der Hain des Weltenbaums und die Hauptstadt** offen: Der Banner stand auf dem Boss, das Heer von 6 Kämpfern besiegte ihn in der Zeit nicht.

#### Die zweite Messung (16 Läufe)

Nach den Reparaturen bis hierher (der Boss bleibt in seinem Reich, Abreißen für Brücke und Banner, ferne Aufträge der Imps, der Feind hinter der Wand, die Front des Rechner-Spielers) noch einmal 16 Läufe mit 12000 Ticks je Level:

| | erste Messung | zweite Messung |
|---|---|---|
| Läufe | 1 Hauptstadt, 10 verloren, 5 offen | keine Hauptstadt, 10 verloren, 6 offen |
| Level | 68 gespielt, 53 gewonnen | 54 gespielt, 38 gewonnen |
| Verloren | 10 durch den Tod des Lords | 9 durch den Tod des Lords, 1 durch den Thron |
| Pforten | 12 gewonnen, 7 davon ohne Kampf | 7 gewonnen, 3 davon mit dem Banner auf dem Boss |

- **Die Pforten fallen jetzt im Kampf.** Wo der Rechner-Spieler keinen Banner gesetzt hatte, kämpfte der Boss in seinem Reich mit Kreaturen, die dorthin kamen; keiner lief mehr bis an den Thron.
- **Spalte 1 ist die Hürde:** 6 der 16 Läufe enden schon im zweiten Level (in der ersten Messung 3).
- **Der Lord fällt weit draußen:** In 9 der 10 Niederlagen fiel er 10 bis 30 Felder vom Thron entfernt (Mitte 17). Bewusstlos liegt er 240 Ticks im Thronsaal. Die Helden kamen nach und zehrten seine Reserve (gut 100 in Spalte 1) in einem Zug auf: Fällt er, während Helden in der Nähe sind, ist der Lauf verloren.

#### Der Lord hält den Thron

Laut Design hält der Lord den Thron (der Banner lässt ihn dort). Er hatte aber keine Leine und verfolgte jeden Gegner, den er sah, beliebig weit. Fiel seine Moral unter 40, floh er wie jede Kreatur, bis zu 42 Felder weit.

- **Eine Leine:** 8 Felder um seinen Platz im Thronsaal (`LORD_REALM`, wie das Reich der Bosse). Einen Gegner weiter draußen verfolgt er nicht, der Weg zu einem Gegner bleibt in diesem Umkreis, und ohne Gegner darin geht er heim.
- **Keine Flucht:** Er weicht nicht. Niedergestreckt kommt er ohnehin in den Thronsaal.
- `tests/places.js` prüft es: Ein Held fünf Felder vor dem Thron lockt ihn heraus, über die Leine hinaus folgt er ihm nicht, und schwer verwundet flieht er nicht.

| 16 Läufe | ohne Leine | mit Leine | mit Leine, ohne Flucht |
|---|---|---|---|
| Läufe | 10 verloren, 6 offen | 12 verloren, 4 offen | 13 verloren, 3 offen |
| davon in Spalte 1 verloren | 6 | 6 | 7 |
| Stürze des Lords in verlorenen Leveln | 12 | 12 | 13 |
| Felder vom Thron dabei (Mitte, höchstens) | 17 (30) | 8 (42, auf der Flucht) | 6 (7) |

Der Lord fällt jetzt nur noch am Thron, die Läufe enden aber genauso: Die Helden kommen in den Thronsaal, er steht dort allein, fällt, und die Reserve ist in einem Zug weg (in 12 von 13 Stürzen ganz). Die Frage liegt also früher: warum er allein steht. Ein Beispiel ist das Lager Stagwatch in der Welt Xi (Spalte 1, verloren nach 12 Minuten):

- Bis Tick 2000 hat der Spieler zwei Räume (Schlafsaal und Hühnerfarm), sein Gold ist auf 1 gefallen.
- Von 5 Imps lebt noch einer. Die anderen starben beim Graben 36 bis 48 Felder vom Thron, durch einen Höllenhund, einen Dieb und einen Barbaren.
- Das Heer zählt 1 bis 2 Kämpfer. Neun Helden kamen ohne Banner zum Thron, sie jagten.

Das ist der nächste Schritt: wie die frühe Phase in Spalte 1 trägt (die Imps, das Gold, das erste Heer gegen die ersten Helden).

#### Spalte 1 für sich gemessen

Um Spalte 1 ohne die Zufälle eines ganzen Laufs zu sehen, spielt der Rechner-Spieler alle 40 gewöhnlichen Orte der Spalte 1 der 16 Welten als einzelne Level, mit dem Fortschritt eines Laufs, der dort ankommt (`CAMPAIGN=1 POINTS=1`, 9000 Ticks): 30 gewonnen, 6 verloren, 4 offen. In den Läufen gingen 7 von 16 in Spalte 1 verloren. Ein Ort im Lauf unterscheidet sich vom einzeln gespielten nur wenig (Artefakte, Belohnungen von Ereignissen, Alarm); die Orte stehen auf der Kippe, kleine Änderungen drehen einzelne Orte in beide Richtungen.

Die Angriffe der Burg schreibt der Rechner-Spieler jetzt mit dem eigenen Heer auf: `1980:10v5T` heißt, bei Tick 1980 rückten 10 Helden an, 5 eigene Kämpfer standen dagegen, und ihr Banner kam in den Thronsaal. In den verlorenen Orten traf der erste große Angriff (7 bis 12 Helden) auf 0 bis 5 Kämpfer.

##### Gold jenseits einer Höhle

Gamma Moormarket ging verloren, weil die Kasse 4000 Ticks lang bei 4 stand: keine Bibliothek, kein Heer. Die Imps hatten die nächste Goldader hinter einer natürlichen Höhle gegraben, die breiter ist als `HOME_REACH` (3 Felder). Gold holen sie nur aus der Nähe des eigenen Gebiets (`nearHome`), und so blieb das Gold liegen, das sie selbst gegraben hatten.

- **Eigenes Gold:** Gold und Erz, das die eigenen Imps graben (eine Ader, ein Diamantfeld), das ein Imp abgelegt oder die Hand hingelegt hat, gehört dem Dungeon (`t.ownPile`). Die Imps holen es von überall, wo sie es gesehen haben, außer von feindlichem Boden, als Auftrag (`goldOwn`, `oreOwn`: der Weg zählt höchstens 37 bzw. 25 Felder). Anderes Gold holen sie weiter nur in der Nähe. `tests/rooms.js` prüft es mit einer Ader am Ende eines Gangs durch eine Höhle.
- **Spalte 1 danach:** 31 gewonnen, 7 verloren, 2 offen. Moormarket, Moorshaft, Mooracre und Goldpit sind jetzt gewonnen, Stagcastle, Stagwatch und Birchwatch verloren, Nightcross offen.
- **Die Läufe danach** (16 Läufe, 12000 Ticks): Spalte 1 in 10 von 16 gewonnen (vorher 7), alle Läufe zusammen 11 verloren und 5 offen (vorher 13 und 3), 36 von 52 Leveln gewonnen (vorher 38 von 54). Die späteren Spalten schwanken stark: Beta, Kappa und Omikron kamen vorher bis Spalte 6 oder 7, jetzt bis Spalte 2 oder 3.

##### Eine Festung mit großer Streitmacht

Lambda Stagcastle ist eine Festung mit der Eigenheit „große Streitmacht“ (Angriffswellen, die das Dungeon suchen, `waves` in `places.js`). Ihre erste Welle steht vom Start an (8 Helden, der Burgherr darunter): Sie greift an, sobald sie Boden des Spielers gesehen hat, hier bei Tick 660 mit 8 Helden gegen keinen Kämpfer. Der Thron fiel auf 16, der Lord bei Tick 937. Vorher war der Ort gewonnen (bei Tick 8765), damals sah die Burg den Spieler später. So ist es gewollt und auf der Weltkarte angesagt; in einem Lauf meidet der Rechner-Spieler solche Orte, er wählt den, an dem die wenigsten Helden warten.

##### Die Leichen der Imps

Epsilon Goldfarm (verflucht) ging erst bei Tick 8489 verloren, lange nachdem keine Helden mehr kamen. Den Lord erschlugen Untote: In einem verfluchten Land steht eine Leiche nach 100 Ticks als neutraler Zombie oder Geist auf, wenn sie nicht fortgetragen ist, und greift jeden an. In Goldfarm gab es 176 Leichen; keine wurde verfüttert oder begraben, 164 standen auf, und jeder erschlagene Untote stand 100 Ticks später wieder auf.

- **Der Fehler:** Die Arbeit `corpse` der Imps hatte kein Ende. Ein Imp ging zur Leiche und blieb dort stehen, bis sie verweste; sie war für ihn vorgemerkt, also stand sie nicht auf, und kein anderer holte sie. Das war so seit dem ersten Commit.
- **Jetzt** trägt der Imp die Leiche wie jede andere Last (`beginHaul`, `CARGO.corpse`) zu einem freien Grab oder zu den Hühnern (gibt es beides, jede zweite aufs Grab), nur wenn es eines von beiden gibt, und nur von gesehenem Boden, der nicht dem Feind gehört. Abgelegt bleibt sie dieselbe Leiche (Art und Stufe). `tests/places.js` prüft es: Ein Imp trägt eine Leiche neben sich zu den Hühnern, bevor sie aufsteht; mit dem alten Code schlägt es fehl.
- **Spalte 1 danach:** 32 gewonnen, 6 verloren, 2 offen. Goldfarm blieb verloren, jetzt schon bei Tick 4231: Von 60 Leichen wurden 3 verfüttert, 50 standen auf. Leichen tragen ist den Imps 30 wert, fast jede andere Arbeit geht vor.
- **Verfluchte Leichen:** Die drei verfluchten Orte der Spalte 1 (Goldfarm, Nightstone, Stagham) sind genau die, die verloren gehen oder offen bleiben. In einem verfluchten Land ist eine Leiche jetzt eine eigene Arbeit der Imps (`corpseCursed`, Gewicht 56: nach dem Gold und dem Graben, vor dem Bauen).
- **Gemessen** an den 16 verfluchten Orten der Spalten 1 bis 7 aus neun Welten (Gamma bis Lambda; `CAMPAIGN=1 POINTS=1 ONLY=...`, 9000 Ticks, Stand vor dem Heimatgürtel): vorher 1 gewonnen, 12 verloren, 3 offen, der Lord fiel 13-mal; mit `corpseCursed` 1 gewonnen, 9 verloren, 6 offen, der Lord fiel 10-mal, und die verlorenen Level hielten im Median 4403 statt 3852 Ticks.
- **Zeta Bearfarm** blieb verloren (Tick 5243). Seine Imps trugen die Leichen ab Tick 2000 zu den Hühnern, starben aber einer nach dem anderen, von sechs bei Tick 1800 auf keinen bei Tick 3600. Danach trug niemand mehr, und die Aufgestandenen erschlugen den Lord. Das liegt nicht mehr an der Leichenarbeit, sondern am Sterben der Imps an der Gefahrengrenze (offen, 2.3j).

##### Die Wildnis im Heimatbereich

Mit dem Heimatgürtel (ein Ring aus festem Fels um den Thron, Abschnitt 4.2) blieb Beta Thornham ohne eine einzige Kreatur und lief bis zum Ende der Zeit. Der Kerker des Ortes, eine verborgene Kammer mit zwei neutralen Barbaren als Wache, lag im Heimatbereich direkt neben dem Eingang, und die Wachen stellten jeden Imp, der den Eingang erobern wollte. In 5 der 36 Orte lebten neutrale Kreaturen im Heimatbereich (viermal die Wachen eines Kerkers, einmal eine Spinne).

- **Jetzt** bleibt die Wildnis draußen: Die Tiere der Höhlen kommen nicht in den Heimatbereich, eine Kammer mit Wachen oder einem Drachen nie, jede andere nur, wenn draußen kein Platz ist. Keine Kammer liegt näher als 10 Felder am Eingang. `tests/places.js` prüft es.
- **Der Rechner-Spieler** zählte die neutralen Wachen einer Heldenart als Kontakt mit der Burg; jetzt zählen nur die Helden der Burg.
- **Gemessen** (36 Orte, Welten Alpha bis Zeta, Spalten 0 bis 3, `CAMPAIGN=1`, 9000 Ticks; gewonnen, verloren, offen):

| | vor dem Gürtel | mit dem Gürtel | jetzt |
|---|---|---|---|
| Angriff | 27, 6, 3 | 26, 4, 6 | 28, 4, 4 |
| Verteidigung (`DEFEND=1`) | 3, 7, 26 | 18, 6, 12 | 19, 5, 12 |

Thornham und Gamma Stonelookout sind wieder gewonnen. In der Verteidigung heißt gewonnen: Die Imps haben den Tunnel der Helden von selbst bis zum Portal erobert (wer das Portal hält, gewinnt). Seit dem Gürtel ist das größte eigene Heer kleiner (Median 6 statt 9 Kämpfer im Angriff); warum, ist noch offen.

##### Imps an der Gefahrengrenze

In Zeta Bearfarm starben die Imps einer nach dem anderen. Ein Imp flieht vor jedem Feind, der ihm auf 5 Felder nahekommt, zu einem Feld 7 Felder vom Feind. Sobald keiner mehr so nah ist, hört er auf und sucht sich Arbeit, oft dieselbe neben dem Feind, und flieht wieder.

- **Gezählt** (der Rechner-Spieler zählt jetzt jede Flucht und jeden toten Imp, `DEATHS=1` zeigt, wobei sie starben; 36 Orte, Angriff): 135 von 327 Imps starben, 114 davon auf der Flucht, bei 11619 Fluchten. Neben 75 von ihnen stand ein Dieb oder eine Kitsune; die laufen schneller als ein Imp (1,6 und 1,4 gegen 1,0). 25 starben auf dem Weg zu einem bewusstlosen Gefangenen mitten im Kampf.
- **Jetzt** merkt sich ein Imp, wo er geflohen ist (`TUNING.danger`, siehe Abschnitt 8.5). Arbeit dort zählt 100 Ticks lang 100 Punkte weniger, andere Arbeit geht vor.
- **Gemessen** (tote Imps, Fluchten): Alpha bis Zeta (36 Orte) vorher 135 von 327 und 11619, jetzt 121 von 306 und 7896; Eta bis My (39 Orte) vorher 165 von 360 und 7833, jetzt 156 von 345 und 5560. Der Ausgang der Level ändert sich nur im Rauschen: Angriff 28-4-4 und jetzt 27-7-2 (Alpha bis Zeta), 23-11-5 und jetzt 26-10-3 (Eta bis My); Verteidigung 19-5-12 und jetzt 21-5-10.
- **Versucht und verworfen** (Alpha bis Zeta, jeweils ohne das Gedächtnis; tote Imps, Fluchten): Gefangene nicht mitten aus dem Kampf holen (kein Feind in 6 Feldern) 137 und 12051; zu den eigenen Kämpfern fliehen 136 und 11477; länger fliehen (bis kein Feind mehr in 8 Feldern ist, 9 Felder weit) 159 und 5178. Am Gedächtnis selbst: 250 statt 100 Ticks 130 und 9066, 8 statt 6 Felder 109 und 9365, beides 122 und 8379; das liegt im Rauschen.
- **Offen:** Gegen schnellere Helden hilft Fliehen allein wenig. Was die Imps schützt (Wachen an der Arbeit, ein Fluchtweg zum Thron), gehört zu 2.3f (die Angriffe der Burg).
- **Der Hilferuf** (5.12.2026, Abschnitt 7.9): Wer angegriffen wird oder flieht, ruft, und Kämpfer seiner Seite in Hörweite nehmen den Angreifer. Tote Imps im Angriff 112 statt 120, in der Verteidigung 121 statt 136, bei gleichem Ausgang der Level im Rahmen des Rauschens. Mehr kann der Ruf nicht tun: Bei 91 von 109 Imp-Toden stand kein freier eigener Kämpfer in 12 Feldern. Der nächste Schritt sind die Rollen (Kämpfer, die bei den Imps wachen oder die Jäger aufhalten).

### 12.3 Kämpfe im Ludus (die erste Runde)

*(Stand vor der Tournee, November 2026. Was davon noch gilt: die Punkte 1 bis 5, 7 und 9. Punkt 6 ist durch den Wert in Orks ersetzt (Abschnitt 6.8), die Turniere in Punkt 8 und im Nachtrag durch die Tournee (Abschnitt 10.3); ein Kampf gibt heute dreieinhalbmal so viel Erfahrung.)*

Gemessen wurde mit Simulationen (`arenaSimulate`, Duelle ohne Grafik) und einem Bot, der komplette Ludus-Läufe spielt (heilen, einkaufen, bauen, Gaben nehmen, Ereignisse, Turniere). Die damaligen Skripte liegen nicht im Repository; die Vorgehensweise steht hier, damit sie wiederholt werden kann.

#### Was gefunden und geändert wurde
1. **Rüstung half Helden nicht.** Nur Arten mit `usesEquipment` ziehen Werte aus der Ausrüstung; Barbar, Dieb, Ritter usw. nicht (ihre Ausrüstung ist Teil der Basiswerte). Im Ludus ist Ausrüstung aber der Fortschritt. Jetzt tragen im Ludus (und in Arena-Aufbauten mit `gearAll`) alle Kämpfer ihre Ausrüstung wirksam (`c.gearUser`).
2. **Kämpfe waren zu kurz** (etwa 25 Ticks, zwei, drei Treffer). Alles Neue (Ausdauer, Statuseffekte, Flucht, Rüstung) kam nicht zur Geltung. Im Ludus haben alle Kämpfer doppelt so viel Leben (`LUDUS_HP_MULT`, Kämpfe etwa 45 Ticks).
3. **Niederlagen waren fast immer tödlich** (der Bonus für Bewusstlosigkeit galt nur für den Kampfsaal der Kampagne). Jetzt gilt er auch in Ludus-Kämpfen; nur ein vernichtender Treffer tötet. Gemessen: etwa 3 % der Niederlagen enden tödlich.
4. **Waffen** (Gewinnrate gegen Schwert + Kettenrüstung, gleiche Art, Stufe 5, je 200 Kämpfe): vorher Armbrust 0,79, Eisstab 0,77, Bogen 0,70, Speer 0,64, Hammer 0,16, Wurfspeer 0,33. Angepasst: Armbrust 9→5,5, Eisstab 9→5, Blitzstab 6→4,5, Bogen 5→4, Speer 6→4,7, Feuerstab 4→5,5, Wurfspeer 3→4,5, Streitkolben 10→10,5, Axt 11→12,5. Danach liegen alle zwischen 0,42 und 0,65.
5. **Rüstung**: Abzüge auf Ausweichen waren so hoch, dass Rüstung kaum etwas brachte (nackt gegen Kettenrüstung 0,5). Rüstungswerte 10/20/32 → 14/26/42, Abzug auf Ausweichen −2/−6/−12 → −1/−3/−6; Turmschild 32→28.
6. **Arten sind sehr verschieden stark** (Drache gewinnt gegen alles, Dieb/Kobold/Priester verlieren gegen alles). `LUDUS_POWER` (ludus-world.js) gibt die Stärke jeder Art in Stufen an (gemessen: Art auf Stufe 3+x gegen ein Feld aus zwölf Arten, x bei 50 %). Damit werden **schwache Arten verstärkt** (mehr Leben und Stärke, `ludusKindBoost`) und **starke gebremst**; Gegner werden mit ihrer eigenen Art auf die passende Stufe gebracht (`ludusMatchLevel`), starke Arten (Drache, Engel …) erscheinen als Gegner erst, wenn der Kämpfer hoch genug ist.
7. **Spähen** nutzt 4 statt 2 Probekämpfe; geschätzte und tatsächliche Gewinnrate liegen bei „fair" nah beieinander (0,5 gegen 0,45 bis 0,55).
8. **Tempo**: Erfahrung aus Kämpfen ×2 (Stufe 6 bis 10 nach 90 Tagen statt 4 bis 6); Turnierrunden werden an den Kämpfer angepasst: die Stufe des Rivalen wird per Probekämpfen so gesucht (`ludusFitLevel`), dass die Gewinnrate von 0,8 (erste Runde) auf 0,4 (letzte) sinkt; die feste Leiter machte einzelne Rivalen (ein Vampir) unschlagbar, andere trivial. Die Rivalen der unteren Plätze sind schwächere Arten. Die ersten drei Kämpfe eines Laufs können nicht töten (`mercy`). Stärke der Arten wird als Faktor, nicht als Stufenzahl umgerechnet. Ansehen kommt dreimal so schnell (Sieg 2/4/6, Turnier 8, Meister 30), die Räume sind billiger, die Schmiede beginnt mit Stufe 1 (grobe Ware), und ein **Bankett** wandelt überschüssiges Gold in Ansehen um.
9. **Gaben**: Gabe aus 25 zufälligen je Seltenheit (Gewinnrate gegen einen gleichen Gegner, Grundwert 0,52): gewöhnlich 0,55, selten 0,59, episisch 0,62, legendär 0,71; die besten Einzelstücke gewinnen fast immer („God Run"), die schlechtesten nur 0,3 (Fallen). Das ist gewollt und bleibt.

#### Ergebnis des Bots (acht Arten, 90 Tage, `fair` gewählt)
Gewinnrate in „fair"-Kämpfen 0,5 bis 0,7 (Schätzung 0,5), vier von acht überleben die 90 Tage, Stufe 7 bis 8, drei bis acht Turniersiege, Gold wird knapp (Bankett).

#### Offene Punkte
- Ausrüstung ist weiter nur ein mäßiger Vorteil (Kettenrüstung statt nackt etwa 55 bis 60 %). Falls Spieler zu wenig vom Einkaufen spüren, Rüstung noch stärker machen.
- Die Messung der Artenstärke ist grob (zwei Probekämpfe pro Gegner und Stufe, Rauschen etwa ±0,07). Die Tabelle sollte bei größeren Änderungen an Arten oder Waffen neu gemessen werden.
- Tag-Team-Kämpfe und Rudel wurden nur über den Bot getestet, nicht einzeln.
- Der Drache ist mit dem Abzug (×0,29) noch immer die stärkste Wahl.

#### Nachtrag: Budget statt Artenstärke
Die Tabelle `LUDUS_POWER` und der Abzug für starke Arten sind weg: Starke Arten werden nicht mehr abgeschwächt, Kämpfe werden aus dem Budget gebaut. Turnierkämpfe gehen auf Leben und Tod (kein Aufgeben, keine Flucht, keine Bewusstlosigkeit), die Rivalen sind in der ersten Runde leicht (Gewinnrate 0,95) und werden bis 0,6 schwerer; die erste Runde kommt an Tag 8, danach alle 5 Tage. Beim Bot-Test (acht Arten, 45 Tage, richtig ausgeruht) überlebten fünf.

## 13. Technik

### 13.1 Aufbau des Codes

Das Spiel läuft im Browser ohne Bauschritt. `index.html` enthält die Seite und lädt die Skripte der Reihe nach. Das Level-Spiel steht in `game/` (nummerierte Dateien, im Dezember 2026 aus dem alten Inline-Skript geteilt). Die Dateien teilen sich ihre Namen: Eine Funktion ist erst bekannt, wenn ihre Datei geladen ist (`tests/load-order.js` prüft es). Die anderen Teile (Ludus, Arena, 3D-Ansicht, Figuren …) sind die `.js`-Dateien oben im Projekt; `style.css` ist das Aussehen der Seite. Module (`import`/`export`) statt geteilter Namen sind Roadmap Stufe 4.

**Versionsstempel (Dezember 2026).** Jede Datei, die `index.html` lädt (die Skripte und `style.css`), trägt in ihrer Adresse den Anfang des Hashs ihres Inhalts (`game/01-core.js?v=1a2b3c4d`). Anlass: Gleich nach einem Push zeigte die Seite auf GitHub Pages (`luke1143.github.io/Dungeon-Lord/`) kein Hauptmenü. Der Browser behält die Dateien eine Weile (GitHub Pages: zehn Minuten); beim Neuladen kam die neue `index.html`, aber ältere Skripte aus dem Zwischenspeicher, und alte und neue Dateien passten nicht zusammen. Mit dem Stempel hat eine geänderte Datei eine neue Adresse und wird neu geholt; eine unveränderte darf im Zwischenspeicher bleiben. `node tools/stamp.js` schreibt die Stempel (`tests/run.sh` tut es zuerst), `tests/load-order.js` meldet veraltete, `tests/start.js` spielt den Start über http wie auf GitHub Pages durch. Scheitert der Start trotzdem, zeigt die Seite statt einer leeren Fläche „Das Spiel konnte nicht starten“, den Rat, ohne Zwischenspeicher neu zu laden, und den ersten Fehler.

### 13.2 Regeln für den Code

*(Aus dem Code-Review, Dezember 2026; dieselben Regeln stehen kurz in `CLAUDE.md`.)*

- **Zufall:** Die Zufallszahlen der Simulation kommen aus `rand()` (der Strom in `state.rng`, mit dem Level gespeichert; ein Level entsteht über `withRandom` aus dem Seed seines Ortes). `Math.random` nur für das, was nur dem Aussehen dient (Funken, Zittern, Blinzeln). `Math.random` wird nie überschrieben. Nie mit einem zufälligen Vergleich sortieren (`sort(()=>rand()-0.5)`), sondern mit `shuffle()` (ESLint prüft es). `tests/determinism.js` prüft, dass derselbe Ort zweimal gleich ausgeht.
- **Rechnen:** Simulation und die Erzeugung von Welten und Leveln rechnen mit `DMath` (`dmath.js`), nicht mit `Math.pow`, `exp`, `log`, `hypot`, `sin`, `cos` … oder `**`: Jede Engine nähert diese auf ihre Weise an, und ein Seed muss in jedem Browser dasselbe Spiel ergeben (ESLint prüft es; `tests/headless.js` vergleicht Node mit Chromium).
- **Speichern:** Ein Feld an einer Kreatur, das nur dem Aussehen dient und nicht gespeichert werden darf, beginnt mit `_` oder steht in `SAVE_LOOK_FIELDS`. Alles andere in `state` wird gespeichert, wie es ist (`saveSnapshot`).
- **Räume:** Wo das `room` einer Kachel gesetzt wird, `roomsChanged()` aufrufen (Räume werden zwischengespeichert, `computeRooms`, `roomAt`).
- **Die Weltkarte** wird bei jedem Laden aus dem Seed gebaut, nie gespeichert; ein Spielstand hält seine Orte nach Nummer. Eine Änderung an `buildWorld`, die Karten ändert, erhöht `WORLD_GEN` und behält den alten Weg für die damit gemachten Spielstände (`campaignWorld`, `ludus.worldGen`).
- **Tabellen statt Verzweigungen:** Neue Kreaturen über `createCreature` (`game/08-creature-make.js`), wie eine Art denkt in `BRAINS`, was eine Kachel anbietet und tut in `RECIPES` (`game/07-interact.js`), anhaltende Wirkungen in `TIMED_EFFECTS` (`game/13-creature-ai.js`). Die Simulation liest nie, was die Zeichnung setzt (ESLint prüft es).
- **Verhalten** wird über die Wünsche eingestellt, mit Zahlen, nicht mit neuen Verzweigungen (`decide`, `TUNING`; Abschnitt 8.5, messen mit `tools/tune.js`).
- **Umbauten:** Eine Änderung, die das Spiel nicht ändern soll: vorher `node tools/golden.js record`, danach `node tools/golden.js compare` (Bit für Bit gleich).
- **Entwicklermodus:** Mit `?dev` in der Adresse (jeder Test benutzt es) hält ein Fehler das Spiel an, statt übergangen zu werden.
- **Tests:** `tests/run.sh` nach jeder Änderung am Spielcode (es schreibt zuerst die Versionsstempel in `index.html`, Abschnitt 13.1); neue Prüfungen kommen nach `tests/`, nicht in Wegwerf-Skripte.
- **Kommentare** und Bezeichner auf Englisch; deutsche Kommentare werden beim Anfassen übersetzt.

#### Umsetzungshinweise aus dem ersten Entwurf

**Schrittweise migrieren.** `interact()` zunächst **neben** der bestehenden Zustandsmaschine aufbauen. Dann Ziel für Ziel überführen: Fels und Erz zuerst, dann Transport, dann Stationen.

**Rezepte gehören zum Ziel.** Kein zentrales Nachschlagewerk, das Kombinationen auflöst.

**Ein Transportsystem statt acht.** Aufheben, prüfen, hinbringen — Ladung als Parameter.

**Wunsch-Ebene einziehen.** Bedürfnisse erzeugen Wünsche, Wünsche suchen Objekte. Die Zuordnung Wunsch→Objekt muss je Art überschreibbar sein.

**Nähe schlägt Priorität.** Auftragswahl über Punktebewertung: Grundgewicht minus Entfernung, plus Trägheit, plus abklingender Spielerhinweis, plus Zufall je Individuum. *(Dezember 2026 für Imps umgesetzt: Gewicht minus Weg minus Andrang; Trägheit, Spielerhinweis und Zufall fehlen noch, Abschnitt 4.8.)*

**Räume cachen.** `computeRooms()` einmal pro Tick, bei Kartenänderung verwerfen. *(Erledigt im Dezember 2026: `roomsChanged()`.)*

**Lackmustest:** Zwei Imps an einer Wand müssen ihre Arbeit addieren. Hält das, trägt das Fundament.

### 13.3 Neue Inhalte

Alles im Spiel steht in einer Tabelle und trägt eine eindeutige Kennung; jeder Eintrag darf auf jeden anderen verweisen. Es gibt keine Sonderfälle im Code, nur Einträge, die aufeinander zeigen. **Grundregel:** Ein neuer Inhalt ist ein neuer Tabelleneintrag, kein neuer Code. Braucht eine Erweiterung eine neue Verzweigung, ist die Tabelle falsch geschnitten.

Wo was hingehört:

| Neu | Wo |
|---|---|
| eine Art | `SPECIES` (`game/02-species.js`: Kategorie, Kampfwerte, Hunger, Verstand, Ausrüstung, Inventar, Treue, Stil), erzeugt über `createCreature`; Rasse und Klasse in `RACE_CLASS`; ihre Arbeit in `JOB_PREFS` (`game/04-mood.js`); ihre Fähigkeiten und Haltung in `SPECIES_ABILITIES` und `STANCE_OF` (`creatures.js`); ihr Köder und ihre Wildnis in `LURES` und `FAUNA` (`game/15-horde.js`); ihr Gehirn in `BRAINS`; ihre Figur in `svg-rig.js` und `SvgFigures.KINDS` (`svg-figures.js`); ihre Zeile in Abschnitt 6.2 (`tests/creature-docs.js` prüft es); eine Art, die das Spiel verlässt, bekommt `retired` und ihre Zeile unter „Aus dem Spiel genommen“ |
| ein Raum | `ROOM_TYPES` (`game/01-core.js`), seine Idee in `RESEARCH_TOPICS`, was er anbietet in `ROOM_OFFERS` (`game/13b-desires.js`) |
| was eine Kachel anbietet und tut | `RECIPES` (`game/07-interact.js`) |
| eine Fracht | `CARGO` (`game/16-prison-rooms.js`) |
| eine anhaltende Wirkung | `TIMED_EFFECTS` (`game/13-creature-ai.js`) |
| eine Tat, ein Bedürfnis, ein Eigenleben | `TUNING`, `DEEDS`, `MEASURED` (`game/13b-desires.js`), `ANTICS` (Abschnitt 8.5, *Erweitern*) |
| ein Gegenstand | `ITEMS` (`game/05-items.js`) |
| ein Zauber | `GOD_SPELLS` (`spells.js`) |
| eine Fähigkeit eines Bosses | `BOSS_ABILITIES` (`bosses.js`) |
| ein Artefakt, ein Perk | `ARTIFACTS`, `PERKS` und eine Abfrage `hasPerk` an der Regel (`artifacts.js`) |
| ein Nebenziel | `SIDE_GOALS` (`objectives.js`) |
| eine Gabe im Ludus | ein Eintrag im Katalog (`gifts.js`) und ein Haken an der Regel |
| ein Ereignis im Ludus | `ludus-events.js` (`make`, `text`, `options`) |
| eine Einstellung | `OPTION_ROWS` (`options.js`) |
| ein Text auf dem Bildschirm | deutsch im Code, die englische Zeile in `lang-en.js` (Abschnitt 13.4) |

**Einen neuen Boss hinzufügen** (Checkliste):
1. Ein Eintrag in `REGION_TYPES` (`overworld.js`: Rasse, Gelände, Boss, `setup`, `goals`, `heroPool`, `spawnAt`, `paths`, `gen`).
2. Eine Funktion für den Aufbau, eingetragen in `LEVEL_SETUPS` (`game/29-campaign.js`; mit `findStructureSpot`, `gateSide`, `createBoss`, `placeRoots`; `state.war.spawnTiles` setzen).
3. Die Ziele in `objectives.js` (`corrupts`, `corruptText`, `check`) und die Regel, die sie speist (ein Rezept in `RECIPES` oder ein Zähler).
4. Ein Eintrag in `SPECIES` (Kategorie `boss`), `BOSS_GEAR`, die Figur (`svg-rig.js`, `SvgFigures.KINDS`) und für die alten Pixel-Sprites ein Paar in `ZOO` (`<kind>` und `<kind>_ally` mit den Augen der Spielerseite).
5. Eigene Kacheln, wenn das Level eigene Texturen hat (`TILEGEN.full`, `floorSpec`, `wallBaseSpec`).

### 13.4 Sprache und Übersetzung

- Gespräche mit dem Nutzer auf Deutsch; Code, Bezeichner, Syntax und Kommentare einheitlich auf Englisch.
- Texte im Spiel stehen deutsch im Quelltext. Englisch (die Voreinstellung) kommt aus der Übersetzungsschicht `i18n.js` und `lang-en.js` (ein Wörterbuch Deutsch → Englisch, Muster mit `{0}`); Deutsch ist im Hauptmenü wählbar. Ein neuer Text: deutsch in den Code, die englische Zeile in `lang-en.js`; prüfen mit `I18N_MISSES` in der Konsole des Browsers (`tests/smoke.js` prüft es auch).
- **Vorschlag aus dem Code-Review:** Die Schicht `i18n.js` übersetzt jeden deutschen Text nachträglich, indem sie die DOM-Prototypen überschreibt. Das ist unvorhersehbar und kostet bei jedem Text. Besser: den deutschen Text als Schlüssel behalten, aber ausdrücklich übersetzen (`t('{0} lässt {1} fallen.', name, item)` dort, wo Text entsteht), zuerst in `logEvent` und den Panels; die Schicht bleibt als Netz, bis `I18N_MISSES` ohne sie leer bleibt. *(Offen.)*

### 13.5 Tests und Werkzeuge

- **Tests** (`tests/`, Playwright und Chromium, dazu ESLint): `tests/run.sh` (beim ersten Mal in einem frischen Checkout auch `npm ci`), `tests/run.sh shots` für Bildschirmfotos nach `tests/out/`. Jeder Test öffnet das Spiel mit `?dev` und spielt in derselben Welt (`Testwelt`); `SEED=…` probiert eine andere. Was jeder Test prüft, steht in `tests/README.md`. GitHub lässt sie bei jedem Push laufen.
- **Debug im Spiel** (Reiter Übersicht, Debug): Nebel ausschalten; Fehlerbericht kopieren (auch F8: die Karte als Text mit versteckten Höhlen, Wesen mit Zustand und Ziel, Fehlerzähler und die letzten Protokollzeilen); `dbg(kategorie, text)` führt ein eigenes Protokoll der letzten 800 Zeilen (Ereignisse, jeder Treffer mit Schaden und Restleben, jeder Tod); bei offenem Debug-Bereich hängt der Inspektor an jede Kachel alle ihre Flags (`tileDebug`). Gleiche Meldungen zählen hoch (×n), statt sich zu wiederholen.
- **Ohne Browser** (`tools/headless.js`): das Spiel in Node, Bit für Bit wie in Chromium (`tests/headless.js` prüft es), auf allen Kernen zugleich; `BROWSER=1` spielt in Chromium.
- **Messen:** `tools/autoplay.js` (ein Rechner-Spieler spielt ganze Level und Läufe, Kapitel 12), `tools/tune.js` (wie die Horde ihre Zeit verbringt, Abschnitt 8.5), `tools/golden.js` (das Sicherheitsnetz für Umbauten), `tools/worth-measure.js` (der Wert in Orks, Abschnitt 6.8), `tools/ludus-tour-bot.js` (ganze Läufe im Ludus).
- **Bilder:** `tools/look-sheet.js` (Bildeffekte und Figuren-Stile), `tools/light-scene.js` (Imps in verschiedenem Licht).
- **Spieltests:** `tools/playtest-server.js` hält einen Browser mit dem Spiel offen und nimmt Befehle über HTTP; `tools/agent-mcp.js` dasselbe als MCP-Server (Abschnitt 13.6). Berichte früherer Spieltests liegen in `docs/playtests/` (Rohmaterial, kein Entwurf).

### 13.6 Agenten-Modus

- Anlass: drei Spieltester-Agenten haben das erste Level über Screenshots und Klicks gespielt (Berichte in `docs/playtests/`); das Zeichnen ohne Grafikkarte hat die Maschine überlastet, und Fehler ließen sich nicht nachspielen.
- `agent.js`: Mit `?agent` in der Adresse bietet das Spiel `window.DLAgent`. Der Agent sieht, was ein Spieler sieht, als Text (`look`: Werte, Ziel, neue Meldungen, eigene Wesen, Helden nur im Licht, die Karte nur so weit gesehen, die sichtbaren Knöpfe), und handelt wie ein Spieler (`press` nach Beschriftung, `place` auf der Weltkarte, `tile`/`drag` auf Feldern, `key`): alles läuft durch dieselben Maus- und Tastatur-Wege. Fehlt einem Agenten eine Möglichkeit, fehlt sie dem Spieler auch (Besessenheits-Prinzip).
- Zeit läuft nur mit `step(n)`, gezeichnet wird nur auf Wunsch (`draw`). Der Zufall kommt im Modus aus einem Seed, jede Aktion wird mitgeschrieben: `history()` und `replay()` spielen einen Lauf bis zum selben Stand nach (Fehler werden reproduzierbar).
- `tools/agent-mcp.js`: dasselbe als MCP-Server (mehrere Tester, je ein eigenes Spiel), lokal oder gegen die veröffentlichte Seite.

### 13.7 Das Code-Review (Dezember 2026)

Im Dezember 2026 wurde der ganze Code durchgesehen: was kaputt ist, was sich zusammenlegen lässt, was schneller gehen kann und was das Spiel zu einer guten Simulation macht. Die Stufen 0 bis 6 unten sind die des Reviews, nicht die der Roadmap; die Nummern in Klammern verweisen auf die Teile des Reviews (der volle Text steht in der Git-Geschichte).

#### Kurzfazit

Das Spiel ist inhaltlich weit (Kampagne, Burg der Guten, Räume, Forschung, Gefängnis, Taverne, 2D und 3D, SVG-Figuren, Agentenmodus, zweiter Spielmodus Ludus), und die Grundsätze im Design sind gut. Der Code ist aber über die Zeit zu **einer großen Datei mit globalem Zustand** geworden, in der Simulation, Darstellung, Oberfläche und Speichern ineinandergreifen. Das führt zu drei Arten von Problemen:

1. **Echte Fehler, die niemand bemerkt**, weil es keinen Test dafür gibt (Speichern/Laden, siehe 1.1).
2. **Unnötige Rechenarbeit** in jedem Tick und jedem Bild (siehe 3): mit wenigen, gezielten Änderungen ist die Simulation etwa doppelt so schnell.
3. **Die eigenen Grundsätze werden im Code nicht durchgehalten:** „neuer Inhalt ist ein Tabelleneintrag“ steht im Design, im Code stehen 245 Abfragen der Form `kind==='ork'` und lange `if`-Ketten.

Die wichtigste Empfehlung: **den Simulationskern von allem anderen trennen** (kein DOM, eigener Zufall, fester Zeitschritt, vollständiger Spielstand). Fast alle anderen Verbesserungen werden dadurch erst möglich oder einfach.

#### Fahrplan und Stand

Jede Stufe für sich spielbar und getestet; die Reihenfolge so, dass jede Stufe die nächste leichter macht.

| Stufe | Inhalt | Aufwand |
|---|---|---|
| **0. Sofort** ✅ | Speichern/Laden vollständig + Test `tests/save.js` (1.1); Raum-Cache (3.1); Fonts selbst hosten, README korrigieren; tote Funktionen weg; `package.json` + GitHub Action. **Erledigt im Dezember 2026:** Tick der Testszene 44 → 21 ms, Spielstand ein Zehntel so groß. | klein |
| **1. Fundament** ✅ | Zufallsströme (2.3); Entwicklungsschalter für `guard` (1.2); fester Zeitschritt (2.4); Ereignisse statt DOM in der Simulation (2.2). **Erledigt im Dezember 2026:** `rand()`/`withRandom`, `?dev`, Akkumulator-Takt (Tempo 4 jetzt 11,5 statt rechnerisch ~9,3 Ticks/s), `flushUI`; der neue Test `tests/determinism.js` fand dabei vier Fehler (Ids über Levels, doppelte Ereignis-Ids, veraltete Heimatkarte nach dem Laden, gespeicherte Uhrzeiten), GitHub fand die fehlende Leine der neutralen Bestien. Offen: `endPossession` aus `killCreature`/`faintLord` (Spielersteuerung, bei der Aufteilung in Module lösen). | mittel |
| **2. Aufteilen** ✅ (Module offen) | `index.html` in Dateien nach Abschnitten, dann ES-Module mit esbuild (2.1); Prettier/ESLint für angefasste Dateien. **Erledigt im Dezember 2026:** 30 Dateien in `game/` (unverändert, gleiche Reihenfolge), `style.css`, Test `tests/load-order.js`; ESLint mit `no-undef` und `no-unused-vars` über alle Skripte, sauber, in `run.sh` und auf GitHub. Gefunden: `ludusPopulate` gab es nicht mehr (ein alter Ludus-Spielstand lud nicht, der Fehler wurde verschluckt), „Krieger“ hieß im Englischen überall „warriors“ (doppelter Wörterbuchschlüssel), 75 tote Variablen und eine nie benutzte Funktion; leere `catch` beim Laden und Speichern melden jetzt den Fehler. **Bewusst noch nicht:** Prettier (würde jede Zeile umschreiben; sinnvoll erst zusammen mit dem Umbau auf `import`/`export`) und ES-Module selbst (die Dateien teilen sich ~1.100 Namen: erst nach Stufe 3, wenn Zustand und Tabellen gebündelt sind). | mittel, mechanisch |
| **3. Tabellen** ✅ (teilweise) | `createCreature`, `BRAINS`, `RECIPES`, Effektliste, `imp.job` + zentrale Reservierungen (2.5, 2.6). **Erledigt im Dezember 2026**, jeder Umbau mit `tools/golden.js` als Bit-für-Bit gleich bestätigt: `createCreature` und die gemeinsamen Bausteine `needsBody`/`wageBody` (die `…At`-Varianten sind weg, `arenaMake` ruft sie auf); `BRAINS` + `brainOf` statt der `if`-Kette in `tickCreatureOnce`; `RECIPES` (Angebot und Wirkung in einem Eintrag) statt zweier `if`-Ketten; `TIMED_EFFECTS` für das Herunterzählen der Statusdauern; `resetImp` gibt die Feld-Reservierungen des Imps sofort frei. **Bewusst noch nicht:** die Statusdauern als echte Liste an der Kreatur und ein vollständiges `imp.job`-Objekt (beide ändern jede lesende Stelle und das Speicherformat; erst mit feinen Tests für Imp-Arbeit). Gefunden unterwegs: Zeichnen zog aus dem Simulationszufall (Gegenstands-Seeds), Waffennamen wurden je Seitenaufruf neu gewürfelt, `strikeDir` las ein Darstellungsfeld, der Cache `WEAPON_TYPICAL` vergaß den Modus, die Testszene stellte Kreaturen in Grundgestein. Die Levelerzeugung hing in seltenen Fällen davon ab, was vorher in derselben Seite gespielt wurde: Ursache war Sortieren mit zufälliger Vergleichsfunktion (`sort(()=>rand()-0.5)`), deren Aufrufzahl der Browser frei wählt; jetzt `shuffle()` (Fisher-Yates), ESLint verbietet das Muster, `tests/determinism.js` startet denselben Ort achtmal in einer Seite. | mittel |
| **4. Tempo** (begonnen) | Wegsuche mit Typed Arrays, Belegungskarte, `byId`, Dijkstra-Karten; 3D direkt aus dem Zustand (3.2, 3.3). **Erledigt im Dezember 2026:** `bfsFind` mit flachen Indizes und wiederverwendeten typisierten Puffern (Bit für Bit gleich, golden), `walkableTile` als eine Regel für „begehbar“. Tick der Testszene: 44 ms zu Beginn des Reviews → 21 ms (Raum-Cache) → **11 ms**. Danach: der 3D-Erfassungsdurchgang malt den Boden nicht mehr unsichtbar mit (4,8 → 1 ms je Bild, dieselbe Liste); Jobsuchen fragen erst, ob es auf der Karte überhaupt ein Ziel gibt (`anyTile`); die Heimatkarte entsteht zu festen Zeitpunkten (vorher hing ihr Zeitpunkt davon ab, wer zuerst fragte: eine Suche weniger änderte das Spiel). **Offen:** echte Dijkstra-Karten (ändern bei Gleichstand die Wahl, also nicht mehr bit-gleich), Belegungskarte und `byId`. | mittel |
| **5. Aufräumen** | Pixelsprites, Prototypen, alte Docs, Bezeichner, i18n ausdrücklich (4, 5) | laufend |
| **6. Simulation** ✅ | Nutzenmodell für alle, Räume bieten an, Gedächtnis, Anzeige der Abwägung, Node-Balancing (7). **Dezember 2026:** das Gerüst steht (`game/13b-desires.js`: Bedürfnisse mit Kurven, Taten mit Gewichten, Einstellungen je Art in `TUNING`, `decide` an den Stellen „Bedürfnisse“ und „freie Zeit der Horde“), mit Standardwerten Bit für Bit wie vorher (golden); Abwägung im Inspektor; Messbank `tools/tune.js`; Anleitung in Abschnitt 8.5. Danach: Imps im Gerüst (Bit für Bit gleich), Räume bieten an (`ROOM_OFFERS`; Essen nach Gewicht und Weg), Wahrnehmung und Gedächtnis (`TUNING.memory`, Weitersagen beim Plaudern, Erkunden), Abwägung und Wissen im Inspektor für alle. Dann: Lohn, Eigenleben (ein Los nach Gewicht) und Helden als Entscheidungsstellen (Bit für Bit gleich), die freie Zeit der Horde nach Weg, das Bedürfnis Langeweile (Umherstreifen, mehr Eigenleben; untätig 33 % → 20 %). Dann: weiche Kurven (Wollen in der freien Zeit, Müssen an der Schwelle), ein Fehler behoben (nach einem Kampf blieben Untote für immer stehen), die Messbank mit einer vollen Stadt-Szene und mehreren Welten. Zwei weitere Fehler, die die Messbank gezeigt hat: Arena-Duelle gingen außerhalb der Arena weiter, und eine Verfolgung endete nie (`tests/hostility.js`). Dann: Freizeit für die Arten ohne Vorlieben (die Untoten heilen auf dem Friedhof und halten Totenwache, der Dämon wärmt sich an der Lava, der Drache ruht auf dem Goldhort; untätig bei diesen Arten 24–44 % → 1–8 %). Dann: die Bestien im Gerüst (die Spinne jagt Fliegen und lauert in dunklen Ecken, die Echse bleibt am Wasser, die Brut an der Lava und im Rudel; nur der Höllenhund lenkt Arbeiter ab) und drei alte Fehler, die dabei auffielen: Wer ein Bett in Besitz nahm, tat zwischen zwei Schwüngen etwas anderes; eine Kreatur, die in einem Tick starb oder gefressen wurde, kam in ihm noch einmal dran; und der Inspektor zeigte für die Horde und ihre Bestien nichts an. Zuletzt das Node-Balancing: Das Spiel läuft ohne Browser (`tools/headless.js`), Bit für Bit wie in Chromium (`tests/headless.js` prüft es), und `tools/tune.js` und `tools/golden.js` spielen dort, auf allen Kernen zugleich (golden 23 s → 7 s; ein Tick ist in Node nicht schneller, der Gewinn ist das gleichzeitige Spielen). Dabei gefunden: Derselbe Seed ergab in zwei Browsern eine andere Weltkarte und andere Zahlen (ein Sortieren mit Zufall, `Math.pow` und Verwandte rechnen je Browser anders: jetzt `shuffle` und `DMath`, ESLint wacht), und das Zeichnen legte Einträge an, die mitgespeichert wurden. Ein laufender Feldzug behält seine Karte (er merkt sich die Version des Kartenbauers, `WORLD_GEN`). | groß, der eigentliche Gewinn |

Ludus bleibt währenddessen eingefroren (4, „Umfang und Fokus“).

**Noch offen aus den Befunden:**
- **Wegkosten:** Die Wegsuche (`bfsFind`) zählt Schritte, nicht die Kosten aus `tileMoveCost` (Wasser, Gedränge, Gegenstände); erst das Gehen (`stepAlong`) rechnet sie. Die Wahl des Ziels und der tatsächliche Weg passen darum nicht immer zusammen. Mit Dijkstra-Karten (Stufe 4) geht beides mit richtigen Kosten.
- **HTML aus Strings:** Namen und Seeds aus Eingaben gehören escaped; `escapeHtmlText` wird nur an zwei Stellen benutzt, sonst zerbricht ein Name mit `<` die Anzeige. Besser eine kleine Hilfsfunktion, die Elemente baut, oder durchgehend `textContent`.

#### Altlasten

| Was | Umfang | Vorschlag |
|---|---|---|
| Legacy-Pixelsprites (`sprites.js`, `sprite-kit.js`, `anim.js`) neben den SVG-Figuren, mit Umschalter in den Optionen | ~110 KB | Eine Liste führen, was noch Pixelsprites braucht; sobald leer, löschen. Bis dahin keine neuen Inhalte für die Pixelsprites. **Bestandsaufnahme Dezember 2026:** `sprites.js` ist nicht nur Altlast: `TOOLGEN` (Waffenteile) trägt die **Spielwerte** der Waffen (`partsOf`, `weapons.js`) und die Waffen der SVG-Figuren, `TILEGEN` die Geländetexturen in 2D und 3D, `SHIELDGEN` die Schilde der Pixel-Sprites (die Bilder der Gegenstände zeichnet seit dem 6.12.2026 der Code der Figuren). Legacy sind nur `ZOO` (Kreaturen- und Requisitenbilder: der 2D-Pixelweg, das Bild unter der Hand, Arena-Vorschau, Icons) und `sprite-kit.js`; aus `anim.js` braucht das Spiel `startAnim`/`strikeDelay` (Zeitpunkt eines Schlags) und die Ego-Ansicht (`poseOf`, `slash*`; `toolCanvas` und `shieldCanvas` nur noch, solange ein Stück kein Bild hat). **Vor dem Löschen:** `TOOLGEN`/`SHIELDGEN` zu `weapons.js`, `TILEGEN` in eine eigene Datei; dann sind `ZOO`, `sprite-kit.js` und der Rest von `anim.js` frei. |
| `prototypes/` (20 HTML-Prototypen) | 184 KB | ✅ Dezember 2026 entfernt; in der Historie: `git show b992d7a:prototypes/<datei>`. |
| Alte Dokumente (`gaps.md`, `abgleich-godhand.md`, als „ältere Momentaufnahme“ markiert) | | ✅ Dezember 2026 entfernt (in der Git-Geschichte); danach wurden alle übrigen Dokumente in dieses zusammengeführt, damit es die eine Wahrheit ist. |
| Deutsche Kommentare im Code (Regel: Englisch) | ~240 Zeilen in `index.html` (✅ Dezember 2026: 226 Kommentare in `game/` übersetzt) | Beim Anfassen übersetzen (wie in `CLAUDE.md` vorgesehen), veraltete gleich mit korrigieren (z. B. „Krieg: Wellen“ über Code, der seit der Burg keine Wellen mehr schickt). |
| Versionsnamen in Bezeichnern (`impB`, `orkB`, `skeleton2`, `goblinB`) | | Wenn die alte Variante weg ist, umbenennen. |
| `window.storage`-Ersatz („Außerhalb von Claude gibt es kein window.storage“) | | ✅ Dezember 2026: eigene Schicht `STORE` (game/01-core.js). |
| `lib/three.min.js` | r15x, veralteter Build (warnt bei jedem Start in der Konsole) | Auf ein aktuelles three.js als ES-Modul wechseln, wenn ohnehin auf Module umgestellt wird. |
| `README.md`: „No third-party … libraries are included“ | | Stimmt nicht: three.js (MIT) liegt in `lib/`. README korrigieren. ✅ Dezember 2026 korrigiert. |
| Google Fonts werden zur Laufzeit von Google geladen | | **Selbst hosten** (die SIL Open Font License erlaubt das): das Spiel läuft dann auch offline, und es werden keine IP-Adressen an Google übertragen (in Deutschland nach LG München I, 2022, ein echtes Datenschutzthema für eine veröffentlichte Seite). ✅ Dezember 2026: selbst gehostet (`fonts/`). |
| Tote Funktionen | `keepRoomCost` (keep.js), `ludusWithTeam` (ludus-tour.js) | ✅ Dezember 2026 gelöscht. |

##### Umfang und Fokus

Der Ludus-Modus (`ludus*.js` + `lang-en-ludus.js`) ist mit ~317 KB **17 % des gesamten Codes**, dazu Arena, Figurenwerkstatt und Werkzeuge. Die Roadmap in `CLAUDE.md` sagt als Stufe 1 „Ein gutes Level“. Vorschlag: Ludus einfrieren (läuft weiter, Tests bleiben, aber keine neuen Funktionen), bis das Level und die Kampagne rund sind, und den Simulationskern so bauen, dass Ludus ihn später nur noch benutzt.

#### Offene Ideen für die Simulation

##### Dijkstra-Karten als gemeinsames Wissen

Distanzfelder zu Essen, Betten, Gold, Feinden, Fluchtpunkten (3.2) sind nicht nur schnell, sie erzeugen von selbst glaubwürdiges Verhalten: Flucht ist „gegen das Feindfeld laufen“, Rudel bleiben zusammen, Gedränge verteilt sich. Mehrere Felder lassen sich gewichtet addieren (z. B. „Essen, aber weg von Feinden“).

##### Zeit als eigene Größe

Zähler wie `hungerTick`, `energyTick`, `starveTick`, `…Ticks` werden einzeln herumgereicht. Ein gemeinsamer Takt (`state.tick`) und Zeitpunkte („satt bis Tick 4200“, „Effekt endet bei Tick 3810“) statt Zähler machen Dauern vergleichbar, Speichern einfacher und das Tempo umschaltbar, ohne dass Dinge auseinanderlaufen.
