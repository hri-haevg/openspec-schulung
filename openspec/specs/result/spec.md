# result Specification

## Purpose

Die Auswertung macht nach dem Aufdecken sichtbar, wie einig sich das Team ist und wer seine Sicht erklären sollte. Der Moderator schließt die Story danach mit einem Endwert ab oder lässt neu schätzen.

## Requirements

### Requirement: Auswertung nach dem Aufdecken
Das System MUST allen Teilnehmenden nach dem Aufdecken eine Auswertung der Runde anzeigen: Verteilung der Karten, Median, niedrigsten und höchsten Wert sowie die Konsens-Stufe. Vor dem Aufdecken MUST das System keine Auswertung herausgeben.

#### Scenario: Auswertung für alle sichtbar
- **GIVEN** Anna hat 3, Ben hat 5 und der Moderator hat 8 gewählt
- **WHEN** der Moderator aufdeckt
- **THEN** sehen alle die Verteilung 3 (1×), 5 (1×), 8 (1×)
- **AND** den Median 5, den niedrigsten Wert 3 und den höchsten Wert 8

#### Scenario: Keine Auswertung vor dem Aufdecken
- **GIVEN** in der laufenden Runde liegen Karten
- **WHEN** eine Teilnehmerin den Stand der Session erhält
- **THEN** enthält er keine Auswertung

### Requirement: Nicht auswertbare Karten
Das System MUST „?“ und „Kaffee“ als abgestimmt zählen, sie aber nicht in Median, niedrigsten oder höchsten Wert, Konsens und Ausreißer einbeziehen (R2). Die Anzahl der Kaffee-Karten wird angezeigt (PE-3).

#### Scenario: Fragezeichen wird ignoriert
- **WHEN** die Karten 3, 5 und ? aufgedeckt werden
- **THEN** wird die Auswertung über 3 und 5 gebildet
- **AND** die Verteilung zeigt ? (1×) gesondert

#### Scenario: Kaffee wird gezählt
- **WHEN** die Karten 5, Kaffee und Kaffee aufgedeckt werden
- **THEN** zeigt die Auswertung 2 Kaffee-Karten
- **AND** der Median ist 5

### Requirement: Median über die Kartenposition
Das System MUST den Median über die Position der auswertbaren Karten im Kartensatz bestimmen. Bei gerader Anzahl gilt die höhere der beiden mittleren Karten (R4).

#### Scenario: Gerade Anzahl
- **WHEN** die Karten 3, 5, 8 und 13 aufgedeckt werden
- **THEN** ist der Median 8

#### Scenario: Ungerade Anzahl
- **WHEN** die Karten 13, 3 und 5 aufgedeckt werden
- **THEN** ist der Median 5

#### Scenario: T-Shirt-Größen
- **GIVEN** die Session nutzt T-Shirt-Größen
- **WHEN** die Karten S, M, L und XL aufgedeckt werden
- **THEN** ist der Median L

### Requirement: Konsens
Das System MUST die Konsens-Stufe bestimmen (R6): Konsens, wenn alle auswertbaren Karten gleich sind; knapper Konsens, wenn sie auf zwei im Kartensatz benachbarten Karten liegen; sonst kein Konsens. Ohne auswertbare Karte gibt es keine Konsens-Stufe.

#### Scenario: Konsens
- **WHEN** die Karten 5, 5 und 5 aufgedeckt werden
- **THEN** zeigt die Auswertung Konsens

#### Scenario: Knapper Konsens
- **WHEN** die Karten 5, 5 und 8 aufgedeckt werden
- **THEN** zeigt die Auswertung knappen Konsens

#### Scenario: Kein Konsens
- **WHEN** die Karten 3 und 8 aufgedeckt werden
- **THEN** zeigt die Auswertung keinen Konsens

#### Scenario: Nur nicht auswertbare Karten
- **WHEN** nur die Karten ? und Kaffee aufgedeckt werden
- **THEN** zeigt die Auswertung weder Median noch Konsens-Stufe

### Requirement: Ausreißer hervorheben
Das System MUST bei keinem Konsens die Personen mit dem niedrigsten und dem höchsten Wert mit Namen hervorheben, damit sie ihre Sicht erklären (R7). Bei Konsens und knappem Konsens werden keine Ausreißer hervorgehoben.

