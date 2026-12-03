## Context

Architekturvision, Abschnitt „Build und Deployment“: ein Image, eine Pipeline, GitHub Container Registry, Smoke-Test gegen `/health`, Rollback bei Fehlschlag (AE-4: eine Instanz, ein Container). Die Zielplattform ist offen; im Workshop dient Docker lokal oder im Codespace als Produktion.

## Decisions

- **Multi-Stage-Image auf `node:24-slim`:** Build-Stage baut das Frontend; die Runtime-Stage enthält Produktionsabhängigkeiten, Server- und Domänenquellen (Node führt TypeScript direkt aus) und das gebaute Frontend. Läuft als Benutzer `node`.
- **Version = Commit-SHA**, als Build-Argument ins Image und über `/health` sichtbar. Release-Tags (`v1.2.3`) zeigen auf dasselbe Image.
- **`ci.yml` per `workflow_call`** wiederverwenden: Pull Request und Deployment prüfen identisch.
- **Ausrollen in zwei Schritten:** neue Version auf einem Probe-Port starten, Smoke-Test, erst dann umschalten. Schlägt der Test fehl, wird der Probe-Container entfernt; die alte Version läuft weiter. Dieselbe Logik gilt später für die Cloud (z. B. Revisionen in Azure Container Apps).
- **Release Notes aus dem Archiv:** Jeder seit dem letzten Tag archivierte Change wird mit seinem „Why“ und „What Changes“ aufgeführt. Damit sind Release Notes ein Nebenprodukt von SDD.

## Risks / Trade-offs

- Laufende Sessions enden beim Umschalten (AE-3, Zustand im Arbeitsspeicher). Akzeptiert laut Architekturvision.
- Images in GHCR sind standardmäßig privat; zum Ziehen braucht es ein Token mit `read:packages`.
