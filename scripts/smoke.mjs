#!/usr/bin/env node
// Smoke-Test: wartet, bis /health Status "ok" (und optional die erwartete Version) meldet.
// Aufruf: node scripts/smoke.mjs <basis-url> [erwartete-version] [timeout-sekunden]
const [base = 'http://localhost:8080', expectedVersion, timeoutArg = '30'] = process.argv.slice(2);
const deadline = Date.now() + Number(timeoutArg) * 1000;
let last = 'keine Antwort';

while (Date.now() < deadline) {
  try {
    const res = await fetch(new URL('/health', base), { signal: AbortSignal.timeout(2000) });
    const body = await res.json();
    last = JSON.stringify(body);
    if (res.ok && body.status === 'ok' && (!expectedVersion || body.version === expectedVersion)) {
      const page = await fetch(base);
      if (!page.ok || !(await page.text()).includes('<div id="root">')) {
        last = `Oberfläche antwortet mit ${page.status}`;
      } else {
        console.log(`✓ ${base} gesund, Version ${body.version}`);
        process.exit(0);
      }
    }
  } catch (error) {
    last = error instanceof Error ? error.message : String(error);
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

console.error(
  `✗ ${base} nicht gesund nach ${timeoutArg} s` +
    (expectedVersion ? ` (erwartet Version ${expectedVersion})` : '') +
    `. Zuletzt: ${last}`,
);
process.exit(1);
