import type { ImageMetadata } from 'astro';

/**
 * Billederne ligger i src/ (ikke public/), fordi kun src/ bliver kørt gennem
 * Astros billedoptimering. CMS'et gemmer stien som tekst, så vi slår den op i
 * dette kort, der laves på byggetidspunktet.
 *
 * Bemærk at .heic med vilje IKKE er med: sharp kan ikke afkode HEIC (kun AVIF),
 * så et HEIC-billede ville blive sendt urørt videre og vise sig som et tomt felt
 * i Chrome og Firefox. scripts/check-images.mjs stopper byggeriet i stedet.
 */
const BILLEDER = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP,avif,AVIF}',
  { eager: true },
);

/** Gør "src/assets/x.jpg", "./src/assets/x.jpg" m.m. til "/src/assets/x.jpg". */
function normaliser(sti: string): string {
  return '/' + sti.trim().replace(/^\.?\/*/, '');
}

export function findBillede(sti: string): ImageMetadata {
  const nøgle = normaliser(sti);
  const fundet = BILLEDER[nøgle];
  if (!fundet) {
    const kendte = Object.keys(BILLEDER).sort().join('\n  ');
    throw new Error(
      `Billedet "${sti}" findes ikke.\n` +
        `Søgte efter: ${nøgle}\n` +
        `Tilgængelige billeder:\n  ${kendte || '(ingen)'}`,
    );
  }
  return fundet.default;
}

/**
 * Alt-tekst genereres automatisk ud fra navnet, så hun aldrig skal skrive den.
 * `alt_tekst` i frontmatter overskriver beskrivelsen hvis den er sat.
 */
export function altTekst(
  navn: string,
  indeks: number,
  antal: number,
  override?: string,
): string {
  const grund = override?.trim() || `Håndstrikket ${navn.toLowerCase()}`;
  return antal > 1 ? `${grund} (billede ${indeks + 1} af ${antal})` : grund;
}
