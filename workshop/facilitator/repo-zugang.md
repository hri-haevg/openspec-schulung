# Checkliste: Teilnehmende ins Template einladen und wieder entfernen

Das Template liegt als privates Repo in einem persönlichen Account, weil Outside Collaborators in der Org einen bezahlten Seat belegen würden. Im persönlichen Account sind Collaborators kostenlos, haben aber immer **Schreibrechte** – eine Nur-Lesen-Rolle gibt es dort nicht, und Branch Protection für private Repos setzt GitHub Pro voraus.

Deshalb: Zugriff nur für die Zeit gewähren, in der die Teilnehmenden ihr eigenes Repo aus dem Template anlegen, und den Stand vorher einfrieren, damit versehentliche Pushes auffallen und rückgängig zu machen sind.

Anleitung für die Teilnehmenden: [`../prework/repo-zugang.md`](../prework/repo-zugang.md).

```bash
REPO=CI-Till-Krempel/velocity-royale     # Template-Repo
DATE=2026-12-10                          # Workshop-Termin
```

## Eine Woche vorher

- [ ] Template-Repo ist privat und als Template markiert, Default-Branch `workshop/copilot-openspec/00-setup`:

  ```bash
  gh repo view $REPO --json visibility,isTemplate,defaultBranchRef
  ```

- [ ] Alle Branches sind identisch mit der Quelle (Org-Repo bzw. lokaler Klon):

  ```bash
  diff <(git ls-remote --heads origin | grep workshop/ | sort -k2) \
       <(git ls-remote --heads https://github.com/$REPO.git | grep workshop/ | sort -k2) && echo identisch
  ```

- [ ] Stand einfrieren – die Tags dokumentieren, was die Teilnehmenden bekommen haben, und sind die Referenz für die Kontrolle unten:

  ```bash
  workshop/scripts/tag-run.sh copilot-openspec $DATE
  git push https://github.com/$REPO.git "refs/tags/run/$DATE/*"
  ```

- [ ] GitHub-Logins der Teilnehmenden in `teilnehmende.txt` sammeln (eine Zeile je Login, Datei **nicht** committen).
- [ ] Einladungen verschicken (gelten sieben Tage):

  ```bash
  while read -r u; do gh api -X PUT "repos/$REPO/collaborators/$u" --silent && echo "eingeladen: $u"; done < teilnehmende.txt
  ```

- [ ] Pre-Work-Mail ([`../prework/mail.md`](../prework/mail.md)) mit Link auf die Anleitung `repo-zugang.md` verschicken.

## Bis zum Vortag

- [ ] Offene und angenommene Einladungen prüfen:

  ```bash
  gh api "repos/$REPO/invitations" --jq '.[] | "offen: \(.invitee.login) (bis \(.expires_at // "-"))"'
  gh api "repos/$REPO/collaborators?affiliation=direct" --jq '.[].login'
  ```

- [ ] Rückmeldungen „Repo steht“ abhaken. Wer noch nicht angenommen hat: erinnern bzw. neu einladen.

## Zugriff wieder entfernen (Vortag oder Workshop-Beginn)

- [ ] Kein Push ins Template seit dem Einfrieren – jeder Branch zeigt noch auf seinen Tag:

  ```bash
  git fetch https://github.com/$REPO.git "+refs/heads/workshop/*:refs/remotes/template/workshop/*" "+refs/tags/run/$DATE/*:refs/tags/run/$DATE/*"
  for t in $(git tag -l "run/$DATE/copilot-openspec/*"); do
    b=workshop/copilot-openspec/${t#run/$DATE/copilot-openspec/}
    [ "$(git rev-parse "$t^{commit}")" = "$(git rev-parse "template/$b")" ] || echo "GEÄNDERT: $b"
  done
  ```

  Bei einer Abweichung: `git log template/<branch>` ansehen, dann den Branch auf den Tag zurücksetzen: `git push --force https://github.com/$REPO.git "run/$DATE/copilot-openspec/<schritt>^{commit}:refs/heads/workshop/copilot-openspec/<schritt>"`. Zusätzlich auf neue Branches im Template achten (`git ls-remote --heads https://github.com/$REPO.git`).

- [ ] Alle Collaborators und offenen Einladungen entfernen:

  ```bash
  gh api "repos/$REPO/collaborators?affiliation=direct" --jq '.[].login' \
    | grep -vx "$(gh api user --jq .login)" \
    | while read -r u; do gh api -X DELETE "repos/$REPO/collaborators/$u" && echo "entfernt: $u"; done
  gh api "repos/$REPO/invitations" --jq '.[].id' \
    | while read -r id; do gh api -X DELETE "repos/$REPO/invitations/$id"; done
  ```

- [ ] Kontrolle: Beide Listen sind leer.

## Nachzügler am Workshop-Tag

Wer noch kein eigenes Repo hat: kurz wieder einladen, Repo anlegen lassen, sofort wieder entfernen – oder als Notlösung mit dem Stand eines Nachbarn arbeiten.

## Nach dem Workshop

- [ ] Keine Collaborators mehr im Template (siehe oben).
- [ ] Teilnehmende erinnern, ihre Codespaces zu löschen (github.com/codespaces).
