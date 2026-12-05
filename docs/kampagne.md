# Persistente Kampagne: Wildnis, Gefolge und Reserve — Entwurf zum Besprechen

**Stand:** Vorschlag vom 5.12.2026 auf die Gedanken des Nutzers hin, gegen das Spiel geprüft und mit dem Computer-Spieler gemessen. **Noch nicht im Spiel.**
Er arbeitet die Notiz „Kreaturen bleiben im Eroberungsmodus von Level zu Level“ in `docs/design.md` aus.

## Deine Gedanken

- **Ein Pool je Region:** Jede Region hat einen Pool an anlockbaren Kreaturen, etwa 3 Fliegen, 2 Orks und 1 Höllenhund. Der Spieler lernt, wie man welche Kreatur anlockt. In jedem Level probiert er aus, welche er hier „extrahieren“ kann.
- **Aus dem Seed:** Biom und Modifikatoren bestimmen mit, wer wo lebt. Die meisten Arten gibt es überall, aber in sehr verschiedener Zahl. In Wildnis und Wäldern leben eher Bestien, in verfluchten Gebieten Untote.
- **Eine Nachricht,** wenn alle Kreaturen einer Region rekrutiert sind.
- **Verstärkung aus anderen Regionen:** Der Spieler kann sie rufen.
- **Persistenz,** ohne das Balancing über den Haufen zu werfen. Nähme der Spieler alle Kreaturen mit, würde die eine Hälfte verhungern, bevor die Hühnerfarm steht. Die andere Hälfte würde rebellieren, bevor Taverne oder Arena stehen.
- **Eine Reserve,** aus der man schöpfen kann, zusätzlich zur Wildnis.
- **Ausbaubare Werte:** Sie sagen, wie viele Kreaturen von selbst ins nächste Level mitkommen, zum Beispiel ein Teil der besten Imps.

## Kurzfassung

- **Jede Kreatur lebt irgendwo auf der Karte:**
  - wilde Kreaturen in ihrer Region;
  - deine im Dungeon, im Gefolge des Lords oder als Besatzung einer eroberten Region.
- **Drei Wege ins Level:**
  - **Gelockt:** Ein Köder holt wilde Kreaturen aus der Region, in der das Level spielt.
  - **Gefolgt:** Die besten Imps und Kreaturen gehen mit dem Lord ins nächste Level. Wie viele, ist eine Fertigkeit.
  - **Gerufen:** Der Lord ruft Kreaturen aus seinen eroberten Regionen, seine Veteranen und die Wilden, die dort noch leben. Das ist die Verstärkung aus anderen Regionen.
- **Ein Tor für alle:**
  - Eine Kreatur kommt nur in ein Dungeon, das ihr bietet, was sie sucht (ihren Köder).
  - Sie kommt nur, solange dort Platz ist. Das sind die Obergrenzen der Köder, wie heute.
  - Darum kommt nie eine Menge an, die verhungert oder rebelliert. Die einzige Ausnahme ist das Gefolge, und das ist klein.
- **Die Wildnis ist endlich.**
  - Heute ersetzt ein Köder jeden Toten sofort, ohne Ende. Mit einer endlichen Wildnis zählt jeder Tod.
  - Das ist die größte Änderung am Balancing. Darum baue ich in Schritten und messe jeden.
- **Die Karte ändert sich nicht:** Die Wildnis wird mit einem eigenen Zufallsstrom gewürfelt und im Spielstand der Kampagne gespeichert.

## Was das Spiel heute tut (gemessen)

Der Computer-Spieler hat 36 Level gespielt: sechs Welten, die ersten vier Spalten der Karte, jeweils als Angriff. Gezählt wurde jede Kreatur des Spielers.

| | im Schnitt je Level |
|---|---|
| Kreaturen, die kommen | 29 (19,5 durch den Eingang gelockt, 10 aus Leichen und Gräbern aufgestanden) |
| davon getötet | 17 |
| verhungert | 0 |
| Wutanfälle | 0 |
| am Ende noch da | 12, fast alle auf Stufe 1 (428 von 441) |
| Imps am Ende | 5, zwei Drittel davon auf Stufe 3 bis 5 |

