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

## 6. Til sidst

```bash
curl -sI https://chaknit.dk | head -1          # skal give 200
curl -sI http://chaknit.dk | head -1           # skal sende videre til https
curl -s https://chaknit.dk | grep -o '<link rel="canonical"[^>]*>'
```

Canonical skal pege på `https://chaknit.dk/`, ikke på github.io.

Del til sidst et link til en strikside i en besked til dig selv og se, at
billedet kommer med.
