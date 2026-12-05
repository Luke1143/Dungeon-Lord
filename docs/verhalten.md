# Kampfverhalten: wer kämpft, wer flieht, und warum — Entwurf zum Besprechen

**Stand:**
- 5.12.2026: Entwurf von Claude nach dem Wunsch des Nutzers.
- 5.12.2026, Antworten des Nutzers: die vier Stimmen ja, der Wächter ja, gleiche Regeln für alle. Die Werte sollen entscheiden, nicht die Rasse. Die Fähigkeiten der Orks waren eine erste Idee; die Fähigkeiten der Rassen werden noch eigens besprochen.

**Nichts davon ist im Spiel.** Erst besprechen, dann bauen.

## Der Wunsch des Nutzers

> „Ich würde gerne dynamisches Verhalten mit Bias aus Rasse, Klasse und Situation haben, eventuell auch durch Stats: Wer haushoch unterlegen ist, flieht sofort. Ein Ork nimmt den Kampf mit schlechteren Chancen vielleicht an, ein Dunkelelf nur, wenn er die Oberhand hat. […] Wenn der Spieler im Kampf zuschaut, sollte diegetisch verständlich sein, warum eine Kreatur so handelt: Orks stürmen rein, Goblins rennen weg, wenn sie dem Ritter begegnen. […] STR = Körpermasse (Bruteforce), DEX = Beweglichkeit (elegant), INT = Intelligenz (taktisch), WIS = Weisheit (strategisch). Passt das? […] Es sollte nicht überkomplex sein. Ich stelle mir die Attribute etwas vor wie ein pseudo-neuronales Netzwerk oder einen Teil des Gehirns, wobei jedes Attribut eine Stimme hat: je größer der Wert, desto lauter die Stimme.“

Dazu die drei Rollen des Nutzers (Frontliner, Attentäter, Unterstützer), die Frage nach einer vierten, und als erste Idee für die Orks ein Rudelgefühl und ein Kriegsschrei.

## Entschieden am 5.12.2026

1. **Die vier Stimmen:** STR Muskel, DEX Gewandtheit, INT Kopf, WIS Erfahrung. Ja.
2. **Der Wächter** ist die vierte Rolle. Ja.
3. **Gleiche Regeln für alle**, auch für die Helden („gleiche Regeln für alle (sim)“). Heute fliehen Helden nie; das ändert sich.
4. **Die Werte entscheiden, nicht die Rasse** (Nutzer: „vielleicht sollten eher Stats Entscheider sein als Rasse“). Claude stimmt zu: Die Rasse wirkt über ihre Werte (Abschnitt „Die Schwelle“).
5. **Offen:** ob ein einzelner Ork einen Ritter angreift. Mit Punkt 4 entscheidet das jeder Ork selbst, über seine Werte.
6. **Die Fähigkeiten der Rassen** (Rudel, Kriegsschrei, Gebrüll) sind Ideen, keine Entscheidung. Sie kommen, wenn wir die aktiven und passiven Fähigkeiten der Rassen besprechen (`docs/faehigkeiten.md`). Das Gerüst braucht sie nicht.

## Was es heute gibt

- **Flucht:** Eine Kreatur flieht, wenn ihre Moral unter 40 fällt (`shouldFlee`, `game/03-combat.js`).
  - Die Moral kommt aus Leben, Treue und Zufriedenheit (`moraleOf`).
  - Imps fliehen immer. Untote, Helden und der Lord fliehen nie, ebenso wer die Gabe „furchtlos“ hat oder im Berserker-Rausch ist.
  - **Der Gegner zählt nicht.** Ein Goblin vor einem Ritter flieht erst, wenn er verwundet ist, genau wie ein Ork. Das ist der Kern dessen, was sich ändern soll.
- **Drei Kampfstile** (`style` je Art) wählen das Ziel (`pickFightTarget`):
  - Kämpfer nehmen den Nächsten.
  - Assassinen nehmen den, der viel austeilt und wenig Leben hat.
  - Unterstützer nehmen den, der einen Verbündeten bedrängt. Heiler heilen.
