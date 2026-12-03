# Workshop-Stand: 07-operations

Du bist auf dem Stand nach Phase 7 des Workshops „Spec-Driven Development“ im Track **GitHub Copilot + OpenSpec**.

**Enthalten:** Endstand des Workshops. Stand aus Phase 6 plus der archivierte Change `add-observability-hardening` (Capabilities `operations` und `security`): `/metrics`, strukturierte Logs ohne personenbezogene Daten, Rate Limit, Größen- und Session-Limits, Sicherheits-Header, Dependabot, `npm audit` in der CI, CodeQL.

**Wie geht es weiter?** Die Erweiterungen aus dem PRD (Rundenhistorie, Auto-Aufdecken, Beobachter) sind gute nächste Changes – Auto-Aufdecken und Beobachter gibt es als Beispiel in den Demo-Branches `workshop/copilot-openspec/demo/*`.

**Anleitung neben dem Code lesen:** [Workshop-Material](workshop/README.md) – oder einmalig lokal als zweiten Ordner auschecken und in VS Code dazu öffnen: `git worktree add ../velocity-royale-guide origin/main`

**Hängen geblieben?** Den Stand einer späteren Phase holen:

```bash
git fetch origin
git switch -C my-work origin/workshop/copilot-openspec/<NN-phase>
```
