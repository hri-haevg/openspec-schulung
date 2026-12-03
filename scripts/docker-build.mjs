#!/usr/bin/env node
// Baut das Image mit dem aktuellen Commit als Version – plattformunabhängig (auch cmd/PowerShell).
// Aufruf: npm run docker:build [-- <tag>]   (Standard-Tag: velocity-royale:local)
import { execFileSync } from 'node:child_process';

const tag = process.argv[2] ?? 'velocity-royale:local';
let version = 'dev';
try {
  version = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
} catch {
  console.warn('Kein Git-Commit gefunden – Version "dev".');
}

console.log(`Baue ${tag} mit Version ${version} …`);
try {
  execFileSync('docker', ['build', '--build-arg', `APP_VERSION=${version}`, '-t', tag, '.'], {
    stdio: 'inherit',
  });
} catch {
  process.exit(1);
}
console.log(
  `✓ ${tag} (Version ${version})\n  Ausrollen: npm run deploy:local -- ${tag} ${version}`,
);