- **Haltung** je Art (`stanceOf`, `creatures.js`): angriffslustig (setzt mit dem Schlag nach) oder Kiter (weicht einen Schritt zurück).
- **Der Hilferuf** (seit 5.12.2026, `TUNING.help`): Wer getroffen wird, ruft. Kämpfer kommen, Unterstützer etwas, Assassinen nicht.
- **Der Wert jeder Art in Orks** (`budget.js`, `docs/budget.md`): aus Duellen gemessen, mit der Stufe. Ein Ritter ist 1,5 Orks wert, ein Goblin 0,4, ein Drache 12.
- **Die Werte:** Nur Stärke und Geschick sind Zahlen. **INT und WIS gibt es noch nicht**: `docs/klassen.md`, Abschnitt 10, Schritt 1.

## Die Idee: ein kleines Gehirn mit drei Fragen

Eine Kreatur im Kampf beantwortet immer wieder drei Fragen:

1. **Kämpfe ich?** Angreifen oder abbrechen. Das ist die neue Flucht.
2. **Gegen wen?** Das ist ihre **Rolle** (Frontliner, Wächter, Attentäter, Unterstützer).
3. **Wie?** Stürmen, halten oder plänkeln. Das ist ihre **Haltung**.

Auf jede Frage reden mit, von fest bis wechselnd:

| | was es ist | was es beiträgt | ändert sich |
|---|---|---|---|
| **Rasse** (Art) | die Natur | ihre Werte zu Beginn, welchen Wert sie schneller übt (`docs/klassen.md`, 4.5), ihre Lieblingsrolle; dazu wenige feste Eigenheiten (Untote kennen keine Furcht) | nie |
| **Klasse** | die Ausbildung | die Rolle; hebt die Werte | mit jeder Klasse |
| **Werte** (STR, DEX, INT, WIS) | die vier Stimmen | **entscheiden**: wie laut Muskel, Gewandtheit, Kopf und Erfahrung reden | wachsen durch Tun |
| **Gaben** | der Charakter | Ausreißer: furchtlos, später vielleicht Hitzkopf, Feigling | selten |
| **Lage** | die Situation | Kräfteverhältnis, Wunden, eigener Boden, Rufe | jeden Augenblick |

Das ist das „pseudo-neuronale Netz“ des Nutzers, und zwar genau so klein: **ein Neuron je Frage.**
- Die Lage gibt die Eingänge.
- Jeder Wert ist eine Stimme, ihre Lautstärke ist der Wert (10 = ein gewöhnlicher Mensch, 20 = doppelt so laut).
- Gewichte werden nicht trainiert, sondern stehen in `TUNING`: lesbar, einstellbar, messbar (`tools/tune.js`).
- **Lernen tut das Netz trotzdem: über die Werte.** Ein Ork, der lange in der Bibliothek sitzt, wird klüger und kämpft dann auch klüger. Ein Goblin, der viele Kämpfe überlebt, wird weise und rennt nicht mehr bei jedem Ritter.
- Am Anfang handelt jede Art erkennbar gleich (der Spieler lernt: Orks stürmen, Goblins rennen). Mit der Zeit wachsen die Werte auseinander, und aus „einem Ork“ wird „mein alter Ork, der als Einziger überlebt hat“.

## Frage 1: Kämpfe ich? Lage gegen Schwelle

### Die Lage: in Ork-Werten

- **Stärke** einer Kreatur = ihr Wert in Orks (`creatureWorthAt` in `budget.js`: aus Duellen gemessen, mit der Stufe). Wunden mindern ihn, gute Ausrüstung hebt ihn. Rüstung macht also mutiger, weil sie die eigene Stärke hebt.
- **Lage** = die Stärke der eigenen Seite ÷ die der Gegner. Gezählt wird nur, wen die Kreatur **sieht**: im Umkreis (etwa 8 Felder, Weisheit sieht weiter) und ohne Wand dazwischen (`lineClear`). Sonst flieht sie vor einem Gegner hinter der Wand, und das wirkt willkürlich.
- Der Spieler kann es lesen: „Wir sind 3 Orks wert, sie 1,5.“
- Beispiele (Werte auf Stufe 1):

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

