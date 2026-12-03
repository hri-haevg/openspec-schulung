## MODIFIED Requirements

### Requirement: Hinweis bei vollständiger Abstimmung
Das System SHALL den Moderator darauf hinweisen, wenn alle Online-Teilnehmenden abgestimmt haben (R3). Offline-Teilnehmende und Beobachter zählen dabei nicht. Danach deckt das System nach einem Countdown von 3 Sekunden automatisch auf, es sei denn, der Moderator bricht ab.

#### Scenario: Alle Online-Teilnehmenden haben abgestimmt
- **GIVEN** Anna und der Moderator sind online, Ben ist offline
- **WHEN** Anna und der Moderator abgestimmt haben
- **THEN** sieht der Moderator den Hinweis „Alle Online-Teilnehmenden haben abgestimmt.“

#### Scenario: Beobachter zählen nicht
- **GIVEN** Anna und der Moderator sind online, Olga ist Beobachterin
- **WHEN** Anna und der Moderator abgestimmt haben
- **THEN** sieht der Moderator den Hinweis, dass alle abgestimmt haben

#### Scenario: Automatisch aufdecken
- **GIVEN** alle Online-Teilnehmenden haben abgestimmt
- **WHEN** 3 Sekunden vergehen und niemand seine Karte zurückzieht
- **THEN** sind die Karten für alle aufgedeckt

#### Scenario: Countdown abbrechen
- **GIVEN** der Countdown läuft
- **WHEN** der Moderator den Countdown abbricht
- **THEN** bleiben die Karten verdeckt, bis der Moderator selbst aufdeckt
