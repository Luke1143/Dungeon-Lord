# Klassen, Werte, Fähigkeiten — Entwurf zum Besprechen

**Stand:** am 4.12.2026 neu gefasst aus den rohen Notizen des Nutzers („erst einmal Ideen gesponnen“), mit Vorschlägen von Claude. **Nichts davon ist im Spiel.** Der Entwurf vom 26.11.2026 ist darin aufgegangen. Seine Bestandsaufnahme steht im Anhang: die Werte, Kreaturen und Fähigkeiten von heute.

## Die Leitlinien des Nutzers

1. **Vier Werte:** Stärke (STR), Geschick (DEX), Intelligenz (INT) und Weisheit (WIS, statt „Wille“). Sie formen das Aussehen.
2. **Lernen durch Tun:** Wer Stärke braucht, übt Stärke. Jede Handlung im Spiel, jeder Schwung, übt einen Wert. Jeder Raum übt seine Werte.
3. **Angeborene Fähigkeiten:** Jede Spezies hat eine aktive und eine passive.
4. **Horde (Humanoide):** Die klassischen Stufen fallen weg, jede Klasse ist eine Stufe. Eine Klasse hebt alle Grundwerte, bringt Zauberplätze und schaltet neue Klassen frei. Andere sperrt sie (Hyperspezialisierung). Jede Klasse macht die nächste exponentiell teurer.
5. **Klassen lassen sich stapeln:** Aus zweien wird eine neue, etwa aus Krieger und Priester der Paladin.
6. **Zauber gehören zu Klassen:** Mächtige Zauber gibt es nur für mächtige Klassen. Welche Art Zauber eine Kreatur lernen kann, hängt von ihrer Klasse und ihrer Weisheit ab.
7. **Untote** lernen eine einzige Klasse. Ihre Werte sind vermutlich starr und kommen aus ihrem früheren Leben (der Nutzer ist sich nicht mehr sicher). Danach wachsen alle Werte gleichmäßig und langsam.
8. **Bestien** lernen keine Klasse. Sie steigen klassisch in Stufen, sobald die Summe ihrer Übung eine Schwelle erreicht. Jede Stufe hebt alle Werte.
9. **Legendäre** verbinden die Vorteile zweier Arten: Lich = Horde + Untot, Drache = Bestie + Horde.
10. **Klassen, die nicht ins Spiel passen,** werden konsequent gestrichen.

## Kurzfassung des Vorschlags

- **Vier Werte, zwei Gegensätze** (deine Paare): Stärke gegen Intelligenz (Muskel gegen Kopf), Geschick gegen Weisheit (Hast gegen Ruhe). Wer einen Wert zu seiner Klasse macht, übt den Gegensatz langsamer und kann dessen Klassen nicht mehr lernen.
- **Vier Klassen zum Lernen:** Krieger (STR), Jäger (DEX), Gelehrter (INT) und Mönch (WIS).
- **Acht Namen für zwei Klassen:** Was eine Kreatur aus zweien davon wird, hat einen eigenen Namen. Das sind Barbar, Waffenmeister, Paladin, Scharfschütze, Schurke, Alchemist, Zauberer und Priester. Der Spieler muss nur vier Dinge verstehen; die Namen erzählen, was daraus geworden ist.
- **Gestrichen:**
  - Kleriker, Druide, Spielmann und Kampfmönch (Gründe in 4.5).
  - Ritter, Bogenschütze, Dieb, Warlock und andere sind keine eigenen Klassen mehr. Sie werden zu Namen oder zu Voreinstellungen der Helden.
- **Zauber** brauchen eine Klasse und den Wert ihrer Schule: Weisheit für Heilung, Segen und Flüche, Intelligenz für Feuer, Teleport und Beschwören. Die Plätze kommen aus den Klassen.
- **Untote** sind erstarrt: Werte und Klasse stammen aus ihrem früheren Leben, durch Tun lernen sie nichts.
- **Bestien** steigen in Stufen und wachsen an festen Stufen in eine größere Form.
- **Legendäre** folgen den Regeln zweier Arten zugleich.

## 1. Die vier Werte