- **Grenze:** Der Wert ist im Nahkampf gegen Orks gemessen. Gegen Schützen oder Fliegende kann eine Art besser oder schlechter sein (`docs/budget.md`, „Grenzen“). Für eine erste Schätzung reicht das; die Probe beim Bauen zeigt, ob es trägt.

### Die Schwelle: aus den Werten

Die Kreatur greift an, wenn die Lage mindestens die **Schwelle** erreicht. Unter 1 heißt mutig (kämpft auch unterlegen), über 1 heißt vorsichtig (will die Oberhand).

- **Für alle gleich:** Wer nur auf die Lage schaut, kämpft ab 1 : 1. Das ist die Grundschwelle.
- **Muskel (STR):** Ist sie stärker als ein Mensch, sinkt die Schwelle; ist sie schwächer, steigt sie.
- **Gewandtheit (DEX):** Ist sie schneller als die Gegner, traut sie sich mehr, weil sie wegkommt. Sie bricht aber auch früher ab.
- **Kopf (INT):** zieht die Schwelle ein Stück zurück zur 1: weniger tollkühn, weniger feige.
- **Erfahrung (WIS):** Wunden und Furcht heben die Schwelle weniger. Sie sieht weiter.
- **Gaben:** furchtlos (gibt es), später vielleicht Hitzkopf oder Feigling.
- **Wenige feste Eigenheiten,** die kein Wert ausdrückt, bleiben wie heute: Untote kennen keine Furcht, Arbeiter kämpfen nur gegen Arbeiter, der Lord hält den Thron, Berserker und der Kampf auf Leben und Tod in der Arena kennen kein Abbrechen.

**Die Rasse wirkt über ihre Werte.** Es gibt keine Tabelle mit einer Schwelle je Art, sondern eine Regel für alle. Ein Ork bleibt trotzdem ein Ork, weil er viel STR und wenig INT hat.

**Die Kehrseite:** Ein Wert trägt dann zwei Dinge, Kampfkraft und Charakter. Wer einer Art beim Balancing Stärke nimmt, macht sie auch zaghafter. Das ist stimmig (ein schwächerer Ork ist vorsichtiger), aber man muss es wissen. Feiner stellt man über Leben, Rüstung und Waffen.

### Die Prüfsteine: welche Bilder herauskommen sollen

Die Werte jeder Art und die Gewichte der Stimmen werden so eingestellt, dass diese Bilder stimmen. Jedes wird ein Test in `tests/`, damit eine Änderung, die ein Bild bricht, auffällt.

| Art | soll | weil |
|---|---|---|
| Ork | stürmt, sobald ein Kamerad da ist; allein gegen einen Ritter ist es knapp, das entscheidet sein Kopf | viel STR, wenig INT |
| Troll | stürmt fast immer, aber nicht in den Drachen | sehr viel STR, haushoch unterlegen |
| Goblin | rennt allein vor dem Ritter, im Rudel frech | wenig STR, viel DEX, wenig WIS |
| Dunkelelf | greift nur mit der Oberhand an, dann die Verwundbaren | wenig STR, viel INT |
| Ritter, Paladin | weichen nur dem Hoffnungslosen, und dann geordnet | viel STR und WIS |
| Dieb | meidet jeden fairen Kampf, jagt Wehrlose | wenig STR, viel DEX |
| Imps | fliehen vor allem, was kämpft | feste Eigenheit |

### Die Wunden

- Wunden heben die Schwelle: Wer halb tot ist, braucht eine bessere Lage. Erfahrung dämpft das.
- Das ersetzt die heutige Moral-Grenze 40. Treue und Zufriedenheit bleiben drin, wie in `moraleOf`: Unzufriedene kämpfen schlechter.

### Hin und zurück (damit niemand zappelt)

