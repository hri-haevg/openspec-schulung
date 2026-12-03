# Pre-Work-Mail (Vorlage)

**Betreff:** Workshop „Spec-Driven Development“ am <DATUM> – bitte bis zum Vortag vorbereiten (ca. 20 Minuten)

Hallo zusammen,

am <DATUM> von 09:00 bis 17:30 bauen wir gemeinsam eine Funktion entlang des ganzen Software-Lebenszyklus – spec-getrieben, mit GitHub Copilot und OpenSpec. Damit wir vor Ort direkt loslegen können, bitte vorab:

1. **Eigenes Workshop-Repo anlegen:** Ihr bekommt von GitHub eine Einladung zum Template-Repo. Bitte annehmen und daraus ein eigenes Repo anlegen – Schritt für Schritt: <LINK ZU workshop/prework/repo-zugang.md>. Den Zugriff aufs Template entferne ich danach wieder; euer eigenes Repo bleibt.
2. **GitHub-Account mit Copilot-Lizenz** (mindestens Copilot Business). Unter https://github.com/settings/copilot prüfen, dass Copilot aktiv ist.
3. **Installieren:**
   - Git
   - Node.js 24 LTS (mindestens 22.20): https://nodejs.org
   - Visual Studio Code (aktuelle Version) mit der Erweiterung **GitHub Copilot Chat**, dort mit dem GitHub-Account anmelden
   - Docker Desktop oder eine andere Docker-Engine (ab Phase 6)
   - Empfohlen: GitHub CLI (`gh`), danach `gh auth login`
   - Optional, für alle, die lieber im Terminal arbeiten: GitHub Copilot CLI (`npm install -g @github/copilot`, danach `copilot login`)
4. **Setup-Check ausführen:**
   - macOS/Linux: `bash check-setup.sh`
   - Windows (PowerShell): `powershell -ExecutionPolicy Bypass -File check-setup.ps1`

   Beide Skripte hängen an dieser Mail. Bitte bei `✗` selbst beheben oder mir die Ausgabe schicken.

**Plan B:** Wer lokal nicht installieren darf, nutzt einen GitHub Codespace im eigenen Repo. Dafür reicht ein Browser; der Codespace bringt alles mit.

Bis <DATUM>!
<TRAINER>
