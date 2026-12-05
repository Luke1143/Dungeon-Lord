# Klassen, Attribute, Fähigkeiten — Entwurf zum Besprechen

**Stand:**
- Am 4.12.2026 neu gefasst aus den rohen Notizen des Nutzers („erst einmal Ideen gesponnen“), mit Vorschlägen von Claude.
- Am 5.12.2026 nach seinen Antworten überarbeitet: kein Sperren, drei Stufen von Klassen, Aufstiege statt Klassen für Lich und Dämon, Mindestwerte für Ausrüstung.
- Am 5.12.2026 die Begriffe vereinheitlicht (Nutzer: „damit es keine Verwechslungen mehr gibt“): Rasse statt Spezies, Attribute statt Werte. Der veraltete Anhang mit dem Bestand vom 26.11.2026 ist durch `docs/kreaturen.md` ersetzt.

**Nichts davon ist im Spiel.** Der Entwurf vom 26.11.2026 ist darin aufgegangen. Was es heute gibt, steht in `docs/kreaturen.md` (Arten, Rassen, Klassen, Kampfwerte und Attribute) und `docs/faehigkeiten.md`.

**Begriffe** (erklärt in `docs/kreaturen.md`):
- Die **Attribute** sind Stärke (STR), Geschick (DEX), Intelligenz (INT) und Weisheit (WIS). Wo hier Stärke oder Geschick steht, ist immer das Attribut gemeint, nicht der Kampfwert gleichen Namens, mit dem das Spiel heute rechnet.
- Eine **Rasse** ist, was eine Kreatur von Geburt ist (frühere Fassungen sagten „Spezies“), eine **Klasse**, was sie gelernt hat. Eine **Art** ist jede Sorte Kreatur, die das Spiel kennt, Bestien eingeschlossen.
- **Mindestwerte** sind die Attribute, die ein Gegenstand mindestens verlangt (4.7).

## Die Leitlinien des Nutzers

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

## Kurzfassung des Vorschlags

- **Vier Attribute, zwei Gegensätze** (deine Paare): Stärke gegen Intelligenz (Muskel gegen Kopf), Geschick gegen Weisheit (Hast gegen Ruhe). Gegensätze sperren nichts. Wer ein Attribut zu seiner Klasse macht, übt den Gegensatz langsamer. Die Natur der Rasse wirkt genauso.
- **Drei Stufen:**
  - **Stufe 1, Grundklasse:** Krieger (STR), Jäger (DEX), Gelehrter (INT) und Mönch (WIS). Nur diese vier werden gelernt.
  - **Stufe 2, Spezialisierung:** zwei Klassen ohne Gegensatz. Das ergibt acht Namen: Barbar, Waffenmeister, Paladin, Scharfschütze, Schurke, Alchemist, Zauberer und Priester.
  - **Stufe 3, Vereinigung:** drei Klassen, die einen Gegensatz vereinen. Das ergibt acht Endgame-Klassen: Runenkrieger, Kriegsmagier, Assassine, Kleriker, Kampfmönch, Rattenfänger, Druide und Gaukler.
- **Von selbst und mit Absicht:** Die Klasse folgt dem, was eine Kreatur am meisten übt. Ein Ork wird von selbst Krieger und Barbar. Ein Kleriker aus einem Ork braucht einen Spieler, der ihn lange in Bibliothek und Tempel schickt, gegen seine Natur.
- **Aufstiege:** Die Dämonenbrut wird auf einer Stufe zum Dämon (ihre passive Fähigkeit). Der Lich ist der Traum jedes Zauberers: über den Tod, den Vampir und das Necronomicon, auf mehreren Wegen.
- **Mindestwerte** für Waffen, Rüstungen und Bücher: Der Zweihänder braucht Stärke, der mystische Bogen Geschick, die Zauberrobe Intelligenz.
- **Zauber** brauchen das Attribut ihrer Schule: Weisheit für Heilung, Segen und Flüche, Intelligenz für Feuer, Teleport und Beschwören. Die Plätze kommen aus den Klassen.
- **Untote** sind erstarrt: Attribute und Klasse stammen aus ihrem früheren Leben, durch Tun lernen sie nichts.
- **Bestien** steigen in Stufen, jede hebt ihre Attribute.
- **Legendäre** folgen den Regeln zweier Arten zugleich.

