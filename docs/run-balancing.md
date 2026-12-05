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

## Die zweite Messung (16 Läufe)

Nach den Reparaturen bis hierher (der Boss bleibt in seinem Reich, Abreißen für Brücke und Banner, ferne Aufträge der Imps, der Feind hinter der Wand, die Front des Rechner-Spielers) noch einmal 16 Läufe mit 12000 Ticks je Level:

| | erste Messung | zweite Messung |
|---|---|---|
| Läufe | 1 Hauptstadt, 10 verloren, 5 offen | keine Hauptstadt, 10 verloren, 6 offen |
| Level | 68 gespielt, 53 gewonnen | 54 gespielt, 38 gewonnen |
| Verloren | 10 durch den Tod des Lords | 9 durch den Tod des Lords, 1 durch den Thron |
| Pforten | 12 gewonnen, 7 davon ohne Kampf | 7 gewonnen, 3 davon mit dem Banner auf dem Boss |

- **Die Pforten fallen jetzt im Kampf.** Wo der Rechner-Spieler keinen Banner gesetzt hatte, kämpfte der Boss in seinem Reich mit Kreaturen, die dorthin kamen; keiner lief mehr bis an den Thron.
- **Spalte 1 ist die Hürde:** 6 der 16 Läufe enden schon im zweiten Level (in der ersten Messung 3).
- **Der Lord fällt weit draußen:** In 9 der 10 Niederlagen fiel er 10 bis 30 Felder vom Thron entfernt (Mitte 17). Bewusstlos liegt er 240 Ticks im Thronsaal. Die Helden kamen nach und zehrten seine Reserve (gut 100 in Spalte 1) in einem Zug auf: Fällt er, während Helden in der Nähe sind, ist der Lauf verloren.

## Der Lord hält den Thron

Laut Design hält der Lord den Thron (der Banner lässt ihn dort). Er hatte aber keine Leine und verfolgte jeden Gegner, den er sah, beliebig weit. Fiel seine Moral unter 40, floh er wie jede Kreatur, bis zu 42 Felder weit.

- **Eine Leine:** 8 Felder um seinen Platz im Thronsaal (`LORD_REALM`, wie das Reich der Bosse). Einen Gegner weiter draußen verfolgt er nicht, der Weg zu einem Gegner bleibt in diesem Umkreis, und ohne Gegner darin geht er heim.
- **Keine Flucht:** Er weicht nicht. Niedergestreckt kommt er ohnehin in den Thronsaal.
- `tests/places.js` prüft es: Ein Held fünf Felder vor dem Thron lockt ihn heraus, über die Leine hinaus folgt er ihm nicht, und schwer verwundet flieht er nicht.

| 16 Läufe | ohne Leine | mit Leine | mit Leine, ohne Flucht |
|---|---|---|---|
| Läufe | 10 verloren, 6 offen | 12 verloren, 4 offen | 13 verloren, 3 offen |
| davon in Spalte 1 verloren | 6 | 6 | 7 |
| Stürze des Lords in verlorenen Leveln | 12 | 12 | 13 |
| Felder vom Thron dabei (Mitte, höchstens) | 17 (30) | 8 (42, auf der Flucht) | 6 (7) |

Der Lord fällt jetzt nur noch am Thron, die Läufe enden aber genauso: Die Helden kommen in den Thronsaal, er steht dort allein, fällt, und die Reserve ist in einem Zug weg (in 12 von 13 Stürzen ganz). Die Frage liegt also früher: warum er allein steht. Ein Beispiel ist das Lager Stagwatch in der Welt Xi (Spalte 1, verloren nach 12 Minuten):

- Bis Tick 2000 hat der Spieler zwei Räume (Schlafsaal und Hühnerfarm), sein Gold ist auf 1 gefallen.
- Von 5 Imps lebt noch einer. Die anderen starben beim Graben 36 bis 48 Felder vom Thron, durch einen Höllenhund, einen Dieb und einen Barbaren.
- Das Heer zählt 1 bis 2 Kämpfer. Neun Helden kamen ohne Banner zum Thron, sie jagten.

