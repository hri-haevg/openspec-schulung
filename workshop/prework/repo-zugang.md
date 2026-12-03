# Eigenes Workshop-Repo anlegen

Das Workshop-Material liegt in einem privaten Template-Repo. Du bekommst dafür eine Einladung, legst dir daraus **ein eigenes Repo** an und arbeitest im Workshop nur noch dort. Danach wird die Einladung zum Template wieder entfernt – du brauchst sie nur für diesen einen Schritt.

**Bitte bis zum Vortag erledigen.** Dauer: etwa 10 Minuten, plus ein paar Minuten für den ersten Codespace-Start.

## 1. Einladung annehmen

Du bekommst eine E-Mail von GitHub („… invited you to collaborate on …“). Einladung annehmen – oder unter https://github.com/notifications bzw. direkt auf der Repo-Seite.

Die Einladung gilt sieben Tage. Abgelaufen? Kurz beim Trainer melden.

## 2. Eigenes Repo aus dem Template anlegen

1. Auf der Seite des Template-Repos **Use this template → Create a new repository** wählen.
2. **Owner:** dein eigener GitHub-Account.
3. **Repository name:** z. B. `velocity-royale`.
4. **Private** wählen.
5. **Include all branches** anhaken – wichtig: Ohne diesen Haken fehlen die Stände der einzelnen Phasen.
6. **Create repository**.

Bitte **nicht forken** (in Forks sind GitHub Actions standardmäßig aus) und **nichts in das Template-Repo pushen** – es ist die gemeinsame Vorlage für alle.

## 3. Prüfen, dass alles da ist

Im eigenen Repo unter **Branches** (bzw. `…/branches/all`) müssen die Branches `workshop/copilot-openspec/00-setup` bis `07-operations` und `workshop/copilot-openspec/demo/…` auftauchen.

## 4. Umgebung prüfen

Entweder lokal:

```bash
git clone <url-deines-repos> velocity-royale
cd velocity-royale
git switch -c my-work origin/workshop/copilot-openspec/00-setup
npm ci
npm run doctor
```

oder im Codespace: im **eigenen** Repo **Code → Codespaces → ⋯ → New with options**, Branch `workshop/copilot-openspec/00-setup`, Maschinentyp 2-core. Der erste Start dauert einige Minuten. Danach im Terminal:

```bash
bash .devcontainer/ensure-workshop-branches.sh   # erwartet: „Alle Workshop-Branches vorhanden“
npm run doctor
```

Der Codespace läuft über dein persönliches Codespaces-Kontingent; ein Workshop-Tag mit einem 2-core-Codespace passt bequem hinein. Nach dem Prüfen den Codespace **stoppen** (github.com/codespaces), damit keine Stunden verloren gehen.

Den ausführlichen Setup-Check (`check-setup.sh` / `check-setup.ps1`) und alles Weitere beschreibt die Einladungsmail.

## 5. Fertig – Rückmeldung

Kurz dem Trainer Bescheid geben, dass dein Repo steht. Danach wirst du als Collaborator aus dem Template entfernt; dein eigenes Repo und alle Branches darin bleiben dir erhalten.

## Wenn etwas schiefgeht

| Problem                              | Lösung                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| „Use this template“ fehlt oder 404   | Einladung noch nicht angenommen – Schritt 1                                                                                                                                                                                                                                                  |
| Im eigenen Repo nur ein Branch       | „Include all branches“ vergessen. Repo löschen und mit Haken neu anlegen. Alternativ im **lokalen** Klon `bash .devcontainer/ensure-workshop-branches.sh` ausführen, solange du noch Zugriff aufs Template hast – im Codespace klappt das nicht, er darf nur auf dein eigenes Repo zugreifen |
| Codespace lässt sich nicht erstellen | Codespaces-Kontingent im eigenen Account prüfen (Settings → Billing), sonst lokal arbeiten                                                                                                                                                                                                   |
