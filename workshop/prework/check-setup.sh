#!/usr/bin/env bash
# Setup-Check für den Workshop "Spec-Driven Development" (Track: GitHub Copilot + OpenSpec).
# Prüft nur, ändert nichts. Aufruf: bash check-setup.sh
set -u

fail=0
ok()   { printf '\033[32m✓\033[0m %-22s %s\n' "$1" "$2"; }
warn() { printf '\033[33m!\033[0m %-22s %s\n' "$1" "$2"; }
bad()  { printf '\033[31m✗\033[0m %-22s %s\n' "$1" "$2"; fail=$((fail + 1)); }

# Git
if command -v git >/dev/null; then
  ok "Git" "$(git --version | awk '{print $3}')"
  if [ -n "$(git config --global user.name)" ] && [ -n "$(git config --global user.email)" ]; then
    ok "Git-Identität" "$(git config --global user.name)"
  else
    bad "Git-Identität" "git config --global user.name/user.email setzen"
  fi
else
  bad "Git" "nicht installiert"
fi

# Node.js >= 22.20
if command -v node >/dev/null; then
  v=$(node -p 'process.versions.node')
  major=${v%%.*}; rest=${v#*.}; minor=${rest%%.*}
  if [ "$major" -gt 22 ] || { [ "$major" -eq 22 ] && [ "$minor" -ge 20 ]; }; then
    ok "Node.js" "v$v"
  else
    bad "Node.js" "v$v – benötigt >= 22.20 (empfohlen 24 LTS)"
  fi
else
  bad "Node.js" "nicht installiert (empfohlen 24 LTS)"
fi
command -v npm >/dev/null && ok "npm" "$(npm -v)" || bad "npm" "nicht installiert"

# Netzwerk
if command -v npm >/dev/null && npm view @fission-ai/openspec@2.2.0 version >/dev/null 2>&1; then
  ok "npm-Registry" "erreichbar, OpenSpec 2.2.0 verfügbar"
else
  bad "npm-Registry" "nicht erreichbar (Proxy? npm config get registry)"
fi
if command -v git >/dev/null && git ls-remote https://github.com/microsoft/vscode.git HEAD >/dev/null 2>&1; then
  ok "GitHub" "erreichbar"
else
  bad "GitHub" "nicht erreichbar"
fi

# VS Code + Copilot
# macOS: 'code' ist oft nicht im PATH, die App aber installiert
code_bin=$(command -v code 2>/dev/null || true)
mac_code="/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"
[ -z "$code_bin" ] && [ -x "$mac_code" ] && code_bin="$mac_code"
if [ -n "$code_bin" ]; then
  # Seit VS Code 1.10x ist Copilot Chat eingebaut und fehlt in --list-extensions
  code_dir=$(dirname "$(readlink -f "$code_bin" 2>/dev/null || echo "$code_bin")")
  if "$code_bin" --list-extensions 2>/dev/null | grep -qi '^github.copilot-chat$' \
     || [ -f "$code_dir/../extensions/copilot/package.json" ] \
     || [ -f "$code_dir/../resources/app/extensions/copilot/package.json" ]; then
    ok "VS Code + Copilot" "Copilot Chat installiert"
  else
    bad "VS Code + Copilot" "Erweiterung GitHub Copilot Chat fehlt"
  fi
else
  warn "VS Code" "'code' nicht im PATH – Installation und Copilot Chat bitte manuell prüfen"
fi

# Docker
if command -v docker >/dev/null && docker info >/dev/null 2>&1; then
  ok "Docker" "Engine läuft"
else
  warn "Docker" "nicht installiert oder nicht gestartet – wird ab Phase 6 gebraucht"
fi

# GitHub CLI
if command -v gh >/dev/null; then
  gh auth status >/dev/null 2>&1 && ok "GitHub CLI" "angemeldet" || warn "GitHub CLI" "installiert, aber nicht angemeldet: gh auth login"
else
  warn "GitHub CLI" "nicht installiert (empfohlen)"
fi

# GitHub Copilot CLI (optional)
if command -v copilot >/dev/null; then
  ok "Copilot CLI (optional)" "$(copilot version 2>/dev/null | head -1)"
else
  warn "Copilot CLI (optional)" "nicht installiert – nur für die Arbeit im Terminal"
fi

echo
if [ "$fail" -gt 0 ]; then
  echo "$fail Problem(e). Bitte beheben oder die Ausgabe an den Trainer schicken."
  exit 1
fi
echo "Alles bereit. Copilot-Lizenz bitte unter https://github.com/settings/copilot prüfen."