## 1. Die vier Attribute

| Attribut | im Kampf | bei der Arbeit (schneller, besser) | Aussehen (Nutzer) |
|---|---|---|---|
| **Stärke** (STR) | Nahkampfschaden, ein Teil des Lebens, Tragen | Graben, Schmieden, Schmelzen, Schleppen | größere Muskeln, Körper und Arme |
| **Geschick** (DEX) | Treffen, Ausweichen, Schlagtempo, Fernkampf | Hühnerfarm, Taverne, Handwerk, Fallen | längere Beine, Flügel |
| **Intelligenz** (INT) | Schaden arkaner Zauber (Feuer, Blitz) | Forschen, Schreiben, Lesen, Labor | größerer Kopf |
| **Weisheit** (WIS) | Heilung, Segen, Flüche; Widerstand gegen Fluch, Lähmung, Verzauberung und Furcht; Moral | Beten, Bestatten, Bekehren, Wachen | größere Hauer, Hörner, längere Haare |

Zu deiner Frage, ob das so passt: fast. Ich würde drei Dinge verschieben:

- **Intelligenz bekommt mehr.** Sie beschleunigt Forschen und die Arbeit im Labor, und arkane Zauber setzen sie voraus (Abschnitt 4.6). Sonst wäre sie nur ein Faktor auf den Zauberschaden. Ein Gelehrter hätte dann außerhalb des Kampfes nichts von ihr.
- **Tempo:** DEX beschleunigt den Schlag, nicht das Laufen. Das Laufen bleibt Sache der Rasse, sonst wäre DEX das stärkste Attribut.
- **Leben** kommt vor allem aus der Rasse und den Klassen, STR gibt nur einen Teil dazu. Die Verteidigung bleibt bei Rasse und Rüstung.

Die Figuren haben diese vier Regler schon: `klug`, `stark`, `flink` und `wild` in `svg-rig.js`. Sie würden dann an INT, STR, DEX und WIS hängen.

**Die Gegensätze** sind deine Paare: Stärke ↔ Intelligenz und Geschick ↔ Weisheit. Sie sperren nichts *(Nutzer, 5.12.2026)*, sie machen den Weg teuer:

- Jede Klasse eines Attributs übt dessen Gegensatz langsamer. Ein Krieger übt Intelligenz mit halber Geschwindigkeit, ein Barbar (zweimal Krieger) mit einem Viertel.
- Die Natur der Rasse wirkt genauso (Abschnitt 4.5): Ein Ork übt Stärke schneller und Intelligenz langsamer.
- Wer einen Gegensatz trotzdem vereint, bekommt die stärksten Klassen (Stufe 3, Abschnitt 4.4).

## 2. Lernen durch Tun

- **Jede Handlung übt ein Attribut**, jeder Schwung gibt einen Punkt Übung. Im Code ist das eine Spalte in der Tabelle der Rezepte (`RECIPES`). Eine neue Arbeit ist eine neue Zeile mit ihrem Attribut.
- **Ein Attribut steigt um eins**, wenn seine Übung eine Schwelle erreicht. Die Schwelle wächst mit dem Attribut: Je höher es ist, desto langsamer steigt es.
- **Klassen und Natur beschleunigen das Lernen** (deine Frage: ja). Jede Klasse übt ihr Attribut schneller und den Gegensatz langsamer. Ein Beispiel: Ein Krieger übt Stärke um 50 % schneller und Intelligenz um 50 % langsamer. Ein Barbar, also zweimal Krieger, übt Stärke doppelt so schnell und Intelligenz viermal so langsam. Die Natur der Rasse kommt dazu. Die Zahlen messen wir.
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

## 3. Die Räume und ihre Attribute