- Angreifen ab **Lage ≥ Schwelle**. Abbrechen erst unter **¾ der Schwelle**.
- Wer abgebrochen hat, kehrt erst bei der **1,2-fachen Schwelle** zurück.
- So hält ein Kampf, der knapp kippt, und eine Kreatur pendelt nicht an der Grenze hin und her (das kennen wir von den Imps, `docs/run-balancing.md`).
- Entschieden wird alle paar Ticks und bei Ereignissen (neuer Gegner, Treffer, Ruf), nicht jeden Tick.

### Fluchtlawinen

Wer flieht, fehlt seiner Seite: Die Lage der anderen sinkt, vielleicht fliehen sie auch. Das ist gewollt, so sieht eine Schlacht aus, die bricht. Weisheit bremst es. Messen, ob es zu leicht kippt.

### Die Formel als Skizze

Zahlen sind Vorschläge, alles in `TUNING`, geeicht an den Prüfsteinen:

```
schwelle = 1                                      für alle gleich
schwelle × Muskel                                 stärker als ein Mensch → kleiner (etwa 10/STR, gedämpft)
schwelle + (1 − schwelle) × min(1, 0,3 × INT/10)  Kopf: ein Stück zur 1, INT 6 → 18 %, INT 14 → 42 %
schwelle × (1 + 1,5 × Wunde × (1 − WIS/25))       Wunde = 1 − Leben/Höchstleben; Erfahrung dämpft
schwelle × Gaben × Fähigkeiten (später)
Umkreis der Lage = 8 + WIS/4 Felder               Weitblick
angreifen ab Lage ≥ schwelle; abbrechen unter ¾ × schwelle; zurück ab 1,2 × schwelle
```

## Die vier Stimmen (entschieden)

INT ist der Augenblick (ist *dieser* Kampf klug, wen treffe ich, wo stehe ich), WIS das Ganze (Ruhe, Zusammenhalt, rechtzeitig und geordnet zurück). Das passt zu `docs/klassen.md`: Dort gibt Weisheit schon Widerstand gegen Furcht und Moral, und Intelligenz bekommt außerhalb der Zauber eine Aufgabe im Kampf.

| Stimme | sagt | Frage 1: kämpfe ich? | Frage 2: gegen wen? | Frage 3: wie? |
|---|---|---|---|---|
| **STR**, Muskel | „Ich bin stärker.“ | senkt die Schwelle; Wunden schrecken weniger | den Größten, den Nächsten | **stürmen**: nachsetzen, mitten hinein |
| **DEX**, Gewandtheit | „Ich bin schneller.“ | traut sich mehr, wenn sie schneller ist als der Gegner, bricht aber auch früher ab | wen sie erreicht, ohne festzustecken | **plänkeln**: zuschlagen, zurück, an die Flanke, Abstand halten |
| **INT**, Kopf | „Rechne nach.“ | zieht die Schwelle zur Vernunft (1): weniger tollkühn, weniger feige | das klügste Ziel: Heiler, Schützen, Verwundete | die beste Stelle: Flanke, nicht vor den Schild |
| **WIS**, Erfahrung | „Bleib ruhig, bleib bei den Deinen.“ | sieht weiter (wer noch kommt, wer ruft); Wunden und Furcht machen weniger Panik | wer einem Verbündeten droht | **halten**: die Linie, den Schützling; Rückzug geordnet zu den Eigenen statt kopflos weg |

So entstehen die Bilder des Nutzers:
- **Der Ork** (viel STR, wenig INT und WIS): Der Muskel schreit, der Kopf flüstert. Er stürmt, auch wenn es nicht klug ist.
- **Der Goblin** (viel DEX, wenig STR und WIS): Allein vor dem Ritter rennt er. Kommen Orks dazu, dreht er um und sticht von der Flanke.
- **Der Dunkelelf** (viel DEX und INT): Er rechnet. Mit der Oberhand schlägt er zu, und zwar beim Zauberer, nicht beim Ritter. Kippt die Lage, ist er weg.
- **Der weise alte Ork** (ein Ork mit gewachsener WIS): Er stürmt immer noch, aber er bleibt bei den anderen und zieht sich zurück, bevor er stirbt.