| Wert | im Kampf | bei der Arbeit (schneller, besser) | Aussehen (Nutzer) |
|---|---|---|---|
| **Stärke** (STR) | Nahkampfschaden, ein Teil des Lebens, Tragen | Graben, Schmieden, Schmelzen, Schleppen | größere Muskeln, Körper und Arme |
| **Geschick** (DEX) | Treffen, Ausweichen, Schlagtempo, Fernkampf | Hühnerfarm, Taverne, Handwerk, Fallen | längere Beine, Flügel |
| **Intelligenz** (INT) | Schaden arkaner Zauber (Feuer, Blitz) | Forschen, Schreiben, Lesen, Labor | größerer Kopf |
| **Weisheit** (WIS) | Heilung, Segen, Flüche; Widerstand gegen Fluch, Lähmung, Verzauberung und Furcht; Moral | Beten, Bestatten, Bekehren, Wachen | größere Hauer, Hörner, längere Haare |

Zu deiner Frage, ob das so passt: fast. Ich würde drei Dinge verschieben:

- **Intelligenz bekommt mehr.** Sie beschleunigt Forschen und die Arbeit im Labor, und arkane Zauber setzen sie voraus (Abschnitt 4.4). Sonst wäre sie nur ein Faktor auf den Zauberschaden. Ein Gelehrter hätte dann außerhalb des Kampfes nichts von ihr.
- **Tempo:** Geschick beschleunigt den Schlag, nicht das Laufen. Das Laufen bleibt Sache der Spezies, sonst wäre Geschick der stärkste Wert.
- **Leben** kommt vor allem aus der Spezies und den Klassen, die Stärke gibt nur einen Teil dazu. Die Verteidigung bleibt bei Spezies und Rüstung.

Die Figuren haben diese vier Regler schon: `klug`, `stark`, `flink` und `wild` in `svg-rig.js`. Sie würden dann an INT, STR, DEX und WIS hängen.

**Die Gegensätze** sind deine Paare: Stärke ↔ Intelligenz und Geschick ↔ Weisheit. Wer eine Klasse mit einem Wert hat, kann keine Klasse des Gegensatzes mehr lernen und übt ihn nur halb so schnell. So entstehen:
- der reine Kämpfer (Stärke und Geschick),
- der reine Zauberkundige (Intelligenz und Weisheit),
- zwei Mischungen: Paladin (Stärke und Weisheit) und Schurke (Geschick und Intelligenz).

Es gibt dann keinen Kampfmagier und keinen Spielmann.

## 2. Lernen durch Tun

- **Jede Handlung übt einen Wert**, jeder Schwung gibt einen Punkt Übung. Im Code ist das eine Spalte in der Tabelle der Rezepte (`RECIPES`). Eine neue Arbeit ist eine neue Zeile mit ihrem Wert.
- **Ein Wert steigt um eins**, wenn seine Übung eine Schwelle erreicht. Die Schwelle wächst mit dem Wert: Je höher er ist, desto langsamer steigt er.
- **Klassen beschleunigen das Lernen** (deine Frage: ja). Jede Klasse übt ihren Wert schneller und den Gegensatz langsamer. Ein Beispiel: Ein Krieger übt Stärke um 50 % schneller und Intelligenz um 50 % langsamer. Ein Barbar, also zweimal Krieger, übt Stärke doppelt so schnell und Intelligenz viermal so langsam. Die Zahlen messen wir.
- **Der Inspektor zeigt, woher ein Wert kam:** „Stärke 12 (+3 aus der Schmiede, +1 aus der Arena)“.

| Handlung | Wert |
|---|---|
| Graben, Schmieden, Schmelzen, Tragen, Heizen, an der Trainingspuppe | STR |
| Nahkampf mit schwerer Waffe oder mit der Faust | STR |
| Nahkampf mit leichter Waffe (Dolch, Schwert), Fernkampf, Ausweichen | DEX |
| Hühner füttern und fangen, Kochen und Ausschenken, Handwerk, Fallen bauen, an der Zielscheibe | DEX |
| Forschen, Schreiben, Lesen, Arbeit im Labor | INT |
| Arkane Zauber wirken (Feuer, Teleport, Beschwören) | INT |
| Beten, Opfern, Bestatten, Bekehren, Wachen | WIS |
| Heilen, Segnen, Verfluchen, einem Fluch widerstehen | WIS |

## 3. Die Räume und ihre Werte

| Raum | übt | Raum | übt |
|---|---|---|---|
| Schmiede | STR | Bibliothek | INT |
| Schmelze | STR | Labor (in deiner Liste noch leer) | INT |
| Lager (Schleppen) | STR | Tempel | WIS |
| Trainingskammer | STR an der Puppe, DEX an der Zielscheibe | Friedhof | WIS |
| Arena | STR oder DEX, je nach Waffe | Gefängnis (Bekehren) | WIS |
| Hühnerfarm | DEX | Wachposten | WIS |
| Taverne | DEX | Schlafsaal, Badehaus, Rüstkammer | keinen (erholen, ausrüsten) |
| Handwerkskammer | DEX | | |

