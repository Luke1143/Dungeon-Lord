# Balancing eines Laufs (Roadmap Stufe 2)

Stufe 2 der Roadmap heißt „Kampagnen-Skelett“: Startbildschirm, Weltkarte, Ergebnis und der Fortschritt des Dungeon Lords zwischen den Leveln. Das Gerüst stand schon (Hauptmenü, Weltkarte mit Pforten und Hauptstadt, Fertigkeitspunkte, Artefakte, Permadeath, Neues Spiel+). Es fehlte der Nachweis, dass ein ganzer Lauf trägt: dass man von Ort zu Ort bis zur Hauptstadt kommt und dass der Dungeon Lord mit der Welt mitwächst. Hier steht, wie das gemessen wird, was die Messung zeigt und was danach eingestellt wurde.

## Wie gemessen wird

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

## Was beim Bau des Lauf-Modus auffiel

Zwei Fehler, die erst ein ganzer Lauf zeigt; behoben, bevor gemessen wurde:

- **Startgold war hundertmal zu hoch.** Die Fertigkeit gab 150 Einheiten je Punkt, angezeigt 15.000 Gold, ihr Text versprach 150. Ein ganzes Level bringt etwa 50 Einheiten ein: ein Punkt hätte jedes weitere Level entschieden. Jetzt sind es 2 Einheiten (200 Gold) je Punkt, ganze Einheiten, denn ein Lager hält nur ganze Münzen (mit 1,5 Einheiten brach das Zeichnen des Lagers ab).
- **Die Halle des Herakles fehlte.** In der Hauptstadt der Welt Alpha fand die Halle keinen Platz: die Karte aus Hallen, Höhlen und Seen ließ nur 46 von 6144 möglichen Blöcken frei, und die Suche probierte nur 700 zufällige Stellen. Ohne Herakles war das Finale nicht zu gewinnen. Jetzt geht die Suche, wenn der Zufall nichts findet, alle Blöcke der Reihe nach durch (zuletzt auch über Wasser und Grundfels) und nimmt den fernsten vom Thron. Alle Pforten und Hauptstädte, die vorher gelangen, bleiben genau so; `tests/places.js` prüft, dass jede Pforte und jede Hauptstadt ihren Boss hat und dass der Thron ihn grabend und mit Brücken erreicht.

## Die erste Messung (16 Läufe)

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

## Erste Reparatur: der Boss bleibt in seinem Reich

- **Ein Boss und seine Wachen haben ein Reich:** 14 Felder um ihren Platz (`BOSS_REALM`), das deckt die größte Halle samt Tor. Einen Feind außerhalb verfolgen sie nicht, auch nicht alarmiert, und sie gehen auch keinen Umweg aus dem Reich hinaus, um einen Feind darin zu erreichen (Oberon lief sonst 125 Felder außen herum zu einer Eidechse hinter seiner Mauer). Ist keiner mehr im Reich, gehen sie heim. Es ist dieselbe Leine, die die neutralen Bestien schon haben.
- **Alarmiert** heißt jetzt: der Boss jagt jeden Feind in seinem ganzen Reich, nicht nur die in seiner Nähe. Der Dieb aus Alberichs Hort muss also aus dem Reich entkommen, und wer bei Oberon eine Wurzel kappt, bekommt seine Krieger zu spüren, nicht ihn selbst. Die Meldung sagt es: „In seinem Hain jagt er nun jeden Eindringling.“
- **Artus' Schlachtruf** macht seine Ritter schneller, wie sein Text sagt, und alarmiert niemanden mehr.
- `tests/places.js` prüft es für alle vier Bosse: ein naher Feind lockt sie, aber sie folgen ihm nicht über ihr Reich hinaus; alarmiert lassen sie einen Feind draußen in Ruhe und jagen einen drinnen; der Schlachtruf alarmiert keinen. Mit dem alten Verhalten schlägt die Prüfung bei allen vier fehl.

## Der Rechner-Spieler reißt für eine Brücke ab

