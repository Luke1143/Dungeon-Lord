# Persistente Kampagne: Wildnis, Gefolge und Reserve — Entwurf zum Besprechen

**Stand:** Vorschlag vom 5.12.2026 auf die Gedanken des Nutzers hin, gegen das Spiel geprüft und mit dem Computer-Spieler gemessen. Der Nutzer hat am selben Tag geantwortet (Abschnitt „Deine Antworten“):
- Die Wildnis (Schritt 1) ist entschieden und **seit dem 5.12.2026 im Spiel** (Abschnitt „Schritt 1 im Spiel“).
- Gefolge und Reserve sind noch offen; zwei Wege stehen zur Wahl. **Sie sind noch nicht im Spiel.**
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
  - ~~**Gerufen**~~ *(verworfen, Frage 5)*: Statt eines Rufs ziehen Kreaturen früherer Level von selbst nach, wenn das neue Dungeon ihnen gefällt (Abschnitt „Die Reserve: zwei Wege, noch offen“).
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

**Was der Spieler sieht** *(entschieden am 5.12.2026: Das Spiel verrät nicht, wer wo lebt)*:

- **Herausfinden gehört zum Spiel.** Weder das Biom noch eine Nachricht sagt, wer in einer Region lebt oder nicht lebt. Der Spieler baut einen Köder und sieht, wer kommt. So lernt er, welche Kreaturen wo zu finden sind.
- **Eine einzige Nachricht**, wenn alle geködert sind: „Die Wildnis von Grünfurt ist erschöpft: Alle Kreaturen, die hier lebten, dienen euch.“
- **Die Weltkarte** zeigt nur, was der Spieler selbst aus einer Region geholt hat, etwa „von hier: 2 Orks, 1 Spinne“. Was dort noch lebt, zeigt sie nie.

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

*(Erster Entwurf. Deine Antwort 4 macht daraus eine Reserve, die im Dungeon lebt und wandert, siehe „Die Reserve: zwei Wege, noch offen“.)*

- Wer nach dem Sieg **nicht im Gefolge** ist, bleibt in der eroberten Region, als ihre **Besatzung**.
- Auf der Weltkarte steht, wer wo wartet.
- Solange sie wartet, altert die Besatzung nicht, hungert nicht und will keinen Lohn, wie in der Stase.

### 4. Der Ruf: Verstärkung aus anderen Regionen *(verworfen am 5.12.2026)*

> Der Nutzer: „Das ist mir zu einfach, weil es ein ‚Ich bekomme Macht‘-Knopf ist, der andere Spielmechaniken trivialisiert, ohne Spielspaß.“
> An seine Stelle tritt das Nachziehen (Abschnitt „Die Reserve: zwei Wege, noch offen“). Der Entwurf bleibt hier stehen, damit man sieht, was verworfen wurde.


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
  - Ein Nachziehender kommt nur zu seinem Köder.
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

## Schritt 1 im Spiel (5.12.2026)

- **Im Code:** `FAUNA`, `rollFauna`, `wildHas` und `wildTake` in `game/15-horde.js`. Die Wildnis jeder Region steht in `campaign.fauna`, im Level in `state.war.fauna`, und was der Spieler von dort geholt hat, in `campaign.lured`.
  - Alle Köder ziehen daraus: die Köder-Tabelle `LURES` und die vier Sonderwege für Fliegen, Höllenhunde, Käfer und Warlocks. Der Warlock zieht aus den Dunkelelfen.
  - Außerhalb der Kampagne (Sandkasten, Tests) gibt es keine Wildnis, die Köder locken wie früher.