| Raum | übt | Raum | übt |
|---|---|---|---|
| Schmiede | STR | Bibliothek | INT |
| Schmelze | STR | Labor (später, Abschnitt 11) | INT |
| Lager (Schleppen) | STR | Tempel | WIS |
| Trainingskammer | STR an der Puppe, DEX an der Zielscheibe | Friedhof | WIS |
| Arena | STR oder DEX, je nach Waffe | Gefängnis (Bekehren) | WIS |
| Hühnerfarm | DEX | Wachposten | WIS |
| Taverne | DEX | Schlafsaal, Badehaus, Rüstkammer | keinen (erholen, ausrüsten) |
| Handwerkskammer | DEX | | |

Intelligenz hat die wenigsten Räume. Das Labor aus deiner Raumliste wird ihr zweiter; die Einzelheiten arbeiten wir später zusammen aus (deine Antwort auf Frage 7).

## 4. Klassen (Horde und Helden)

### 4.1 Wie eine Kreatur eine Klasse lernt

- **Erfahrung:** Alle Übung zusammen ist die Erfahrung. Erreicht sie die Schwelle, lernt die Kreatur eine Klasse. Es ist die Grundklasse des Attributs, das sie seit ihrer letzten Klasse am meisten geübt hat.
- **Jede Klasse ist eine Stufe.** Sie bringt:
  - +1 auf alle vier Attribute und mehr Leben (deine „Erhöhung aller Grundwerte“),
  - einen neuen Zauberplatz,
  - den nächsten Zauber ihrer Liste.

  Die nächste Klasse kostet doppelt so viel Erfahrung.
- **Eine Klasse zieht ihre Kreatur zu ihrer Arbeit.** Sie bekommt einen kleinen Bonus in der Abwägung der Wünsche, ein Krieger geht also lieber in die Schmiede. Das verstärkt die Spezialisierung, und der Spieler sieht es.
- **Der Spieler lenkt** über die Arbeit, denn die Räume sind die Vorarbeiter. Er lenkt auch durch Besessenheit: Was er mit der Kreatur tut, übt sie. Die Kreatur entscheidet nach der Regel, ohne Fenster und ohne Zufall. Der Inspektor zeigt, wohin es geht („wird Krieger, 80 %“).

### 4.2 Die drei Stufen

| Stufe | Klassen | Namen | wie man hinkommt |
|---|---|---|---|
| 1 Grundklasse | eine | Krieger, Jäger, Gelehrter, Mönch | von selbst |
| 2 Spezialisierung | zwei, ohne Gegensatz | acht Namen (4.3) | meist von selbst: Die Natur der Rasse und die Räume, die sie mag, führen sie hin |
| 3 Vereinigung | drei, die einen Gegensatz vereinen | acht Endgame-Klassen (4.4) | mit Absicht: Der Spieler schickt die Kreatur an Arbeit gegen ihre Natur, lange |

- **Ab der vierten Klasse** vertieft jede weitere nur: höhere Ränge der Zauberlisten, höhere Attribute. Der Name bleibt.
- **Wer beide Gegensätze vereint** (alle vier Attribute), könnte später eine eigene Krönung bekommen. Das heben wir uns auf, bis wir sehen, wie weit Kreaturen in einem Lauf kommen.

### 4.3 Stufe 1 und 2: die vier Grundklassen und ihre Namen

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

### 4.4 Stufe 3: die Vereinigung der Gegenpole

Eine Kreatur, deren drei Klassen einen Gegensatz vereinen, wird eine Endgame-Klasse. Der Name hängt nur davon ab, welche drei Attribute es sind, nicht von der Reihenfolge. Damit gibt es genau acht:

