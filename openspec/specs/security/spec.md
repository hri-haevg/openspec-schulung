# security Specification

## Purpose

Die Sicherheits-Capability schützt Velocity Royale vor Missbrauch und Datenabfluss: Grenzen für Last und Nachrichten, sichere Auslieferung der Oberfläche und laufende Prüfung der Abhängigkeiten.

## Requirements

### Requirement: Nachrichten pro Verbindung begrenzen
Das System MUST je WebSocket-Verbindung höchstens 20 Nachrichten pro Sekunde verarbeiten. Weitere Nachrichten in derselben Sekunde lehnt es mit dem Fehler `RATE_LIMITED` ab, ohne den Zustand zu ändern; die Verbindung bleibt bestehen.

#### Scenario: Zu viele Nachrichten
- **WHEN** ein Browser 25 Befehle innerhalb einer Sekunde sendet
- **THEN** verarbeitet das System 20 davon
- **AND** beantwortet die übrigen 5 mit `RATE_LIMITED`

#### Scenario: Nächste Sekunde
- **GIVEN** eine Verbindung hat ihr Limit erreicht
- **WHEN** eine Sekunde vergangen ist
- **THEN** verarbeitet das System wieder Nachrichten dieser Verbindung

### Requirement: Nachrichtengröße begrenzen
Das System MUST WebSocket-Nachrichten über 16 KB ablehnen und die Verbindung schließen.

#### Scenario: Zu große Nachricht
- **WHEN** ein Browser eine Nachricht mit 20 KB sendet
- **THEN** schließt der Server die Verbindung

### Requirement: Neue Sessions begrenzen
Das System MUST je IP-Adresse höchstens 10 neue Sessions pro Minute anlegen. Weitere Anfragen beantwortet es mit Status 429.

#### Scenario: Elfte Session in einer Minute
- **GIVEN** von einer Adresse wurden in der letzten Minute 10 Sessions angelegt
- **WHEN** dieselbe Adresse eine weitere Session anlegen will
- **THEN** antwortet das System mit Status 429

### Requirement: Sicherheits-Header
Das System MUST jede HTTP-Antwort mit Sicherheits-Headern ausliefern: eine Content-Security-Policy, die nur Skripte, Styles und Verbindungen zum eigenen Host erlaubt und Einbetten in fremde Seiten verbietet, sowie `X-Content-Type-Options: nosniff` und `Referrer-Policy: no-referrer`.

#### Scenario: Oberfläche abrufen
- **WHEN** ein Browser die Startseite abruft
- **THEN** enthält die Antwort eine Content-Security-Policy mit `frame-ancestors 'none'`
- **AND** die Header `X-Content-Type-Options: nosniff` und `Referrer-Policy: no-referrer`

### Requirement: Bekannte Schwachstellen in Abhängigkeiten
Das System MUST bei jedem Pull Request die Produktionsabhängigkeiten auf bekannte Schwachstellen prüfen. Eine Schwachstelle mit hohem oder kritischem Schweregrad lässt die Prüfung fehlschlagen. Updates für Abhängigkeiten werden wöchentlich als Pull Request vorgeschlagen.

#### Scenario: Kritische Schwachstelle
- **GIVEN** eine Produktionsabhängigkeit hat eine bekannte kritische Schwachstelle
- **WHEN** ein Pull Request geprüft wird
- **THEN** schlägt die Prüfung „Abhängigkeiten“ fehl
