#!/usr/bin/env node
/**
 * check-a11y-nojs.mjs  (U3 / RT-3 — accessibility + no-JS baseline)
 *
 * U3 is an INVARIANT: interactive islands must be keyboard-navigable AND core
 * content must be readable without JavaScript (islands ENHANCE, they do not
 * GATE). This standing test verifies both halves automatically:
 *
 *  1. NO-JS CONTENT: from the BUILT demo page (dist/_demo/widgets/index.html),
 *     strip every <script>…</script> block, then assert each widget's static
 *     fallback is still present in the remaining DOM (a real <table> for the
 *     comparison/SLO widgets, a <details> outline for the decision tree, every
 *     tab panel rendered). If the structure survives without the scripts, a
 *     no-JS visitor can still read it.
 *  2. A11Y AFFORDANCES: assert each component's SOURCE declares the keyboard /
 *     ARIA semantics it must keep (tablist roles, real <button>s, semantic
 *     <table>, labelled inputs, aria-live result region). Guards against someone
 *     silently stripping the accessibility layer. This half runs from source and
 *     does NOT need a build.
 *
 * The no-JS half runs AFTER `astro build` (needs dist/). Dependency-free.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const DEMO_HTML = join(ROOT, 'dist', '_demo', 'widgets', 'index.html');
const COMPONENTS = join(ROOT, 'src', 'components');

const failures = [];

// ---- 1. No-JS content / structure presence (from built demo page) ----
if (!existsSync(DEMO_HTML)) {
  failures.push(`Demo page not built at dist/_demo/widgets/index.html — run \`npm run build\` first.`);
} else {
  const raw = readFileSync(DEMO_HTML, 'utf8');
  const noScript = raw.replace(/<script[\s\S]*?<\/script>/gi, ''); // remove all JS payloads/props

  const NOJS_MARKERS = [
    { what: 'CompareMatrix renders a semantic <table> without JS', pat: /<table/i },
    { what: 'ErrorBudgetCalculator static SLO table present without JS', pat: /<table/i },
    { what: 'DecisionTree renders a <details> outline without JS', pat: /<details/i },
    // WhenWhyTabs degrades to stacked, headed <section>s (NOT tabpanels — a tab
    // role without JS is misleading since nothing can switch tabs). Assert the
    // panel CONTENT is present without JS, matching the demo page's tab labels.
    { what: 'WhenWhyTabs "When to use" panel present without JS', pat: /When to use/ },
    { what: 'WhenWhyTabs "Why NOT" panel present without JS (all panels stacked)', pat: /Why NOT/ },
  ];
  for (const m of NOJS_MARKERS) {
    if (!m.pat.test(noScript)) {
      failures.push(`No-JS: ${m.what} — not found in script-stripped demo HTML (content would require JS).`);
    }
  }
}

// ---- 2. A11y affordances in component source (no build needed) ----
const A11Y = [
  { file: 'WhenWhyTabs.tsx', needs: [/role=["']tablist["']/, /role=["']tab["']/, /role=["']tabpanel["']/], desc: 'ARIA tablist pattern' },
  { file: 'DecisionTree.tsx', needs: [/<button/, /<details/, /<summary/], desc: 'real <button> controls + <details> no-JS fallback' },
  { file: 'CompareMatrix.tsx', needs: [/<table/, /<button/], desc: 'semantic <table> + button controls' },
  { file: 'ErrorBudgetCalculator.tsx', needs: [/<table/, /<label/, /htmlFor=/, /aria-live=/], desc: 'semantic <table>, labelled inputs, aria-live result' },
];
for (const a of A11Y) {
  const p = join(COMPONENTS, a.file);
  if (!existsSync(p)) {
    failures.push(`A11y: ${a.file} missing.`);
    continue;
  }
  const src = readFileSync(p, 'utf8');
  for (const re of a.needs) {
    if (!re.test(src)) {
      failures.push(`A11y: ${a.file} should keep ${a.desc} but pattern ${re} not found.`);
    }
  }
}

if (failures.length > 0) {
  console.error(`FAIL: ${failures.length} U3 (a11y / no-JS) violation(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log('OK: demo content readable without JS + a11y affordances present in all widgets. (U3)');
