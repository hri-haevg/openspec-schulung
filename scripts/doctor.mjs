#!/usr/bin/env node
// Prüft, ob die Arbeitsumgebung für den Workshop bereit ist: `npm run doctor`.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const results = [];
const check = (level, name, detail) => results.push({ level, name, detail });

function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return null;
  }
}

// Node.js
const [major, minor] = process.versions.node.split('.').map(Number);
const nodeOk = major > 22 || (major === 22 && minor >= 20);
check(
  nodeOk ? 'ok' : 'fail',
  'Node.js',
  `${process.version}${nodeOk ? '' : ' – benötigt wird >= 22.20 (empfohlen: 24 LTS)'}`,
);

// Abhängigkeiten
const pinned = JSON.parse(readFileSync('package.json', 'utf8')).devDependencies[
  '@fission-ai/openspec'
];
if (!existsSync('node_modules')) {
  check('fail', 'Abhängigkeiten', 'node_modules fehlt – bitte `npm install` ausführen');
} else {
  check('ok', 'Abhängigkeiten', 'installiert');
  const version = run(process.execPath, [
    'node_modules/@fission-ai/openspec/bin/openspec.js',
    '--version',
  ]);
  check(
    version === pinned ? 'ok' : 'fail',
    'OpenSpec CLI',
    version ? `${version} (gepinnt: ${pinned}, Aufruf: npx openspec)` : 'nicht ausführbar',
  );
}

// Playwright-Browser
try {
  const { chromium } = require('@playwright/test');
  const exe = chromium.executablePath();
  check(
    existsSync(exe) ? 'ok' : 'fail',
    'Playwright Chromium',
    existsSync(exe) ? 'installiert' : 'fehlt – bitte `npx playwright install chromium`',
  );
} catch {
  check('fail', 'Playwright Chromium', 'Paket fehlt – bitte `npm install`');
}

// Git
const gitName = run('git', ['config', 'user.name']);
const gitMail = run('git', ['config', 'user.email']);
check(
  gitName && gitMail ? 'ok' : 'fail',
  'Git-Identität',
  gitName && gitMail ? gitName : 'bitte `git config --global user.name/user.email` setzen',
);
const remote = run('git', ['remote', 'get-url', 'origin']);
check(
  remote?.includes('github.com') ? 'ok' : 'warn',
  'GitHub-Remote',
  remote ?? 'kein Remote `origin` – ab Phase 4 wird ein eigenes GitHub-Repo gebraucht',
);

// GitHub CLI
const ghStatus = run('gh', ['auth', 'status']);
if (run('gh', ['--version']) === null)
  check('warn', 'GitHub CLI', 'nicht installiert – optional, erleichtert PRs ab Phase 4');
else
  check(
    ghStatus !== null ? 'ok' : 'warn',
    'GitHub CLI',
    ghStatus !== null ? 'angemeldet' : 'nicht angemeldet – `gh auth login`',
  );

// Docker
const docker = run('docker', ['info', '--format', '{{.ServerVersion}}']);
check(
  docker ? 'ok' : 'warn',
  'Docker',
  docker ? `Engine ${docker}` : 'nicht erreichbar – wird ab Phase 6 gebraucht',
);

// VS Code + Copilot
// macOS: `code` ist oft nicht im PATH, die App aber installiert.
const macCode = '/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code';
const codeCmd = run('code', ['--version']) !== null ? 'code' : existsSync(macCode) ? macCode : null;
const extensions = codeCmd && run(codeCmd, ['--list-extensions']);
if (extensions === null || extensions === undefined)
  check('warn', 'VS Code', '`code` nicht im PATH – Copilot-Erweiterung bitte manuell prüfen');
else {
  // Seit VS Code 1.10x ist Copilot Chat eingebaut und fehlt in --list-extensions.
  const codePath =
    codeCmd === 'code' ? run(process.platform === 'win32' ? 'where' : 'which', ['code']) : codeCmd;
  const codeDir = codePath ? dirname(realpathSync(codePath.split(/\r?\n/)[0])) : null;
  const builtin =
    codeDir !== null &&
    [
      join(codeDir, '..', 'extensions', 'copilot'),
      join(codeDir, '..', 'resources', 'app', 'extensions', 'copilot'),
    ].some((dir) => existsSync(join(dir, 'package.json')));
  const copilot = builtin || extensions.toLowerCase().includes('github.copilot-chat');
  check(
    copilot ? 'ok' : 'fail',
    'GitHub Copilot Chat',
    copilot
      ? builtin
        ? 'in VS Code enthalten'
        : 'Erweiterung installiert'
      : 'Erweiterung fehlt (GitHub.copilot-chat)',
  );
}

// GitHub Copilot CLI (optional)
const copilotCli = run('copilot', ['version']);
check(
  copilotCli ? 'ok' : 'warn',
  'Copilot CLI (optional)',
  copilotCli
    ? copilotCli.split('\n')[0]
    : 'nicht installiert – nur nötig, wer im Terminal arbeiten möchte',
);

const icon = { ok: '✓', warn: '!', fail: '✗' };
for (const r of results) console.log(`${icon[r.level]} ${r.name.padEnd(22)} ${r.detail}`);
const failed = results.filter((r) => r.level === 'fail').length;
console.log(
  failed
    ? `\n${failed} Problem(e) – bitte beheben oder Trainer fragen.`
    : '\nAlles bereit. Viel Spaß im Workshop!',
);
process.exit(failed ? 1 : 0);
