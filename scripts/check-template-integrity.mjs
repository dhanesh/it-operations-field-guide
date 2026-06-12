#!/usr/bin/env node
/**
 * check-template-integrity.mjs  (RT-4 / O3 — canonical template integrity)
 *
 * The canonical topic template (templates/topic.mdx) is the spine of the docs:
 * authored topic pages derive from it, and check-pages-skeleton.mjs validates
 * every authored page against the section list it declares. This check is the
 * guard on the TEMPLATE itself. It asserts the canonical template:
 *   1. exists,
 *   2. carries a TEMPLATE_VERSION marker, and
 *   3. declares a non-empty, ordered level-2 (`##`) section skeleton.
 *
 * The exact section list is the template's own source of truth (NOT hardcoded
 * here), so the template and the skeleton check never drift: check-pages-skeleton
 * reads the same file. If the template goes missing, this fails CLOSED (exit 2).
 *
 * Dependency-free (node: builtins only).
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const TEMPLATE = join(ROOT, 'templates', 'topic.mdx');

if (!existsSync(TEMPLATE)) {
  console.error(`ERROR: canonical template not found at ${TEMPLATE}`);
  console.error('The topic template is the spine of the docs — its absence is a fail-closed condition.');
  process.exit(2);
}

const text = readFileSync(TEMPLATE, 'utf8');
const errors = [];

const version = text.match(/TEMPLATE_VERSION:\s*(\d+\.\d+\.\d+)/);
if (!version) {
  errors.push('Missing TEMPLATE_VERSION marker (expected e.g. "TEMPLATE_VERSION: 1.0.0").');
}

// Collect level-2 headings in document order, ignoring anything inside fenced
// code blocks (a `## ` inside a code sample is not a real section heading).
const noFences = text.replace(/```[\s\S]*?```/g, '');
const sections = [...noFences.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);

if (sections.length === 0) {
  errors.push('Template declares no `##` section headings — the skeleton is empty.');
}

if (errors.length > 0) {
  console.error('FAIL: canonical template integrity violated:');
  for (const e of errors) console.error(`  - ${e}`);
  console.error('\nIf the skeleton changed intentionally, bump TEMPLATE_VERSION.');
  process.exit(1);
}

console.log(
  `OK: template integrity verified (TEMPLATE_VERSION ${version[1]}, ${sections.length} sections: [${sections.join(' | ')}]).`
);
