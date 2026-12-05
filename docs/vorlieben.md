# Vorlieben der Kreaturen und Eigenschaften der Räume — Entwurf zum Besprechen

**Stand:** Entwurf des Nutzers (Dezember 2026), von Claude gegen das Spiel geprüft, mit Vorschlägen. **Am 5.12.2026 angenommen** (Abschnitt „Entschieden“ am Ende), **noch nicht im Spiel.**

**Die beschlossene Liste** (Eigenschaften der Räume, was jede Art mag und hasst, die Köder) steht jetzt in `docs/kreaturen.md`, Abschnitt 6. Dieser Text erklärt, wie sie entstanden ist.
Die Prüfung rechnet für jede Art und jeden Raum einen **Wohlfühlwert** aus: Eigenschaften, die sie mag, minus Eigenschaften, die sie hasst (−3 bis +3). Der Wert wurde verglichen mit den Räumen aus deinen Notizen („passt zu …“), mit den Anlock-Bedingungen im Spiel (`LURES` in `game/15-horde.js`) und mit den Arbeitsvorlieben im Spiel (`JOB_PREFS` in `game/04-mood.js`: Geist, Soziales, Handwerk, Kampf).

Deine Regel: **Vorlieben stimmen mit den Anlock-Bedingungen überein, oder beißen sich zumindest nicht.** Als Zahl: Ein Raum, der eine Art anlockt, hat für sie einen Wohlfühlwert von mindestens 0, besser +1.

## Kurzfassung

- Das System trägt: sieben Gegensatzpaare, jeder Raum drei Eigenschaften, jede Art zwei bis drei Vorlieben und zwei Abneigungen. Das ist leicht zu lesen, leicht anzuzeigen und gibt dem Spieler ein Rätsel beim Bauen.
- **Vier echte Widersprüche zu den Ködern im Spiel** (der Köder-Raum hat eine gehasste Eigenschaft):
  - Goblin: kommt wegen des Golds im Lager, das Lager ist langweilig.
  - Dunkelelf: kommt wegen der Trainingskammer, die ist laut.
  - Succubus: braucht den Tempel als Köder, der ist kalt.
  - Dämon: braucht den Tempel als Köder, der ist kalt und sauber.
- **Drei Widersprüche zwischen deinen Notizen und den Ködern:**
  - Vampir: hasst den schmutzigen Friedhof, kommt aber wegen ihm.
  - Troll: hasst den Lärm der Schmiede, kommt aber wegen Schmiede und Schmelze.
  - Fliege: schwirrt laut deiner Notiz um die Hühnerfarm, kommt aber wegen des Schlafsaals.
- **Acht Räume aus deinen Notizen bringen der Art keinen Pluspunkt.** Ein Beispiel: Der Ork „passt zur Taverne“, hasst aber Gemütlich.
- **Drei Arten lieben eine Arbeit in Räumen, die sie hassen.** Der Troll liebt Kampf und hasst Arena und Wachposten. Die Succubus liebt Geistesarbeit und hasst Tempel und Friedhof. Der Dunkelelf liebt Kampf und hasst die Trainingskammer.
- **Mit zwei Änderungen an Räumen und einer Handvoll kleiner Änderungen an Arten und Ködern ist alles widerspruchsfrei** (unten).
- Ein Test im Spiel sollte deine Regel künftig prüfen, damit neue Einträge sie nicht unbemerkt brechen.

## Die Räume

