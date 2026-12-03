# stories Specification

## Purpose

Der Story-Backlog enthält die Stories, die ein Team in einer Session schätzt. Der Moderator pflegt ihn, alle sehen Reihenfolge und Status.

## Requirements

### Requirement: Stories anlegen
Das System MUST dem Moderator erlauben, Stories mit Titel und optionalem Link anzulegen. Neue Stories haben den Status offen und stehen am Ende der Liste.

#### Scenario: Story mit Link
- **WHEN** der Moderator die Story „Login“ mit dem Link `https://example.com/1` anlegt
- **THEN** sehen alle die Story „Login“ mit Link und dem Status offen am Ende der Liste

#### Scenario: Teilnehmer legt Story an
- **WHEN** eine Teilnehmerin ohne Moderatorrolle eine Story anlegen will
- **THEN** lehnt das System das ab

### Requirement: Stories sortieren
Das System MUST dem Moderator erlauben, die Reihenfolge der Stories zu ändern. Die neue Reihenfolge muss jede Story genau einmal enthalten.

#### Scenario: Story nach oben schieben
- **GIVEN** die Stories „Login“ und „Logout“ in dieser Reihenfolge
- **WHEN** der Moderator „Logout“ nach oben schiebt
- **THEN** sehen alle „Logout“ vor „Login“

#### Scenario: Unvollständige Reihenfolge
- **WHEN** eine neue Reihenfolge eine Story auslässt oder doppelt enthält
- **THEN** lehnt das System die Änderung ab

### Requirement: Stories löschen
Das System MUST dem Moderator erlauben, Stories zu löschen, außer der Story der laufenden Runde.

#### Scenario: Offene Story löschen
- **WHEN** der Moderator eine offene Story löscht
- **THEN** verschwindet sie für alle aus der Liste

#### Scenario: Story in Schätzung löschen
- **GIVEN** für die Story „Login“ läuft eine Runde
- **WHEN** der Moderator „Login“ löschen will
- **THEN** lehnt das System das ab

### Requirement: Story-Status
Das System SHALL für jede Story einen Status führen: offen, in Schätzung, aufgedeckt oder geschätzt. Es ist immer höchstens eine Story in Schätzung oder aufgedeckt.

#### Scenario: Status sichtbar
- **WHEN** eine Runde für „Login“ läuft
- **THEN** sehen alle bei „Login“ den Status in Schätzung und bei allen anderen Stories ihren jeweiligen Status
