#!/usr/bin/env node
/**
 * check-pages-skeleton.mjs  (U1 — fixed topic skeleton on every page)
 *
 * U1 is an INVARIANT: every topic follows the canonical section skeleton, in
 * order. check-template-integrity.mjs guards the TEMPLATE; this guards the actual
 * authored CONTENT pages — closing the gap that the template could be correct
 * while a hand-written page drifts. The two together make U1 testable end to end.
 *
 * The expected section list is read FROM the canonical template (templates/
 * topic.mdx) — single source of truth, so template and pages never drift. If the
 * template is missing, this fails CLOSED (exit 2): there is no spec to check
 * against, which is itself an integrity violation.
 *
 * Splash pages (template: splash) and `_`-prefixed private pages are exempt
 * (landing/demo pages, not topics). Dependency-free (node: builtins only).
 */
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const DOCS = join(ROOT, 'src', 'content', 'docs');
const TEMPLATE = join(ROOT, 'templates', 'topic.mdx');

function sectionsOf(text) {
  // Level-2 headings in document order, ignoring anything inside fenced code blocks.
  const noFences = text.replace(/```[\s\S]*?```/g, '');
  return [...noFences.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);
}

if (!existsSync(TEMPLATE)) {
  console.error(`ERROR: canonical template not found at ${TEMPLATE} — no skeleton spec to check against.`);
  process.exit(2);
}
const EXPECTED = sectionsOf(readFileSync(TEMPLATE, 'utf8'));
if (EXPECTED.length === 0) {
  console.error(`ERROR: canonical template ${relative(ROOT, TEMPLATE)} declares no \`##\` sections.`);
  process.exit(2);
}

function collect(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith('_')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...collect(full));
    else if (/\.mdx?$/.test(name)) out.push(full);
  }
  return out;
}

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  return m ? m[1] : '';
}

const files = collect(DOCS);
const problems = [];
let checked = 0;

for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const fm = frontmatter(text);
  if (/^\s*template:\s*splash\s*$/m.test(fm)) continue; // landing exempt
  // Cluster OVERVIEW pages are not topics: they orient and link to topics, so
  // they are exempt from the 8-section topic skeleton while still rendering in
  // the normal `doc` layout (sidebar + TOC). The exemption is honored ONLY for a
  // cluster's index.mdx — so a real topic mis-tagged `page_type: overview` cannot
  // silently bypass U1 depth enforcement (matters once 16 clusters are authored
  // by the autonomous loop). Opt out explicitly + greppable. (RT-8/U2)
  if (/^\s*page_type:\s*overview\s*$/m.test(fm)) {
    if (/(^|[\\/])index\.mdx?$/.test(f)) continue;
    problems.push(`${relative(ROOT, f)}: page_type:overview is only valid on a cluster index.(md|mdx); a topic page must follow the skeleton.`);
    continue;
  }

  checked++;
  const rel = relative(ROOT, f);
  const sections = sectionsOf(text);

  if (sections.length !== EXPECTED.length) {
    problems.push(`${rel}: expected ${EXPECTED.length} sections, found ${sections.length} [${sections.join(' | ')}]`);
    continue;
  }
  for (let i = 0; i < EXPECTED.length; i++) {
    if (sections[i] !== EXPECTED[i]) {
      problems.push(`${rel}: section ${i + 1} should be "${EXPECTED[i]}" but is "${sections[i]}"`);
      break;
    }
  }
}

if (problems.length > 0) {
  console.error(`FAIL: ${problems.length} content page(s) violate the U1 skeleton:`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error(`\nEvery topic must follow the canonical section order from ${relative(ROOT, TEMPLATE)}.`);
  process.exit(1);
}

console.log(`OK: all ${checked} topic pages follow the canonical ${EXPECTED.length}-section skeleton in order. (U1)`);
