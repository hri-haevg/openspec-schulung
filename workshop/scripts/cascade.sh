#!/usr/bin/env bash
# Überträgt einen Fix aus einem Schritt-Branch in alle folgenden Schritte (Merge, kein Rebase).
# Erreicht die Kette 05-integration, werden auch die Demo-Branches nachgezogen:
#   05-integration → demo/integration-a, demo/integration-b; demo/integration-a → demo/integration-resolved
# Aufruf: workshop/scripts/cascade.sh <track> <ab-schritt>
#   z. B.  workshop/scripts/cascade.sh copilot-openspec 02-requirements
#   Nur die Demo-Branches nachziehen:  workshop/scripts/cascade.sh copilot-openspec demo
# Danach prüfen (verify-steps.sh) und pushen: git push origin 'refs/heads/workshop/<track>/*'
set -euo pipefail

track=${1:?Track fehlt, z. B. copilot-openspec}
from=${2:?Start-Schritt fehlt, z. B. 02-requirements}
steps=(00-setup 01-product-vision 02-requirements 03-implementation 04-review-qa 05-integration 06-release 07-operations)
# Quelle Ziel – in dieser Reihenfolge, damit integration-resolved das aktualisierte integration-a bekommt
demo_merges=(
  "05-integration demo/integration-a"
  "05-integration demo/integration-b"
  "demo/integration-a demo/integration-resolved"
)

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Arbeitsverzeichnis nicht sauber – bitte erst committen oder stashen." >&2
  exit 1
fi
start_branch=$(git rev-parse --abbrev-ref HEAD)

exists() { git rev-parse --verify --quiet "refs/heads/$1" >/dev/null; }

# merge_into <quelle> <ziel> <neustart-hinweis>
merge_into() {
  echo "→ $1  ⇒  $2"
  git switch --quiet "$2"
  if ! git merge --no-edit "$1"; then
    echo "Konflikt in $2. Auflösen, committen und das Skript mit '$3' erneut starten." >&2
    exit 1
  fi
}

prev=""
started=false
reached_integration=false
[ "$from" = demo ] && { started=true; reached_integration=true; }
for step in "${steps[@]}"; do
  [ "$from" = demo ] && break
  branch="workshop/$track/$step"
  if [ "$step" = "$from" ]; then
    started=true; prev=$branch
    [ "$step" = 05-integration ] && reached_integration=true
    continue
  fi
  $started || continue
  if ! exists "$branch"; then
    echo "Branch $branch existiert (noch) nicht – Kette endet hier."
    break
  fi
  merge_into "$prev" "$branch" "$step"
  [ "$step" = 05-integration ] && reached_integration=true
  prev=$branch
done

$started || { git switch --quiet "$start_branch"; echo "Schritt $from unbekannt." >&2; exit 1; }

if $reached_integration; then
  for pair in "${demo_merges[@]}"; do
    read -r src dst <<<"$pair"
    src="workshop/$track/$src"; dst="workshop/$track/$dst"
    if ! exists "$src" || ! exists "$dst"; then
      echo "Demo-Branch $src oder $dst fehlt lokal – übersprungen."
      continue
    fi
    merge_into "$src" "$dst" demo
  done
fi

git switch --quiet "$start_branch"
echo "Fertig. Jetzt: workshop/scripts/verify-steps.sh $track"
