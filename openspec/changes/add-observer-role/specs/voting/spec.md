## MODIFIED Requirements

### Requirement: Hinweis bei vollständiger Abstimmung
Das System SHALL den Moderator darauf hinweisen, wenn alle Online-Teilnehmenden abgestimmt haben (R3). Offline-Teilnehmende und Beobachter zählen dabei nicht.

#### Scenario: Alle Online-Teilnehmenden haben abgestimmt
- **GIVEN** Anna und der Moderator sind online, Ben ist offline
- **WHEN** Anna und der Moderator abgestimmt haben
- **THEN** sieht der Moderator den Hinweis „Alle Online-Teilnehmenden haben abgestimmt.“

#### Scenario: Beobachter zählen nicht
- **GIVEN** Anna und der Moderator sind online, Olga ist Beobachterin
- **WHEN** Anna und der Moderator abgestimmt haben
- **THEN** sieht der Moderator den Hinweis, dass alle abgestimmt haben
