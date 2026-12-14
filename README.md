# sanyam.space

Portfolio of Sanyam Sharma, product designer.

## Stack

- **Next.js** (App Router, TypeScript), exported as a fully static site (`output: 'export'`).
- **Lenis** for smooth scrolling.
- Hand-built canvas work for the hero strata, the Hello + Hairline preloader and the halftone card fields.
- **Instrument Sans**, self-hosted in `public/fonts`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in /out
npm start        # serve /out locally
```

## Where things live

| Path | What |
| --- | --- |
| `src/app/page.tsx` | Homepage |
| `src/app/work/[slug]/page.tsx` | Case study template, one page per entry in `cases.ts` |
| `src/data/work.ts` | Homepage product cards |
| `src/data/cases.ts` | Every case study's content |
| `src/lib/home.ts`, `src/lib/case.ts` | Page behaviour: motion, hovers, menu, theme |
| `src/lib/preloader-inline.ts` | Preloader, runs inline before React so it paints first |
| `src/lib/inspect.ts` | Inspect mode (press G) |
| `src/styles` | Page styles |
| `public/media` | Images, device renders, films, resume |

To add a case study: add an entry to `cases.ts` and its slug to `ORDER`, then (if it gets a homepage card) add it to `work.ts`.

Old links like `/case.html?p=sline-sales` redirect to `/work/sline-sales`.

## Deploy

Import the repo on Vercel. It detects Next.js and needs no settings. Point `sanyam.space` at it in the Vercel domain settings.

## Device frames

Cards, case study covers and share images show the real screens inside a MacBook Pro 14 and an iPhone Pro Max frame (from Sanyam's Affinity mockups, flattened into `scripts/frames`). To swap a screen, change its line in `JOBS` in `scripts/devices.py` and run `python3 scripts/devices.py`, then `python3 scripts/og.py` for the share images. It writes transparent WebPs to `public/media/dev/`. Pages are fitted to the full screen width and start below the MacBook notch (the strip under it takes the page's own top colour), so nothing is cut or covered.
