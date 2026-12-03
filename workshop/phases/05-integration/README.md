# Phase 5: Integration

> Dauer: 30 Minuten · Startstand: `04-review-qa` · Endstand: `05-integration`

## Worum es geht

Ein Change ist erst fertig, wenn seine Anforderungen Teil der verbindlichen Specs sind und der Code auf `main` liegt. Sobald mehrere Personen parallel Changes bauen, wird die Reihenfolge der Integration wichtig: Specs können genauso kollidieren wie Code.

## Lernziele

- Einen Change sauber integrieren: rebasen, archivieren, validieren, mergen.
- Konventionen für Teams kennen, die parallel mit Changes arbeiten.
- Verstehen, wie Spec-Konflikte entstehen und gelöst werden.

## Input

- Pull Request aus Phase 4

## Output

- Change archiviert, Capability `result` in den verbindlichen Specs
- Pull Request gemergt, `main` grün
- CI-Prüfung, dass kein erledigter Change unarchiviert auf `main` landet

## Übung

**Hands-on (15 Min.)**

1. Branch auf `main` rebasen.
2. Change archivieren – als letzten Commit im Pull Request.
3. Alles streng validieren, CI abwarten, mergen.
4. Prüfen: Die neue Spec `result` enthält alle Anforderungen, der Change liegt im Archiv.

**Trainer-Demo (15 Min.): Zwei Changes, eine Spec**

- Change A ergänzt die Auswertung (`result`), Change B führt Auto-Aufdecken ein und ändert R3 in `voting`; beide berühren die Ergebnisanzeige.
- A wird zuerst gemergt. B rebased: Den Code-Konflikt meldet Git, den Spec-Konflikt erst das Spec-Werkzeug. B passt sein Delta an den neuen Stand an und archiviert.
- Merksatz: Werkzeuge finden verlorene Szenarien, aber nicht jeden verlorenen Satz – nach dem Rebase die eigenen geänderten Anforderungen gegen die aktuelle Spec lesen.

## Konventionen für Teams

1. Vor dem Start laufende Changes ansehen; berührt einer dieselbe Anforderung, zuerst abstimmen.
2. Ein Change = ein Branch = ein Pull Request; Change-ID eindeutig, kebab-case, mit Verb.
3. Draft-PR mit Proposal und Spec-Deltas vor dem Code; die Fachseite reviewt das Verhalten.
4. Archivieren am Ende des Pull Requests, nach dem Rebase, als letzter Commit.
5. Geänderte Anforderungen werden immer vollständig übernommen und nach jedem Rebase gegen die aktuelle Spec abgeglichen.
6. Code-Owner je Capability-Spec.
7. Pull-Request-Template mit Checkliste: Change-ID, Validierung, Tasks, Szenarien getestet.
8. CI validiert alle Specs streng und schlägt bei erledigten, nicht archivierten Changes fehl.
9. Code-Änderungen ohne Change nur mit Label `no-spec` und Begründung.
10. Projektkontext und KI-Anweisungen sind Team-Artefakte: Änderung nur per Pull Request.

## Definition of Done

- [ ] Change archiviert, Spec `result` vorhanden
- [ ] `main` grün
- [ ] CI-Prüfung auf unarchivierte Changes aktiv

## Diskussion

- Archivieren am PR-Ende oder nach dem Merge per CI – was passt zu eurem Team?
- Wie groß darf ein Change sein, damit parallele Arbeit noch funktioniert?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/05-integration`
