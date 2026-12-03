## 1. Security

- [x] 1.1 Tests: Rate Limit je Verbindung, zu große Nachricht, Limit für neue Sessions, Sicherheits-Header
- [x] 1.2 Rate Limit im Gateway, Session-Limit und Header in der App

## 2. Operations

- [x] 2.1 Tests: `/metrics` mit Werten, Schutz per Token, Logs ohne Namen, Tokens und Kartenwerte
- [x] 2.2 `SessionStore.size()`, Zähler im Gateway, Endpunkt `/metrics`
- [x] 2.3 Logs für Session angelegt, Beitritt, Befehl abgelehnt, Session abgelaufen

## 3. Plattform

- [x] 3.1 `.github/dependabot.yml` für npm und GitHub Actions
- [x] 3.2 Job „Abhängigkeiten“ in `ci.yml` mit `npm audit --omit=dev --audit-level=high`
- [x] 3.3 `.github/workflows/codeql.yml`
