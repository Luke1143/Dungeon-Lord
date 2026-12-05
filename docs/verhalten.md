# Kampfverhalten: wer kämpft, wer flieht, und warum — Entwurf zum Besprechen

**Stand:** 5.12.2026, Entwurf von Claude nach dem Wunsch des Nutzers. **Nichts davon ist im Spiel.** Erst besprechen, dann bauen.

## Der Wunsch des Nutzers

> „Ich würde gerne dynamisches Verhalten mit Bias aus Rasse, Klasse und Situation haben, eventuell auch durch Stats: Wer haushoch unterlegen ist, flieht sofort. Ein Ork nimmt den Kampf mit schlechteren Chancen vielleicht an, ein Dunkelelf nur, wenn er die Oberhand hat. […] Wenn der Spieler im Kampf zuschaut, sollte diegetisch verständlich sein, warum eine Kreatur so handelt: Orks stürmen rein, Goblins rennen weg, wenn sie dem Ritter begegnen. […] STR = Körpermasse (Bruteforce), DEX = Beweglichkeit (elegant), INT = Intelligenz (taktisch), WIS = Weisheit (strategisch). Passt das? […] Es sollte nicht überkomplex sein. Ich stelle mir die Attribute etwas vor wie ein pseudo-neuronales Netzwerk oder einen Teil des Gehirns, wobei jedes Attribut eine Stimme hat: je größer der Wert, desto lauter die Stimme.“

Dazu die drei Rollen des Nutzers (Frontliner, Attentäter, Unterstützer), die Frage nach einer vierten, und die Orks:
- **passiv:** mehr Moral und Zufriedenheit, je mehr Orks in der Nähe sind;
- **aktiv:** ein Kriegsschrei, der die Kriegsschreie anderer Kreaturen auslöst und kurz stärkt.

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
- **Die Werte:** Nur Stärke und Geschick sind Zahlen. **INT und WIS gibt es noch nicht**: `docs/klassen.md`, Abschnitt 10, Schritt 1.

## Die Idee: ein kleines Gehirn mit drei Fragen

Eine Kreatur im Kampf beantwortet immer wieder drei Fragen:

1. **Kämpfe ich?** Angreifen oder abbrechen. Das ist die neue Flucht.
2. **Gegen wen?** Das ist ihre **Rolle** (Frontliner, Wächter, Attentäter, Unterstützer).
3. **Wie?** Stürmen, halten oder plänkeln. Das ist ihre **Haltung**.

Auf jede Frage reden fünf Dinge mit, von fest bis wechselnd:

| | was es ist | was es beiträgt | ändert sich |
|---|---|---|---|
| **Rasse** (Art) | der Bauch | Grundmut (die Schwelle), Lieblingsrolle, eine passive und eine aktive Fähigkeit | nie |
| **Klasse** | die Ausbildung | die Rolle, Fähigkeiten, etwas Mut | mit jeder Klasse |
| **Werte** (STR, DEX, INT, WIS) | die vier Stimmen | wie laut Muskel, Gewandtheit, Kopf und Erfahrung reden | wachsen durch Tun |
| **Gaben** | der Charakter | Ausreißer: furchtlos, Hitzkopf, Feigling | selten |
| **Lage** | die Situation | Kräfteverhältnis, Wunden, Rudel, eigener Boden, Rufe | jeden Augenblick |

Das ist das „pseudo-neuronale Netz“ des Nutzers, und zwar genau so klein: **ein Neuron je Frage.**
- Die Lage gibt die Eingänge.
- Rasse und Klasse geben den Grundton.
- Jeder Wert ist eine Stimme, ihre Lautstärke ist der Wert (10 = ein gewöhnlicher Mensch, 20 = doppelt so laut).
- Gewichte werden nicht trainiert, sondern stehen in `TUNING`: lesbar, einstellbar, messbar (`tools/tune.js`).
- **Lernen tut das Netz trotzdem: über die Werte.** Ein Ork, der lange in der Bibliothek sitzt, wird klüger und kämpft dann auch klüger. Ein Goblin, der viele Kämpfe überlebt, wird weise und rennt nicht mehr bei jedem Ritter.

## Frage 1: Kämpfe ich? Lage gegen Schwelle

### Die Lage: wie stark ist meine Seite hier?

