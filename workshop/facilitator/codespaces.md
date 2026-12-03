# Codespaces

Codespaces sind der Fallback für alle, deren lokales Setup scheitert oder die nichts installieren dürfen. Der Devcontainer (`.devcontainer/devcontainer.json` in jedem Schritt-Branch) bringt Node 24, Abhängigkeiten, Playwright mit Chromium, Docker-in-Docker und die GitHub CLI mit; VS Code installiert Copilot Chat, ESLint, Prettier, Playwright und Vitest.

Der Devcontainer auf `main` und auf allen Schritt-Branches ist derselbe: Node, GitHub CLI, Copilot, App-Abhängigkeiten, Playwright und Docker; beim Start holt `.devcontainer/ensure-workshop-branches.sh` alle Workshop-Branches. Für die Teilnehmenden den Codespace am besten direkt aus `workshop/copilot-openspec/00-setup` erstellen.

## Testen

1. Im Repo auf GitHub: **Code → Codespaces → ⋯ → New with options**.
2. Branch `workshop/copilot-openspec/00-setup` wählen, Maschinentyp 2-core reicht (4-core startet schneller).
3. Warten, bis `postCreateCommand` fertig ist (erster Start ca. 3–5 Minuten; Fortschritt unter _View Creation Log_).
4. Im Terminal:

   ```bash
   npm run doctor        # erwartet: keine ✗; "VS Code" kann als Warnung erscheinen
   npm test
   npm run test:e2e      # Playwright headless im Codespace
   npm run dev
   ```

5. VS Code meldet den weitergeleiteten Port 5173 und öffnet ihn im Browser. Session anlegen.
6. Zweiter Teilnehmer: Einladungslink in einem **privaten Fenster** oder anderen Browser öffnen (ein normaler Tab teilt sich den `localStorage` und wäre wieder der Moderator). Weil weitergeleitete Ports standardmäßig privat sind, fragt GitHub dort einmal nach dem Login. Für Tests mit anderen Personen: Port 5173 im Tab _Ports_ per Rechtsklick auf **Public** stellen.
7. Copilot Chat im Codespace öffnen und die Testfrage aus [`setup.md`](../tracks/copilot-openspec/setup.md#4-copilot-und-openspec-prüfen) stellen.
8. Docker prüfen (für Phase 6): `docker run --rm hello-world`.
9. Copilot CLI prüfen: `copilot login` (Gerätecode), dann `copilot skill list` – die OpenSpec-Skills stehen unter „Project skills“.

## Für den Workshop-Tag

- **Abrechnung:** Codespaces in Org-Repos werden der Organisation berechnet, wenn die Org das erlaubt (Org-Settings → Codespaces). Sonst nutzen Teilnehmende ihr persönliches Kontingent mit ihrem eigenen Repo aus dem Template.
- **Prebuilds** (Repo-Settings → Codespaces → Set up prebuild) für `workshop/copilot-openspec/00-setup` verkürzen den Start auf unter eine Minute. Lohnt sich ab etwa fünf Codespace-Nutzern.
- **Copilot** funktioniert im Codespace mit der Lizenz des angemeldeten GitHub-Accounts.
- **Aufräumen:** Codespaces nach dem Workshop löschen (github.com/codespaces), sonst läuft Speicher auf.
