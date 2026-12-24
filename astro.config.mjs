// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Siden ligger i roden af sit eget domæne. `base` er derfor væk; sti() i
  // src/lib/site.ts falder tilbage til "/" af sig selv.
  site: 'https://chaknit.dk',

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