| Name | Attribute | zum Beispiel aus | Rolle | eigener Zauber (Vorschlag) |
|---|---|---|---|---|
| **Runenkrieger** | STR STR INT | Barbar + Gelehrter | Waffen mit eingeritzter Macht: Jeder Hieb trifft auch mit Magie | Runenklinge |
| **Kriegsmagier** | STR INT INT | Alchemist + Krieger | zaubert mitten im Getümmel, im Panzer | Donnerschlag (trifft alle Angrenzenden und wirft sie zurück) |
| **Assassine** | STR DEX INT | Schurke + Krieger, Waffenmeister + Gelehrter | tötet aus dem Schatten, mit Gift | Meucheln (ein Schlag aus dem Verborgenen, vielfacher Schaden) |
| **Kleriker** | STR INT WIS | Paladin + Gelehrter, Zauberer + Krieger | Kämpfer, Heiler und Gelehrter zugleich (deine Liste: WIS + INT + STR) | Bannen (hebt Flüche und Segen auf) |
| **Kampfmönch** | DEX DEX WIS | Scharfschütze + Mönch | ein Streich folgt dem anderen, weicht allem aus (deine Liste) | Wirbel (viele schnelle Schläge) |
| **Rattenfänger** | DEX WIS WIS | Priester + Jäger | lockt und lenkt Bestien mit seiner Flöte: der Spielmann des Dungeons | Locken (eine wilde Bestie schließt sich an) |
| **Druide** | STR DEX WIS | Paladin + Jäger, Waffenmeister + Mönch | Wurzeln, Moos und Pilze der Tiefe, ruft Bestien (deine Liste: WIS + STR + DEX) | Dornen (heute bei Elf und Dryade) |
| **Gaukler** | DEX INT WIS | Zauberer + Jäger, Schurke + Mönch | Trugbilder und Taschenspiele | Trugbild (ein Doppelgänger zieht die Gegner auf sich) |

**Was Stufe 3 kostet** (Aufwand und Risiko statt Sperren, Leitlinie 12):

- **Aufwand:**
  - Die dritte Klasse kostet viermal so viel Erfahrung wie die erste.
  - Der Gegensatz wird langsam geübt, bei einem Barbar mit einem Viertel, bei einem Ork noch langsamer.
  - Ein Ork braucht also lange in der Bibliothek, bis er Runenkrieger wird.
- **Risiko:**
  - **Arbeit gegen die eigene Natur macht unzufrieden** (die Vorlieben, `docs/vorlieben.md`: Orks hassen Schreibkram). Wer zu lange unglücklich ist, verlässt das Dungeon. Der Spieler muss ihn bei Laune halten: Lohn, Taverne, sein Lieblingsraum.
  - **Die Klasse folgt der meisten Übung.** Muss die Kreatur zwischendurch viel kämpfen, lernt sie womöglich eine andere Klasse als geplant, und die Mühe ist verloren.
  - **Solange sie übt, fehlt sie** im Kampf und an ihrer eigentlichen Arbeit.
- **Von selbst** entsteht Stufe 3 selten, aber es kommt vor: Eine Kreatur mit Vorlieben auf beiden Seiten (ein Dunkelelf, der die Bibliothek und die Arena liebt) kann ohne Zutun dahin finden. Das ist die Überraschung in der Ameisenfarm.

### 4.5 Die Natur der Rasse

Jede Rasse der Horde hat eine Natur: ein Attribut, das sie schneller übt, und dessen Gegensatz, den sie langsamer übt (ein Vorschlag: um die Hälfte). Dazu ziehen ihre Vorlieben sie in die passenden Räume. So entsteht der Ork-Krieger von selbst, wie du es beschreibst.

| Rasse | übt schneller | übt langsamer | wird von selbst meist |
|---|---|---|---|
| Ork | STR | INT | Krieger, Barbar |
| Troll | STR | INT | Krieger, Barbar |
| Goblin | DEX | WIS | Jäger, Scharfschütze, Schurke |
| Dunkelelf | INT | STR | Gelehrter, Schurke, Zauberer |
| Succubus | WIS | DEX | Mönch, Priester, Zauberer |
| Mensch | nichts | nichts | alles; der beste für Mischungen und für Stufe 3 |

Der Mensch hat keine Natur. Er ist darum nie der Beste auf einem geraden Weg, aber der leichteste Weg zu den Endgame-Klassen.

### 4.6 Zauber

