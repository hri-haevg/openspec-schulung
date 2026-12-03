# Phase 3: Implementation – GitHub Copilot + OpenSpec

> 75 Minuten · Start: `02-requirements` · Musterlösung: `03-implementation` · Inhalt und Lernziele: [Phase 3](../../phases/03-implementation/)

Der Skill `openspec-apply-change` arbeitet `tasks.md` der Reihe nach ab und hakt jede Task ab. Deine Aufgabe ist steuern und prüfen – nicht tippen.

## 0. Vorbereitung (2 Min.)

```bash
npx openspec status --change add-round-evaluation   # alle Artefakte [x]
npm test                                             # Ausgangslage grün
```

Copilot Chat im Modus **Agent**. Freigaben für `npm`- und `npx openspec`-Befehle einzeln bestätigen oder für die Sitzung erlauben (CLI: `copilot --allow-tool 'shell(npm:*)' --allow-tool 'shell(npx:*)'`).

## 1. Domänenkern, Tests zuerst (25 Min.)

> openspec apply: Setze den Change `add-round-evaluation` um, zunächst nur die Task-Gruppen 1 und 2 (Domänenkern). Schreibe für jede Task zuerst die Tests, zeige mir die Testnamen, und warte auf mein OK, bevor du Produktivcode schreibst. Testnamen auf Deutsch mit Regel-ID (z. B. „R4 …“). Halte dich an `.github/copilot-instructions.md`.

**Checkpoint nach den Tests** – bevor du OK gibst:

- [ ] Gibt es für jedes Szenario aus `specs/result/spec.md` einen Test? Stichproben: „3, 5, 8, 13 → 8“, „5, 5, 8 → knapper Konsens“, „mehrere Personen mit Extremwert“.
- [ ] Testet nichts Verhalten, das nicht in der Spec steht?
- [ ] Liegen die Tests in `packages/domain/test/`?

Dann:

> OK, setze jetzt die Task-Gruppen 1 und 2 um, bis `npm run test:coverage` grün ist und die Coverage im Domänenkern bei 100 % bleibt. Hake erledigte Tasks in `tasks.md` ab.

**Checkpoint:**

```bash
npm run test:coverage
git diff --stat
```

- [ ] Keine Imports von `node:*`, Fastify oder React im Domänenkern (ESLint würde meckern).
- [ ] Die Auswertung ist im Snapshot nur nach dem Aufdecken enthalten.

Commit:

```bash
git add -A && git commit -m "Implement round evaluation in domain core"
```

## 2. Server und Web (30 Min.)

> openspec apply: Weiter mit den Task-Gruppen 3 und 4 von `add-round-evaluation`. Server-Tests nach dem Muster in `apps/server/test/server.test.ts`. Für die Oberfläche: eine neue Komponente für die Auswertung im Bereich „Schätzung“; Ausreißer nicht nur über Farbe kennzeichnen; Texte auf Deutsch. Hake Tasks ab.

Im Browser prüfen (`npm run dev`, zwei Fenster):

1. Runde starten, unterschiedlich schätzen (z. B. 2 und 13), aufdecken → Ausreißer mit Namen.
2. **Neu schätzen** → Karten weg, Story wieder in Schätzung.
3. 5 und 8 schätzen, aufdecken → knapper Konsens, Endwert mit 8 vorbelegt.
4. **Endwert festlegen** → Story „geschätzt · 8“, nächste Runde startbar.

## 3. Ende zu Ende (10 Min.)

> openspec apply: Task-Gruppe 5 von `add-round-evaluation`: Erweitere `e2e/core-flow.spec.ts` bis zum Endwert. Führe `npm run test:e2e` aus.

## 4. Abschluss (8 Min.)

```bash
npm run verify
npx openspec status --change add-round-evaluation
npx openspec list                     # add-round-evaluation: ✓ Complete
git add -A && git commit -m "Implement add-round-evaluation"
```

**Noch nicht archivieren** – das passiert in Phase 5 als letzter Commit vor dem Merge.

## Wenn der Agent abweicht

| Beobachtung                                 | Reaktion                                                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Baut Verhalten, das nicht in der Spec steht | Stoppen, zurücknehmen lassen: „Entferne X, es steht nicht in der Spec.“                                         |
| Ändert die Spec, damit Tests passen         | Spec-Änderung rückgängig machen; entscheiden, ob Code oder Spec falsch ist                                      |
| Spec ist tatsächlich lückenhaft             | `openspec-update-change` nutzen: „openspec update change: Ergänze in `add-round-evaluation` ein Szenario für …“ |
| Tests werden abgeschwächt oder gelöscht     | Sofort ablehnen                                                                                                 |

## Vergleich mit der Musterlösung

```bash
git diff origin/workshop/copilot-openspec/03-implementation --stat
git diff origin/workshop/copilot-openspec/03-implementation -- packages/domain/src/evaluate.ts
```

## Hängen geblieben?

Nach 50 Minuten ohne grünen Domänenkern lieber wechseln und den Diff der Musterlösung lesen:

```bash
git switch -C my-work origin/workshop/copilot-openspec/03-implementation
```
