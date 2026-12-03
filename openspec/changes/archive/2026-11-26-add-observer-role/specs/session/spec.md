## ADDED Requirements

### Requirement: Als Beobachter beitreten
Das System MUST beim Beitreten die Wahl erlauben, nur zuzuschauen. Beobachter sehen die Session wie alle anderen, werden in der Teilnehmerliste als Beobachter gekennzeichnet und können keine Karte wählen.

#### Scenario: Beitritt als Beobachter
- **WHEN** Olga mit „Nur zuschauen“ beitritt
- **THEN** sehen alle Olga als Beobachterin in der Teilnehmerliste

#### Scenario: Beobachter will schätzen
- **GIVEN** Olga ist Beobachterin und eine Runde läuft
- **WHEN** Olga eine Karte senden will
- **THEN** lehnt das System die Karte ab