Intelligenz hat die wenigsten Räume. Das Labor aus deiner Raumliste könnte ihr zweiter werden (siehe den Alchemisten in 4.2).

## 4. Klassen (Horde und Helden)

### 4.1 Wie eine Kreatur eine Klasse lernt

- **Erfahrung:** Alle Übung zusammen ist die Erfahrung. Erreicht sie die Schwelle, lernt die Kreatur eine Klasse. Es ist die Grundklasse des Werts, den sie seit ihrer letzten Klasse am meisten geübt hat. Gesperrte Klassen überspringt sie.
- **Jede Klasse ist eine Stufe.** Sie bringt:
  - +1 auf alle vier Werte und mehr Leben (deine „Erhöhung aller Grundwerte“),
  - einen neuen Zauberplatz,
  - den nächsten Zauber ihrer Liste.
  Die nächste Klasse kostet doppelt so viel Erfahrung.
- **Eine Klasse zieht ihre Kreatur zu ihrer Arbeit.** Sie bekommt einen kleinen Bonus in der Abwägung der Wünsche, ein Krieger geht also lieber in die Schmiede. Das verstärkt die Spezialisierung, und der Spieler sieht es.
- **Der Spieler lenkt** über die Arbeit, denn die Räume sind die Vorarbeiter. Er lenkt auch durch Besessenheit: Was er mit der Kreatur tut, übt sie. Die Kreatur entscheidet nach der Regel, ohne Fenster und ohne Zufall. Der Inspektor zeigt, wohin es geht („wird Krieger, 80 %“).

### 4.2 Die vier Grundklassen und ihre Namen

Gelernt werden nur die vier Grundklassen, jede kann man mehrmals lernen. Die ersten beiden geben der Kreatur ihren Namen (die Reihenfolge ist gleich):

| | Krieger (STR) | Jäger (DEX) | Gelehrter (INT) | Mönch (WIS) |
|---|---|---|---|---|
| **Krieger** | Barbar | Waffenmeister | gesperrt | Paladin |
| **Jäger** | Waffenmeister | Scharfschütze | Schurke | gesperrt |
| **Gelehrter** | gesperrt | Schurke | Alchemist | Zauberer |
| **Mönch** | Paladin | gesperrt | Zauberer | Priester |

Mit nur einer Klasse heißt die Kreatur wie diese, mit keiner Rekrut.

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

Die Helden werden **Voreinstellungen** aus Spezies, Klassen und Ausrüstung. Eine Klasse hat ja kein eigenes Aussehen, die Kleidung zeigt es (Leitlinie vom November):

| Held | Spezies | Klassen | Ausrüstung |
|---|---|---|---|
| Ritter | Mensch | Waffenmeister | Plattenrüstung |
| Bogenschütze | Mensch | Scharfschütze | Bogen |
| Dieb | Mensch | Schurke | — |
| Mönch | Mensch | Mönch | — |
| Waldläufer | Elf | Jäger | — |
| Handwerker | Mensch | keine | — |

### 4.3 Die dritte Klasse und mehr

Deine „finalen Klassen“ sind noch offen. Mein Vorschlag: vorerst keine eigenen Namen. Die dritte Klasse vertieft nur: höhere Ränge der Zauberlisten, höhere Werte. Namen für Meister (Erzmagier, Hohepriester …) können später kommen, wenn wir sehen, wie weit Kreaturen in einem Level kommen.

Eine Ausnahme wäre schon jetzt ein schönes Ziel: **der Aufstieg zum Lich.** Ein Warlock, der seine nächste Klasse mit dem Necronomicon lernt, wird Lich (Horde und Untot, Abschnitt 7).

### 4.4 Zauber

- **Zauberlisten:** Jede Grundklasse hat eine Zauberliste in Rängen. Rang 1 kommt mit der ersten Klasse dieser Art, Rang 2 mit der zweiten, Rang 3 mit der dritten. So gibt es mächtige Zauber nur für mächtige Klassen. Jeder Name hat zusätzlich einen eigenen Zauber (Tabelle in 4.2).
- **Ein Zauber braucht den Wert seiner Schule:**
  - Weisheit für Heilung, Segen, Wecken, Flüche, Lähmen und Verzaubern,
  - Intelligenz für Feuerball, Teleport und Beschwören,
  - Stärke oder Geschick für Kampftechniken.

  So hängt die Art der Zauber an Klasse und Weisheit, wie du es willst, und Intelligenz hat ihre eigenen.
