# Phase 7: Operations, Security und Observability – GitHub Copilot + OpenSpec

> 30 Minuten · Start: `06-release` · Musterlösung: `07-operations` · Inhalt und Lernziele: [Phase 7](../../phases/07-operations/)

Sicherheit und Betrieb bekommen eigene Capabilities: `security` (Missbrauch und Datenabfluss verhindern) und `operations` (sehen, was läuft). Beide stehen in einem Change.

## 1. Change entwerfen lassen (8 Min.)

> openspec propose: Lege den Change `add-observability-hardening` mit zwei neuen Capabilities an. `security`: höchstens 20 Nachrichten pro Sekunde und WebSocket-Verbindung (Fehler `RATE_LIMITED`, Verbindung bleibt offen), Nachrichten über 16 KB schließen die Verbindung, höchstens 10 neue Sessions pro Minute und IP-Adresse (Status 429), Sicherheits-Header mit CSP, Prüfung bekannter Schwachstellen in Abhängigkeiten. `operations`: `/metrics` im Prometheus-Format (aktive Sessions, offene Verbindungen, Online-Teilnehmende, Befehle je Typ und Ergebnis), optional per Token geschützt; strukturierte Logs für Session angelegt, Beitritt, Befehl abgelehnt, Session abgelaufen – ohne Namen, Tokens oder Kartenwerte. Quellen: NFR Sicherheit und Datenschutz im PRD, Abschnitt Sicherheit und offene Punkte der Architekturvision. Keine neuen Abhängigkeiten für Metriken.

**Prüfen** – das ist der Kern dieser Phase:

- [ ] Ist jede Grenze eine Zahl mit Einheit und einem Szenario für „knapp drüber“?
- [ ] Ist „keine personenbezogenen Daten in Logs“ als testbares Szenario formuliert?
- [ ] Steht drin, was passiert, wenn kein Metrik-Token konfiguriert ist?

```bash
npx openspec validate add-observability-hardening --strict
```

## 2. Umsetzen lassen (12 Min.)

> openspec apply: Setze `add-observability-hardening` um, Tests zuerst. Server-Tests in einer neuen Datei `apps/server/test/operations.test.ts`. Für das Rate Limit die injizierte Uhr des Gateways nutzen, damit Tests deterministisch sind. Für den Log-Test `buildApp` einen Log-Stream übergeben und den Inhalt auf Namen, Tokens und Kartenwerte prüfen. IP-Adressen nicht loggen. Hake Tasks ab.

Wer hinterherhängt:

```bash
git checkout 'origin/workshop/copilot-openspec/07-operations^{/Phase 7: implement add-observability-hardening}' -- apps/server .github package.json README.md
```

## 3. Gegenprobe (5 Min.)

```bash
npm run build && npm start
curl -s localhost:3000/metrics
curl -sI localhost:3000/ | grep -iE "content-security|nosniff|referrer"
```

Eine Runde im Browser schätzen und dabei die Server-Logs im Terminal lesen: Steht irgendwo ein Name oder ein Kartenwert? Die Spec sagt nein, der Test sagt nein – die Augen sollten es bestätigen.

## 4. Plattform-Funktionen einordnen (3 Min.)

| Funktion                                | Wo                                                                                       | Verfügbarkeit                                                                                        |
| --------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Dependabot-Updates                      | `.github/dependabot.yml`                                                                 | alle Repos                                                                                           |
| `npm audit` in der CI                   | Job „Abhängigkeiten“ in `ci.yml`                                                         | alle Repos                                                                                           |
| Code-Scanning (CodeQL)                  | `.github/workflows/codeql.yml`, aktiv erst mit Repository-Variable `CODEQL_ENABLED=true` | öffentlich frei, privat mit GitHub Code Security (ohne Lizenz schlägt der Upload fehl, daher Opt-in) |
| Secret Scanning, Push Protection        | Repo-Einstellungen                                                                       | öffentlich frei, privat mit GitHub Secret Protection                                                 |
| Copilot Autofix für Code-Scanning-Funde | Pull Request                                                                             | mit GitHub Code Security                                                                             |

Diskussion: Welche dieser Punkte gehören in eine Spec (Verhalten des Systems), welche in einen Plattform-Standard der Organisation?

## 5. Abschluss (2 Min.)

```bash
npm run verify && npm run test:e2e
npx openspec archive add-observability-hardening --yes
npx openspec list --specs        # sieben Capabilities
git add -A && git commit -m "Archive add-observability-hardening"
```

Pull Request öffnen, mergen – `deploy.yml` rollt aus, `/metrics` und `/health` zeigen die neue Version.

## Hängen geblieben?

```bash
git switch -C my-work origin/workshop/copilot-openspec/07-operations
```