#### Scenario: Ausreißer mit Namen
- **GIVEN** Anna hat 2, Ben hat 5 und Cem hat 13 gewählt
- **WHEN** der Moderator aufdeckt
- **THEN** werden Anna mit 2 und Cem mit 13 als Ausreißer hervorgehoben

#### Scenario: Mehrere Personen mit Extremwert
- **GIVEN** Anna und Ben haben 2, Cem hat 13 gewählt
- **WHEN** der Moderator aufdeckt
- **THEN** werden Anna und Ben mit 2 sowie Cem mit 13 hervorgehoben

#### Scenario: Keine Ausreißer bei knappem Konsens
- **WHEN** die Karten 5, 5 und 8 aufgedeckt werden
- **THEN** werden keine Ausreißer hervorgehoben

### Requirement: Vorschlag für den Endwert
Das System SHALL den Median als Vorschlag für den Endwert anbieten (R5). Gibt es keine auswertbare Karte, gibt es keinen Vorschlag.

#### Scenario: Vorschlag ist der Median
- **WHEN** die Karten 3, 5, 8 und 13 aufgedeckt werden
- **THEN** ist der Vorschlag 8

#### Scenario: Kein Vorschlag
- **WHEN** nur die Karten ? und Kaffee aufgedeckt werden
- **THEN** gibt es keinen Vorschlag

### Requirement: Neu schätzen
Das System MUST dem Moderator nach dem Aufdecken erlauben, neu schätzen zu lassen. Dabei werden alle Karten der Runde gelöscht, die Story ist wieder in Schätzung, und frühere Karten bleiben nicht erhalten (R9).

#### Scenario: Neu schätzen nach dem Aufdecken
- **GIVEN** die Karten der Runde für „Login“ sind aufgedeckt
- **WHEN** der Moderator neu schätzen lässt
- **THEN** liegen keine Karten mehr
- **AND** „Login“ ist wieder in Schätzung und alle Karten sind verdeckt

#### Scenario: Neu schätzen vor dem Aufdecken
- **WHEN** der Moderator neu schätzen lassen will, bevor aufgedeckt wurde
- **THEN** lehnt das System das ab

#### Scenario: Teilnehmerin will neu schätzen
- **WHEN** eine Teilnehmerin ohne Moderatorrolle neu schätzen lassen will
- **THEN** lehnt das System das ab

### Requirement: Endwert festlegen
Das System MUST dem Moderator nach dem Aufdecken erlauben, einen Endwert festzulegen. Der Endwert ist eine auswertbare Karte des Kartensatzes und mit dem Vorschlag vorbelegt (PE-1). Danach ist die Story geschätzt, zeigt den Endwert in der Liste, und die nächste Runde kann starten.

#### Scenario: Endwert übernehmen
- **GIVEN** die Karten 3, 5, 8 und 13 für „Login“ sind aufgedeckt
- **WHEN** der Moderator den vorbelegten Endwert 8 bestätigt
- **THEN** ist „Login“ geschätzt und zeigt den Endwert 8 in der Liste
- **AND** der Moderator kann eine Runde für die nächste offene Story starten

#### Scenario: Ohne Vorschlag keine Vorbelegung
- **GIVEN** nur die Karten ? und Kaffee sind aufgedeckt
- **WHEN** der Moderator den Endwert festlegen will
- **THEN** ist kein Endwert vorbelegt
- **AND** der Moderator muss eine Karte ausdrücklich wählen

#### Scenario: Neue Vorbelegung nach Neu schätzen
- **GIVEN** der Moderator hat nach dem Aufdecken einen anderen Endwert als den Vorschlag ausgewählt, aber nicht festgelegt
- **WHEN** er neu schätzen lässt und erneut aufdeckt
- **THEN** ist der Endwert mit dem neuen Vorschlag vorbelegt

#### Scenario: Ungültiger Endwert
- **WHEN** der Moderator „?“ oder eine Karte außerhalb des Kartensatzes als Endwert festlegen will
- **THEN** lehnt das System das ab

#### Scenario: Teilnehmerin will Endwert festlegen
- **WHEN** eine Teilnehmerin ohne Moderatorrolle einen Endwert festlegen will
- **THEN** lehnt das System das ab
