# operations Specification

## Purpose

Die Betriebs-Capability macht den Zustand des laufenden Systems sichtbar, damit Betrieb und Fachseite erkennen, ob Velocity Royale genutzt wird und gesund ist – ohne personenbezogene Daten preiszugeben.

## Requirements

### Requirement: Metriken
Das System MUST unter `/metrics` im Prometheus-Textformat ausgeben: Anzahl aktiver Sessions, offener WebSocket-Verbindungen, Online-Teilnehmender sowie die Anzahl verarbeiteter Befehle je Befehlstyp und Ergebnis (angenommen oder abgelehnt).

#### Scenario: Metriken abrufen
- **GIVEN** es gibt eine Session mit zwei verbundenen Teilnehmenden
- **WHEN** der Betrieb `/metrics` abruft
- **THEN** meldet die Antwort 1 aktive Session, 2 offene Verbindungen und 2 Online-Teilnehmende

#### Scenario: Abgelehnte Befehle zählen
- **WHEN** eine Teilnehmerin ohne Moderatorrolle aufdecken will
- **THEN** zählt die Metrik für den Befehl `reveal` einen abgelehnten Befehl

### Requirement: Metriken schützen
Das System MUST `/metrics` nur mit gültigem Token ausliefern, wenn ein Metrik-Token konfiguriert ist. Ohne konfiguriertes Token sind die Metriken frei abrufbar.

#### Scenario: Falsches Token
- **GIVEN** ein Metrik-Token ist konfiguriert
- **WHEN** `/metrics` ohne oder mit falschem Token abgerufen wird
- **THEN** antwortet das System mit Status 401

### Requirement: Strukturierte Logs ohne personenbezogene Daten
Das System MUST fachliche Ereignisse als strukturierte Logeinträge schreiben: Session angelegt, Beitritt, Befehl abgelehnt, Session abgelaufen. Logeinträge MUST NOT Anzeigenamen, Tokens oder Kartenwerte enthalten; zur Zuordnung dienen Session- und Teilnehmer-IDs.

#### Scenario: Ablauf einer Runde
- **WHEN** Teilnehmende beitreten, schätzen und aufgedeckt wird
- **THEN** enthält das Log Einträge mit Session-ID
- **AND** kein Eintrag enthält einen Anzeigenamen, ein Token oder einen Kartenwert
