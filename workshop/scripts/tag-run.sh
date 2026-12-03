#!/usr/bin/env bash
# Friert den Stand aller Schritt-Branches eines Tracks für einen Workshop-Termin als Tags ein.
# Die Branches bleiben veränderbar; die Tags dokumentieren, was die Teilnehmenden an dem Tag bekamen.
# Aufruf: workshop/scripts/tag-run.sh <track> <datum JJJJ-MM-TT> [--push]
set -euo pipefail

track=${1:?Track fehlt, z. B. copilot-openspec}
date=${2:?Datum fehlt, z. B. 2026-12-10}
push=${3:-}

tags=()
for ref in $(git for-each-ref --format='%(refname:short)' "refs/heads/workshop/$track/"); do
  step=${ref#workshop/$track/}
  tag="run/$date/$track/$step"
  git tag -a "$tag" "$ref" -m "Workshop $date, Track $track, Stand $step"
  tags+=("$tag")
  echo "✓ $tag → $(git rev-parse --short "$ref")"
done
guide="run/$date/guide"
git tag -a "$guide" workshop/guide -m "Workshop $date, Material"
tags+=("$guide")
echo "✓ $guide"

if [ "$push" = "--push" ]; then
  git push origin "${tags[@]}"
else
  echo "Zum Veröffentlichen: git push origin ${tags[*]}"
fi
