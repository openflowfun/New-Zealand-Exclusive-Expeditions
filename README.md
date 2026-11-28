# New Zealand Exclusive Expeditions — Website

Static, multi-page luxury website for NZEE. Built by Openflow.
Hosting: **Cloudflare Pages** · Code: **GitHub** · Forms: **Cloudflare Pages Function + Resend**

## Preview locally
- **Mac:** double-click `preview.command` (opens http://localhost:8080).
  If macOS blocks it: right-click → Open, or run `bash preview.command` in Terminal.
- **Any OS:** `python3 -m http.server 8080 --directory public` or `npx serve public`.
- Forms run in **preview mode** locally (they show the thank-you message but don't send email).
- To test real form emails locally: `npx wrangler pages dev public` with a `.dev.vars` file (copy `.dev.vars.example`).
- Tip: the intro loader shows once per browser session. Open a new private window to see it again.

## Photography
- 65 high-resolution photos (Canterbury, Aoraki Mackenzie, Southern Lakes, Fiordland, West Coast,
  Kaikōura, luxury vehicles, aviation, lodges, dining) used under the free Unsplash Licence.
  Credits are listed at /photo-credits/. The list lives in `src/photos.json`.
- By default they load from the Unsplash CDN in high resolution (responsive up to 3200px wide).
- **Before launch (recommended):** self-host them with `python3 tools/fetch_photos.py`, then
  `NZEE_PHOTOS=local python3 src/build.py`. This is faster and works better in mainland China.
- To swap a photo: change its entry in `src/photos.json` (or replace the files in assets/photos) and rebuild.

## Structure
```
public/                  ← deployable site (Cloudflare Pages "Build output directory")
  index.html             ← homepage (+ one folder per page, clean URLs)
  assets/css/main.css    ← all styles (design tokens at the top)
  assets/js/main.js      ← animations, generated art, map, forms, consent
  assets/js/vendor/      ← GSAP + ScrollTrigger + Lenis (self-hosted, China-friendly)
  assets/fonts/          ← Cormorant Garamond + Manrope (self-hosted)
  assets/img, assets/video
  _headers               ← security headers + caching (Cloudflare)
  sitemap.xml, robots.txt, 404.html
functions/api/enquiry.js ← POST /api/enquiry → emails enquiries via Resend
src/                     ← page sources (Jinja2 templates) + build.py
```

## Editing content
Pages are generated from `src/pages/*.html` (shared header/footer in `src/templates/base.html`).
1. Edit the page in `src/pages/` (or site details in `src/build.py` → `SITE`).
2. Rebuild: `pip install jinja2` once, then `python3 src/build.py`
3. Commit `public/` and push. Cloudflare deploys automatically.

**Placeholders to replace (`src/build.py` → SITE):** domain, business email, phone, WeChat ID, social links, GA4 ID, Turnstile site key.

## Deploy (Cloudflare Pages)
1. Push this folder to a GitHub repo.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → select repo.
3. Framework preset: **None** · Build command: *(leave empty)* · Build output directory: **public**
4. Settings → Variables and Secrets (Production):
   - `RESEND_API_KEY` (secret), `ENQUIRY_TO`, `ENQUIRY_FROM`, `SEND_AUTOREPLY=true`
   - optional `TURNSTILE_SECRET` (+ put the site key in `SITE["turnstile_sitekey"]` and rebuild)
5. Custom domains → add the client's domain. HTTPS is automatic.
6. In Resend, verify the sending domain (DNS records in Cloudflare).

## Features
- 19 pages + 404, every section and list from the client brief
- Entry gate ("Kia ora") with live Christchurch time and live weather (Open-Meteo), optional generated ambient wind sound
- Floating dock navigation, full-screen menu with photo previews, aperture reveal, field-dossier collage,
  services carousel, drag-to-compare, sticky region chapters, pinned experience pillars, "Dispatch" letter sign-up
- Cinematic hero video, loader, smooth scroll, scroll-triggered text and image reveals, parallax,
  stacked service chapters, pinned horizontal destination gallery, word-by-word statements,
  counters, line drawing, custom cursor, film grain
- Generated landscape art for 13 destinations (replace with photography later)
- Interactive South Island map
- Private guest enquiry (3-step, all brief fields), partner enquiry, contact and quick forms;
  validation, honeypot, optional Turnstile, consent checkbox, branded email + auto-reply
- SEO: per-page meta/OG, JSON-LD (TravelAgency, FAQPage), sitemap, robots, clean URLs
- Privacy: cookie consent, GA4 only after consent, no third-party fonts/CDNs
- Accessibility: skip link, focus styles, reduced-motion support, semantic HTML, alt text
- Multilingual-ready: language switcher (简体 / 繁體 / हिन्दी marked "coming soon")

## Hero films (4K)

The home hero is a three-scene 4K film reel (alpine drive, Aoraki/Mount Cook, Milford Sound). It opens on film alone; the headline arrives on the first scroll, at least 2s after the drive begins; six inner pages have their own film heroes. Films are listed in `src/videos.json`.

- Each visitor gets the right resolution automatically: 4K on large/retina desktops, 1440p, 1080p on phones and tablets, 720p on slow connections (Save-Data / 3G).
- Default: films stream from the Pexels CDN (free licence). If the CDN cannot be reached, a still photograph stays in place.
- Before launch: `bash tools/fetch_videos.sh`, then build with `NZEE_VIDEOS=local`. 4K files are larger than Cloudflare Pages' 25 MB per-file limit, so host them on **Cloudflare R2** or **Cloudflare Stream** and point `vid_tiers()` in `src/build.py` at that URL.
- Replace with NZEE's own commissioned footage at any time by editing `src/videos.json`.

## Motion layer

`assets/js/motion.js` adds page transitions, aperture image reveals, kinetic ribbons, filmstrip galleries, velocity skew, 3D card tilt, magnetic buttons, eyebrow text scramble, underline sweeps and process rails. All of it is disabled for visitors who prefer reduced motion.
