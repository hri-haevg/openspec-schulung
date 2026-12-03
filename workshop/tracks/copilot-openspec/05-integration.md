# Phase 5: Integration – GitHub Copilot + OpenSpec

> 30 Minuten · Start: `04-review-qa` · Musterlösung: `05-integration` · Inhalt und Lernziele: [Phase 5](../../phases/05-integration/)

Erst 15 Minuten eigener Merge, dann 15 Minuten Trainer-Demo mit zwei kollidierenden Changes.

## Teil 1: Den eigenen Change integrieren (15 Min.)

### 1. Integrations-Wächter übernehmen (3 Min.)

Zwei Prüfungen sorgen dafür, dass Specs und Code auf `main` zusammenpassen:

| Prüfung                                                 | Was sie verhindert                                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run spec:check-archived` (auch in `verify` und CI) | Ein fertiger Change landet unarchiviert auf `main` – die verbindlichen Specs wären dann veraltet |
| CI-Job „Spec-Gate“                                      | Produktivcode ändert sich ohne OpenSpec-Change (Ausnahme: Label `no-spec` mit Begründung)        |

```bash
git checkout origin/workshop/copilot-openspec/05-integration -- scripts/check-archived.mjs .github/workflows/ci.yml .github/CODEOWNERS
npm pkg set scripts.spec:check-archived="node scripts/check-archived.mjs"
npm run spec:check-archived     # schlägt jetzt fehl: add-round-evaluation ist fertig, aber nicht archiviert
git add -A && git commit -m "Add integration guards"
```

### 2. Rebasen und archivieren (5 Min.)

Archivieren ist der **letzte Commit** im Pull Request, direkt nach dem Rebase. So ist das Zeitfenster, in dem `openspec/specs/` kollidieren kann, so kurz wie möglich.

```bash
git fetch origin
git rebase origin/main
npx openspec archive add-round-evaluation --yes
npx openspec list --specs        # result ist jetzt eine verbindliche Spec
npm run verify
git add -A && git commit -m "Archive add-round-evaluation"
git push --force-with-lease
```

Alternativ im Chat: „openspec archive add-round-evaluation“ – der Skill prüft vorher Tasks und Validierung.

### 3. Mergen (5 Min.)

CI im Pull Request abwarten (Spec-Gate ist grün, weil der PR einen Change enthält), dann mergen. Prüfen:

```bash
git switch main && git pull
ls openspec/changes/archive/     # …-add-round-evaluation
npx openspec show result | head -20
```

### 4. CODEOWNERS (2 Min.)

`.github/CODEOWNERS` ist eine Vorlage. Im echten Projekt: Handles eintragen, auf `main` die Branch Protection „Require review from Code Owners“ aktivieren. Dann muss bei jeder Änderung an `openspec/specs/<capability>/` jemand reviewen, dem die Capability gehört.

## Teil 2: Trainer-Demo – zwei Changes, eine Anforderung (15 Min.)

Zwei Personen haben parallel auf Basis von `05-integration` gearbeitet. Beide setzen Erweiterungen aus dem PRD um und ändern dieselbe Anforderung „Hinweis bei vollständiger Abstimmung“ in der Spec `voting`:

| Branch               | Change                                                              | Ändert                                                        |
| -------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------- |
| `demo/integration-a` | `add-auto-reveal` – nach 3 Sekunden Countdown automatisch aufdecken | Anforderung + 2 Szenarien, `VotingPanel`                      |
| `demo/integration-b` | `add-observer-role` – Beobachter schätzen nicht und zählen nicht    | dieselbe Anforderung + 1 Szenario, `VotingPanel`, Domänenkern |

A ist fertig und archiviert und wird zuerst gemergt. B muss danach integrieren. Ablauf und Gesprächsführung: [`facilitator/integration-demo.md`](../../facilitator/integration-demo.md). Was ihr seht:

1. **Code-Konflikt** in `VotingPanel.tsx` – Git meldet ihn, wie gewohnt.
2. **Spec-Konflikt** – Git meldet ihn **nicht**, weil die Spec-Deltas in verschiedenen Dateien liegen. Erst `openspec validate` und `openspec archive` schlagen an: B's geänderte Anforderung würde A's Szenarien löschen.
3. **Was OpenSpec nicht findet:** Hätte B die Szenarien kopiert, aber nicht den geänderten Anforderungstext, wäre A's Satz zum Countdown stillschweigend verloren gegangen. Deshalb: nach jedem Rebase die eigenen `MODIFIED`-Blöcke mit der aktuellen Spec vergleichen.

## Konventionen zum Mitnehmen

1. Vor dem Start `npx openspec list`: Berührt ein laufender Change dieselbe Anforderung, zuerst abstimmen.
2. Ein Change = ein Branch = ein Pull Request; Change-ID kebab-case mit Verb.
3. Draft-PR mit Proposal und Spec-Deltas vor dem Code.
4. Archivieren als letzter Commit, direkt nach dem Rebase.
5. `MODIFIED` enthält immer die ganze Anforderung; nach dem Rebase gegen die aktuelle Spec abgleichen.
6. CODEOWNERS je Capability-Spec.
7. PR-Template mit Checkliste.
8. CI: `validate --strict`, `spec:check-archived`, Spec-Gate.
9. Code ohne Change nur mit Label `no-spec`.
10. Projektkontext und Copilot-Anweisungen nur per Pull Request ändern.

## Hängen geblieben?

```bash
git switch -C my-work origin/workshop/copilot-openspec/05-integration
```