- **Plätze:** Jede Klasse bringt einen. Deine Frage, ob Weisheit mehr Plätze geben soll: Ich rate ab. Weisheit hat schon Heilung, Flüche, Widerstand und Moral. Kämen Plätze dazu, wollte jede Kreatur vor allem Weisheit. Plätze aus Klassen sind außerdem leicht zu zählen und zu zeigen.
- **Bücher** lehren nur Zauber der eigenen Klassen: Ein Krieger kann ein Feuerball-Buch nicht lesen.
- **Die angeborenen Fähigkeiten** der Spezies, eine aktive und eine passive, brauchen keinen Platz.

Eine erste Ordnung der Fähigkeiten, die es heute gibt:

| Grundklasse | Rang 1 | Rang 2 | Rang 3 |
|---|---|---|---|
| Krieger | Rundumhieb | Wutschrei | Mauerbruch |
| Jäger | Ausfallschritt | Eile | gezielter Schuss (neu) |
| Gelehrter | Feuerball | Teleport | Beschwören |
| Mönch | Heilung | Segen | Lähmen |

Den Spezies bleiben als angeborene Fähigkeiten, was der Körper kann: Atem (Drache, Dämon), Schwarm (Fliege), Heulen (Höllenhund), Selbstzerstörung (Dämonenbrut), Verzehren (Ghul, Zombie), Verzaubern (Sukkubus, Vampir), Sturzflug (Greif), Dornen (Dryade, Elf), Wiedergeburt (Phönix).

### 4.5 Gestrichen, und warum

- **Kleriker** (WIS + INT + STR): drei Werte, darunter der Gegensatz Stärke–Intelligenz. Der kämpfende Heiler ist der Paladin, der reine Heiler der Priester.
- **Druide** (WIS + STR + DEX): drei Werte mit dem Gegensatz Geschick–Weisheit. Außerdem passt Natur schlecht in ein Dungeon. Die Naturzauber (Dornen) bleiben Dryade und Elf als Fähigkeit ihrer Spezies.
- **Spielmann** (WIS + DEX) und **Kampfmönch** (DEX + WIS): Geschick und Weisheit sind Gegensätze. Unterstützung (heilen, stärken, schwächen) leisten Priester und Zauberer. Der Mönch bleibt die Grundklasse der Weisheit.
- **„Priest = INT“** aus deiner ersten Liste: Ich nehme an, das ist der Gelehrte. Der Priester ist hier reine Weisheit.
- **Ritter, Bogenschütze, Dieb, Waldläufer, Warlock, Dunkler Ritter, Dunkler Priester und Schamane** sind keine eigenen Klassen mehr. Sie werden Namen (je nach Seite) oder Voreinstellungen der Helden.

Falls dir Spielmann oder Kampfmönch wichtig sind: Mit den Gegensätzen Stärke–Geschick und Intelligenz–Weisheit gingen beide. Dafür fielen Waffenmeister und Zauberer weg, also der Ritter und der heutige Warlock mit Feuer und Fluch. Deshalb rate ich zu deinen Paaren.

## 5. Untote

Dein Gedanke war, dass ihre Werte starr sind und aus dem früheren Leben kommen. Dazu mein Vorschlag, **„erstarrt“**:

- **Sie erben ihr früheres Leben.** Ein Untoter, der aus einer Leiche aufsteht, bekommt die Werte und die erste Klasse des Toten, etwas schwächer.
  - Ein Skelett aus einem Ritter ist ein starker Krieger, eines aus einem Goblin ist schwach.
  - Damit werden Leichen wertvoll: Wen man begräbt oder liegen lässt, bestimmt, wer aufsteht.
  - Die Leiche merkt sich dafür, wer sie war. Heute merkt sie sich schon Art und Stufe.
- **Sie lernen nicht durch Tun.** Ihre Werte sind starr.
  - Wer keine Klasse mitbringt, etwa eine Bestie, lernt genau eine und danach nichts mehr. Das gilt auch für Untote, die nicht aus einer Leiche kommen (Banshee, Geist): Sie haben die Werte ihrer Spezies.
  - Sie wachsen nur langsam und gleichmäßig, wie in deinem Entwurf. Was sie wachsen lässt, ist der Tod um sie herum: jeder Tod in ihrer Nähe, jede verzehrte Leiche.