Zweimal blieb die Zwergenpforte offen (Iota und Omikron, Spalte 2): Die Goldadern waren nach gut 20 Minuten leer gegraben, zwischen dem Dungeon und Alberichs Halle lag ein Fluss, die Idee der Brücke war bekannt, aber kein Gold mehr da, um sie zu bezahlen. Die Burg hatte ihre Helden längst verloren, der Spieler stand also sicher, kam aber nie hinüber. Ein Spieler reißt in so einem Fall ein Raumfeld ab (Abreißen gibt die vollen Kosten zurück) und bezahlt damit die Brücke. Das tut der Rechner-Spieler jetzt auch: Fehlt ihm das Gold für eine Brücke auf seinem Weg und ist sein Schatz 300 Ticks lang nicht gewachsen, reißt er ein Feld ab, die am wenigsten gebrauchten Räume zuerst (Arena, Training, Tempel, Friedhof, Gefängnis, Taverne, dann Bibliothek und Brutstätte), nie ein Feld mit einem Buch oder mit Hühnern. Zuerst wartete er, solange noch eine Goldader markiert war; das traf in Iota nie ein, denn die markierten Adern lagen 70 bis 85 Felder von den Imps entfernt und wurden nie gegraben (dazu der nächste Abschnitt).

## Die Imps und ferne Aufträge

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

## Die Zwergenpforte: ein Feind hinter der Wand

Mit der neuen Regel gruben die Imps bis an Alberichs Halle und flohen dann. Die Halle ist ringsum aus festen Wänden, ohne Tür. Die Prüfung „kann dieser Gegner mich erreichen?“ (`canReach`, `game/03-combat.js`), nach der Imps und furchtsame Kreaturen fliehen, zählte ein Feld neben dem Ziel auch dann, wenn es Fels war: Ein Gegner eine Wand weit weg galt als erreichbar. Jeder Imp, der an die Hallenwand kam, floh vor Alberich, 5000 Ticks lang, und die Halle wurde nie geöffnet. Ein Spieler wäre so auch nie hineingekommen. Jetzt zählt nur ein begehbares Feld neben dem Ziel; `tests/hostility.js` prüft es.

Dazu drei Gewohnheiten des Rechner-Spielers:

- **Wachen an der Front** sind alle Kämpfer der Gegenseite (vorher nur die Helden der Burg), also auch ein Boss hinter seiner Wand. Die Front ist das erste Feld des Wegs jenseits des eigenen Bodens oder das erste, das noch gegraben oder überbrückt werden muss. Der Banner kommt auf eigenen Boden daneben, sonst auf ein Feld daneben, auf dem ein Banner stehen darf, sonst auf das letzte solche Feld des Wegs davor.
- **Fehlt das Gold für den Banner**, den sein bereites Heer braucht, reißt er ab wie für eine Brücke.
- **Eine markierte Goldader** hält fernere nicht mehr zurück, wenn 600 Ticks lang kein Gold kam (die markierten Adern in Iota lagen für die Imps unerreichbar).

Pforten lassen sich jetzt direkt messen: `GATES=1` spielt die Pforten und die Hauptstadt der gewählten Spalten statt der gewöhnlichen Orte, `POINTS=1` gibt dem Spieler dazu die Fertigkeitspunkte eines Laufs (einen je Spalte, in der Folge des Laufs). Die Welt Iota damit, 12000 Ticks:

- **Camelot** gewonnen.
- **Alberichs Hallen** offen, jetzt aus einem anderen Grund: Die Imps sterben in den Angriffen der Burg (anfangs 6, ab Tick 5000 nur noch einer), danach kommt kein Gold mehr, und der letzte Imp baut die bezahlte Brücke nie, weil er nahe Arbeit immer vorzieht. Die Burg ist ab Tick 5500 leer, das Heer (15 bis 18 Kämpfer) wartet. Das gehört zum nächsten Schritt: wie die Imps die Angriffe überstehen.
- **Der Hain des Weltenbaums und die Hauptstadt** offen: Der Banner stand auf dem Boss, das Heer von 6 Kämpfern besiegte ihn in der Zeit nicht.
