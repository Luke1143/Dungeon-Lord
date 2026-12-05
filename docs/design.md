# Dungeon Lord — Gesamtdesign

Dieses Dokument beschreibt das Spiel von Anfang bis Ende. Es ist die Karte, auf der alles andere liegt.

- **Dieses Dokument:** Was ist das Spiel, wie läuft eine Partie, was gehört in welche Ausbaustufe.
- **[godhand.md](godhand.md):** Das Regelwerk *innerhalb eines Levels* (Interact, Kreaturen, Räume, Kampf). Wenn es um Levelmechanik geht, gilt godhand.md.
- **[dev-notes.md](dev-notes.md):** Was zuletzt gebaut wurde.
- **[kreaturen.md](kreaturen.md):** Alle Kreaturen und die Begriffe Art, Rasse, Klasse, Attribute und Kampfwerte. Wenn es um diese Wörter oder die Liste der Kreaturen geht, gilt kreaturen.md.

Status: **Entwurf.** Mit *(Vorschlag)* markierte Stellen sind Annahmen und noch nicht entschieden. Offene Fragen stehen am Ende.

---

## 1. Vision

**Dungeon Keeper trifft Roguelike, Tamagotchi und Dwarf Fortress light.**

Das Original *Dungeon Keeper* ist die Hauptinspiration: Man ist der Böse, gräbt sich durch Fels, baut Räume, hält eine Horde bei Laune und wehrt Helden ab. Dazu kommen

- ein **Roguelike-Rahmen**: eine Kampagne aus etwa 10 Leveln, die von Level zu Level härter wird, mit einem Finale und danach einem New Game Plus,
- **Tamagotchi-Kreaturen**: Sie haben Bedürfnisse und Launen und handeln nach eigenem Antrieb, statt Befehle wie RTS-Einheiten abzuarbeiten,
- eine **Dwarf-Fortress-artige Kampagnenkarte** (Overworld), auf der jedes Level einen Ort mit eigenem Charakter hat.

## 2. Grundsätze

| Grundsatz | Bedeutung |
|---|---|
| **Simpel und sauber** | Wenige Regeln, die überall gelten. Neuer Inhalt ist ein neuer Tabelleneintrag, kein neuer Sonderfall im Code. |
| **Plakativ böse** | Die Ziele sind immer eindeutig böse: ein Dorf untergraben, einen Thronsaal erobern, ein Artefakt stehlen. |
| **Der Spieler kann alles, was die KI kann** | Die KI benutzt dieselben Systeme wie der Spieler. Steuert der Spieler einen Imp per Zauber, funktioniert die Steuerung genau so wie bei der KI. Gibt es einen Unterschied, ist es ein Designfehler. |
| **Götter-Simulation** | Die Welt ist eine Simulation, in der alles **konsistenten, nachvollziehbaren Regeln** folgt. Der Spieler ist ein Gott, der in diese Welt eingreift. Was für ein Ding gilt, gilt für alle Dinge dieser Art. |
| **Offen und frei** | Das Projekt bleibt so offen wie möglich. Alles ist selbst gemacht oder frei lizenziert, damit es ohne rechtliche Hürden veröffentlicht werden kann. |
| **Diegetisch** | Was passiert, passiert sichtbar in der Welt. Keine Zahlen aus dem Nichts. |
| **Eskalation** | Jedes Level ist schwerer als das vorige. Der Spieler wird stärker, aber die Welt schneller. |

(Die ausführliche Philosophie des Levels steht in godhand.md, Teil 1.)

## 3. Kernschleife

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

Eine Partie ist damit ein **Run** (eine Kampagne). Wer verliert, beginnt von vorn. Der Dungeon Lord ist der rote Faden, der von Level zu Level und von Welt zu Welt mitgeht.

## 4. Die Overworld

Eine Kampagnenkarte im Stil von Dwarf Fortress, erzeugt beim Start eines neuen Spiels.

- **Endziel:** Immer die ultimative Hauptstadt des Guten zu erobern.
- **Der Weg ist frei gewählt:** Der Spieler bahnt sich seinen Weg selbst. Der Weg **verzweigt sich**, jede Abzweigung ist eine Entscheidung.
- **Jeder Zug ein Level:** Jeder Schritt auf der Karte ist ein Angriff auf einen Ort. Die **Schwierigkeit steigt mit jedem Zug**, egal welchen Weg man nimmt.
- **Orte haben einen Typ**, und der Typ prägt das Level (siehe unten).
- Jeder Ort hat **Eigenschaften und Quirks**, **eigene Spielmechaniken** und einen **Nebenauftrag** zusätzlich zum Primärziel.
- *(Vorschlag)* Ein Run hat etwa 10 Züge. Die Karte enthält mehr Orte, als man besucht.

### Die Weltwirtschaft *(Entwurf, mit dem Spieler abgestimmt)*

**Leitsatz: „Losing is fun“.** Verlieren soll Spaß machen, weil der Spieler **versteht, warum** er verloren hat, und es im nächsten Run besser machen kann. Wer von Gegnern in epischer Plattenrüstung überrollt wird, greift im nächsten Run früher Schmieden und Bergwerke an. Dafür muss das Spiel offenlegen, woher die Stärke der Gegner kommt, und der Spieler wird **immer zu Kompromissen gezwungen**: Greife ich das Trainingslager an, damit weniger Verstärkung kommt, oder gleich die Schmiede in der Hoffnung auf ein episches Artefakt?

- **Die Welt hat eine Uhr.** Die Overworld läuft in **Runden**. Mit jedem Zug des Spielers (in eine Nachbarregion) vergeht eine Runde, und die gute Seite sammelt Ressourcen aus allen Regionen, die ihr noch gehören. Daraus wächst ihre **Heldenmacht**, und die bestimmt, was in jedem Level und im Finale auf den Spieler wartet.
- **Regionen.** Die Karte besteht aus Regionen (Zellen um die Orte). Das **Gelände** bestimmt ihre Eigenschaft: Gras ergibt Farmland, Dörfer und Trainingslager, Wald Magierhaine und Elfenwälder, Hügel Festungen und Lager, Gebirge Zwergenschmieden und Bergwerke, Sumpf Moorsiedlungen. Flussnähe macht Handelsdörfer.
- **Fünf Werte der Heldenmacht**, jeder mit klarer Wirkung im Level: **Nachschub** (Helden pro Welle), **Rüstung** (Ausrüstungsstufe von krude bis episch), **Ausbildung** (Heldenstufe), **Magie** (Zauberer, stärkerer Boss), **Befestigung** (mehr Wellen). Jede Region liefert pro Runde einen Teil davon.
- **Nachschubwege.** Eine Region liefert nur, solange sie über die Karte mit der Hauptstadt verbunden ist. Wer eine **Engstelle** erobert, schneidet alles dahinter ab, ohne es angreifen zu müssen. Das ist der Hebel fürs Zerlegen der Gegnerwirtschaft. Ein Rush ignoriert das und nimmt mehr Gegnermacht im Finale in Kauf.
- **Jedes gewonnene Level ist eine eroberte Region.** Sie liefert dem Feind nichts mehr, und der **Landstrich verändert sich sichtbar** auf der Karte (verdorrt, dunkel, glühende Adern).
- **Das Level liest die Region:** Der Ortstyp wirkt lokal (eine Schmiede-Region hat bessere Ausrüstung, ein Lager höhere Heldenstufen, eine Festung mehr Wellen, ein Sumpf viel Wasser), dazu kommen die globalen Werte der Heldenmacht. Eine Vorschau vor dem Angriff zeigt, was den Spieler erwartet.
- **Aufklärung.** Von entfernten Regionen sieht man den Typ nicht. Man kennt eroberte Regionen und die Nachbarn der eigenen Position. Ereignisse können weitere Regionen aufdecken.
- **Ereignisse und Würfel.** Auf der Karte liegen **leere Orte** ohne Level, sie lösen nur ein Ereignis aus. Dazu kommen Zufallsereignisse (Verstärkung, Seuche, Spione, Schmuggler). Ereignisse entscheiden per **Würfelwurf**, das Ergebnis wird angezeigt.
- **Länge.** Ein Run hat **12 bis 15 Züge**. Der kürzeste Weg zur Hauptstadt ist deutlich kürzer, das ist der Rush.
- **Niederlage erklärt sich.** Der Endbildschirm zeigt, wie die Heldenmacht entstanden ist (Werte, liefernde Regionen) und gibt Hinweise, was beim nächsten Mal anders laufen könnte.
- Neue Regionstypen, Ereignisse und Modifikatoren sind **Tabelleneinträge**, kein neuer Code.

### Die Wirtschaft der Guten im Level *(Richtung, vom Spieler vorgegeben; Umsetzung in Stufen)*

Die Kräfte des Guten bekommen eine **spielergleiche Wirtschaft**, plus die **Kartenboni** der Region. Sie bauen ein eigenes Dungeon auf (die Guten nennen es Burg, Lager oder Hain), mit **denselben Räumen** wie der Spieler, nur mit anderem Aussehen, und mit **Kreaturen, die die des Spielers spiegeln** (Barbar ~ Ork, Zauberer ~ Warlock). Das ersetzt die starren Wellen aus dem Portal: Heldentrupps sind das, was die Wirtschaft der Guten hervorbringt.

- **Das Portal ist ihr Herz.** Es entspricht dem Thronsaal des Spielers. Das Portal zu erobern bleibt der Sieg, und wer den Bau der Guten stört, sabotiert ihre Truppen schon im Level.
- **Spiegel statt Sonderregeln.** Gleiche Räume (Lager, Schlafsaal, Bibliothek, Hühnerfarm, Arena, Schmelze, Schmiede) mit gleicher Wirkung, gleiche Bedürfnisse der Kreaturen. Die Guten bauen mit eigenen Arbeitern (Spiegel der Imps), graben, bauen Räume und stellen Wachen auf.
- **Kartenboni statt Kampagnen-Zahlen.** Die Heldenmacht der Overworld (Nachschub, Rüstung, Ausbildung, Magie, Befestigung) bestimmt Startvorrat, Baugeschwindigkeit, Raumstufen und freigeschaltete Technik: Eine Zwergenschmiede liefert Plattenrüstung früh, Farmland mehr Rekruten, ein Magierturm mehr Zauberer.
- **Lernbar:** Der Spieler sieht, was die Guten gebaut haben (Schmiede steht, Lager läuft) und kann gezielt dort angreifen. „Greife ich die Schmiede an, damit die Helden keine Plattenrüstung tragen?“ gilt dann innerhalb des Levels wie auf der Karte.
- **Bosse** wohnen in diesem Bau und führen ihn: Alberichs Hallen sind ein Zwergen-Dungeon, Oberons Hain ein Elfen-Dungeon, Camelot eine Menschenburg.
- **Stufen der Umsetzung:** (1) der Bau der Guten ist sichtbar und angreifbar, mit abstrakter Produktion, und speist die Trupps; (2) Besitz von Boden und Räumen wird verallgemeinert (Spieler und Gute), Arbeiter der Guten bauen selbst; (3) Kreaturen und Bedürfnisse der Guten spiegeln die des Spielers; (4) Kartenboni steuern Startvorrat, Raumstufen und Technik.

### Pforten, Bosse und der Kompromiss *(Entwurf, mit dem Spieler abgestimmt)*