Das ist der nächste Schritt: wie die frühe Phase in Spalte 1 trägt (die Imps, das Gold, das erste Heer gegen die ersten Helden).

## Spalte 1 für sich gemessen

Um Spalte 1 ohne die Zufälle eines ganzen Laufs zu sehen, spielt der Rechner-Spieler alle 40 gewöhnlichen Orte der Spalte 1 der 16 Welten als einzelne Level, mit dem Fortschritt eines Laufs, der dort ankommt (`CAMPAIGN=1 POINTS=1`, 9000 Ticks): 30 gewonnen, 6 verloren, 4 offen. In den Läufen gingen 7 von 16 in Spalte 1 verloren. Ein Ort im Lauf unterscheidet sich vom einzeln gespielten nur wenig (Artefakte, Belohnungen von Ereignissen, Alarm); die Orte stehen auf der Kippe, kleine Änderungen drehen einzelne Orte in beide Richtungen.

Die Angriffe der Burg schreibt der Rechner-Spieler jetzt mit dem eigenen Heer auf: `1980:10v5T` heißt, bei Tick 1980 rückten 10 Helden an, 5 eigene Kämpfer standen dagegen, und ihr Banner kam in den Thronsaal. In den verlorenen Orten traf der erste große Angriff (7 bis 12 Helden) auf 0 bis 5 Kämpfer.

### Gold jenseits einer Höhle

Gamma Moormarket ging verloren, weil die Kasse 4000 Ticks lang bei 4 stand: keine Bibliothek, kein Heer. Die Imps hatten die nächste Goldader hinter einer natürlichen Höhle gegraben, die breiter ist als `HOME_REACH` (3 Felder). Gold holen sie nur aus der Nähe des eigenen Gebiets (`nearHome`), und so blieb das Gold liegen, das sie selbst gegraben hatten.

- **Eigenes Gold:** Gold und Erz, das die eigenen Imps graben (eine Ader, ein Diamantfeld), das ein Imp abgelegt oder die Hand hingelegt hat, gehört dem Dungeon (`t.ownPile`). Die Imps holen es von überall, wo sie es gesehen haben, außer von feindlichem Boden, als Auftrag (`goldOwn`, `oreOwn`: der Weg zählt höchstens 37 bzw. 25 Felder). Anderes Gold holen sie weiter nur in der Nähe. `tests/rooms.js` prüft es mit einer Ader am Ende eines Gangs durch eine Höhle.
- **Spalte 1 danach:** 31 gewonnen, 7 verloren, 2 offen. Moormarket, Moorshaft, Mooracre und Goldpit sind jetzt gewonnen, Stagcastle, Stagwatch und Birchwatch verloren, Nightcross offen.
- **Die Läufe danach** (16 Läufe, 12000 Ticks): Spalte 1 in 10 von 16 gewonnen (vorher 7), alle Läufe zusammen 11 verloren und 5 offen (vorher 13 und 3), 36 von 52 Leveln gewonnen (vorher 38 von 54). Die späteren Spalten schwanken stark: Beta, Kappa und Omikron kamen vorher bis Spalte 6 oder 7, jetzt bis Spalte 2 oder 3.

### Eine Festung mit großer Streitmacht

Lambda Stagcastle ist eine Festung mit der Eigenheit „große Streitmacht“ (Angriffswellen, die das Dungeon suchen, `waves` in `places.js`). Ihre erste Welle steht vom Start an (8 Helden, der Burgherr darunter): Sie greift an, sobald sie Boden des Spielers gesehen hat, hier bei Tick 660 mit 8 Helden gegen keinen Kämpfer. Der Thron fiel auf 16, der Lord bei Tick 937. Vorher war der Ort gewonnen (bei Tick 8765), damals sah die Burg den Spieler später. So ist es gewollt und auf der Weltkarte angesagt; in einem Lauf meidet der Rechner-Spieler solche Orte, er wählt den, an dem die wenigsten Helden warten.

### Die Leichen der Imps

