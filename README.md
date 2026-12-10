# Karl-Patrik Poldre — Personal Engineering Portfolio

**Live site: [poldre.dev](https://poldre.dev)**

A single-page static portfolio site. It uses plain HTML, CSS and JavaScript: no framework, no build step, no runtime dependencies and no third-party requests. It is hosted on Cloudflare Pages and deploys automatically from `main`.

```
.
├── index.html            # All page content: hero, work, capabilities, approach, about, contact
├── 404.html              # Not-found page (Cloudflare Pages serves it for unknown routes)
├── css/styles.css        # Design tokens, layout, components, responsive rules
├── js/config.js          # ← Contact details and links. Edit here.
├── js/main.js            # Navigation, mobile menu, scroll spy, reveals, config binding
├── assets/fonts/         # Self-hosted Inter, Space Grotesk, JetBrains Mono (OFL licences included)
├── assets/img/           # Favicon (SVG + PNG), app icons, Open Graph image (1200×630)
│   └── projects/         # Project screenshots (WebP)
├── assets/cv/            # Downloadable CV (PDF)
├── cv-source/            # HTML source the CV PDF is printed from (not indexed)
├── site.webmanifest
├── robots.txt            # Allows all crawlers, points to the sitemap
├── sitemap.xml           # Single URL: https://poldre.dev/
├── _headers              # Security headers, noindex rules, caching (Cloudflare Pages)
└── .nojekyll             # Legacy GitHub Pages flag; harmless on Cloudflare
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

Edit `js/config.js`. The shape of the file (example values; the real ones are already filled in):

```js
email: "hello@yourdomain.com",
linkedin: "https://www.linkedin.com/in/your-handle/",
github: "https://github.com/nonkylmik",
projects: {
  cargohaven: { repo: "" },   // optional public repository URLs
  larkova:    { repo: "" },   // "" hides the link (Larkova's repository is private)
  seashield:  { repo: "" },   // "Other work" rows
  astra:      { repo: "" }
},
showPlaceholders: "auto"      // "auto" | true | false
```

Set the email and everything that depends on it appears: the "Start a conversation" button, the email row with its copy button, and the footer link. LinkedIn works the same way, in the hero, mobile menu, contact section and footer.

## Domain and SEO

The site's domain is **https://poldre.dev**. It is already written into:

- `index.html` `<head>`: canonical link, `og:url`, absolute `og:image` / `twitter:image`, and the JSON-LD `url`.
- `sitemap.xml` (update `<lastmod>` after real content changes) and the `Sitemap:` line in `robots.txt`.

Still open: add the portfolio URL to the CV header in `cv-source/cv.html` and regenerate the PDF (see "CV").

## CV

`assets/cv/Karl-Patrik-Poldre-CV.pdf` is generated from `cv-source/cv.html` with headless Chrome (no other tools):

```bash
chrome --headless=new --no-pdf-header-footer --virtual-time-budget=4000 \
  --print-to-pdf="assets/cv/Karl-Patrik-Poldre-CV.pdf" "file:///<absolute path>/cv-source/cv.html"
```

The CV is single-column with real text, so applicant tracking systems can read it: no icons in place of text, no skill bars. Keep headings and list markers unpositioned (no `position: relative/absolute`); Chrome paints positioned elements later, which scrambles the PDF's reading order. Contact details are limited to email, GitHub and LinkedIn because the file is public.

## Deploy

The site is hosted on **Cloudflare Pages**, connected to this GitHub repository. There is nothing to build: the repository root is published as it is.

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `/` |
| Production branch | `main` |
| Custom domain | `poldre.dev` (`www.poldre.dev` redirects to it with a Cloudflare Redirect Rule) |

**Workflow:** work happens on a branch (`phase-…`), goes to GitHub as a pull request, and is merged into `main`. Every merge into `main` deploys to production. Other branches get preview deployments on `*.pages.dev`, which `_headers` marks `noindex`.

**Cloudflare dashboard:** keep Rocket Loader off and do not enable Zaraz or automatic Web Analytics injection. They add inline or third-party scripts, which the Content Security Policy blocks.

After a deploy, check the browser console for CSP errors, open a non-existent URL to confirm the 404 page, and confirm that no orange placeholder box appears.

### Security headers (`_headers`)

There is a strict Content Security Policy: everything loads from the site's own origin, with no inline scripts and no inline styles. Also set: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and frame-blocking. HSTS is not needed in the file: the whole `.dev` domain is on browsers' HSTS preload list. If you ever add analytics, embeds or external fonts, extend the CSP to allow them.

`_headers` also sends `X-Robots-Tag: noindex` for the `pages.dev` hosts, `cv-source/` and `README.md` (they are published because the repository root is the site), and sets long caching for fonts and one week for images. Screenshot file names are not versioned: when you replace an image, give it a new name or visitors may see the old one for up to a week.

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
