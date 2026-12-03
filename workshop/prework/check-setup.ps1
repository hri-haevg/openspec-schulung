# Setup-Check für den Workshop "Spec-Driven Development" (Track: GitHub Copilot + OpenSpec).
# Prüft nur, ändert nichts. Aufruf: powershell -ExecutionPolicy Bypass -File check-setup.ps1
$fail = 0
function Ok($n, $d)   { Write-Host ("[OK]   {0,-22} {1}" -f $n, $d) -ForegroundColor Green }
function Warn($n, $d) { Write-Host ("[WARN] {0,-22} {1}" -f $n, $d) -ForegroundColor Yellow }
function Bad($n, $d)  { Write-Host ("[FAIL] {0,-22} {1}" -f $n, $d) -ForegroundColor Red; $script:fail++ }
function Has($cmd)    { $null -ne (Get-Command $cmd -ErrorAction SilentlyContinue) }

if (Has git) {
  Ok "Git" (git --version)
  if ((git config --global user.name) -and (git config --global user.email)) { Ok "Git-Identität" (git config --global user.name) }
  else { Bad "Git-Identität" "git config --global user.name/user.email setzen" }
} else { Bad "Git" "nicht installiert" }

if (Has node) {
  $v = [version](node -p "process.versions.node")
  if ($v -ge [version]"22.20.0") { Ok "Node.js" "v$v" } else { Bad "Node.js" "v$v - benötigt >= 22.20 (empfohlen 24 LTS)" }
} else { Bad "Node.js" "nicht installiert (empfohlen 24 LTS)" }
if (Has npm) { Ok "npm" (npm -v) } else { Bad "npm" "nicht installiert" }

if ((Has npm) -and (npm view "@fission-ai/openspec@2.2.0" version 2>$null)) { Ok "npm-Registry" "erreichbar, OpenSpec 2.2.0 verfügbar" }
else { Bad "npm-Registry" "nicht erreichbar (Proxy? npm config get registry)" }
if ((Has git) -and (git ls-remote https://github.com/microsoft/vscode.git HEAD 2>$null)) { Ok "GitHub" "erreichbar" }
else { Bad "GitHub" "nicht erreichbar" }

if (Has code) {
  # Seit VS Code 1.10x ist Copilot Chat eingebaut und fehlt in --list-extensions
  $codeRoot = Split-Path (Split-Path (Get-Command code).Source)
  $builtin = (Test-Path "$codeRoot\resources\app\extensions\copilot\package.json") -or
             (Test-Path "$codeRoot\*\resources\app\extensions\copilot\package.json")
  if (((code --list-extensions) -contains "GitHub.copilot-chat") -or $builtin) { Ok "VS Code + Copilot" "Copilot Chat installiert" }
  else { Bad "VS Code + Copilot" "Erweiterung GitHub Copilot Chat fehlt" }
} else { Warn "VS Code" "'code' nicht im PATH - Installation und Copilot Chat bitte manuell prüfen" }

if ((Has docker) -and (docker info 2>$null)) { Ok "Docker" "Engine läuft" }
else { Warn "Docker" "nicht installiert oder nicht gestartet - wird ab Phase 6 gebraucht" }

if (Has gh) {
  gh auth status *> $null
  if ($LASTEXITCODE -eq 0) { Ok "GitHub CLI" "angemeldet" } else { Warn "GitHub CLI" "installiert, aber nicht angemeldet: gh auth login" }
} else { Warn "GitHub CLI" "nicht installiert (empfohlen)" }

if (Has copilot) { Ok "Copilot CLI (optional)" ((copilot version) | Select-Object -First 1) }
else { Warn "Copilot CLI (optional)" "nicht installiert - nur für die Arbeit im Terminal" }

Write-Host ""
if ($fail -gt 0) { Write-Host "$fail Problem(e). Bitte beheben oder die Ausgabe an den Trainer schicken."; exit 1 }
Write-Host "Alles bereit. Copilot-Lizenz bitte unter https://github.com/settings/copilot prüfen."
