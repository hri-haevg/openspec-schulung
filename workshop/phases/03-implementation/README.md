# Phase 3: Implementation

> Dauer: 75 Minuten · Startstand: `02-requirements` · Endstand: `03-implementation`

## Worum es geht

Der Agent setzt den Change um – geführt von Tasks und Szenarien, nicht von einem freien Prompt. Szenarien werden zu Tests, Tests zuerst. Der Mensch steuert, prüft Zwischenergebnisse und hält den Agenten im Scope.

## Lernziele

- Einen Change Task für Task umsetzen lassen und den Fortschritt im Change nachhalten.
- Aus Szenarien Tests ableiten, bevor Code entsteht.
- Erkennen, wann der Agent vom Spec abweicht, und gegensteuern.

## Input

- Change `add-round-evaluation` aus Phase 2
- Architekturleitplanken (reiner Domänenkern, Server als Quelle der Wahrheit)

## Output

- Domänenkern: Auswertung (Verteilung, Median, Spanne, Konsens, Ausreißer, Vorschlag), Neu schätzen, Endwert festlegen
- Server und Web: neue Befehle, Auswertungsanzeige, Endwert in der Story-Liste
- Tests je Szenario; Coverage im Domänenkern weiterhin 100 %
- Alle Tasks im Change abgehakt

## Übung

1. Umsetzung starten; der Agent arbeitet die Tasks der Reihe nach ab.
2. Nach dem ersten Task anhalten: Sind die Tests wirklich aus den Szenarien abgeleitet?
3. Domänenkern fertigstellen, Tests grün.
4. Server- und Web-Anbindung umsetzen lassen.
5. Im Browser durchspielen: schätzen, aufdecken, Auswertung lesen, neu schätzen, Endwert festlegen.
6. Abweichungen von der Spec: Code korrigieren oder Spec bewusst anpassen – nie stillschweigend.

## Definition of Done

- [ ] Alle Tasks abgehakt
- [ ] `npm test` grün, Domänen-Coverage 100 %
- [ ] Ablauf im Browser funktioniert
- [ ] Spec und Code stimmen überein

## Diskussion

- Wo hat der Agent etwas gebaut, das nicht in der Spec stand?
- Wann ist es richtig, die Spec während der Umsetzung zu ändern?

## Hängen geblieben?

`git switch -C my-work origin/workshop/<track>/03-implementation`