- **Keine Furcht, keine Heilung.** Sie fliehen nie und sind immun gegen Verzauberung und Furcht. Dafür heilen sie nicht von selbst, sondern nur auf dem Friedhof, durch Verzehren oder durch die Hand des Lords.

Einiges davon gibt es heute schon:
- Skelette stehen aus alten Leichen auf, Ghule aus Gräbern.
- Untote schlafen und essen nicht.
- Untote heilen auf dem Friedhof.

## 6. Bestien

Dein Entwurf: keine Klasse; Stufen, sobald die Summe der Übung Schwellen erreicht; jede Stufe hebt alle Werte. Damit sie sich abheben, schlage ich zwei Dinge vor:

- **Wachstum statt Klasse:** An festen Stufen wächst eine Bestie in eine größere Form. Sie wird eine Größenklasse größer, bekommt ein neues Merkmal im Aussehen, und ihre angeborene Fähigkeit wird stärker. Beispiele:
  - Der Höllenhund bekommt einen zweiten Kopf.
  - Die Spinne wird zur Riesenspinne, der Käfer zum Panzerkäfer.
  - Die Dämonenbrut wächst zum Dämon heran.

  Man sieht das Wachstum, und es braucht keine Wahl.
- **Rudel:** Bestien derselben Art machen einander in der Nähe stärker, etwa Höllenhunde, Fliegen und Brut. Bestien sind dann viele Schwache statt weniger Starker.

Lohn wollen Bestien schon heute keinen, nur Futter und ihr Revier. Bezahlt werden nur die Humanoiden.

## 7. Legendäre: zwei Arten in einer

| Legendär | Arten | was das heißt |
|---|---|---|
| Lich | Horde + Untot | Lernt Klassen und hat viele Plätze (Horde). Seine Werte wachsen aber nur langsam und gleichmäßig, er kennt keine Furcht und heilt nicht von selbst (Untot). |
| Drache | Bestie + Horde | Steigt in Stufen und wächst (Bestie), lernt dazu Klassen und Plätze (Horde). |
| Vampir | Horde + Untot | Wie der Lich, dazu heilt er sich an jedem Biss. |
| Werwolf | Horde + Bestie | Lernt Klassen (Mensch) und ist im Rudel stärker (Wolf). |
| Korrumpierter Held | Held + Horde | Behält seine Klassen, der Name wechselt auf die böse Seite: Paladin → Dunkler Ritter, Priester → Dunkler Priester, Zauberer → Warlock. |

## 8. Aussehen: was bei welcher Spezies wächst

Das ist dein offener Punkt „für jede Spezies ausarbeiten“. Hier ein erster Vorschlag, nach deiner Regel: STR für Muskeln, Körper und Arme, DEX für Beine und Flügel, INT für den Kopf, WIS für Hauer, Hörner und Haare. Wo die Spezies das nicht hat, steht ein Ersatz.

| Spezies | STR | DEX | INT | WIS |
|---|---|---|---|---|
| Goblin | Arme, Bauch | Beine | Kopf | Ohren |
| Ork | Schultern, Arme | Beine | Kopf | Hauer |
| Troll | Rumpf, Arme | Beine | Kopf | Hauer, Haar |
| Dunkelelf | Schultern, Arme | Beine | Kopf | Haar |
| Sukkubus | Arme | Flügel | Kopf | Hörner, Haar |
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

## 9. Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen. Die Spielstärke soll gleich bleiben, wo sie sich nicht mit Absicht ändert.

1. **Die vier Werte** als Zahlen, im Panel und im Aussehen. INT und WIS wirken zunächst noch nicht. Das Spiel spielt gleich (Golden-Läufe).
2. **Lernen durch Tun:** Übung je Schwung, die Werte wirken auf Arbeit und Kampf.
3. **Die vier Grundklassen und ihre Namen** für die Horde, mit Zauberlisten und Plätzen. Die Stufen fallen weg, der Warlock wird ein Name.
4. **Untote, Bestien und Legendäre.**
5. **Die Helden als Voreinstellungen.**

## 10. Fragen an dich