Epsilon Goldfarm (verflucht) ging erst bei Tick 8489 verloren, lange nachdem keine Helden mehr kamen. Den Lord erschlugen Untote: In einem verfluchten Land steht eine Leiche nach 100 Ticks als neutraler Zombie oder Geist auf, wenn sie nicht fortgetragen ist, und greift jeden an. In Goldfarm gab es 176 Leichen; keine wurde verfüttert oder begraben, 164 standen auf, und jeder erschlagene Untote stand 100 Ticks später wieder auf.

- **Der Fehler:** Die Arbeit `corpse` der Imps hatte kein Ende. Ein Imp ging zur Leiche und blieb dort stehen, bis sie verweste; sie war für ihn vorgemerkt, also stand sie nicht auf, und kein anderer holte sie. Das war so seit dem ersten Commit.
- **Jetzt** trägt der Imp die Leiche wie jede andere Last (`beginHaul`, `CARGO.corpse`) zu einem freien Grab oder zu den Hühnern (gibt es beides, jede zweite aufs Grab), nur wenn es eines von beiden gibt, und nur von gesehenem Boden, der nicht dem Feind gehört. Abgelegt bleibt sie dieselbe Leiche (Art und Stufe). `tests/places.js` prüft es: Ein Imp trägt eine Leiche neben sich zu den Hühnern, bevor sie aufsteht; mit dem alten Code schlägt es fehl.
- **Spalte 1 danach:** 32 gewonnen, 6 verloren, 2 offen. Goldfarm blieb verloren, jetzt schon bei Tick 4231: Von 60 Leichen wurden 3 verfüttert, 50 standen auf. Leichen tragen ist den Imps 30 wert, fast jede andere Arbeit geht vor.
- **Verfluchte Leichen:** Die drei verfluchten Orte der Spalte 1 (Goldfarm, Nightstone, Stagham) sind genau die, die verloren gehen oder offen bleiben. In einem verfluchten Land ist eine Leiche jetzt eine eigene Arbeit der Imps (`corpseCursed`, Gewicht 56: nach dem Gold und dem Graben, vor dem Bauen).
- **Gemessen** an den 16 verfluchten Orten der Spalten 1 bis 7 aus neun Welten (Gamma bis Lambda; `CAMPAIGN=1 POINTS=1 ONLY=...`, 9000 Ticks, Stand vor dem Heimatgürtel): vorher 1 gewonnen, 12 verloren, 3 offen, der Lord fiel 13-mal; mit `corpseCursed` 1 gewonnen, 9 verloren, 6 offen, der Lord fiel 10-mal, und die verlorenen Level hielten im Median 4403 statt 3852 Ticks.
- **Zeta Bearfarm** blieb verloren (Tick 5243). Seine Imps trugen die Leichen ab Tick 2000 zu den Hühnern, starben aber einer nach dem anderen, von sechs bei Tick 1800 auf keinen bei Tick 3600. Danach trug niemand mehr, und die Aufgestandenen erschlugen den Lord. Das liegt nicht mehr an der Leichenarbeit, sondern am Sterben der Imps an der Gefahrengrenze (offen, 2.3j).

### Die Wildnis im Heimatbereich

Mit dem Heimatgürtel (ein Ring aus festem Fels um den Thron, siehe `docs/dev-notes.md`) blieb Beta Thornham ohne eine einzige Kreatur und lief bis zum Ende der Zeit. Der Kerker des Ortes, eine verborgene Kammer mit zwei neutralen Barbaren als Wache, lag im Heimatbereich direkt neben dem Eingang, und die Wachen stellten jeden Imp, der den Eingang erobern wollte. In 5 der 36 Orte lebten neutrale Kreaturen im Heimatbereich (viermal die Wachen eines Kerkers, einmal eine Spinne).

- **Jetzt** bleibt die Wildnis draußen: Die Tiere der Höhlen kommen nicht in den Heimatbereich, eine Kammer mit Wachen oder einem Drachen nie, jede andere nur, wenn draußen kein Platz ist. Keine Kammer liegt näher als 10 Felder am Eingang. `tests/places.js` prüft es.
- **Der Rechner-Spieler** zählte die neutralen Wachen einer Heldenart als Kontakt mit der Burg; jetzt zählen nur die Helden der Burg.
- **Gemessen** (36 Orte, Welten Alpha bis Zeta, Spalten 0 bis 3, `CAMPAIGN=1`, 9000 Ticks; gewonnen, verloren, offen):

