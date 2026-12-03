#!/usr/bin/env bash
# Stellt sicher, dass alle Workshop-Branches im Codespace verfügbar sind.
#
# Läuft automatisch im postCreateCommand und kann jederzeit erneut gestartet werden:
#   bash .devcontainer/ensure-workshop-branches.sh
#
# 1. Holt alle Branches und Tags von origin (Codespaces klont oft nur den aktuellen Branch,
#    teils als Shallow Clone).
# 2. Fehlen danach Workshop-Branches – etwa weil das eigene Repo aus dem Template ohne
#    "Include all branches" erzeugt wurde –, holt es sie aus dem Workshop-Repo
#    (WORKSHOP_UPSTREAM_REPO) und pusht sie ins eigene Repo. Klappt der Push nicht,
#    stehen sie trotzdem lokal unter origin/… bereit. Das braucht Lesezugriff aufs
#    Workshop-Repo – lokal mit eigenen Zugangsdaten; im Codespace nur, wenn origin
#    selbst das Workshop-Repo ist (der Codespace bekommt keine Rechte auf andere Repos).
#
# Bricht nie mit Fehler ab, damit der Codespace in jedem Fall startet.

set -u

TRACK=${WORKSHOP_TRACK:-copilot-openspec}
UPSTREAM_REPO=${WORKSHOP_UPSTREAM_REPO:-CI-Till-Krempel/velocity-royale}
UPSTREAM_URL=${WORKSHOP_UPSTREAM_URL:-https://github.com/$UPSTREAM_REPO.git}
PREFIX="workshop/$TRACK"
BRANCHES="00-setup 01-product-vision 02-requirements 03-implementation 04-review-qa
05-integration 06-release 07-operations demo/integration-a demo/integration-b
demo/integration-resolved"
TMP_NS="refs/workshop-upstream"

log() { echo "[workshop-branches] $*"; }

git rev-parse --git-dir >/dev/null 2>&1 || { log "Kein Git-Repository – übersprungen."; exit 0; }

has_origin=false
git remote get-url origin >/dev/null 2>&1 && has_origin=true

# --- 1. Alles von origin holen -----------------------------------------------------------
if $has_origin; then
  git config remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'
  if [ "$(git rev-parse --is-shallow-repository)" = true ]; then
    git fetch --quiet --unshallow --tags origin || git fetch --quiet --tags origin
  else
    git fetch --quiet --tags origin
  fi || log "Warnung: git fetch origin fehlgeschlagen."
fi

# --- 2. Fehlende Workshop-Branches ermitteln ---------------------------------------------
present() {
  git show-ref --verify --quiet "refs/remotes/origin/$PREFIX/$1" ||
    git show-ref --verify --quiet "refs/heads/$PREFIX/$1"
}

missing=""
for b in $BRANCHES; do
  present "$b" || missing="$missing $b"
done

if [ -z "$missing" ]; then
  log "Alle Workshop-Branches vorhanden ($PREFIX/*)."
  exit 0
fi

log "Fehlende Branches:$missing"

if $has_origin; then
  origin_url=$(git remote get-url origin)
  case "$origin_url" in
    *"$UPSTREAM_REPO"|*"$UPSTREAM_REPO.git"|"$UPSTREAM_URL")
      log "Warnung: origin ist bereits das Workshop-Repo, dort fehlen die Branches ebenfalls."
      exit 0
      ;;
  esac
fi

# --- 3. Aus dem Workshop-Repo holen -----------------------------------------------------
log "Hole sie aus $UPSTREAM_URL …"
refspecs=""
for b in $missing; do
  refspecs="$refspecs +refs/heads/$PREFIX/$b:$TMP_NS/$PREFIX/$b"
done
# shellcheck disable=SC2086 # refspecs bewusst per Wortaufteilung
if ! GIT_TERMINAL_PROMPT=0 git fetch --quiet --no-tags "$UPSTREAM_URL" $refspecs; then
  log "Warnung: Workshop-Repo $UPSTREAM_REPO nicht erreichbar."
  log "Im Codespace ist das normal: Er darf nur auf dein eigenes Repo zugreifen."
  log "Lösung: eigenes Repo neu aus dem Template anlegen, mit \"Include all branches\"."
  log "Oder in einem lokalen Klon (mit Zugriff aufs Template) erneut starten:"
  log "  bash .devcontainer/ensure-workshop-branches.sh"
  exit 0
fi

pushed=0 local_only=0 not_found=""
for b in $missing; do
  src="$TMP_NS/$PREFIX/$b"
  if ! git show-ref --verify --quiet "$src"; then
    not_found="$not_found $b"
    continue
  fi
  if $has_origin && git push --quiet origin "$src:refs/heads/$PREFIX/$b" 2>/dev/null; then
    git update-ref "refs/remotes/origin/$PREFIX/$b" "$src"
    pushed=$((pushed + 1))
  elif $has_origin; then
    # Push abgelehnt (z. B. fehlende Rechte für Workflow-Dateien): lokal unter origin/… ablegen,
    # damit "git switch -C my-work origin/$PREFIX/<phase>" trotzdem funktioniert.
    git update-ref "refs/remotes/origin/$PREFIX/$b" "$src"
    local_only=$((local_only + 1))
  else
    git show-ref --verify --quiet "refs/heads/$PREFIX/$b" || git branch --quiet "$PREFIX/$b" "$src"
    local_only=$((local_only + 1))
  fi
  git update-ref -d "$src"
done

[ "$pushed" -gt 0 ] && log "$pushed Branch(es) ins eigene Repo gepusht."
if [ "$local_only" -gt 0 ]; then
  if $has_origin; then
    log "$local_only Branch(es) nur lokal unter origin/$PREFIX/… abgelegt (Push nicht möglich)."
  else
    log "$local_only Branch(es) lokal als $PREFIX/… angelegt (kein origin konfiguriert)."
  fi
fi
[ -n "$not_found" ] && log "Warnung: Im Workshop-Repo nicht gefunden:$not_found"
exit 0