## Frage 2: gegen wen? Die vier Rollen (entschieden)

| Rolle | wen | wo | so sieht es aus | heute |
|---|---|---|---|---|
| **Frontliner** | den nächsten Gegner, am liebsten den, der schon kämpft | vorne, mittendrin; bindet und tankt | Die Orks stürmen in die Helden. | Stil `fighter` |
| **Wächter** *(neu)* | wer seinem Schützling droht | bei seinem Schützling: Imps, Heiler, Thron, Tür | Der Käfer trottet hinter den Imps her. Der Dieb sieht ihn und lässt die Imps in Ruhe. | neu |
| **Attentäter** | den Verwundbaren: Heiler, Schützen, Zauberer, Verwundete | um die Front herum | Der Dunkelelf schleicht am Ritter vorbei zum Zauberer. | Stil `assassin` |
| **Unterstützer** | Verbündete: heilen, stärken, verfluchen; Gegner nur zur Not | hinten, bei den Verbündeten | Die Sukkubus bleibt hinter den Orks und heilt. | Stil `support` |

**Warum der Wächter:**
- Er trennt die Rolle des Unterstützers in zwei klare Bilder: der **Schild** (Konter gegen den, der Verbündete bedroht, dazwischen stellen) und die **Hand** (heilen, stärken). Den Konter macht heute der Stil `support`.
- Er ist die Antwort auf die Imp-Sonde (`docs/kampfsystem.md`): Bei 91 von 109 toten Imps stand kein freier Kämpfer in der Nähe. Ein Frontliner sucht den Kampf, ein Wächter bleibt.
- Mit Frage 1 und gleichen Regeln für alle schützt er schon dadurch, dass er da ist: Der Dieb sieht neben den Imps einen Käfer (Lage 1 : 2,7) und dreht ab. Man sieht, warum die Imps leben.
- Er passt zu „Räume sind Vorarbeiter“: Eine Wache, ein Wachposten oder der Imp-Trupp gibt ihm seinen Schützling.
- Kandidaten: Ritter, Dunkelritter, Zwerg, Golem, Käfer.

**Erwogen und nicht als Rolle:**
- **Schütze:** Abstand halten ist eine Haltung (Frage 3), keine Rolle. Ein Bogenschütze kann Frontliner sein (schießt den Nächsten) oder Attentäter (schießt den Heiler).
- **Anführer:** Rufen, Sammeln und Anfeuern sind Fähigkeiten, die jede Rolle haben kann.

**Rolle aus Rasse und Klasse:** Bis es Klassen gibt, gibt die Rasse die Rolle (wie heute der Stil). Später gibt die Klasse sie (`docs/klassen.md`):
- Krieger, Barbar: Frontliner.
- Waffenmeister, Paladin: Wächter.
- Jäger, Scharfschütze, Schurke: Attentäter.
- Priester, Alchemist: Unterstützer.
- Der Zauberer: Attentäter mit Abstand.

## Frage 3: wie? Die Haltung

- Die lauteste der drei Stimmen STR (stürmen), DEX (plänkeln) und WIS (halten) gibt die Haltung, mit einem Grundton aus der Rolle.
- Heute steht die Haltung fest je Art (`STANCE_OF`). Künftig kann ein Frontliner-Ork stürmen und ein Frontliner-Zwerg die Linie halten: beide vorne, aber man sieht den Unterschied.
- Reichweite bleibt wichtig: Wer schießt, hält Abstand, egal wie laut der Muskel ist.

## Fähigkeiten der Rassen: nur eine Ideensammlung

**Nicht entschieden** (Nutzer: „nur ein Spitball“). Das wird eigens besprochen, zusammen mit allen aktiven und passiven Fähigkeiten der Rassen (`docs/faehigkeiten.md`).

