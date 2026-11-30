# Log Tester B (Run 3), 2026-11-30

Hinweis: Tick = Spielticks (0,35 s). Alle Texte vom Agenten-Modus.

- t0 **Absicht** Sprache Deutsch, neue Welt, Moorfurt wählen. **Aktion** choose Language Deutsch, Neue Welt, place(0), Angreifen. **Erwartung** Level startet. **Beobachtung** Menü sofort auf Deutsch, nur Moorfurt "erreichbar", Ziel oben klar (Weltportal erobern, vor Thronverlust). **Befund** Start verständlich. Anfangsressource: gold 0, nur 1 Imp.
- t0 **Absicht** Gold besorgen. **Aktion** Graben-Rechteck von Thronsaal nach Westen zur Goldader (41,36). **Beobachtung** Imp gräbt, nach ~400 Ticks Gold 100. **Befund** OK.
- t400 **Absicht** schnell expandieren. **Aktion** Zauber "Imp 100" gedrückt. **Beobachtung** Zahl im Label stieg: nächster Imp 200, 300, ... **Befund** Kosten steigen pro Imp (nicht erklärt). Meldung im Statustext "gedrückt: Imp 200" - Label zeigt vor dem Druck 100, nach dem Druck 200 (okay).
- t400-1000 **Beobachtung** Imps laufen weit (bis ins Feinddorf bei 17,11) um Gold zu graben/abliefern; werden dort bewusstlos ("fleeing", "schläft vor Erschöpfung ein"). **Befund** Imps wandern in Feindgebiet und verlieren LP, Verluste durch Unachtsamkeit nicht steuerbar.
- t2000 **Aktion** Zimmerplatz gegraben (43-48,33-35), dann Lagerraum/Schlafsaal gewählt und gezogen. **Beobachtung** "Keine passenden Kacheln im Bereich": gegrabener Boden ist erst "unbeanspruchter Boden" (,), bauen geht nur auf eigenem Boden (.) - Imps müssen erst claimen. **Befund** Fehlermeldung erklärt den Grund nicht (Verständlichkeit).
- t3000 **Aktion** Lagerraum (44-48,36), Schlafsaal (49-51,36) auf dem Flur. **Beobachtung** Bau fertig t3067, "Ihr habt den Eingang erobert" t3091. Eine Echse kam an (Kreaturen-Tab). **Befund** Schlafsaal lockt Kreaturen an.
- t3500 **Aktion** Schlafsaal (44-48,34-35), Hühnerfarm (43-48,33). **Beobachtung** gebaut t3565, Gold 500.
