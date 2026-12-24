# chaknit.dk

Statisk Astro-site til chaknit. Udstillingsvindue, ikke webshop: ingen kurv,
ingen priser, ingen "til salg".

Den fulde README (hvordan siden er bygget, udgives og vedligeholdes) skrives i
fase 6. Indtil da, det korte:

```bash
npm install
npm run dev     # lokal forhåndsvisning på http://localhost:4321
npm run build   # tjekker billedformater og bygger til dist/
npm run check   # typer og skabeloner
npm run check:cms    # .pages.yml mod indholdsskemaet
```

Push til `main` udgiver automatisk via GitHub Actions.

## Faser

- [x] Fase 1 — editor afklaret (Pages CMS, gratis, invitation pr. e-mail)
- [x] Fase 2 — stillads, skema, billedpipeline, deploy
- [x] Fase 3 — sider og design
- [x] Fase 4 — `.pages.yml` (CMS-opsætning)
- [~] Fase 5 — siden kører på https://chaknit.dk. Mail hos Fastmail mangler,
      se [docs/opsaetning-domaene.md](docs/opsaetning-domaene.md)
- [ ] Fase 6 — `GUIDE.md` til hende og fuld README

## Aftalt undervejs — skal med før hun får siden at se

Siden bygges som en overraskelse. Hun ved, at den bliver lavet, men ikke hvor
langt den er. Derfor:

1. **Domæne og mail skal stå færdigt, før hun ser siden.** Otto vil ikke vise
   en halvfærdig opsætning frem. Mailen kommer til at køre gennem **FastMail**
   (ikke Cloudflare Email Routing som først antaget i briefet). FastMail er en
   betalt tjeneste; DNS'en ligger stadig på Cloudflare, og FastMails MX-,
   SPF-, DKIM- og DMARC-poster kan sagtens ligge side om side med de A-/AAAA-
   poster, GitHub Pages skal bruge. Ingen konflikt.
2. **Hun skal med ind i processen bagefter**, så detaljer kan rettes sammen med
   hende, før alt er helt gennemarbejdet.
3. **iPad-test mangler stadig.** Den blev droppet i fase 1, fordi hun har en
   Mac og Otto viser hende det derfra. Skal laves alligevel på et tidspunkt —
   hun bruger iPad til daglig.
4. **Gennemgang af hendes arbejdsgang.** Otto skal selv prøve at tilføje et
   stykke fra start til slut, så han kan forklare hende det. Hører til omkring
   fase 4 og 6.

## Billeder

De tre rigtige fotos (`huer-1`, `blaa-sweater-1`, `harlekin-1`) er
skærmbilleder fra Instagram, 828 px brede. Det rækker til kortene i gitteret,
men er i underkanten til det store billede på en detaljeside, og for lidt til
hero-billedet. Originalerne hentes, når hun er med i projektet.

Instagram-mærket "2/2" er beskåret væk af `blaa-sweater-1` og `harlekin-1`.
Originalerne ligger urørte i commit `17e8594`, hvis de skal frem igen.

Hero-billedet er stadig en pladsholder. Det skal erstattes af et rigtigt,
liggende foto — gerne flere stykker lagt ud på gulvet, set oppefra.