| Raum | Eigenschaften (dein Entwurf) | Vorschlag |
|---|---|---|
| Schlafsaal | Dunkel, Leise, Gemütlich | |
| Hühnerfarm | Laut, Schmutzig, Sperrig | |
| Lagerraum | Sperrig, Leise, Langweilig | |
| Rüstkammer | Geräumig, Interessant, Ungemütlich | |
| Taverne | Laut, Hell, Gemütlich | |
| Bibliothek | Leise, Dunkel, Sperrig | |
| Schmelze | Heiß, Laut, Schmutzig | |
| Schmiede | Heiß, Hell, Schmutzig | |
| Tempel | Sauber, Kalt, Geräumig | |
| Friedhof | Dunkel, Langweilig, Schmutzig | |
| Gefängnis | Sperrig, Dunkel, Ungemütlich | |
| Trainingskammer | Laut, Sperrig, Hell | |
| **Arena** | Hell, Interessant, Kalt | **Hell, Interessant, Geräumig**: eine Arena ist eine große offene Grube. Werwolf („braucht Auslauf in der Arena“), Fliege und Succubus (beide laut deinen Notizen in der Arena) und Dämon hatten dort keinen Pluspunkt; jetzt schon. |
| **Wachposten** | Langweilig, Geräumig, Ungemütlich | **Kalt, Langweilig, Ungemütlich**: zugige Posten am Rand. Damit ist er der Raum von Skelett, Zombie und Golem, wie deine Notizen es wollen; das Skelett hatte dort keinen Pluspunkt. |
| Handwerkskammer | Laut, Sperrig, Interessant | (noch nicht im Spiel) |
| Badehaus | Heiß, Sauber, Gemütlich | |

Die Zahlen bleiben gleich, weil Arena und Wachposten nur tauschen: Kalt zwei Räume, Geräumig drei.

**Wie oft jede Eigenschaft vorkommt** (Räume / Arten, die sie mögen / Arten, die sie hassen):

| Eigenschaft | Räume | mögen | hassen | Eigenschaft | Räume | mögen | hassen |
|---|---|---|---|---|---|---|---|
| Dunkel | 4 | 8 | 5 | Hell | 4 | 7 | 5 |
| Leise | 3 | 12 | 3 | Laut | 5 | 5 | 8 |
| Sauber | 2 | 9 | 5 | Schmutzig | 4 | 4 | 8 |
| Geräumig | 3 | 8 | 2 | Sperrig | 6 | 3 | 5 |
| Interessant | 3 | 6 | 2 | Langweilig | 3 | 2 | 6 |
| Gemütlich | 3 | 8 | 3 | Ungemütlich | 3 | 1 | 4 |
| Heiß | 3 | 9 | 6 | Kalt | 2 | 5 | 10 |

Auffällig, aber kein Fehler:

- **Leise:** Zwölf Arten mögen es, aber nur drei Räume sind leise. Die Ruhigen drängen sich in Schlafsaal und Bibliothek.
- **Sauber:** Neun Arten mögen es, aber nur Tempel und Badehaus sind sauber, beide teuer und spät. Die meisten davon gehören zur guten Seite. Auf deiner Seite trifft es Dunkelelf und Vampir.
- **Langweilig und Ungemütlich** sind Eigenschaften, die fast nur stören. Das passt zu Zweckräumen, in denen niemand seine Freizeit verbringt: Lager, Wachposten, Gefängnis. Der Wachposten wird so zum Raum für Untote und Golems.
- **Kalt:** Nur zwei Räume sind kalt. Zehn Arten hassen Kälte, deshalb stört sie die Hitzeliebhaber selten.

## Die Arten

Die Lieblingsräume und die gehassten Räume sind **mit dem Vorschlag** berechnet (`+` je Punkt). **Fett** ist, was ich gegenüber deinem Entwurf ändere.

### Böse Seite

