# Rheinglanz Mainz – Website

Built with **Astro + Tailwind CSS + GSAP (ScrollTrigger) + Lenis**. Bilingual (DE/EN), static, no cookies, fonts self-hosted (GDPR-friendly).

## Commands

```bash
npm install       # once
npm run dev       # local preview at http://localhost:4321
npm run build     # production build into dist/
npm run preview   # preview the production build
```

## Where to change things

| What | File |
|---|---|
| Phone, email, address (shown only in Impressum/Datenschutz), owner name, VAT ID, form key | `src/config.ts` |
| Service list (ids, icon, recurring yes/no → shows "Wie oft?" field) | `src/data/services.ts` |
| Service texts + per-service form hints, FAQ, form errors | `src/i18n/de.ts`, `src/i18n/en.ts` |
| Quote form behaviour (preselect, validation, sending) | `src/scripts/quote.ts` |
| Mobile contact bar | `src/components/MobileBar.astro` |
| German texts | `src/i18n/de.ts` |
| English texts | `src/i18n/en.ts` |
| Homepage layout & sections | `src/pages/[lang]/index.astro` |
| Scroll animations | `src/scripts/motion.ts` |
| Colours & fonts | `src/styles/global.css` (`@theme` block) |
| Impressum / Datenschutz | `src/pages/[lang]/impressum.astro`, `datenschutz.astro` |

## Background video

Put the video files here (they are picked up automatically):

```
public/videos/hero.mp4          ← required (H.264, 1920×1080, ~10–20 s, muted, ideally < 8 MB)
public/videos/hero-poster.jpg   ← optional still image (add `poster="/videos/hero-poster.jpg"` to the <video> tag)
```

Free footage: https://www.pexels.com/search/videos/window%20cleaning/ (choose a **landscape** clip).
Until a video is added, an animated blue gradient is shown instead.

Compress with ffmpeg (optional):

```bash
ffmpeg -i input.mp4 -an -vf "scale=1920:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart public/videos/hero.mp4
ffmpeg -i public/videos/hero.mp4 -vframes 1 -q:v 3 public/videos/hero-poster.jpg
```

## Contact form

While `web3formsKey` in `src/config.ts` is empty, the form opens **WhatsApp** with the enquiry pre-filled.
To receive enquiries by email instead: create a free key at https://web3forms.com with the company email and paste it into `web3formsKey`.

Deep link to a preselected service: `/de/?leistung=windows#kontakt` (ids: office, windows, stairwell, deep, construction, medical).

The email address is hidden everywhere (contact list, footer, Impressum, Datenschutz) until `email` in `src/config.ts` is a real address.

## Still TODO before going live

- [ ] Real email address (`email` in `src/config.ts`)
- [ ] Owner's full name (`owner`) – legally required for the Impressum
- [ ] VAT ID (`vatId`) if available
- [ ] Background video
- [ ] Domain: update `site` in `astro.config.mjs` and the canonical link in `src/pages/index.astro`
- [ ] Have the Impressum/Datenschutz checked (e.g. with a generator like e-recht24.de)

## Deploy (free)

**Netlify / Cloudflare Pages / Vercel:** connect the Git repo, build command `npm run build`, output folder `dist`.
Or drag & drop the `dist/` folder onto https://app.netlify.com/drop.
