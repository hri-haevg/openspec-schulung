# Drehbuch: Integrations-Demo (Phase 5, 15 Minuten)

Zwei Changes ändern dieselbe Anforderung `voting` → „Hinweis bei vollständiger Abstimmung“. Die Demo zeigt einen Code-Konflikt, den Git meldet, und einen Spec-Konflikt, den erst OpenSpec meldet – und eine Lücke, die nur der Mensch schließt.

| Branch                                                | Inhalt                                                                  |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| `workshop/copilot-openspec/demo/integration-a`        | `05-integration` + `add-auto-reveal`, umgesetzt und archiviert          |
| `workshop/copilot-openspec/demo/integration-b`        | `05-integration` + `add-observer-role`, umgesetzt, **nicht** archiviert |
| `workshop/copilot-openspec/demo/integration-resolved` | Endstand nach der Demo (Sicherheitsnetz)                                |

## Vorbereitung (vor dem Workshop)

```bash
git fetch origin
git switch -C demo-main origin/workshop/copilot-openspec/05-integration
git switch -C demo-b origin/workshop/copilot-openspec/demo/integration-b
npm ci
```

Zwei Terminals, Editor mit `openspec/specs/voting/spec.md` und beiden Deltas offen.

## Ablauf

**1. Ausgangslage zeigen (2 Min.)**

```bash
git diff demo-main origin/workshop/copilot-openspec/demo/integration-a -- openspec/specs/voting/spec.md
cat openspec/changes/add-observer-role/specs/voting/spec.md
```

Frage an die Gruppe: _Beide Changes sind für sich grün. Was passiert, wenn wir beide integrieren?_

**2. A wird gemergt (1 Min.)**

```bash
git switch demo-main
git merge --ff-only origin/workshop/copilot-openspec/demo/integration-a
```

**3. B rebased – Code-Konflikt (4 Min.)**

```bash
git switch demo-b
git rebase demo-main
```

Git meldet eventuell „skipped previously applied commit“ – das ist ein Commit, den A und B identisch enthalten (z. B. ein Update der Action-Versionen); nicht weiter beachten.

Konflikt in `apps/web/src/components/VotingPanel.tsx`: A hat den Hinweis um den Countdown ergänzt, B um „(n Beobachter ausgenommen)“. Beides übernehmen:

```tsx
<>
  <p role="status" className={styles.success}>
    Alle Online-Teilnehmenden haben abgestimmt.
    {observers > 0 && ` (${observers} Beobachter ausgenommen)`}
  </p>
  <AutoReveal onReveal={reveal} />
</>
```

```bash
git add apps/web/src/components/VotingPanel.tsx
GIT_EDITOR=true git rebase --continue
```

**4. Spec-Konflikt – Git schweigt, OpenSpec nicht (4 Min.)**

```bash
npm test                         # grün!
npx openspec validate --all --strict
```

`validate` meldet: Der `MODIFIED`-Block von B lässt die Szenarien „Automatisch aufdecken“ und „Countdown abbrechen“ weg. `npx openspec archive add-observer-role` würde abbrechen, ohne etwas zu ändern.

Punkt für die Gruppe: Git sieht keinen Konflikt, weil A seine Änderung in `openspec/specs/voting/spec.md` archiviert hat und B's Delta in `openspec/changes/add-observer-role/` liegt.

**5. Auflösen (3 Min.)**

Im Delta von B den Anforderungstext und alle Szenarien aus der aktuellen Spec übernehmen und B's Änderung ergänzen (Vorlage: `demo/integration-resolved`, Datei `openspec/changes/archive/*-add-observer-role/specs/voting/spec.md`). Im Chat geht das auch:

> openspec update change: Gleiche den MODIFIED-Block von `add-observer-role` in `specs/voting/spec.md` mit der aktuellen Spec `voting` ab. Übernimm Text und Szenarien aus der Spec und ergänze nur die Beobachter-Regel.

```bash
npx openspec validate --all --strict
npx openspec archive add-observer-role --yes
git diff HEAD -- openspec/specs/voting/spec.md      # Countdown UND Beobachter sind drin
npm run verify && npm run test:e2e
```

**6. Die Lücke, die nur Menschen schließen (1 Min.)**

Experiment zeigen oder erzählen: Hätte B die Szenarien kopiert, aber den Anforderungstext ohne den Satz zum Countdown gelassen, wäre `validate` grün gewesen – und der Satz nach dem Archivieren weg. OpenSpec prüft Szenarien, nicht jeden Satz. Deshalb Konvention 5: nach jedem Rebase die eigenen `MODIFIED`-Blöcke gegen die aktuelle Spec lesen.

## Diskussion

- Hätte `openspec list` zu Beginn den Konflikt verhindert? (Ja, wenn beide nachgesehen und sich abgestimmt hätten.)
- Archivieren am PR-Ende oder nach dem Merge per CI – was hätte sich in dieser Demo geändert? (Nach dem Merge archiviert, wäre der Spec-Konflikt erst auf `main` aufgefallen.)
