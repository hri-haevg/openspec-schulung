# Testplan: Workshop-Material und Track „GitHub Copilot + OpenSpec“

Ziel: Vor dem ersten Termin einmal alles prüfen, was Teilnehmende anfassen. Vor jedem weiteren Termin reichen die mit **(W)** markierten Tests.

**Gesamtaufwand:** etwa 5 Stunden, verteilt auf drei Blöcke. Block A geht allein am Schreibtisch, Block B braucht einen Copilot-Account, Block C ein Test-Repo auf GitHub und idealerweise eine zweite Person.

## Was bereits automatisch geprüft ist

| Prüfung                                                                                                                                                    | Wo                                                  | Stand 26.11.2026 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------- |
| Lint, Format, Typecheck, Unit-/Servertests, 100 % Coverage im Domänenkern, `openspec validate --strict`, Archiv-Check, Build – für alle 8 Schritt-Branches | Workflow „Verify workshop steps“ (`workshop/guide`) | grün             |
| Playwright-E2E für alle 8 Schritt-Branches                                                                                                                 | derselbe Workflow                                   | grün             |
| CI je Pull Request (#2–#11)                                                                                                                                | Workflow „CI“                                       | grün             |
| Devcontainer baut, Node 24, Docker-in-Docker, Tests und E2E darin                                                                                          | lokal mit der Devcontainer-CLI                      | grün             |
| Docker-Image, lokales Ausrollen inkl. Rollback, Release Notes, `actionlint`                                                                                | lokal                                               | grün             |

| Teilnehmer-Weg auf GitHub (C2, ohne Template-Schalter): Setup, Phase-4-PR, Archiv-Check rot → grün, Spec-Gate rot → `no-spec` → grün, Merge, `deploy.yml` mit GHCR und Environment `production` (zweimal), `release.yml` mit Notes und Image-Tag `v1.0.0`, Dependabot | Test-Repo `CI-Till-Krempel/velocity-royale-test-repo` (privat) | grün, siehe unten |

**Nie geprüft** wurde alles, was einen echten Copilot-Account, die GitHub-Oberfläche, einen Codespace, Windows oder einen Merge auf `main` braucht. Darauf konzentriert sich dieser Plan.

Legende: Priorität **P1** = Workshop scheitert ohne · **P2** = Übung holpert · **P3** = Komfort.

---

## Block A – Lokal (ca. 60 Min.)

### A1 Startstand lokal (P1, W) – 15 Min.

```bash
git clone https://github.com/Cologne-Intelligence/velocity-royale.git vr-test && cd vr-test
git switch workshop/copilot-openspec/00-setup
npm ci && npx playwright install chromium
npm run doctor
npm run verify && npm run test:e2e
npm run dev
```

- [ ] `npm run doctor` endet ohne `✗`
- [ ] `verify` und `test:e2e` grün
- [ ] `http://localhost:5173`: Session anlegen, Einladungslink im privaten Fenster öffnen, mit anderem Namen beitreten
- [ ] Story anlegen, Runde starten, in beiden Fenstern schätzen – das jeweils andere Fenster zeigt nur „hat abgestimmt“
- [ ] Aufdecken: beide sehen alle Werte mit Namen; danach geht es nicht weiter (gewollt, `result` fehlt)
- [ ] Seite neu laden: man bleibt dieselbe Person
- [ ] Karten per Tastatur wählbar (Tab, Leertaste)

### A2 Endstand fachlich durchspielen (P1) – 15 Min.

```bash
git switch workshop/copilot-openspec/07-operations && npm ci && npm run dev
```

Zwei Fenster, Fibonacci:

- [ ] 3 und 8 → Auswertung „Kein Konsens“, beide als Ausreißer mit „▼/▲ … bitte erklären“ markiert
- [ ] „Neu schätzen“ → Karten weg, Story wieder „in Schätzung“
- [ ] 5 und 8 → „Knapper Konsens“, Median 8, Endwert mit 8 vorbelegt
- [ ] „Endwert festlegen“ → Story „geschätzt 8“, nächste Runde startbar
- [ ] Nur „?“ und Kaffee → „Keine auswertbaren Karten“, Endwert „bitte wählen“, Button gesperrt
- [ ] Neue Session mit T-Shirt-Größen: S, M, L, XL → Median L
- [ ] Auf Handybreite (DevTools) bedienbar
- [ ] Hand aufs Herz: Sind die Texte der Oberfläche verständlich? Fachliche Lesarten prüfen: Ausreißer nur bei „kein Konsens“ (R7), Endwert nicht mehr änderbar (PE-1)

### A3 Betrieb lokal (P2) – 15 Min.

Auf `07-operations`, Docker läuft:

```bash
npm run docker:build
npm run deploy:local -- velocity-royale:local $(git rev-parse --short HEAD)
curl -s localhost:8080/health
curl -s localhost:8080/metrics
curl -sI localhost:8080/ | grep -iE "content-security|nosniff"
npm run deploy:local -- velocity-royale:local falsche-version
curl -s localhost:8080/health
npm run release:notes -- HEAD | head -30
docker rm -f velocity-royale-prod
```

- [ ] Erstes Ausrollen: „✓ Ausgerollt“, `/health` zeigt den Commit
- [ ] App unter `http://localhost:8080` voll nutzbar (Runde schätzen – prüft WebSocket unter CSP)
- [ ] `/metrics` zeigt nach der Runde Sessions, Verbindungen, Befehle
- [ ] Defektes Ausrollen: „✗ Smoke-Test fehlgeschlagen“, `/health` zeigt weiter die alte Version
- [ ] Release Notes nennen alle archivierten Changes mit „Why“ und Änderungen
- [ ] Server-Logs (Terminal von `npm start` oder `docker logs velocity-royale-prod`): kein Name, kein Kartenwert

### A4 Integrations-Demo als Trainer (P1) – 15 Min.

Nach [`integration-demo.md`](integration-demo.md) komplett durchspielen.

- [ ] Rebase von `demo-b` meldet genau einen Konflikt in `VotingPanel.tsx`
- [ ] Nach dem Auflösen: `npm test` grün, aber `openspec validate --all --strict` meldet die fehlenden Szenarien
- [ ] `openspec archive add-observer-role` bricht ab, ohne etwas zu ändern
- [ ] Nach dem Abgleich des Deltas: Archiv erfolgreich, Spec `voting` enthält Countdown **und** Beobachter
- [ ] Ergebnis entspricht `demo/integration-resolved` (`git diff origin/workshop/copilot-openspec/demo/integration-resolved -- openspec/specs`)
- [ ] Zeit gestoppt: passt in 15 Minuten?

---

## Block B – Copilot (ca. 75 Min.)

Mit dem GitHub-Account, den auch Teilnehmende nutzen würden (gleiche Lizenzstufe, gleiche Org-Policies).

### B1 Copilot in VS Code erkennt Skills und Anweisungen (P1, W) – 10 Min.

Repo-Klon auf `01-product-vision`, in VS Code öffnen, Copilot Chat, Modus **Agent**.

- [ ] `/openspec` tippen → `openspec-propose`, `openspec-apply-change`, `openspec-archive-change`, `openspec-explore`, … erscheinen
- [ ] Testfrage aus [`setup.md`](../tracks/copilot-openspec/setup.md#4-copilot-und-openspec-prüfen) → nennt `session`, `stories`, `voting`, nutzt `npx openspec`
- [ ] Neuer Chat: „Ich möchte einen CSV-Export einbauen. Wie gehe ich vor?“ → verweist auf einen OpenSpec-Change (wirkt `.github/copilot-instructions.md`?)
- [ ] Falls Skills fehlen: VS-Code-Version, Org-Policy für Agent Skills prüfen; Fallback `#file:.agents/skills/openspec-propose/SKILL.md` testen

### B2 Phase 2 als Teilnehmer (P1) – 25 Min.

Auf einem frischen Branch von `01-product-vision` den Track-Guide [`02-requirements.md`](../tracks/copilot-openspec/02-requirements.md) Schritt für Schritt abarbeiten.

- [ ] `openspec explore` stellt sinnvolle Rückfragen und legt nichts an
- [ ] `openspec propose` legt `openspec/changes/add-round-evaluation/` mit allen vier Artefakten an und hört dann auf
- [ ] Die Spec ist auf Deutsch, Schlüsselwörter (SHALL/MUST, WHEN/THEN) auf Englisch
- [ ] Die `rules` aus `openspec/config.yaml` wirken (PRD-IDs im Proposal, PRD-Beispiele als Szenarien)
- [ ] `npx openspec validate add-round-evaluation --strict` grün, ggf. nach einer Korrekturrunde
- [ ] Zeit gestoppt: passt in 55 Minuten?

### B3 Phase 3 als Teilnehmer (P1) – 30 Min., Stichprobe

Von `02-requirements` aus Schritt 1 des Guides [`03-implementation.md`](../tracks/copilot-openspec/03-implementation.md) (Domänenkern, Tests zuerst).

- [ ] `openspec apply` hält nach den Tests an und wartet auf OK
- [ ] Tests stammen erkennbar aus den Szenarien
- [ ] Nach dem OK: `npm run test:coverage` grün, Coverage 100 %, Tasks abgehakt
- [ ] Hochrechnen: Ist der Rest (Server, Web, E2E) in den verbleibenden 45 Minuten realistisch? Sonst Phase-3-Guide kürzen (z. B. Web-Teil aus der Musterlösung übernehmen)

### B4 Spec-Review-Skill (P2) – 10 Min.

Auf `03-implementation` im Agent-Modus: „spec-review für `add-round-evaluation`“ (Skill vorher aus `04-review-qa` holen, siehe Guide).

- [ ] Skill wird ohne expliziten Dateiverweis gezogen
- [ ] Tabelle Szenario → Test, Findings klassifiziert
- [ ] Findet er die Spec-Lücke „Vorbelegung ohne Vorschlag“ (F2)? Falls nicht: Ist das für die Übung schlimm, oder Hinweis im Guide ergänzen?

### B5 Copilot CLI (P3) – 10 Min.

```bash
npm install -g @github/copilot && copilot login
copilot skill list
copilot instruction list
copilot
```

- [ ] `skill list` zeigt die OpenSpec-Skills und `spec-review` unter „Project skills“
- [ ] In der Session: „openspec explore: Welche Capabilities gibt es?“ → nutzt die CLI, antwortet sinnvoll
- [ ] Org-Policy erlaubt die CLI für Business-Lizenzen

---

## Block C – GitHub und Infrastruktur (ca. 2,5 Std.)

### C1 Codespace (P1, W) – 20 Min.

Repo → **Code → Codespaces → ⋯ → New with options** → Branch `workshop/copilot-openspec/00-setup`. Details: [`codespaces.md`](codespaces.md).

- [ ] Codespace startet; Dauer notieren (ohne Prebuild)
- [ ] `npm run doctor` ohne `✗`, `npm test` grün, `npm run test:e2e` grün
- [ ] `npm run dev` → Port 5173 öffnet sich, App lädt (kein „Blocked request“ von Vite)
- [ ] Zweite Person per privatem Fenster (GitHub-Login) bzw. Port auf „Public“: Beitritt und gemeinsames Schätzen funktionieren über `*.app.github.dev`
- [ ] Copilot Chat im Codespace zeigt die OpenSpec-Skills (wie B1)
- [ ] `copilot login` (Gerätecode) und `copilot skill list` funktionieren
- [ ] `docker run --rm hello-world` funktioniert (für Phase 6)
- [ ] Abrechnung: Wird der Codespace der Org oder dem persönlichen Konto belastet? Codespace danach löschen

### C2 Teilnehmer-Weg komplett im Test-Repo (P1) – 75 Min.

Der einzige Test, der `deploy.yml`, `release.yml`, Spec-Gate im echten Ablauf, GHCR und Environments prüft.

1. Repo-Einstellungen: **Template repository** aktivieren.
2. **Use this template** → neues privates Repo im Org-Kontext, **Include all branches**.
3. Den Setup-Guide [`setup.md`](../tracks/copilot-openspec/setup.md) Schritt 1 genau so ausführen (`main` auf `00-setup` setzen).
4. Abkürzung statt echter Arbeit: `git switch -c my-work origin/workshop/copilot-openspec/04-review-qa && git push -u origin my-work`, Pull Request gegen `main`.
5. Nach Phase-5-Guide: Guards übernehmen, rebasen, archivieren, pushen, mergen. Dann Phase 6 und 7 analog (Branches `06-release`, `07-operations` als Abkürzung).
6. `git tag v1.0.0 && git push origin v1.0.0`

- [ ] Actions sind im neuen Repo aktiv (Template, nicht Fork)
- [ ] PR aus Schritt 4: CI grün; **Spec-Gate** grün (PR enthält Changes)
- [ ] Spec-Gate-Gegenprobe: PR, der nur `apps/server/src/main.ts` ändert → Spec-Gate rot; Label `no-spec` setzen → grün
- [ ] Vor dem Archivieren: `spec:check-archived` lässt CI rot werden; nach dem Archiv-Commit grün
- [ ] Merge auf `main` startet **Deploy**: Prüfungen → Image → Ausrollen; Environment `production` wird angelegt
- [ ] Paket `ghcr.io/<owner>/<repo>` existiert mit Tags `<sha7>` und `main` (sonst Org-Einstellung „Packages“ prüfen)
- [ ] Tag `v1.0.0` startet **Release**: GitHub Release mit Notes aus dem OpenSpec-Archiv, Image-Tag `v1.0.0`
- [ ] Lokal: `gh auth refresh -s read:packages`, Login bei GHCR, `npm run deploy:local -- ghcr.io/<owner>/<repo>:v1.0.0` funktioniert
- [ ] Dependabot öffnet innerhalb eines Tages PRs oder zeigt unter _Insights → Dependency graph → Dependabot_ den Status
- [ ] CodeQL-Workflow: ohne Variable `CODEQL_ENABLED` übersprungen; mit Variable und Code Security läuft er durch
- [ ] Test-Repo danach löschen oder für den Workshop-Tag aufheben

### C3 Pre-Work auf Windows (P2) – 20 Min.

Auf einem Windows-Rechner ohne Vorinstallation (oder frischer VM):

- [ ] `prework/mail.md` lesen: Ist jeder Schritt ohne Rückfrage machbar?
- [ ] `powershell -ExecutionPolicy Bypass -File check-setup.ps1` läuft, Umlaute korrekt, Ergebnis stimmt
- [ ] Nach `git clone` und `npm ci`: `npm run doctor` läuft (prüft Windows-Pfade, `docker`, `code` im PATH)
- [ ] `npm run docker:build` funktioniert in PowerShell und cmd (Node-Skript, seit 26.11.2026)
- [ ] `npm run dev` startet Server und Web

### C4 Hinter dem Firmen-Proxy (P2) – 10 Min.

Im Netz, in dem der Workshop stattfindet:

- [ ] `npm ci`, `npx playwright install chromium`, `docker pull node:24-slim`, `copilot login` funktionieren
- [ ] WebSocket über `*.app.github.dev` wird nicht vom Proxy blockiert

---

## Block D – Material und Generalprobe

### D1 Material lesen (P2) – 30 Min.

- [ ] `workshop/README.md`, `PLAN.md`, alle Phasen-READMEs und Track-Guides: Links funktionieren auf GitHub (z. B. Anker `#4-copilot-und-openspec-prüfen`)
- [ ] Jeder Track-Guide nennt Start-, Musterlösungs- und „Hängen geblieben?“-Branch korrekt
- [ ] Die Abkürzungen `git checkout 'origin/…^{/<Commit-Message>}' -- …` in den Guides zu Phase 6 und 7 finden den richtigen Commit (Suche über die Commit-Message, stabil gegenüber späteren Fixes)

### D2 Generalprobe mit einer Testperson (P1, dringend empfohlen) – 1 Tag oder Phasen 2–5 an einem Nachmittag

Eine Person, die das Material nicht kennt, arbeitet mit dem Teilnehmer-Setup. Ein Trainer beobachtet und stoppt die Zeit je Phase.

- [ ] Zeiten je Phase notiert und mit dem Plan verglichen
- [ ] Stellen, an denen die Testperson ohne Hilfe nicht weiterkam, als Issue festgehalten
- [ ] „Hängen geblieben?“-Weg mindestens einmal benutzt

---

## Ergebnis festhalten

| Block                   | Datum      | Wer         | Ergebnis                                                                            | Offene Punkte                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ---------- | ----------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A Lokal                 |            |             |                                                                                     |                                                                                                                                                                                                                                                                                                                        |
| B Copilot               |            |             |                                                                                     |                                                                                                                                                                                                                                                                                                                        |
| C GitHub/Infrastruktur  | 26.11.2026 | Claude (C2) | C2 grün bis auf den Template-Schalter (Branches per Push statt „Use this template“) | Funde und Fixes: CodeQL schlug ohne Code Security bei jedem PR fehl → Opt-in per Variable `CODEQL_ENABLED`; Dependabot schlug veraltete Action-Majors und `@types/node` 26 vor → Actions auf aktuelle Majors, Ignore-Regel. Offen: Template-Schalter, Pull des GHCR-Images lokal (braucht `read:packages`), C1, C3, C4 |
| D Material/Generalprobe |            |             |                                                                                     |                                                                                                                                                                                                                                                                                                                        |

Gefundene Fehler: Fix im betroffenen Schritt-Branch, dann `workshop/scripts/cascade.sh copilot-openspec <schritt>` und `verify-steps.sh`, danach pushen.
