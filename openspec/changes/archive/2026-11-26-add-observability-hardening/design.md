## Context

Fastify bringt Pino für strukturierte JSON-Logs mit. Eine Instanz, Zustand im Arbeitsspeicher (AE-3, AE-4).

## Decisions

- **Metriken ohne zusätzliche Abhängigkeit** im Prometheus-Textformat: drei Gauges und ein Zähler nach Befehlstyp und Ergebnis. Ist `METRICS_TOKEN` gesetzt, verlangt `/metrics` `Authorization: Bearer <token>`.
- **Rate Limit je Verbindung** als festes Fenster von einer Sekunde mit höchstens 20 Nachrichten; Überzählige werden mit `RATE_LIMITED` abgelehnt, die Verbindung bleibt offen. Die Zeit kommt aus der injizierten Uhr, damit Tests deterministisch sind.
- **Limit für neue Sessions:** 10 pro Minute und IP-Adresse, Antwort 429.
- **Logs nur mit pseudonymen IDs:** Session-ID und Teilnehmer-ID ja; Namen, Tokens und Kartenwerte nie. Ein Test prüft den Logstrom.
- **Sicherheits-Header** per `onSend`-Hook statt zusätzlichem Plugin: CSP erlaubt nur eigene Skripte, Styles und WebSocket zum eigenen Host.

## Risks / Trade-offs

- CodeQL braucht in privaten Repos GitHub Code Security; ohne Lizenz bleibt der Workflow wirkungslos. Dependabot und `npm audit` funktionieren immer.
- Das Session-Limit pro IP trifft Teams hinter einem gemeinsamen NAT; 10 pro Minute ist großzügig genug.