- **Kampfkraft** einer Kreatur = Leben (durch die Rüstung verstärkt) × Schaden je Tick. Ein Ritter mit dicker Rüstung zählt so viel mehr als ein Goblin.
- **Lage** = die Kampfkraft der eigenen Seite im Umkreis ÷ die der Gegner im Umkreis. Leben und Schaden werden je Seite erst zusammengezählt, dann malgenommen: Drei Orks sind so neunmal so stark wie einer, nicht dreimal. Das ist das alte Gesetz der Schlacht (Lanchester), und es macht Rudel und Überzahl sichtbar wichtig.
- Der Umkreis ist etwa 8 Felder. Weisheit sieht weiter (siehe unten).
- Grobe Zahlen zum Gefühl (Kampfkraft aus den Arten von heute):

  | wer gegen wen | Lage |
  |---|---|
  | Goblin gegen Ritter | 0,08: haushoch unterlegen |
  | Ork gegen Ritter | 0,4 |
  | zwei Orks gegen Ritter | 1,7 |
  | fünf Goblins gegen Ritter | 2 |
  | Troll gegen Ritter | 1,1 |
  | Troll gegen Drache | 0,1 |
  | Dunkelelf gegen Zauberer | 1,5 |
  | Dunkelelf gegen Ritter | 0,2 |
  | Dieb gegen Imps | unendlich (Imps schlagen nicht zurück) |
  | Dieb gegen Imps mit einem Käfer daneben | 0,08 |

### Die Schwelle: ab welcher Lage eine Kreatur angreift

Jede Rasse hat eine **Schwelle**. Die Kreatur greift an, wenn die Lage mindestens so groß ist:
- **Unter 1 = mutig:** Sie kämpft auch unterlegen. Ein Ork mit 0,5 nimmt einen Kampf an, in dem der Gegner doppelt so stark ist.
- **Über 1 = vorsichtig:** Sie will die Oberhand. Ein Dunkelelf mit 1,2 greift nur an, wenn er klar vorne liegt.

Erste Schätzung (wird gemessen):

| Art | Schwelle | Bild |
|---|---|---|
| Barbar (Held) | 0,4 | stürzt sich in alles |
| Ork | 0,5 | stürmt, sobald ein Kamerad da ist |
| Troll, Dämon | 0,5 | groß, und weiß es |
| Ritter, Paladin (Helden) | 0,5 | weicht nur dem Hoffnungslosen |
| Dunkelritter, Zwerg, Käfer | 0,7 | steht, wo er steht |
| Drache | 0,8 | stolz, aber nicht dumm |
| Hund | 0,9 | jagt im Rudel |
| Mensch (Warlock), Sukkubus, Echse | 1,0 | nüchtern |
| Dunkelelf, Elf, Bogenschütze, Zauberer | 1,2 | nur mit der Oberhand |
| Spinne | 1,3 | lauert, schlägt zu, wenn es sicher ist |
| Goblin, Fliege | 1,5 | feige allein, frech im Rudel |
| Dieb | 1,6 | meidet jeden fairen Kampf |
| Untote | keine | kennen keine Furcht, wie heute |
| Imps, Arbeiter | keine | fliehen immer, wie heute |

Die Burg der Helden gibt einen Faktor dazu (`keep.profile`, wo heute schon die Koordination steht): Das panische Dorf × 1,5, das gedrillte Lager × 0,8. So werden die Persönlichkeiten der Burg im Kampf sichtbar.

### Die Wunden

- Wunden heben die Schwelle: Wer halb tot ist, braucht eine bessere Lage.
- Das ersetzt die heutige Moral-Grenze 40. Treue und Zufriedenheit bleiben drin, wie in `moraleOf`: Unzufriedene kämpfen schlechter.

### Hin und zurück (damit niemand zappelt)

- Angreifen ab **Lage ≥ Schwelle**. Abbrechen erst unter **¾ der Schwelle**.
- Wer abgebrochen hat, kehrt erst bei der **1,2-fachen Schwelle** zurück.
- So hält ein Kampf, der knapp kippt, und eine Kreatur pendelt nicht an der Grenze hin und her (das kennen wir von den Imps, `docs/run-balancing.md`).
- Entschieden wird alle paar Ticks und bei Ereignissen (neuer Gegner, Treffer, Ruf), nicht jeden Tick.

### Fluchtlawinen

Wer flieht, fehlt seiner Seite: Die Lage der anderen sinkt, vielleicht fliehen sie auch. Das ist gewollt, so sieht eine Schlacht aus, die bricht. Weisheit und Rudel bremsen es. Messen, ob es zu leicht kippt.

