// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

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
    layout: 'constrained',
    responsiveStyles: true,
  },

  // Astro henter skrifttypen hjem ved byggetid og serverer den fra vores eget
  // domæne. Dermed sendes der ingen forespørgsel til Google når nogen besøger
  // siden — ingen tredjepart, ingen cookiebanner, og den loader hurtigere.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Archivo',
      cssVariable: '--skrift-archivo',
      weights: [400, 500, 600, 700, 800],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
    },
  ],
});
