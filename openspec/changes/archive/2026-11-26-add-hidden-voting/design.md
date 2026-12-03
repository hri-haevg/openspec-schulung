## Context

US-4 bis US-6 und R1, R3, R8 aus dem PRD. Prinzip 4 der Architekturvision: Verdeckt heißt verdeckt.

## Decisions

- `view(state, viewer)` entfernt vor dem Aufdecken alle Karten außer der eigenen; andere sehen nur `hasVoted`.
- „Kaffee“ wird intern als `coffee` gespeichert und in der Oberfläche als „☕ Kaffee“ angezeigt.
- Nach dem Aufdecken bleibt die Story im Status aufgedeckt. Auswertung, Neu schätzen und Endwert sind nicht Teil dieses Changes (Capability `result`).

## Risks / Trade-offs

- Ohne Capability `result` endet der Ablauf nach dem Aufdecken; eine weitere Runde ist erst danach möglich.