- **Pforten** sind **natürliche Engstellen** der Karte: 2 bis 3 pro Welt, jeder Weg zur Hauptstadt führt durch sie. Sie sind feste, mythische Orte mit eigener Kartenform, einem **Boss** und zwei Wegen hindurch.
- **Der Kompromiss ist das Herz davon.** Immer gilt: *einfaches Ziel oder die Extrameile für eine besondere Belohnung.*
  - **Der direkte Weg (Rush):** Man stürmt die Festung und besiegt den Boss im epischen Kampf.
  - **Der listige Weg (Planung):** Man erledigt zuerst ein Spezialziel und gewinnt den Boss so für sich. Beispiel Zwergenkönig: ihm das geliebte Gold stehlen und ihn **korrumpieren**, dann dient er als mächtige Einheit. Beispiel Oberon: besiegt der Spieler Oberon, um den heiligen Hain zu entweihen, oder entweiht er den Hain (die Wurzeln des Weltenbaums untergraben), um Oberon zu korrumpieren? Rusht man stumpf durch oder plant man?
- **Orte (nur freie Mythen und Sagen, nichts aus geschützten Werken):** Alberichs Hallen (Zwergenkönig und Nibelungenhort), der Hain des Weltenbaums (Yggdrasil, Oberon), der Sumpf der Hydra, das Labyrinth des Minotaurus, später Kerberos und weitere.
- **Ein Boss pro Rasse** *(Entscheidung des Spielers)*: Zwerge, Elfen und Menschen haben je eine Pforte, jeder Boss ist eine Anspielung auf eine Sage, Figur oder einen Trope. Heute: **Alberich** (Zwerge, Nibelungenhort: Gold stehlen), **Oberon** (Elfen, Hain des Weltenbaums: Wurzeln überall im Land untergraben, während er seine Krieger schickt, oder ihn direkt stellen) und **Artus** (Menschen, Camelot und die Tafelrunde: Excalibur aus dem Stein ziehen, was nur ein Würdiger kann: Stufe 5 oder ein besessener Verbündeter). Hydra und Labyrinth sind vorbereitet, aber ausgeschaltet.
- **Der Boss bleibt in seinem Reich** *(Dezember 2026, aus der Messung ganzer Läufe)*: 14 Felder um seinen Platz, das deckt seine Halle samt Tor. Einen Feind außerhalb verfolgt er nicht, auch nicht alarmiert; alarmiert jagt er jeden Feind im ganzen Reich. Vorher lief er Feinden bis an den Thron nach und fiel dort, und die Pforte war ohne Kampf gewonnen.
- **Erweiterbar** *(Grundsatz)*: Neue Bosse, Biome und Level sind Tabelleneinträge plus eine Aufbau-Funktion (siehe `docs/dev-notes.md`, Abschnitt "Neuen Boss hinzufügen").
- **Optionale Level** neben den Pforten sind Vorbereitungen: sie erleichtern die Pforte (schwächerer Boss, verwundbarerer Hain) und kosten dafür Zeit, Risiko und Alarm.
- **Länge der Level:** hängt vom Ort und der Entwicklungsstufe ab, **zwischen 10 Minuten und einer Stunde**. Die ganze Kampagne darf 15 Stunden dauern, wenn man jeden Stein umdreht. Der Rush ist deutlich kürzer.
- Die Karte hat **11 Spalten** (kürzester Weg etwa 9 bis 10 Züge, mit Umwegen und optionalen Orten 12 bis 15 und mehr).
- Das Spezialziel ist ein **zweiter Weg**, kein Ersatz für das Portal als Standard: Das Primärziel eines normalen Levels bleibt das Portal.

### Ortsrezepte: ein Baukasten aus Eigenschaften *(Vision des Spielers, November 2026; Entwurf, noch nicht gebaut)*

**Idee:** Ein Ort auf der Kampagnenkarte trägt **drei oder mehr Eigenschaften**, und jede Eigenschaft steuert Bausteine bei: zur **Karte** des Levels, zum **Verhalten der Gegner**, zu den **Zielen** und zur **Beute**. Das Level ist die Summe seiner Eigenschaften. Weil man die Eigenschaften auf der Kampagnenkarte sieht (sobald man den Ort kennt), fließen Gelände und Lage in die Wahl des Weges ein.

**Drei Achsen** (je Ort mindestens eine Eigenschaft pro Achse, weitere als Zusatz):
- **Gelände** (aus der Weltkarte): Berg, Hügel, Wald, Grasland, Sumpf, Fluss, Vulkan … → Ressourcen, natürliche Höhlen, Wasser, Lava, Grundfels.
- **Siedlung / Bewohner** (der Ortstyp): Dorf, Zwergenfeste, Magierturm, Festung, Elfenhain … → wer der Gegner ist, sein Dungeon, seine Räume, seine Helden, sein Boss, sein Schatz.
- **Lage** (aus dem Zug der Guten und Ereignissen): vorbereitet, alarmiert, belagert (eine zweite Fraktion), verlassen, verflucht, geschwächt … → wie der Gegner sich verhält.

**Was eine Eigenschaft beisteuern kann** (jedes ein Tabellenfeld):
- **Karte:** Goldadern, Erz, Edelsteine, Höhlendichte, Flüsse, Seen, Lavagruben, Grundfels, Kartengröße und -form, **neutrale Räume** (Ruinen, alte Hallen, zu erobern), **neutrale Fallen**, **neutrale Wesen**, die durch die Höhlen wandern, ein **verstecktes Artefakt**.
- **Gegner-Modus** (einer gewinnt, siehe unten): **Wellen** (aus dem Portal, Pentest), **Wettbewerb** (eine KI zieht ihr Dungeon nach denselben Regeln hoch wie der Spieler, heute der Standard), **vorgebaut** (die KI beginnt mit fertigem Dungeon, erfahrenen Kreaturen mit Klasse, Stufe und Ausrüstung, viel Gold im Schatz), **zwei Fraktionen** (neben dem Spieler kämpfen zwei Gegner auch gegeneinander).
- **Ziele:** das Primärziel (Standard: Portal erobern; bei Pforten Boss oder listiger Weg), Nebenziele je Eigenschaft (Schatzkammer plündern, Artefakt finden, König stellen, Wellen überstehen …), optionale Gegner (der König der Festung).
- **Beute:** Artefakte, Gold, Verbündete (korrumpierte Bosse), Fertigkeitspunkte.

**Beispiel des Spielers: Berg + Zwergenfeste + vorbereitet**
- *Zwergenfeste:* Die KI startet **vorgebaut**: ein fertiges Zwergen-Dungeon, Zwerge und Gnome mit Erfahrung, Klasse, Stufe und Ausrüstung, viel Gold in der Schatzkammer; der **König der Feste** als optionaler Gegner (Boss); **neutrale Gänge und Tunnel** auf der Karte; ein **mächtiges antikes Zwergenartefakt** irgendwo versteckt.
- *Vorbereitet:* Die KI schickt **periodisch Angriffswellen** aus dem Portal, die einen Weg ins Dungeon des Spielers suchen.
- *Berg:* **mehr Ressourcen** und **natürliche Höhlen**.

