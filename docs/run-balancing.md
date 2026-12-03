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
