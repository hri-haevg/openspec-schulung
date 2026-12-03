#!/usr/bin/env bash
# Prüft jeden Schritt-Branch eines Tracks in einem eigenen Worktree:
# npm ci, npm run verify (Lint, Format, Typecheck, Tests, Specs, Build) und optional E2E.
# Aufruf: workshop/scripts/verify-steps.sh <track> [--e2e] [schritt ...]
set -euo pipefail

track=${1:?Track fehlt, z. B. copilot-openspec}
shift
e2e=false
if [ "${1:-}" = "--e2e" ]; then e2e=true; shift; fi
steps=("$@")
[ ${#steps[@]} -gt 0 ] || steps=(00-setup 01-product-vision 02-requirements 03-implementation 04-review-qa 05-integration 06-release 07-operations)

root=$(git rev-parse --show-toplevel)
work=$(mktemp -d)
trap 'git -C "$root" worktree prune; rm -rf "$work"' EXIT

failed=()
for step in "${steps[@]}"; do
  ref="workshop/$track/$step"
  if ! git -C "$root" rev-parse --verify --quiet "$ref" >/dev/null; then
    ref="origin/$ref"
    git -C "$root" rev-parse --verify --quiet "$ref" >/dev/null || { echo "⏭  $step: Branch fehlt"; continue; }
  fi
  dir="$work/$step"
  git -C "$root" worktree add --quiet --detach "$dir" "$ref"
  echo "▶ $step ($ref)"
  if (cd "$dir" && npm ci --silent && npm run --silent verify && { ! $e2e || npm run --silent test:e2e; }) >"$work/$step.log" 2>&1; then
    echo "✓ $step"
  else
    echo "✗ $step – Log: $work/$step.log (letzte Zeilen:)"
    tail -20 "$work/$step.log"
    failed+=("$step")
  fi
  git -C "$root" worktree remove --force "$dir"
done

if [ ${#failed[@]} -gt 0 ]; then
  trap - EXIT
  echo "Fehlgeschlagen: ${failed[*]} (Logs in $work)"
  exit 1
fi
echo "Alle Schritte grün."