1. **Gegensätze:** Sollen Stärke–Intelligenz und Geschick–Weisheit sperren und das Lernen halbieren? *Empfehlung: ja, deine Paare.*
2. **Klassen:** Vier lernbare Grundklassen, acht Namen für zwei, die dritte Klasse vorerst ohne Namen? *Empfehlung: ja.*
3. **Streichungen:** Kleriker, Druide, Spielmann und Kampfmönch? *Empfehlung: ja.*
4. **Zauber:** Sie brauchen den Wert ihrer Schule, die Plätze kommen nur aus Klassen? *Empfehlung: ja.*
5. **Untote:** Sie erben ihr früheres Leben, lernen nicht durch Tun und wachsen nur langsam durch den Tod um sie herum? *Empfehlung: ja.*
6. **Bestien:** Sie wachsen an festen Stufen in eine größere Form und sind im Rudel stärker? *Empfehlung: ja.*
7. **Alchemist und Labor:** Soll das Labor der zweite Raum der Intelligenz werden? *Empfehlung: ja, aber nach den Grundklassen.*

---

## Anhang: Bestand vom 26.11.2026

Die Werte, Kreaturen und Fähigkeiten, wie sie im Spiel sind. Die Spalte „Vorschlag“ bei den Kreaturen stammt aus dem alten Entwurf. Wo sie abweicht, gelten die Abschnitte 4 bis 7 oben.

### Bestand: die Werte heute

| Wert | Woher | Wächst mit der Stufe |
|---|---|---|
| **Leben** | Art × Zufall 0,9–1,1 | +20 % je Stufe |
| **Stärke** | Art × Zufall 0,9–1,1 | +20 % je Stufe |
| **Verteidigung** (%) | Art × Zufall, Ausrüstung | nein |
| **Geschick** | Art × Zufall | langsam, je Art (`dexGrowth`) |
| **Tempo** (Bewegung und Aktionsrate) | Art × Zufall, Ausrüstung | nein |
| **Glück** | einmal gewürfelt, Deckel 25 % | nein |
| **Ausdauer** | fest (Sprint, Flucht, Gaben) | nein |
| **Loyalität**, **Zufriedenheit** | Art, Lohn, Arbeit, Räume | nein |
| **Trefferchance** | 60 % + 4,5 % je Stufe | ja |
| **Stufe**, **Erfahrung** | jede gelungene Arbeit +1, Treffer +1, Training +1, Tötung +3, Duellsieg +5; Kosten verdoppeln sich je Stufe, keine Obergrenze | — |

Dazu Flags der Art: Typ (Bestie, Horde, Untot, Held, Boss), `intellectual` (kann Geistesarbeit), `needsFood`, `avoidsWater`, `canFight`, `usesEquipment`, Inventarplätze, Kampfhaltung (angriffslustig, standhaft, Kiter), Arbeitsvorlieben (liebt, duldet, hasst), Waffen- und Ausrüstungsvorlieben.

**Es gibt keinen Wert für Intelligenz oder Magie.** Die Figuren haben vier Merkmale, die ihr Aussehen formen (`klug`: Kopf, `stark`: Schultern, `flink`: Beine, `wild`: Hauer und Brauen); im Spiel kommt davon nur Stärke und Geschick aus echten Werten.

### Bestand: alle Kreaturen

Spalte **Vorschlag**: was die Art nach der Trennung wäre. *Kursiv* = geplant, nicht im Spiel.

#### Die dunkle Seite

| Typ | Art | Vorschlag |
|---|---|---|
| Bestie | Imp | Bestie (Arbeiter) |
| Bestie | Fliege | Bestie |
| Bestie | Käfer | Bestie |
| Bestie | Höllenhund | Bestie |
| Bestie | Echse | Bestie |
| Bestie | Spinne | Bestie |
| Bestie | Dämonenbrut | Bestie |
| Horde | Goblin | **Spezies** |
| Horde | Ork | **Spezies** |
| Horde | Troll | **Spezies** |
| Horde | Dunkelelf | **Spezies** |
| Horde | Warlock | Mensch + Klasse (Magier-Pfad) |
| Horde | Dunkler Priester | Mensch + Klasse (Priester-Pfad) |
| Horde | Dunkler Ritter | Mensch + Klasse (Krieger-Pfad, Stufe 2) |
| Horde | Succubus | **Spezies** (Dämonin) |
| Horde | Dämon | **Spezies** |
| Untot | Skelett | **Spezies** (untot) |
| Untot | Banshee | **Spezies** |
| Untot | Ghul | **Spezies** |
| Untot | Zombie | **Spezies** |
| Untot | Geist | **Spezies** |
| Untot | Vampir | **Spezies** |
| Untot | Werwolf | **Spezies** |
| Legendär | Lich | Aufstieg (Warlock auf Stufe 10 + Necronomicon), Spezies untot |
| Legendär | Drache | Einzelstück |
| Legendär | *Gefallener Held* | *Aufstieg eines Helden?* |

#### Die gute Seite