| Art | mag | hasst | Lieblingsräume | meidet |
|---|---|---|---|---|
| Goblin | Schmutzig, Heiß | Sauber, **Geräumig** (statt Langweilig) | Schmelze ++, Schmiede ++, Hühnerfarm +, Friedhof + | Tempel −−, Rüstkammer −, Arena − |
| Ork | Laut, Interessant | Leise, **Sauber** (statt Gemütlich) | Handwerkskammer ++, Hühnerfarm +, Rüstkammer +, Taverne +, Schmelze +, Trainingskammer +, Arena + | Schlafsaal −, Lagerraum −, Bibliothek −, Tempel −, Badehaus − |
| Troll | Gemütlich, Dunkel, **Heiß** | Ungemütlich, Kalt | Schlafsaal ++, Badehaus ++, Taverne +, Bibliothek +, Schmelze +, Schmiede +, Friedhof + | Wachposten −−, Rüstkammer −, Tempel − |
| Dunkelelf | Dunkel, Leise, Sauber | Schmutzig, Laut | Schlafsaal ++, Bibliothek ++, Lagerraum +, Tempel +, Gefängnis +, Badehaus + | Hühnerfarm −−, Schmelze −−, Taverne −, Schmiede −, Trainingskammer −, Handwerkskammer − |
| Succubus | Heiß, Interessant, Gemütlich | Langweilig, Kalt | Badehaus ++, Schlafsaal +, Rüstkammer +, Taverne +, Schmelze +, Schmiede +, Arena +, Handwerkskammer + | Wachposten −−, Lagerraum −, Tempel −, Friedhof − |
| Dämon | Heiß, Geräumig | Kalt, Sauber | Rüstkammer +, Schmelze +, Schmiede +, Arena + | Tempel −, Wachposten − |
| Skelett | Kalt, Leise | Heiß, Gemütlich | Lagerraum +, Bibliothek +, Tempel +, Wachposten + | Badehaus −−, Taverne −, Schmelze −, Schmiede − |
| Banshee | Dunkel, Kalt | Hell, Laut | Schlafsaal +, Bibliothek +, Tempel +, Friedhof +, Gefängnis +, Wachposten + | Taverne −−, Trainingskammer −−, Hühnerfarm −, Schmelze −, Schmiede −, Arena −, Handwerkskammer − |
| Ghul | Schmutzig, Dunkel | Sauber, Hell | Friedhof ++, Schlafsaal +, Hühnerfarm +, Bibliothek +, Schmelze +, Gefängnis + | Taverne −, Tempel −, Trainingskammer −, Arena −, Badehaus − |
| Zombie | Langweilig, Dunkel | Interessant, Heiß | Friedhof ++, Schlafsaal +, Lagerraum +, Bibliothek +, Gefängnis +, Wachposten + | Rüstkammer −, Schmelze −, Schmiede −, Arena −, Handwerkskammer −, Badehaus − |
| Geist | Leise, Geräumig | Sperrig, Laut | Schlafsaal +, Rüstkammer +, Tempel +, Arena + | Hühnerfarm −−, Trainingskammer −−, Handwerkskammer −−, Taverne −, Schmelze −, Gefängnis − |
| Fliege | Schmutzig, Hell | Sauber, Kalt | Schmiede ++, Hühnerfarm +, Taverne +, Schmelze +, Friedhof +, Trainingskammer +, Arena + | Tempel −−, Wachposten −, Badehaus − |
| Käfer | Dunkel, Sperrig | Hell, Geräumig | Bibliothek ++, Gefängnis ++, Schlafsaal +, Hühnerfarm +, Lagerraum +, Friedhof +, Handwerkskammer + | Arena −−, Rüstkammer −, Taverne −, Schmiede −, Tempel − |
| Höllenhund | Heiß, Laut | Kalt, Leise | Schmelze ++, Hühnerfarm +, Taverne +, Schmiede +, Trainingskammer +, Handwerkskammer +, Badehaus + | Schlafsaal −, Lagerraum −, Bibliothek −, Tempel −, Wachposten − |
| Echse | Heiß, Gemütlich | Kalt, Ungemütlich | Badehaus ++, Schlafsaal +, Taverne +, Schmelze +, Schmiede + | Wachposten −−, Rüstkammer −, Tempel −, Gefängnis − |
| Spinne | Dunkel, Leise | Hell, Laut | Schlafsaal ++, Bibliothek ++, Lagerraum +, Friedhof +, Gefängnis + | Taverne −−, Trainingskammer −−, Hühnerfarm −, Schmelze −, Schmiede −, Arena −, Handwerkskammer − |
| Dämonenbrut | Schmutzig, Heiß | Sauber, Kalt | Schmelze ++, Schmiede ++, Hühnerfarm +, Friedhof + | Tempel −−, Wachposten − |
| Vampir | Dunkel, Sauber, Leise | Hell, Schmutzig | Schlafsaal ++, Bibliothek ++, Lagerraum +, Tempel +, Gefängnis +, Badehaus + | Schmiede −−, Hühnerfarm −, Taverne −, Schmelze −, Trainingskammer −, Arena − |
| Werwolf | Geräumig, Laut | Sperrig, Langweilig | Rüstkammer +, Taverne +, Schmelze +, Tempel +, Arena + | Lagerraum −−, Bibliothek −, Friedhof −, Gefängnis −, Wachposten − |
| Lich | Leise, Kalt, Interessant | Laut, Heiß | Schlafsaal +, Lagerraum +, Rüstkammer +, Bibliothek +, Tempel +, Arena +, Wachposten + | Schmelze −−, Hühnerfarm −, Taverne −, Schmiede −, Trainingskammer −, Badehaus − |
| Drache | Geräumig, Heiß, Gemütlich | Sperrig, Kalt | Badehaus ++, Schlafsaal +, Rüstkammer +, Taverne +, Schmelze +, Schmiede +, Arena + | Hühnerfarm −, Lagerraum −, Bibliothek −, Gefängnis −, Trainingskammer −, Wachposten −, Handwerkskammer − |
| Korrumpierter Held | Interessant, Ungemütlich | Langweilig, Gemütlich | Rüstkammer ++, Gefängnis +, Arena +, Handwerkskammer + | Schlafsaal −, Lagerraum −, Taverne −, Friedhof −, Badehaus − |