- **Die Zahlen:** Die Tabelle in Abschnitt 1 sagt, wie die Arten zueinander stehen. `FAUNA_SCALE` sagt, wie viele es sind. Gemessen (36 Orte, Siege im Angriff und in der Verteidigung; ohne Wildnis 27 und 19):

  | Maßstab | Angriff | Verteidigung | durch den Eingang je Level |
  |---|---|---|---|
  | 1 (die Tabelle, wie sie steht) | 22-9-5 | 15-11-10 | 8 statt 20 |
  | 2 | 23-9-4 | 18-11-7 | |
  | **3 (im Spiel)** | **26-7-3** | **19-7-10** | |

  - Bei Maßstab 1 gingen dem Computer-Spieler die Warlocks aus. Er baut als Köder fast nur eine Bibliothek, ein Mensch baut mehr verschiedene.
  - Maßstab 3 hält das Balancing, so wie du es wolltest. Das Fließband ist trotzdem weg: Statt 49 Warlocks in einem Level gibt es höchstens die Dunkelelfen der Region.
  - Die erste Spalte bekommt das Anderthalbfache, ohne Zufall: ein ruhiger Einstieg.
  - **Später:** Bringen Gefolge und Reserve ihre Stärke, wird der Maßstab gesenkt, in Richtung deines Beispiels mit 3 Fliegen, 2 Orks und 1 Höllenhund.
- **Die Weltkarte** zeigt nach einem Sieg, was von einer Region geholt wurde („Von hier geholt“). Was dort noch lebt, zeigt sie nie.

## Umsetzung in Schritten

Jeder Schritt wird mit dem Computer-Spieler gemessen.

1. **Die Wildnis:**
   - die Tabelle, das Würfeln, die Köder ziehen daraus;
   - die Nachricht „Die Wildnis ist erschöpft“, die Weltkarte mit dem, was der Spieler von dort geholt hat.
   - Messen: Gewinnt der Computer-Spieler noch so oft? Wie groß wird sein Heer? Danach die Zahlen einstellen.
   - Ist die Wildnis früh leer, braucht der Computer-Spieler vielleicht schon den Ruf aus Schritt 3.
2. **Das Gefolge:**
   - die Auswahl nach dem Sieg, der Start am Thron, die Fertigkeit.
   - Messen mit ganzen Läufen: die frühe Phase, Hunger und Unmut am Anfang.
3. **Die Reserve** *(noch offen, siehe „Die Reserve: zwei Wege“; der Ruf ist verworfen)*:
   - Weg B zuerst: Wer nicht folgt, wird ein wandernder Veteran und zieht unter den drei Bedingungen nach.
   - Danach Weg A: das lebende Dungeon, die Laune ohne Lord.
   - Messen: Wird der Lauf zu leicht?
4. **Später:**
   - Die Besatzung verteidigt ihre Region gegen die Heere der Guten.
   - Ein Bestiarium merkt sich über Läufe hinweg, welcher Köder welche Art lockt. Das ist nur Wissen, keine Stärke.

## Deine Antworten (5.12.2026)

1. **Endliche Köder:** ja.
2. **Die Zahlen der Wildnis** als Startpunkt: ja.
3. **Gefolge:** unsicher. Erst einmal so, aber darauf aufbauen und testen.
   - Deine Idee: Das Gefolge könnte ein Wert der **Spezialisierung** sein. Spezialisiert sich der Spieler auf Untote, Bestien oder die Horde?
   - Vielleicht sind die legendären Einheiten an den Gipfel einer Spezialisierung gebunden.
4. **Reserve:** ja. Wer nicht folgt, bleibt zurück und **lebt im Dungeon, das der Spieler gebaut hat.**
   - Vielleicht greifen die Guten diese Welten an und wollen besetzte Regionen zurückerobern.
   - Vielleicht wandern Kreaturen von selbst in andere Dungeons, die ihnen besser gefallen: Die böse Horde ist nicht diszipliniert.
5. **Der Ruf:** nein. Zu einfach, ein Knopf für Macht, der andere Mechaniken trivial macht.
6. **Veteranen von selbst:** eher nein. Dazu deine Idee: Kreaturen ziehen nach, wenn alle Wilden ihrer Art in der Region geködert sind und mindestens zwei weitere Bedingungen gelten. Eine riesige Reserve darf kein automatischer Sieg sein, sie muss sich geschmeidig ins Spiel fügen.

