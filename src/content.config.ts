import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro:schema';

// RT-5 / O1 / TN4: Extend the Starlight docs schema so every topic can declare
// its freshness and decision posture as first-class, queryable frontmatter.
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // O1 / RT-5 — ISO date (YYYY-MM-DD) the topic was last reviewed.
        // Freshness checks compare this against the volatility tier's window.
        // Unquoted YAML dates parse to a JS Date, so accept both Date and string
        // and normalise to an ISO date string — authors needn't quote the date.
        last_reviewed: z
          .union([z.string(), z.date()])
          .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v))
          .optional(),
        // U1 — whether the topic offers explicit decision guidance
        // (when to use / when NOT), so it can be surfaced as decision-oriented.
        decision_guidance: z.boolean().optional(),
        // TN4 / O1 — content freshness tier. 'volatile' content must be
        // reviewed within 12 months; 'stable' content within 24 months.
        volatility: z.enum(['stable', 'volatile']).optional(),
        // RT-8 / U2 — page role. 'overview' marks a cluster landing page that
        // orients + links to topics and is exempt from the 8-section topic
        // skeleton (it is not a topic). Topics omit this or set 'topic'.
        page_type: z.enum(['overview', 'topic']).optional(),
      }),
    }),
  }),
};