| Typ | Art | Vorschlag |
|---|---|---|
| Fabelwesen | Yule | Wichtel + Klasse Dieb? oder Bestie |
| Fabelwesen | Fee | **Spezies** oder Bestie |
| Fabelwesen | Greif | Bestie |
| Fabelwesen | Einhorn | Bestie |
| Fabelwesen | Golem | Bestie (Konstrukt) |
| Fabelwesen | Kitsune | Bestie oder Spezies |
| Legion | Zauberer | Mensch + Klasse (Magier-Pfad) |
| Legion | Zwerg | **Spezies** |
| Legion | Barbar | Mensch + Klasse (Krieger-Pfad) |
| Legion | Paladin | Mensch + Klasse (Priester- oder Krieger-Pfad) |
| Legion | Bogenschütze | Mensch + Klasse (Jäger-Pfad) |
| Legion | Mönch | Mensch + Klasse |
| Legion | Ritter | Mensch + Klasse (Krieger-Pfad) |
| Legion | Elf(enkrieger) | **Spezies** Elf + Klasse |
| Legion | Dieb | Mensch + Klasse (Schurken-Pfad) |
| Legion | Riese | **Spezies** |
| Legion | Handwerker | Mensch ohne Klasse (Arbeiter) |
| Himmlische | Irrlicht | Bestie |
| Himmlische | Engel | **Spezies** |
| Himmlische | Phönix | Bestie |
| Himmlische | Dryade | **Spezies** |
| Himmlische | Schutzengel | Engel + Klasse? |
| Legendär | *Lord des Landes*, *Held*, *Avatar* | *Einzelstücke* |

#### Bosse

Zwergenkönig, Artus, Herakles, Oberon, Dungeon Lord: Einzelstücke mit eigener Spezies (Zwerg, Mensch, Mensch, Elf, offen) und eigenen Fähigkeiten.

#### Spezies danach (Vorschlag)

**Mensch, Ork, Goblin, Troll, Dunkelelf, Elf, Zwerg, Riese, Dämon, Succubus, Skelett, Ghul, Zombie, Vampir, Werwolf, Banshee, Geist, Engel, Dryade, Fee, Wichtel.** Für jede legen wir gemeinsam fest: Pfade (Stufe 5), Zweige (Stufe 10), aktive und passive Fähigkeit, Spannen der vier Grundwerte.

---

### Bestand: alle Fähigkeiten

#### Aktive (im Spiel, `creatures.js`)

| Fähigkeit | Ziel | Wirkung | Heute angeboren bei (Stufe 5 / 10) |
|---|---|---|---|
| Eile | selbst | Tempo ×1,6 kurz | Imp, Fliege, Höllenhund, Echse, Goblin, Dieb, Mönch, Yule |
| Teleport | Kachel | Sprung auf eigenes Gebiet | Imp, Dunkelelf, Geist, Zauberer |
| Rundumhieb | Fläche 1 | trifft alle Angrenzenden | Käfer, Ork, Troll, Dunkler Ritter, Skelett, Zombie, Drache, Barbar, Ritter, Mönch, Riese, Golem, Greif |
| Ausfallschritt | Kreatur 3 | heranspringen und zuschlagen | Echse, Spinne, Goblin, Dunkelelf, Ghul, Vampir, Werwolf, Dieb, Bogenschütze, Yule |
| Sturzflug | Kreatur 7 | herabstürzen und zuschlagen | Greif |
| Feuerball | Kachel 5 | Schaden im Umkreis | Warlock, Dämon, Lich, Zauberer, Bogenschütze, Phönix |
| Heilung | Verbündeter 3 | +25 % Leben | Dunkler Priester, Paladin, Elf, Dryade, Fee, Einhorn, Engel, Schutzengel |
| Fluch | Gegner 4 | schwächt zwei Gegner | Warlock, Dunkler Priester, Succubus, Banshee, Geist, Kitsune |
| Lähmen | Fläche 5 | Gegner erstarren | Spinne, Banshee, Irrlicht |
| Verzaubern | Gegner 6 | ein Held kämpft kurz für die Dunkelheit | Succubus, Vampir, Kitsune |
| Beschwören | selbst | zwei Skelette | Lich |
| Wutschrei | selbst | schlägt fester zu | Dämonenbrut, Ork, Dunkler Ritter, Werwolf, Barbar, Ritter |
| Panzerhaltung | selbst | Verteidigung kurz hoch | Käfer, Zwerg, Golem |
| Segen | Fläche 3 | Verteidigung und Leben für Verbündete | Paladin |
| Antreiben | Fläche 5 | Verbündete schneller | Fee, Irrlicht |
| Mauerbruch | Kachel 1 | bricht Wand, Raum oder Brücke | Troll, Zwerg, Riese |
| Dornen | Gegner 4 | Wurzeln halten fest | Elf, Dryade |
| Atem | Fläche 5 | Feuer, doppelter Schlag | Dämon, Drache |
| Richten | Fläche 4 | heiliges Licht, doppelter Schlag | Engel |
| Schwarm | Fläche 6 | zieht Gegner auf sich | Fliege |
| Heulen | Fläche 3 | schwächt Gegner | Höllenhund |
| Selbstzerstörung | Fläche 2 | explodiert, stirbt | Dämonenbrut |
| Verzehren | selbst | frisst eine Leiche, heilt, lernt evtl. | Ghul, Zombie |
| Wecken | Verbündeter 4 | weckt einen Bewusstlosen | Einhorn |
| Stehlen | selbst | stiehlt Gold aus der Schatzkammer | Yule (von Natur aus) |
| Schutz *(passiv)* | — | fängt einmal einen tödlichen Schlag ab | Schutzengel |
| Wiedergeburt *(passiv)* | — | steigt einmal aus der Asche auf | Phönix |

