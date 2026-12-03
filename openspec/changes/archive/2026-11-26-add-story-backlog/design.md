## Context

US-3 aus dem PRD. Stories leben nur innerhalb einer Session.

## Decisions

- Story-IDs sind fortlaufend je Session (`s1`, `s2`, …) und werden nach dem Löschen nicht wiederverwendet.
- Sortieren sendet die vollständige neue Reihenfolge; der Server prüft, dass sie alle Stories genau einmal enthält.
- Höchstens 100 Stories je Session, Titel höchstens 200 Zeichen.
