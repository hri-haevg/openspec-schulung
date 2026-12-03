# Setup: GitHub Copilot + OpenSpec

Ziel: In 25 Minuten (vorbereitet per Pre-Work) läuft bei allen die App, und Copilot kennt die OpenSpec-Skills.

## 1. Eigenes Repo anlegen

1. Template-Repo öffnen: `https://github.com/<ORG>/velocity-royale` (Link vom Trainer).
2. **Use this template → Create a new repository**, Haken bei **Include all branches** setzen, Sichtbarkeit nach Wahl.
3. Klonen und `main` auf den Startstand setzen:

```bash
git clone https://github.com/<DEIN-ACCOUNT>/velocity-royale.git
cd velocity-royale
git reset --hard origin/workshop/copilot-openspec/00-setup
git push --force-with-lease origin main
```

> Warum Template statt Fork? In Forks sind GitHub Actions standardmäßig deaktiviert; ab Phase 4 brauchen wir die CI.

## 2. Umgebung: lokal oder Codespace

**Lokal** (empfohlen, wenn der Setup-Check vom Vortag grün war):

```bash
npm install
npx playwright install chromium
npm run doctor
```

**Codespace** (Fallback): Im eigenen Repo **Code → Codespaces → Create codespace on main**. Der Devcontainer installiert Node 24, Abhängigkeiten, Playwright und Docker. Danach im Terminal `npm run doctor`.

`npm run doctor` muss ohne `✗` enden. Warnungen (`!`) zu Docker oder GitHub CLI sind bis Phase 4 bzw. 6 in Ordnung.

## 3. App ausprobieren

```bash
npm run dev
```

1. `http://localhost:5173` öffnen, Session anlegen.
2. Einladungslink in einem privaten Fenster öffnen, mit anderem Namen beitreten.
3. Story anlegen, Runde starten, in beiden Fenstern schätzen, aufdecken.

Nach dem Aufdecken geht es nicht weiter: Auswertung, Neu schätzen und Endwert fehlen. Das ist die Capability `result`, die wir heute bauen.

## 4. Copilot und OpenSpec prüfen

1. Repo in VS Code öffnen, mit dem GitHub-Account anmelden, der die Copilot-Lizenz hat.
2. Copilot Chat öffnen, **Agent**-Modus wählen.
3. Prüfen, dass die OpenSpec-Skills geladen sind: `/openspec` tippen – `openspec-propose`, `openspec-apply-change` usw. erscheinen in der Liste. Falls nicht: VS Code neu laden (_Developer: Reload Window_). Sind Skills per Org-Policy deaktiviert, die Skill-Datei direkt anhängen, z. B. `#file:.agents/skills/openspec-propose/SKILL.md`.
4. Testfrage im Chat:

   > Welche Capabilities sind in diesem Repo bereits spezifiziert, und welche Anforderungen hat `voting`? Nutze die OpenSpec CLI.

   Erwartet: `session`, `stories`, `voting`; Copilot führt dafür `npx openspec list --specs` bzw. `npx openspec show voting` aus.

## 5. Optional: GitHub Copilot CLI

Wer lieber im Terminal arbeitet, kann alle Übungen statt im VS-Code-Chat mit der Copilot CLI machen. Sie nutzt dieselbe Lizenz, dieselben OpenSpec-Skills aus `.agents/skills/` und dieselben Arbeitsanweisungen aus `.github/copilot-instructions.md` – es muss nichts zusätzlich installiert oder kopiert werden. Getestet mit Copilot CLI 1.0.116.

> Bei Copilot Business muss die Organisation die Copilot CLI per Policy erlauben. Im Codespace ist die CLI bereits installiert.

**Installieren und anmelden** (lokal):

```bash
npm install -g @github/copilot
copilot login            # Browser-Login; im Codespace automatisch per Gerätecode
```

**Im Repo prüfen**, ohne eine Session zu starten:

```bash
copilot skill list         # erwartet unter "Project skills": openspec, openspec-propose, openspec-apply-change, …
copilot instruction list   # erwartet: .github/copilot-instructions.md (ab Phase 1)
```

**Arbeiten:** Im Repo-Wurzelverzeichnis `copilot` starten. Die Prompts aus den Track-Guides funktionieren unverändert; Dateien hängt man mit `@pfad/zur/datei` an. Skills wählt Copilot anhand ihrer Beschreibung selbst aus – „openspec propose …“, „openspec apply …“ oder „openspec archive …“ im Prompt reicht. Nützliche Befehle in der Session:

| Befehl         | Zweck                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------- |
| `/skills`      | Skills anzeigen und verwalten                                                                 |
| `/env`         | Geladene Anweisungen, Skills und MCP-Server anzeigen                                          |
| `/permissions` | Berechtigungsmodus wählen; für den Workshop Freigaben einzeln bestätigen, nicht `--allow-all` |
| `/model`       | Modell wechseln                                                                               |

Für wiederkehrende Freigaben im Workshop genügt zum Beispiel `copilot --allow-tool 'shell(npx:*)' --allow-tool 'shell(npm:*)'`.

## 6. Tour durch das Repo (5 Minuten, gemeinsam)

| Wo                                   | Was                                                         |
| ------------------------------------ | ----------------------------------------------------------- |
| `specs/requirements/prd.md`          | Produktanforderungen (US-1 bis US-8, R1 bis R11)            |
| `specs/architecture/architecture.md` | Architekturvision                                           |
| `openspec/specs/`                    | Verbindliche Specs `session`, `stories`, `voting`           |
| `openspec/changes/archive/`          | Die drei Changes, aus denen diese Specs entstanden sind     |
| `packages/domain/`                   | Domänenkern mit Tests – hier entsteht später die Auswertung |
| `.agents/skills/`                    | OpenSpec-Skills für Copilot                                 |

## Definition of Done

- [ ] `npm run doctor` ohne `✗`
- [ ] `npm test` grün
- [ ] Eine Runde im Browser geschätzt und aufgedeckt
- [ ] Copilot beantwortet die Testfrage mit Hilfe der OpenSpec CLI
