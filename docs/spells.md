# Zauber, die in jedem Modus gelten

**Wo ein Zauber wirkt (Kampagne, Dezember 2026):** Boden der Gegner sind ihre Räume, Gänge, die Schatzkammer, das Weltportal und Ruinen (`enemyGround`).

| Wirkt auf | Wo | Beispiele |
|---|---|---|
| nur eigene Kreaturen und Imps | überall, auch im Feindgebiet | Rückzug, Berserk, Besessenheit, eigene Kreaturen aufheben |
| die Welt oder den Gegner | nur auf eigenem oder neutralem Boden | Gold, Gegenstände, Leichen und fremde Wesen aufheben, alles Absetzen, künftige Schadenszauber (`homeOnly:true` in `GOD_SPELLS`) |
| Angriff | überall | Banner |

Die Hand greift überhaupt nur **eigene Kreaturen, Bewusstlose und Leichen** (dazu Gold und Gegenstände); einen fremden Helden auf den Beinen hebt sie nicht auf (Dezember 2026).

So holt man eigene Kreaturen aus dem Feindgebiet zurück, kann aber kein Gold aus der Schatzkammer der Gegner nehmen und dort nichts hineinzaubern: Der Verteidiger hat mit Zaubern einen kleinen Heimvorteil (`spellGroundOk`, `ownPickAt`).

**Rückzug** (Reichweite 3, Wartezeit 300 Ticks)
- Kampagne: Deine Kreaturen und Imps um das gewählte Feld werden in den Thronsaal versetzt.
- Arena und Ludus: beendet den Kampf. Niemand geht verloren. Im Ludus zählt es als Niederlage ohne Tod (+2 Gold Trost), auch in einer Turnierrunde; die Runde ist nicht gewonnen.

**Berserk** (Reichweite 2, Wartezeit 200 Ticks)
- Betroffene Kreaturen kämpfen bis in den Tod: sie fliehen nicht und geben nicht auf. Dazu kommt ein Kampfbonus: Stärke ×1,35, Tempo ×1,15. In der Kampagne hält es 400 Ticks, in einem Kampf bis zu dessen Ende.
- **Imps:** Stehen Feinde im Thronsaal, werden alle Imps von selbst berserk (solange sie dort stehen). Im Ludus bekommt ein gerufener Imp (Schriftrolle „Imp rufen") sofort Berserk; er geht nach dem Kampf verloren.

**Banner** (nur Kampagne, 200 Gold)
- Ein Sammelpunkt auf gesehenem Boden: Kreaturen, die kämpfen wollen, laufen hin und greifen unterwegs alles an. Im Weltportal ist er der letzte Angriff. Ein Klick auf den Banner holt ihn ein. Die Burg der Guten setzt ihren eigenen Banner nur auf Boden, den sie gesehen hat (`placeBanner`, `keepDirector`).

**Schriftrollen im Ludus:** Rückzug 50 Gold, Berserk 35, Imp rufen 25 (Bücherei, Beute, Ereignisse), siehe `docs/ludus.md`.

Code: `spells.js` (Rückzug, Berserk, Imp-Berserk, Banner), Anbindung in `arena.js` (`arenaCast`) und `index.html` (Reiter „Zauber", `shouldFlee`).
