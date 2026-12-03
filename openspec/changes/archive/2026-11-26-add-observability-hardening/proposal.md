## Why

Die Architekturvision fordert Grenzen gegen Missbrauch und lässt offen, ob strukturierte Logs reichen oder Metriken nötig sind (offene Punkte). Heute sieht der Betrieb weder, wie viele Sessions laufen, noch kann er einzelne Verbindungen bremsen; das PRD verlangt nicht erratbare IDs, Datensparsamkeit und serverseitige Prüfungen (NFR Sicherheit, Datenschutz).

## What Changes

- Strukturierte Logs für fachliche Ereignisse, ohne Namen, Tokens oder Kartenwerte.
- Endpunkt `/metrics` mit aktiven Sessions, offenen Verbindungen, Online-Teilnehmenden und verarbeiteten Befehlen; optional per Token geschützt.
- Grenzen: Nachrichten pro Sekunde und Verbindung, Nachrichtengröße, neue Sessions pro Minute und Adresse.
- Sicherheits-Header für die Oberfläche.
- Plattform: Abhängigkeits-Updates per Dependabot, Prüfung bekannter Schwachstellen in der CI, Code-Scanning mit CodeQL (wo lizenziert).

**Nicht Teil dieses Changes:** Tracing, Alarmierung, Dashboards, Authentifizierung für Moderatoren.

## Capabilities

### New Capabilities

- `operations`: Beobachtbarkeit des laufenden Systems (Logs, Metriken).
- `security`: Schutz gegen Missbrauch und Datenabfluss.

### Modified Capabilities

## Impact

- Server: Gateway (Rate Limit, Zähler, Logs), App (Metriken, Header, Limit für neue Sessions), `SessionStore` um `size()` ergänzt.
- Repo: `.github/dependabot.yml`, `.github/workflows/codeql.yml`, Job „Abhängigkeiten“ in `ci.yml`.
