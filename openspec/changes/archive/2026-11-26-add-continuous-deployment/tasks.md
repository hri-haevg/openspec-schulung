## 1. Version und Image

- [x] 1.1 Servertest: `/health` liefert Status und Version
- [x] 1.2 `/health` um die Version erweitern (Umgebungsvariable `APP_VERSION`, Standard `dev`)
- [x] 1.3 Multi-Stage-`Dockerfile` und `.dockerignore`; Image lokal bauen und starten

## 2. Smoke-Test und lokales Ausrollen

- [x] 2.1 `scripts/smoke.mjs`: prüft `/health`, optional die erwartete Version, mit Wartezeit
- [x] 2.2 `scripts/deploy-local.mjs`: Probe-Container, Smoke-Test, Umschalten oder Abbruch mit alter Version
- [x] 2.3 `compose.prod.yaml` für die lokale Produktion

## 3. Pipelines

- [x] 3.1 `ci.yml` per `workflow_call` wiederverwendbar machen
- [x] 3.2 `deploy.yml`: Prüfungen, Image bauen, mit Commit-SHA taggen, nach GHCR pushen, Smoke-Test des gepushten Images
- [x] 3.3 `scripts/release-notes.mjs` und `release.yml`: Release Notes aus archivierten Changes, Image mit Versions-Tag versehen
