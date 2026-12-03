# Phase 6: Release Management und Deployment

> Dauer: 25 Minuten · Startstand: `05-integration` · Endstand: `06-release`

## Worum es geht

Auch die Auslieferung ist ein Verhalten des Systems und lässt sich spezifizieren: Was passiert beim Merge auf `main`, woran erkennt man eine erfolgreiche Version, was passiert bei einem Fehlschlag? Release Notes entstehen aus den archivierten Changes.

## Lernziele

- Nicht-funktionale Anforderungen (Betrieb, Continuous Deployment) als Spec formulieren.
- Eine Pipeline aus einer Spec bauen lassen.
- Release Notes aus den archivierten Changes ableiten.

## Input

- NFR „Betrieb“ im PRD, Abschnitt „Build und Deployment“ der Architekturvision

## Output

- Change `add-continuous-deployment` mit Capability `delivery`
- Container-Image (Multi-Stage), Deploy-Workflow: Image bauen, mit Commit-SHA taggen, in die Registry des eigenen Repos pushen
- Lokale „Produktion“: Image starten, Smoke-Test auf `/health`
- Erstes Release mit SemVer-Tag und Release Notes aus den archivierten Changes

## Übung

1. Change für Continuous Deployment entwerfen lassen; Szenarien für Erfolg und Fehlschlag prüfen.
2. Dockerfile und Workflow umsetzen lassen.
3. Image lokal bauen und starten, Smoke-Test ausführen.
4. Release-Tag setzen, Release Notes aus dem Archiv erzeugen lassen.
5. Trainer-Demo: dasselbe Image in einer echten Cloud-Umgebung.

## Definition of Done

- [ ] Workflow pusht ein Image in die Registry
- [ ] Lokaler Smoke-Test auf `/health` erfolgreich
- [ ] Release mit Notes aus den archivierten Changes

## Diskussion

- Welche Anforderungen an die Auslieferung habt ihr heute nur im Kopf?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/06-release`