## Die vier Stimmen

Zur Frage des Nutzers, ob die Bedeutung passt: **Ja.** Ich würde INT und WIS nur schärfer trennen:
- **INT ist der Augenblick:** Ist *dieser* Kampf klug? Wen treffe ich, wo stehe ich?
- **WIS ist das Ganze:** Wie überlebe ich, wie überleben wir? Ruhe, Zusammenhalt, rechtzeitig und geordnet zurück.

Das passt zu `docs/klassen.md`: Dort gibt Weisheit schon Widerstand gegen Furcht und Moral, und Intelligenz bekommt außerhalb der Zauber endlich eine Aufgabe im Kampf.

| Stimme | sagt | Frage 1: kämpfe ich? | Frage 2: gegen wen? | Frage 3: wie? |
|---|---|---|---|---|
| **STR**, Muskel | „Ich bin stärker.“ | senkt die Schwelle; Wunden schrecken weniger | den Größten, den Nächsten | **stürmen**: nachsetzen, mitten hinein |
| **DEX**, Gewandtheit | „Ich bin schneller.“ | greift eher an, wenn sie schneller ist als der Gegner, bricht aber auch früher ab | wen sie erreicht, ohne festzustecken | **plänkeln**: zuschlagen, zurück, an die Flanke, Abstand halten |
| **INT**, Kopf | „Rechne nach.“ | zieht die Schwelle zur Vernunft (1): weniger tollkühn, weniger feige | das klügste Ziel: Heiler, Schützen, Verwundete | die beste Stelle: Flanke, nicht vor den Schild |
| **WIS**, Erfahrung | „Bleib ruhig, bleib bei den Deinen.“ | sieht weiter (wer noch kommt, wer ruft); Wunden und Furcht machen weniger Panik | wer einem Verbündeten droht | **halten**: die Linie, den Schützling; Rückzug geordnet zu den Eigenen statt kopflos weg |

Das gibt die Bilder des Nutzers von selbst:
- **Der Ork** (viel STR, wenig INT und WIS): Der Muskel schreit, der Kopf flüstert. Er stürmt, auch wenn es nicht klug ist.
- **Der Goblin** (viel DEX, wenig STR und WIS): Allein vor dem Ritter rennt er. Kommen Orks dazu, dreht er um und sticht von der Flanke.
- **Der Dunkelelf** (viel DEX und INT): Er rechnet. Mit der Oberhand schlägt er zu, und zwar beim Zauberer, nicht beim Ritter. Kippt die Lage, ist er weg.
- **Der weise alte Ork** (ein Ork mit gewachsener WIS): Er stürmt immer noch, aber er bleibt bei den anderen und zieht sich zurück, bevor er stirbt. Sein Verhalten ist durch Tun gewachsen.

Die Formel als Skizze (Zahlen sind Vorschläge, alles in `TUNING`):

```
schwelle = Rasse × Klasse × Gaben × Burg (nur Helden)
schwelle × (1 − 0,25 × (STR/10 − 1))           Muskel: STR 14 → × 0,9, STR 18 → × 0,8
schwelle + (1 − schwelle) × min(1, 0,3 × INT/10)  Kopf: zieht zur 1, INT 6 → 18 %, INT 14 → 42 %
schwelle × (1 + 1,5 × Wunde × (1 − WIS/25))     Wunde = 1 − Leben/Höchstleben; Weisheit dämpft
schwelle × Rudel                                 Ork: × 0,9 je Ork in 6 Feldern, bis × 0,6
Umkreis der Lage = 8 + WIS/4 Felder               Weitblick
```

## Frage 2: gegen wen? Die vier Rollen

Die drei Rollen des Nutzers, und als vierte der **Wächter**:

| Rolle | wen | wo | so sieht es aus | heute |
|---|---|---|---|---|
| **Frontliner** | den nächsten Gegner, am liebsten den, der schon kämpft | vorne, mittendrin; bindet und tankt | Die Orks stürmen in die Helden. | Stil `fighter` |
| **Wächter** *(neu)* | wer seinem Schützling droht | bei seinem Schützling: Imps, Heiler, Thron, Tür | Der Käfer trottet hinter den Imps her. Der Dieb sieht ihn und lässt die Imps in Ruhe. | neu |
| **Attentäter** | den Verwundbaren: Heiler, Schützen, Zauberer, Verwundete | um die Front herum | Der Dunkelelf schleicht am Ritter vorbei zum Zauberer. | Stil `assassin` |
| **Unterstützer** | Verbündete: heilen, stärken, verfluchen; Gegner nur zur Not | hinten, bei den Verbündeten | Die Sukkubus bleibt hinter den Orks und heilt. | Stil `support` |