### Gute Seite

Hier brauchte es keine Änderung. Die Guten bauen dieselben Räume (die Burg), deshalb gelten ihre Vorlieben dort.

| Art | mag | hasst | Lieblingsräume | meidet |
|---|---|---|---|---|
| Mensch | Gemütlich, Sauber | Langweilig, Ungemütlich | Badehaus ++, Schlafsaal +, Taverne +, Tempel + | Wachposten −−, Lagerraum −, Rüstkammer −, Friedhof −, Gefängnis − |
| Zwerg | Heiß, Laut, Sperrig | Kalt, Geräumig | Hühnerfarm ++, Schmelze ++, Trainingskammer ++, Handwerkskammer ++, Lagerraum +, Taverne +, Bibliothek +, Schmiede +, Gefängnis +, Badehaus + | Tempel −−, Rüstkammer −, Arena −, Wachposten − |
| Elf | Sauber, Leise, Hell | Schmutzig, Dunkel | Lagerraum +, Taverne +, Tempel +, Trainingskammer +, Arena +, Badehaus + | Friedhof −−, Hühnerfarm −, Schmelze −, Gefängnis − |
| Riese | Geräumig, Gemütlich | Sperrig, Ungemütlich | Schlafsaal +, Taverne +, Tempel +, Arena +, Badehaus + | Gefängnis −−, Hühnerfarm −, Lagerraum −, Bibliothek −, Trainingskammer −, Wachposten −, Handwerkskammer − |
| Gnom | Interessant, Laut, Sperrig | Langweilig, Leise | Handwerkskammer +++, Hühnerfarm ++, Trainingskammer ++, Rüstkammer +, Taverne +, Schmelze +, Gefängnis +, Arena + | Schlafsaal −, Lagerraum −, Friedhof −, Wachposten − |
| Dryade | Hell, Leise, Sauber | Heiß, Schmutzig | Schlafsaal +, Lagerraum +, Taverne +, Bibliothek +, Tempel +, Trainingskammer +, Arena + | Schmelze −−, Hühnerfarm −, Schmiede −, Friedhof − |
| Golem | Langweilig, Leise | Interessant, Heiß | Lagerraum ++, Schlafsaal +, Bibliothek +, Friedhof +, Wachposten + | Rüstkammer −, Schmelze −, Schmiede −, Arena −, Handwerkskammer −, Badehaus − |
| Irrlicht | Hell, Kalt, Leise | Dunkel, Laut | Lagerraum +, Schmiede +, Tempel +, Arena +, Wachposten + | Hühnerfarm −, Schmelze −, Friedhof −, Gefängnis −, Handwerkskammer − |
| Fee | Hell, Interessant, Sauber | Dunkel, Schmutzig | Arena ++, Rüstkammer +, Taverne +, Tempel +, Trainingskammer +, Handwerkskammer +, Badehaus + | Friedhof −−, Schlafsaal −, Hühnerfarm −, Bibliothek −, Schmelze −, Gefängnis − |
| Greif | Geräumig, Kalt | Sperrig, Heiß | Tempel ++, Rüstkammer +, Arena +, Wachposten + | Hühnerfarm −, Lagerraum −, Bibliothek −, Schmelze −, Schmiede −, Gefängnis −, Trainingskammer −, Handwerkskammer −, Badehaus − |
| Einhorn | Sauber, Leise, Gemütlich | Schmutzig, Laut | Schlafsaal ++, Badehaus ++, Lagerraum +, Bibliothek +, Tempel + | Hühnerfarm −−, Schmelze −−, Schmiede −, Friedhof −, Trainingskammer −, Handwerkskammer − |
| Yulelad | Gemütlich, Sauber, Leise | Schmutzig, Laut | Schlafsaal ++, Badehaus ++, Lagerraum +, Bibliothek +, Tempel + | Hühnerfarm −−, Schmelze −−, Schmiede −, Friedhof −, Trainingskammer −, Handwerkskammer − |
| Engel | Hell, Sauber, Geräumig | Dunkel, Schmutzig | Tempel ++, Arena ++, Rüstkammer +, Taverne +, Trainingskammer +, Badehaus + | Friedhof −−, Schlafsaal −, Hühnerfarm −, Bibliothek −, Schmelze −, Gefängnis − |
| Phönix | Heiß, Hell, Geräumig | Kalt, Dunkel | Schmiede ++, Arena ++, Rüstkammer +, Taverne +, Schmelze +, Trainingskammer +, Badehaus + | Schlafsaal −, Bibliothek −, Friedhof −, Gefängnis −, Wachposten − |

