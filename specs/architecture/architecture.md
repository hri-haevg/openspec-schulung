# Architekturvision: Velocity Royale

## Ziel und Leitprinzipien

Diese Vision beschreibt, wie Velocity Royale gebaut und betrieben wird, damit das PRD (Velocity Royale, US-1 bis US-8, Regeln R1 bis R11) mit möglichst wenig beweglichen Teilen umgesetzt werden kann. Sie legt die Leitplanken fest; Details entscheidet die Umsetzung.

**Leitprinzipien:**

1. **Eine Einheit.** Frontend und Backend werden als ein Container gebaut und ausgerollt. Kein Microservice, keine externe Datenbank im MVP.
2. **Der Server ist die Quelle der Wahrheit.** Alle Regeln werden serverseitig geprüft; der Browser stellt nur dar und sendet Befehle.
3. **Fachlogik ohne Infrastruktur.** Die Regeln liegen in einem reinen TypeScript-Modul ohne Netzwerk, Zeit oder Speicher. So sind sie schnell und vollständig testbar.
4. **Verdeckt heißt verdeckt.** Eine Karte verlässt den Server erst nach dem Aufdecken, auch nicht im Netzwerkverkehr.
5. **Einfach vor skalierbar.** Eine Instanz reicht für die Ziele im PRD (20 Sessions mit je 20 Personen). Skalierung ist bewusst eine spätere Entscheidung.

## Bausteine und Laufzeitsicht

Ein Container hält Regeln und Zustand aller Sessions. Laufzeitsicht im MVP: eine Instanz, bis zu 20 Personen pro Session.

```mermaid
flowchart LR
    B["Browser<br/>React-App (Vite)<br/>ein Tab je Person"]
    subgraph S["Server-Container (Node.js)"]
        G["Gateway<br/>HTTP + WebSocket<br/>prüft Rollen"]
        D["Domänenkern<br/>Regeln R1–R11<br/>reine Funktionen"]
        ST["Session-Store<br/>In-Memory<br/>löscht nach 24 h"]
        G --> D --> ST
    end
    B -- Befehle --> G
    G -- Snapshots --> B
```

Der Browser sendet Befehle (zum Beispiel „Karte wählen“) an das Gateway. Das Gateway prüft Identität und Rolle und reicht den Befehl an den Domänenkern weiter. Der Domänenkern berechnet aus dem bisherigen Zustand und dem Befehl den neuen Zustand oder lehnt ihn mit einem fachlichen Fehler ab. Der Session-Store hält diesen Zustand. Danach schickt das Gateway jedem verbundenen Browser einen auf ihn zugeschnittenen Snapshot der Session. Karten verlassen den Server erst nach dem Aufdecken (Prinzip 4).

Dieselbe Anwendung liefert auch die gebauten Frontend-Dateien aus. Es gibt also nur eine URL und kein CORS.

## Techstack

Durchgängig TypeScript, damit Frontend, Backend und Domänenkern dieselben Typen teilen.

| Bereich | Wahl | Begründung |
| --- | --- | --- |
| Sprache | TypeScript (strict) | Ein Typsystem für alle Teile; Fehler fallen beim Bauen auf. |
| Frontend | React mit Vite | Verbreitet, schneller Dev-Server, einfacher statischer Build. |
| Styling | CSS Modules | Kein zusätzliches Tooling; reicht für eine kleine Oberfläche. |
| Backend | Node.js (aktuelle LTS) mit Fastify | Leichtgewichtig, gute TypeScript-Unterstützung, WebSocket-Plugin vorhanden. |
| Echtzeit | WebSocket (`@fastify/websocket`) | Befehle und Updates über eine Verbindung, beide Richtungen. |
| Validierung | Zod | Ein Schema für Befehle, geteilt von Client und Server. |
| Tests | Vitest, Playwright | Unit- und Integrationstests mit Vitest; ein E2E-Test mit mehreren Browsern. |
| Build und Betrieb | Docker, GitHub Actions, GitHub Container Registry | Ein Image, eine Pipeline, alles im selben GitHub-Repository. |

## Domänenmodell und Domänenkern

Das Modell bildet die Begriffe aus dem PRD eins zu eins ab.

| Objekt | Inhalt | Regeln |
| --- | --- | --- |
| Session | ID, Name, Kartensatz, Moderator, Teilnehmende, Stories, letzte Aktivität | R1, R10, R11 |
| Teilnehmer | ID, Anzeigename, online/offline | R8 |
| Story | ID, Titel, optionaler Link, Status, Endwert | Zustandsautomat aus dem PRD |
| Runde | Story, Karten je Teilnehmer, aufgedeckt ja/nein | R2, R3, R9 |
| Auswertung | Verteilung, Median, Spanne, Konsens, Ausreißer, Vorschlag | R4 bis R7 |

