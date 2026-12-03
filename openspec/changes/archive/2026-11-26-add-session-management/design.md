## Context

Umsetzung von US-1 und US-2 gemäß Architekturvision (Gateway, reiner Domänenkern, In-Memory-Store).

## Decisions

- Session-IDs und Tokens: 128 Bit Zufall, base64url (nicht erratbar).
- Das Token wird im `localStorage` gehalten; das Token des Erstellers trägt die Moderatorrolle (R10).
- Online-Status ergibt sich aus offenen WebSocket-Verbindungen; mehrere Tabs derselben Person zählen als eine Person.
- Namen werden getrimmt; Eindeutigkeit ohne Beachtung der Groß-/Kleinschreibung.

## Risks / Trade-offs

- Ein Neustart des Servers beendet alle Sessions (AE-3). Die Oberfläche zeigt dann „Session nicht gefunden“.
