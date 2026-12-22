import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Et "strik" = ét strikket stykke.
 *
 * `beskrivelse` ligger med vilje i selve markdown-brødteksten (ikke i
 * frontmatter), så der kan skrives flere afsnit i CMS'ets teksteditor.
 *
 * Billedstier gemmes som tekst ("/src/assets/strik/foo.jpg") og slås op i
 * src/lib/images.ts. Det er med vilje: Pages CMS skriver stier fra roden af
 * repoet, ikke stier relativt til markdown-filen, så `image()`-helperen fra
 * astro:content kan ikke bruges her.
 */
const strik = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/strik' }),
  schema: z.object({
    navn: z.string().min(1, 'navn må ikke være tomt'),
    billeder: z
      .array(z.string().min(1))
      .min(1, 'der skal være mindst ét billede'),
    garn: z.string().optional(),
    stoerrelse: z.string().optional(),
    status: z.enum(['ledig', 'bestilling', 'visning']),
    /**
     * Fuld dato, men kun året vises på siden. Datoen findes udelukkende for at
     * kunne sortere to stykker fra samme år i den rigtige rækkefølge — med et
     * årstal alene var rækkefølgen inden for året udefineret.
     * I CMS'et er feltet en datovælger der foreslår dagen i dag.
     */
    dato: z.coerce.date(),
    /** Valgfri: overskriver den automatiske alt-tekst. */
    alt_tekst: z.string().optional(),
  }),
});

/**
 * Løse sider hun selv kan rette: forsidens intro og "Om mig".
 * Brødteksten er markdown-teksten, så der kan skrives flere afsnit.
 */
const sider = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sider' }),
  schema: z.object({
    titel: z.string().min(1),
    billede: z.string().optional(),
    billede_alt: z.string().optional(),
  }),
});

export const collections = { strik, sider };
