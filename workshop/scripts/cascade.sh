#!/usr/bin/env bash
# Überträgt einen Fix aus einem Schritt-Branch in alle folgenden Schritte (Merge, kein Rebase).
# Aufruf: workshop/scripts/cascade.sh <track> <ab-schritt>
#   z. B.  workshop/scripts/cascade.sh copilot-openspec 02-requirements
# Danach prüfen (verify-steps.sh) und pushen: git push origin 'refs/heads/workshop/<track>/*'
set -euo pipefail

track=${1:?Track fehlt, z. B. copilot-openspec}
from=${2:?Start-Schritt fehlt, z. B. 02-requirements}
steps=(00-setup 01-product-vision 02-requirements 03-implementation 04-review-qa 05-integration 06-release 07-operations)

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Arbeitsverzeichnis nicht sauber – bitte erst committen oder stashen." >&2
  exit 1
fi
start_branch=$(git rev-parse --abbrev-ref HEAD)

prev=""
started=false
for step in "${steps[@]}"; do
  branch="workshop/$track/$step"
  if [ "$step" = "$from" ]; then started=true; prev=$branch; continue; fi
  $started || continue
  if ! git rev-parse --verify --quiet "$branch" >/dev/null; then
    echo "Branch $branch existiert (noch) nicht – Kette endet hier."
    break
  fi
  echo "→ $prev  ⇒  $branch"
  git switch --quiet "$branch"
  if ! git merge --no-edit "$prev"; then
    echo "Konflikt in $branch. Auflösen, committen und das Skript ab $step erneut starten." >&2
    exit 1
  fi
  prev=$branch
done

git switch --quiet "$start_branch"
$started || { echo "Schritt $from unbekannt." >&2; exit 1; }
echo "Fertig. Jetzt: workshop/scripts/verify-steps.sh $track"