- **Zauberlisten:** Jede Grundklasse hat eine Zauberliste in Rängen. Rang 1 kommt mit der ersten Klasse dieser Art, Rang 2 mit der zweiten, Rang 3 mit der dritten. So gibt es mächtige Zauber nur für mächtige Klassen. Jeder Name hat zusätzlich einen eigenen Zauber (Tabellen in 4.3 und 4.4).
- **Ein Zauber braucht das Attribut seiner Schule** *(entschieden, Frage 4)*:
  - Weisheit für Heilung, Segen, Wecken, Flüche, Lähmen und Verzaubern,
  - Intelligenz für Feuerball, Teleport und Beschwören,
  - Stärke oder Geschick für Kampftechniken.

  So hängt die Art der Zauber an Klasse und Weisheit, wie du es willst, und Intelligenz hat ihre eigenen.
- **Plätze:** Jede Klasse bringt einen, nur Klassen bringen Plätze *(entschieden, Frage 4)*. Weisheit gibt keine: Sie hat schon Heilung, Flüche, Widerstand und Moral. Kämen Plätze dazu, wollte jede Kreatur vor allem Weisheit.
- **Bücher** brauchen Mindestwerte statt einer Klasse (4.7). Ein Krieger mit genug Intelligenz kann also ein Feuerball-Buch lesen; er braucht nur einen freien Platz.
- **Die angeborenen Fähigkeiten** der Rasse, eine aktive und eine passive, brauchen keinen Platz.

Eine erste Ordnung der Fähigkeiten, die es heute gibt:

| Grundklasse | Rang 1 | Rang 2 | Rang 3 |
|---|---|---|---|
| Krieger | Rundumhieb | Wutschrei | Mauerbruch |
| Jäger | Ausfallschritt | Eile | gezielter Schuss (neu) |
| Gelehrter | Feuerball | Teleport | Beschwören |
| Mönch | Heilung | Segen | Lähmen |

Den Rassen und Bestien bleiben als angeborene Fähigkeiten, was der Körper kann: Atem (Drache, Dämon), Schwarm (Fliege), Heulen (Höllenhund), Selbstzerstörung (Dämonenbrut), Verzehren (Ghul, Zombie), Verzaubern (Succubus, Vampir), Sturzflug (Greif), Dornen (Dryade, Elf), Wiedergeburt (Phönix).

### 4.7 Mindestwerte: Attribute als Voraussetzung

Dein Hebel dafür, dass ein Zauberer Roben trägt und ein Krieger Platten *(Nutzer, 5.12.2026)*. Jede Waffe, jede Rüstung und jedes Buch hat Mindestwerte:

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
- **Unter dem Mindestwert** kann man es trotzdem tragen, aber schlecht: Je fehlendem Punkt sinken Treffen und Tempo. Der Spieler kann es also erzwingen, mit Risiko *(entschieden, 11.13)*.

### 4.8 Gestrichen, zurückgeholt, und warum

Deine Antwort auf Frage 3 war „deine Entscheidung“. Mit den drei Stufen passt deine alte Liste plötzlich genau: Kleriker, Druide, Spielmann und Kampfmönch vereinen alle einen Gegensatz. Darum:

- **Zurück als Stufe 3:** Kleriker (WIS + INT + STR), Druide (WIS + STR + DEX) und Kampfmönch (DEX + WIS).
- **Der Spielmann** (WIS + DEX) wird der **Rattenfänger**: dieselben Attribute, aber der Spielmann des Dungeons, der Bestien lockt, statt in der Taverne zu singen.
- **„Priest = INT“** aus deiner ersten Liste: Ich nehme an, das ist der Gelehrte. Der Priester ist hier reine Weisheit.
- **Ritter, Bogenschütze, Dieb, Waldläufer, Warlock, Dunkler Ritter, Dunkler Priester und Schamane** sind keine eigenen Klassen mehr. Sie werden Namen (je nach Seite) oder Voreinstellungen der Helden.

## 5. Untote

*Entschieden (Frage 5): ja.* Dein Gedanke war, dass ihre Attribute starr sind und aus dem früheren Leben kommen. Darum sind sie **„erstarrt“**:

