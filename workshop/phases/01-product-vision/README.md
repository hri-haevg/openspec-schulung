# Phase 1: Product Vision

> Dauer: 20 Minuten · Startstand: `00-setup` · Endstand: `01-product-vision`

## Worum es geht

Bevor Anforderungen formuliert werden, braucht die KI denselben Kontext wie ein neues Teammitglied: Wofür gibt es das Produkt, welche Leitplanken gelten, wie arbeitet das Team? Diese Phase macht die Produktvision und die Architekturleitplanken für Menschen und Agenten verbindlich.

## Lernziele

- Unterscheiden zwischen Produktvision (PRD), Projektkontext für die KI und verbindlichen Specs.
- Ein PRD mit KI-Unterstützung kritisch prüfen statt es blind zu übernehmen.
- Projektkontext so formulieren, dass er jede spätere Spec und jeden Code-Vorschlag prägt.

## Input

- `specs/requirements/prd.md`, `specs/architecture/architecture.md`
- Bestehende Specs in `openspec/specs/`

## Output

- Projektkontext für die Spec-Methode (Domäne, Begriffe, Leitprinzipien, Konventionen)
- Arbeitsanweisungen für den KI-Assistenten (Techstack, Code-Konventionen, Teststrategie)
- Entscheidungen zu den offenen Fragen des PRD, die die Capability `result` betreffen

## Übung

1. Den KI-Assistenten das PRD kritisch prüfen lassen: Lücken, Widersprüche, offene Fragen zu US-7/US-8 und R4–R7.
2. Im Team die offenen PRD-Fragen entscheiden, die `result` betreffen (z. B. Endwert nur aus dem Kartensatz?).
3. Projektkontext aus PRD und Architektur ableiten lassen, dann von Hand kürzen und schärfen.
4. Arbeitsanweisungen für den Assistenten aus der Architekturvision ableiten.
5. Gegenprobe: Eine Frage stellen, die nur mit dem neuen Kontext richtig beantwortet wird.

## Definition of Done

- [ ] Projektkontext enthält Zweck, Fachbegriffe, Leitprinzipien und Konventionen – kurz genug, um ihn ganz zu lesen
- [ ] Arbeitsanweisungen nennen Techstack, Schichtung, Tests und Sprache (Code Englisch, Specs Deutsch)
- [ ] Entscheidungen zu den offenen Fragen sind dokumentiert

## Diskussion

- Was gehört in den Kontext, was in eine Spec, was in den Code?
- Wie viel Kontext ist zu viel?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/01-product-vision`
