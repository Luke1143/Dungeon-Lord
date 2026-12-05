# Kampfverhalten: wer kämpft, wer flieht, und warum — Entwurf zum Besprechen

**Stand:**
- 5.12.2026: Entwurf von Claude nach dem Wunsch des Nutzers.
- 5.12.2026, Antworten des Nutzers: die vier Stimmen ja, der Wächter ja, gleiche Regeln für alle. Die Werte sollen entscheiden, nicht die Rasse. Die Fähigkeiten der Orks waren eine erste Idee; die Fähigkeiten der Rassen werden noch eigens besprochen.
- 5.12.2026, dritte Runde: die Werte jeder Art als Vorschlag, durchgerechnet (Abschnitt „Die Werte jeder Art“). Die Rechnung hat zwei Regeln vereinfacht (DEX, INT).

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
- **Muskel (STR):** Wer doppelt so stark ist wie ein Mensch, braucht nur die halbe Lage; wer halb so stark ist, die doppelte.
- **Kopf (INT):** zieht die Schwelle ein Stück zur Vernunft, und vernünftig ist **1,3 : 1**, nicht 1 : 1: Ein Kampf bei Gleichstand ist ein Münzwurf um das eigene Leben. So wird ein kluger Ork vorsichtiger und ein kluger Goblin mutiger.
- **Gewandtheit (DEX):** ändert nicht, *ob* sie angreift, sondern *wie* (plänkeln) und dass sie **früher geht**: zuschlagen und weg.
- **Erfahrung (WIS):** Sie bleibt länger, wenn es knapp wird. Kleine Wunden und Furcht machen ihr weniger aus, und sie sieht weiter.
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
muskel   = 2 ^ (−(STR − 10) / 7)                  STR 17 (doppelt so stark wie ein Mensch) → 0,5
schwelle = muskel + (1,3 − muskel) × min(0,8; 0,03 × INT)     Kopf: 3 % je Punkt zur Vernunft (1,3)
schwelle × Wunden × Gaben × Fähigkeiten (später)  Wunden: kleine schrecken Erfahrene kaum, große schon
gehen    = schwelle × (0,75 + 0,01 × (DEX − 10) − 0,015 × (WIS − 10))
Umkreis der Lage = 8 + WIS/4 Felder               Weitblick
angreifen ab Lage ≥ schwelle; gehen unter „gehen“; zurück ab 1,2 × schwelle
```

Verworfen nach der Rechnung (siehe „Die Werte jeder Art“): „Gewandtheit traut sich mehr, wenn sie schneller ist als der Gegner“, und der Kopf zieht zu 1 : 1.

## Die vier Stimmen (entschieden)

INT ist der Augenblick (ist *dieser* Kampf klug, wen treffe ich, wo stehe ich), WIS das Ganze (Ruhe, Zusammenhalt, rechtzeitig und geordnet zurück). Das passt zu `docs/klassen.md`: Dort gibt Weisheit schon Widerstand gegen Furcht und Moral, und Intelligenz bekommt außerhalb der Zauber eine Aufgabe im Kampf.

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

## Die Werte jeder Art (Vorschlag, 5.12.2026)

Zum Durchsehen. Erst wenn die Werte zum Bild der Arten passen, wird gebaut.

**Wie die Zahlen entstehen:**
- **Skala:** 10 ist ein gewöhnlicher Mensch.
- **STR** kommt aus der heutigen Stärke und dem Leben, also aus der Körpermasse. Gemessen wird, wie viel rohe Kraft in ihr steckt, verglichen mit einem Menschen. **7 Punkte mehr heißt doppelt so viel.** Eine Fliege hat 1, ein Goblin 5, ein Ork 14, ein Troll 19, ein Drache 29.
  - Rechnung: STR = 10 + 7 × log₂ √(Stärke/3 × Leben/22).
- **DEX** kommt aus dem heutigen Geschick: Geschick 11 ergibt 10 (DEX = 5 + Geschick ÷ 2,2).
- **INT und WIS** gibt es noch nicht. Sie sind von Hand gesetzt, nach der Natur der Art (`docs/klassen.md`, 4.5) und ihrem Bild.
- **Eine Ausnahme von der Rechnung:** Der Lich bekäme aus seinem Leben STR 20, soll aber dürr bleiben (`docs/klassen.md`, Abschnitt 9). Er bekommt 8; seine Macht ist der Kopf.
- **Die Helden der Legion** sind heute eigene Arten, später Mensch und Klasse (`docs/klassen.md`, Schritt 7). Bis dahin gelten ihre Zeilen.

**Gerechnet ist mit der Skizze oben.** Die Lage misst den Wert in Orks auf Stufe 1 (`budget.js`).

**Lesart:**
- „Greift an ab 1 : 1,3“: Sie greift auch dann an, wenn die Gegner 1,3-mal so stark sind wie ihre Seite.
- „Greift an ab 1,5 : 1“: Ihre Seite muss anderthalbmal so stark sein.
- „Geht unter“: Ist die Lage schlechter, zieht sie sich zurück.
- Dazwischen hält sie stand, greift aber nicht an.

| Bezug | STR | DEX | INT | WIS | greift an ab | geht unter |
|---|---|---|---|---|---|---|
| Mensch | 10 | 10 | 10 | 10 | 1,1 : 1 | 1 : 1,2 |

### Die Horde

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Ork | 14 | 9 | 6 | 7 | 1 : 1,3 | 1 : 1,6 | stürmt, sobald ein Kamerad da ist; Hitzkopf |
| Troll | 19 | 7 | 4 | 8 | 1 : 1,9 | 1 : 2,6 | geht in fast alles hinein, nur nicht in den Drachen |
| Goblin | 5 | 15 | 9 | 5 | 1,5 : 1 | 1,4 : 1 | rennt vor jedem Starken; frech nur in großer Überzahl, und schnell wieder weg |
| Dunkelelf | 10 | 16 | 14 | 10 | 1,1 : 1 | 1 : 1,1 | rechnet: greift nur mit der Oberhand an und geht, sobald sie kippt |
| Sukkubus | 13 | 16 | 13 | 13 | 1 : 1 | 1 : 1,4 | nüchtern, bleibt bei den Ihren |
| Dämon | 23 | 9 | 11 | 6 | 1 : 1,6 | 1 : 2 | groß und zornig |
| Warlock | 7 | 10 | 15 | 10 | 1,3 : 1 | 1 : 1 | ein Gelehrter: meidet faire Kämpfe |
| Dunkler Priester | 9 | 10 | 11 | 15 | 1,2 : 1 | 1 : 1,3 | vorsichtig, aber ruhig |
| Dunkler Ritter | 21 | 8 | 10 | 12 | 1 : 1,6 | 1 : 2,3 | steht, wo er steht: ein Wächter |
| Drache | 29 | 9 | 16 | 18 | 1 : 1,4 | 1 : 2,3 | stolz, aber nicht dumm: acht Ritter greift er an, zwölf nicht |

### Die Bestien

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Imp | 7 | 11 | 7 | 5 | — | — | Arbeiter: weicht allem aus, was kämpft (feste Eigenheit) |
| Fliege | 1 | 17 | 1 | 2 | 2,4 : 1 | 2,3 : 1 | allein winzig und scheu; ihr Bild, der Schwarm, braucht eine Fähigkeit |
| Käfer | 17 | 8 | 2 | 8 | 1 : 1,8 | 1 : 2,4 | stur und gepanzert: ein geborener Wächter |
| Höllenhund | 7 | 19 | 4 | 5 | 1,3 : 1 | 1,2 : 1 | allein vorsichtig, zu dritt eine Meute; das Rudel braucht eine Fähigkeit |
| Echse | 13 | 10 | 3 | 6 | 1 : 1,3 | 1 : 1,6 | mutig wie ein Ork |
| Spinne | 11 | 12 | 6 | 9 | 1 : 1 | 1 : 1,3 | nüchtern; das Lauern wäre ihre Haltung |
| Dämonenbrut | 8 | 14 | 4 | 3 | 1,2 : 1 | 1,1 : 1 | jung und schreckhaft; wächst in den Mut hinein (Höllenreife) |

### Die Untoten: kennen keine Furcht

Ihre Werte entscheiden nicht, *ob* sie kämpfen, nur *gegen wen* und *wie*.

| Art | STR | DEX | INT | WIS | Bild |
|---|---|---|---|---|---|
| Skelett | 10 | 11 | 3 | 4 | aus einer Leiche erbt es die Werte des Toten (`docs/klassen.md`, Abschnitt 5) |
| Zombie | 17 | 6 | 1 | 2 | schwer und hirnlos |
| Ghul | 16 | 10 | 4 | 5 | ein Fresser |
| Geist | 10 | 23 | 8 | 11 | flüchtig |
| Banshee | 10 | 19 | 9 | 13 | klagt aus der Ferne |
| Vampir | 17 | 13 | 16 | 14 | ein Magier, der starb |
| Werwolf | 19 | 13 | 7 | 6 | ein Raubtier |
| Lich | 8 | 11 | 20 | 17 | bleibt dürr; seine Macht ist der Kopf |

### Die Legion

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Ritter | 17 | 7 | 10 | 13 | 1 : 1,4 | 1 : 2 | hält die Linie; weicht erst bei 1 gegen 2 |
| Paladin | 18 | 8 | 10 | 15 | 1 : 1,4 | 1 : 2,2 | wie der Ritter, noch ruhiger |
| Zwerg | 15 | 8 | 10 | 13 | 1 : 1,2 | 1 : 1,8 | stur |
| Riese | 23 | 6 | 6 | 8 | 1 : 2,2 | 1 : 2,9 | groß, und weiß es |
| Barbar | 13 | 10 | 7 | 6 | furchtlos | — | Berserker: kämpft bis zum Ende (seine passive Fähigkeit) |
| Elfenkrieger | 12 | 16 | 13 | 14 | 1 : 1 | 1 : 1,3 | nüchtern |
| Mönch | 10 | 17 | 11 | 17 | 1,1 : 1 | 1 : 1,3 | gewandt und ruhig |
| Bogenschütze | 9 | 15 | 10 | 11 | 1,2 : 1 | 1 : 1,1 | schießt lieber aus der Deckung |
| Zauberer | 10 | 10 | 16 | 12 | 1,1 : 1 | 1 : 1,2 | hält Abstand und rechnet |
| Dieb | 6 | 18 | 12 | 7 | 1,4 : 1 | 1,2 : 1 | meidet jeden fairen Kampf, jagt Wehrlose |
| Handwerker | 5 | 10 | 8 | 8 | — | — | Arbeiter (feste Eigenheit) |

### Fabelwesen und Himmlische

| Art | STR | DEX | INT | WIS | greift an ab | geht unter | Bild |
|---|---|---|---|---|---|---|---|
| Engel | 23 | 12 | 16 | 20 | 1 : 1,3 | 1 : 2,1 | unerschütterlich |
| Greif | 19 | 14 | 4 | 9 | 1 : 1,9 | 1 : 2,4 | ein Raubtier: stürzt sich hinein |
| Einhorn | 18 | 18 | 9 | 16 | 1 : 1,5 | 1 : 2 | stolz und ruhig |
| Phönix | 18 | 16 | 8 | 15 | 1 : 1,5 | 1 : 2,1 | brennt, und steht wieder auf |
| Schutzengel | 13 | 15 | 12 | 16 | 1 : 1,1 | 1 : 1,5 | bleibt bei seinem Schützling |
| Kitsune | 13 | 23 | 15 | 14 | 1 : 1 | 1 : 1,2 | schlau und flink |
| Gnom | 10 | 17 | 15 | 10 | 1,1 : 1 | 1 : 1,1 | ein Tüftler, kein Kämpfer |
| Dryade | 10 | 13 | 12 | 16 | 1,1 : 1 | 1 : 1,3 | heilt lieber, als zu kämpfen |
| Yule | 9 | 20 | 9 | 8 | 1,2 : 1 | 1 : 1 | frech, aber schnell weg |
| Fee | 6 | 22 | 12 | 9 | 1,4 : 1 | 1,3 : 1 | scheu; heilt aus der Ferne |
| Irrlicht | 4 | 23 | 6 | 10 | 1,7 : 1 | 1,5 : 1 | flackert davon |
| Golem | 21 | 5 | 2 | 10 | furchtlos | — | ein Gebilde ohne Angst, wie die Untoten (Vorschlag) |

### Die Bosse: furchtlos in ihrem Reich

| Art | STR | DEX | INT | WIS |
|---|---|---|---|---|
| Zwergenkönig | 23 | 8 | 12 | 15 |
| Artus | 21 | 9 | 13 | 16 |
| Herakles | 26 | 9 | 9 | 10 |
| Oberon | 20 | 16 | 17 | 17 |
| Dungeon Lord (hält den Thron) | 22 | 12 | 14 | 12 |

### Durchgerechnet: die Prüfsteine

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

**Frage E** (einzelner Ork gegen Ritter) beantworten jetzt die Werte:
- Ein frischer Ork greift allein nicht an, hält aber stand, wenn der Ritter kommt.
- Ist ein Kamerad da, stürmen beide.
- Ein Ork, der durch viele Kämpfe auf STR 17 gewachsen ist, stürmt auch allein: Er ist dann etwa 1,35 Orks wert und braucht nur noch 1 : 1,55.

### Was die Rechnung gezeigt hat

1. **Die meisten Bilder kommen aus den Werten allein:** Goblin, Ork, Troll, Dunkelelf, Ritter, Dieb und Drache, ohne eine einzige Zahl je Rasse.
2. **„Mutiger, wenn schneller als der Gegner“ ist gestrichen.** Fast jeder ist schneller als ein Ritter. Die Regel machte Goblins und Diebe mutig und verwischte genau die Bilder, um die es geht. Gewandtheit wirkt jetzt nur darauf, *wie* sie kämpft und *wann* sie geht.
3. **Der Kopf zieht zu 1,3 : 1, nicht zu 1 : 1.** Erst so greift der kluge Dunkelelf nur mit der Oberhand an.
4. **Rudel und Schwarm kommen nicht aus den Werten.**
   - Höllenhunde, Fliegen und Goblins in kleiner Zahl sind allein vorsichtig, wie ihre Körper es sagen.
   - Ihr Bild als Meute braucht eine Fähigkeit der Rasse.
   - Das ist eine Frage für das Gespräch über die Fähigkeiten.
5. **Wer wächst, wird mutiger.** Die Dämonenbrut ist jung und schreckhaft und wächst in den Mut hinein. Ein Ork, der viel gekämpft hat, stürmt am Ende auch allein.
6. **Der Barbar** ist heute schwächer als der Ritter (STR 13 gegen 17), obwohl er der Muskelberg sein soll. Für sein Verhalten ist das egal, er ist Berserker; für sein Aussehen nicht.
7. **Der Handwerker** hat aus den heutigen Zahlen STR 5. Nach dem Klassen-Entwurf wäre ein Mensch ohne Klasse 10. Als Arbeiter kämpft er nicht; es zählt erst bei der Arbeit.
8. **STR passt zum gemessenen Kampfwert.**
   - Aus STR allein lässt sich der Wert in Orks bei 29 von 45 Arten auf ein Viertel genau vorhersagen: 2 hoch ((STR − 14) ÷ 7). Zum Beispiel Goblin 0,41 statt 0,42, Troll 1,6 statt 1,5, Ritter 1,35 statt 1,5.
   - Weit darunter liegen nur Arten, deren Macht nicht im Körper steckt, sondern in Feuer, Flug, Heilung oder Zaubern: Drache, Engel, Lich, Vampir, Einhorn, Phönix, Greif, Werwolf.
   - Die Skala trägt also. Für die Fliege und die Bosse, die nie gemessen wurden, schätzt der Mut-Rechner den Wert so.

**Zum Ausprobieren:** Der Mut-Rechner (eine Seite in claude.ai, privat) rechnet genau so. Man stellt zwei Gruppen zusammen und sieht, wer angreift, standhält oder geht, und warum; die Werte lassen sich dort ändern.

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

1. **Die vier Werte als Zahlen für jede Art** (`docs/klassen.md`, Schritt 1). Der Vorschlag steht oben („Die Werte jeder Art“) und wird mit dem Nutzer durchgesehen, denn er bestimmt jetzt auch, wie jede Art kämpft. Ändert am Spiel noch nichts.
2. **Lage und Schwelle** statt „Moral unter 40“, für beide Seiten; Warum-Zeile und Gedanken; die Prüfsteine als Tests.
3. **Die Rollen:** der Wächter neu; Frontliner, Attentäter und Unterstützer an ihren Platz. Das ist Schritt 2 des Kampf-Ökosystems (`docs/kampfsystem.md`).
4. **Die Fähigkeiten der Rassen**, nach einem eigenen Gespräch.