Was daraus folgt:

- **Die Köder sind heute ein Fließband.**
  - In Epsilon Goldfarm kamen in einem Level 49 Warlocks, und 95 Kreaturen starben.
  - Ein Tod kostet nur die Wartezeit, bis der Ersatz kommt, beim Warlock 50 bis 90 Ticks.
- **In einem Level steigt eine Kreatur kaum auf.** Erst über mehrere Level wird aus einem Rekruten ein Veteran. Das ist der Wert der Persistenz.
- **Die Imps lernen dagegen schnell.**
  - Die besten Imps mitzunehmen ist ein spürbarer Gewinn.
  - Es ist auch ohne Risiko: Imps essen nicht, schlafen nicht und wollen keinen Lohn.
- **Der Zeitplan eines Levels** (Median):
  - Der Schlafsaal steht bei Tick 440, die Hühnerfarm bei 750, die Bibliothek bei 1110.
  - Die erste gelockte Kreatur kommt meist zwischen Tick 1000 und 2000.
  - Eine Kreatur sucht nach etwa 770 Ticks Essen. Nach etwa 1400 Ticks ohne Essen beginnt sie zu verhungern.
  - Ein kleines Gefolge vom Start an bekommt also Essen, bevor es hungert. Eine ganze Armee bekäme es nicht. Deine Sorge stimmt.
- **Der Computer-Spieler baut wenige Köder** (Schlafsaal, Hühnerfarm, Bibliothek), Orks kommen bei ihm nie. Ein Mensch baut mehr. Am Fließband ändert das nichts.

## Der Vorschlag

### 1. Die Wildnis jeder Region

**Wer wo lebt:** eine Tabelle (`FAUNA`), eine Zeile je Art. Sie sagt, wie viele davon in einer gewöhnlichen Region leben und was Biom und Modifikatoren daran ändern. Eine neue Art ist eine neue Zeile. Die Zahlen sind ein Startpunkt, eingestellt wird nach Messung.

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
| Sukkubus, Dunkler Priester, Dunkler Ritter | je 1 | | |
| Banshee, Vampir (selten) | meist 0 | verflucht: oft 1 | |
| Dämon (selten) | meist 0 | Vulkan: manchmal 1 | |
| Lich, Drache (selten) | meist 0 | Lich: verflucht, uralt; Drache: Berg, Vulkan | |

**Die Regeln:**

- **Gewürfelt wird je Region aus dem Seed:**
  - die Zahl aus der Tabelle, mal Biom und Modifikatoren;
  - dazu ein Zufall zwischen halb und anderthalbfach.
  - Eine gewöhnliche Art fehlt in etwa jeder siebten Region ganz. So gibt es die meisten Arten fast überall, in sehr verschiedener Zahl (deine Regel).
- **Die erste Spalte der Karte** bekommt eine feste, großzügige Wildnis. Ihre Orte sind heute schon schlicht: ein ruhiger Einstieg, auch für die Messläufe.
- **Nicht aus der Wildnis kommen:**
  - Skelette und Zombies, die aus Leichen aufstehen;
  - Ghule aus Gräbern;
  - bekehrte Gefangene.
  - Die macht das Dungeon selbst, sie bleiben unbegrenzt wie heute.
  - Gefangene in einem Kerker der Region sind schon heute begrenzt: Wer sie befreit, hat sie.
- **Die Köder bleiben, wie sie sind.** Ihre Obergrenze sagt weiter, wie viele das Dungeon halten kann. Neu ist nur: Ist die Wildnis einer Art leer, kommt keine mehr.
- **Dunkler Priester und Dunkler Ritter** verlassen die Tabelle, sobald sie korrumpierte Helden werden. Der Warlock wird dann zum Dunkelelf (`docs/vorlieben.md`, entschieden).

**Was der Spieler sieht** (das Experiment):

- **Vor dem Level:**
  - Das Biom verrät die Richtung, etwa „Wald: Hier leben viele Bestien.“
  - Die Spionin aus den Ereignissen könnte zusätzlich die ganze Wildnis einer Region verraten.
