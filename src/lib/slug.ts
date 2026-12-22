/**
 * Laver en pæn, dansk-venlig slug: "Blå cardigan" -> "blaa-cardigan".
 *
 * Vi bruger bevidst ikke filnavnet fra CMS'et som slug. CMS'et kan finde på at
 * fjerne æ/ø/å i stedet for at omskrive dem, og så bliver URL'en grim eller
 * tvetydig ("bl-cardigan"). Her styrer vi omskrivningen selv.
 */
const OMSKRIVNING: Record<string, string> = {
  æ: 'ae',
  ø: 'oe',
  å: 'aa',
  ä: 'ae',
  ö: 'oe',
  ü: 'ue',
  é: 'e',
  è: 'e',
  ß: 'ss',
};

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[æøåäöüéèß]/g, (c) => OMSKRIVNING[c] ?? c)
    // Fjern resterende accenter (ï -> i, ñ -> n ...).
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
