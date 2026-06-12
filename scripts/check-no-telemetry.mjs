#!/usr/bin/env node
/**
 * check-no-telemetry.mjs — S1 / RT-10 automated guard (closes m5 gap G1).
 *
 * S1 is an INVARIANT: the site collects NO telemetry, sets NO cookies, and
 * loads NO third-party runtime scripts. Before this check S1 was true but
 * untested — nothing stopped a future page from adding an analytics snippet.
 * This scans the BUILT output (dist/**.html) for real telemetry signatures and
 * fails closed if any appear.
 *
 * Deliberately matches telemetry in CONTEXT (analytics DOMAINS with a dot,
 * function calls, cookie WRITES, external <script src>) — NOT bare words — so
 * prose like "the most plausible cause" does not trip it.
 *
 * Exit 0 = clean. Exit 1 = telemetry found.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const DIST = join(ROOT, 'dist');

if (!existsSync(DIST)) {
  console.error('ERROR: dist/ not found. Run `npm run build` before this check.');
  process.exit(2);
}

// Telemetry/analytics signatures. Each is specific enough to avoid prose hits:
// domains carry a dot, calls carry parens, cookie matches require an assignment.
const SIGNATURES = [
  { what: 'Google Tag Manager', re: /googletagmanager\.com/i },
  { what: 'Google Analytics', re: /google-analytics\.com|gtag\s*\(|\bga\s*\(\s*['"](create|send)['"]/i },
  { what: 'Plausible analytics', re: /plausible\.io|data-domain=/i },
  { what: 'Segment', re: /cdn\.segment\.com|analytics\.track\s*\(/i },
  { what: 'Mixpanel', re: /mixpanel|cdn\.mxpnl\.com/i },
  { what: 'Hotjar', re: /static\.hotjar\.com|hotjar/i },
  { what: 'Facebook Pixel', re: /connect\.facebook\.net|fbq\s*\(/i },
  { what: 'Matomo/Piwik', re: /_paq\.push|matomo\.js|piwik/i },
  { what: 'cookie write', re: /document\.cookie\s*=/i },
];

// Any external script src is disallowed on a no-telemetry static site (Starlight
// inlines/bundles its own JS, so a remote <script src="http..."> is a red flag).
const EXTERNAL_SCRIPT = /<script[^>]+\bsrc\s*=\s*["']https?:\/\//i;

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = htmlFiles(DIST);
const offenders = [];

for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const rel = relative(ROOT, f);
  for (const s of SIGNATURES) {
    if (s.re.test(html)) offenders.push(`${rel}: ${s.what} (${s.re})`);
  }
  if (EXTERNAL_SCRIPT.test(html)) offenders.push(`${rel}: external <script src="http..."> (third-party script)`);
}

if (offenders.length > 0) {
  console.error(`FAIL: ${offenders.length} telemetry/3rd-party signal(s) — violates S1 (no telemetry/PII/3p scripts):`);
  for (const o of offenders) console.error(`  - ${o}`);
  console.error('\nThe site must stay free of analytics, cookies, and third-party runtime scripts (S1/RT-10).');
  process.exit(1);
}

console.log(`OK: no telemetry/cookies/third-party scripts in ${files.length} built pages (S1/RT-10 invariant held).`);