Der Domänenkern besteht aus drei reinen Funktionen ohne Seiteneffekte:

```ts
// Befehl auf Zustand anwenden: neuer Zustand oder fachlicher Fehler
apply(state: Session, cmd: Command, actor: ParticipantId, now: Date): Result<Session, DomainError>

// Auswertung einer aufgedeckten Runde (R2, R4–R7)
evaluate(votes: Vote[], deck: Deck): Evaluation

// Sicht für einen Betrachter: verdeckte Karten anderer werden entfernt
view(state: Session, viewer: ParticipantId): SessionSnapshot
```

Die aktuelle Zeit wird hineingereicht, nicht im Kern gelesen. Dadurch sind auch zeitabhängige Regeln wie R11 ohne Tricks testbar. Fachliche Fehler (etwa „Aufdecken ohne Karte“, R3) sind eigene Typen und keine Exceptions.

## Kommunikation, Identität und Sicherheit

**HTTP** gibt es nur für zwei Dinge: `POST /api/sessions` legt eine Session an und gibt Session-ID und Moderator-Token zurück; `GET /health` dient dem Betrieb.

**WebSocket** (`/ws`) trägt alles andere. Nach dem Verbindungsaufbau sendet der Browser `join` mit Session-ID, Anzeigename und, falls vorhanden, seinem Token. Danach schickt er nur noch Befehle: `addStory`, `removeStory`, `reorderStories`, `startRound`, `vote`, `retractVote`, `reveal`, `revote`, `finalize`.

**Synchronisation über Snapshots.** Nach jeder Zustandsänderung erhält jeder verbundene Browser den vollständigen Snapshot der Session aus seiner Sicht (`view`). Bei höchstens 20 Personen ist das klein genug, und es spart Diff-Logik: Ein Browser, der sich neu verbindet, ist mit dem nächsten Snapshot wieder auf Stand. Abgelehnte Befehle beantwortet der Server nur dem Absender mit einem fachlichen Fehler.

**Identität ohne Konto.** Beim ersten Beitritt erzeugt der Server ein zufälliges Token und schickt es an den Browser, der es im `localStorage` ablegt. Mit diesem Token ist man nach einem Neuladen derselbe Teilnehmer (US-2). Das Token des Erstellers trägt die Moderatorrolle (R10). Online-Status (R8) ergibt sich aus der offenen Verbindung, geprüft per Ping/Pong.

**Sicherheit:**

- Session-IDs und Tokens sind zufällig mit mindestens 128 Bit und daher nicht erratbar.
- Jeder Befehl wird mit Zod validiert; Rollen prüft das Gateway, Regeln der Domänenkern.
- Verdeckte Karten anderer sind in keinem Snapshot enthalten (`view`), sondern nur ein „hat abgestimmt“.
- Einfache Grenzen gegen Missbrauch: Nachrichtengröße, Befehle pro Sekunde und Verbindung, Teilnehmende pro Session.
- Betrieb nur über HTTPS bzw. WSS.

## Zustand und Persistenz

Im MVP liegen alle Sessions im Arbeitsspeicher des Servers, hinter einer kleinen Schnittstelle `SessionStore` (`get`, `save`, `delete`, `listInactiveSince`). Ein Aufräumjob löscht stündlich Sessions, die seit 24 Stunden inaktiv sind (R11).

Das passt zum PRD: Daten sollen ohnehin nach 24 Stunden verschwinden, und es gibt keine Konten. Der bewusste Preis ist, dass ein Neustart oder ein Deployment laufende Sessions beendet. Die Oberfläche zeigt in diesem Fall einen klaren Hinweis und bietet an, eine neue Session anzulegen.

Wird das später zum Problem, lässt sich hinter derselben Schnittstelle ein Store mit SQLite (eine Instanz) oder Redis (mehrere Instanzen) einsetzen, ohne den Domänenkern zu ändern.

## Repository-Struktur

Ein Repository mit npm-Workspaces. Der Domänenkern ist ein eigenes Paket, damit Frontend und Server dieselben Typen und Schemas nutzen und der Kern keine Abhängigkeit zu Fastify oder React bekommt.

```
velocity-royale/
├─ packages/
│  └─ domain/        # Modell, apply, evaluate, view, Zod-Schemas – keine Infrastruktur
├─ apps/
│  ├─ server/        # Fastify: Gateway, SessionStore, Aufräumjob, liefert Frontend aus
│  └─ web/           # React + Vite
├─ e2e/              # Playwright-Tests
├─ openspec/         # Specs und Changes (spec-driven development)
├─ .github/workflows/
├─ Dockerfile
└─ package.json      # Workspaces, gemeinsame Skripte: lint, typecheck, test, build
```

