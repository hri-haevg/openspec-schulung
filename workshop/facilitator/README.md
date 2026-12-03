# Trainer-Notizen

## Vor dem Workshop

Vollständige Prüfung vor dem ersten Termin, Kurzfassung vor jedem weiteren: [`test-plan.md`](test-plan.md).

- [ ] Template-Repo bereitstellen: Repo als Template markieren (Settings → Template repository), alle `workshop/*`-Branches gepusht.
- [ ] `workshop/scripts/verify-steps.sh copilot-openspec --e2e` lokal grün; Workflow „Verify workshop steps“ grün.
- [ ] OpenSpec-Version prüfen: `npm view @fission-ai/openspec version`. Bei neuem Patch-Release: in allen Schritten anheben (`00-setup` ändern, `cascade.sh`), `track.yaml` und `prework/` anpassen.
- [ ] Teilnehmende ins Template einladen und nach dem Anlegen ihrer Repos wieder entfernen: [`repo-zugang.md`](repo-zugang.md).
- [ ] Pre-Work-Mail (`prework/mail.md`) mit beiden Check-Skripten eine Woche vorher verschicken, Erinnerung am Vortag.
- [ ] Copilot-Lizenzen und Org-Policies prüfen: Agent-Modus und Agent Skills in VS Code erlaubt? Codespaces für die Teilnehmenden freigeschaltet?
- [ ] Falls Teilnehmende die Copilot CLI nutzen wollen: Org-Policy für die Copilot CLI aktiv? In einem Repo-Klon `copilot skill list` ausführen.
- [ ] In VS Code verifizieren, dass die OpenSpec-Skills aus `.agents/skills/` im Copilot Chat erscheinen (`/openspec…`) und `openspec-propose` einen Change anlegt.
- [ ] Integrations-Demo nach [`integration-demo.md`](integration-demo.md) einmal durchspielen.
- [ ] Cloud-Ziel für die Deployment-Demo in Phase 6 vorbereiten.
- [ ] Einmal den kompletten Teilnehmer-Weg in einem Test-Repo aus dem Template durchspielen: `deploy.yml` (GHCR-Push, Environment `production`) und `release.yml` laufen nur nach einem Merge auf `main` bzw. einem Tag.
- [ ] Für Phase 7 klären: Haben die Teilnehmer-Repos GitHub Code Security / Secret Protection? Sonst CodeQL und Secret Scanning nur zeigen, nicht ausprobieren. Mit Lizenz: Repository-Variable `CODEQL_ENABLED=true` setzen.
- [ ] Org-Einstellung prüfen: Dürfen Workflows mit `GITHUB_TOKEN` Pakete in GHCR anlegen (Packages → Settings)?

## Rollen am Tag (zwei Trainer)

| Zeit       | Trainer A                          | Trainer B                                                    |
| ---------- | ---------------------------------- | ------------------------------------------------------------ |
| Setup      | Führt durch `setup.md`             | Hilft Nachzüglern, auch während der Theorie                  |
| Theorie    | Vortrag                            | Setup-Probleme lösen, Codespaces als Fallback                |
| Phasen 1–4 | Moderiert, zeigt Zwischenstände    | Geht herum, beobachtet Agent-Abweichungen für die Diskussion |
| Phase 5    | Demo zweier kollidierender Changes | Unterstützt beim eigenen Merge                               |
| Phase 6    | Cloud-Deployment-Demo              | Unterstützt lokale „Produktion“                              |

## Zeitpuffer und Kürzungen

- Phase 3 ist am riskantesten. Wer nach 50 Minuten den Domänenkern nicht grün hat, wechselt auf `03-implementation` und schaut sich den Diff an.
- Phase 6 und 7 können notfalls zu einer gemeinsamen Demo zusammengelegt werden (spart 20 Minuten).
- Diskussionsfragen am Phasenende sind der natürliche Puffer.
