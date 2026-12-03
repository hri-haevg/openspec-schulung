# Phase 7: Operations, Security und Observability

> Dauer: 30 Minuten · Startstand: `06-release` · Endstand: `07-operations`

## Worum es geht

Sicherheit und Beobachtbarkeit sind Anforderungen wie alle anderen: Sie bekommen Szenarien und Tests. Die Architekturvision nennt Sicherheitsgrenzen und lässt die Frage nach Metriken offen – beides wird jetzt spezifiziert und umgesetzt.

## Lernziele

- Security- und Ops-Anforderungen als testbare Szenarien formulieren.
- Werkzeuge der Plattform für Sicherheit einordnen (Code-Scanning, Abhängigkeiten, Secrets).
- Beobachtbarkeit so spezifizieren, dass Betrieb und Fachseite sie verstehen.

## Input

- NFR „Sicherheit“ und „Datenschutz“ im PRD, Abschnitt „Sicherheit“ und offene Punkte der Architekturvision

## Output

- Change `add-observability-hardening` mit den Capabilities `operations` und `security`
- Strukturierte Logs ohne personenbezogene Daten, Metriken für aktive Sessions und Verbindungen
- Grenzen gegen Missbrauch: Befehle pro Sekunde und Verbindung
- Code-Scanning und Abhängigkeits-Updates im Repo aktiviert

## Übung

1. Change entwerfen lassen; Szenarien für Rate Limit, Metriken und Logs prüfen.
2. Umsetzen lassen, Tests grün.
3. Sicherheitsfunktionen der Plattform aktivieren und erste Ergebnisse ansehen.
4. Gegenprobe: Enthält irgendein Log einen Kartenwert vor dem Aufdecken?

## Definition of Done

- [ ] Rate Limit, Metriken und Logs durch Tests abgedeckt
- [ ] Code-Scanning und Abhängigkeits-Updates aktiv
- [ ] Change archiviert

## Diskussion

- Welche Ops- und Security-Anforderungen gehören bei euch in die Spec, welche in Plattform-Standards?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/07-operations`
