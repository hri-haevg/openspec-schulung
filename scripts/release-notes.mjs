#!/usr/bin/env node
// Release Notes aus archivierten OpenSpec-Changes seit dem vorigen Versions-Tag.
// Aufruf: node scripts/release-notes.mjs <tag-oder-ref> [vorheriger-tag]
import { execFileSync } from 'node:child_process';

const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (...args) => {
  try {
    return git(...args);
  } catch {
    return '';
  }
};

const [ref = 'HEAD', prevArg] = process.argv.slice(2);
const prev = prevArg ?? tryGit('describe', '--tags', '--abbrev=0', '--match', 'v*', `${ref}^`);

const proposals = (
  prev
    ? git('diff', '--name-only', '--diff-filter=A', prev, ref, '--', 'openspec/changes/archive')
    : git('ls-tree', '-r', '--name-only', ref, 'openspec/changes/archive')
)
  .split('\n')
  .filter((path) => /^openspec\/changes\/archive\/[^/]+\/proposal\.md$/.test(path))
  .sort();

/** Abschnitt "## <title>" bis zur nächsten Überschrift gleicher Ebene. */
function section(markdown, title) {
  const match = markdown.match(
    new RegExp(`^## ${title}\\s*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm'),
  );
  return match?.[1].trim() ?? '';
}

const version = ref.startsWith('v') ? ref : git('rev-parse', '--short', ref);
const lines = [`# Velocity Royale ${version}`, ''];
lines.push(prev ? `Änderungen seit ${prev}:` : 'Erstes Release. Enthaltene Änderungen:', '');

if (proposals.length === 0) lines.push('_Keine archivierten OpenSpec-Changes._', '');

for (const path of proposals) {
  const folder = path.split('/')[3];
  const [, date, id] = folder.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/) ?? [null, '', folder];
  const proposal = git('show', `${ref}:${path}`);
  const why = section(proposal, 'Why').split('\n\n')[0];
  const what = section(proposal, 'What Changes')
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .join('\n');
  lines.push(`## ${id}`, '', `_Archiviert ${date}_`, '', why, '', what, '');
}

console.log(lines.join('\n').trimEnd());
