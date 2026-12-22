/** Ét sted til alle de værdier der ellers ville ligge spredt i skabelonerne. */
export const SITE = {
  /** Vises i header og <title>. Store/små bogstaver styres i CSS. */
  navn: 'chaknit',
  domaene: 'https://chaknit.dk',
  instagram: 'chaknit',
  email: 'hej@chaknit.dk',
  sprog: 'da',
  beskrivelse: 'Håndstrikkede trøjer og andet strik.',
} as const;

export const INSTAGRAM_PROFIL = `https://instagram.com/${SITE.instagram}`;
/** Åbner en DM-tråd direkte. Teksten kan ikke forudfyldes. */
export const INSTAGRAM_DM = `https://ig.me/m/${SITE.instagram}`;

export function mailtoFor(emne: string): string {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(emne)}`;
}

/**
 * Bygger et internt link med det rigtige base-præfiks foran.
 *
 * Siden ligger lige nu under /chaknit/ på github.io, men kommer til at ligge i
 * roden af chaknit.dk. Går alle interne links gennem denne, er flytningen et
 * spørgsmål om at rette `base` i astro.config.mjs — ikke om at lede efter
 * hårdkodede skråstreger i skabelonerne.
 */
export function sti(p: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${p.replace(/^\/+/, '')}`;
}
