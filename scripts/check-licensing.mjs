#!/usr/bin/env node
/**
 * check-licensing.mjs — S2 partial automated guard (closes m5 gap G2's testable part).
 *
 * S2 is an INVARIANT: no copyrighted/trademarked source material in the repo;
 * original wording only. Two parts:
 *   1. AUTOMATED here: the single page permitted to name frameworks nominatively
 *      (standards-landscape) MUST carry a trademark/non-affiliation disclaimer.
 *      (The trademark-acronym guard lives in check-no-itil-branding.mjs.)
 *   2. MANUAL control (documented, not automatable): "no reproduced copyrighted
 *      syllabus/exam text" is a human sign-off recorded in the manifold — a
 *      heuristic cannot prove absence of copying. This check enforces what CAN
 *      be enforced and makes the disclaimer non-optional.
 *
 * Exit 0 = clean. Exit 1 = the nominative page is missing its disclaimer.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const STANDARDS = join(ROOT, 'src', 'content', 'docs', 'standards-landscape.mdx');

if (!existsSync(STANDARDS)) {
  console.error('FAIL: src/content/docs/standards-landscape.mdx not found — the lone nominative page (TN1) must exist (S2/RT-3).');
  process.exit(1);
}

const text = readFileSync(STANDARDS, 'utf8');

// The disclaimer must assert BOTH non-affiliation AND trademark ownership.
const NEEDS = [
  { what: 'non-affiliation statement', re: /not affiliated/i },
  { what: 'endorsement disclaimer', re: /endorsed/i },
  { what: 'trademark acknowledgement', re: /trademark/i },
];

const missing = NEEDS.filter((n) => !n.re.test(text)).map((n) => n.what);

if (missing.length > 0) {
  console.error('FAIL: standards-landscape.mdx is the only page allowed to name frameworks (TN1) but its');
  console.error('disclaimer is incomplete — violates S2/RT-3. Missing:');
  for (const m of missing) console.error(`  - ${m}`);
  process.exit(1);
}

console.log('OK: standards-landscape disclaimer present (non-affiliation + endorsement + trademark). (S2/RT-3 automated part)');
console.log('NOTE: "no reproduced copyrighted text" remains a documented MANUAL control (S2) — see manifold.');
