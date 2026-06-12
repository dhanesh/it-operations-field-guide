// ─────────────────────────────────────────────────────────────────────────────
// clusters.ts — THE SINGLE SOURCE OF TRUTH for the content architecture.
//
// This file is the binding constraint of the project (RT-2 / RT-9). The full
// 16-cluster content map lives here and ONLY here: the Starlight sidebar, the
// roadmap, freshness checks and any nav derive from this array — nothing
// hardcodes the structure elsewhere.
//
// Invariants enforced by this file:
//   • B4/RT-9 — `published: false` for every cluster initially. Content is
//     authored in later tasks; nothing appears in the sidebar until a cluster
//     is explicitly published. `publishedClusters()` / `sidebarFromClusters()`
//     are the only sanctioned ways to read the *visible* structure.
//   • B1 — generic IT-service-management vocabulary throughout. The literal
//     framework acronym is deliberately absent; we use lane/practice names.
// ─────────────────────────────────────────────────────────────────────────────

/** The four learning lanes the clusters are grouped into. */
export type Lane = 'Foundations' | 'ServiceOps' | 'SRE' | 'Bridge';

/** A single leaf topic within a cluster. */
export interface Topic {
  /** URL-safe slug, RELATIVE to the cluster (no cluster prefix). */
  slug: string;
  /** Human-readable label shown in the sidebar. */
  label: string;
}

