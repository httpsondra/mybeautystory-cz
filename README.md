# My Beauty Story — web

Statický jednostránkový web pro kosmetické studio **My Beauty Story** (Praha 4 & Praha 6).
Postaveno z `/scout` research package (`runs/my-beauty-story/research/research.json`).

## Stack
Čistý statický web — `index.html` + `css/styles.css` + `js/main.js` + `assets/`.
Žádný build. Fonty Cormorant + Hanken Grotesk (Google Fonts). Mapa: keyless OpenStreetMap embed.

## Co je ověřené (zdroje)
- Identita, adresy obou poboček, telefony, e-mail, služby, ceny — z oficiálního webu mybeautystory.cz.
- Hodnocení 4,7★ / 237 recenzí a citace recenzí — veřejné Google recenze.
- Online rezervace → `n767222.alteg.io` (rezervační systém studia).

## K doplnění / potvrzení klientem
- **Otevírací doba** — zdroje se rozcházejí (Google, Notino, Reservio), na webu proto zatím není
  týdenní rozvrh; návštěvníci jsou vedeni na online rezervaci a telefon. Doplnit po potvrzení.
- **Fotografie** — hero + galerie a detaily práce (obočí, nehty, pedikúra) jsou vlastní snímky studia;
  čtyři atmosférické/lifestyle fotky z původního webu mají neověřený původ (možná stock) — před
  velkým nasazením potvrdit práva, ideálně nahradit vlastními fotkami interiéru a týmu.
- **Facebook** — odkaz zatím není (přesná URL stránky nepotvrzena); Instagram je propojen.

## Deploy (Vercel, statický)
```
vercel link --yes --project my-beauty-story
vercel deploy --prod --yes
```
`vercel.json` = žádný build, bezpečnostní hlavičky + CSP, cache pro `/assets`.
Cache-busting přes `?v=N` u `styles.css` / `main.js` — při každé změně zvýšit.
`canonical`/`og:url` míří na `https://www.mybeautystory.cz/` — po nasazení sladit s reálnou doménou.
