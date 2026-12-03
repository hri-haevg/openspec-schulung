## Context

R3 erlaubt das Aufdecken ab einer Karte und weist den Moderator hin, wenn alle Online-Teilnehmenden abgestimmt haben. Der Hinweis steht bereits im Snapshot (`allOnlineVoted`).

## Decisions

- Der Countdown läuft im Browser des Moderators und sendet danach den bestehenden Befehl zum Aufdecken. Der Server bleibt Quelle der Wahrheit, weil er das Aufdecken weiterhin prüft.
- Der Countdown endet, sobald nicht mehr alle abgestimmt haben (Karte zurückgezogen, neue Person online). Ein bloßer Kartenwechsel ist für den Moderator nicht sichtbar (Prinzip 4) und setzt den Countdown deshalb nicht zurück.

## Risks / Trade-offs

- Ist der Moderator offline, deckt niemand automatisch auf. Für das Ziel (Wartezeit verkürzen) reicht das; ein serverseitiger Timer wäre eine spätere Entscheidung.