### Was ich geändert habe und warum

| Art | Änderung | Grund |
|---|---|---|
| Goblin | hasst Geräumig statt Langweilig | Gold im Lager lockt ihn, das Lager ist langweilig. Ein Goblin mag es eng und vollgestopft; Tempel und große Hallen sind ihm zuwider. Die Schmelze und Schmiede liebt er weiter. |
| Ork | hasst Sauber statt Gemütlich | Deine Notiz: er passt in die Taverne, die ist gemütlich. Ein Ork hasst Stille und Ordnung. |
| Troll | mag zusätzlich Heiß | Die Hitze von Schmiede und Schmelze lockt ihn heute. Trolle lieben warme, dunkle Höhlen; den Lärm der Schmiede aus deiner Notiz habe ich gestrichen. In deiner Raumliste ist die Schmiede gar nicht laut, nur die Schmelze. |
| Dunkelelf | Köder: Bibliothek statt Trainingskammer | Deine eigene Anlock-Idee: die Bibliothek ist sein Lieblingsraum, die laute Trainingskammer hasst er. Er übernimmt damit die Rolle des Warlocks (siehe unten). |
| Succubus | Köder: Taverne und Badehaus statt Taverne und Tempel | Den kalten Tempel hasst sie, das Badehaus ist ihr liebster Raum. Das Badehaus braucht ohnehin einen Tempel als Idee, sie kommt also etwa zur selben Zeit. |
| Dämon | Köder: Lava und Schmiede statt Lava und Tempel | Den kalten, sauberen Tempel hasst er. „Glut und Esse“. |
| Vampir | Köder: Gefängnis statt Friedhof | Deine Notiz: er hasst den schmutzigen Friedhof. Ein dunkles Gefängnis voller Gefangener ist frisches Blut. |
| Fliege | Köder: Hühnerfarm statt Schlafsaal | Deine Notiz: sie schwirrt um die Hühnerfarm. Die Hühnerfarm wird früh gebaut, die Fliegen kommen also kaum später. |
| Höllenhund | Köder: Trainingskammer statt der Hühner (Vorschlag) | Deine Notiz; die Trainingskammer lockt sonst niemanden mehr, wenn der Dunkelelf zur Bibliothek wechselt. Die Hühner bleiben dem Werwolf. |
| Geist | Notiz: Tempel, Rüstkammer, Arena statt Bibliothek | Die Bibliothek ist voller Regale (sperrig), und das hasst er. Leere Hallen passen besser. |
| Werwolf | Notiz: nur die Arena | Die Trainingskammer ist sperrig. |
| Drache | Notiz: kein Lagerraum | Das Lager ist sperrig, was er hasst (du schreibst selbst: er hasst dessen Langeweile). Sein Köder bleibt der Goldhort, und der ist kein Raum. |

