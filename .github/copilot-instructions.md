# Arbeitsanweisungen für GitHub Copilot

Velocity Royale ist eine Planning-Poker-Web-App. Anforderungen: `specs/requirements/prd.md` und `specs/requirements/decisions.md`. Architektur: `specs/architecture/architecture.md`. Verbindliches Verhalten: `openspec/specs/`.

## Spec-getrieben arbeiten

- Verhalten ändert sich nur über einen OpenSpec-Change in `openspec/changes/<change-id>/`. Ohne Change keine Feature-Änderung; reine Refactorings und Abhängigkeits-Updates sind ausgenommen.
- Nutze die OpenSpec-Skills (`openspec-propose`, `openspec-apply-change`, `openspec-archive-change`, `openspec-explore`) und die CLI über `npx openspec` (Version ist gepinnt).
- Beim Umsetzen: Tasks in `tasks.md` der Reihe nach abarbeiten und sofort abhaken. Weicht die Umsetzung von der Spec ab, halte an und frage, statt die Spec stillschweigend zu ändern.
- Nach jeder Änderung an Specs: `npm run spec:validate`.

## Techstack und Schichtung

- TypeScript strict überall, npm-Workspaces. Node.js führt den Server direkt aus TypeScript aus (Type Stripping): nur löschbare Syntax, keine `enum`s, keine Parameter-Properties, relative Imports mit `.ts`-Endung.
- `packages/domain`: reiner Domänenkern ohne Infrastruktur (kein `node:*`, kein Fastify, kein React, keine Uhrzeit lesen). Drei Einstiege: `apply(state, cmd, actor, now)`, `view(state, viewer)` und reine Hilfsfunktionen. Fachliche Fehler sind `Result`-Werte, keine Exceptions.
- `apps/server`: Fastify 5 mit `@fastify/websocket`. Das Gateway validiert mit Zod, prüft Identität und reicht Befehle an den Domänenkern. Nach jeder Änderung erhält jeder Browser einen eigenen Snapshot aus `view`.
- `apps/web`: React 19 mit Vite und CSS Modules, kein zusätzliches State-Management, kein Router.
- Abhängigkeiten zeigen nur von `web` und `server` auf `domain`, nie umgekehrt.

## Tests

- Domänenkern: Vitest, 100 % Branch-Coverage (`npm run test:coverage`). Jedes Spec-Szenario hat einen Test; der Testname nennt Story- oder Regel-ID (z. B. `R4`).
- Server: Vitest gegen einen echten Fastify-Server mit WebSocket-Clients (`apps/server/test/helpers.ts`).
- Ende zu Ende: Playwright in `e2e/`, zwei Browser-Kontexte.
- Vor dem Abschluss einer Aufgabe: `npm run verify`.

## Sprache und Stil

- Code, Bezeichner, Commit-Messages und Change-IDs auf Englisch; Specs, Kommentare zur Fachlichkeit, Oberflächentexte und Testnamen auf Deutsch.
- Change-IDs: kebab-case mit Verb, z. B. `add-round-evaluation`.
- Oberfläche: Werte nie nur über Farbe unterscheiden, alles per Tastatur bedienbar.
- Formatierung macht Prettier; nicht von Hand umformatieren.
