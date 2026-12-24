/**
 * Laver de billeder der vises, når et link deles i en DM, i Messenger eller
 * i en besked.
 *
 * Hvorfor det ikke bare klares med <Image> inde i Astro: de platforme vil
 * have præcis 1200x630. Astros billedtjeneste forstørrer ikke et billede der
 * er mindre end det ønskede, så et foto på 828 px endte som 828x630, mens
 * siden påstod 1200x630 i sine meta-tags. Her har vi fuld kontrol og kan
 * angive de rigtige mål.
 *
 * Billederne lægges i public/og/ og er ikke i git — de laves forfra ved hver
 * bygning, så de altid følger indholdet.
 */
import { readFile, readdir, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';
import { slugify } from '../src/lib/slug.ts';

const UD = 'public/og';
const BREDDE = 1200;
const HØJDE = 630;

/** Henter frontmatter ud af en markdown-fil. */
async function frontmatter(sti) {
  const tekst = await readFile(sti, 'utf8');
  const m = tekst.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) throw new Error(`${sti} mangler frontmatter`);
  return parse(m[1]);
}

/** "/src/assets/strik/x.jpg" -> "src/assets/strik/x.jpg" */
const filsti = (s) => s.replace(/^\/+/, '');

async function lav(kilde, navn) {
  await sharp(kilde)
    // Forstørrer hellere en smule end at lyve om målene: i en beskedtråd
    // vises kortet omkring 500 px bredt, så opskaleringen ses ikke.
    .resize(BREDDE, HØJDE, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(UD, `${navn}.jpg`));
  return navn;
}

await rm(UD, { recursive: true, force: true });
await mkdir(UD, { recursive: true });

const lavet = [];

// ── Ét kort per strik, navngivet efter samme slug som adressen ───────────
for (const fil of (await readdir('src/content/strik')).filter((f) => f.endsWith('.md'))) {
  const data = await frontmatter(join('src/content/strik', fil));
  const første = data.billeder?.[0];
  if (!første) throw new Error(`${fil} har ingen billeder`);
  lavet.push(await lav(filsti(første), slugify(data.navn)));
}

// ── Forside og Om mig ────────────────────────────────────────────────────
for (const [fil, navn] of [
  ['src/content/sider/forside.md', 'forside'],
  ['src/content/sider/om-mig.md', 'om-mig'],
]) {
  const data = await frontmatter(fil);
  if (data.billede) lavet.push(await lav(filsti(data.billede), navn));
}

console.log(`✓ ${lavet.length} delebilleder (${BREDDE}x${HØJDE}): ${lavet.join(', ')}`);