Arbeitsvorlieben (`JOB_PREFS`), damit niemand eine Arbeit in Räumen liebt, die er hasst:

- **Troll:** Kampf von „liebt“ auf „neutral“. Er hasst die kalten Wachposten. Handwerk liebt er weiter.
- **Succubus:** Geist von „liebt“ auf „neutral“. Sie hasst Tempel und Friedhof. Soziales liebt sie weiter.
- **Dunkelelf:** Kampf von „liebt“ auf „neutral“. Er hasst die laute Trainingskammer. Geistesarbeit liebt er weiter.

Eine Arbeit zu hassen, deren Raum man mag, ist dagegen kein Widerspruch. Ein Beispiel: Die Succubus mag die warme Schmiede, schwingt aber keinen Hammer.

## Wie die Vorlieben im Spiel wirken könnten (Vorschlag)

1. **Wohlfühlwert eines Raums** für eine Kreatur: was sie dort mag, minus was sie dort hasst (−3 bis +3). Eine Zahl, im Inspektor sichtbar.
2. **Zufriedenheit:** Solange eine Kreatur in einem Raum ist, ändert sich ihre Zufriedenheit jeden Tick um diesen Wert mal eine kleine Rate. Das gilt für Arbeit, Essen, Schlaf und Freizeit, so wie heute jeder Arbeitsschwung (`JOB_HAPPINESS`).
3. **Wahl:** Freizeit und der Platz für das Lager gehen bevorzugt in Räume mit hohem Wert. Das ist ein Faktor in der Abwägung (`TUNING`, `game/13b-desires.js`) und ersetzt die handgeschriebenen Freizeit-Vorlieben (`LEISURE_PREFS`).
4. **Anlocken:** Die Köder bleiben eine Tabelle (`LURES`), jede Zeile nennt ihre Räume. Ein Test prüft deine Regel: kein Köder-Raum mit einer gehassten Eigenschaft, und keine geliebte Arbeit in einem gehassten Raum.
5. **Arbeit und Ort bleiben getrennt:** `JOB_PREFS` sagt, *was* eine Kreatur gern tut, die Eigenschaften sagen, *wo* sie gern ist.
6. **Anzeige:** Im Raum-Menü stehen die drei Eigenschaften als Symbole. Das Kreaturen-Panel zeigt Vorlieben und Abneigungen, der Inspektor, wie wohl sich die Kreatur gerade fühlt.
7. **Später:** Eigenschaften strahlen auf die Nachbarn aus. Der Lärm der Schmiede dringt in den Schlafsaal nebenan, die Hitze der Lava in den Gang, der Dreck der Hühnerfarm in die Taverne. Dann zählt der Grundriss. Deine Troll-Notiz geht schon in diese Richtung.

**Anspruch** stellt man über die Zahl der Abneigungen ein, nicht über die der Vorlieben. Eine Art mit drei Vorlieben findet mehr Räume, die ihr gefallen; der Vampir mit drei Vorlieben ist also eher genügsam als anspruchsvoll.

## Der Warlock (und Dunkler Priester, Dunkler Ritter)

Seit November 2026 sind Rasse und Klasse laut Design getrennt (`docs/design.md`, „Spezies und Klasse getrennt“; das Wort ist heute „Rasse“, `docs/kreaturen.md`). Im Spiel gibt es aber noch drei **Klassen, die als eigene Kreaturen auftreten**, alle drei Menschen:

