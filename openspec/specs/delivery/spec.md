# delivery Specification

## Purpose

Die Auslieferung beschreibt, wie aus einem Merge auf `main` eine laufende, überprüfte Version wird und woran man erkennt, welche Version läuft und was sie enthält.

## Requirements

### Requirement: Image bei jedem Merge
Das System MUST bei jedem Merge auf `main` nach erfolgreichen Prüfungen ein Container-Image bauen und in der Container-Registry des Repositorys ablegen. Das Image ist mit dem Commit getaggt. Schlägt eine Prüfung fehl, entsteht kein Image.

#### Scenario: Erfolgreicher Merge
- **WHEN** ein Pull Request mit grünen Prüfungen auf `main` gemergt wird
- **THEN** liegt in der Registry ein Image mit dem Tag des Merge-Commits

#### Scenario: Prüfung schlägt fehl
- **WHEN** auf `main` ein Test fehlschlägt
- **THEN** wird kein Image gebaut und nichts ausgerollt

### Requirement: Schlankes, sicheres Image
Das Image MUST nur enthalten, was zur Laufzeit nötig ist: Server, Domänenkern, gebautes Frontend und Produktionsabhängigkeiten. Es MUST ohne Root-Rechte laufen und unter einer URL Oberfläche, API und WebSocket ausliefern.

#### Scenario: Container starten
- **WHEN** das Image ohne weitere Parameter gestartet wird
- **THEN** antwortet die Anwendung auf Port 3000 mit der Oberfläche und unter `/health`
- **AND** der Prozess läuft nicht als Root

#### Scenario: Keine Entwicklungswerkzeuge
- **WHEN** man den Inhalt des Images prüft
- **THEN** enthält es weder Tests noch Testwerkzeuge noch Quelltexte des Frontends

### Requirement: Version sichtbar
Das System MUST über `/health` neben dem Status die laufende Version ausgeben. Die Version ist der Commit, aus dem das Image gebaut wurde; ohne Angabe lautet sie `dev`.

#### Scenario: Version abfragen
- **GIVEN** das Image wurde aus Commit `abc1234` gebaut
- **WHEN** jemand `/health` aufruft
- **THEN** erhält er den Status `ok` und die Version `abc1234`

### Requirement: Ausrollen mit Smoke-Test
Das System MUST eine neue Version erst dann an die Stelle der laufenden setzen, wenn sie den Smoke-Test besteht: `/health` meldet innerhalb von 30 Sekunden Status `ok` und die erwartete Version. Andernfalls bleibt die bisherige Version aktiv.

#### Scenario: Neue Version ist gesund
- **GIVEN** Version A läuft
- **WHEN** Version B ausgerollt wird und den Smoke-Test besteht
- **THEN** läuft Version B und Version A ist beendet

#### Scenario: Neue Version ist defekt
- **GIVEN** Version A läuft
- **WHEN** Version B ausgerollt wird und den Smoke-Test nicht besteht
- **THEN** läuft weiterhin Version A
- **AND** das Ausrollen meldet einen Fehler

### Requirement: Release mit Release Notes
Das System MUST für jedes Versions-Tag (`v` mit SemVer, z. B. `v1.0.0`) ein Release erzeugen. Die Release Notes listen alle seit dem vorigen Versions-Tag archivierten OpenSpec-Changes mit ihrem Zweck und ihren Änderungen. Das Image des getaggten Commits erhält zusätzlich das Versions-Tag.

#### Scenario: Erstes Release
- **GIVEN** auf `main` sind die Changes `add-round-evaluation` und `add-continuous-deployment` archiviert und es gibt noch kein Versions-Tag
- **WHEN** `v1.0.0` getaggt wird
- **THEN** entsteht ein Release `v1.0.0`, dessen Notes alle bis dahin archivierten Changes nennen

#### Scenario: Folge-Release
- **GIVEN** `v1.0.0` existiert und danach wurde `add-auto-reveal` archiviert
- **WHEN** `v1.1.0` getaggt wird
- **THEN** nennen die Release Notes nur `add-auto-reveal`
