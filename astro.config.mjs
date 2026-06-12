// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import { sidebarFromClusters } from './src/clusters.ts';

// Single source of truth for the deploy base path. Used for `base` AND to
// rewrite in-content absolute links (see rehypeBaseLinks below).
const BASE = '/it-operations-field-guide';

// rehype plugin: prefix the deploy base onto absolute, in-content internal links.
// Markdown/MDX links written as `/cluster/page/` are NOT base-prefixed by Astro,
// so under a project-page base they 404. This rewrites them at build time, so
// authors keep writing clean `/cluster/page/` links and they resolve everywhere.
// Dependency-free walk over the HTML AST (no unist-util-visit needed).
/** @param {{ base?: string }} [opts] */
function rehypeBaseLinks(opts = {}) {
  const prefix = (opts.base || '').replace(/\/$/, '');
  /** @param {any} node */
  const fix = (node) => {
    if (
      node.type === 'element' &&
      node.tagName === 'a' &&
      node.properties &&
      typeof node.properties.href === 'string'
    ) {
      const h = node.properties.href;
      // only internal absolute links not already under the base
      if (h.startsWith('/') && !h.startsWith('//') && h !== prefix && !h.startsWith(prefix + '/')) {
        node.properties.href = prefix + h;
      }
    }
    if (node.children) for (const child of node.children) fix(child);
  };
  /** @param {any} tree */
  return (tree) => fix(tree);
}

// IT Operations Field Guide — Astro + Starlight static docs site (T1, T4).
// React integration enables interactive islands later (U3 / RT-3).
// No analytics, no third-party scripts, no cookies (S1 / RT-10).
export default defineConfig({
  // GitHub Pages PROJECT page: served under a sub-path. The repo
  // publishes to dhanesh.github.io/it-operations-field-guide/.
  // `base` must match the repo name so internal links/assets resolve.
  site: 'https://dhanesh.github.io',
  base: BASE,
  markdown: {
    rehypePlugins: [[rehypeBaseLinks, { base: BASE }]],
  },
  integrations: [
    react(),
    starlight({
      title: 'IT Operations Field Guide',
      description:
        'A practitioner primer for mastering IT service operations and site reliability engineering.',
      // Bring the active topic into focus in the sidebar on load: scroll the
      // sidebar's own scroll-pane (never the window) so the current page —
      // inside its auto-expanded, collapsed group — is centred and visible.
      head: [
        {
          tag: 'script',
          content: `
            (function () {
              function focusActive() {
                try {
                  var link = document.querySelector('nav[aria-label="Main"] a[aria-current="page"]');
                  if (!link) return;
                  var pane = link.closest('.sidebar-pane');
                  if (!pane) { link.scrollIntoView({ block: 'center' }); return; }
                  var lr = link.getBoundingClientRect();
                  var pr = pane.getBoundingClientRect();
                  if (lr.top < pr.top || lr.bottom > pr.bottom) {
                    pane.scrollTop += (lr.top - pr.top) - pane.clientHeight / 2 + link.offsetHeight / 2;
                  }
                } catch (e) {}
              }
              document.addEventListener('DOMContentLoaded', focusActive);
              document.addEventListener('astro:page-load', focusActive);
            })();
          `,
        },
      ],
      // U4 / RT-2 / RT-9: the cluster sidebar is DERIVED, never hardcoded.
      // `sidebarFromClusters()` reads the 16-cluster map in src/clusters.ts and
      // emits only PUBLISHED clusters (B4) — empty until content lands. The
      // static top-level entries below are standalone guide pages whose content
      // files are authored in a later task.
      sidebar: [
        { label: 'Overview', slug: '' },
        { label: 'Standards landscape', slug: 'standards-landscape' },
        { label: 'Roadmap', slug: 'roadmap' },
        ...sidebarFromClusters(),
      ],
    }),
  ],

  // Build environments that SYMLINK node_modules (Paketo/Cloud Native Buildpacks,
  // pnpm, Nix) can break Astro's compile-metadata cache: the .astro compiler keys a
  // module by one path while Vite requests its style virtual-module by the resolved
  // symlink path → "No cached compile metadata found". Don't resolve symlinks so
  // both sides use the same path. (No effect on a normal local build.)
  vite: {
    resolve: { preserveSymlinks: true },
  },
});
