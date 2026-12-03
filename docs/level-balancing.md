# Balancing eines Levels (Roadmap Stufe 1)

Stufe 1 der Roadmap heißt „Ein gutes Level“: ein einzelnes Level soll von Anfang bis Ende Spaß machen. Dazu gehören Heldenwellen (heute die Angriffe der Burg der Guten), Thronschaden und Kampf. Hier steht, wie sie gemessen werden, was die Messung zeigt und was danach eingestellt wurde.

## Wie gemessen wird

Ein Rechner-Spieler (`tools/autoplay.js`, Stufe 1.1, siehe `docs/dev-notes.md`) spielt ganze Level, nur mit den Mitteln des Spielers: Grabmarken, Räume, Imps kaufen, der Banner. Er gräbt zum Eingang und zum Gold, baut Schlafsaal, Hühnerfarm, Bibliothek und Lager, kauft Imps, gräbt einen Tunnel zum Weltportal und pflanzt seinen Banner hinein, sobald seine Armee steht (6 Kämpfer). Stehen Wachen der Burg am Ende des Tunnels, pflanzt er den Banner zuerst davor; seit dem Einstellen holt er ihn wieder ein, wenn dort knapp drei Minuten lang kein Held mehr stand (siehe unten). Er nimmt nichts in die Hand, übernimmt keine Kreatur, stellt keine Fallen, reißt nichts ab und zieht sich nie zurück. Was er schafft, schafft ein echter Spieler also mindestens; was ihn aufhält, kann einen echten Spieler aufhalten, muss aber nicht.

```
CAMPAIGN=1 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3
CAMPAIGN=1 DEFEND=1 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3
```

- **36 Orte** aus sechs Welten, aus den Spalten 0 bis 3 der Weltkarte (ohne Pforten und Hauptstadt). `CAMPAIGN=1`: der Fortschritt der Welt wie bei einem Spieler, der je Spalte einen Ort genommen hat (Spalte 3: dritte Runde, drei Orte erobert).
- **Angriff**: der Spieler wie oben. **Verteidigung** (`DEFEND=1`): er baut nur und gräbt nie zum Portal; gemessen wird, wie lange der Thron gegen die Burg hält.
- **9000 Ticks** je Level. Ein Tick dauert bei Tempo 1 etwa 0,35 s, 9000 Ticks sind also gut 52 Minuten. Das Design wünscht 20 bis 40 Minuten für einen Sieg.
- Beide Läufe zusammen dauern ohne Browser auf vier Kernen etwa 20 Minuten.

## Stand vor dem Einstellen (Stufe 1.2)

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

## Eingestellt (Stufe 1.3)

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

### Der Rechner-Spieler holt seinen Banner ein

In der Messung nach dem Einstellen blieb Gamma Goldstone offen: Die Bibliothek stand nach 4910 Ticks, ein Hexer war da, aber die Idee der Brücke kam nie. Der Grund lag beim Rechner-Spieler. Er hatte seinen Banner vor den Wachen am Portal gepflanzt und ließ ihn stehen, als die Wachen tot waren; 3500 Ticks lang standen alle Kämpfer daran, auch die Hexer, und wer am Banner steht, forscht nicht. Ein Spieler hätte den Banner eingeholt.

Der Rechner-Spieler holt ihn jetzt ein, wenn 500 Ticks lang (knapp drei Minuten) kein Held in 8 Feldern Abstand vom Banner und keiner in 6 Feldern vom Ende des Tunnels stand (`CALM`). Holt er ihn sofort ein, sobald dort kein Held mehr steht, ist Goldstone zwar gewonnen, aber die Armee verlässt die Front, während neue Wachen kommen: In Wolfshaft war der Weg dann 1300 Ticks später offen und das Level nicht mehr gewonnen, in Mistmist 2300 Ticks später.