- **Sie erben ihr früheres Leben.** Ein Untoter, der aus einer Leiche aufsteht, bekommt die Attribute und die erste Klasse des Toten, etwas schwächer.
  - Ein Skelett aus einem Ritter ist ein starker Krieger, eines aus einem Goblin ist schwach.
  - Ein mächtiger Magier steht als Vampir auf (Abschnitt 8.2).
  - Damit werden Leichen wertvoll: Wen man begräbt oder liegen lässt, bestimmt, wer aufsteht.
  - Die Leiche merkt sich dafür, wer sie war. Heute merkt sie sich schon Art und Stufe.
- **Sie lernen nicht durch Tun.** Ihre Attribute sind starr.
  - Wer keine Klasse mitbringt, etwa eine Bestie, lernt genau eine und danach nichts mehr. Das gilt auch für Untote, die nicht aus einer Leiche kommen (Banshee, Geist): Sie haben die Attribute ihrer Rasse.
  - Sie wachsen nur langsam und gleichmäßig, wie in deinem Entwurf. Was sie wachsen lässt, ist der Tod um sie herum: jeder Tod in ihrer Nähe, jede verzehrte Leiche.
- **Keine Furcht, keine Heilung.** Sie fliehen nie und sind immun gegen Verzauberung und Furcht. Dafür heilen sie nicht von selbst, sondern nur auf dem Friedhof, durch Verzehren oder durch die Hand des Lords.

Einiges davon gibt es heute schon:
- Skelette stehen aus alten Leichen auf, Ghule aus Gräbern.
- Untote schlafen und essen nicht.
- Untote heilen auf dem Friedhof.

## 6. Bestien

*Entschieden (Frage 6):*

- **Stufen:** keine Klasse. Sie steigen in Stufen, sobald die Summe ihrer Übung eine Schwelle erreicht, und jede Stufe hebt alle Attribute. Vorerst wachsen sie nur so.
- **Größere Formen** gibt es vorerst nur auf dem Papier *(Nutzer, 5.12.2026)*: An festen Stufen könnte eine Bestie eine Größenklasse wachsen, mit neuem Merkmal im Aussehen und stärkerer angeborener Fähigkeit. Beispiele: Der Höllenhund bekommt einen zweiten Kopf, die Spinne wird zur Riesenspinne, der Käfer zum Panzerkäfer.
- **Rudel:** Bestien derselben Art machen einander in der Nähe stärker, etwa Höllenhunde, Fliegen und Brut. Bestien sind dann viele Schwache statt weniger Starker.
- **Die Dämonenbrut** ist die Ausnahme: Sie steigt zum Dämon auf. Das ist ihre passive Fähigkeit, kein Wachstum (Abschnitt 8.1).

Lohn wollen Bestien schon heute keinen, nur Futter und ihr Revier. Bezahlt werden nur die Humanoiden.

## 7. Legendäre: zwei Arten in einer

| Legendär | Arten | was das heißt |
|---|---|---|
| Lich | Horde + Untot | Lernt Klassen und hat viele Plätze (Horde). Seine Attribute wachsen aber nur langsam und gleichmäßig, er kennt keine Furcht und heilt nicht von selbst (Untot). Der Weg dorthin ist ein Aufstieg, keine Klasse (8.2). |
| Drache | Bestie + Horde | Steigt in Stufen (Bestie), lernt dazu Klassen und Plätze (Horde). |
| Vampir | Horde + Untot | Ein mächtiger Magier, der untot wurde (8.2). Wie der Lich, dazu heilt er sich an jedem Biss. |
| Werwolf | Horde + Bestie | Lernt Klassen (Mensch) und ist im Rudel stärker (Wolf). |
| Korrumpierter Held | Held + Horde | Behält seine Klassen, der Name wechselt auf die böse Seite: Paladin → Dunkler Ritter, Priester → Dunkler Priester, Zauberer → Warlock. |

## 8. Aufstiege: Spielmechanik, keine Klassen

Dein Wunsch: Aufstiege nicht an Klassen koppeln, sondern als Easter Eggs und eigene Wege. Und die Ameisenfarm soll bleiben: Das meiste davon soll von selbst geschehen können, wenn der Spieler nur zuschaut.

