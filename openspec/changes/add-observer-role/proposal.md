## Why

Product Owner oder Stakeholder wollen dem Refinement folgen, ohne mitzuschätzen. Heute zählen sie als Teilnehmende, die nie abstimmen, und der Hinweis „alle haben abgestimmt“ erscheint nie. Das PRD nennt die Beobachter-Rolle als nächste Erweiterung.

## What Changes

- Beim Beitreten kann man „Nur zuschauen“ wählen und ist dann Beobachter.
- Beobachter sehen alles, schätzen aber nicht und zählen nicht für den Hinweis bei vollständiger Abstimmung (R3).

**Nicht Teil dieses Changes:** Rolle nachträglich wechseln, Moderator als Beobachter.

## Capabilities

### New Capabilities

### Modified Capabilities

- `session`: Beitreten als Beobachter.
- `voting`: Beobachter zählen beim Hinweis bei vollständiger Abstimmung nicht mit.

## Impact

- Domänenkern: Teilnehmer bekommen das Merkmal Beobachter; Schätzen ist für Beobachter gesperrt.
- Server: Beitritt mit Beobachter-Kennzeichen.
- Web: Option beim Beitreten, Kennzeichnung in der Teilnehmerliste, keine Karten für Beobachter.