/** A top-level content cluster — one sidebar group, one overview page + topics. */
export interface Cluster {
  /** URL-safe slug; also the content sub-directory name. */
  slug: string;
  /** Human-readable label shown as the sidebar group heading. */
  label: string;
  /** Which of the four learning lanes this cluster belongs to. */
  lane: Lane;
  /** Slug of the cluster's overview/landing page (always the bare cluster slug). */
  overviewSlug: string;
  /** Leaf topics, in authoring order, rendered after the overview link. */
  topics: Topic[];
  /** B4/RT-9 — only published clusters appear in nav. False until authored. */
  published: boolean;
  /** Fixed display order across the whole site (1-based). */
  order: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// THE 16-CLUSTER MAP. Order is fixed (RT-2). All start unpublished (B4).
// ─────────────────────────────────────────────────────────────────────────────
export const clusters: readonly Cluster[] = [
  {
    slug: 'service-operations-foundations',
    label: 'Service Operations Foundations',
    lane: 'Foundations',
    overviewSlug: 'service-operations-foundations',
    published: false,
    order: 1,
    topics: [
      { slug: 'value-and-services', label: 'Value, services & outcomes' },
      { slug: 'practices-and-processes', label: 'Practices vs processes' },
      { slug: 'roles-and-responsibilities', label: 'Roles & responsibilities' },
      { slug: 'service-lifecycle', label: 'The service lifecycle' },
      { slug: 'glossary', label: 'Core vocabulary' },
    ],
  },
  {
    slug: 'incident-management',
    label: 'Incident Management',
    lane: 'ServiceOps',
    overviewSlug: 'incident-management',
    published: false,
    order: 2,
    topics: [
      { slug: 'lifecycle', label: 'Incident lifecycle' },
      { slug: 'prioritization', label: 'Impact, urgency & priority' },
      { slug: 'escalation', label: 'Escalation & swarming' },
      { slug: 'major-incidents', label: 'Major incident handling' },
      { slug: 'communication', label: 'Stakeholder communication' },
    ],
  },
  {
    slug: 'problem-management',
    label: 'Problem Management',
    lane: 'ServiceOps',
    overviewSlug: 'problem-management',
    published: false,
    order: 3,
    topics: [
      { slug: 'reactive-vs-proactive', label: 'Reactive vs proactive' },
      { slug: 'root-cause-analysis', label: 'Root cause analysis' },
      { slug: 'known-errors', label: 'Known errors & workarounds' },
      { slug: 'error-control', label: 'Error control & remediation' },
      { slug: 'trend-analysis', label: 'Trend & pattern analysis' },
    ],
  },
  {
    slug: 'change-enablement',
    label: 'Change Enablement',
    lane: 'ServiceOps',
    overviewSlug: 'change-enablement',
    published: false,
    order: 4,
    topics: [
      { slug: 'change-types', label: 'Standard, normal & emergency' },
      { slug: 'risk-assessment', label: 'Risk & impact assessment' },
      { slug: 'approval-and-authorities', label: 'Approvals & change authorities' },
      { slug: 'change-calendar', label: 'Scheduling & change calendar' },
      { slug: 'change-models', label: 'Change models & automation' },
    ],
  },
  {
    slug: 'service-request-fulfillment',
    label: 'Service Request Fulfillment',
    lane: 'ServiceOps',
    overviewSlug: 'service-request-fulfillment',
    published: false,
    order: 5,
    topics: [
      { slug: 'request-catalog', label: 'The request catalog' },
      { slug: 'self-service', label: 'Self-service & portals' },
      { slug: 'fulfillment-workflows', label: 'Fulfillment workflows' },
      { slug: 'approvals-and-sla', label: 'Approvals & request SLAs' },
      { slug: 'automation', label: 'Request automation' },
    ],
  },
  {
    slug: 'service-level-management',
    label: 'Service Level Management',
    lane: 'ServiceOps',
    overviewSlug: 'service-level-management',
    published: false,
    order: 6,
    topics: [
      { slug: 'slas-olas-ucs', label: 'SLAs, OLAs & underpinning contracts' },
      { slug: 'service-targets', label: 'Defining service targets' },
      { slug: 'measurement-and-reporting', label: 'Measurement & reporting' },
      { slug: 'service-reviews', label: 'Service reviews & improvement' },
      { slug: 'breach-management', label: 'Breach handling & penalties' },
    ],
  },
  {
    slug: 'configuration-asset-management',
    label: 'Configuration & Asset Management',
    lane: 'ServiceOps',
    overviewSlug: 'configuration-asset-management',
    published: false,
    order: 7,
    topics: [
      { slug: 'cmdb-and-cis', label: 'The CMDB & configuration items' },
      { slug: 'relationships-and-mapping', label: 'Relationships & service maps' },
      { slug: 'asset-lifecycle', label: 'Asset lifecycle & inventory' },
      { slug: 'discovery', label: 'Discovery & reconciliation' },
      { slug: 'data-quality', label: 'Data accuracy & governance' },
    ],
  },
  {
    slug: 'release-deployment-management',
    label: 'Release & Deployment Management',
    lane: 'ServiceOps',
    overviewSlug: 'release-deployment-management',
    published: false,
    order: 8,
    topics: [
      { slug: 'release-planning', label: 'Release planning & policy' },
      { slug: 'deployment-models', label: 'Deployment models' },
      { slug: 'release-pipelines', label: 'Build, test & release pipelines' },
      { slug: 'rollback-and-backout', label: 'Rollback & back-out plans' },
      { slug: 'early-life-support', label: 'Early-life support & handover' },
    ],
  },
  {
    slug: 'slo-error-budgets',
    label: 'SLOs & Error Budgets',
    lane: 'SRE',
    overviewSlug: 'slo-error-budgets',
    published: false,
    order: 9,
    topics: [
      { slug: 'sli-design', label: 'Choosing good SLIs' },
      { slug: 'slo-targets', label: 'Setting SLO targets' },
      { slug: 'error-budgets', label: 'Error budgets explained' },
      { slug: 'burn-rate-alerting', label: 'Burn-rate alerting' },
      { slug: 'policy-and-enforcement', label: 'Error-budget policy' },
    ],
  },
  {
    slug: 'monitoring-observability',
    label: 'Monitoring & Observability',
    lane: 'SRE',
    overviewSlug: 'monitoring-observability',
    published: false,
    order: 10,
    topics: [
      { slug: 'metrics-logs-traces', label: 'Metrics, logs & traces' },
      { slug: 'the-four-golden-signals', label: 'The four golden signals' },
      { slug: 'instrumentation', label: 'Instrumentation & telemetry' },
      { slug: 'dashboards', label: 'Dashboards & visualization' },
      { slug: 'observability-vs-monitoring', label: 'Observability vs monitoring' },
    ],
  },
  {
    slug: 'oncall-incident-response',
    label: 'On-Call & Incident Response',
    lane: 'SRE',
    overviewSlug: 'oncall-incident-response',
    published: false,
    order: 11,
    topics: [
      { slug: 'oncall-rotations', label: 'On-call rotations & handoffs' },
      { slug: 'alerting-and-paging', label: 'Alerting & paging hygiene' },
      { slug: 'incident-command', label: 'Incident command system' },
      { slug: 'runbooks', label: 'Runbooks & playbooks' },
      { slug: 'sustainable-oncall', label: 'Sustainable on-call & toil load' },
    ],
  },
  {
    slug: 'postmortems',
    label: 'Postmortems',
    lane: 'SRE',
    overviewSlug: 'postmortems',
    published: false,
    order: 12,
    topics: [
      { slug: 'blameless-culture', label: 'Blameless culture' },
      { slug: 'writing-postmortems', label: 'Writing a postmortem' },
      { slug: 'contributing-factors', label: 'Contributing factors & systems thinking' },
      { slug: 'action-items', label: 'Action items & follow-through' },
      { slug: 'learning-reviews', label: 'Incident learning reviews' },
    ],
  },
  {
    slug: 'toil-automation',
    label: 'Toil & Automation',
    lane: 'SRE',
    overviewSlug: 'toil-automation',
    published: false,
    order: 13,
    topics: [
      { slug: 'defining-toil', label: 'What counts as toil' },
      { slug: 'measuring-toil', label: 'Measuring & budgeting toil' },
      { slug: 'automation-strategy', label: 'Automation strategy' },
      { slug: 'self-healing', label: 'Self-healing systems' },
      { slug: 'toil-vs-engineering', label: 'Balancing toil & project work' },
    ],
  },
  {
    slug: 'capacity-performance',
    label: 'Capacity & Performance',
    lane: 'SRE',
    overviewSlug: 'capacity-performance',
    published: false,
    order: 14,
    topics: [
      { slug: 'demand-forecasting', label: 'Demand forecasting' },
      { slug: 'capacity-planning', label: 'Capacity planning' },
      { slug: 'load-and-stress-testing', label: 'Load & stress testing' },
      { slug: 'performance-tuning', label: 'Performance tuning' },
      { slug: 'cost-and-efficiency', label: 'Cost & efficiency' },
    ],
  },
  {
    slug: 'service-ops-sre-bridge',
    label: 'Service Ops ↔ SRE Bridge',
    lane: 'Bridge',
    overviewSlug: 'service-ops-sre-bridge',
    published: false,
    order: 15,
    topics: [
      { slug: 'mapping-the-vocabularies', label: 'Mapping the two vocabularies' },
      { slug: 'incidents-both-worlds', label: 'Incidents in both worlds' },
      { slug: 'change-vs-release', label: 'Change enablement vs release engineering' },
      { slug: 'slas-vs-slos', label: 'SLAs vs SLOs' },
      { slug: 'unified-operating-picture', label: 'A unified operating picture' },
    ],
  },
  {
    slug: 'operating-model-culture',
    label: 'Operating Model & Culture',
    lane: 'Bridge',
    overviewSlug: 'operating-model-culture',
    published: false,
    order: 16,
    topics: [
      { slug: 'team-topologies', label: 'Team topologies & ownership' },
      { slug: 'ways-of-working', label: 'Ways of working' },
      { slug: 'continual-improvement', label: 'Continual improvement' },
      { slug: 'metrics-and-maturity', label: 'Metrics & operational maturity' },
      { slug: 'adopting-change', label: 'Adopting & sustaining change' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Derived views — the ONLY sanctioned readers of the visible structure.
// ─────────────────────────────────────────────────────────────────────────────

/** Published clusters only (B4/RT-9), sorted by their fixed `order`. */
export function publishedClusters(): Cluster[] {
  return clusters
    .filter((c) => c.published)
    .slice()
    .sort((a, b) => a.order - b.order);
}

/** A Starlight sidebar group item (either a link or, via items, a group). */
interface SidebarLink {
  label: string;
  slug: string;
}
interface SidebarGroup {
  label: string;
  collapsed: boolean;
  items: SidebarLink[];
}

/**
 * Map published clusters → Starlight sidebar groups (U4-style nav).
 * Each group lists the Overview link first, then the cluster's topics, with
 * topic slugs namespaced under the cluster slug. Groups start collapsed.
 * Returns `[]` while nothing is published — the nav stays empty until content
 * lands (B4/RT-9).
 */
export function sidebarFromClusters(): SidebarGroup[] {
  return publishedClusters().map((cluster) => ({
    label: cluster.label,
    collapsed: true,
    items: [
      { label: 'Overview', slug: cluster.overviewSlug },
      ...cluster.topics.map((topic) => ({
        label: topic.label,
        slug: `${cluster.slug}/${topic.slug}`,
      })),
    ],
  }));
}