| | vor dem Gürtel | mit dem Gürtel | jetzt |
|---|---|---|---|
| Angriff | 27, 6, 3 | 26, 4, 6 | 28, 4, 4 |
| Verteidigung (`DEFEND=1`) | 3, 7, 26 | 18, 6, 12 | 19, 5, 12 |

Thornham und Gamma Stonelookout sind wieder gewonnen. In der Verteidigung heißt gewonnen: Die Imps haben den Tunnel der Helden von selbst bis zum Portal erobert (wer das Portal hält, gewinnt). Seit dem Gürtel ist das größte eigene Heer kleiner (Median 6 statt 9 Kämpfer im Angriff); warum, ist noch offen.

### Imps an der Gefahrengrenze

In Zeta Bearfarm starben die Imps einer nach dem anderen. Ein Imp flieht vor jedem Feind, der ihm auf 5 Felder nahekommt, zu einem Feld 7 Felder vom Feind. Sobald keiner mehr so nah ist, hört er auf und sucht sich Arbeit, oft dieselbe neben dem Feind, und flieht wieder.

- **Gezählt** (der Rechner-Spieler zählt jetzt jede Flucht und jeden toten Imp, `DEATHS=1` zeigt, wobei sie starben; 36 Orte, Angriff): 135 von 327 Imps starben, 114 davon auf der Flucht, bei 11619 Fluchten. Neben 75 von ihnen stand ein Dieb oder eine Kitsune; die laufen schneller als ein Imp (1,6 und 1,4 gegen 1,0). 25 starben auf dem Weg zu einem bewusstlosen Gefangenen mitten im Kampf.
- **Jetzt** merkt sich ein Imp, wo er geflohen ist (`TUNING.danger`, siehe `docs/desires.md`). Arbeit dort zählt 100 Ticks lang 100 Punkte weniger, andere Arbeit geht vor.
- **Gemessen** (tote Imps, Fluchten): Alpha bis Zeta (36 Orte) vorher 135 von 327 und 11619, jetzt 121 von 306 und 7896; Eta bis My (39 Orte) vorher 165 von 360 und 7833, jetzt 156 von 345 und 5560. Der Ausgang der Level ändert sich nur im Rauschen: Angriff 28-4-4 und jetzt 27-7-2 (Alpha bis Zeta), 23-11-5 und jetzt 26-10-3 (Eta bis My); Verteidigung 19-5-12 und jetzt 21-5-10.
- **Versucht und verworfen** (Alpha bis Zeta, jeweils ohne das Gedächtnis; tote Imps, Fluchten): Gefangene nicht mitten aus dem Kampf holen (kein Feind in 6 Feldern) 137 und 12051; zu den eigenen Kämpfern fliehen 136 und 11477; länger fliehen (bis kein Feind mehr in 8 Feldern ist, 9 Felder weit) 159 und 5178. Am Gedächtnis selbst: 250 statt 100 Ticks 130 und 9066, 8 statt 6 Felder 109 und 9365, beides 122 und 8379; das liegt im Rauschen.
- **Offen:** Gegen schnellere Helden hilft Fliehen allein wenig. Was die Imps schützt (Wachen an der Arbeit, ein Fluchtweg zum Thron), gehört zu 2.3f (die Angriffe der Burg).
- **Der Hilferuf** (5.12.2026, `docs/kampfsystem.md`, „Das Kampf-Ökosystem“): Wer angegriffen wird oder flieht, ruft, und Kämpfer seiner Seite in Hörweite nehmen den Angreifer. Tote Imps im Angriff 112 statt 120, in der Verteidigung 121 statt 136, bei gleichem Ausgang der Level im Rahmen des Rauschens. Mehr kann der Ruf nicht tun: Bei 91 von 109 Imp-Toden stand kein freier eigener Kämpfer in 12 Feldern. Der nächste Schritt sind die Rollen (Kämpfer, die bei den Imps wachen oder die Jäger aufhalten).
