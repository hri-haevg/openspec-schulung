# Phase 0: Setup

> Dauer: 25 Minuten · Startstand: Template-Repo · Endstand: `00-setup`

## Worum es geht

Alle haben eine lauffähige Umgebung: eigenes Repo, laufende App, grüne Tests, funktionierender KI-Assistent und Spec-Werkzeug. Der Großteil passiert am Vortag per Pre-Work; vor Ort wird nur geprüft und nachgeholfen.

## Lernziele

- Den Startstand kennen: Was ist schon gebaut, wo liegen Specs, Code, Tests?
- Den Setup-Check selbst ausführen und deuten können.

## Input

- Einladung mit Pre-Work ([`../../prework/`](../../prework/))
- Track-spezifische Setup-Anleitung (`tracks/<track>/setup.md`)

## Output

- Eigenes GitHub-Repo aus dem Template, `main` auf dem Startstand
- Lokale oder Codespace-Umgebung, in der `npm run doctor` grün ist
- Die App läuft; zwei Browserfenster können gemeinsam schätzen

## Übung

1. Repo aus dem Template anlegen (mit allen Branches) und klonen – oder Codespace starten.
2. `main` auf den Startstand setzen.
3. Abhängigkeiten installieren, Setup-Check ausführen, Probleme beheben.
4. App starten, eine Session anlegen, in einem zweiten Fenster beitreten, eine Runde schätzen und aufdecken.
5. Tour durch das Repo: PRD, Architektur, `openspec/specs/`, ein archivierter Change, Domänenkern, Tests.
6. Prüfen, dass der KI-Assistent im Repo antwortet und die Spec-Werkzeuge kennt.

## Definition of Done

- [ ] Setup-Check ohne Fehler
- [ ] `npm test` grün
- [ ] Eine Runde im Browser geschätzt und aufgedeckt
- [ ] KI-Assistent beantwortet eine Frage zu den Specs im Repo

## Diskussion

- Was fehlt der App noch, wenn man sie heute im Refinement nutzen würde? (Antwort: die Auswertung – das ist unser Thema für den Tag.)

## Hängen geblieben?

Codespace aus dem eigenen Repo starten; der Devcontainer bringt alles mit. Zweiter Trainer hilft während der Theorie.