Abhängigkeiten zeigen nur in eine Richtung: `web` und `server` hängen von `domain` ab, nie umgekehrt.

## Qualität und Tests

Die Tests folgen der Schichtung: viel im Kern, wenig an den Rändern.

| Ebene | Was | Werkzeug |
| --- | --- | --- |
| Domänenkern | Jede Regel R1 bis R11 und jeder Übergang des Zustandsautomaten, inklusive Grenzfällen (gerade Anzahl Karten, nur „?“, leere Runde) | Vitest |
| Server | Befehl über WebSocket rein, Snapshot raus; Rollenprüfung; verdeckte Karten fehlen im Snapshot | Vitest mit echtem Fastify-Server |
| Ende zu Ende | Zwei Browser: anlegen, beitreten, schätzen, aufdecken, Endwert festlegen | Playwright |
| Statisch | Linting, Formatierung, `tsc --noEmit` in allen Paketen | ESLint, Prettier, TypeScript |

Der Domänenkern hat ein Coverage-Ziel von 100 % der Zweige; für den Rest gibt es bewusst keine Quote. Ein Pull Request wird nur gemergt, wenn alle Ebenen grün sind.

## Build und Deployment

Alles läuft über GitHub. Es gibt zwei Workflows:

**Pull Request (`ci.yml`):** Abhängigkeiten installieren, Lint, Typecheck, Unit- und Servertests, Build, Playwright-Test gegen den gebauten Server. Der Status ist Pflicht für den Merge (Branch Protection auf `main`).

**Merge auf `main` (`deploy.yml`):**

1. Dieselben Prüfungen wie im Pull Request.
2. Docker-Image bauen (Multi-Stage: Build-Stage mit allen Abhängigkeiten, schlankes Runtime-Image mit Node, Server und gebautem Frontend).
3. Image mit dem Commit-SHA taggen und in die GitHub Container Registry (`ghcr.io`) pushen.
4. Das Image auf der Zielplattform ausrollen; Zugangsdaten liegen in einem GitHub Environment `production`.
5. Smoke-Test gegen `/health` der neuen Version; schlägt er fehl, bleibt die vorige Version aktiv bzw. wird zurückgerollt.

GitHub Pages reicht als Ziel nicht, weil Velocity Royale einen laufenden Server mit WebSocket braucht. Die Zielplattform muss einen einzelnen Container mit WebSocket-Unterstützung und HTTPS betreiben können, etwa Azure Container Apps, Render, Fly.io oder ein vorhandener Kubernetes-Cluster. Die Wahl ist noch offen (siehe Offene Punkte).

## Architekturentscheidungen

| Nr. | Entscheidung | Verworfen | Warum |
| --- | --- | --- | --- |
| AE-1 | WebSocket für Echtzeit | Polling, Server-Sent Events | Befehle und Updates laufen über eine Verbindung; der Online-Status (R8) ergibt sich aus der Verbindung. |
| AE-2 | Vollständige Snapshots statt Diffs | Event-Diffs, CRDTs | Kleine Datenmengen; Reconnect und Konsistenz werden trivial. |
| AE-3 | Zustand im Arbeitsspeicher | SQLite, Redis | Daten leben laut PRD höchstens 24 Stunden; austauschbar hinter `SessionStore`. |
| AE-4 | Eine Instanz, ein Container | Getrenntes Frontend-Hosting, mehrere Instanzen | Keine Synchronisation zwischen Instanzen, kein CORS, ein Deployment. |
| AE-5 | Domänenkern als reines Paket | Logik im Server oder in React-Komponenten | Regeln schnell testbar und von Client und Server gleich nutzbar. |
| AE-6 | Monorepo mit npm-Workspaces | Mehrere Repositories, Nx oder Turborepo | Gemeinsame Typen ohne Veröffentlichung; kein zusätzliches Build-Werkzeug nötig. |

## Offene Punkte

- **Zielplattform für das Deployment.** Muss einen Container mit WebSocket und HTTPS betreiben können (siehe Build und Deployment). Davon hängt Schritt 4 der Pipeline ab.
- **Domain und Zertifikat.** Eigene Domain oder die Standard-URL der Plattform?
- **Beobachtbarkeit.** Reichen strukturierte Logs (zum Beispiel mit Pino, das Fastify mitbringt), oder braucht es Metriken wie aktive Sessions und Verbindungen?
- **Verhalten beim Deployment.** Ist es akzeptabel, dass laufende Sessions bei einem Deployment enden (AE-3), oder soll eine Wartungszeit eingeplant werden?
