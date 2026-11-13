# Divine Journey Funeral Arrangements — website

Static single-page website (plain HTML/CSS/JS, no build step) that replaces
the WIX site, so no WIX premium plan is needed to use a custom domain.

- **Live structure:** hero (logo + Gambian forest backdrop) → contact form →
  footer. See `index.html`.
- **Brand rules:** see [`BRAND.md`](BRAND.md) — colors, typography, spacing,
  logo files. Edit the CSS variables in `css/styles.css` to match.
- **Mobile-first:** the site is designed for small screens first and scales up
  to desktop. Tested breakpoints: 34rem and 56rem.

## Repo layout

```
├── index.html                  # the whole page (SEO/GEO meta + JSON-LD inside)
├── css/styles.css              # all styles, mobile-first, brand tokens in :root
├── js/main.js                  # contact-form handling + small enhancements
├── assets/                     # logo variants, favicons, hero photo, OG image
│   └── CREDITS.md              # photo license & attribution
├── logo/                       # original logo artwork (source of assets/)
├── tools/prepare-assets.py     # regenerates assets/ from logo/ (needs pillow)
├── BRAND.md                    # brand identity documentation
├── robots.txt / sitemap.xml    # SEO
├── site.webmanifest            # mobile "add to home screen" metadata
└── .gitignore
```

## Run locally

```bash
cd divinejourney
python3 -m http.server 8000
# open http://localhost:8000
```

(Any static server works; opening `index.html` directly also renders the page,
but the contact form should be tested over http.)

## Deploy to GitHub (when login works again) + custom domain

```bash
git remote add origin https://github.com/<user>/<repo>.git
git branch -M main
git push -u origin main
```

Then in the GitHub repo: **Settings → Pages → Build and deployment → Branch:
`main` / `/ (root)`**. For a custom domain, add it under **Settings → Pages →
Custom domain** and create the DNS records GitHub suggests (or a `CNAME` file
in the repo root).

**Placeholder URL:** `https://divinejourney.example/` is used in
`index.html` (canonical + Open Graph), `robots.txt` and `sitemap.xml`.
Replace it with the real domain in those three files once the domain is
connected.

## Contact form

Submissions are emailed to **divinejourneyfa@gmail.com** with no backend,
using [FormSubmit](https://formsubmit.co) (endpoint configured as
`FORM_ENDPOINT` at the top of `js/main.js`). On the **first** submission,
FormSubmit sends a one-time confirmation email to divinejourneyfa@gmail.com —
click the link in it once to activate. If the service is unreachable, the
script falls back to opening the visitor's email client (`mailto:`), and the
plain HTML `action="mailto:..."` covers the no-JavaScript case.

Required fields: Last name, First name, Phone (marked with `*`). Email and
Message are optional.

## SEO / GEO included (without going overboard)

- Semantic landmarks, one `h1`, labelled form fields, alt text, skip link.
- Meta description, canonical, robots, theme-color, Open Graph + Twitter
  cards, `geo.region=GM`, `geo.placename`, `ICBM` coordinates (Fajara).
- JSON-LD `FuneralHome` structured data (name, address, geo, phone, email).
- `robots.txt` + `sitemap.xml`; responsive `srcset` hero image with preload;
  web app manifest + favicons.

## Credits

Hero photo: "Makasutu Forest, The Gambia" by Mark Hodson Photos, licensed
[CC BY 2.0](https://creativecommons.org/licenses/by/2.0) via Wikimedia
Commons — see `assets/CREDITS.md`.
