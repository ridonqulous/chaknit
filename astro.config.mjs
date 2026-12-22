// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // ─────────────────────────────────────────────────────────────────────────
  // FASE 5 — når chaknit.dk peger på GitHub Pages, ændres disse to linjer til:
  //     site: 'https://chaknit.dk',
  //     (og `base` slettes helt)
  // Indtil da udgives siden på ridonqulous.github.io/chaknit, og derfor skal
  // `base` være sat. Alle håndskrevne links går gennem sti() i src/lib/site.ts,
  // så skiftet er netop de to linjer og ikke en gennemgang af alle skabeloner.
  // ─────────────────────────────────────────────────────────────────────────
  site: 'https://ridonqulous.github.io',
  base: '/chaknit',

  trailingSlash: 'ignore',
  image: {
    // Alle <Image> får srcset/sizes automatisk med mindre de fravælger det.
    layout: 'constrained',
    responsiveStyles: true,
  },
});
