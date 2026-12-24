/**
 * Stopper byggeriet hvis der er havnet et billede i src/assets som Astro ikke
 * kan optimere — i praksis næsten altid en .heic-fil fra en iPhone eller iPad.
 *
 * Hvorfor vi fejler i stedet for bare at advare: sharp kan ikke afkode HEIC
 * (den indbyggede libheif har kun AV1-afkoderen, ikke HEVC). Siden Astro 6.2.2
 * crasher byggeriet ikke længere på billeder sharp ikke forstår — det sender dem
 * urørt videre med en advarsel. Resultatet ville være et billede der ser fint ud
 * i Safari og er helt tomt i Chrome og Firefox. Den slags fejl vil vi hellere
 * opdage her end hos de besøgende.
 */
import { readdir } from 'node:fs/promises';
import { join, extname, relative } from 'node:path';

const ROD = 'src/assets';
const TILLADTE = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg']);
const IGNORERES = new Set(['.ds_store', 'icon\r', 'thumbs.db']);

async function alleFiler(dir) {
  const fundet = [];
  let indhold;
  try {
    indhold = await readdir(dir, { withFileTypes: true });
  } catch (err) {
    if (err.code === 'ENOENT') return fundet;
    throw err;
  }
  for (const punkt of indhold) {
    const sti = join(dir, punkt.name);
    if (punkt.isDirectory()) fundet.push(...(await alleFiler(sti)));
    else fundet.push(sti);
  }
  return fundet;
}

const filer = await alleFiler(ROD);
const problemer = filer.filter((f) => {
  const navn = f.split('/').pop().toLowerCase();
  if (IGNORERES.has(navn) || navn.startsWith('.')) return false;
  return !TILLADTE.has(extname(f).toLowerCase());
});

if (problemer.length > 0) {
  const heic = problemer.filter((f) => /\.heic$/i.test(f));
  console.error('\n✗ Billedformat kan ikke bruges:\n');
  for (const f of problemer) console.error(`    ${relative('.', f)}`);
  if (heic.length > 0) {
    console.error(
      '\n  HEIC er iPhone/iPad-formatet. Det kan ikke optimeres, og det vises\n' +
        '  ikke i Chrome og Firefox. Sådan undgår du det fremover:\n' +
        '    Indstillinger → Kamera → Formater → "Mest kompatibel"\n' +
        '  De eksisterende filer kan konverteres i Forhåndsvisning på Mac:\n' +
        '    Åbn billedet → Arkiv → Eksportér → Format: JPEG\n',
    );
  }
  console.error(`  Tilladte formater: ${[...TILLADTE].join(', ')}\n`);
  process.exit(1);
}

// ── Forældreløse billeder ───────────────────────────────────────────────
// Sletter man et stykke strik i CMS'et, bliver billederne liggende i repoet.
// Det går ikke i stykker af det, men filerne hober sig op. Vi advarer i
// stedet for at fejle: man kan sagtens nå at lægge et billede op, før
// teksten er skrevet færdig.
const { readFile } = await import('node:fs/promises');
const brugt = new Set();
for (const mappe of ['src/content/strik', 'src/content/sider']) {
  let indhold;
  try {
    indhold = await readdir(mappe);
  } catch {
    continue;
  }
  for (const f of indhold.filter((n) => n.endsWith('.md'))) {
    const tekst = await readFile(join(mappe, f), 'utf8');
    for (const m of tekst.matchAll(/\/src\/assets\/[^\s"']+/g)) {
      brugt.add(m[0].replace(/^\//, ''));
    }
  }
}

// Nogle billeder importeres direkte i koden (fx logoet i headeren) i stedet
// for at stå i en markdown-fil. Dem skal vi ikke advare om.
const kildetekst = (
  await Promise.all(
    (await alleFiler('src'))
      .filter((f) => /\.(astro|ts|mjs|js)$/.test(f))
      .map((f) => readFile(f, 'utf8')),
  )
).join('\n');

const forældreløse = filer.filter(
  (f) => !brugt.has(f) && !f.includes('/.') && !kildetekst.includes(f.split('/').pop()),
);
if (forældreløse.length > 0) {
  console.warn(
    `\n⚠ ${forældreløse.length} billede(r) bruges ikke af noget indhold:`,
  );
  for (const f of forældreløse) console.warn(`    ${relative('.', f)}`);
  console.warn(
    '  Sletter man et stykke i CMS\'et, bliver billedet liggende. Kan fjernes\n' +
      '  i repoet, hvis det ikke skal bruges igen.\n',
  );
}

console.log(`✓ ${filer.length} billedfiler, alle i et format Astro kan optimere`);
