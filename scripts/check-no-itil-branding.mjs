#!/usr/bin/env node
/**
 * check-no-itil-branding.mjs  (B1 — generic-vocabulary INVARIANT / RT-3)
 *
 * B1 is an INVARIANT: the site teaches IT service operations in generic,
 * vendor-/framework-neutral language. The literal framework acronym "ITIL" is
 * deliberately ABSENT from content and code — we use lane/practice names instead
 * (see src/clusters.ts). Exactly ONE page is permitted a single nominative
 * reference, to situate the field honestly (tension TN1): the standards-landscape
 * page. Everywhere else, the acronym appearing is a branding-drift bug.
 *
 * This is the automated guardrail for B1/RT-3. It recursively scans:
 *   - src/content/**  (.md / .mdx)   — authored content
 *   - src/**          (.ts/.tsx/.astro/.mjs) — code, config, components
 * for the case-insensitive STANDALONE word "ITIL" (word-boundaried, so it won't
 * false-positive on substrings inside unrelated identifiers). It EXITS NON-ZERO
 * if found ANYWHERE except the allowed file:
 *   src/content/docs/standards-landscape.md  (or .mdx)
 * Each offending file:line is printed. Fail-closed (RT-6/O2).
 *
 * Dependency-free (node: builtins only). Scans SOURCE — no build needed.
 */
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');

// The ONE file permitted a nominative reference (per TN1). Either extension.
const ALLOWED = new Set([
  join('src', 'content', 'docs', 'standards-landscape.md'),
  join('src', 'content', 'docs', 'standards-landscape.mdx'),
]);

// Standalone, case-insensitive "ITIL" (word boundaries: not part of a longer token).
const ITIL = /\bITIL\b/i;

// The project's own deploy slug legitimately contains a hyphen-delimited "itil"
// token (it-operations-field-guide). That appears in in-content references to the
// base path (e.g. Starlight hero-action links) and is NOT trademark branding, so
// strip it before testing. Any other casing of standalone "itil" in prose still
// trips the check.
const PROJECT_SLUG = /it-operations-field-guide/g;

// Extensions we police, by area.
const SCAN_EXT = /\.(md|mdx|ts|tsx|astro|mjs|js|jsx)$/i;

// This checker script itself legitimately contains the word; skip the scripts dir.
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.astro']);

function collect(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...collect(full));
    else if (SCAN_EXT.test(name)) out.push(full);
  }
  return out;
}

const files = collect(SRC);
const offenders = [];

for (const f of files) {
  const rel = relative(ROOT, f);
  if (ALLOWED.has(rel)) continue; // the single sanctioned nominative page

  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (ITIL.test(line.replace(PROJECT_SLUG, ' '))) {
      offenders.push(`${rel}:${i + 1}  ${line.trim().slice(0, 100)}`);
    }
  });
}

if (offenders.length > 0) {
  console.error(`FAIL: ${offenders.length} disallowed "ITIL" reference(s) — violates B1 (generic vocabulary):`);
  for (const o of offenders) console.error(`  - ${o}`);
  console.error(
    `\nThe framework acronym is deliberately absent (B1/RT-3). Use lane/practice names from src/clusters.ts.` +
    `\nThe only file permitted a nominative reference is src/content/docs/standards-landscape.md(x) (TN1).`
  );
  process.exit(1);
}

console.log(`OK: no disallowed "ITIL" references in ${files.length} source files (B1 generic-vocabulary invariant held).`);