**Warum der Wächter:**
- Er trennt die Rolle des Unterstützers in zwei klare Bilder: der **Schild** (Konter gegen den, der Verbündete bedroht, dazwischen stellen) und die **Hand** (heilen, stärken). Den Konter macht heute der Stil `support`.
- Er ist die Antwort auf die Imp-Sonde (`docs/kampfsystem.md`): Bei 91 von 109 toten Imps stand kein freier Kämpfer in der Nähe. Ein Frontliner sucht den Kampf, ein Wächter bleibt.
- Mit Frage 1 schützt er schon dadurch, dass er da ist: Der Dieb (Schwelle 1,6) sieht neben den Imps einen Käfer (Lage 0,08) und dreht ab. Das ist diegetisch: Man sieht, warum die Imps leben.
- Er passt zu „Räume sind Vorarbeiter“: Eine Wache, ein Wachposten oder der Imp-Trupp gibt ihm seinen Schützling.
- Kandidaten: Ritter, Dunkelritter, Zwerg, Golem, Käfer.

**Erwogen und nicht als Rolle:**
- **Schütze:** Abstand halten ist eine Haltung (Frage 3), keine Rolle. Ein Bogenschütze kann Frontliner sein (schießt den Nächsten) oder Attentäter (schießt den Heiler).
- **Anführer:** Rufen, Sammeln und Anfeuern sind Fähigkeiten, die jede Rolle haben kann (die Rufe unten). Ein Ork-Frontliner mit Kriegsschrei führt, ohne eine eigene Rolle zu brauchen.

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

## Rufe: Hilferuf, Kriegsschrei, Gebrüll

Der Hilferuf ist schon ein Ruf. Daraus wird eine **Tabelle der Rufe**: Neuer Ruf = neue Zeile, kein neuer Code.

| Ruf | wer ruft | wann | wer hört | was er tut | |
|---|---|---|---|---|---|
| **Hilferuf** 🆘 | jeder | getroffen oder auf der Flucht | eigene Seite, 12 Felder | Frontliner und Wächter kommen | im Spiel |
| **Kriegsschrei** 📣 | Orks (ihre aktive Fähigkeit) | wenn er angreift | eigene Seite, 10 Felder | **Kampfrausch**, etwa 30 Ticks: Schwelle × 0,7, Schaden + 15 % | neu |
| **Gebrüll** | Troll, Drache, Dämon | wenn er angreift | Gegner, 6 Felder | **Furcht**, etwa 30 Ticks: Schwelle × 1,4; WIS hält dagegen | neu |
| **Heulen** | Hunde | wenn sie Beute stellen | Hunde, 16 Felder | das Rudel kommt | neu |
| **Sammelruf** | eine Klasse, später | wenn Verbündete fliehen | eigene Seite | Fliehende kehren um | später |

**Die Kette, wie der Nutzer sie beschreibt:**
- Wer einen Ruf hört und selbst einen Ruf hat, stimmt ein. Ein Ork schreit, die Orks um ihn schreien mit, der Troll brüllt, die Hunde heulen: Die Horde rollt als Welle an.
- Jede Rasse antwortet mit **ihrem** Ruf, mit seiner eigenen Wirkung. Der Ork stärkt die Seinen, der Troll macht den Gegnern Angst.
- **Begrenzt:** Jede Kreatur ruft höchstens einmal in etwa 120 Ticks. Der Rausch stapelt sich nicht, er frischt nur auf. So endet die Kette von selbst.
- Die Wirkung geht als zeitlicher Effekt in `TIMED_EFFECTS` (game/13).

**Furcht als Waffe:** Gebrüll, das Wehklagen der Banshee oder die Aura eines Dämons heben die Schwelle der Gegner, und Frage 1 erledigt den Rest: Sie fliehen. Eine einzige Zahl (die Schwelle) trägt also Mut, Rausch, Furcht, Rudel und Wunden.

