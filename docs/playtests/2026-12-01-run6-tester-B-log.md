# Spieltest Run 6 – Tester B – Log

Seed: zufaellig (Ort Moorfurt). Sprache Deutsch.

| Tick | Absicht | Aktion | Erwartung | Beobachtung | Befund |
|---|---|---|---|---|---|
| 0 | Spiel starten | Sprache Deutsch, Neue Welt, Moorfurt, Angreifen | Level startet | Start mit gold 0, 1 Imp, Lord 122 LP. Throne ganz oben rechts (x52-54), Eingang bei x30-32,y3-5 (20 Felder entfernt), Portal unten links | Gold 0 am Start: kein Bau moeglich, bevor Gold gegraben ist |
| 0 | Weg zum Eingang graben | drag(51,2,33,2) | 18 Felder markiert | ok | - |
| 0-1800 | Imp sollte graben | 1 Imp, Gold 0 | Imp gräbt markierte Linie | Imp grub, verstärkte aber jede frisch gegrabene Zelle sofort wieder und blieb vor eigenen verstärkten Wänden "idle" | Markierung auf verstärkter Wand wird nicht abgearbeitet; man muss jedes Feld einzeln neu anklicken (Klick schaltet um, aber Zaehler stieg um 1). Zäh. |
| 1800 | Brücke bauen | Brücke wählen, ziehen | Bau | "Nicht genug Gold: Brücke kostet 100 pro Feld." Gold 0, Fluss bei x43 trennt Ost- und Westufer | Weicher Deadlock-Verdacht: ohne Gold kein Brücke, Imps liefen aber trotzdem ueber das Wasser und holten Gold (nicht erklaert) |
| ~4000 | Gold | - | Gold 0 | Gold stieg ohne Meldung von 0 auf 1100, später 2700 (Limit), "Euer Lager ist voll" t5643 | Imps überqueren Wasser und holen Goldader am Westufer. Wurde nie gemeldet. |
| 5200 | Imps kaufen | Zauber Imp (200, 300, 400) | mehr Imps | 2 gekauft (4 Imps) | ok, aber Imps starben im ersten Angriff |
| 5840 | Angriff | - | Spaeter Spaeher/Banner | "Die Gegner pflanzen ihr Banner in euren Thronsaal und greifen mit 7 Mann an!" bei Tick 5840 | Lord allein schlug 7 Helden im 1-Feld-Korridor (y2) zurück (t6020). |
| 5550 | Leiche | - | - | "Fauler wankt als Zombie aus einer Leiche", spaeter Skelette aus Leichen, ohne Friedhof | Abweichung vom Briefing: Zombies/Skelette aus Leichen ohne Friedhof; nicht erklaert |
| 5900 | Bibliothek bauen | Gebäude>Bibliothek, drag 45,3-47,5 (9 Felder=900 Gold) | Bau | Gebaut (t~6400). Rechtsklick: "Stufe 3: Große Bibliothek (verstärkt). 1 Bücherregale (Platz für 2 Gelehrte). Wartet auf einen Warlock" | ok |
| 6450 | Friedhof prüfen | Friedhof wählen, drag | Gesperrt bis Forschung? | Alle Räume (ausser Fallen/Türen) sind im Menü ab Start baubar, keine Forschungssperre sichtbar | Abweichung vom Briefing ("Neue Räume braucht ein Warlock...") |
| 8900 | Räume bauen | Schlafsaal, Hühnerfarm, Lagerraum, Taverne, Arena, Schmelze, Gefängnis | alle baubar | Alle ausser Gefängnis ("Nicht genug Metall im Lager: 200 + 1 Metall pro Feld") gebaut | Taverne/Arena baubar ohne Forschung (Abweichung vom Briefing) |
| 9800-17800 | Hühner | Rechtsklick Hühnerfarm | Hühner kommen | "Noch keine Hühner. 3 Körner liegen aus. Die Hühner sehen hungrig aus." über 8000 Ticks; 10 Imps idle | Blocker: keine Quelle für Hühner erkennbar; Warlocks/Echsen verhungern (t9796, 10512, 13537) |
| 10000-17800 | Forschung | Warlock #31 beobachten | Idee, Fund, neue Meldung | Dauerhaft "writing" ("schreibt ein neues Buch"), Hunger 0, Stufe 1->6, Feuerball gelernt t12458; Bibliothek meldet immer "Wartet auf einen Warlock..." | Keine einzige Meldung zu Funden/Freischaltung; Forschung nicht nachvollziehbar |
| 11081 | Trainingskammer | gebaut | Dunkelelfen | Dunkelelfen kommen (t11081, 11264, 13292) | ok, Meldung klar |
| 11900 | Abreißen | Abreißen, drag, dann Klick | Raum weg | Drag zeigt nur Hinweistext; Klick reißt nur 1 Feld ab, 100 Gold zurück ("volle Rückerstattung") | ok, aber 1 Feld je Klick zäh |
| 12400 | Tempel | gebaut | Priester | Dunkler Priester kam bis t17800 | funktioniert; Rechtsklick zeigt nur Name |
| 13400 | Zu kleine Räume | Hühnerfarm 1x3 | Hinweis | "noch zu klein, benötigt mindestens 3×3 zusammenhängende Fläche" (gut). Taverne/Arena/Friedhof(1x3)/Tempel/Rüstkammer zeigen nie einen Zustand | uneinheitlich |
| 17866 | Abbruch | history gespeichert, Server beendet | - | Tick 17866, kein neuer Fortschritt seit ~5000 Ticks | siehe Bericht |
