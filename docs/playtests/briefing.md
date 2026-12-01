# Briefing für Spieltester

Du testest „Dungeon Lord“, ein Aufbau- und Strategiespiel: Du bist ein dunkler Herrscher unter der Erde, gräbst ein Dungeon, lockst Kreaturen an und verteidigst dich gegen die Helden der Oberwelt. Dieses Briefing sagt dir, **wie das Spiel gedacht ist**. Vergleiche beim Spielen, was du beobachtest, mit dem gewollten Verhalten: Jede Abweichung ist ein Befund, und auch, wenn etwas zwar so gewollt ist, aber nicht verständlich wird.

## Ziel eines Levels
- **Sieg:** das **Weltportal** der Gegner erobern. Erobert ist es, wenn **alle Portalfelder dein Boden** sind. Dein Gebiet muss dafür **lückenlos** bis zum Portal reichen, denn Imps erobern nur Boden, der an deinen Boden grenzt. Wasser unterbricht das Gebiet: darüber braucht es eine **Brücke**.
- **Niederlage:** die Helden nehmen deinen **Thronsaal** ein, oder dein Dungeon Lord fällt endgültig.
- Ein **Nebenziel** (oben links) bringt ein Artefakt.

## Graben und Erobern
- Fels **markieren** per Klick oder Ziehen; die Imps graben ihn ab. Eine Markierung muss **seitlich an deinen Boden** grenzen (über Eck reicht nicht), sonst kommen die Imps nicht heran; das Spiel sagt es dir dann.
- Ziehen über einen Bereich **markiert**; es nimmt Markierungen nur weg, wenn im Rahmen schon alles markiert ist. Ein einzelner Klick schaltet ein Feld um.
- Frisch gegrabener Boden gehört dir erst, wenn die Imps ihn **erobert** haben (sie tun das von selbst). Nur auf eigenem Boden kann man bauen.
- **Verstärkte Wände** (die Imps verstärken Fels an deinem Boden) kann die andere Seite **nicht** durchgraben. Eine verstärkte Wand wird wieder Fels, wenn kein Boden ihres Besitzers mehr an sie grenzt.
- **Höhlen** liegen verborgen im Fels. Imps hören einen Hohlraum vor der letzten Wand, hören auf und melden es; markierst du die Stelle erneut, brechen sie durch.
- Grundfels (`#`) ist unzerstörbar.

## Gold
- **Goldadern** sind immer sichtbar. Imps graben sie ab und tragen das Gold in den **Thronsaal** (dein Hort, bis 2.700 Gold) oder in einen **Lagerraum**.
- Ein **Diamantfeld** liefert dauerhaft Gold; Imps graben es aber nur, wenn sonst nichts zu tun ist.
- Imps holen Gold nur von **eigenem oder neutralem** Boden, nie von dem der Gegner, und nur nahe am eigenen Gebiet: eigener Boden, Wasser und selbst gegrabene Gänge zählen dazu, fremde Höhlen nur bis 3 Felder.
- **Kopfgeld** gibt es nur für besondere Gegner (den Ritter, benannte Champions, Bosse). Normale Helden lassen nur fallen, was sie tragen.
- Ein neuer **Imp** kostet Gold (Zauber „Imp“), jeder weitere mehr als der letzte.

## Räume und Kreaturen
- Räume kosten Gold pro Feld und werden auf eigenem Boden gebaut (Bau-Reiter, dann Rechteck ziehen; die Imps bauen sie).
- Viele Räume wirken erst ab einer **Mindestgröße** (oft 3×3); größere und **verstärkte** Räume sind besser. Welche Größe ein Raum braucht, gehört zum Herausfinden: **Rechtsklick** auf einen Raum zeigt seinen Zustand.
- **Kreaturen kommen von selbst** durch den Eingang, wenn das Dungeon sie lockt (Köder). Beim ersten Mal sagt eine Meldung, warum („Euer Schlafsaal hat eine Fliege angelockt“). Beispiele: Schlafsaal → Fliegen; viele Fliegen → Spinnen; Bibliothek → Warlocks; Arena → Orks; Gold im Lager → Goblins; Trainingskammer → Dunkelelfen; Tempel → Priester; Friedhof → Vampire und Geister; Esse und Schmelze → Trolle; viele Hühner → Höllenhunde. Der Eingang muss dafür erobert sein.
- **Taverne:** Imps bringen Hühner in die Küche und kochen; hungrige Kreaturen essen lieber am gedeckten Tisch als in der Hühnerfarm, und es macht sie zufriedener.
- **Gefängnis:** Bewusstlose Helden tragen die Imps ins Gefängnis. Dort hungern sie; Hunger senkt ihr Gemüt. Bei Gemüt 0 laufen sie zu euch über, verhungern sie vorher, sterben sie. Die Imps werfen ab und zu ein Huhn hinein (absichtlich zu wenige); mehrere Gefangene prügeln sich darum.
- Was eine Idee braucht und was eine Kreatur anlockt, verrät das Spiel **nicht**: Das herauszufinden ist Teil des Spiels (Hinweis für Tester: es ist kein Fehler, wenn das unklar bleibt; beschreibt aber, wie ihr es herausgefunden habt). Eine kleine Bibliothek hat wenige Regale; ist keins frei, sagt das Spiel es.
- Neue Räume braucht ein **Warlock in der Bibliothek**, der im Dungeon etwas untersucht; manche Räume brauchen mehrere Funde.
- Kreaturen haben Bedürfnisse (Essen aus der Hühnerfarm, Schlaf im Schlafsaal, Lohn) und eine Zufriedenheit.
- **Imps** sind Arbeiter: sie kämpfen nur gegen Arbeiter der Gegner und fliehen vor allen anderen.

## Krieg
- Die Gegner haben eine eigene **Burg** am Portal: Handwerker bauen Räume, holen Gold, Rekruten warten am Portal und trainieren. Sie schicken **keine Wellen**: Sie sehen nur, was sie selbst erkundet haben, schicken einen **Späher**, und wenn ihre Kaserne voll ist und sie dich gefunden haben, pflanzen sie ihr **Banner** und greifen geschlossen an.
- Dein **Banner** (Zauber, 200 Gold) ist ein Sammelpunkt auf gesehenem Boden: Kreaturen, die kämpfen wollen, laufen hin und greifen unterwegs alles an. Im Weltportal ist er der letzte Angriff. Ein Klick auf den Banner holt ihn ein.
- **Rückzug** und **Berserk** sind weitere Zauber; mit **Aufheben** trägst du Wesen, mit **Besessenheit** steuerst du eines selbst. Die Hand greift nur eigene Kreaturen, Bewusstlose und Leichen. Was nur auf eigene Kreaturen wirkt (Rückzug, Berserk, eigene Kreaturen aufheben), geht überall; Gold und Gegenstände aufheben und alles Absetzen nur auf eigenem oder neutralem Boden.
- Der **Dungeon Lord** bewacht den Thron. Er heilt sich im Moment nicht von selbst (bekannt, so gewollt).

## Was wir wissen wollen
- Wo weicht das Spiel von diesem Briefing ab?
- Wo verstehst du nicht, was passiert oder was du tun sollst, obwohl es so gewollt ist?
- Was macht Spaß, was ist zäh, was ist zu leicht oder zu schwer?