Lernwege: Stufe 5 und 10 (angeboren), Fähigkeitsbuch in der Bibliothek, Verzehren, Beute. Wissensplätze: Bestien 2, Horde 3, Untote 2, Lich und Drache 4, Dungeon Lord 5.

#### Passive Eigenheiten (je Art, `SPECIES.passive`)

| Art | Eigenheit |
|---|---|
| Imp | Fluchtinstinkt: weicht Feinden aus |
| Fliege | fliegt: ignoriert Wasser und Gedränge |
| Käfer | Chitinpanzer: hohe Verteidigung, meidet Wasser |
| Höllenhund | nervös: auf fremdem Boden langsamer |
| Echse | liebt feuchte Gänge, frisst Hühner |
| Spinne | jagt Fliegen, lauert im Dunkeln |
| Dämonenbrut | kommt im Rudel, von Lava gerufen |
| Goblin | Schlitzohr: liebt Handwerk, feige im Kampf |
| Ork | Raufbold: liebt die Arena, hasst Schreibkram |
| Troll | regeneriert langsam |
| Dunkelelf | schießt aus dem Schatten |
| Warlock | Gelehrter: forscht lieber als zu kämpfen |
| Dunkler Priester | heilt Verbündete in der Nähe |
| Dunkler Ritter | schwer gepanzert |
| Succubus | verzaubert Helden |
| Dämon | speit Feuer, arbeitet nie |
| Skelett | erhebt sich aus Leichen, fürchtet nichts |
| Ghul | steigt aus Gräbern, schnell und zäh |
| Zombie | steht aus alten Leichen auf, langsam und zäh |
| Banshee | ihr Schrei lähmt |
| Geist | schwer zu treffen, kalte Hand schwächt |
| Vampir | heilt sich an jedem Biss |
| Werwolf | heilt sich langsam |
| Lich | beschwört Skelette |
| Drache | atmet Feuer |
| Barbar | Berserker: kämpft bis zum Ende |
| Dieb | schlängelt sich durch Gedränge |
| Zauberer | Gelehrter: springt Verbündeten bei |
| Elfenkrieger | Waldläufer: schnell und treffsicher |
| Bogenschütze | schießt aus der Ferne |
| Mönch | ein Streich folgt dem anderen |
| Paladin | geweiht: heilt in der Nähe |
| Ritter | Plattenpanzer |
| Zwerg | zäh wie ein Berg |
| Riese | ein Hieb wirft zurück |
| Golem | fast unverwundbar, sehr langsam |
| Dryade | heilt, wirft Dornen |
| Yule | stiehlt Gold |
| Fee | heilt in der Nähe |
| Greif | stürzt sich aus der Ferne herab |
| Einhorn | heilt und weckt |
| Kitsune | verhext Gegner |
| Irrlicht | treibt Verbündete an |
| Engel | heilt und richtet |
| Phönix | steigt aus der Asche auf |
| Schutzengel | rettet einmal vor dem Tod |
| Handwerker | baut für die Gegner, flieht |

Viele dieser Eigenheiten sind heute nur Text (Lockmittel, Vorlieben) und keine Regel. Mit Leitlinie 1 bekommt jede Spezies genau eine passive Fähigkeit als Regel.
