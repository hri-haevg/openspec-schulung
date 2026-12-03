## Why

Verteilte Teams brauchen einen Ort, an dem sie ohne Registrierung gemeinsam schätzen können (PRD, US-1 und US-2). Ohne Session gibt es weder Einladungslink noch Teilnehmerliste.

## What Changes

- Moderator legt eine Session mit Namen und Kartensatz an und erhält einen Einladungslink.
- Teilnehmende treten per Link mit Anzeigenamen bei; nach einem Neuladen bleiben sie dieselbe Person.
- Online-Status je Teilnehmer, Moderatorrolle am Browser des Erstellers, Löschung nach 24 Stunden Inaktivität.

## Capabilities

### New Capabilities

- `session`: Sessions anlegen, beitreten, Identität ohne Konto, Online-Status und Lebensdauer.

### Modified Capabilities

## Impact

- Domänenkern: `createSession`, `apply` (join, setOnline), `isExpired`.
- Server: `POST /api/sessions`, WebSocket-Beitritt, Aufräumjob.
- Web: Formulare „Neue Session“ und „Session beitreten“.