### 8.1 Die Dämonenbrut wird zum Dämon

- **Höllenreife** ist die angeborene passive Fähigkeit der Dämonenbrut. Sie ersetzt das heutige „kommt im Rudel“.
- Erreicht die Brut **Stufe 5** *(entschieden, 11.14; danach messen)*, wird sie zum **Dämon**. Sie bekommt die Rasse und die Attribute des Dämons, Name und Erfahrung bleiben.
- **Das ist der Hauptweg zu Dämonen** *(Nutzer)*. Heute kommen Dämonen über einen Köder; der fällt dann weg oder wird selten.
- **Von selbst:** Brut, die kämpft und an der Schmelze arbeitet, wächst ohne Zutun heran. Der Spieler kann es beschleunigen, mit Kämpfen und Training.

### 8.2 Der Lich: der Traum jedes Zauberers

„Jeder Zauberer träumt davon, der Mächtigste zu sein; das gipfelt im Lich“ (du). Mein Vorschlag nimmt deine Idee vom Vampir auf. Der Weg ist eine Kette, und jeder Schritt kann von selbst geschehen:

1. **Der Traum:** Der Zauberer (oder Warlock) mit der höchsten Intelligenz im Dungeon bekommt einen Wunsch: Macht über den Tod. Er forscht dann am liebsten in der Bibliothek, an verbotenem Wissen. Es gibt nur **einen Lich je Dungeon** *(entschieden, 11.15)*: Solange er lebt, träumt keiner den Traum.
2. **Der Tod:** Stirbt ein Magier mit hoher Intelligenz und Weisheit, und liegt seine Leiche auf dem Friedhof oder in verfluchtem Land, steht er nicht als Skelett auf, sondern als **Vampir**. Der Vampir ist also ein mächtiger Magier, der untot wurde (deine Vermutung). Das passt zu Abschnitt 5: Untote erben ihr früheres Leben.
3. **Das Buch:** Nur wer gestorben ist, kennt den Tod von innen. Darum kann **nur ein Vampir das Necronomicon schreiben** (deine Frage: ja). Das ist eine lange Arbeit in der Bibliothek und braucht Mindestwerte in Intelligenz und Weisheit.
4. **Der Aufstieg:** Liest der Vampir sein Necronomicon, wird er zum **Lich**.

**Andere Wege zum Buch** (mehrere Wege, wie du es willst):

- **Finden:** in einer verborgenen Kammer, in der verlassenen Bibliothek (`docs/design.md`: „ein verbotenes Totenbuch finden“) oder als Beute eines feindlichen Nekromanten.
- Ein gefundenes Necronomicon kann **jeder Magier lesen, der die Mindestwerte hat**. Ein lebender Magier wird dadurch zum Lich, ohne den Umweg über den Vampir.

**Was der Spieler tun kann** (er muss nicht): die Leiche des toten Magiers auf den Friedhof tragen lassen statt zu den Hühnern; den Vampir in die Bibliothek schicken; nach dem Buch graben.

## 9. Aussehen: was bei welcher Art wächst

Das ist dein offener Punkt „für jede Spezies ausarbeiten“. Hier ein erster Vorschlag, nach deiner Regel: STR für Muskeln, Körper und Arme, DEX für Beine und Flügel, INT für den Kopf, WIS für Hauer, Hörner und Haare. Wo die Art das nicht hat, steht ein Ersatz.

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

## 10. Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen. Die Spielstärke soll gleich bleiben, wo sie sich nicht mit Absicht ändert.

1. **Die vier Attribute** als Zahlen, im Panel und im Aussehen. INT und WIS wirken zunächst noch nicht. Das Spiel spielt gleich (Golden-Läufe).
   - *5.12.2026:* Die Attribute entscheiden danach auch, wer kämpft und wer flieht (`docs/verhalten.md`). Die Attribute je Art hat der Nutzer am 5.12.2026 angenommen (`docs/kreaturen.md`, Abschnitt 2).
