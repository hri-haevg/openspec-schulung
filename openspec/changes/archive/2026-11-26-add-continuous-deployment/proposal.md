## Why

Das PRD verlangt, dass Änderungen automatisiert gebaut, getestet und ausgerollt werden (NFR „Betrieb“, Continuous Deployment). Heute endet die Pipeline beim Pull Request; ausgeliefert wird nichts, und niemand weiß, welche Version läuft.

## What Changes

- Jeder Merge auf `main` baut nach allen Prüfungen ein Container-Image und legt es in der Registry des Repos ab, getaggt mit dem Commit.
- Das Image enthält nur, was zur Laufzeit nötig ist, läuft ohne Root-Rechte und meldet seine Version über den Health-Endpunkt.
- Ausrollen ersetzt die laufende Version erst, wenn die neue den Smoke-Test besteht; sonst bleibt die alte aktiv.
- Ein Versions-Tag erzeugt ein Release mit Release Notes aus den archivierten OpenSpec-Changes.

**Nicht Teil dieses Changes:** Wahl und Einrichtung der Cloud-Zielplattform (offener Punkt der Architekturvision; im Workshop eine lokale „Produktion“), Datenbank-Migrationen, mehrere Umgebungen.

## Capabilities

### New Capabilities

- `delivery`: Bauen, Ausliefern, Ausrollen und Versionieren der Anwendung.

### Modified Capabilities

## Impact

- Neu: `Dockerfile`, `.dockerignore`, `compose.prod.yaml`, Workflows `deploy.yml` und `release.yml`, Skripte für Smoke-Test, lokales Ausrollen und Release Notes.
- Server: `/health` liefert zusätzlich die Version.
- `ci.yml` wird wiederverwendbar, damit `deploy.yml` dieselben Prüfungen ausführt.
