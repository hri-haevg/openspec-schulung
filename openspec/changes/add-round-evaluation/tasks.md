## 1. Auswertung im Domänenkern

- [ ] 1.1 Tests für Verteilung, nicht auswertbare Karten und Kaffee-Anzahl (R2)
- [ ] 1.2 Tests für Median über Kartenposition bei ungerader und gerader Anzahl sowie T-Shirt-Größen (R4)
- [ ] 1.3 Tests für Konsens, knappen Konsens und keinen Konsens (R6)
- [ ] 1.4 Tests für Ausreißer mit Namen, auch bei mehreren Personen pro Extremwert (R7)
- [ ] 1.5 Tests für den Vorschlag und den Fall ohne auswertbare Karte (R5)
- [ ] 1.6 Auswertungsfunktion umsetzen, bis alle Tests grün sind

## 2. Neu schätzen und Endwert im Domänenkern

- [ ] 2.1 Tests für Neu schätzen: Karten gelöscht, Story wieder in Schätzung, nur nach dem Aufdecken, nur Moderator (R9)
- [ ] 2.2 Tests für Endwert: nur auswertbare Karte des Satzes, Story geschätzt, Runde beendet, nur Moderator (PE-1)
- [ ] 2.3 Befehle und Zod-Schemas umsetzen
- [ ] 2.4 Snapshot um die Auswertung erweitern, nur bei aufgedeckter Runde; Test, dass sie vorher fehlt

## 3. Server

- [ ] 3.1 Servertest: Teilnehmer darf weder neu schätzen noch Endwert festlegen
- [ ] 3.2 Servertest: Ablauf Aufdecken → Neu schätzen → Aufdecken → Endwert über WebSocket

## 4. Web

- [ ] 4.1 Auswertungsanzeige: Verteilung, Median, Spanne, Konsens, Ausreißer mit Namen, Kaffee-Anzahl
- [ ] 4.2 Moderator: „Neu schätzen“ und „Endwert festlegen“ mit Vorbelegung durch den Vorschlag
- [ ] 4.3 Story-Liste zeigt den Endwert geschätzter Stories

## 5. Ende zu Ende

- [ ] 5.1 Playwright-Test erweitern: aufdecken, Auswertung prüfen, Endwert festlegen, Story ist geschätzt