| Kreatur heute | Köder heute | Rolle |
|---|---|---|
| Warlock | Bibliothek | der einzige Forscher: nur er bekommt Ideen für neue Räume |
| Dunkler Priester | Tempel | Heiler |
| Dunkler Ritter | Schmiede und Wachposten | schwerer Kämpfer |

Vorschlag:

1. **Die Bibliothek lockt den Dunkelelf** (deine Anlock-Idee, sein Lieblingsraum). **Forschen darf jede Kreatur, die Geistesarbeit liebt:** Dunkelelf und Lich (der „will in Ruhe forschen“). Wer forscht, übt Intelligenz und wird Gelehrter; mit Weisheit dazu wird er Zauberer, auf der bösen Seite Warlock (`docs/klassen.md`, Dezember 2026). Robe und Hut holt er sich aus dem Lager, sobald Kleidung ein Ding ist. Die Kreatur „Warlock“ verschwindet; Spielstände mit Warlocks laden sie als Dunkelelfen mit ihrer Idee.
2. **Dunkler Ritter und Dunkler Priester** kommen nicht mehr über Köder. Sie sind **korrumpierte Helden** aus dem Gefängnis: Ein bekehrter Ritter wird Dunkler Ritter, ein bekehrter Priester oder Paladin Dunkler Priester. Das ist dein „Korrumpierter Held“. Schmiede, Wachposten und Tempel locken dann niemanden mehr allein; der Tempel bleibt Teil der Köder von Banshee und Lich.
3. **Reihenfolge:** Zuerst der Warlock, weil der Dunkelelf heute schon als Kreatur da ist. Danach Ritter und Priester. Den frühen Spielverlauf messe ich mit dem Computer-Spieler. Der Warlock ist heute die erste Kreatur, der Dunkelelf ist ein stärkerer Kämpfer.

## Fähigkeiten (Aktiv und Passiv)

**Das Ziel** *(Nutzer, Dezember 2026, wie Leitlinie 3 in `docs/klassen.md`)*: Jede Rasse hat **eine angeborene aktive und eine angeborene passive Fähigkeit**. Was eine Kreatur darüber hinaus lernen kann, hängt von **ihrer Klasse und ihrem WIS-Wert** ab. Das legen wir mit dem Klassensystem fest (`docs/klassen.md`; die Notizen des Nutzers dazu folgen).

**Im Spiel** gilt heute noch die alte Regel aus `docs/faehigkeiten.md`. Jede Art lernt zwei aktive Fähigkeiten, eine auf Stufe 5 und eine auf Stufe 10. Dazu hat sie einen Passiv-Text, der oft nur Text ist und keine Regel. Für deine Seite:

| Art | Passiv (heute) | Aktiv heute, Stufe 5 | Aktiv heute, Stufe 10 |
|---|---|---|---|
| Goblin | Schlitzohr: feige im Kampf | Eile | Ausfallschritt |
| Ork | Raufbold | Wutschrei | Rundumhieb |
| Troll | regeneriert langsam | Rundumhieb | Mauerbruch |
| Dunkelelf | schießt aus dem Schatten | Ausfallschritt | Teleport |
| Succubus | verzaubert Helden | Fluch | Verzaubern |
| Dämon | speit Feuer, arbeitet nie | Feuerball | Atem |
| Skelett | schläft nie, fürchtet nichts | Rundumhieb | – |
| Banshee | ihr Schrei lähmt | Lähmen | Fluch |
| Ghul | schläft nie, schnell und zäh | Ausfallschritt | Verzehren |
| Zombie | langsam und zäh | Rundumhieb | Verzehren |
| Geist | schwer zu treffen | Fluch | Teleport |
| Fliege | fliegt (Wasser, Gedränge egal) | Eile | Schwarm |
| Käfer | Chitinpanzer | Rundumhieb | Panzerhaltung |
| Höllenhund | auf fremdem Boden nervös | Eile | Heulen |
| Echse | frisst Hühner | Eile | Ausfallschritt |
| Spinne | jagt Fliegen, lauert im Dunkeln | Lähmen | Ausfallschritt |
| Dämonenbrut | kommt im Rudel | Wutschrei | Selbstzerstörung |
| Vampir | heilt sich an jedem Biss, schläft nie | Ausfallschritt | Verzaubern |
| Werwolf | heilt sich langsam | Wutschrei | Ausfallschritt |
| Lich | beschwört Skelette | Feuerball | Beschwören |
| Drache | atmet Feuer | Atem | Rundumhieb |
| Korrumpierter Held | die seiner Heldenklasse | (wie die Klasse) | |

