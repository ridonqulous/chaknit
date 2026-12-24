# Domæne, HTTPS og mail

Opskrift til Otto. Rækkefølgen betyder noget: DNS skal virke, før siden
flyttes over på domænet, ellers er siden utilgængelig i mellemtiden.

Alle værdier herunder er slået op i GitHubs og Fastmails egen dokumentation
den 24. december 2026.

---

## 1. Domænet ind på Cloudflare

1. Opret `chaknit.dk` som site på Cloudflare (gratis plan er rigeligt).
2. Cloudflare giver to navneservere. Skift til dem hos **Dandomain**.
3. Vent til Cloudflare skriver **Active**. Det tager typisk minutter, men kan
   tage op til et døgn.

## 2. DNS-poster i Cloudflare

> **Vigtigt:** alle poster herunder skal stå som **DNS only** — den grå sky,
> ikke den orange. GitHub udsteder selv certifikatet til siden, og det kan
> den ikke, hvis Cloudflare står foran og svarer på forespørgslerne.
> Vil du senere have Cloudflare foran, skal SSL/TLS-tilstanden sættes til
> **Full (strict)** først, ellers går browseren i ring mellem de to.

### Siden (GitHub Pages)

| Type  | Navn | Værdi                  |
|-------|------|------------------------|
| A     | `@`  | `185.199.108.153`      |
| A     | `@`  | `185.199.109.153`      |
| A     | `@`  | `185.199.110.153`      |
| A     | `@`  | `185.199.111.153`      |
| AAAA  | `@`  | `2606:50c0:8000::153`  |
| AAAA  | `@`  | `2606:50c0:8001::153`  |
| AAAA  | `@`  | `2606:50c0:8002::153`  |
| AAAA  | `@`  | `2606:50c0:8003::153`  |
| CNAME | `www`| `ridonqulous.github.io`|

Begge sæt (A og AAAA) skal med — GitHub anbefaler det, fordi IPv6 stadig
ikke er udbredt nok til at stå alene.

**Lav ikke en wildcard-post** (`*.chaknit.dk`). GitHub advarer udtrykkeligt
mod det: det åbner for at andre kan overtage et underdomæne.

### Mail (Fastmail)

Opret først `chaknit.dk` inde i Fastmail. Tilføj så:

| Type  | Navn            | Værdi                                   | Prioritet |
|-------|-----------------|-----------------------------------------|-----------|
| MX    | `@`             | `in1-smtp.messagingengine.com`          | 10        |
| MX    | `@`             | `in2-smtp.messagingengine.com`          | 20        |
| TXT   | `@`             | `v=spf1 include:spf.messagingengine.com ?all` | – |
| CNAME | `fm1._domainkey`| `fm1.chaknit.dk.dkim.fmhosted.com`      | –         |
| CNAME | `fm2._domainkey`| `fm2.chaknit.dk.dkim.fmhosted.com`      | –         |
| CNAME | `fm3._domainkey`| `fm3.chaknit.dk.dkim.fmhosted.com`      | –         |
| TXT   | `_dmarc`        | `v=DMARC1; p=none;`                     | –         |

Alle tre DKIM-poster skal med — Fastmail skriver det eksplicit.

SPF'en slutter med `?all`, ikke `-all`. Det er Fastmails egen anbefaling:
`-all` afviser hårdt og rammer også videresendt post.

DMARC er valgfri. `p=none` overvåger uden at afvise noget og er et fornuftigt
sted at starte.

Mailen bliver `hej@chaknit.dk`. Den står allerede i `src/lib/site.ts`, så
`mailto:`-linkene på siden virker i samme øjeblik postkassen gør.

## 3. Tjek at DNS er slået igennem

```bash
dig +short chaknit.dk A
dig +short chaknit.dk AAAA
dig +short www.chaknit.dk CNAME
dig +short chaknit.dk MX
```

A-posterne skal svare med de fire 185.199.x.153-adresser.

## 3b. Hvis siden ikke vil loade hos dig selv

Næsten altid din egen DNS-cache, der stadig husker den gamle parkeringsside
hos Dandomain. Resten af verden ser det rigtige. Sådan ser du forskellen:

```bash
dig +short chaknit.dk A             # din maskine
dig +short chaknit.dk A @1.1.1.1    # omverdenen
```

Giver de to forskellige svar, er det cachen. Ryd den:

```bash
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

## 4. Flyt siden over på domænet

Når punkt 3 ser rigtigt ud:

1. I `astro.config.mjs`: sæt `site: 'https://chaknit.dk'` og **slet** linjen
   med `base`. Begge linjer er markeret med en kommentar i filen.
2. Læg en fil `public/CNAME` med én linje: `chaknit.dk`
3. Commit og push. GitHub Actions bygger og udgiver.

Fordi alle interne links går gennem `sti()` i `src/lib/site.ts`, er det de to
linjer — ikke en gennemgang af alle skabeloner.

## 5. HTTPS

Efter første udgivelse med CNAME-filen:

1. GitHub → repoets **Settings → Pages**. Custom domain skal stå som
   `chaknit.dk` med et grønt flueben.
2. GitHub bestiller selv et certifikat. Det tager som regel minutter, men der
   står i dokumentationen at det kan tage op til 24 timer.
3. Når certifikatet er klar, bliver **Enforce HTTPS** klikbar. Sæt flueben.

Overvej også GitHub → Settings → Pages → **Verified domains**. Det forhindrer
andre i at pege deres GitHub Pages-side på dit domæne.

## 6. Status — hvad der er gjort

Gjort den 24. december 2026:

- Navneservere peger på Cloudflare (`joel`/`val.ns.cloudflare.com`) ✓
- A- og AAAA-poster på apex giver GitHubs otte adresser ✓
- `public/CNAME` og `site: 'https://chaknit.dk'` ✓
- Custom domain sat på repoet ✓
- GitHub har udstedt certifikat til `chaknit.dk` ✓
- `https://chaknit.dk` og alle undersider svarer 200 ✓
- `ridonqulous.github.io/chaknit` sender videre til domænet ✓

Om `www`: den post ligger bag Cloudflares proxy (orange sky) og ikke som
DNS only. Det viste sig at virke fint — Cloudflare har selv udstedt et
certifikat til `chaknit.dk` og `*.chaknit.dk`, og både `http://www` og
`https://www` sender videre til `https://chaknit.dk`. Den kan blive stående.

**Udestår:**

- `http://chaknit.dk` svarer stadig 200 i stedet for at sende videre til
  https. Enforce HTTPS **er** slået til på repoet, men GitHubs servere har
  ikke taget det til sig endnu. Det plejer at komme af sig selv; GitHub
  skriver selv at der kan gå op til et døgn. Tjek med:
  ```bash
  curl -sI http://chaknit.dk | head -1     # skal blive 301
  ```
  Sker der intet efter et døgn: slå proxy til (orange sky) på apex-posterne
  i Cloudflare og sæt SSL/TLS til **Full (strict)** samt **Always Use
  HTTPS**. Det kan gøres nu, hvor GitHub har sit certifikat.
- Mail hos Fastmail — posterne i afsnit 2 er ikke oprettet endnu.

## 7. Til sidst

```bash
curl -sI https://chaknit.dk | head -1          # skal give 200
curl -sI http://chaknit.dk | head -1           # skal sende videre til https
curl -s https://chaknit.dk | grep -o '<link rel="canonical"[^>]*>'
```

Canonical skal pege på `https://chaknit.dk/`, ikke på github.io.

Del til sidst et link til en strikside i en besked til dig selv og se, at
billedet kommer med.
