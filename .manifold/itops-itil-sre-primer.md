# itops-itil-sre-primer

## Outcome

Create an open knowledgebase / interactive learning experience for **IT Operations teams** to master the **ITIL** and **SRE** skills they need to perform their functions better — modeled on `system_design_primer` (`/Users/dhanesh/code/xp/system_design_primer`) in **expanse, scope, tech stack, and site structure**, but with **different content clusters**.

**Inspiration reference — `system_design_primer` stack & structure (to mirror):**
- **Stack:** Astro 5 + Starlight docs theme + React 19 (interactive islands) + Mermaid (diagrams), TypeScript.
- **Content model:** Astro content collections (`src/content`) with `content.config.ts` schema-validated frontmatter; static-first, MDX/Markdown authored.
- **Quality gates:** a strict verification suite — template integrity, all-pages-built, content frontmatter validation, page skeleton, **no-JS accessibility**, no build artifacts, **internal link integrity**, no fenced mermaid. Build = `astro build` + these checks.
- **Distribution:** static site (`dist/`), deployable via the existing `Makefile` / deploy tooling pattern.

**What differs — the content clusters.** Instead of system-design topics, the clusters cover IT Operations mastery, spanning at minimum:
- **ITIL 4** — service value system, guiding principles, the four dimensions, and core practices (incident, problem, change enablement, service request, service level, configuration/CMDB, release/deployment management).
- **SRE** — SLI/SLO/SLA, error budgets, toil reduction, on-call & incident command, blameless postmortems, observability (metrics/logs/traces), capacity & reliability engineering, automation.
- **The bridge** — how ITIL process discipline and SRE engineering practice reconcile (e.g., change enablement vs. progressive delivery; problem management vs. postmortems).
- **Interactive learning** — self-assessment, scenario walkthroughs, decision trees, and diagram-driven explanations (parallel to the primer's interactive system-design walkthroughs).

**Audience:** working IT Operations practitioners (and their leads) leveling up from ticket-driven ops toward reliability engineering maturity.

**Definition of done (intent, to be refined into constraints in m1):** a deployable static site, same authoring/verification discipline as the inspiration, with a coherent set of ITIL + SRE content clusters and at least one interactive learning modality per major cluster.

---

## Constraints

### Business

#### B1: Generic IT Service Management vocabulary — no "ITIL" branding
The site teaches IT service management practices (incident, problem, change enablement, service request, service level, configuration, release/deployment) but MUST NOT use the trademarked term "ITIL" or reproduce Axelos/PeopleCert branding, syllabus, or exam material. All explanations are original wording.
> **Rationale:** User chose "avoid ITIL branding entirely" — lowest trademark/copyright exposure without a license. **Type:** invariant. **Source:** pre-mortem (legal). **Challenger:** regulation (cannot challenge). **Tension resolved in m2 (TN1):** segmented — generic vocabulary everywhere except one bounded, disclaimered "standards landscape" page that may reference the framework nominatively.

#### B2: Practitioner mastery over certification
Content is optimized for on-the-job decision-making and runbook-grade depth, NOT certification exam preparation. Success = an IT Ops practitioner makes a better operational decision after reading.
> **Rationale:** User chose "pure practitioner skills." Mirrors the inspiration's decision-oriented handbook identity. **Type:** goal. **Source:** interview. **Challenger:** stakeholder.

#### B3: Broad coverage — 12–16 clusters
The knowledgebase spans 12–16 top-level clusters, each with an Overview page plus 4–6 topic pages, mirroring the inspiration's expanse and scope.
> **Rationale:** User chose "broad coverage," honoring the original "similar in expanse and scope" intent. **Type:** boundary. **Threshold:** deterministic, 12–16 clusters. **Source:** interview. **Challenger:** stakeholder.

#### B4: No half-empty publishing — phased completion
A cluster is published/linked in navigation ONLY when complete (Overview + all its topic pages authored and passing verification). Partial clusters are never exposed to readers.
> **Rationale:** Pre-mortem failure mode "never finished / abandoned." Prevents a perpetually skeletal site that erodes trust. **Type:** invariant. **Source:** pre-mortem. **Challenger:** stakeholder. Pairs with O4 (per-cluster done-definition).

### Technical

#### T1: Mirror the inspiration stack — Astro 5 + Starlight + React 19 + Mermaid
Build on Astro 5 with the `@astrojs/starlight` docs theme, `@astrojs/react` for interactive islands, and Mermaid for diagrams; TypeScript throughout. Same major versions as `system_design_primer`.
> **Rationale:** "Tech stack must be the same" (outcome). Proven, reduces decisions. **Type:** boundary. **Source:** interview. **Challenger:** technical-reality.

#### T2: Schema-validated content collections with freshness frontmatter
Content lives in Astro content collections via `docsLoader()` + `docsSchema()`, extended with at least `last_reviewed` (date) and `decision_guidance` (boolean) — mirroring the inspiration's `content.config.ts`. Frontmatter is schema-validated at the authoring boundary.
> **Rationale:** Validation at the content boundary is the static-site analogue of input validation (GAP-14). Enables O1 freshness enforcement. **Type:** invariant. **Source:** interview. **Challenger:** technical-reality.

#### T3: All interactive widgets are no-JS-degradable islands
Every React island (DecisionTree, CompareMatrix, TradeoffSlider, WhenWhyTabs, and new ops calculators) MUST be gated by the `useHydrated` pattern and render a meaningful static fallback when JS is absent.
> **Rationale:** This is what makes U3 (no-JS a11y) achievable with interactivity. Mirrors the inspiration's `useHydrated.ts` contract. **Type:** invariant. **Source:** interview. **Challenger:** technical-reality.

#### T4: Ops-specific calculators as islands
Add SLO / error-budget / availability-math calculators built as the SAME `useHydrated`-guarded islands, each with a static fallback table (e.g. precomputed nines→downtime). These are the IT-Ops differentiator.
> **Rationale:** User chose "same islands + ops calculators." Must not break the a11y gate, hence the static fallback requirement. **Type:** goal. **Source:** interview. **Challenger:** stakeholder. Depends on T3.

#### T5: Static-only — no backend or runtime server
Output is a fully pre-rendered static `dist/`. No server-side runtime, no databases, no dynamic endpoints. All computation is build-time or client-side-in-island.
> **Rationale:** Keeps deploy trivial (Pages), collapses the security/operational surface. Justifies SKIPPING GAP-09/10/11/17. **Type:** boundary. **Source:** interview. **Challenger:** technical-reality.

#### T6: Internal link integrity under a base sub-path
All internal links resolve correctly under the GitHub Pages project base path. Authors write clean `/cluster/page/` links; a build-time rehype plugin (per the inspiration's `rehypeBaseLinks`) prefixes the base. A link-integrity check fails the build on broken internal links.
> **Rationale:** Project-page deploys 404 on un-prefixed absolute links. Mirrors inspiration's solution. **Type:** invariant. **Source:** interview. **Challenger:** technical-reality. Enforced by O2.

### User Experience

#### U1: Decision/runbook depth, not summaries
Each topic must deliver genuine decision guidance or runbook-grade specificity — a decision aid (DecisionTree/CompareMatrix), concrete thresholds, or step-level operational detail — not generic blog-style summaries. Topics claiming guidance set `decision_guidance: true`.
> **Rationale:** Pre-mortem "too shallow to be useful." Depth is the whole value proposition for practitioners (B2). **Type:** goal. **Source:** validated-pre-mortem. **Challenger:** stakeholder.

#### U2: Fixed cluster ordering, Overview-first
Clusters appear in a fixed, intentional sidebar order; every cluster's first page is its Overview. Mirrors the inspiration's navigation model.
> **Rationale:** Predictable IA; the Overview orients before drilling in. **Type:** boundary. **Source:** interview. **Challenger:** stakeholder.

#### U3: Fully usable without JavaScript
All content is readable and navigable with JavaScript disabled; interactive islands degrade to static equivalents. The `check-a11y-nojs` gate must pass.
> **Rationale:** Accessibility contract inherited from the inspiration; non-negotiable baseline. **Type:** invariant. **Source:** interview. **Challenger:** technical-reality. Enabled by T3.

#### U4: Consistent topic template/skeleton
Every topic page follows the same structural skeleton (consistent headings/sections), enforceable by a page-skeleton check like the inspiration's.
> **Rationale:** Consistency aids learning and lets a checker assert structure. **Type:** goal. **Source:** interview. **Challenger:** stakeholder.

### Security

#### S1: No telemetry, no PII, no third-party scripts
The site collects zero analytics, sets no cookies, and loads no third-party runtime scripts. No personal data is processed.
> **Rationale:** User chose "no telemetry." Eliminates consent/privacy obligations and shrinks the attack surface to static assets. **Type:** invariant. **Source:** interview. **Challenger:** stakeholder.

#### S2: No copyrighted/trademarked source material in the repo
No ITIL syllabus text, exam dumps, or copyrighted third-party content is committed. All prose is original; quotations (if any) are short, attributed, and fair-use.
> **Rationale:** Pre-mortem "trademark/legal complaint." Security/legal twin of B1. **Type:** invariant. **Source:** validated-pre-mortem. **Challenger:** regulation.

#### S3: Dependency supply-chain hygiene
Dependencies are pinned (lockfile committed) and limited to reputable build-time packages; no untrusted runtime scripts. Periodic dependency review.
> **Rationale:** A static site's main residual risk is a compromised build dependency. **Type:** goal. **Source:** assumption. **Challenger:** technical-reality.

### Operational

#### O1: Enforced content freshness
Every topic carries a `last_reviewed` date. Content not reviewed within 12 months is flagged (build warning or report). A review cadence keeps guidance current.
> **Rationale:** Pre-mortem "content rots / inaccurate" — the top killer for a knowledgebase. **Type:** invariant. **Threshold:** deterministic, ≤ 12 months since `last_reviewed`. **Source:** validated-pre-mortem. **Challenger:** stakeholder. Depends on T2.

#### O2: Verification suite gates every build, fail-closed
The build runs a verification suite mirroring the inspiration's (template integrity, frontmatter validation, pages-built, page skeleton, no-JS a11y, no build artifacts, internal-link integrity, no fenced mermaid) and fails the build on any violation.
> **Rationale:** The verify suite is the real quality contract; without fail-closed gating, T2/T6/U3/U4 erode silently. **Type:** invariant. **Source:** interview. **Challenger:** technical-reality.

#### O3: Deploy & rollback via GitHub Pages from git
Deployment is a static publish to a GitHub Pages project page under a base sub-path. Rollback = revert the commit / redeploy a prior build. No bespoke infra.
> **Rationale:** User chose "GitHub Pages project page." Zero new infra; git history is the rollback mechanism. **Type:** goal. **Source:** interview. **Challenger:** stakeholder. Pairs with T6.

#### O4: Per-cluster done-definition and tracking
A cluster is "done" only when its Overview + all topic pages exist and pass the full verify suite. Completion is tracked so partial clusters stay unpublished (enforces B4).
> **Rationale:** Operationalizes the anti-abandonment guard; makes "finished" objective and checkable. **Type:** boundary. **Source:** pre-mortem. **Challenger:** stakeholder.

---

## Tensions

### TN1: Teaching "ITIL" vs. not naming it
**Type:** trade_off (physical contradiction) · **Between:** B1 (no ITIL branding, challenger: regulation) ↔ B2/U1 + outcome (teach ITIL practitioners). The site must let learners connect to the named framework (clarity, discoverability) yet must not brand itself with the trademark.
**TRIZ:** Physical contradiction → separation. P1 Segmentation, P24 Intermediary, P13 The other way round.
> **Resolution:** (A — Segment in scope) All cluster names and topic body prose use generic ITSM vocabulary. Exactly ONE bounded page — an "IT service management standards landscape" — references ITIL *nominatively* (descriptive, original wording, with a trademark/non-affiliation disclaimer) to serve discoverability/SEO and learner orientation. B1 holds everywhere except this carve-out; S2 (no copyrighted text) remains fully in force and now explicitly polices the standards page.
> **Propagation:** B1 LOOSENED (bounded carve-out) · B2 LOOSENED (clarity restored) · S2 TIGHTENED (standards page must stay nominative). **Verdict:** SAFE.

### TN2: Ops calculators vs. no-JS accessibility
**Type:** trade_off (technical contradiction) · **Between:** T4 (SLO/error-budget/availability calculators) ↔ U3/T3 (fully usable without JS). More interactivity → harder to satisfy the no-JS invariant.
**TRIZ:** Speed/Capability vs Correctness/Accessibility. P10 Prior action, P11 Beforehand cushioning, P25 Self-service.
> **Resolution:** (A — Build-time static fallback) U3 is an INVARIANT and cannot be traded. Every calculator island ships a *precomputed static table* (e.g. nines→downtime, error-budget-minutes-by-SLO) rendered with JS disabled; the React island merely *enhances* it with live interactivity. Each calculator must declare its fallback dataset at authoring time.
> **Propagation:** T4 TIGHTENED (must precompute fallback data) · U3 LOOSENED (interactivity without risk) · T3 satisfied. **Verdict:** SAFE.

### TN3: Broad scope vs. no half-empty publishing
**Type:** resource_tension · **Between:** B3 (12–16 clusters) ↔ B4/O4 (clusters ship complete). Breadth ambition competes with completion throughput.
**TRIZ:** Global vs local optimum / Cost vs Quality. P1 Segmentation, P15 Dynamization.
> **Resolution:** (A — Map now, publish per-cluster) Commit the full 12–16 cluster map up front as the scope *target* (satisfies B3). Navigation exposes only clusters that pass the full verify suite (satisfies B4/O4); a roadmap page lists planned-but-unpublished clusters. B3 is reinterpreted as an eventual target, not a launch gate.
> **Propagation:** B3 LOOSENED (eventual target) · B4 satisfied · O4 TIGHTENED (needs a roadmap/tracking artifact + defined cluster authoring order). **Verdict:** SAFE. *The cluster authoring order becomes the m3 critical path.*

### TN4: Freshness vs. breadth × depth maintenance load
**Type:** resource_tension · **Between:** O1 (review ≤ 12 months) ↔ B3 × U1 (~80–110 deep pages). A flat 12-month review clock across all deep content is unsustainable and itself risks the abandonment failure mode.
**TRIZ:** Quality vs Cost / Global vs Local. P3 Local quality, P35 Parameter changes.
> **Resolution:** (A — Tiered cadence by volatility) Add a `volatility` frontmatter field. Volatile content (tool/vendor comparisons, specifics) is reviewed ≤ 12 months; stable fundamentals (e.g. "what an SLI is") ≤ 24 months. Concentrates review effort where content actually ages.
> **Propagation:** O1 LOOSENED/refined (two-tier threshold) · T2 TIGHTENED (schema gains required `volatility` field) · U1 LOOSENED (stable depth doesn't churn). **Verdict:** SAFE.

---

## Required Truths

> Backward reasoning from the outcome ("an IT Ops practitioner masters ITSM + SRE skills here"). 10 required truths; **binding constraint = RT-2**. All 6 m1 drafts validated and absorbed (DRT-1→RT-3, DRT-2→RT-4, DRT-3→RT-5, DRT-4→RT-9, DRT-5→RT-6, DRT-6→RT-7).

### RT-1: A deployable static scaffold exists
An Astro 5 + Starlight + React + Mermaid project builds to a static `dist/` and deploys to GitHub Pages under a base sub-path. *(maps B1→ T1, T5, O3)*
**Gap:** The repo is empty — no project exists yet. Status: NOT_SATISFIED. *Foundational, but low-effort.*

### RT-2: The content cluster map (architecture) is defined  ⟵ BINDING CONSTRAINT
A committed map of 12–16 clusters spanning IT Service Operations practices + SRE disciplines + the bridge, each with an Overview + 4–6 topics, in a fixed order, with a defined authoring sequence. This is the "content clusters differ" core and the m2/TN3 critical path. *(maps → B3, B2, U2)*
**Gap:** No map exists. Status: SPECIFICATION_READY — **draft below** for m4 to instantiate.

**Draft cluster map (fixed order: foundations → service-operations practices → SRE disciplines → bridge):**

| # | Cluster (generic naming — no "ITIL") | Lane |
|---|---|---|
| 1 | Service Operations Foundations (operating model, value streams, ways of working) | Foundations |
| 2 | Incident Management (detect → restore, severities, major incidents) | Service Ops |
| 3 | Problem Management (root cause, known errors, proactive problem mgmt) | Service Ops |
| 4 | Change Enablement (change types, risk assessment, lightweight vs board approval) | Service Ops |
| 5 | Service Request & Fulfillment (catalog, self-service, request automation) | Service Ops |
| 6 | Service Level Management (SLAs, OLAs, underpinning contracts, reporting) | Service Ops |
| 7 | Configuration & Asset Management (CMDB, discovery, dependency mapping) | Service Ops |
| 8 | Release & Deployment Management (release planning, deployment models) | Service Ops |
| 9 | SLIs, SLOs & Error Budgets (the reliability math — **calculators live here**) | SRE |
| 10 | Monitoring & Observability (golden signals, metrics, logs, traces) | SRE |
| 11 | On-Call & Incident Response (rotations, escalation, incident command) | SRE |
| 12 | Postmortems & Learning from Failure (blameless RCA, action tracking) | SRE |
| 13 | Toil & Automation (toil budget, runbooks → automation, self-healing) | SRE |
| 14 | Capacity & Performance Engineering (demand, headroom, load) | SRE |
| 15 | The Service-Ops ↔ SRE Bridge (change enablement vs progressive delivery; problem mgmt vs postmortems; approval boards vs error budgets) | Bridge |
| 16 | Operating Model & Culture (team topologies, metrics that matter, org design) | Bridge |

*Authoring order (critical path):* **1 → 9 → 2 → 10/11/12 → 3,4 → rest → 15,16 last** (Foundations grounds vocabulary; SLO/error-budget ships the differentiator early; the Bridge depends on both lanes existing).

### RT-3: A generic-terminology convention + standards page exist
A naming convention maps each service-management practice to generic vocabulary (never "ITIL"), plus exactly ONE nominative "standards landscape" page carrying a trademark/non-affiliation disclaimer (TN1). *(maps → B1, S2)*
**Gap:** No glossary/convention defined. Status: SPECIFICATION_READY.

### RT-4: Every interactive island has a verified static fallback
All React islands use the `useHydrated` pattern; each ops calculator ships a precomputed static fallback table; the no-JS a11y gate passes (TN2). *(maps → T3, U3, T4)*
**Gap:** No components exist yet. Status: NOT_SATISFIED.

### RT-5: Content schema enforces freshness + volatility
`content.config.ts` extends `docsSchema` with `last_reviewed`, `decision_guidance`, and `volatility` (stable | volatile); a check flags content overdue per its tier (TN4). *(maps → T2, O1)*
**Gap:** No content config exists. Status: SPECIFICATION_READY.

### RT-6: The verify suite runs at build and fails closed
A multi-check suite (template integrity, frontmatter, pages-built, page skeleton, no-JS a11y, no artifacts, internal links, no fenced mermaid, freshness) gates `npm run verify` and fails the build on any violation. *(maps → O2, U4)*
**Gap:** No scripts exist. Status: NOT_SATISFIED.

### RT-7: Internal links resolve under the base path
A build-time rehype plugin prefixes the deploy base onto in-content absolute links; a link-integrity check fails the build on broken internal links (DRT-6). *(maps → T6, O3)*
**Gap:** No config/scripts exist. Status: NOT_SATISFIED.

### RT-8: A topic depth/template standard exists
Every topic follows a consistent skeleton and meets a "decision-guidance or runbook depth" bar (not summaries); enforced by a skeleton check + `decision_guidance` frontmatter. *(maps → U1, U4, B2)*
**Gap:** No template defined. Status: SPECIFICATION_READY.

### RT-9: Per-cluster completion is tracked and gates publishing
A roadmap/tracking artifact lists planned vs published clusters; navigation exposes only clusters that pass the full verify suite; partial clusters stay off-nav (TN3, B4/O4). *(maps → B4, O4)*
**Gap:** No tracking artifact exists. Status: SPECIFICATION_READY.

### RT-10: No telemetry; clean dependency posture
No analytics, cookies, or third-party runtime scripts; dependencies pinned via committed lockfile. *(maps → S1, S3)*
**Gap:** Holds by default but unverified until the scaffold lands with the right config. Status: PARTIAL.

---

## Solution Space

**BINDING CONSTRAINT: RT-2** (content cluster map) — options are ordered by how directly they let us nail the architecture without re-solving the inspiration's already-proven infrastructure.

### Option A: Fork-and-replace
Clone `system_design_primer` wholesale, delete its content, swap in IT-Ops clusters + sidebar.
- **Satisfies fast:** RT-1, RT-4, RT-5, RT-6, RT-7 (infra inherited verbatim).
- **Still to design:** RT-2, RT-3, RT-8, RT-9.
- **Risk:** drags 25 clusters of system-design artifacts, `BASE`/title/branding cruft; `check-no-artifacts` and B4 (no half-empty) fight the leftovers. Reversibility: **TWO_WAY**. Complexity: Low.

### Option B: Clean-room rebuild
New Astro/Starlight project from scratch; rebuild components + verify suite tailored to IT-Ops.
- **Satisfies (eventually):** all RTs, best fit.
- **Risk:** re-solves the already-solved no-JS island, base-link, and verify-suite problems; slowest path; high chance of regressions the inspiration already fixed. Reversibility: **REVERSIBLE_WITH_COST** (large sunk effort). Complexity: High.

### Option C: Template-extract clean starter  ← Recommended
Extract the inspiration's *reusable* scaffold (astro.config patterns incl. `rehypeBaseLinks`, the `useHydrated` islands, the `scripts/` verify suite, `content.config.ts` shape) into a clean starter, then layer the IT-Ops content architecture on top.
- **Satisfies:** RT-1, RT-4, RT-5, RT-6, RT-7 (proven infra, no system-design baggage) + a clean canvas for the binding constraint RT-2 and RT-3/8/9.
- **Why it wins:** directly serves the binding constraint (clean slate for the cluster architecture) while inheriting the hard-won a11y/island/verify machinery; no artifact cruft to fight. Reversibility: **TWO_WAY**. Complexity: Medium.

**Recommendation: Option C.** All four m2 tensions validated as CONFIRMED against it.
