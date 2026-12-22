# chaknit.dk

Statisk Astro-site til chaknit. Udstillingsvindue, ikke webshop: ingen kurv,
ingen priser, ingen "til salg".

Den fulde README (hvordan siden er bygget, udgives og vedligeholdes) skrives i
fase 6. Indtil da, det korte:

```bash
npm install
npm run dev     # lokal forhåndsvisning på http://localhost:4321/chaknit
npm run build   # tjekker billedformater og bygger til dist/
```

Push til `main` udgiver automatisk via GitHub Actions.

## Status

- [x] Fase 1 — editor afklaret (Pages CMS, gratis, invitation pr. e-mail)
- [x] Fase 2 — stillads, skema, billedpipeline, deploy
- [ ] Fase 3 — sider og design
- [ ] Fase 4 — `.pages.yml` (CMS-opsætning)
- [ ] Fase 5 — domæne, DNS, e-mail, OG-billeder
- [ ] Fase 6 — `GUIDE.md` til hende og fuld README
