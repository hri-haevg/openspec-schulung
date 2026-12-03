#!/usr/bin/env node
// Schlägt fehl, wenn ein Change alle Tasks erledigt hat, aber noch nicht archiviert ist.
// Konvention: Archivieren ist der letzte Commit eines Pull Requests (npx openspec archive <id>).
import { execFileSync } from 'node:child_process';

const out = execFileSync(
  process.execPath,
  ['node_modules/@fission-ai/openspec/bin/openspec.js', 'list', '--json'],
  {
    encoding: 'utf8',
  },
);
const { changes } = JSON.parse(out);
const done = changes.filter((c) => c.status === 'complete');

for (const c of changes) {
  console.log(
    `${c.status === 'complete' ? '✗' : '·'} ${c.name} (${c.completedTasks}/${c.totalTasks} Tasks)`,
  );
}
if (done.length > 0) {
  console.error(
    `\nErledigte, nicht archivierte Changes: ${done.map((c) => c.name).join(', ')}\n` +
      `Bitte als letzten Commit archivieren: npx openspec archive <change-id> --yes`,
  );
  process.exit(1);
}
console.log(changes.length ? '\nKeine erledigten Changes offen.' : 'Keine offenen Changes.');
