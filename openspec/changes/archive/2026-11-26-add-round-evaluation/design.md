## Context

Der Domänenkern kennt Runden mit verdeckten und aufgedeckten Karten (Capability `voting`). Nach dem Aufdecken bleibt die Story im Status aufgedeckt, ein Ausgang aus diesem Zustand fehlt. Der Zustandsautomat im PRD sieht zwei Übergänge vor: Aufgedeckt → In Schätzung (Neu schätzen) und Aufgedeckt → Geschätzt (Endwert festlegen).

## Goals / Non-Goals

**Goals:** Auswertung nach R2 und R4 bis R7 als reine Funktion; Neu schätzen und Endwert als Moderatorbefehle; Auswertung für alle sichtbar, aber erst nach dem Aufdecken.

**Non-Goals:** Historie früherer Runden, Statistiken über mehrere Stories, Änderung eines bereits festgelegten Endwerts.

## Decisions

- **Auswertung als reine Funktion im Domänenkern** (AE-5): Eingabe sind die Karten der Runde und der Kartensatz, Ausgabe die Auswertung. Der Snapshot enthält die Auswertung nur, wenn die Runde aufgedeckt ist – so verrät sie vorher keine Werte (Prinzip 4).
- **Rangfolge über die Position im Kartensatz** (R4): Median, niedrigster und höchster Wert und Nachbarschaft werden über den Index der Karte im Satz bestimmt. Dadurch funktionieren Fibonacci und T-Shirt identisch.
- **Nachbarschaft** (R6): Zwei Karten sind benachbart, wenn zwischen ihnen im Satz keine weitere auswertbare Karte liegt.
- **Ausreißer nur ohne Konsens** (R7): Bei Konsens und knappem Konsens werden keine Ausreißer hervorgehoben. Haben mehrere Personen den niedrigsten oder höchsten Wert, werden alle genannt.
- **Neu schätzen** löscht alle Karten und setzt die Runde wieder auf verdeckt; die Story ist wieder in Schätzung (R9).
- **Endwert festlegen** beendet die Runde: Story geschätzt, Endwert gespeichert, keine laufende Runde mehr. Erlaubt sind nur auswertbare Karten des Satzes (PE-1).

## Risks / Trade-offs

- Mehrere gleich häufige Werte: Der Median nach R4 ist trotzdem eindeutig; die Verteilung zeigt die Mehrdeutigkeit.
- Wer nach dem Endwert noch einmal schätzen will, muss die Story neu anlegen; eine Wiederöffnung ist bewusst nicht vorgesehen.
