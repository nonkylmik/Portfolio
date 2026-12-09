# Karl-Patrik Poldre — Personal Engineering Portfolio

A single-page static portfolio site. It uses plain HTML, CSS and JavaScript: no framework, no build step, no runtime dependencies and no third-party requests.

```
.
├── index.html            # All page content (semantic sections 01–07)
├── 404.html              # Not-found page (Netlify, Cloudflare Pages, GitHub Pages)
├── css/styles.css        # Design tokens, layout, components, responsive rules
├── js/config.js          # ← Contact details and links. Edit here.
├── js/main.js            # Navigation, mobile menu, scroll spy, reveals, config binding
├── assets/fonts/         # Self-hosted Inter, Space Grotesk, JetBrains Mono (OFL licences included)
├── assets/img/           # Favicon (SVG + PNG), app icons, Open Graph image (1200×630)
│   └── projects/         # Project screenshots (WebP)
├── site.webmanifest
├── robots.txt
├── assets/cv/            # Downloadable CV (PDF)
├── cv-source/            # HTML source the CV PDF is printed from
├── _headers              # Security headers + caching (Netlify / Cloudflare Pages)
└── .nojekyll             # Tells GitHub Pages to serve files as-is
```

## Preview locally

Any static file server works. From this folder:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

You can also open `index.html` directly in a browser.

**Local preview mode:** on `localhost` or `file://`, every value still empty in `js/config.js` shows as a dashed orange placeholder, and a banner lists what is missing. On any other domain those elements are **hidden automatically**, so visitors never see a placeholder or a broken link.

## Configure contact details (one place)

Edit `js/config.js`:

```js
email: "hello@yourdomain.com",
linkedin: "https://www.linkedin.com/in/your-handle/",
github: "https://github.com/nonkylmik",
projects: {
  cargohaven: { repo: "" },   // optional public repository URLs
  larkova:    { repo: "" },
  seashield:  { repo: "" },   // "Other work" rows
  astra:      { repo: "" }
},
```

Set the email and everything that depends on it appears: the "Start a conversation" button, the email row with its copy button, and the footer link. LinkedIn works the same way, in the hero, mobile menu, contact section and footer.

## Before deploying: checklist

The planned domain is **poldre.dev**. It is not yet registered or connected, so nothing below is active yet.

1. Fill in `email` and `linkedin` in `js/config.js`.
2. Once poldre.dev serves this site: in `index.html` `<head>`, uncomment the **canonical** link and `og:url` (already written for `https://poldre.dev/`).
3. Change `og:image` and `twitter:image` to absolute URLs (`https://poldre.dev/assets/img/og-image.png`). Some social platforms ignore relative image paths.
4. Add the portfolio URL to the CV header in `cv-source/cv.html` and regenerate the PDF (see "CV").
5. Optional: add a `sitemap.xml` and reference it in `robots.txt`.

## CV

`assets/cv/Karl-Patrik-Poldre-CV.pdf` is generated from `cv-source/cv.html` with headless Chrome (no other tools):

```bash
chrome --headless=new --no-pdf-header-footer --virtual-time-budget=4000 \
  --print-to-pdf="assets/cv/Karl-Patrik-Poldre-CV.pdf" "file:///<absolute path>/cv-source/cv.html"
```

The CV is single-column with real text, so applicant tracking systems can read it: no icons in place of text, no skill bars. Keep headings and list markers unpositioned (no `position: relative/absolute`); Chrome paints positioned elements later, which scrambles the PDF's reading order. Contact details are limited to email, GitHub and LinkedIn because the file is public.

## Deploy

The site is ready for any static host. There is nothing to build: publish the folder as it is.

- **Netlify:** drag the folder into the Netlify dashboard, or connect the repository with publish directory `.` and no build command. `_headers` is applied automatically.
- **Cloudflare Pages:** create a project, set no build command and output directory `/`. `_headers` is applied automatically.
- **GitHub Pages:** push to a repository and enable Pages (deploy from branch, root). GitHub Pages ignores `_headers`.
  - `404.html` uses root-relative paths (`/css/...`). They work on a custom domain or a `username.github.io` repository. For a project site served under `/<repo>/`, change those paths to `/<repo>/css/...`.

### Security headers (`_headers`)

There is a strict Content Security Policy: everything loads from the site's own origin, with no inline scripts and no inline styles. Also set: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and frame-blocking. If you ever add analytics, embeds or external fonts, extend the CSP to allow them.

## Adding a project

In `index.html`, duplicate an `<article class="project">` block inside `.projects`:

- Give it a unique `id` and `aria-labelledby`.
- Alternate the `project--flip` modifier so the visual switches sides.
- Put an image or SVG in `.project__visual`. For raster screenshots use `<img loading="lazy" width="…" height="…" alt="…">` to prevent layout shift.
- To get a configurable repository link, add `projects.<name>.repo` to `config.js` and use `data-href` / `data-requires` as the existing projects do.

## Content notes

- **CargoHaven** uses real application screenshots, copied from `docs/screenshots/` in the CargoHaven repository and converted to WebP in `assets/img/projects/cargohaven/`: a full-size file (lossless, pixel-identical to the original PNG) plus an 800 px version for thumbnails and small screens. They show simulated data, and the caption says so. Each image links to its full-size file.
- **Larkova** uses real Milestone 1 screenshots of Larkova Agency OS, copied from `screenshots/after-violet-theme/` in the Larkova repository and converted to WebP in `assets/img/projects/larkova/` (full size plus an 800 px version). The dashboard is cropped above the activity feed, and the account email on the Settings screenshot is masked. Each image links to its full-size file.
- All claims on the page come from the brief. No metrics, clients, testimonials, dates or certifications were added.

## Technical summary

- Semantic landmarks, a single `h1`, ordered headings, a skip link, visible focus states, an accessible mobile menu (`aria-expanded`, Esc to close, focus contained, `inert` when closed).
- `prefers-reduced-motion` is respected. Content stays fully visible without JavaScript.
- Fonts are self-hosted and subset (Latin, with Latin-ext loaded only when needed). The two primary fonts are preloaded.
- Open Graph and Twitter card metadata, JSON-LD `Person` schema, favicon set and web manifest.
