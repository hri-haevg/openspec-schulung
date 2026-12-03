# voting Specification

## Purpose

Eine Schätzrunde lässt alle Teilnehmenden verdeckt eine Karte wählen und deckt sie gleichzeitig auf, damit sich niemand beeinflusst.

## Requirements

### Requirement: Runde starten
Das System MUST dem Moderator erlauben, eine Schätzrunde für eine offene Story zu starten, wenn keine andere Runde läuft. Die Story wechselt in den Status in Schätzung.

#### Scenario: Runde für offene Story
- **WHEN** der Moderator die Runde für die offene Story „Login“ startet
- **THEN** sehen alle sofort, dass „Login“ geschätzt wird

#### Scenario: Zweite Runde parallel
- **GIVEN** für „Login“ läuft eine Runde
- **WHEN** der Moderator eine Runde für „Logout“ starten will
- **THEN** lehnt das System das ab

### Requirement: Verdeckt schätzen
Das System MUST Teilnehmenden erlauben, eine Karte aus dem Kartensatz der Session zu wählen. Andere sehen nur, dass abgestimmt wurde, nicht den Wert. Der Moderator kann mitschätzen.

#### Scenario: Karte wählen
- **WHEN** Anna die Karte 5 wählt
- **THEN** sieht Anna ihre Karte 5
- **AND** alle anderen sehen nur, dass Anna abgestimmt hat

#### Scenario: Karte aus anderem Satz
- **GIVEN** die Session nutzt Fibonacci
- **WHEN** Anna die Karte XL senden will
- **THEN** lehnt das System die Karte ab

### Requirement: Verdeckte Karten verlassen den Server nicht
Das System MUST verdeckte Karten anderer Teilnehmender vor dem Aufdecken aus allen Nachrichten an Browser entfernen.

#### Scenario: Netzwerkverkehr vor dem Aufdecken
- **GIVEN** Anna hat die Karte 13 gewählt
- **WHEN** Ben Nachrichten vom Server erhält
- **THEN** enthält keine Nachricht an Ben Annas Kartenwert

### Requirement: Karte ändern oder zurückziehen
Das System MUST Teilnehmenden erlauben, ihre Karte bis zum Aufdecken zu ändern oder zurückzuziehen.

#### Scenario: Karte ändern
- **GIVEN** Anna hat die Karte 5 gewählt
- **WHEN** Anna die Karte 8 wählt
- **THEN** zählt nur noch Annas Karte 8

#### Scenario: Karte zurückziehen
- **GIVEN** Anna hat die Karte 5 gewählt
- **WHEN** Anna ihre Karte zurückzieht
- **THEN** gilt Anna als nicht abgestimmt

### Requirement: Aufdecken
Das System MUST dem Moderator erlauben, alle Karten gleichzeitig aufzudecken, sobald mindestens eine Karte liegt (R3). Danach sehen alle alle Werte mit Namen, und keine Karte kann mehr geändert werden.

#### Scenario: Aufdecken mit Karten
- **GIVEN** Anna hat 5 und Ben hat 13 gewählt
- **WHEN** der Moderator aufdeckt
- **THEN** sehen alle „Anna: 5“ und „Ben: 13“
- **AND** die Story hat den Status aufgedeckt

#### Scenario: Aufdecken ohne Karte
- **WHEN** der Moderator aufdecken will und noch keine Karte liegt
- **THEN** lehnt das System das ab

#### Scenario: Änderung nach dem Aufdecken
- **GIVEN** die Karten sind aufgedeckt
- **WHEN** Anna ihre Karte ändern will
- **THEN** lehnt das System das ab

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

### Requirement: Karte bleibt beim Verlassen gültig
Das System MUST die Karte einer Person behalten, die während einer Runde offline geht (R8).

#### Scenario: Offline nach der Abstimmung
- **GIVEN** Anna hat 5 gewählt
- **WHEN** Anna offline geht und der Moderator aufdeckt
- **THEN** wird Annas Karte 5 aufgedeckt