**Das Rudel der Orks (passiv):**
- Je Ork in 6 Feldern sinkt die Schwelle (× 0,9, bis × 0,6).
- Im Dungeon steigt die Zufriedenheit, wenn Orks unter Orks leben. Das passt zu den Vorlieben (`docs/vorlieben.md`) und zur Idee einer Spezialisierung auf die Horde (`docs/kampagne.md`): Wer auf Orks setzt, bekommt mutigere Orks.
- Goblins, Hunde und Fliegen bekommen auch ein Rudel, jeweils mit ihrer Art.

## Lesbarkeit: warum tut sie das?

- **Gedanken über dem Kopf**, wenn sich eine Antwort ändert (wie heute 🆘): 💢 greift an, 😱 flieht, 🛡️ wacht, 🗡️ jagt, 📣 schreit, 😨 hat Angst.
- **Eine Warum-Zeile** im Panel der Kreatur, in Worten, zum Beispiel:
  - „Greift an: 3 Orks gegen einen Ritter (Lage 3 : 1, braucht 1 : 2).“
  - „Flieht: allein gegen einen Ritter (1 : 12).“
  - „Hält: bewacht die Imps.“
- Das ist dieselbe Art Anzeige wie die Abwägung der Wünsche im Inspektor (`docs/desires.md`).

## Was bleibt, wie es ist

- **Untote** kennen keine Furcht, **Imps** und Arbeiter fliehen immer, der **Lord** hält den Thron.
- **Berserker**, die Gabe **furchtlos** und der Kampf auf Leben und Tod in der Arena: kein Abbrechen.
- **Kein neuer Zufall:** Entschieden wird ohne Würfel. Jede Kreatur ist trotzdem etwas anders, weil ihre Werte anders sind (gewürfelt bei der Geburt, gewachsen durch Tun) und weil sie Gaben hat. Das bleibt deterministisch (`docs/code-review.md`).
- **Gleiche Regeln für beide Seiten:** Was die Horde kann, können die Helden, und was der Spieler in Besessenheit tut, tut er selbst.

## Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen (`tools/autoplay.js`: Ausgang der Level, tote Imps, wie oft welche Art flieht).

1. **Lage und Schwelle statt „Moral unter 40“:** die Schwellen je Art, Wunden, hin und zurück, Rudel der Orks, Warum-Zeile und Gedanken. Ohne INT und WIS (alle 10). Danach sieht man schon: Goblins rennen vor Rittern, Orks stürmen zu zweit.
2. **Die vier Werte als Zahlen** (`docs/klassen.md`, Schritt 1). Die Stimmen wirken auf Schwelle und Haltung.
3. **Die Rollen:** der Wächter neu; Frontliner, Attentäter und Unterstützer an ihren Platz. Das ist Schritt 2 des Kampf-Ökosystems (`docs/kampfsystem.md`).
4. **Die Rufe:** Kriegsschrei der Orks mit Kette, dann Gebrüll und Furcht, Heulen.

## Fragen an den Nutzer

- **A. Die vier Stimmen** so: STR Muskel („ich bin stärker“), DEX Gewandtheit („ich bin schneller“), INT Kopf (ist dieser Kampf klug, wen treffe ich), WIS Erfahrung (Ruhe, Zusammenhalt, rechtzeitig zurück)? *Empfehlung: ja.*
- **B. Die vierte Rolle:** der Wächter? Oder Anführer oder Schütze? *Empfehlung: Wächter. Anführen und Schießen werden Fähigkeit und Haltung.*
- **C. Die Helden** nach denselben Regeln, mit niedrigen Schwellen (sie weichen nur dem Hoffnungslosen; die Burg macht sie mutiger oder ängstlicher)? Heute fliehen sie nie. *Empfehlung: ja. Erst damit schützt ein Wächter die Imps, schon weil er da ist. Das verschiebt das Balancing und wird gemessen.*
- **D. Die Reihenfolge:** zuerst Schritt 1 ohne INT und WIS, die Werte danach? *Empfehlung: ja. Schritt 1 ist sofort im Spiel zu sehen, und die Werte kommen dann mit dem Klassensystem.*
- **E. Ein einzelner Ork gegen einen Ritter** (Lage etwa 1 : 2,4): Soll er trotzdem stürmen (dummer, mutiger Ork) oder auf einen Kameraden warten (Ork mit Rudelgefühl)? *Empfehlung: warten, bis ein zweiter Ork oder irgendein Verbündeter da ist, dann mit Kriegsschrei gemeinsam. Das ist eine einzige Zahl und lässt sich jederzeit drehen.*