- **Im Level:** Er baut einen Köder und sieht, wer kommt. Drei Nachrichten erklären es:
  - „Eure Arena ruft vergeblich: In dieser Gegend leben keine Orks.“ (Der Köder steht, aber die Wildnis hatte nie welche.)
  - „Der letzte Ork dieser Gegend ist zu euch gekommen.“ (Die Wildnis einer Art ist leer.)
  - „Die Wildnis von Grünfurt ist erschöpft: Alle Kreaturen, die hier lebten, dienen euch.“ (Deine Nachricht. Dazu kommt der Hinweis, dass der Lord Verstärkung rufen kann, Abschnitt 4.)
- **Danach** zeigt die Weltkarte, was er über eine Region weiß, etwa „Orks: 2 von 3 rekrutiert“ oder „Spinnen: keine“.

### 2. Das Gefolge: Die Besten gehen mit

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

### 3. Die Reserve: die Besatzung der eroberten Regionen

- Wer nach dem Sieg **nicht im Gefolge** ist, bleibt in der eroberten Region, als ihre **Besatzung**.
- Auf der Weltkarte steht, wer wo wartet.
- Solange sie wartet, altert die Besatzung nicht, hungert nicht und will keinen Lohn, wie in der Stase.

### 4. Der Ruf: Verstärkung aus anderen Regionen

- **Der Lord kann im Level rufen.** Das ist ein Zauber wie das Banner und kostet Gold. Er wählt aus einer Liste:
  - **Veteranen aus der Reserve,** mit Stufe, Ausrüstung und Namen;
  - **wilde Kreaturen,** die in seinen eroberten Regionen noch leben. Das ist deine Verstärkung aus anderen Regionen.
- **Dasselbe Tor wie beim Anlocken:**
  - Ein Gerufener kommt nur, wenn sein Köder steht und das Dungeon Platz hat.
  - Wer unterwegs ist, zählt schon mit.
  - Ein Ork folgt dem Ruf also erst, wenn eine Arena steht. So ruft niemand eine Armee in ein Dungeon, das sie nicht versorgen kann.
- **Die Reise kostet:**
  - Zeit: Je weiter die Region auf der Karte liegt, desto länger dauert es, bis der Gerufene am Eingang steht.
  - Gold, als Reisegeld.
- **Die Reichweite ist das eigene Reich:**
  - Gerufen wird nur aus eroberten Regionen. Die Kreaturen fremder Regionen kennen den Lord nicht.
  - Ein Artefakt oder eine Fertigkeit „Weiter Ruf“ könnte das später ändern.
- **Der Köder lockt immer die Wilden vor Ort, Veteranen kommen nur auf Ruf.** So bleibt das Extrahieren wichtig: Wer in einer Region nicht anlockt, nimmt von dort nichts Neues mit.

### 5. Was bleibt, wie es ist

- **Die Vault** bleibt der einzige Weg über das Ende eines Laufs hinaus.
  - Gefolge und Reserve gelten nur innerhalb eines Laufs.
  - Verliert der Lord, ist alles weg (Permadeath).
- **Die Gegner wachsen mit der Region, nicht mit dem Kader** (Notiz in `docs/design.md`).
  - Wird der Spieler durch seine Veteranen zu stark, stellen wir nach.
  - Die Hebel dafür sind das Gefolge, der Preis des Rufs und die Obergrenzen der Köder.
- **Die Karte** ändert sich nicht, `WORLD_GEN` bleibt.

### Deine zwei Sorgen

- **Verhungern, bevor die Hühnerfarm steht:**
  - Beim Start kommt nur das Gefolge, und das ist klein.
  - Alle anderen kommen einzeln, mit Abstand, und erst, wenn ihr Köder steht.
- **Rebellion, bevor Taverne oder Arena stehen:**
  - Ein Gerufener kommt nur zu seinem Köder.
  - Nach der Regel der Vorlieben gefällt der Köder-Raum seiner Art (`docs/vorlieben.md`: mindestens der Wohlfühlwert 0).
  - Ein Ork ohne Arena kommt gar nicht erst.
