#!/usr/bin/env node
// Lokale "Produktion": rollt ein Image mit Smoke-Test aus und behält bei Fehlschlag die alte Version.
// Aufruf: node scripts/deploy-local.mjs <image> [erwartete-version]
// Ports: PROD_PORT (Standard 8080), PROBE_PORT (Standard 18080)
//   z. B. node scripts/deploy-local.mjs ghcr.io/<owner>/velocity-royale:<sha> <sha>
import { execFileSync } from 'node:child_process';

const [image, expectedVersion] = process.argv.slice(2);
if (!image) {
  console.error('Aufruf: node scripts/deploy-local.mjs <image> [erwartete-version]');
  process.exit(2);
}

const LIVE = 'velocity-royale-prod';
const PROBE = 'velocity-royale-probe';
const LIVE_PORT = process.env.PROD_PORT ?? '8080';
const PROBE_PORT = process.env.PROBE_PORT ?? '18080';

const docker = (...args) =>
  execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryDocker = (...args) => {
  try {
    return docker(...args);
  } catch {
    return null;
  }
};
const smoke = (port) => {
  try {
    execFileSync(
      process.execPath,
      [
        'scripts/smoke.mjs',
        `http://localhost:${port}`,
        ...(expectedVersion ? [expectedVersion, '30'] : []),
      ],
      { stdio: 'inherit' },
    );
    return true;
  } catch {
    return false;
  }
};
const run = (name, port) => {
  try {
    docker('run', '-d', '--name', name, '--restart', 'unless-stopped', '-p', `${port}:3000`, image);
    return true;
  } catch (error) {
    console.error(`✗ Container ${name} startet nicht: ${error.stderr?.trim() ?? error.message}`);
    tryDocker('rm', '-f', name);
    return false;
  }
};

const current = tryDocker('inspect', '--format', '{{.Config.Image}}', LIVE);
console.log(`Aktuell: ${current ?? 'keine Version'} → neu: ${image}`);

// 1. Neue Version auf dem Probe-Port starten und prüfen.
tryDocker('rm', '-f', PROBE);
if (!run(PROBE, PROBE_PORT) || !smoke(PROBE_PORT)) {
  console.error(
    `✗ Smoke-Test fehlgeschlagen. ${current ? `Version ${current} läuft weiter.` : ''}`,
  );
  console.error(tryDocker('logs', '--tail', '20', PROBE) ?? '');
  tryDocker('rm', '-f', PROBE);
  process.exit(1);
}

// 2. Umschalten: alte Version beenden, neue auf dem Live-Port starten, erneut prüfen.
tryDocker('rm', '-f', PROBE);
tryDocker('rename', LIVE, `${LIVE}-previous`);
tryDocker('stop', `${LIVE}-previous`);
if (!run(LIVE, LIVE_PORT) || !smoke(LIVE_PORT)) {
  console.error('✗ Neue Version nach dem Umschalten nicht gesund – Rollback.');
  tryDocker('rm', '-f', LIVE);
  tryDocker('rename', `${LIVE}-previous`, LIVE);
  tryDocker('start', LIVE);
  process.exit(1);
}
tryDocker('rm', '-f', `${LIVE}-previous`);
console.log(`✓ Ausgerollt: ${image} auf http://localhost:${LIVE_PORT}`);
