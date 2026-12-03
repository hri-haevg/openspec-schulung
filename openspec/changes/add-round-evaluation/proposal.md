## Why

Nach dem Aufdecken endet der Ablauf heute: Das Team sieht nur die einzelnen Karten, muss Median und Ausreißer im Kopf bestimmen und kann weder neu schätzen noch einen Endwert festhalten. Damit ist die App im Refinement nicht nutzbar. Dieser Change schließt das MVP ab (PRD US-7 und US-8, Regeln R2 und R4 bis R7, R9, Entscheidungen PE-1 und PE-3).

## What Changes

- Nach dem Aufdecken sehen alle eine Auswertung: Verteilung, Median, niedrigster und höchster Wert, Konsens und Ausreißer mit Namen.
- „?“ und „Kaffee“ zählen als abgestimmt, fließen aber nicht in die Auswertung ein; die Anzahl der Kaffee-Karten wird angezeigt.
- Der Moderator kann neu schätzen lassen (alle Karten der Runde werden gelöscht) oder einen Endwert festlegen, vorbelegt mit dem Median.
- Eine Story mit Endwert ist geschätzt und zeigt den Endwert in der Liste; danach kann die nächste Runde starten.

**Nicht Teil dieses Changes:** Rundenhistorie (frühere Runden bleiben nicht erhalten, R9), Auto-Aufdecken, Beobachter-Rolle, freie Endwerte außerhalb des Kartensatzes (PE-1), Export.

## Capabilities

### New Capabilities

- `result`: Auswertung einer aufgedeckten Runde, Neu schätzen und Endwert festlegen.

### Modified Capabilities

## Impact

- Domänenkern: neue Auswertungsfunktion, neue Befehle für Neu schätzen und Endwert, Snapshot um die Auswertung erweitert.
- Server: keine neuen Endpunkte; neue Befehle laufen über den bestehenden WebSocket.
- Web: Auswertungsanzeige, Buttons „Neu schätzen“ und „Endwert festlegen“.
- Tests: Unit-Tests je Regel, Servertest für Moderatorrechte, E2E-Test bis zum Endwert.
