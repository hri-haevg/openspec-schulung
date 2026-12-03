# PRD: Velocity Royale

## Überblick

Velocity Royale ist eine schlanke Web-App für Planning Poker: Ein Team schätzt User Stories gemeinsam im Browser, ohne Registrierung, per Einladungslink.

**Problem:** Verteilte Teams schätzen in Videocalls oft per Chat oder mit Fingern in die Kamera. Dabei beeinflussen sich die Schätzungen gegenseitig (Anchoring), und Ergebnisse gehen verloren.

**Ziel:** Alle geben ihre Schätzung verdeckt ab, aufgedeckt wird gleichzeitig. Das Ergebnis jeder Story bleibt in der Session sichtbar.

## Nutzerrollen

Es gibt zwei Rollen pro Session; ein Benutzerkonto gibt es nicht.

| Rolle | Wer | Darf zusätzlich |
| --- | --- | --- |
| Moderator | Legt die Session an (z. B. Scrum Master) | Stories anlegen, Runde starten, aufdecken, neu schätzen, Endwert festlegen |
| Teilnehmer | Tritt per Link mit Anzeigenamen bei | Schätzen, Schätzung ändern bis zum Aufdecken |

Der Moderator kann selbst mitschätzen. Ein reiner Beobachter-Modus ist eine spätere Ausbaustufe.

## User Stories (MVP)

Die Stories sind nach fachlichen Bereichen (Capabilities) gruppiert.

### Capability `session`

**US-1 Session anlegen.** Als Moderator möchte ich eine Session mit Namen und Kartensatz anlegen, damit mein Team schätzen kann.

- Nach dem Anlegen erhalte ich einen Einladungslink.
- Kartensatz wählbar: Fibonacci (Standard) oder T-Shirt-Größen.
- Ich bin automatisch Moderator der Session.

**US-2 Session beitreten.** Als Teilnehmer möchte ich per Link und Anzeigenamen beitreten, ohne mich zu registrieren.

- Der Name ist Pflicht, 1 bis 30 Zeichen, eindeutig in der Session.
- Alle sehen die Teilnehmerliste und wer online ist.
- Bei einem Neuladen der Seite bleibe ich derselbe Teilnehmer.

### Capability `stories`

**US-3 Stories verwalten.** Als Moderator möchte ich Stories mit Titel (und optional einem Link) anlegen, sortieren und löschen.

- Eine Story hat den Status offen, in Schätzung oder geschätzt.
- Es ist immer höchstens eine Story in Schätzung.

### Capability `voting`

**US-4 Runde starten.** Als Moderator möchte ich die Schätzrunde für eine Story starten.

- Alle sehen sofort, welche Story geschätzt wird.

**US-5 Verdeckt schätzen.** Als Teilnehmer möchte ich eine Karte wählen, ohne dass andere meinen Wert sehen.

- Andere sehen nur, dass ich abgestimmt habe.
- Bis zum Aufdecken kann ich meine Karte ändern oder zurückziehen.

**US-6 Aufdecken.** Als Moderator möchte ich alle Karten gleichzeitig aufdecken.

- Alle sehen danach alle Werte mit Namen.
- Nach dem Aufdecken sind keine Änderungen mehr möglich.

### Capability `result`

**US-7 Auswertung sehen.** Als Team möchten wir nach dem Aufdecken eine Auswertung sehen.

- Anzeige von Verteilung, Median, niedrigstem und höchstem Wert sowie ob Konsens besteht.
- Die Personen mit dem niedrigsten und höchsten Wert werden hervorgehoben, damit sie ihre Sicht erklären.

**US-8 Neu schätzen oder abschließen.** Als Moderator möchte ich die Runde wiederholen oder einen Endwert festlegen.

- Neu schätzen löscht alle Karten der Runde.
- Der Endwert ist eine Karte des Kartensatzes, vorbelegt mit dem Vorschlag aus den Regeln.
- Die Story ist danach geschätzt und zeigt den Endwert in der Liste.

## Fachliche Regeln

Die Regeln sind verbindlich. Jede Regel muss durch mindestens einen automatisierten Test abgedeckt sein.

