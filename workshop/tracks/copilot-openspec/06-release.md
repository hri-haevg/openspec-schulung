# Phase 6: Release Management und Deployment – GitHub Copilot + OpenSpec

> 25 Minuten · Start: `05-integration` · Musterlösung: `06-release` · Inhalt und Lernziele: [Phase 6](../../phases/06-release/)

Auch die Auslieferung ist Verhalten und bekommt eine Spec: neue Capability `delivery`. Der Agent baut daraus Dockerfile, Pipeline und Skripte. Weil die Zeit knapp ist, übernehmt ihr die Spec aus der Musterlösung und konzentriert euch aufs Prüfen und Ausprobieren.

## 1. Spec lesen statt schreiben (5 Min.)

```bash
git switch -c add-continuous-deployment
git checkout 'origin/workshop/copilot-openspec/06-release^{/Add change add-continuous-deployment}' -- openspec/changes/add-continuous-deployment
npx openspec show add-continuous-deployment
```

Lest `specs/delivery/spec.md`. Diskutiert kurz:

- Welche Anforderung hattet ihr bisher nur „im Kopf“?
- Woran merkt ein Smoke-Test, dass die *richtige* Version läuft? (Antwort: `/health` meldet die Commit-Version.)

## 2. Umsetzen lassen (10 Min.)

Modus **Agent**:

> openspec apply: Setze `add-continuous-deployment` um. Halte dich an `design.md`: Multi-Stage-Image auf `node:24-slim`, Benutzer `node`, Node führt den Server direkt aus TypeScript aus; `ci.yml` per `workflow_call` wiederverwenden; das Image mit dem kurzen Commit-SHA taggen; Skripte als Node-Skripte (plattformunabhängig). Hake Tasks ab.

Wer hinterherhängt, übernimmt die Umsetzung:

```bash
git checkout origin/workshop/copilot-openspec/06-release -- Dockerfile .dockerignore compose.prod.yaml scripts .github/workflows apps/server/src/app.ts apps/server/test/server.test.ts package.json
```

## 3. Lokale Produktion ausprobieren (7 Min.)

Image bauen und ausrollen:

```bash
npm run docker:build                   # gibt am Ende den passenden deploy:local-Befehl aus
npm run deploy:local -- velocity-royale:local <version-aus-der-ausgabe>
```

Dann `http://localhost:8080` öffnen (im Codespace: Port 8080 im Tab *Ports*).

Eine „defekte“ Version ausrollen – die erwartete Version passt nicht, der Smoke-Test schlägt fehl:

```bash
npm run deploy:local -- velocity-royale:local gibt-es-nicht
curl -s localhost:8080/health          # die bisherige Version läuft weiter
```

Das sind genau die Szenarien „Neue Version ist gesund“ und „Neue Version ist defekt“ aus der Spec.

## 4. Release (3 Min.)

```bash
npm run release:notes -- HEAD          # Vorschau: Notes aus openspec/changes/archive
npx openspec archive add-continuous-deployment --yes
git add -A && git commit -m "Archive add-continuous-deployment"
```

Nach dem Merge auf `main` baut `deploy.yml` das Image und pusht es nach `ghcr.io/<owner>/velocity-royale`. Danach das erste Release taggen:

```bash
git switch main && git pull
git tag v1.0.0 && git push origin v1.0.0
```

`release.yml` erzeugt das Release mit den Notes und versieht das Image mit `v1.0.0`.

**Gepushtes Image lokal ausrollen** (optional; GHCR-Images sind privat):

```bash
gh auth refresh -s read:packages
gh auth token | docker login ghcr.io -u <github-user> --password-stdin
npm run deploy:local -- ghcr.io/<owner>/velocity-royale:v1.0.0
```

## Trainer-Demo: echte Zielplattform

Derselbe Ablauf mit einer Cloud-Plattform – nur der Schritt „Ausrollen“ in `deploy.yml` ändert sich (siehe Kommentar im Workflow). Die Spec bleibt gleich; genau das ist der Punkt.

## Hängen geblieben?

```bash
git switch -C my-work origin/workshop/copilot-openspec/06-release
```
