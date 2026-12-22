/**
 * Holder .pages.yml og src/content.config.ts op mod hinanden.
 *
 * Hvorfor: skemaet i Astro og felterne i CMS'et er to forskellige filer, der
 * beskriver det samme. Retter man det ene og glemmer det andet, opdager man
 * det først, når HUN sidder og ikke kan gemme — eller når hun gemmer noget,
 * byggeriet bagefter afviser. Det er den værste rækkefølge at opdage det i.
 */
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const cms = parse(readFileSync('.pages.yml', 'utf8'));
const ts = readFileSync('src/content.config.ts', 'utf8');

/** Plukker feltnavnene ud af ét z.object({...}) i skemafilen. */
function skemaFelter(kollektion) {
  const start = ts.indexOf(`const ${kollektion} = defineCollection(`);
  if (start === -1) throw new Error(`fandt ikke kollektionen "${kollektion}"`);
  const skemaStart = ts.indexOf('schema: z.object({', start);
  if (skemaStart === -1) throw new Error(`fandt ikke schema for "${kollektion}"`);

  // Find den matchende afsluttende parentes, så vi ikke gætter på indrykning.
  let i = ts.indexOf('{', skemaStart + 'schema: z.object'.length);
  let dybde = 0;
  let slut = -1;
  for (let j = i; j < ts.length; j++) {
    if (ts[j] === '{') dybde++;
    else if (ts[j] === '}') {
      dybde--;
      if (dybde === 0) { slut = j; break; }
    }
  }
  if (slut === -1) throw new Error(`kunne ikke læse schema for "${kollektion}"`);

  // Kommentarer væk først — de står mellem felterne og forstyrrer opdelingen.
  const blok = ts
    .slice(i + 1, slut)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  // Del op på nøgler i øverste niveau af objektet.
  const træf = [...blok.matchAll(/^[ \t]{4}(\w+)\s*:/gm)];
  const felter = new Map();
  træf.forEach((m, n) => {
    const fra = m.index + m[0].length;
    const til = n + 1 < træf.length ? træf[n + 1].index : blok.length;
    const værdi = blok.slice(fra, til);
    felter.set(m[1], !/\.optional\(\)/.test(værdi));
  });
  if (felter.size === 0) throw new Error(`læste nul felter for "${kollektion}" — tjek udtrækket`);
  return felter;
}

const par = [
  { kollektion: 'strik', cmsNavn: 'strik' },
  { kollektion: 'sider', cmsNavn: 'forside' },
  { kollektion: 'sider', cmsNavn: 'om-mig' },
];

let fejl = 0;
for (const { kollektion, cmsNavn } of par) {
  const skema = skemaFelter(kollektion);
  const indgang = cms.content.find((c) => c.name === cmsNavn);
  if (!indgang) {
    console.error(`✗ .pages.yml mangler "${cmsNavn}"`);
    fejl++;
    continue;
  }
  // "body" er markdown-teksten under frontmatter og står ikke i skemaet.
  const cmsFelter = new Map(
    indgang.fields.filter((f) => f.name !== 'body').map((f) => [f.name, !!f.required]),
  );

  for (const [navn, påkrævet] of skema) {
    if (!cmsFelter.has(navn)) {
      console.error(`✗ ${cmsNavn}: skemaet har "${navn}", men CMS'et har ikke feltet`);
      fejl++;
    } else if (påkrævet && !cmsFelter.get(navn)) {
      console.error(
        `✗ ${cmsNavn}: "${navn}" er påkrævet i skemaet, men ikke markeret required i CMS'et`,
      );
      fejl++;
    }
  }
  for (const navn of cmsFelter.keys()) {
    if (!skema.has(navn)) {
      console.error(`✗ ${cmsNavn}: CMS'et har feltet "${navn}", som skemaet ikke kender`);
      fejl++;
    }
  }
}

// Billedmapperne i CMS'et skal pege ind i src/, ellers optimerer Astro dem ikke.
for (const m of cms.media) {
  if (!m.input.startsWith('src/')) {
    console.error(`✗ mediebiblioteket "${m.name}" lægger filer i ${m.input} — skal ligge i src/`);
    fejl++;
  }
  if (m.output !== `/${m.input}`) {
    console.error(`✗ mediebiblioteket "${m.name}": output bør være /${m.input}, er "${m.output}"`);
    fejl++;
  }
  if (m.extensions?.some((e) => /heic|heif/i.test(e))) {
    console.error(`✗ mediebiblioteket "${m.name}" tillader HEIC — det kan ikke optimeres`);
    fejl++;
  }
}

if (fejl > 0) {
  console.error(`\n${fejl} uoverensstemmelse(r) mellem .pages.yml og skemaet.\n`);
  process.exit(1);
}
console.log('✓ .pages.yml og indholdsskemaet passer sammen');