2. **Lernen durch Tun:** Übung je Schwung, die Natur der Rasse, die Attribute wirken auf Arbeit und Kampf.
3. **Mindestwerte** für Waffen, Rüstungen und Bücher.
4. **Stufe 1 und 2:** die vier Grundklassen und ihre acht Namen für die Horde, mit Zauberlisten und Plätzen. Die Stufen fallen weg, der Warlock wird ein Name.
5. **Stufe 3:** die acht Endgame-Klassen.
6. **Untote, Bestien und Legendäre;** die Aufstiege (Dämonenbrut, Lich).
7. **Die Helden als Voreinstellungen.**
8. **Später, mit dir zusammen:** das Labor und der Alchemist.

## 11. Entscheidungen und Fragen

### Entschieden am 5.12.2026

1. **Gegensätze:** Stärke–Intelligenz und Geschick–Weisheit, ja. Sie sperren aber nicht, sie kosten Aufwand und bergen Risiko.
2. **Klassen:** vier lernbare Grundklassen, drei Stufen, mehr Mischen und Ausprobieren statt fester Deckel.
3. **Streichungen:** Claude entscheidet. Kleriker, Druide und Kampfmönch kommen als Stufe 3 zurück, der Spielmann wird der Rattenfänger (4.8).
4. **Zauber:** Sie brauchen das Attribut ihrer Schule, die Plätze kommen nur aus Klassen.
5. **Untote:** wie vorgeschlagen.
6. **Bestien:** Stufen heben die Attribute; größere Formen vorerst nur auf dem Papier.
7. **Labor und Alchemist:** ja, aber später; die Einzelheiten arbeiten wir zusammen aus.
8. **Lich und Dämon** sind Aufstiege, keine Klassen. Die Dämonenbrut steigt als ihre passive Fähigkeit zum Dämon auf, das ist der Hauptweg zu Dämonen.
9. **Mindestwerte** für Rüstungen, Waffen und Bücher.

### Entschieden am 5.12.2026, zweite Runde

Deine Antwort: „ja zu allem“.

10. **Stufe 3:** die acht Endgame-Klassen mit ihren Rollen (4.4). Namen und Zauber bleiben Vorschläge, die sich beim Bauen noch ändern dürfen.
11. **Gegensatz als zweite Klasse** (etwa Krieger, dann Gelehrter): Die Kreatur bekommt erst mit der dritten Klasse einen Namen.
12. **Der Weg zum Lich:** beide Wege (8.2). Der Magier stirbt, steht als Vampir auf, schreibt das Necronomicon und wird zum Lich. Oder ein gefundenes Buch macht einen lebenden Magier direkt zum Lich.
13. **Unter dem Mindestwert** trägt man mit Abzug (4.7). Die Kreaturen wählen von selbst nur, was sie tragen können. Der Spieler kann es erzwingen, auf eigenes Risiko.
14. **Höllenreife:** Die Brut wird mit Stufe 5 zum Dämon (8.1). Danach wird gemessen und nachgestellt.
15. **Ein Lich je Dungeon:** Er ist legendär. Solange einer lebt, träumt kein zweiter Magier den Traum (8.2, Schritt 1).

Offene Fragen gibt es zu den Klassen gerade keine. Die nächsten kommen beim Bauen (Abschnitt 10).

---

## Anhang: wo der Bestand von heute steht

Bis zum 5.12.2026 stand hier der Bestand vom 26.11.2026: die Kampfwerte, alle Kreaturen und alle Fähigkeiten. Er war veraltet (er führte zum Beispiel noch die Kitsune und alte Vorschläge für die Rassen) und ist ersetzt:

- **Die Arten** mit Rasse, Klasse, Kampfwerten und Attributen: `docs/kreaturen.md`. Ein Test prüft die Liste gegen den Code (`tests/creature-docs.js`).
- **Die Fähigkeiten,** wer sie hat und ab welcher Stufe: `docs/faehigkeiten.md`, Abschnitte 2 und 3.
- **Die Eigenheit jeder Art** (`SPECIES.passive`): im Code, `game/02-species.js`; im Spiel zeigt sie der Inspektor.
- Der alte Text steht in der Geschichte des Repositorys (git).