**Was das Gerüst verlangt, ist nur eines:** Jede Fähigkeit wirkt über die Lage, die Schwelle oder die Rolle. Dann bleibt das System verständlich, egal wie viele Fähigkeiten es gibt. Furcht zum Beispiel hebt die Schwelle der Gegner, und Frage 1 erledigt den Rest: Sie fliehen.

Die Ideen bisher:
- **Rudel** (Orks, Goblins, Hunde): Artgenossen in der Nähe senken die Schwelle; Orks unter Orks sind zufriedener. Das passt zur Idee einer Spezialisierung auf die Horde (`docs/kampagne.md`).
- **Rufe als Tabelle,** neben dem Hilferuf, der schon im Spiel ist:
  - der Kriegsschrei der Orks: stärkt die eigene Seite kurz;
  - das Gebrüll von Troll, Drache oder Dämon: macht den Gegnern Angst;
  - das Heulen der Hunde: ruft das Rudel.
- **Die Kette des Nutzers:** Wer einen Ruf hört und selbst einen hat, stimmt mit seinem eigenen ein. Die Horde rollt als Welle an. Begrenzt dadurch, dass jede Kreatur nur alle paar hundert Ticks ruft und ein Rausch sich nicht stapelt.

## Lesbarkeit: warum tut sie das?

- **Gedanken über dem Kopf**, wenn sich eine Antwort ändert (wie heute 🆘): 💢 greift an, 😱 flieht, 🛡️ wacht, 🗡️ jagt, 😨 hat Angst.
- **Eine Warum-Zeile** im Panel der Kreatur, in Worten, zum Beispiel:
  - „Greift an: Wir sind 3 Orks wert, sie 1,5. Ich brauche 1 : 2.“
  - „Flieht: allein gegen einen Ritter (1 : 3,5).“
  - „Hält: bewacht die Imps.“
- Das ist dieselbe Art Anzeige wie die Abwägung der Wünsche im Inspektor (`docs/desires.md`).

## Wo es scheitern kann, und was dagegen hilft

1. **Die Schätzung trifft nicht.** Flieht ein Ork vor einem Kampf, den er gewonnen hätte, wirkt er dumm statt vorsichtig. Dagegen: die gemessenen Werte in Orks; beim Bauen eine Probe, ob die Lage den Ausgang echter Kämpfe vorhersagt.
2. **Unsichtbare Gründe.** Dagegen: nur zählen, was die Kreatur sieht; die Warum-Zeile.
3. **Kämpfe zerfasern.** Zu viel Flucht heißt, es passiert nichts: Pendeln, zwei vorsichtige Gruppen belauern sich, Helden fliehen endlos, und das Level läuft in die Zeit. Dagegen:
   - Abstand zwischen Angreifen und Abbrechen;
   - Flucht kostet Ausdauer (gibt es);
   - Ziele schieben: Die Helden wollen zum Thron, die Horde verteidigt ihr Dungeon.
   - Offene Regelfrage für später: Was tut ein Held, der flieht? Zurück zu seiner Gruppe, oder verlässt er das Dungeon und gilt als vertrieben?
4. **Zu viel Mechanik.** Dagegen: Jede Stimme ist ein Satz, und alles wirkt über zwei Zahlen (Lage und Schwelle).
5. **Fluchtlawinen zu heftig.** Dagegen: Weisheit; messen.

## Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen (`tools/autoplay.js`: Ausgang der Level, tote Imps, wie oft welche Art flieht).

1. **Die vier Werte als Zahlen für jede Art** (`docs/klassen.md`, Schritt 1). Erst als Tabelle zum Durchsehen mit dem Nutzer, denn sie bestimmt jetzt auch, wie jede Art kämpft. Ändert am Spiel noch nichts.
2. **Lage und Schwelle** statt „Moral unter 40“, für beide Seiten; Warum-Zeile und Gedanken; die Prüfsteine als Tests.
3. **Die Rollen:** der Wächter neu; Frontliner, Attentäter und Unterstützer an ihren Platz. Das ist Schritt 2 des Kampf-Ökosystems (`docs/kampfsystem.md`).
4. **Die Fähigkeiten der Rassen**, nach einem eigenen Gespräch.