Noch keine endgültige Entscheidung über die Reserve. Beide Wege im nächsten Abschnitt findest du reizvoll.

## Die Reserve: zwei Wege, noch offen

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

### Vorschlag: Die Horde wandert (A und B in einem)

Die Reserve ist kein Lager, aus dem der Spieler schöpft. Sie ist eine Bevölkerung, die lebt und wandert.

- **Wer nicht folgt, bleibt zurück**, mit Namen, Stufe, Klasse und Ausrüstung. Er lebt im Dungeon seiner eroberten Region (A).
- **Die Horde ist nicht diszipliniert.**
  - Ohne Lord sinkt ihre Laune dort langsam: kein Lohn, keine Ordnung.
  - Wem es nicht mehr gefällt, der verlässt das Dungeon und ist wieder ein Wilder (B).
  - So schrumpft eine große Reserve von selbst, wenn niemand sich um sie kümmert.
- **Sie zieht in ein neues Dungeon nach**, wenn drei Dinge zusammenkommen:
  1. Die Wildnis ihrer Art in der Region des neuen Levels ist erschöpft. Erst wird vor Ort extrahiert (deine Bedingung).
  2. Das neue Dungeon gefällt ihr besser als ihr jetziges (die Vorlieben, `docs/vorlieben.md`). Wer ein gutes Dungeon für Orks baut, bekommt seine Ork-Veteranen zurück. Das ist dein „Ich gehe nur auf Orks“, das langsam ins Rollen kommt.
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
  - Ich würde mit B anfangen und A darauf aufbauen: das lebende Dungeon, die Laune ohne Lord, die Angriffe auf besetzte Regionen.
  - Schritt 1 (die Wildnis) braucht keine der beiden Entscheidungen.

### Spezialisierung (deine Idee zu Frage 3)

- Das Gefolge könnte an eine Spezialisierung gebunden sein: Untote, Bestien oder Horde. Wer sich spezialisiert, nimmt von dieser Gruppe mehr mit.
- Am Gipfel jeder Spezialisierung könnte eine legendäre Einheit stehen, etwa der Lich bei den Untoten und der Drache bei den Bestien. Für die Horde ist das noch offen.
  - Das passt zu „ein Lich je Dungeon“ (`docs/klassen.md`, 11.15).
- Offen, bis Gefolge und Reserve stehen. Erst messen (deine Antwort 3).

## Fragen an dich *(beantwortet am 5.12.2026, siehe „Deine Antworten“)*

1. **Endliche Köder:** Locken die Köder nur noch aus der Wildnis der Region, ohne endlosen Nachschub? *Empfehlung: ja. Untote aus Leichen und Gräbern und bekehrte Gefangene kommen weiter wie heute.*
2. **Die Zahlen der Wildnis** (Tabelle in Abschnitt 1) als Startpunkt? *Empfehlung: ja, eingestellt wird nach der Messung in Schritt 1.*
3. **Gefolge:** Grundwert 2 Imps und 1 Kreatur, die Fertigkeit gibt je Punkt 2 Imps oder 1 Kreatur mehr. Ein Fenster nach dem Sieg zeigt die Auswahl der Besten. *Empfehlung: ja.*
4. **Reserve als Besatzung:** Wer nicht folgt, bleibt in der eroberten Region und wartet dort wie in der Stase? *Empfehlung: ja.*
5. **Der Ruf:** ein Zauber für Gold, mit Reisezeit, nur aus eroberten Regionen, nur wenn der Köder steht und Platz ist? *Empfehlung: ja.*
6. **Kommen Veteranen auch von selbst?** Die Alternative: Steht ihr Köder, kommen Veteranen aus der Reserve von selbst, noch vor den Wilden. *Empfehlung: nein, nur auf Ruf. Sonst füllen die Veteranen jeden Platz, und das Anlocken vor Ort verliert seinen Sinn.*
