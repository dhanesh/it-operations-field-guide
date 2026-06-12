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
        // O1 / RT-5 — ISO date the topic was last reviewed. Freshness checks
        // compare this against the volatility tier's review window.
        last_reviewed: z.string().optional(),
        // U1 — whether the topic offers explicit decision guidance
        // (when to use / when NOT), so it can be surfaced as decision-oriented.
        decision_guidance: z.boolean().optional(),
        // TN4 / O1 — content freshness tier. 'volatile' content must be
        // reviewed within 12 months; 'stable' content within 24 months.
        volatility: z.enum(['stable', 'volatile']).optional(),
      }),
    }),
  }),
};
