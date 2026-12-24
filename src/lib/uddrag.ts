/**
 * Laver en kort, ren tekst ud af markdown til brug i meta-beskrivelsen og i
 * forhåndsvisningen, når linket deles. Ingen markdown-parser — teksterne her
 * er korte afsnit uden tabeller og billeder, så det ville være at skyde gråspurve.
 */
export function uddrag(markdown: string, maks = 155): string {
  const ren = markdown
    .replace(/^---[\s\S]*?---/, '') // frontmatter, hvis den følger med
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // billeder
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> bare teksten
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (ren.length <= maks) return ren;
  // Klip ved sidste mellemrum, så et ord ikke knækkes midt over.
  const klippet = ren.slice(0, maks);
  const sidsteMellemrum = klippet.lastIndexOf(' ');
  return (sidsteMellemrum > maks * 0.6 ? klippet.slice(0, sidsteMellemrum) : klippet).trimEnd() + '…';
}