Mit diesem Rechner-Spieler über dieselben 36 Orte (die Verteidigung ändert sich nicht, sie pflanzt keinen Banner): **25 gewonnen**, im Median nach 33 Minuten (17 bis 50), **6 verloren** (dieselben Orte), **5 nicht entschieden**; mit dem alten Rechner-Spieler 24, 6 und 6. Neu gewonnen sind Goldstone (nach 43 Minuten) und Stonelookout (nach 33, vorher offen); Ironham ist dafür offen: Sein Weg war früher frei, der Angriff auf das Portal kam mit 11 statt 19 Kämpfern und blieb stecken. Ein einzelnes Level reagiert also empfindlich auf kleine Änderungen im Spiel des Rechner-Spielers; aussagekräftig ist die Summe. 16 der 25 Siege liegen in den 20 bis 40 Minuten. Die Tabelle oben ist vorher wie nachher mit dem alten Rechner-Spieler gemessen, damit der Vergleich gilt.

## Offen

- **Die starken Orte** (die Festungen Bearwatch und Falconwatch, der Elfenwald Moorwood, das Trainingslager Falconham und der Ereignisort Wolfpath, alle mit großer Streitmacht): Ihre Burg greift nach 12 bis 16 Minuten mit 6 bis 11 Helden an. Der Rechner-Spieler hat 4 bis 9 Kämpfer und verliert nach 14 bis 27 Minuten. Dazu kommt das Farmland Goldfarm, eine kleine Streitmacht ohne Wellen: Die Burg sammelt, bis ihre Kaserne voll ist, und greift nach etwa 22 Minuten an, seit dem Einstellen mit 9 bis 10 Helden statt 5; verloren war es vorher wie nachher. Der Rechner-Spieler spielt aber ohne die Fortschritte des Dungeon Lords aus der Kampagne und ohne Hand, Besessenheit, Fallen und verstärkte Wände. Ob diese Orte zu schwer sind, zeigt erst ein Spiel von Hand oder eine Messung mit dem Fortschritt des Dungeon Lords. Entschieden (Nutzer, 3. Dezember 2026): jetzt nicht abschwächen, nach Stufe 2 mit dem Fortschritt neu messen.
- **Der schlafende Drache** (Epsilon Moorshaft): Er liegt mitten in seiner verborgenen Kammer (6 × 5 Felder, 3000 Gold) und wacht auf, sobald jemand bis auf 2 Felder an ihn herankommt (`tickNeutral` in `game/15-horde.js`); das sind 25 der 30 Felder der Kammer. Imps beanspruchen jeden freien Boden neben dem eigenen Gebiet: Ist die Kammer offen, gehen sie von selbst hinein, wecken ihn, und er tötet sie. In der Messung vor dem Einstellen starben so alle fünf Imps des Rechner-Spielers zwischen Tick 2000 und 2500, und der Weg zum Portal blieb zu; in der Messung nach dem Einstellen war er erst nach 8910 Ticks offen. Das Design will aber auch „den Hort plündern, ohne ihn zu wecken“, und das geht so kaum. Entschieden (Nutzer, 3. Dezember 2026): Er wacht erst auf, wenn jemand direkt neben ihm steht (`DRAGON_WAKE_RANGE`, 1 statt 2; `tests/places.js` prüft beides). Dann holen die Imps das Gold am Rand leise, und erst wenn sie sich bis zu ihm vorgearbeitet haben, wacht er auf; der Spieler hat die gefundene Kammer als Warnung und Zeit, seine Armee davor zu sammeln. Nachgemessen: Der Weg zum Portal war nach 6700 statt 8910 Ticks offen. Gewonnen hat der Rechner-Spieler Moorshaft trotzdem nicht, sein Angriff auf das Portal blieb stecken (wie in Birchacre).
- **Grenzen des Rechner-Spielers** (die offenen Level der letzten Messung außer Moorshaft): Beta Goldhill (er beansprucht Höhlen statt den Tunnel zu graben), Delta Birchacre und Gamma Ironham (sein Angriff auf das Portal blieb stecken; er zieht sich nie zurück). Und Gamma Oakmarsh: Das nahe Gold war nach 2000 Ticks verbaut, der Rest liegt hinter Wasser, die Idee der Brücke war da, aber 6500 Ticks lang hatte er kein Gold für sie (100 Gold je Feld). Ein echter Spieler kommt da heraus: Wer ein Feld eines Raums abreißt, bekommt dessen Kosten ganz zurück. Der Rechner-Spieler reißt nichts ab und spart nicht für die Brücke.
