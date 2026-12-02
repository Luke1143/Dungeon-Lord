# Wünsche: wie Kreaturen entscheiden (Stellschrauben)

Seit Dezember 2026 (Code-Review, Stufe 6) entscheiden Kreaturen über ein gemeinsames Gerüst, das man verstellen kann, ohne Code umzuschreiben. Code: `game/13b-desires.js`, alle Zahlen in der Tabelle `TUNING`.

## Die Idee in drei Sätzen

1. Eine Kreatur hat **Bedürfnisse** (Hunger, Schlaf, Antrieb). Jedes Bedürfnis macht aus einem Wert der Kreatur eine **Dringlichkeit** zwischen 0 und 1, über eine **Kurve**.
2. Eine Kreatur kennt **Taten** (essen, schlafen, Arena, Schmiede, Freizeit …). Jede Tat gehört zu einem Bedürfnis und hat ein **Gewicht**. Ihre Punktzahl ist *Gewicht × Dringlichkeit*.
3. An einer **Entscheidungsstelle** probiert die Kreatur die Taten von der höchsten Punktzahl abwärts; die erste, die geht, wird gemacht (gibt es kein Futter, keinen freien Podest …, kommt die nächste dran). Punktzahl 0 wird nie probiert.

## Was man verstellen kann

| Stellschraube | Wo | Beispiel |
|---|---|---|
| Kurve eines Bedürfnisses | `TUNING.needs.hunger.curve` | `[[0,1],[0.6,1],[0.9,0],[1,0]]`: ganz satt (1) = egal, ab 90 % satt wird es langsam dringend, ab 60 % voll dringend |
| Gewicht einer Tat | `TUNING.deeds.arena.weight` | `85` statt `80` |
| Für wen eine Tat gilt | `TUNING.deeds.research.only` | `['warlock']` |
| Reihenfolge an einer Stelle (bei gleicher Punktzahl) | `TUNING.points.free` | Liste der Taten |
| Eine Art anders | `TUNING.kinds.ork` | `{ deeds:{ arena:1.5 }, needs:{ hunger:{ curve:[[0,1],[1,0]] } } }`: Faktor auf ein Gewicht, eigene Kurve |

Die **Standardwerte sind die alten Regeln**: Hunger und Schlaf als Schwellen (`HUNGER_SEEK_THRESHOLD`, `ENERGY_SEEK_THRESHOLD`), die freie Zeit der Horde in fester Reihenfolge. `tools/golden.js` hat bestätigt, dass das Spiel damit Bit für Bit gleich läuft. Jede Änderung an einer Zahl ändert also nur das, worum es bei dieser Zahl geht.

## Entscheidungsstellen heute

- **`needs`** (jede freie, wache Kreatur mit Hunger oder Schlaf, `tickCreatureNeeds`): essen, schlafen. Danach Eigenleben (Plaudern, Streit …), danach das Gehirn der Art.
- **`free`** (die Horde, wenn nichts anderes sie hält, `tickWarlock`): Idee aufschreiben, forschen (nur Warlocks), Arena, Ausrüstung holen, Schmiede, Schmelze, Üben und Wachen, Freizeit.

## Messen statt raten

```
node tools/tune.js deed.leisure=95 ork.arena=1.5
node tools/tune.js need.hunger=0:1,0.7:1,0.75:0,1:0
node tools/tune.js ork.need.hunger=0:1,0.8:0,1:0
```

Spielt feste Szenen (die Testszene und Orte der ersten Spalten, Welt „Testwelt“) einmal mit den Standardwerten und einmal mit den Änderungen und zeigt nebeneinander, wie die Horde ihre Zeit verbringt (essen, schlafen, arbeiten, Freizeit, untätig …) und wie oft welche Tat gewählt wurde. `TICKS=3000`, `SCENES=scene,col0,col1`, `WORLD=…` ändern die Messung.

Stand mit den Standardwerten (Dezember 2026, je 1500 Ticks): die Horde ist rund 43 % der Zeit untätig, 25 % in der Freizeit, 11 % schlafend, 7 % essend. Viel Untätigkeit ist der naheliegende erste Ansatz fürs Tuning.

## Warum tut sie das?

Der Inspektor (Rechtsklick auf eine Kreatur) zeigt die letzte Abwägung: „Abwägung: Arena 80 · Ausrüstung holen 70 · … · Freizeit 30 ✓“ (✓ = gemacht). Gespeichert wird das nicht (`c._why`).

## Erweitern

- **Neue Tat:** Eintrag in `TUNING.deeds` (Bedürfnis, Gewicht), Funktion in `DEEDS` (versucht die Tat, gibt `true` zurück, wenn sie begonnen wurde, sonst `false`), Name in `TUNING.points`, Bezeichnung in `DEED_LABELS` (deutsch, und englisch in `lang-en.js`).
- **Neues Bedürfnis:** Eintrag in `TUNING.needs` mit `value` (ein Wert der Kreatur, 1 = erfüllt) und `curve`. Ein Bedürfnis, das bisher fehlt und das Untätigkeit aufbrechen könnte: *Langeweile* (Zeit seit der letzten Tat).
- **Neue Entscheidungsstelle:** Liste in `TUNING.points`, Aufruf `decide(c,'name')` dort, wo die Kreatur heute fest verdrahtet entscheidet.

## Nächste Schritte (Vorschlag)

1. Die Reihenfolge der **Imps** (`IMP_JOBS`, Gewicht − Weg − Gedränge) in dasselbe Gerüst holen, mit dem Weg als Teil der Punktzahl.
2. Die übrigen fest verdrahteten Stellen (Lohn holen, Eigenleben, Helden) als Entscheidungsstellen.
3. **Räume bieten an**: Taten kommen aus den Räumen (Taverne: „stillt Hunger“, Schlafsaal: „stillt Schlaf“), statt dass jede Tat ihre Räume sucht.
4. Weiche Kurven statt Schwellen, mit `tools/tune.js` und Spieltests abgestimmt.
