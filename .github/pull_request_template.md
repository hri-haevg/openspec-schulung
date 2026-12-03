## OpenSpec-Change

Change-ID: `<change-id>` (`openspec/changes/<change-id>/`)
Betroffene Stories und Regeln: <!-- z. B. US-7, US-8, R2, R4–R7 -->

## Was ändert sich

<!-- Zwei, drei Sätze aus Sicht der Nutzer. Details stehen im Proposal. -->

## Review-Findings

<!-- Ergebnis des Spec-Reviews: behoben / bewusst nicht behoben (mit Begründung) / als Spec-Lücke in den Change übernommen -->

## Checkliste

- [ ] `npx openspec validate --all --strict` ist grün
- [ ] Alle Tasks in `tasks.md` sind erledigt und abgehakt
- [ ] Jedes Szenario der Spec-Deltas hat einen Test (Spec-Review)
- [ ] `npm run verify` und `npm run test:e2e` sind grün
- [ ] Vor dem Merge: auf `main` rebased und den Change als letzten Commit archiviert (`npx openspec archive <change-id>`)
- [ ] Ohne Change? Dann Label `no-spec` und Begründung:
