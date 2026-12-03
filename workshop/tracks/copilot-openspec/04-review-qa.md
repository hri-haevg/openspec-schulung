# Phase 4: Review und QA – GitHub Copilot + OpenSpec

> 40 Minuten · Start: `03-implementation` · Musterlösung: `04-review-qa` · Inhalt und Lernziele: [Phase 4](../../phases/04-review-qa/)

Ein Spec-Review fragt nicht „Ist der Code schön?“, sondern „Tut der Code genau das, was die Spec sagt – und ist das getestet?“. Dafür bauen wir einen eigenen Skill, der in VS Code und in der Copilot CLI gleich funktioniert.

## 1. Review-Skill anlegen (5 Min.)

Skills sind Markdown-Dateien mit Frontmatter in `.agents/skills/<name>/SKILL.md`. Copilot lädt sie automatisch, wenn die Beschreibung zur Anfrage passt. Die OpenSpec-Skills im selben Ordner sind genauso aufgebaut.

Übernimm den Skill aus der Musterlösung und lies ihn einmal ganz:

```bash
git checkout origin/workshop/copilot-openspec/04-review-qa -- .agents/skills/spec-review/SKILL.md
```

Wer Zeit hat, schreibt ihn selbst:

> Erstelle einen Agent Skill `.agents/skills/spec-review/SKILL.md` (Frontmatter `name`, `description`). Er reviewt einen OpenSpec-Change gegen die Umsetzung: Tabelle Szenario → Test, Gegenprobe Code → Spec, Tasks und Konventionen aus `.github/copilot-instructions.md`. Er ändert keine Dateien. Findings klassifiziert er als Bug, Spec-Lücke, Testlücke oder Hinweis. Ausgabe auf Deutsch.

Prüfen, dass er gefunden wird: im Chat `/spec` tippen bzw. `copilot skill list`.

> Skill oder Prompt-Datei? Prompt-Dateien (`.github/prompts/*.prompt.md`) ruft man in VS Code ausdrücklich per `/name` auf. Skills wählt der Agent selbst anhand der Beschreibung aus, und sie funktionieren auch in der Copilot CLI. Für Team-Wissen, das in mehreren Werkzeugen gelten soll, sind Skills die bessere Wahl.

## 2. Review ausführen (10 Min.)

Neuen Chat starten, Modus **Agent**:

> spec-review für `add-round-evaluation`. Führe die Unit-Tests aus, E2E noch nicht.

Erwartet: eine Tabelle mit allen Szenarien und den zugehörigen Tests, danach klassifizierte Findings.

## 3. Findings bewerten (10 Min.)

Nicht alles, was der Agent findet, stimmt. Für jedes Finding entscheiden:

| Klasse         | Vorgehen                                                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Bug            | Code korrigieren lassen, Test ergänzen, der vorher rot war                                                                   |
| Spec-Lücke     | Erst den Change ergänzen: „openspec update change: Ergänze in `add-round-evaluation` ein Szenario für …“, dann Code und Test |
| Testlücke      | Test ergänzen lassen                                                                                                         |
| Falsch-positiv | Verwerfen und im Pull Request kurz begründen                                                                                 |

In der Musterlösung führte das Review zu einer **Spec-Lücke**: Ohne auswertbare Karte war der Endwert trotzdem mit „0“ vorbelegt – ein versteckter Vorschlag, obwohl R5 sagt „kein Vorschlag“. Daraus wurde ein neues Szenario, ein Fix in der Oberfläche und ein E2E-Test. Ein zweites Finding (Auswahl bleibt nach Neu schätzen stehen) war falsch-positiv: Die Komponente wird dabei neu aufgebaut. Das Szenario blieb trotzdem drin, abgesichert per E2E.

## 4. E2E-Test ergänzen (7 Min.)

> Ergänze in `e2e/core-flow.spec.ts` einen zweiten Test: zwei Personen schätzen 2 und 13 (Ausreißer mit Namen, kein Konsens), der Moderator lässt neu schätzen, beide wählen ? bzw. Kaffee (kein Vorschlag, keine Vorbelegung), der Moderator wählt 5 und legt den Endwert fest. Führe `npm run test:e2e` aus.

## 5. Pull Request öffnen (8 Min.)

PR-Template übernehmen und den Pull Request öffnen:

```bash
git checkout origin/workshop/copilot-openspec/04-review-qa -- .github/pull_request_template.md
npm run verify && npm run test:e2e
git add -A && git commit -m "Address spec review findings for add-round-evaluation"
git push -u origin my-work
gh pr create --base main --fill-first   # oder über die GitHub-Oberfläche
```

Im Pull Request die Abschnitte des Templates ausfüllen; die Review-Findings stammen aus Schritt 3. CI abwarten.

**Optional, falls in eurer Org freigeschaltet:** Copilot als Reviewer im Pull Request anfordern (_Reviewers → Copilot_). Vergleicht seine Kommentare mit eurem Spec-Review: Was findet ein Code-Review, was ein Spec-Review?

## Vergleich mit der Musterlösung

```bash
git diff origin/workshop/copilot-openspec/04-review-qa --stat
git diff origin/workshop/copilot-openspec/04-review-qa -- openspec/changes/add-round-evaluation
```

## Hängen geblieben?

```bash
git switch -C my-work origin/workshop/copilot-openspec/04-review-qa
git push -u origin my-work --force-with-lease
```
