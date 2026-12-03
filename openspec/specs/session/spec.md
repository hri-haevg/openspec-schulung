# session Specification

## Purpose

Eine Session ist der gemeinsame Raum, in dem ein Team ohne Benutzerkonto Stories schätzt. Die Capability regelt Anlegen, Beitreten, Identität, Online-Status und Lebensdauer.

## Requirements

### Requirement: Session anlegen
Das System MUST einer Person erlauben, eine Session mit Namen, Anzeigenamen und Kartensatz anzulegen. Die Person wird Moderator der Session und erhält einen Einladungslink.

#### Scenario: Session mit Standard-Kartensatz
- **WHEN** eine Person eine Session „Sprint 42“ ohne Angabe eines Kartensatzes anlegt
- **THEN** hat die Session den Kartensatz Fibonacci
- **AND** die Person ist Moderator der Session
- **AND** sie erhält einen Einladungslink zur Session

#### Scenario: Session mit T-Shirt-Größen
- **WHEN** eine Person eine Session mit dem Kartensatz T-Shirt anlegt
- **THEN** enthält der Kartensatz XS, S, M, L, XL, ? und Kaffee

### Requirement: Kartensätze
Das System SHALL genau zwei Kartensätze anbieten (R1): Fibonacci mit 0, 1, 2, 3, 5, 8, 13, 21, ? und Kaffee sowie T-Shirt mit XS, S, M, L, XL, ? und Kaffee.

#### Scenario: Fibonacci-Karten
- **WHEN** eine Session mit Fibonacci angelegt wird
- **THEN** stehen die Karten 0, 1, 2, 3, 5, 8, 13, 21, ? und Kaffee in dieser Reihenfolge zur Wahl

### Requirement: Session beitreten
Das System MUST Teilnehmenden erlauben, per Einladungslink mit einem Anzeigenamen beizutreten, ohne sich zu registrieren. Der Name ist Pflicht, 1 bis 30 Zeichen lang und in der Session eindeutig, unabhängig von Groß- und Kleinschreibung.

#### Scenario: Erfolgreicher Beitritt
- **WHEN** eine Person den Einladungslink öffnet und den Namen „Anna“ eingibt
- **THEN** ist Anna Teilnehmerin der Session
- **AND** alle Teilnehmenden sehen Anna in der Teilnehmerliste

#### Scenario: Name bereits vergeben
- **GIVEN** in der Session gibt es bereits „Anna“
- **WHEN** eine weitere Person mit dem Namen „anna“ beitreten will
- **THEN** lehnt das System den Beitritt mit einem Hinweis auf den vergebenen Namen ab

#### Scenario: Name zu lang
- **WHEN** eine Person mit einem Namen aus 31 Zeichen beitreten will
- **THEN** lehnt das System den Beitritt ab

#### Scenario: Session voll
- **GIVEN** in der Session sind bereits 20 Teilnehmende
- **WHEN** eine weitere Person beitreten will
- **THEN** lehnt das System den Beitritt ab

### Requirement: Wiedererkennung nach dem Neuladen
Das System MUST Teilnehmende nach einem Neuladen der Seite im selben Browser als dieselbe Person wiedererkennen.

#### Scenario: Seite neu laden
- **GIVEN** Anna ist der Session beigetreten
- **WHEN** Anna die Seite neu lädt
- **THEN** ist sie ohne erneute Namenseingabe wieder dieselbe Teilnehmerin

### Requirement: Moderatorrolle
Das System MUST die Moderatorrolle an den Browser des Erstellers binden (R10) und Moderatoraktionen serverseitig prüfen. Eine Übergabe der Rolle gibt es nicht.

#### Scenario: Teilnehmer versucht eine Moderatoraktion
- **WHEN** eine Teilnehmerin ohne Moderatorrolle eine Moderatoraktion sendet
- **THEN** lehnt der Server die Aktion ab
- **AND** der Zustand der Session bleibt unverändert

### Requirement: Online-Status
Das System SHALL allen Teilnehmenden anzeigen, wer online ist. Wer die Verbindung verliert, bleibt Teilnehmer und wird als offline markiert (R8).

#### Scenario: Verbindung getrennt
- **WHEN** Anna ihren Browser schließt
- **THEN** sehen alle anderen Anna als offline
- **AND** Anna bleibt in der Teilnehmerliste

### Requirement: Nicht erratbare Session-IDs
Das System MUST Session-IDs und Teilnehmer-Tokens mit mindestens 128 Bit Zufall erzeugen.

#### Scenario: Neue Session
- **WHEN** eine Session angelegt wird
- **THEN** enthält der Einladungslink eine zufällige ID mit mindestens 128 Bit

### Requirement: Löschen nach Inaktivität
Das System MUST Sessions ohne Aktivität nach 24 Stunden löschen (R11). Wer eine gelöschte Session öffnet, erhält einen klaren Hinweis.

#### Scenario: Session läuft ab
- **GIVEN** in einer Session gab es 24 Stunden lang keine Aktivität
- **WHEN** der Aufräumjob läuft
- **THEN** ist die Session gelöscht

#### Scenario: Gelöschte Session öffnen
- **WHEN** eine Person den Link einer gelöschten Session öffnet
- **THEN** zeigt das System „Session nicht gefunden“ und bietet an, eine neue Session anzulegen

### Requirement: Als Beobachter beitreten
Das System MUST beim Beitreten die Wahl erlauben, nur zuzuschauen. Beobachter sehen die Session wie alle anderen, werden in der Teilnehmerliste als Beobachter gekennzeichnet und können keine Karte wählen.

#### Scenario: Beitritt als Beobachter
- **WHEN** Olga mit „Nur zuschauen“ beitritt
- **THEN** sehen alle Olga als Beobachterin in der Teilnehmerliste

#### Scenario: Beobachter will schätzen
- **GIVEN** Olga ist Beobachterin und eine Runde läuft
- **WHEN** Olga eine Karte senden will
- **THEN** lehnt das System die Karte ab