- **Neu dazu: Verluste zählen.**
  - Die Wildnis ist endlich, und ein Veteran ist mehr wert als ein Rekrut.
  - Damit wird wichtig, die eigenen Kreaturen zu schützen. Das passt zum Hilferuf und zu den Rollen im Kampf (deine Antwort A, `docs/kampfsystem.md`).

## Für die Umsetzung

- **`campaign.fauna[Region]`:** was in einer Region noch lebt.
  - Beim ersten Bedarf gewürfelt, mit einem eigenen Strom (`Seed|fauna|Region`), dann gespeichert.
  - So verschiebt eine spätere Änderung der Würfelregeln keinen laufenden Lauf.
- **`campaign.follow`:** das Gefolge für das nächste Level. **`campaign.reserve`:** die Besatzung je Region.
  - Beide im Format der Vault (`vaultEntryOf`, `restoreFromVault`): Art, Name, Stufe, Erfahrung, Werte und Ausrüstung.
- **Im Level** steht die Wildnis in `state.war.fauna` und wird mit dem Level gespeichert. Beim Sieg geht sie zurück in die Kampagne.
- **Die Köder fragen die Wildnis:**
  - `tickLures` fragt zusätzlich die Wildnis, ebenso die vier Sonderwege für Fliegen, Höllenhunde, Käfer und Warlocks.
  - Am besten werden die vier dabei Zeilen der Köder-Tabelle `LURES`.

## Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen.

1. **Die Wildnis:**
   - die Tabelle, das Würfeln, die Köder ziehen daraus;
   - die drei Nachrichten, die Anzeige im Level und auf der Karte.
   - Messen: Gewinnt der Computer-Spieler noch so oft? Wie groß wird sein Heer? Danach die Zahlen einstellen.
   - Ist die Wildnis früh leer, braucht der Computer-Spieler vielleicht schon den Ruf aus Schritt 3.
2. **Das Gefolge:**
   - die Auswahl nach dem Sieg, der Start am Thron, die Fertigkeit.
   - Messen mit ganzen Läufen: die frühe Phase, Hunger und Unmut am Anfang.
3. **Reserve und Ruf:**
   - die Besatzung, der Zauber, die Liste, Reise und Preis, die Weltkarte.
   - Messen: Wird der Lauf zu leicht?
4. **Später:**
   - Die Besatzung verteidigt ihre Region gegen die Heere der Guten.
   - Ein Bestiarium merkt sich über Läufe hinweg, welcher Köder welche Art lockt. Das ist nur Wissen, keine Stärke.

## Fragen an dich

1. **Endliche Köder:** Locken die Köder nur noch aus der Wildnis der Region, ohne endlosen Nachschub? *Empfehlung: ja. Untote aus Leichen und Gräbern und bekehrte Gefangene kommen weiter wie heute.*
2. **Die Zahlen der Wildnis** (Tabelle in Abschnitt 1) als Startpunkt? *Empfehlung: ja, eingestellt wird nach der Messung in Schritt 1.*
3. **Gefolge:** Grundwert 2 Imps und 1 Kreatur, die Fertigkeit gibt je Punkt 2 Imps oder 1 Kreatur mehr. Ein Fenster nach dem Sieg zeigt die Auswahl der Besten. *Empfehlung: ja.*
4. **Reserve als Besatzung:** Wer nicht folgt, bleibt in der eroberten Region und wartet dort wie in der Stase? *Empfehlung: ja.*
5. **Der Ruf:** ein Zauber für Gold, mit Reisezeit, nur aus eroberten Regionen, nur wenn der Köder steht und Platz ist? *Empfehlung: ja.*
6. **Kommen Veteranen auch von selbst?** Die Alternative: Steht ihr Köder, kommen Veteranen aus der Reserve von selbst, noch vor den Wilden. *Empfehlung: nein, nur auf Ruf. Sonst füllen die Veteranen jeden Platz, und das Anlocken vor Ort verliert seinen Sinn.*
