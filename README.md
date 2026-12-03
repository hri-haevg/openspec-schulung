# Velocity Royale – Workshop Spec-Driven Development

Material für einen eintägigen Hands-on-Workshop zu **Spec-Driven Development (SDD)** entlang des gesamten Software-Lebenszyklus. Beispielprojekt ist **Velocity Royale**, ein Planning Poker im Browser: Ein Team schätzt User Stories verdeckt und deckt gemeinsam auf – ohne Registrierung, per Einladungslink.

Im Workshop bringen die Teilnehmenden eine neue Capability – `result`, die Auswertung einer Schätzrunde – von der Produktvision über Anforderungen, Umsetzung, Review, Integration und Release bis in den Betrieb. Jede Phase arbeitet spec-getrieben, mit einer Spec-Methode und einem KI-Agenten.

## Wo finde ich was?

| Was                                                          | Wo                                                                         |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Workshop-Überblick, Ablauf, Arbeiten mit den Branches        | [`workshop/README.md`](workshop/README.md)                                 |
| Was und warum je Phase (werkzeugneutral)                     | [`workshop/phases/`](workshop/phases/)                                     |
| Wie mit GitHub Copilot + OpenSpec: Prompts, Befehle, Dateien | [`workshop/tracks/copilot-openspec/`](workshop/tracks/copilot-openspec/)   |
| Vorbereitung und Setup-Check für den Vortag                  | [`workshop/prework/`](workshop/prework/)                                   |
| Produktanforderungen (PRD)                                   | [`specs/requirements/prd.md`](specs/requirements/prd.md)                   |
| Architekturvision                                            | [`specs/architecture/architecture.md`](specs/architecture/architecture.md) |
| Trainer-Notizen, Testplan, Demo-Drehbücher                   | [`workshop/facilitator/`](workshop/facilitator/)                           |

Auf `main` liegt der Startstand der App (entspricht `workshop/copilot-openspec/00-setup`); die Stände der weiteren Phasen liegen in den Schritt-Branches (siehe unten).

## Als Teilnehmende loslegen

1. **Eigenes Repo anlegen:** Einladung zum Template annehmen, auf GitHub **„Use this template“** wählen und **„Include all branches“** anhaken. Bitte nicht forken – in Forks sind GitHub Actions standardmäßig aus. Schritt für Schritt: [`workshop/prework/repo-zugang.md`](workshop/prework/repo-zugang.md).
2. **Umgebung prüfen:** die Schritte aus [`workshop/prework/`](workshop/prework/) am Vortag durchgehen, inklusive Setup-Check.
3. **Startstand auschecken** und loslegen:

   ```bash
   git clone <url-deines-repos> velocity-royale
   cd velocity-royale
   git switch -c my-work origin/workshop/copilot-openspec/00-setup
   npm ci
   npm run doctor
   ```

   Alternativ einen **Codespace** auf dem Branch `workshop/copilot-openspec/00-setup` starten; der Devcontainer richtet alles ein.

4. **Der Anleitung folgen:** [Phase 0 – Setup](workshop/phases/00-setup/README.md) und [Track-Setup](workshop/tracks/copilot-openspec/setup.md).

### Anleitung neben dem Code lesen

Die Anleitung liegt in jedem Branch unter [`workshop/`](workshop/), also direkt neben dem Code. Die aktuellste Fassung steht immer auf `main`; wer sie zusätzlich als eigenen Ordner haben möchte:

```bash
git worktree add ../velocity-royale-guide origin/main
```

Den Ordner `../velocity-royale-guide` in VS Code zusätzlich öffnen (_Datei → Ordner zum Arbeitsbereich hinzufügen_). Aktualisieren mit `git fetch origin && git -C ../velocity-royale-guide checkout --detach origin/main`.

## Branches

| Branch                                                          | Inhalt                                                                                   |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `main`                                                          | Workshop-Material, Anforderungen, Wartungsskripte und der Startstand der App             |
| `workshop/copilot-openspec/00-setup`                            | Startstand: lauffähige App mit `session`, `stories` und `voting`                         |
| `workshop/copilot-openspec/01-product-vision` … `07-operations` | Stand am Ende der jeweiligen Phase = Startpunkt der nächsten                             |
| `workshop/copilot-openspec/demo/*`                              | Zwei überlappende Changes und ihr aufgelöster Stand für die Integrations-Demo in Phase 5 |

Jeder Schritt-Branch enthält eine `WORKSHOP.md` mit dem Stand und einem Link zur nächsten Phase. Wer eine Phase nicht abschließen konnte, holt sich den fertigen Stand der vorigen:

```bash
git fetch origin
git switch -C my-work origin/workshop/copilot-openspec/02-requirements
```

Nur `00-setup` fließt nach `main`; die weiteren Schritt-Branches werden nie nach `main` gemergt.

## Die App

### Schnellstart

Voraussetzung: Node.js 24 LTS (mindestens 22.20), npm, Git. Alternativ den Devcontainer bzw. einen Codespace nutzen.