| ID | Regel | Beispiel |
| --- | --- | --- |
| R1 | Kartensätze: Fibonacci = 0, 1, 2, 3, 5, 8, 13, 21, ?, Kaffee. T-Shirt = XS, S, M, L, XL, ?, Kaffee. | – |
| R2 | „?“ und „Kaffee“ zählen als abgestimmt, fließen aber nicht in die Auswertung ein. | 3, 5, ? → Auswertung über 3 und 5 |
| R3 | Aufdecken ist möglich, sobald mindestens eine Karte liegt. Haben alle Online-Teilnehmenden abgestimmt, wird der Moderator darauf hingewiesen. | – |
| R4 | Median über die Position der Karten im Satz. Bei gerader Anzahl gilt die höhere der beiden mittleren Karten. | 3, 5, 8, 13 → 8 |
| R5 | Der Vorschlag für den Endwert ist der Median nach R4. Gibt es keine auswertbare Karte, gibt es keinen Vorschlag. | nur ?, Kaffee → kein Vorschlag |
| R6 | Konsens: alle auswertbaren Karten sind gleich. Knapper Konsens: sie liegen auf zwei benachbarten Karten. | 5, 5, 8 → knapper Konsens |
| R7 | Ausreißer: niedrigster und höchster Wert werden mit Namen hervorgehoben, wenn kein Konsens besteht. | 2, 5, 13 → 2 und 13 |
| R8 | Verlässt jemand die Session während einer Runde, bleibt die Karte gültig; die Person wird als offline markiert. | – |
| R9 | Neu schätzen löscht alle Karten der aktuellen Runde. Frühere Runden werden im MVP nicht gespeichert. | – |
| R10 | Die Moderatorrolle hängt am Browser des Erstellers. Eine Übergabe gibt es im MVP nicht. | – |
| R11 | Sessions ohne Aktivität werden nach 24 Stunden gelöscht. | – |

Der Ablauf einer Story folgt einem festen Zustandsautomaten. Alle Übergänge löst der Moderator aus.

```mermaid
stateDiagram-v2
    [*] --> Offen
    Offen --> InSchaetzung: Runde starten
    InSchaetzung --> Aufgedeckt: Aufdecken (R3)
    Aufgedeckt --> InSchaetzung: Neu schätzen – alle Karten gelöscht (R9)
    Aufgedeckt --> Geschaetzt: Endwert festlegen
    Geschaetzt --> [*]

    InSchaetzung: In Schätzung (Karten änderbar)
    Aufgedeckt: Aufgedeckt (Werte sichtbar)
    Geschaetzt: Geschätzt (Endwert gesetzt)
    Offen: Offen (Story wartet)
```

Es ist immer höchstens eine Story in Schätzung oder aufgedeckt; Neu schätzen führt zurück in die laufende Runde.

## Nichtfunktionale Anforderungen

| Thema | Anforderung |
| --- | --- |
| Echtzeit | Änderungen (Beitritt, Abstimmung, Aufdecken) sind bei allen Teilnehmenden in unter 1 Sekunde sichtbar. |
| Größe | Bis zu 20 Teilnehmende pro Session, bis zu 20 gleichzeitige Sessions. |
| Geräte | Aktuelle Desktop-Browser; auf dem Smartphone bedienbar (Karten antippen). |
| Datenschutz | Keine Konten, keine E-Mail-Adressen; nur Anzeigenamen. Daten werden nach 24 Stunden gelöscht (R11). |
| Sicherheit | Session-IDs sind nicht erratbar. Moderatoraktionen werden serverseitig geprüft, nicht nur in der UI. |
| Qualität | Fachregeln mit Unit-Tests abgedeckt; ein End-to-End-Test für den Kernablauf (beitreten, schätzen, aufdecken). |
| Betrieb | Änderungen werden automatisiert gebaut, getestet und ausgerollt (Continuous Deployment). |
| Barrierefreiheit | Karten per Tastatur wählbar; Werte nicht nur über Farbe unterscheidbar. |

## Scope

Das MVP umfasst US-1 bis US-8.

**Nächste Erweiterungen:** Diese drei ändern bestehende Regeln und folgen direkt auf das MVP.

- **Rundenhistorie:** Frühere Runden einer Story bleiben sichtbar. Ändert R9.
- **Auto-Aufdecken:** Haben alle Online-Teilnehmenden abgestimmt, wird nach 3 Sekunden Countdown automatisch aufgedeckt. Ändert R3.
- **Beobachter-Rolle:** Teilnehmende ohne Karte, die nicht in „alle haben abgestimmt“ zählen.

**Spätere Ausbaustufen:** eigener Kartensatz, Moderatorrolle übergeben, Export der Ergebnisse als CSV, Import von Stories aus GitHub Issues.

**Out of Scope:** Benutzerkonten und Login, dauerhafte Speicherung über 24 Stunden hinaus, Integration in Jira oder Azure DevOps, Video oder Chat, mehrere Server-Instanzen.

## Erfolgskriterien

Das Produkt ist erfolgreich, wenn Teams damit schneller und unbeeinflusster schätzen als per Chat oder Handzeichen.

- Beitritt per Link in unter 30 Sekunden, ohne Erklärung.
- Eine Schätzrunde dauert vom Start bis zum Endwert im Median unter 3 Minuten.
- Bei 20 Teilnehmenden geht keine Karte verloren oder wird doppelt gezählt.
- Teams nutzen die App über mehrere Refinements hinweg weiter.

## Offene Fragen

- Soll der Endwert auch außerhalb des Kartensatzes frei eingegeben werden können?
- Braucht die Oberfläche neben Deutsch auch Englisch?
- Soll „Kaffee“ eine Pause signalisieren (z. B. Hinweis an den Moderator) oder nur als Enthaltung zählen?