**Was es davon schon gibt** (Stand November 2026):
- *Gelände:* Die Weltkarte hat Gelände (Gras, Wald, Hügel, Gebirge, Sumpf, Wasser); jeder Ortstyp hat `gen` für den Level-Generator (Lava, Kristall, Ruinen mit Gold und Relikt, Flüsse, Seen, Höhlendichte, Erz- und Goldadern, Grundfels, Größe, Form wie Tunnel, Hallen, Schlucht).
- *Siedlung:* `REGION_TYPES` in `overworld.js` (Weiler, Handelsdorf, Farmland, Trainingslager, Zwergenschmiede, Bergwerk, Magierturm, Elfenwald, Festung, Moorsiedlung, die Pforten, die Hauptstadt) mit KI-Profil (`ai`), Bauplan der Burg (`build`), Nebenziel (`sideGoal`), Heldenpool, Boss und Aufbau-Funktion (`setup`: Alberichs Hort, Oberons Hain, Camelot, Herakles' Halle); Pforten mit zwei Wegen (`goals`: frontal oder listig).
- *Lage:* Der Zug der Guten kennt Alarm (Nachbarn rüsten auf, `campaign.fort`: „Die Gegner haben sich vorbereitet“), Boten, Armeen, die eine Region verstärken (`encounter`: mehr Rekruten, höhere Stufe), und Hinterhalte.
- *Gegner-Modus:* „Wettbewerb“ ist der Standard (eigene Sicht, eigenes Gold, Späher, Banner); „Wellen“ gibt es als Merkmal (`waves`: Oberon und jede große oder riesige Streitmacht; eine Welle zieht los, sobald die Burg ein Ziel kennt und so viele Helden bereitstehen, wie der Pool für diese Welle vorsieht); „vorgebaut“ nur als Ansatz (entwickelte Regionen beginnen mit ein paar fertigen Räumen; die Pforten haben feste Aufbauten). Zwei Fraktionen gibt es noch nicht.
- *Ziele:* `GOALS` (Portal, Boss, Gold stehlen, Wurzeln, Löwenfell, Excalibur) und `SIDE_GOALS` (Räume erobern, Helden besiegen, den Ritter, Vorrat) in `objectives.js`; ein Nebenziel je Ort, Belohnung ein Artefakt.
- *Fehlt:* neutrale Wesen, neutrale Fallen, neutrale Räume als eigener Baustein (die Ruinen sind ein Anfang), versteckte Artefakte als Ziel, mehrere Fraktionen, die Lage als eigene Achse mit eigener Tabelle, das Zusammensetzen aller Bausteine aus mehreren Eigenschaften und die Vorschau aller Eigenschaften auf der Karte.

**Umbau-Vorschlag:** Drei Tabellen (`TERRAIN_TRAITS`, `SETTLEMENT_TRAITS`, `SITUATION_TRAITS`), jede Eigenschaft ein Eintrag mit denselben Feldern (`gen`, `enemy`, `neutrals`, `goals`, `loot`, `text`); eine Funktion setzt ein **Level-Rezept** daraus zusammen (Zahlen addieren, Listen vereinigen, beim Gegner-Modus gewinnt die stärkste Eigenschaft); der Level-Start liest nur noch das Rezept. Die heutigen Ortstypen werden zu Siedlungs-Eigenschaften, ihr `gen` wandert teils zum Gelände. Die Ortsvorschau auf der Karte zeigt die Eigenschaften und was sie bedeuten.

### Ortsrezepte: Entscheidungen und erste Ideensammlung *(Spieler, November 2026; die Ideensammlung unten ist überholt durch den Katalog im nächsten Abschnitt, die Entscheidungen gelten)*

**Entschieden:**
1. **Der Sieg bleibt immer das Portal.** Der Dungeon Lord betritt jedes Gebiet über einen Eingang und zieht über ein Portal weiter. Alles andere sind Nebenziele.
2. **Weitere Fraktionen:** zum Beispiel **zwei rivalisierende Könige** einer Feste, die verschiedene Ideen haben, wie man den dunklen Lord aufhält, und sich in ihrer Hybris gegenseitig aufreiben; oder **kleinere Dungeon Lords**, die ein Stück vom Kuchen wollen.
3. **Die Lage entsteht aus Seed, den Taten des Spielers und der Reaktion der KI.** Drei Achsen: **Biom** (Grasland, Berg, See …: die Erzeugung der Karte, also Flüsse, Fels, Gold, Lava), **Zivilisationsstufe** (verlassen, Dorf, Siedlung, Festung, Bergfried: die Startbauten der KI) und ein **Sondermodifikator** (verflucht, verfallen, gesegnet …).
4. **Nebenziele entstehen aus der erzeugten Karte**: aus dem, was auf ihr liegt (der Weltenbaum zum Entwurzeln, eine Ruine mit Artefakt, eine Kreatur zum Einsammeln, ein Buch, eine Waffe).

**Ideen: Biome** (Karte und Köder)
- *Grasland:* weicher Boden (schnelles Graben), wenig Gold, viele kleine Höhlen, Flüsse.
- *Berg:* viel Gold, Erz und Edelsteine, große Höhlen, viel Grundfels, Zwergentunnel.
- *Wald:* Wurzeln im Fels (zäh zu graben), Pilzhöhlen als Futter, Dryaden und Feen.
- *See / Küste:* viel Wasser, Inseln, Brücken nötig; Echsen fühlen sich wohl.
- *Sumpf:* Schlamm bremst, Giftnebel in Senken, Moorleichen als Köder für Untote.
- *Vulkan:* Lava, Glutadern (Gold, das nur in Hitze schmilzt), Dämonen und Brut.
- *Eis:* Eis statt Fels (gräbt sich leicht, schmilzt bei Feuer zu Wasser), rutschige Gänge.
- *Wüste:* Sand rieselt in ungesicherte Gänge nach (verstärken lohnt doppelt), verschüttete Grabkammern.
- *Unterreich:* riesige Höhlensysteme, wenig Fels, viele neutrale Bestien.

**Ideen: Zivilisationsstufen** (Startbauten der KI)
- *Verlassen:* keine Burg; nur das Portal, von Resten bewacht. Ruinen, Fallen, Schätze; die Guten schicken erst später eine Expedition.
- *Dorf:* eine kleine Burg, wenige Arbeiter, panisch (heute der Weiler).
- *Siedlung:* einige Räume fertig, eine Besatzung, die schon trainiert hat.
- *Festung:* ein vorgebautes, verstärktes Dungeon, Veteranen mit Klasse, Stufe und Ausrüstung, eine Schatzkammer, ein Burgherr.
- *Bergfried / Zitadelle:* mehrere Mauerringe, Torhäuser, Elite, der König; das Portal ganz innen.
- Dazu das **Volk** aus Siedlung und Biom: Zwerge im Berg, Elfen im Wald, Menschen im Grasland, gemischt an Handelswegen.

**Ideen: Sondermodifikatoren** (aus Seed, Taten des Spielers, Reaktion der KI)
- *Gesegnet / geweiht:* Ein Priester hat die Region geheiligt: alles Wasser ist Weihwasser und verletzt böse Kreaturen; Untote sind schwächer. Nebenziel: den Schrein entweihen (die Segnung endet, der Tempel wird deiner). *Reaktion der KI:* Wer Tempel plündert, bringt Priester dazu, die Nachbarorte zu weihen.
- *Verflucht:* Wer stirbt, steht nach einer Weile als **neutraler Untoter** auf und greift jeden an, außer er wird rechtzeitig begraben (Friedhof, Leichen tragen). Dichterer Nebel. *Aus Taten des Spielers:* korrumpierte Bosse und geschändete Heiligtümer verfluchen das Land ringsum.
- *Verfallen / ruiniert:* alte Bauwerke, eingestürzte Gänge, Fallen, neutrale Räume zum Erobern, Schätze.
- *Vorbereitet / alarmiert:* Wellen aus dem Portal, verstärkte Mauern, frühe Späher. *Aus Taten des Spielers:* jeder Sieg alarmiert die Nachbarn (gibt es schon).
- *Zwei Könige:* zwei Burgen, die auch gegeneinander kämpfen. Wer einen korrumpiert, hetzt ihn auf den anderen.
- *Kleiner Dungeon Lord:* ein rivalisierender dunkler Herrscher mit eigenem Dungeon. Vernichten (seine Kreaturen laufen über) oder unterwerfen (er wird Vasall und schickt in späteren Leveln Tribut oder Kreaturen).
- *Seuche:* Kreaturen erkranken; Hühnerfarm und Tempel werden wichtiger; Ratten als Köder.
- *Flut:* der Wasserspiegel steigt mit der Zeit (Zeitdruck; die Idee „Atlantis“ steht schon im Design).
- *Erdbeben:* in Abständen stürzen unverstärkte Gänge ein.
- *Ewige Nacht:* kleinerer Sichtradius; Kreaturen der Dunkelheit stärker, Helden schwächer.
- *Wandernde Bestie:* ein legendäres neutrales Wesen (Lindwurm, Riesenspinne) zieht durch die Höhlen; zähmen als Nebenziel.
- *Pilgerweg:* Gruppen von Pilgern und Abenteurern ziehen regelmäßig durch (Beute, aber sie rufen Helden).

**Ideen: Nebenziele aus der Karte** (ein Fundort trägt sein Ziel)
- *Uralter Baum:* entwurzeln (gibt es als Oberons Weg).
- *Antike Ruine:* ein mächtiges Artefakt bergen, bewacht von Fallen und einem neutralen Wächter.
- *Verlassene Bibliothek:* ein verbotenes Totenbuch finden; mit Bibliothek und Friedhof lässt sich damit ein **Lich heranzüchten**.
- *Gruft eines Kriegsherrn:* eine **verfluchte Waffe** für den Dungeon Lord (stark, mit Preis).
- *Schlafender Drache:* den Hort plündern, ohne ihn zu wecken, oder ihn wecken und zähmen.
- *Kerker der Guten:* gefangene dunkle Kreaturen befreien (ein Vampir, ein Dämon schließt sich an).
- *Heiliger Schrein:* entweihen.
- *Erkaltete Zwergenesse:* wieder anfeuern und eine einmalige Waffe schmieden.
- *Mondquelle:* heilt deine Kreaturen; vergiftet schwächt sie die Helden.
- *Reliquie, Kriegsbanner der Guten:* stehlen senkt die Moral ihrer Helden.
- *Ein Prinz in der Burg:* gefangen nehmen (Lösegeld in Gold oder ein Verbündeter).
- *Zwei Könige:* einen gegen den anderen ausspielen.

**Ideen: neutrale Bausteine**
- *Neutrale Wesen:* wandern durch die Höhlen und greifen jeden an (Höhlenspinnen, Würmer, Trolle); manche schließen sich an, wenn man ihren Raum erobert.
- *Neutrale Fallen:* in Ruinen und alten Gängen (Druckplatten, Fallgitter, Rollsteine); nach dem Erobern gehören sie dem Spieler.
- *Neutrale Räume:* verlassene Bibliothek, Schmiede, Gefängnis mit Insassen, Tempel: erobern statt bauen.
- *Neutrale Abenteurer:* Schatzsucher, die beide Seiten bestehlen.
- *Lavagruben, Giftnebel, Weihwasser:* Gelände, das Wege sperrt oder schadet.

### Ortsrezepte: Katalog *(Stand des Spielers, November 2026; noch nicht gebaut)*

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

### Ortsrezepte: Regeln *(Entscheidungen des Spielers, November 2026)*
- **0 bis 3 Modifikatoren pro Level**, auch mehrere aus einer Kategorie; manche schließen sich aus (Vulkan und gefroren). **Kein Modifikator ist häufig**: Ein Wald ist oft nur ein Wald, sonst verlieren Modifikatoren ihre Besonderheit.
- **Sichtbarkeit auf der Kampagnenkarte:** Biom immer; Biom-Modifikator, Zivilisationsstufe, Streitkräfte und Streitkräfte-Modifikator, wenn der Ort aufgeklärt ist; Zivilisations-Modifikator und Sondermodifikator erst beim Betreten des Levels.
- **Zwei Könige:** Beide Portale müssen fallen, das Böse macht keine halben Sachen.
- **Rivalisierender Dungeon Lord:** Besiegt hat er eine Chance, später als Vasall zu erscheinen; seine Kreaturen übernimmt der Spieler nicht.
- **Legendäre Modifikatoren:** extrem selten, sehr mächtig. Ausgewählt (Spieler):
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

### Ortsrezepte: das Gerüst *(gebaut, November 2026)*
- `places.js` (`PLACES`): Tabellen für alle Achsen (Biome, Biom-Modifikatoren, Zivilisationsstufen, Zivilisations-Modifikatoren, Streitkräfte, Streitkräfte-Modifikatoren, Sondermodifikatoren, legendäre). Jeder Eintrag: Name, Text, Seltenheit, Ausschlüsse, Kartenwerte (`gen`), Wirkung auf die Burg (`keep`), `ready`. **Nur was schon wirkt, wird gewürfelt**; die übrigen Einträge stehen bereit und werden mit ihrem Baustein freigeschaltet.
- Beim Erzeugen der Welt würfelt `PLACES.roll` jeden Ort aus einem eigenen Zufallsstrom des Seeds: das Biom aus dem Gelände der Weltkarte (Hügel werden zu Berg, Unterreich oder Grasland, Berge manchmal zum Vulkan, viel Wasser ringsum zum See), die Zivilisationsstufe aus dem Ortstyp (selten verlassen oder unbewohnt), 0 bis 3 Modifikatoren (keiner am häufigsten).
- Die **Streitkräfte** werden nicht gewürfelt: Sie folgen der Heldenmacht der Weltwirtschaft (Größe des Rekrutenpools: bis 6 kleines Aufgebot, bis 14 kleine, bis 26 große, darüber riesige Streitmacht; verlassen: keine).
- Beim Levelstart setzt `PLACES.recipe` alles zusammen: die Kartenwerte des Ortstyps plus Biom plus Modifikatoren (addiert) und die Einstellungen der Burg (`initKeep(..., opt)`): ohne Bautrupp, Poolgröße, fertige Räume, eine Besatzung von Anfang an (Siedlung 3, Festung 5 Veteranen, sonst eine Wache am Portal), Wellen (große und riesige Streitmacht), Aufgebot ohne Ausbildung und Ausrüstung, verletzt ankommende Truppen (demoralisiert), Tempo und Ungeduld (mobilisiert), nur Verteidigung und mehr Gold (befestigt). Das Level meldet zu Beginn, was der Ort ist.
- Die Vorschau auf der Kampagnenkarte zeigt die Eigenschaften nach den Regeln der Sichtbarkeit.
- Schon wirksam: Biome außer Wüste (ohne Wurzeln, Pilze und Schlamm; neutrale Bestien in Wald und Unterreich), uralt, Fluss, verflucht (Leichen stehen als neutrale Untote auf); verlassen, unbewohnt, Dorf, Siedlung, Festung (verstärkte Mauern der Guten um Räume und Portal, die der Spieler nicht markieren kann und die zu Fels werden, wenn er den Boden dahinter nimmt; das Lager voller Gold als Hort; der Burgherr am Portal), Bergfried (mit Mauern) und besondere Orte (die bisherigen Aufbauten); alle Streitkräfte; demoralisiert, mobilisiert, befestigt.
- Als Platzhalter wirksam (Stätten: eine verborgene Kammer im Fels, weit weg von Thron und Portal, gefunden wie jede Höhle; ihr Inhalt steht als Tabelle `site` am Merkmal in `places.js`): Mystische Bibliothek (Schriftrollen), Waffenkammer (Ausrüstung mit Wächtern; die Helden tragen eine Stufe bessere Ausrüstung), Kerker (Gefangene eurer Seite mit Wächtern; frei, sobald keine Wache mehr steht und einer der euren neben ihnen ist), Alte Krypta (Gold, Ausrüstung, ein Relikt, untote Wächter), Ruine (Relikt, Gold, Wächter), schlafender Drache (großer Hort; der Drache erwacht, wenn jemand direkt neben ihm steht oder ihn verletzt, *Nutzer, Dezember 2026*: das Gold am Rand der Kammer lässt sich leise holen). Ein Relikt wird zum Artefakt, wenn sein Feld erobert ist, und gehört euch mit dem Sieg. Adelshaus: mehr Gold für die Gegner und „Der Adlige“, ein Champion am Portal.
- Noch nicht: gefroren, magisch, heilig, Wüste, Zauberturm, rivalisierender Dungeon Lord, zwei Könige, alle legendären Modifikatoren. Die Stätten sind Platzhalter: eigenes Aussehen, Fallen, Kerker als Raum und die genaue Beute folgen mit der Liste der Gebäude.

### Beispiele

| Ort | Charakter | Beispiel-Nebenziel |
|---|---|---|
| **Weiler** (früher Flusswasser) | Startdorf. Eine schlichte Karte ohne Wasser *(Nutzer, Dezember 2026: in beiden gespielten Leveln zog ein Fluss quer durch die Karte)*. Leichter Einstieg. | Das gesamte Dorf untergraben |
| **Zwergberg** | Siedlung des Zwergenkönigs. Viele Tunnel und Strukturen. | Gegnerischen Thronsaal erobern und ein mächtiges Artefakt stehlen; oder die Schatzkammer des Zwergenkönigs plündern |
| **Elfenwald** | Auf der Spielkarte von Wurzeln durchzogen. | Oberon unterwerfen und den Weltenbaum entwurzeln |
| **... (weitere Orte)** | Je Ortstyp ein eigener Flavour. | Noch zu entwerfen |
| **Hauptstadt des Guten** | Endziel der Kampagne. Dort wartet der Boss der Welt. | Den Boss besiegen oder unterwerfen |

### Bosse

Der Boss ist je nach **Biom und Weltgenerierung verschieden**. Es sind **Karikaturen mythischer Helden** wie Artus, Beowulf oder Herkules. Die Bosse **eskalieren** mit dem Level, und in späteren Welten (New Game Plus) können es **Götter aus Mythen** sein. „Gutfried“ war nur ein Platzhalter.

Für „Offen und frei“ gilt: Es werden nur Figuren aus Mythen und Sagen verwendet, nie eine geschützte Film- oder Spielfassung.

### Prozedurale Level mit wiederkehrenden Elementen

Alle Level werden **vollständig prozedural** erzeugt. Der **Ortstyp** auf der Overworld bestimmt, welche wiederkehrenden Elemente in der Spielkarte vorkommen:

- Ein **Elfenwald** ist auf der Spielkarte von **Wurzeln** durchzogen.
- Eine **Zwergenzivilisation** enthält **Zwergenbauwerke** (Tunnel, Hallen, Strukturen).
- **Flüsse** gibt es nur, wo der Ort sie ankündigt: das Merkmal **Fluss**, das Biom Sumpf, die Moorsiedlung, die Hydra *(Nutzer, Dezember 2026; vorher hatten 97 % der Level einen Fluss, jetzt 12 %)*.

Zwei Elfenwälder sehen also verschieden aus, fühlen sich aber gleich an. Neue Ortstypen sollen als neuer Tabelleneintrag aus Bausteinen entstehen, nicht als neuer Code.

### Belohnungen

Ein Artefakt kann eine **Waffe**, eine **Rüstung** oder ein **Zauber** sein und geht **direkt an den Dungeon Lord**. Der Dungeon Lord wird mit jedem gewonnenen Level etwas stärker.

## 5. Das Level

Jedes Level ist ein Dungeon-Keeper-artiger Spielabschnitt. Sein **Kern ist Aufbau und Verteidigung des Dungeons**: graben, bauen, Kreaturen versorgen, Helden abwehren.

**Primärziel — immer gleich:** das feindliche Portal erobern.
**Nebenziele — je Ort verschieden:** siehe Overworld, z. B. „plündere die Schatzkammer des Zwergenkönigs“. Sie belohnen den Spieler, zum Beispiel mit einem Artefakt.
**Niederlage:** der eigene Thronsaal geht verloren. Das beendet den ganzen Run (Permadeath).

**Zwei Spielweisen, ein Dungeon Lord:**

| Dungeon Lord … | Spielgefühl |
|---|---|
| sitzt auf dem Thron | Management-RTS: graben, bauen, Kreaturen und Räume verwalten |
| steht auf (per Besessenheit) | Top-down-Action wie *Overlord*: der Lord kämpft und erledigt persönlich, was nur er kann |

Den Dungeon Lord selbst zu steuern setzt den Zauber **Besessenheit** voraus, genau wie bei jeder anderen Kreatur. Der Lord ist von Haus aus **etwas stärker** als eine Kreatur derselben Stufe.

Die Regeln der Räume, Kreaturen, Bedürfnisse und des Kampfes stehen in **godhand.md**.

### Gegner-KI *(Richtung, schrittweise umsetzen)*

- **Gegner warten nicht auf den Spieler.** Sie erscheinen, bevor das Portal freigegraben wurde. *(Umgesetzt, heute über die Burg der Guten: Handwerker und Rekruten ab Levelbeginn, ein Späher sucht den Spieler; Wellen nach Zeitgeber gibt es nur noch als Profil-Merkmal `waves`.)*
- **Späher graben sich selbst zum Spieler durch** und suchen dabei die Wände nach Schwachstellen ab. *(Umgesetzt in der einfachsten Form: Helden graben durch jede Wand, die Route bevorzugt unverstärkte Wände, verstärkte kosten das Doppelte.)*
- **Verstärkte Wände** *(Regeln des Originals, Entscheidung des Spielers November 2026; vorher ein Tauziehen um die Mehrheit der Felder rings um die Wand, das jede Ecke verwundbar machte)*: Die andere Seite kann eine verstärkte Wand **gar nicht** aufgraben. Eine verstärkte Wand fällt in normales Gestein zurück, wenn kein Boden ihres Besitzers mehr an sie grenzt: Wer sie abschneiden will, muss den Boden dahinter nehmen. Helden vor einer verstärkten Wand belagern sie (graben den Fels davor aus und warten auf einen Weg). Diamantfelder rührt kein Held an. Später: Spezialisten oder ein teurer Zauber zum Mauerbrechen (im Original „Destroy Walls“), sobald die Gegner selbst Wände verstärken; die Fähigkeit Mauerbruch (Zwerg, Troll, Riese, Gnom) bricht eine Wand heute schon, wenn der Spieler die Kreatur übernimmt.
- **Feste Feindmenge pro Level** *(Entscheidung des Spielers, umgesetzt)*: Jedes Level bekommt einen festen Pool an Feinden, **keine Endloswellen**. *(Heute: die Burg rekrutiert aus diesem Pool und greift mit dem Banner geschlossen an, statt Wellen zu schicken.)* Die Zahl der Wellen steigt mit der Schwierigkeit (3 bis 8). Die **letzte Welle wird vom Ritter angeführt**, einem schwer gerüsteten Boss mit Hammer, Turmschild und Plattenrüstung (grob nach dem Original, dort kommt zuletzt auch ein Ritter; als Platzhalter-Mechanik gedacht). Sind alle Wellen besiegt, bleibt nur noch das Portal zu erobern. Wichtiger als das Gerüst ist das Drumherum: Kämpfe, Ausrüstung, Trefferfeedback.
- **Gegner bringen Ausrüstung mit:** Helden tragen Waffen, Rüstung und Schilde nach Klasse und Stufe (Barbar Axt, Dieb Schwert und Buckler, Magier Zauberstab, Ritter Plattenrüstung und Schild). Man sieht sie im Sprite (Ausrüstungsregeln aus der Darstellung).
- **Die Wellen sind der Pentest gegen die Verteidigung des Spielers** *(Entscheidung des Spielers)*: Dass Helden eine perfekt verstärkte Wand nicht durchbrechen, ist kein Fehler. Ein echter Spieler wartet nicht statisch, er wägt zwischen **Expansion und Verteidigung** ab: bei Goldmangel muss er zur nächsten Ader durchgraben und riskiert damit einen Durchbruch. Schwachstellen sind ein Risiko, aber auch ein Werkzeug: Der Spieler kann sein Dungeon so bauen, dass die Feinde gezielt an einer Stelle durchbrechen, die er vorher mit **Fallen** ausgekleidet hat. Stellschrauben dafür: eine lange **Verstärkungsdauer** (eine Wand ist eine Investition), **gute Kartenerzeugung** mit zusammenhängenden Höhlen, **Flüssen und Gewässern**, die ein vollständiges Absichern erschweren (Wasser lässt sich nicht verstärken), und später Fallen.
- **Später:** Die Gegner-KI baut ein **eigenes Dungeon** auf (der Generator dafür steht schon: `dungeon-gen.js`, der Ludus baut damit seine Dungeons aus Kampagnenräumen), oder das Level beginnt schon mit **Strukturen und Einheiten** der Gegner. Späher werden in Abständen ausgesandt und erkunden, bevor die große Welle kommt.
- **Folgen für das Balancing:** Der Spieler kann das Portal nicht mehr ungestört erobern, weil die Wellen vorher kommen. Der "Rush mit einem Imp" ist damit nicht mehr risikofrei.

### Dauer und Zeitdruck

Normalerweise gibt es **kein Zeitlimit**. Zum Sieg samt aller Nebenziele braucht man etwa **20 bis 40 Minuten**, mit **starker Variation** je nach Ort. Manche Orte bringen **Zeitdruck als Nebenziel** mit: Auf einer Karte wie „Atlantis“ lautet es zum Beispiel „gewinne, bevor das Dungeon überflutet“.

### Gefallene Helden

Gefallene Helden kann der Spieler **bekehren oder korrumpieren**, statt sie nur zu besiegen. Das nutzt das Gefängnis (godhand.md, Teil 15: „bekehren“). Auch Bosse lassen sich so unterwerfen *(Annahme)*.

### Darstellung

- **Sprites statt Emojis** für Figuren, Kacheln und Beute. Einfache Pixel-Sprites, selbst gezeichnet.
- **Maßstab:** Figuren sind 16×16 Pixel, Kacheln 32×32, beides mit gleich großen Pixeln. Eine Figur ist halb so breit wie eine Kachel, also passen **bis zu vier Figuren auf ein Feld**. Das passt zu den Regeln der Kachelbelegung (godhand.md, Teil 19: jede weitere Kreatur bremst).
- **Paletten statt neuer Zeichnungen:** Fraktionen und Perks färben dasselbe Sprite um (Eis-Imp, Gift-Imp, Nekromant).
- **Emojis bleiben** für Gedanken und Stimmung in Sprechblasen (godhand.md, Teil 17 und 26).
- **Schwebende Hände** *(entschieden mit dem Nutzer, November 2026; vorher: keine sichtbaren Hände)*: Kreaturen haben Hände ohne Arme, die frei neben dem Körper schweben. Die Hände halten, was die Kreatur trägt (der Griff einer Waffe liegt in der Faust), pendeln beim Gehen und schwingen mit dem Gehaltenen. Die alten Pixel-Sprites folgen bis zu ihrem Ersatz noch der alten Regel (das Gehaltene ist die Hand).
- **Kreaturen aus Teilen** *(Vorschlag, erprobt)*: Kopf, Körper, Beine und Tragegut sind getrennte kleine Sprites, die der Code zusammensetzt. Animiert wird durch Verschieben um ganze Pixel, nie durch Drehen. Der Sack erscheint nur, wenn die Kreatur etwas trägt (diegetisch). Paletten färben dieselben Teile um.
- **Augen zeigen die Seite** *(entschieden)*: Alles auf der Seite des Spielers oder neutral hat schwarze Augen mit weißen Pupillen, nur die Heldenseite hat weiße Augen mit schwarzen Pupillen. So erkennt man auch aus der Ferne, wer Freund und wer Feind ist.
- **Ausrüstung verändert die Silhouette mit der Stufe** *(Vorschlag, erprobt im Prototyp `prototypes/equipment.html`, seit Dezember 2026 nur noch in der Git-Historie: `git show b992d7a:prototypes/equipment.html`)*: Rüstung ist eine Regel auf den Pixeln der Kreatur (Helm färbt den Kopf, Panzer den Rumpf, Schienen die Beine), kein Sprite pro Kreatur. Niedrige Stufen färben nur um, höhere Stufen dürfen die Silhouette verändern (Schulterplatten, Gesichtsschutz, Helmkamm), über Ankerpunkte der Kreatur (Kopf, Schulter, Rücken, Griff). Bestien tragen keine Rüstung und keine Werkzeuge. Material (Leder, Bronze, Eisen, Stahl) ist eine Palette.
- **Der Imp** *(Stand der Prototypen)*: Profilansicht, gebückt, großer Kopf mit zwei großen schwarzen Augen mit weißen Pupillen und sonst keinem Gesichtsdetail, rot-brauner Grundton, Sack auf dem Rücken beim Tragen von Gold oder Erz. 16×16, flach, ohne Kontur.
- **SVG-Figuren** *(entschieden mit dem Nutzer, November 2026; Umstieg nach und nach)*: Figuren werden aus Vektor-Teilen gebaut, die sich einzeln bewegen (`svg-rig.js`): Beine, Körper, Kopf mit Kiefer, Augen, Lidern und Brauen, Ausrüstung an den Teilen, schwebende Hände. Stil: düster (der Nutzer: der düstere Ork gewinnt gegen den klassischen). Ausgegeben werden sie als Pixel-Sprite, glatt hochgerechnet; die Pixelgröße ist noch offen und darf je Kreaturtyp verschieden sein (Idee des Nutzers: Bestien 24, Humanoide 48 oder 64, Riesen mehr; heute: Imp 24, Ork 48). Die Pixel-Sprites bleiben als Legacy im Spiel, bis alles ersetzt ist. Erste Arten: Ork, Imp (beide im Spiel; der Ork trägt seine echte Ausrüstung, `docs/ui.md`). Alle Arten teilen Teilenamen, Bewegung, Werte und einen Körperplan (siehe unten); Gene wählen das Aussehen, Werte formen den Körper, ein Seed würfelt beides und die Ausrüstung.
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
  - **Spezies und Klasse getrennt** *(das Wort ist heute „Rasse“; die Begriffe und der Stand der Kreaturen: `docs/kreaturen.md`)* *(Nutzer, November 2026: Kreaturen wie Mensch oder Ork und Kreaturen wie Zauberer oder Warlock überlappten; „Kreaturen müssen sich für eine Klasse entscheiden: ein Mensch, der in der Bibliothek arbeitet, wird irgendwann zum Warlock, ein Ork zum Schamanen, ein Ork, der viel trainiert, zum Ork-Krieger“; dann: „Klassen sollten kein eigenes Aussehen haben, die Ausrüstung sollte die Präferenz der Klasse widerspiegeln: ein Warlock holt sich Zauberhut und Robe aus dem Lager, ein Krieger die Plattenrüstung, ein Jäger bevorzugt Leder; das Aussehen hängt weiterhin diegetisch davon ab, was sie tragen“)*: Eine Kreatur hat eine **Spezies** (ihr Körper: Mensch, Ork, Goblin, Troll, Elf, Dunkelelf, Zwerg, Riese, Vampir, Skelett, Lich, Ghul, Zombie, Dämon, Succubus, Werwolf) und eine **Klasse** (was sie geworden ist: Krieger, Barbar, Warlock, Zauberer, Priester, Schamane, Ritter, Dunkler Ritter, Paladin, Dieb, Bogenschütze, Waldläufer, Mönch, Handwerker). Die Klasse hat **kein eigenes Aussehen**: die Figur zeigt, was die Kreatur trägt. Figuren: die Spezies ist der Körper aus dem Baukasten (`HUMANOIDS`; Haar, Bart und Augen bleiben die der Spezies und der Gene), darüber das Getragene (`OUTFITS` in `svg-rig.js`: Robe mit Kapuze, Robe mit Spitzhut, Robe mit Stola, Kutte, Plattenpanzer, Wams und Köcher, Kapuze und Tuch, Fell und Riemen, Hemd und Hose …), `kitOf(Spezies, Kleidung)` setzt beides zusammen; Waffen kommen nur aus der Ausrüstung. In der Figuren-Werkstatt die Auswahl „Kleidung“. Im Spiel (`RACES`, `CLASSES`, `RACE_CLASS`, `raceOf`, `classOf`, `KIND_OUTFIT`, `outfitOf` in `index.html`): Spezies, Klasse und Kleidung kommen vorerst aus der Art der Kreatur (die Kleidung als Platzhalter, bis Kleidung ein Ding im Lager ist), ihre Werte bleiben, wie sie sind; das Kreaturen-Panel zeigt „Spezies … · Klasse …“. Der Entwurf des Klassensystems (Werte, Lernen durch Tun, Grundklassen und ihre Namen, Untote, Bestien, Legendäre) steht in `docs/klassen.md` (Dezember 2026, zum Besprechen). **Offen, festzulegen** (Nutzer: „die Regeln sind momentan messy, das müssen wir solidifizieren“): wie eine Kreatur ihre Klasse wählt (ihr Tun, die Räume als Vorarbeiter), was die Klasse an Werten und Fähigkeiten gibt, welche Kleidung und Rüstung sie bevorzugt und sich aus dem Lager holt (Kleidung als Gegenstände), und wie das mit den heutigen Arten zusammengeht.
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
  - **Zusammengenähte Kreatur:** eine Kreatur aus den Teilen anderer Kreaturen (Kopf des einen, Körper des anderen, Beine eines dritten). Geht, weil alle Arten dieselben Teilenamen und Drehpunkte haben.
  - **Abgetrennte Gliedmaßen:** ein tödlicher kritischer Treffer könnte ein Glied abtrennen, das als Teil liegen bleibt (und vielleicht Material für die zusammengenähte Kreatur ist). Details offen.
  - **Item- und Figuren-Viewer im Spiel:** alle Gegenstände und Kreaturen ansehen, jede Kreatur und jede Waffe oder Rüstung frei zusammenstellen, alle Parameter des Aussehens einstellbar. Zuerst ein Werkzeug zum Debuggen (Kombinationen finden, die schlecht aussehen oder nicht zusammenpassen), später die Vorlage für einen Charakter-Editor, die zusammengenähte Kreatur und mehr. Der SVG-Viewer (`#svgork`) ist der Anfang.
- **3D-Optik** *(umgesetzt als zweite Ansicht, Stand heute)*: Gelände als Blöcke mit Pixel-Texturen, Kreaturen und Gegenstände als Billboard-Sprites, Kerzen, Feuer und Brennofen werfen Licht. Umschalten mit `V`, Kamera drehen mit Q/E. Die 2D-Ansicht bleibt als Alternative erhalten. Prototyp: `prototypes/3d-spike.html` (in der Git-Historie, `git show b992d7a:prototypes/3d-spike.html`), Code: `view3d.js`.
- **Effekte und Partikel** *(umgesetzt als System, wird nach und nach erweitert)*: Ein kleines Partikelsystem (`fx.js`) für alles, was spritzt, staubt und funkelt. Ein neuer Effekt ist ein neuer Tabelleneintrag. Heute: Splitter und Staub beim Graben (an der getroffenen Wandseite, im Moment des Schlags), Funken beim Schmieden, Glut am Schmelzofen, Wände bekommen **Risse** (vier Stufen, je nach Grabfortschritt), beim Durchbruch zerbricht der Block in Teile mit **Staubwolke**, beim Erobern entsteht eine kleine **magische Wolke**, dazu Funken beim Verstärken, Baustaub und Rauch beim Ausknocken. Wirkt in 2D und 3D. Weitere Effekte (Treffer, Zauber, Portal) kommen mit den jeweiligen Systemen.
- **Kampfgefühl** *(umgesetzt, wird ausgebaut)*: Treffer lassen die Figur **weiß aufblitzen**, sie wird kurz **zurückgestoßen** (weg vom Angreifer), und es spritzt **Blut**: dicke Blobs und Tropfen fliegen aus der Kreatur, landen auf dem Boden oder klatschen an Wände und **bleiben eine Weile kleben**. Tote zerplatzen in Brocken (Knochen, Fleisch) mit einer Blutlache. Jede Art hat ihre Farbe (Käfer grün, Fliege gelbgrün, Warlock violett, Skelette Knochensplitter statt Blut). Für Imps, Käfer und alle anderen Arten, in 2D und 3D.
- **Wandfackeln** *(umgesetzt)*: Fackeln sind echte kleine Objekte, fest an einer Wandseite und von der Wand weg geneigt (ähnlich Minecraft). Sie stehen auch frei aufrecht auf dem Boden, wenn man sie dort braucht. Jede Fackel ist eine Lichtquelle.
- **Sprites im Spiel** *(umgesetzt)*: Alle Kreaturen (Imp, Fliege, Käfer, Höllenhund, Warlock, vier Heldenklassen) und die Einrichtung (Bett, Thron, Kerze, Regal, Feuer, Amboss …) kommen aus `sprites.js`, ebenso die Kachel-Texturen. Heldenrüstung und Waffen folgen den Ausrüstungsregeln (Stufe ändert die Silhouette, Material ist eine Palette). Noch Emoji: Metall-Kette (Barren, Erzhaufen), Effekte, Overworld, Oberflächen-Symbole.
- *Hinweis:* Teil 26 („Drei Sichtplätze“, „Stapel“) beschreibt die Darstellung noch mit Emojis auf 32 Pixeln und muss für Sprites angepasst werden.
- Ein Muster mit Imp, Dungeon Lord, Held und Warlock liegt als `sprite-muster.html` vor.

## 6. Der Dungeon Lord, Artefakte und die Vault

- Der Dungeon Lord ist der **Avatar des Spielers**.
- Er wächst mit **jedem gewonnenen Level** (siehe „Fortschritt im Run“).
- **Artefakte** (Waffen, Rüstungen, Zauber) stecken in seinem Besitz.
- Im **New Game Plus** nimmt er alles mit: Stufe, Upgrades und Artefakte. Die Welt dagegen wird neu und schwerer erzeugt.
- **Permadeath:** Fällt der Thronsaal, geht **alles** verloren. Es gibt **keine Meta-Progression** im Sinne von dauerhaften Freischaltungen.

### Artefakte und ihre Fundorte

Artefakte kommen auf zwei Wegen ins Spiel:

- als **Belohnung für Nebenziele** (z. B. die Schatzkammer des Zwergenkönigs plündern),
- **versteckt auf der Karte**: etwa in einem Labyrinth oder am Rand der Welt, wie im Original *Dungeon Keeper*.

Viele Artefakte wirken auf die Kreaturen statt auf den Lord. Beispiele:

- eine **Kreatur mit ins nächste Level nehmen**,
- **alle Kreaturen steigen eine Stufe auf**,
- eine **Kreatur vom Feind stehlen**,
- **etwas in die Vault transferieren** (siehe unten).

### Seltenheit

Artefakte haben fünf Seltenheitsstufen: **common, uncommon, rare, epic, legendary**. Das Artefakt „In die Vault transferieren“ ist **legendary**, zusammen mit etwa **einem Dutzend** weiterer legendärer Artefakte.

### Alles ist aufhebbar

Der **Aufheben-Zauber** (godhand.md, Teil 9) soll auf **alles** in der Welt wirken: Kreatur, Stein, Artefakt, Waffe, Huhn, Imp. Dafür gibt es keine Ausnahmeliste, nur eine Regel. *Hinweis: Teil 9 nennt bisher nur Kreaturen und Ausrüstung als Ziele. Er muss auf alle Objekte erweitert werden.*

### Die Vault

Die Vault ist ein Lager **außerhalb einer Kampagne**. Was in der Vault liegt, überlebt Permadeath. Sie ist die einzige Ausnahme von „alles geht verloren“ und **kein Fortschrittsbaum**: Man bringt nur mit, was man selbst gefunden und eingelagert hat.

**So kommt etwas hinein (Regel statt Menü):**

1. Der Spieler findet ein Artefakt **„In die Vault transferieren“**.
2. **Imps tragen es in die Bibliothek.**
3. Von dort kann der Spieler es **benutzen** und danach **ein Objekt auswählen**.
4. Das gewählte Objekt **verschwindet aus der Welt und landet in der Vault**, egal ob Kreatur, Rüstung, Huhn oder Imp.

**So kommt etwas heraus:** Beim **Start eines neuen Runs** wählt der Spieler, was er aus der Stase holt, und eine **neue Welt wird erzeugt**. Ausrüstung geht an den Dungeon Lord. Kreaturen, zum Beispiel ein Drache auf Stufe 10, erscheinen am Eingang des ersten Levels. Danach geht es los.

**Wie viel man mitnehmen darf:** So viel, wie der Spieler **tragen und benutzen kann**. Es gibt dafür keine eigene Vault-Regel, sondern die normalen Regeln der Welt. Hat der Dungeon Lord Slots für Kopf, Brust, Beine und Waffen- bzw. Armplätze, bringt es nichts, fünf Brustrüstungen mitzunehmen. Es sei denn, eine Spielmechanik macht daraus etwas (siehe unten).

**Was die Vault ist:** eine **Stase**. Das Objekt ist aus der Welt entfernt, wie in einem Pokéball oder bei Gordon Freeman: *wake me when you need me*. Es altert und lebt dort nicht weiter.

**Umgesetzt:** Das Siegel der Stase liegt als Relikt in Ruinen. Statt eines Menüs gilt eine Regel: Imps tragen es in die Bibliothek, dort lässt der Spieler mit dem Aufheben-Zauber eine eigene Kreatur oder ein Stück Ausrüstung darauf fallen, und das Objekt geht in Stase (nicht möglich bei Boss, Dungeon Lord und Feinden; Hühner noch nicht). Beim Start einer neuen Welt wählt der Spieler, was er mitnimmt.

**Aufbau:** Die Vault ist eine **einfache Liste, nach Typ sortiert**.

**Keine Obergrenze beim Einlagern.** Das Einlagern ist selten (es braucht ein legendäres Artefakt), und der Gewinn beim Mitnehmen ist hoch. Die **Seltenheit** ist die Begrenzung, nicht eine Platzgrenze.

Wichtig für den Entwurf: Die Vault darf nicht zur versteckten Meta-Progression werden. Sie bleibt aktiver Eingriff des Spielers in eine Simulation, nicht ein Konto, das von selbst wächst.

### Gebäude, die man in der Welt findet *(Platzhalter)*

Neben den Räumen, die der Spieler selbst baut, soll es **Gebäude geben, die man in der Welt findet**. Die „mythische Zwergenschmelze“ ist dafür vorerst nur ein Platzhalter. Welche Gebäude es gibt und was sie tun, ist noch offen. Eine mögliche Idee für eines davon: überzählige Gegenstände hineinwerfen und etwas Neues herausbekommen.

### Der Tod des Dungeon Lords

Wird der Dungeon Lord im Kampf **besiegt**, ist er nicht gleich tot: Er wird **in den Thronsaal teleportiert** und liegt dort **bewusstlos**. Bewusstlos hat er einen **neuen Lebenspool**. Ist dieser Pool **ganz aufgebraucht**, ist der Lord **verloren** und der **Run vorbei**.

Der bewusstlose Lord ist verwundbar, denn der Thronsaal ist das Ziel der Helden.

*Hinweis:* godhand.md (Teil 25) sagt für Kreaturen „Massiver Überschussschaden tötet immer“. Für den Lord gilt stattdessen der eigene Lebenspool. Ob das für alle Kreaturen gelten soll, ist offen.

### Fortschritt im Run: Skillpunkte und Perks

Der Kernablauf eines Levels bleibt **immer derselbe**: graben, bauen, versorgen, verteidigen, Portal erobern. Was sich ändert, sind die **Zahlen** und die **Regeln**, die der Spieler sammelt. So wird der Dungeon-Keeper-Ablauf zu einem **inkrementellen Roguelike**.

**Skillpunkte (harte Werte).** Jedes gewonnene Level gibt dem Dungeon Lord **einen Skillpunkt**. Der Spieler setzt ihn selbst ein, entweder

- **in den Dungeon Lord** (Leben, Stärke, Mana usw.) oder
- **in den Dungeon** (z. B. Rüstung +1 für die Kreaturen).

*Offen:* Wie der Dungeon-Anteil aufgeteilt ist, ist noch nicht entschieden (siehe offene Fragen).

**Perks (veränderte Regeln).** Wie in jedem guten Roguelike verändern Perks die Regeln und verschieben nicht nur Zahlen. Beispiele:

- Vampire haben 10 % mehr Lebensraub, fressen aber doppelt so viel.
- Skelette können in der Bibliothek arbeiten, hassen aber Warlocks.

**Artefakte sind Perks, wie Überraschungstüten.** Ein Artefakt kann alles Mögliche sein: ein Perk, ein Kreatureneffekt (siehe oben) oder eine Waffe. Gute Perks haben meist einen Preis, damit eine echte Entscheidung entsteht.

*Umgesetzt (acht Perks):* Perks sind Artefakte mit einer Regel (`PERKS`, `hasPerk`), der Preis ist der übliche Fluch (stärkere Helden). Beispiele: Eiserner Magen (Hunger halb so schnell), Blutpakt (Vampire heilen sich stärker), Sparsame Tote (Löhne -30 %).

*Hinweis zur Umsetzung:* Ein Perk soll sich als **Eigenschaft oder Ausnahme einer bestehenden Regel** ausdrücken lassen (godhand.md, Teil 18 und 20), nicht als eigener Code. Dann kostet ein neuer Perk nur einen Tabelleneintrag.

### Unendliche Skalierung

Manche Spielelemente sollen sich **ohne Obergrenze** skalieren lassen, sodass ein guter Run bis **NG+ 900 und weiter** gehen kann. Das heißt:

- **Schwierigkeit** wächst als Formel pro Zug und läuft über das New Game Plus **weiter** (der Zug-Zähler wird nicht zurückgesetzt).
- Mitgenommene Stärke (Lord, Kreaturen, Artefakte) muss **ebenfalls ohne feste Obergrenze** wachsen können, sonst ist der Run irgendwann nicht mehr zu gewinnen.
- Im Code gibt es für die skalierenden Werte **keine festen Obergrenzen** und keine Tabellen, die irgendwann enden. Werte kommen aus Formeln. Zahlen müssen sehr groß werden dürfen, ohne dass etwas überläuft oder falsch angezeigt wird.

**Das Kernproblem *(Hinweis, Lösung offen)*:** Ein Skillpunkt pro Level wächst **linear**. Eine Schwierigkeit, die jede Runde um einen festen Prozentsatz steigt, wächst **exponentiell** und läuft davon. Ein „+1 Rüstung“ ist bei kleinen Werten viel und bei großen kaum etwas. Außerdem rechnet das Kampfsystem Verteidigung heute in **Prozent** (z. B. Käfer 35 %), und Prozent hören bei 100 auf.

**Gewählte Lösung:** Die Punkte 1, 2 und 4. Punkt 3 ist nicht gewählt, bleibt aber für einzelne Perks möglich.

1. **Gegner wachsen langsam in den Werten** (etwa polynomial) und **qualitativ schneller**: mehr Gegner, neue Typen, neue Regeln.
2. **Skillpunkte wirken relativ**, zum Beispiel „+5 % pro Punkt“ auf den aktuellen Wert, statt fest „+1“.
3. **Perks stapeln sich als Multiplikatoren**, damit die Spielerstärke geometrisch wachsen kann.
4. **Verteidigung ohne Deckel**, etwa Schaden × K ÷ (K + Rüstung). Dann bringt jede Rüstung etwas, und nichts erreicht 100 %.

### Ausrüstung *(entschieden mit dem Spieler, umgesetzt bis auf Schmiede)*

- **Drei Plätze:** Rüstung, rechte Hand, linke Hand. Waffe in die rechte, Schild in die linke Hand, Rüstung an den Körper. Eine **Zweihandwaffe** (Kriegshammer, Bögen, schwere Stäbe) belegt beide Hände. Ein Streitkolben ist die einhändige Alternative für Kämpfer mit Schild. Pro Platz zählt das beste Stück; alles andere ist Gepäck. Imps behalten ihr altes Trageverhalten.
- **Prozedural:** Eine Waffe besteht aus **Kopf, Schaft und Knauf**, jeder Teil ist gewürfelt (`partsOf` in `game/05-items.js`, Formen in `sprites.js`). Pro Waffenart gibt es feste Rezepte mit zufälligen Teilen: ein Hammer bleibt ein Hammer, aber keiner sieht gleich aus. Der Kopf gibt Stärke, der Schaft und seine Länge das Tempo, der Knauf gleicht aus. Das Material folgt der Güteklasse (krude Bronze, normal Eisen, fein und episch Stahl). Bei Rüstungen würfelt der Helm seine Form (schlicht, Kamm, Hörner); Rüstungsteile mit eigenen Werten kommen später.
- **Rassen haben Vorlieben:** Jede Art mag bestimmte Waffenkategorien und Gewichte (`WEAPON_AFFINITY`, `GEAR_PREFS`). Ein Ork nimmt schwere Nahkampfwaffen, ein Goblin leichte und Fernkampf, ein Troll Hämmer, ein Dunkelelf Bögen, ein Priester Stäbe. Was eine Art nicht mag, hebt sie nicht auf. Die Horde bringt eine einfache Startwaffe mit.
- **Beute:** Stirbt eine Kreatur, hat jedes getragene Stück eine Chance, auf den Boden zu fallen (krude 60 %, normal 50 %, fein 35 %, episch 20 %). Der Rest ist verloren. Bewusstlose behalten ihre Ausrüstung. Gefallene Stücke tragen Imps ein oder Kreaturen heben sie auf.
- **Schmiede:** Der Schmied wählt die Teile einer Waffe nach dem Geschmack seiner Art (Ork: schwerer Kopf, langer Eisenschaft; Goblin: leichte Spitze, Knochenschaft), geübte Schmiede treffen die Wahl sicherer und setzen einen Knauf auf. Ungeübte nehmen, was gerade da ist.
- **Rüstkammer:** Lager nur für Ausrüstung (drei Stücke je Kachel), je Raum nach Waffen, Rüstungen und Schilden filterbar. Imps räumen herumliegende Ausrüstung dorthin, Kreaturen holen sich, was sie mögen.
- **Offen:** Teile als eigenes Lager (erst Teile schmieden, dann zusammensetzen), die Rüstkammer als Lager, Zuteilung durch den Spieler, Abnutzung.

## 7. Umfang in Stufen *(Vorschlag)*

Ziel: Jede Stufe ist **in sich spielbar**. Man kann nach jeder Stufe aufhören und hat ein Spiel.

| Stufe | Inhalt | Fertig, wenn … |
|---|---|---|
| **1 — Ein gutes Level** | Graben, Räume, Kreaturen mit Bedürfnissen, Heldenwellen, Sieg und Niederlage, Kampf, Besessenheit. Balancing. | ein einzelnes Level von Anfang bis Ende Spaß macht |
| **2 — Kampagnen-Skelett** | Startbildschirm, Overworld mit verzweigendem Weg und wenigen Orten, zwei Ortstypen mit je eigenen Kartenbausteinen, Schwierigkeit pro Zug, Permadeath, Dungeon Lord hat Stufe und einen Artefakt-Slot | man einen kurzen Run mit 3 Zügen spielen kann und bei einer Niederlage von vorn beginnt |
| **3 — Volle Kampagne** | ~10 Züge, mehrere Ortstypen mit Quirks und Nebenzielen, Eskalation, Hauptstadt und Boss als Finale | man eine Kampagne durchspielen kann |
| **4 — New Game Plus** | neue, härtere Welt nach einem gewonnenen Run, Übernahme des Dungeon Lords, Schwierigkeit und Stärke ohne Obergrenze | ein zweiter Durchgang sich anders anfühlt und NG+ 20 noch funktioniert |
| **5 — Artefakte und Vault** | Artefakte mit Seltenheitsstufen und Kreatureneffekten, Vault außerhalb der Kampagne, Gebäude in der Welt | man eine Kreatur über Permadeath hinweg mitnehmen kann |
| **Später** | Dungeon Lord als steuerbare Figur mit Kampf, Tutorial, Ton, Module statt einer Datei | — |

## 8. Stand heute *(Dezember 2026)*

| Bereich | Stand |
|---|---|
| Karte | Größe je Ortstyp S/M/L/XL (66×44 bis 104×70), je Ort 90–115 % aus dem Seed; immer mindestens 12 Goldfelder in Thronnähe; der erste Ort ist schlicht (keine Modifikatoren, Grasland, ohne Wasser); Biome, Höhlen, Seen, Lava, Grundfels; Flüsse nur, wo der Ort sie ankündigt (Merkmal Fluss, Sumpf, Moorsiedlung). **Der Heimatgürtel** *(Nutzer, Dezember 2026: man grub schnell in eine große Höhle, die das eigene Dungeon mit dem des Gegners verband, und der Aufbau fiel weg)*: um den Thron ein Ring aus festem Fels (`HOME_BAND` in `terrain.js`, etwa 22 bis 28 Felder Weg vom Thron mal der Wurzel der Kartengröße, der innere Rand wellig). Keine Höhle, kein Tunnel, Fluss, See, keine Lava, Stätte oder Bosshalle öffnet sich darin; drinnen liegen das eigene Gebiet mit eigenen kleinen Höhlen und der Eingang, dahinter beginnt die Welt mit dem Portal. Hindurch kommt nur, wer gräbt, der Lord wie die Helden. Nebel: Ungesehenes sieht aus wie Fels, Gold und Grundfels sind immer sichtbar, ein Diamantfeld sieht vor dem Fund wie Gold aus |
| Graben, Imps | Markieren (auch über Getarntem, ohne verräterische Lücken), Graben, Verstärken, Erobern; Höhlen spüren; Arbeit nach Punkten (Gewicht, Weg, Andrang), Dringendes zuerst; feindliche Räume werden als Ganzes erobert |
| Räume | Thronsaal (Hort), Lager, Schlafsaal, Bibliothek, Hühnerfarm sofort; Brücke, Schmelze, Schmiede, Rüstkammer, Friedhof, Taverne (Küche, Tische), Gefängnis (Hunger, Gemüt), Trainingskammer, Wachposten, Arena, Tempel, Badehaus über Forschung; Kosten pro Feld nach der Raumliste des Nutzers. Abreißen nimmt auch Baupläne und Grabaufträge zurück |
| Forschung | Warlocks untersuchen Dinge im Dungeon, manche Ideen brauchen mehrere Funde; was sie brauchen, verrät das Spiel nicht |
| Kreaturen | Viele Arten über Köder (Zauberer bis Drache), Bedürfnisse, Zufriedenheit, Freizeit, Freundschaften; SVG-Figuren aus beweglichen Teilen (Legacy: Pixel-Sprites) |
| Gegner | Eine Burg der Guten mit eigener Wirtschaft und Sicht: Handwerker, Garnison, Späher, Banner und geschlossener Angriff; Wellen nur als Profil-Merkmal; Ortsrezepte (Biom, Zivilisation, Streitkräfte, Modifikatoren, Stätten) |
| Dungeon Lord | Figur mit Reserve, bewacht den Thron; Fertigkeitspunkte, Artefakte, Neues Spiel+ |
| Kampagne | Hauptmenü, Weltkarte, Pforten mit Bossen, Finale (Herakles in der Hauptstadt), Neues Spiel+ |
| Bedienung | Meldungen als Symbole, aufklappbar; Infos beim Überfahren; Rechtsklick untersucht; Ich-Perspektive (Besessenheit) |
| Werkzeuge | Agenten-Modus und MCP-Server für Spieltester, Browser-Tests (`tests/run.sh`), ein Rechner-Spieler spielt ganze Level und ganze Läufe zum Messen (`tools/autoplay.js`, `RUN=1`) |
| Balancing | Gemessen über 36 Orte mit dem Rechner-Spieler und eingestellt (`docs/level-balancing.md`: Thronschaden, eine Vorratskammer für jede Burg, eine Wache am Portal, Wellen als Trupps); offen: die starken Orte mit großer Streitmacht (nach Stufe 2 mit dem Fortschritt des Dungeon Lords neu messen), Start (0 Gold, ein Imp), Stärke des Lords im engen Gang, Imp-Preise, Gewichte der Imp-Arbeit |
| Sprache im Code | Bezeichner und neue Kommentare englisch, ältere Kommentare teils noch deutsch (werden beim Anfassen übersetzt) |

## 9. Entschieden

| Frage | Entscheidung |
|---|---|
| Overworld-Navigation | Endziel ist immer die Hauptstadt des Guten. Der Spieler bahnt sich den Weg selbst, es gibt verzweigende Wege, die Schwierigkeit steigt mit jedem Zug. |
| Niederlage | Permadeath: ein verlorener Thronsaal beendet den Run, und **alles geht verloren**. |
| Darstellung | Pixel-Sprites (Figur 16×16, Kachel 32×32, bis zu vier Figuren pro Feld), Emojis nur in Sprechblasen. |
| Hände | Kreaturen haben keine sichtbaren Hände oder Arme. Getragenes zeigt sich über das Objekt. |
| Imp-Grundgestalt | Gebückter Sackträger mit großem Kopf, großen schwarzen Augen mit weißen Pupillen, rot-braun, ohne Ohren, Hörner, Schwanz und Mund. |
| Augen | Spielerseite und Neutrale: schwarze Augen, weiße Pupillen. Heldenseite: weiße Augen, schwarze Pupillen. |
| Pixelgröße | Bei 16×16 bleiben wir. Ein Wechsel auf 24×24 (Kachel 48×48) wurde erwogen und verworfen. |
| Offenheit | Das Projekt soll so offen wie möglich sein. Nur selbst Gemachtes oder frei Lizenziertes, keine fremden Inhalte ohne klare Lizenz. |
| Meta-Progression | Keine dauerhaften Freischaltungen. |
| Vault | Kommt. Ein Artefakt „In die Vault transferieren“ bringt ein gewähltes Objekt in Stase. Keine Obergrenze, die Seltenheit begrenzt. |
| Vault, Herausholen | Beim Start eines neuen Runs wählt der Spieler, was er mitnimmt, so viel er tragen und benutzen kann (Slots, Traglast). Ausrüstung geht an den Lord, Kreaturen erscheinen am Eingang. Eine neue Welt wird erzeugt. |
| Simulation | Alles folgt konsistenten Regeln. Der Aufheben-Zauber wirkt auf alles. |
| Artefakt-Fundorte | Belohnung für Nebenziele und versteckt auf der Karte (z. B. Labyrinth, Rand der Welt). |
| Kernablauf | Ist in jedem Level derselbe. Fortschritt kommt durch Skillpunkte (harte Werte) und Perks (Regeln). |
| Skillpunkte | Jedes gewonnene Level gibt einen. Einsetzbar im Dungeon Lord (Leben, Stärke, Mana usw.) oder im Dungeon. |
| Artefakte | Sind Perks, wie Überraschungstüten, meist mit Preis. |
| Skalierungslösung | Gegner wachsen langsam in den Werten und schneller in der Vielfalt, Skillpunkte wirken relativ („+X % pro Punkt“), Verteidigung hat keinen Deckel (Schaden × K ÷ (K + Rüstung)). |
| Tod des Lords | Im Kampf besiegt, wird er in den Thronsaal teleportiert und liegt bewusstlos. Bewusstlos hat er einen neuen Lebenspool. Ist der aufgebraucht, ist er verloren und der Run vorbei. |
| Lord steuern | Setzt den Zauber Besessenheit voraus, wie bei jeder Kreatur. Der Lord ist nativ etwas stärker als eine Kreatur gleicher Stufe. |
| Levellänge | Normal ohne Zeitlimit, mit allen Nebenzielen etwa 20 bis 40 Minuten, starke Variation je Ort. Manche Orte haben Zeitdruck als Nebenziel (z. B. Atlantis: gewinne, bevor das Dungeon überflutet). |
| Bosse | Je Biom und Weltgenerierung verschieden: Karikaturen mythischer Helden (Artus, Beowulf, Herkules), später Götter aus Mythen. Eskalierend. „Gutfried“ war ein Platzhalter. |
| Gefallene Helden | Können bekehrt oder korrumpiert statt nur besiegt werden. |
| Seltenheit | common, uncommon, rare, epic, legendary. „In die Vault transferieren“ ist legendary, zusammen mit etwa einem Dutzend weiterer legendärer Artefakte. |
| Vault, Aufbau | Einfache Liste, nach Typ sortiert. |
| Gebäude in der Welt | Platzhalter für Gebäude, die der Spieler in der Welt findet (die „mythische Zwergenschmelze“ ist ein Platzhalter). |
| Sprache im Code | Code, Syntax und Kommentare einheitlich auf Englisch. |
| Skalierung | Manche Elemente skalieren ohne Obergrenze, ein Run soll bis NG+ 900 und weiter möglich sein. |
| Imp-Größe | Imps werden kleiner gezeichnet (etwa 60 %), alle anderen Kreaturen im jetzigen Maßstab (16×16 Pixel, zweifach vergrößert, füllt eine Kachel). |
| Optik-Vorbild | Texturpakete wie bei Minecraft: Blockgelände mit eigenen 16×16-Texturen und einfachen Kanten. |
| Eroberter Boden | Soll prunkvoller aussehen als neutraler Boden: Steinplatten mit Einlagen, Fackeln an den Wänden, später Teppiche und Verzierungen. Neutraler Boden bleibt schlicht. |
| Raum-Flair | Jeder Raum hat eigenen Boden und eigene Wände: Thronsaal mit Teppich und Bannern, Bibliothek mit Dielen und Bücherregalen, Schlafsaal mit Teppich und Vorhängen, Lager mit Kisten, Hühnerfarm mit Stroh, Arena mit Sand, Schmelze und Schmiede mit verrußtem Stein und Glut. Die Wände richten sich nach dem Raum, an den sie grenzen. |
| Echte 3D-Objekte | Vorgemerkt für später: Blockobjekte als echte 3D-Modelle statt Sprites, zum Beispiel Bücherregale, Betten, Thron, Amboss und Brennofen, Kisten, Heuballen, Türen, Fackelhalter, Arena-Podeste. Sprites bleiben der Standard für Kreaturen und Kleinkram. |
| Level-Erzeugung | Vollständig prozedural mit wiederkehrenden Elementen, die der Ortstyp bestimmt (Elfenwald: Wurzeln, Zwergenzivilisation: Zwergenbauwerke). |

## 10. Offene Fragen

Ohne Antwort gilt der Vorschlag in Klammern.

1. **Skillpunkte im Dungeon:** Wie werden Punkte aufgeteilt: nur zwischen Dungeon Lord und Dungeon, oder wachsen beide immer? Wie fein: allgemein (alle Kreaturen) oder sehr granular („ich skille nur auf Skelette“)? *(Noch kein Vorschlag: Du überlegst weiter.)*
2. **Finale:** Ist das Finale ein einzelnes Level mit dem Boss in der Hauptstadt? *(Vorschlag: ja.)*
3. **Biome und Bosse:** Welche Biome und welche Bosse gibt es? *(Vorschlag: Für Stufe 2 reichen zwei Biome mit je einem Boss.)*
4. **Bekehren und Korrumpieren:** Welche Regeln gelten (Dauer, Chance, Kosten), und was ist das Ergebnis? *(Vorschlag: Arbeit im Gefängnis, das Ergebnis ist eine Kreatur des Spielers mit eigener Palette und einem Perk „korrumpiert“.)*
5. **Lebenspool der Bewusstlosen:** Gilt der eigene Lebenspool im bewusstlosen Zustand nur für den Lord oder für alle Kreaturen? *(Vorschlag: für alle, damit die Regel überall gleich ist. godhand.md, Teil 25, würde dann angepasst.)*
6. **Figurengröße im Bild:** *(Entschieden, siehe Tabelle: nur Imps werden kleiner gezeichnet, alle anderen Kreaturen behalten den jetzigen Maßstab. Wie mehrere Figuren auf einem Feld aussehen, ist offen. Vorschlag: leicht versetzt zeichnen, ohne zu verkleinern.)*

## Der Zug der Guten (Stufe 1 gebaut: Bericht, Alarm, Boten, Armeen; legendäre Helden offen)
Die Oberwelt ist wirklich rundenbasiert: Spieler zieht und spielt das Level, danach ziehen die Guten, und der Spieler sieht auf der Karte, was passiert ist.
- Alarm: Nachbarn einer frisch eroberten Region würfeln, ob sie alarmiert werden (Würfel, sichtbar im Bericht). Wirkung je nach Regionsart: Hilferuf, Befestigen, Vorrat anlegen, Späher ausschicken.
- Hilferuf: ein Bote wandert pro Runde zur nächsten Festung. Dort entsteht eine Armee, die zur rufenden Region marschiert oder den Spieler jagt. Die Armee ist eine Figur auf der Karte (sichtbar, wenn bekannt), Begegnung heißt Level mit starkem Pool, Ausweichen oder Abfangen ist möglich.
- Legendäre Helden (Oberon, Artus, Alberich) hören vom Spieler: größere Folgen (Boss kommt als Armee zu einem, Pforten werden verstärkt).
- Rundenbericht beim Zurückkehren: was ist passiert (wer wurde alarmiert, wo marschiert wer).


## Banner und Angriff *(Nutzer, November 2026: „ein Zauber: man zahlt etwas Gold, platziert ein Banner als Sammelpunkt; Kreaturen, die kämpfen wollen, laufen hin und greifen alles auf ihrem Weg an; ein Banner im feindlichen Thronraum ist der finale Angriff“)*
- **Banner** (Zauber, 200 Gold): auf gesehenen, freien Boden. Eine Seite hat einen Banner; neu gesetzt wandert er, ein Klick auf ihn holt ihn ein. Kreaturen, die kämpfen wollen (kämpfen können, kein Arbeiter, Moral ab 45, nicht verhungert oder erschöpft, nicht an einen Wachposten gebunden; nicht der Dungeon Lord, er hält den Thron), lassen alles liegen und laufen hin; was ihnen unterwegs begegnet, greifen sie an (der Kampf geht vor). Am Banner sammeln sie sich. Im Weltportal ist er der letzte Angriff.
- **Die Gegner benutzen denselben Banner** (Besessenheits-Prinzip): Standardmäßig schicken sie **keine Wellen mehr**. Rekruten warten am Portal, trainieren und essen aus dem Vorrat. Ist die Kaserne voll und die Geduld des Profils um, oder der Pool erschöpft, pflanzt die Burg ihren Banner in den Thronsaal des Spielers und die ganze Besatzung marschiert. Ist der Angriff zurückgeschlagen, holen sie ihn ein und sammeln neu. Hunger treibt die ganze Besatzung früher hinaus (wer ihre Vorratskammer zerstört, erzwingt einen verfrühten Angriff), nicht mehr Einzelne.
- **Gleiche Regeln für die KI** *(Nutzer: „Banner nur dort, wo sie schon erkundet haben“)*: Die Guten haben ihren eigenen Nebel (`seenGood`: ihre Einheiten sehen 3 Felder, ihr Boden 2, das Portal). Ihr Banner geht nur auf Boden, den sie gesehen haben: in den Thronsaal des Spielers erst, wenn sie ihn kennen, sonst an den nächsten bekannten Rand seines Gebiets; halten sie dort eine Weile, rückt der Banner zum tiefsten bekannten Boden vor, bis der Thronsaal gefunden ist. Kennen sie nichts vom Spieler, schickt die Burg bei voller Kaserne einen Späher, der sich ins Unbekannte gräbt. Helden marschieren zum Banner, nicht mehr zu einem Thronsaal, den sie nie gesehen haben; ohne Banner kehren sie auf ihren Posten zurück. Wellen-Profile (Oberon, große und riesige Streitmacht) schicken Späher sofort und pflanzen den Banner, sobald sie ein Ziel kennen und ihre nächste Welle steht: so viele Helden, wie der Pool für diese Welle vorsieht (der „Nachschub“), höchstens so viele, wie die Kaserne fasst *(Stufe 1.3, Dezember 2026: vorher zog jeder Rekrut allein los, siehe `docs/level-balancing.md`)*.
- Wellen bleiben ein Merkmal einzelner Orte (`waves`: Oberons Hyperaggression, die große und die riesige Streitmacht); das Verhalten nach Region kommt später.
- **Arbeiter** (Imps und die Handwerker der Gegner) kämpfen nur gegen die Arbeiter der anderen Seite und fliehen vor allen anderen; Berserk hebt das auf.
- **Gold der Gegner** *(Nutzer: „alle Fraktionen rivalisieren um Ressourcen und Territorium, natürliche Expansion lässt sie aufeinandertreffen“)*: Die Burg hat eigenes Gold (Start 4 plus Nachschub). Räume kosten wie beim Spieler eine Einheit pro Feld, ein Rekrut eine Einheit (dazu Nahrung). Ihre Handwerker tragen lose Goldhaufen außerhalb des Spielergebiets heim und graben die nächste Goldader, die ihre Seite gesehen hat; das Gold geht ans Portal. Hat die Burg ihren Vorrat (20) und kennt keine Ader mehr, erkunden die Handwerker das Unbekannte. Arbeiter beider Seiten treffen so an den Adern aufeinander.
- Offen: Balance (Kopfgeld, Startgold, Vorrat), Gegner verstärken eigene Wände, mehrere Fraktionen auf einer Karte.

## Höhlen spüren *(Nutzer, November 2026: „Imps sind erfahrene Gräber, die merken, wenn sie sich auf einen Hohlraum zugraben“)*
- Unentdeckte Höhlen sehen aus wie Fels, auch ihr Wasser (vorher sah man Höhlenwasser durch die Wand, sobald der Nebel dort aufhellte). Markierungen und Klicks auf getarnte Höhlenfelder verhalten sich wie auf Fels, auch in 3D (vorher verriet eine Lücke in den Markierungen die Höhle).
- Steht ein Imp vor der letzten Wand zu einer unentdeckten Höhle, hört er den Hohlraum und gräbt nicht weiter: Alle Markierungen entlang dieser Höhle verschwinden, eine Meldung sagt es. Markiert der Spieler die Stelle erneut, bricht der Imp durch (`breakIn`). Wer durchbricht, bekommt „Höhle entdeckt“ (mit Wasser oder ohne), die ganze Höhle wird sichtbar.
- Vorbild ist das Graben auf eine Wasserader zu; die Höhle bleibt dabei verborgen, nur dass dort etwas ist, wird verraten.

## Agenten-Modus *(Nutzer, November 2026: „können wir MCP, oder so etwas wie MCP, ins Spiel einbauen?“)*
- Anlass: drei Spieltester-Agenten haben das erste Level über Screenshots und Klicks gespielt (Berichte in `docs/playtests/`); das Zeichnen ohne Grafikkarte hat die Maschine überlastet, und Fehler ließen sich nicht nachspielen.
- `agent.js`: Mit `?agent` in der Adresse bietet das Spiel `window.DLAgent`. Der Agent sieht, was ein Spieler sieht, als Text (`look`: Werte, Ziel, neue Meldungen, eigene Wesen, Helden nur im Licht, die Karte nur so weit gesehen, die sichtbaren Knöpfe), und handelt wie ein Spieler (`press` nach Beschriftung, `place` auf der Weltkarte, `tile`/`drag` auf Feldern, `key`): alles läuft durch dieselben Maus- und Tastatur-Wege. Fehlt einem Agenten eine Möglichkeit, fehlt sie dem Spieler auch (Besessenheits-Prinzip).
- Zeit läuft nur mit `step(n)`, gezeichnet wird nur auf Wunsch (`draw`). Der Zufall kommt im Modus aus einem Seed, jede Aktion wird mitgeschrieben: `history()` und `replay()` spielen einen Lauf bis zum selben Stand nach (Fehler werden reproduzierbar).
- `tools/agent-mcp.js`: dasselbe als MCP-Server (mehrere Tester, je ein eigenes Spiel), lokal oder gegen die veröffentlichte Seite.

## Notiz: Kreaturen bleiben im Eroberungsmodus von Level zu Level (Idee, noch nicht gebaut)
*Ausgearbeitet in `docs/kampagne.md` (Entwurf vom 5.12.2026): die Wildnis jeder Region, das Gefolge, die Reserve und der Ruf.*
- Kreaturen sind **persistent**: Wer überlebt, kommt in die nächste Region mit (Stufe, Ausrüstung, Fähigkeiten, Narben). Ein Skelett namens Kevin, das sechs Karten dabei war, kann im Finale gegen Oberon den entscheidenden Schlag tun, bevor es fällt. Das nimmt dem Spiel das Roguelike-Gefühl "alles beginnt neu" und gibt ihm einen eigenen Charakter (Bindung, Verlust zählt).
- **Der Balancing-Hebel**: Jede Region hat nur eine **begrenzte Zahl köderbarer Kreaturen**. Der Spieler muss herausfinden, welche es gibt, indem er die passenden Köder (Mechanismen für Hunger, Neugier, Schlaf, Gold, Leichen und so weiter) baut und einsetzt. Wer die richtigen Köder findet, bekommt starke Kreaturen für die ganze Kampagne; wer nicht, spielt mit dem, was er hat.
- Folgen, die man mitdenken muss: Verluste müssen spürbar, aber nicht lähmend sein (Ohnmacht statt Tod ist schon da); die Gegner skalieren mit der Region, nicht mit dem Kader; ein Kader-Limit und das Vault (Stasis) bleiben der Ausgleich nach oben; Ludus-Kämpfer können später in die Kampagne wechseln (siehe `ludus.md`).
