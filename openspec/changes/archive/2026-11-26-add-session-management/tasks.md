## 1. Domänenkern

- [x] 1.1 Modell `Session`/`Participant`, Kartensätze nach R1
- [x] 1.2 `createSession`, `join`, `setOnline`, `isExpired` mit Tests

## 2. Server

- [x] 2.1 `POST /api/sessions` mit Zod-Validierung
- [x] 2.2 WebSocket-Beitritt mit Name oder Token, Online-Status
- [x] 2.3 Stündlicher Aufräumjob für inaktive Sessions

## 3. Web

- [x] 3.1 Formular „Neue Session“ mit Kartensatz-Auswahl
- [x] 3.2 Beitreten per Link, Token im `localStorage`
- [x] 3.3 Teilnehmerliste mit Online-Status