```bash
npm install
npx playwright install chromium
npm run doctor     # prüft die Umgebung
npm run dev        # Server auf :3000, Web auf http://localhost:5173
```

### Befehle

| Befehl                               | Zweck                                                        |
| ------------------------------------ | ------------------------------------------------------------ |
| `npm run dev`                        | Server und Web im Watch-Modus                                |
| `npm test`                           | Unit- und Servertests (Vitest)                               |
| `npm run test:coverage`              | Tests mit Coverage; Domänenkern muss 100 % erreichen         |
| `npm run test:e2e`                   | Ende-zu-Ende-Test mit Playwright                             |
| `npm run lint` / `npm run typecheck` | ESLint und TypeScript                                        |
| `npm run spec:validate`              | Alle OpenSpec-Specs und -Changes streng validieren           |
| `npm run verify`                     | Alles, was die CI prüft (außer E2E)                          |
| `npm run build` / `npm start`        | Frontend bauen und Server starten (liefert das Frontend aus) |
| `npx openspec …`                     | OpenSpec CLI in der gepinnten Version                        |

### Betrieb

| Befehl                                      | Zweck                                                                                                                         |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npm run docker:build`                      | Image `velocity-royale:local` mit der aktuellen Commit-Version bauen                                                          |
| `npm run deploy:local -- <image> [version]` | Lokale „Produktion“ auf Port 8080: Probe-Container, Smoke-Test, dann Umschalten; bei Fehlschlag läuft die alte Version weiter |
| `npm run smoke -- <url> [version]`          | Smoke-Test gegen `/health` und die Oberfläche                                                                                 |
| `npm run release:notes -- <tag>`            | Release Notes aus den seit dem vorigen Tag archivierten OpenSpec-Changes                                                      |

Beobachtbarkeit und Sicherheit:

- `GET /health` – Status und Version; `GET /metrics` – Prometheus-Format (aktive Sessions, Verbindungen, Online-Teilnehmende, Befehle je Typ und Ergebnis). Mit gesetztem `METRICS_TOKEN` nur mit `Authorization: Bearer <token>`.
- Logs: JSON (Pino) mit Session- und Teilnehmer-IDs, ohne Namen, Tokens, Kartenwerte und IP-Adressen.
- Grenzen: 20 Nachrichten pro Sekunde und Verbindung, 16 KB pro Nachricht, 10 neue Sessions pro Minute und Adresse; Sicherheits-Header inkl. CSP.
- Plattform: Dependabot (wöchentlich), `npm audit` in der CI, CodeQL (`codeql.yml`, Opt-in per Repository-Variable `CODEQL_ENABLED=true`; in privaten Repos nur mit GitHub Code Security).

Pipelines: `ci.yml` (Pull Requests), `deploy.yml` (Merge auf `main`: Prüfungen, Image nach GHCR, Ausrollen mit Smoke-Test), `release.yml` (Tag `vX.Y.Z`: Release mit Notes, Image mit Versions-Tag).

### Aufbau

```
packages/domain   Domänenkern: Modell, apply, view, Zod-Schemas – keine Infrastruktur
apps/server       Fastify: HTTP, WebSocket-Gateway, In-Memory-Store, Aufräumjob
apps/web          React + Vite
e2e               Playwright-Tests
openspec          Specs (openspec/specs) und Changes (openspec/changes)
```

Der Server läuft direkt aus TypeScript (Node.js Type Stripping); nur das Frontend wird gebaut.

### Stand

Umgesetzt sind die Capabilities `session`, `stories` und `voting` (US-1 bis US-6) sowie `result` (US-7, US-8). Das MVP ist damit vollständig.

## Tracks

Ein Track kombiniert eine Spec-Methode mit einem Agent-Werkzeug; die Phaseninhalte sind für alle Tracks gleich.

| Track                                                   | Spec-Methode | Agent                                                      | Branch-Präfix                |
| ------------------------------------------------------- | ------------ | ---------------------------------------------------------- | ---------------------------- |
| [`copilot-openspec`](workshop/tracks/copilot-openspec/) | OpenSpec 2.2 | GitHub Copilot (Business) in VS Code, optional Copilot CLI | `workshop/copilot-openspec/` |

## Für Trainer

- Plan und Entscheidungen: [`workshop/PLAN.md`](workshop/PLAN.md)
- Testplan vor einem Termin: [`workshop/facilitator/test-plan.md`](workshop/facilitator/test-plan.md)
- Fix in einem Schritt in alle Folgeschritte übertragen: `workshop/scripts/cascade.sh <track> <ab-schritt>` (zieht ab `05-integration` auch die Demo-Branches nach; nur Demo: `<ab-schritt>` = `demo`)
- Alle Schritte prüfen: `workshop/scripts/verify-steps.sh <track>` (läuft auch in der CI, Workflow „Verify workshop steps“)
- Stand eines Termins als Tags einfrieren: `workshop/scripts/tag-run.sh <track> <JJJJ-MM-TT> [--push]`