Ein erster Gedanke zum Umbau, noch vor deinen Notizen:

- **Angeboren ist, was der Körper kann:** Atem, Biss, Netz, Schrei, Flügel, Heilung des eigenen Körpers. **Gelernt ist, was man üben kann:** Waffentechniken, Zauber, Gebete. Diese kommen aus der Klasse. Von den zwei aktiven Fähigkeiten, die eine Art heute hat, bliebe die körperliche angeboren, die andere ginge in eine Klasse. Beim Troll bliebe der Mauerbruch, der Rundumhieb käme vom Krieger. Beim Dämon bliebe der Atem, der Feuerball käme vom Magier.
- Einige Passiv-Texte im Spiel beschreiben in Wahrheit den Köder. Ein Beispiel: „kommt zur Trainingskammer“ beim Dunkelelf. Ändern sich die Köder, brauchen diese Texte eine echte Eigenart. Vorschläge dafür kann ich machen, sobald die Köder feststehen.
- Eine Passive könnte an die Vorlieben anknüpfen. Ein Beispiel: Der Troll regeneriert in einem Raum, den er mag, doppelt so schnell. Ghule und andere Untote heilen auf dem Friedhof heute schon.

## Zu deiner Raumliste

- **Kosten:** Sie stimmen mit dem Spiel überein (100 Gold je Einheit und Feld). Neu sind nur Handwerkskammer und Labor.
- **Tempel, „freigeschaltet durch ???“:** Im Spiel bringt heute eine Kreatur mit geringer Treue (unter 55) die Idee. Deine Idee, die Zauber des Dungeon Lords über den Tempel freizuschalten statt über die Bibliothek, passt gut. Der Tempel wäre dann der Raum des Lords, die Bibliothek der Raum der Kreaturen.
- **Labor:** steht ohne Angaben oben in deiner Liste. Was soll es tun?
- **Handwerkskammer:** Laut, Sperrig, Interessant, wie in deiner ersten Nachricht (in der Liste fehlten Sperrig und Interessant).

## Entschieden am 5.12.2026

Deine Antwort: „ja zu allem“.

1. **Arena und Wachposten tauschen eine Eigenschaft:** Die Arena ist Geräumig statt Kalt, der Wachposten Kalt statt Geräumig.
2. **Die Änderungen an Arten, Ködern und Arbeitsvorlieben** gelten wie in der Tabelle „Was ich geändert habe und warum“.
3. **Der Warlock wird ein Name:**
   - Die Bibliothek lockt den Dunkelelf.
   - Forschen darf, wer Geistesarbeit liebt.
   - Der Warlock entsteht aus der Arbeit, als Klasse.
   - Erst danach werden Dunkler Ritter und Dunkler Priester zu korrumpierten Helden.
4. **So wirken die Vorlieben:**
   - ein Wohlfühlwert je Raum;
   - Zufriedenheit je Tick;
   - Freizeit und Lager in Räume, die einer Kreatur gefallen;
   - ein Test für die Köder.
   - Die Ausstrahlung auf die Nachbarräume kommt später.

**Wann es ins Spiel kommt:** mit dem Klassensystem (`docs/klassen.md`, Abschnitt 10). Die Vorlieben kommen vor Schritt 4, denn der Warlock wird dort ein Name. Jeder Schritt wird mit dem Computer-Spieler gemessen.
