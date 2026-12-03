# Balancing eines Levels (Roadmap Stufe 1)

Stufe 1 der Roadmap heißt „Ein gutes Level“: ein einzelnes Level soll von Anfang bis Ende Spaß machen. Dazu gehören Heldenwellen (heute die Angriffe der Burg der Guten), Thronschaden und Kampf. Hier steht, wie sie gemessen werden, was die Messung zeigt und was danach eingestellt wurde.

## Wie gemessen wird

Ein Rechner-Spieler (`tools/autoplay.js`, Stufe 1.1, siehe `docs/dev-notes.md`) spielt ganze Level, nur mit den Mitteln des Spielers: Grabmarken, Räume, Imps kaufen, der Banner. Er gräbt zum Eingang und zum Gold, baut Schlafsaal, Hühnerfarm, Bibliothek und Lager, kauft Imps, gräbt einen Tunnel zum Weltportal und pflanzt seinen Banner hinein, sobald seine Armee steht (6 Kämpfer). Er nimmt nichts in die Hand, übernimmt keine Kreatur, stellt keine Fallen und zieht sich nie zurück. Was er schafft, schafft ein echter Spieler also mindestens; was ihn aufhält, kann einen echten Spieler aufhalten, muss aber nicht.

```
CAMPAIGN=1 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3
CAMPAIGN=1 DEFEND=1 node tools/autoplay.js 9000 Alpha,Beta,Gamma,Delta,Epsilon,Zeta 0,1,2,3
```

- **36 Orte** aus sechs Welten, aus den Spalten 0 bis 3 der Weltkarte (ohne Pforten und Hauptstadt). `CAMPAIGN=1`: der Fortschritt der Welt wie bei einem Spieler, der je Spalte einen Ort genommen hat (Spalte 3: dritte Runde, drei Orte erobert).
- **Angriff**: der Spieler wie oben. **Verteidigung** (`DEFEND=1`): er baut nur und gräbt nie zum Portal; gemessen wird, wie lange der Thron gegen die Burg hält.
- **9000 Ticks** je Level. Ein Tick dauert bei Tempo 1 etwa 0,35 s, 9000 Ticks sind also gut 52 Minuten. Das Design wünscht 20 bis 40 Minuten für einen Sieg.
- Beide Läufe zusammen dauern ohne Browser auf vier Kernen etwa 20 Minuten.
