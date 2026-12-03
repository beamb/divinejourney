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

**Custom domain: `divinejourney.gm`** — canonical/OG/JSON-LD URLs, `robots.txt`
and `sitemap.xml` already use `https://divinejourney.gm/`, and a `CNAME` file
in the repo root tells GitHub Pages to serve that domain. To finish connecting:

**DNS — records only, no nameserver change needed.** The zone is already hosted
at the registrar (nameservers `ns01/ns02/ns03.trademarkarea.com`), so just edit
records in the registrar's DNS panel:
- Apex `divinejourney.gm`: four **A records** → GitHub Pages IPs
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  (or one `ALIAS`/`ANAME` → `beamb.github.io` if the panel supports apex ALIAS —
  never a CNAME at the apex). Remove any old WIX records if present.
- Optional `www`: **CNAME** → `beamb.github.io`.
- Set TTL to 300–600 while switching so changes propagate quickly.
- Verify: `dig +short A divinejourney.gm` / `dig +short CNAME www.divinejourney.gm`.
  Existing MX (none) and mail via Gmail are unaffected.

2. In the GitHub repo: Settings → Pages → Custom domain = `divinejourney.gm`
   → tick "Enforce HTTPS" (GitHub provisions the TLS cert once DNS resolves).
3. After DNS propagates, verify https://divinejourney.gm/ and submit
   `https://divinejourney.gm/sitemap.xml` in Google Search Console.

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

Spam protection: FormSubmit's reCAPTCHA is **enabled** (`_captcha=true` in
`js/main.js` — their default; their docs recommend keeping it on because
disabling it triggers stricter bot rate-limiting). On top of that the form
carries a honeypot field (`_gotcha`). Note: reCAPTCHA involves Google, so if
a visible checkbox widget is ever added it sends visitor data to Google (US).

### Troubleshooting "could not be sent automatically"

- **Test over a web server, never by double-clicking `index.html`.**
  FormSubmit rejects submissions from pages opened as local files
  (`file://`) — it requires a real web-server `Referer` header. Locally:
  `python3 -m http.server 8000`, then open `http://localhost:8000`.
  Once deployed (e.g. GitHub Pages) this is automatic; the page also sets
  `<meta name="referrer" content="origin">` so browsers always send one.
- **One-time activation:** the first submission makes FormSubmit send a
  confirmation link to divinejourneyfa@gmail.com — click it once. Until
  then, submissions to this endpoint are rejected.
- The status line under the button shows the server's own error message when
  one is provided; if sending still fails, the form offers a `mailto:`
  fallback (and the plain HTML `action="mailto:..."` covers no-JS).

### Choosing the form provider (GDPR / EU hosting)

The site currently posts to **FormSubmit** (free, no account, ~250
submissions/month; submissions archived 30 days and retrievable via their API;
no published compliance documentation; operator location undisclosed). For an
EU/GDPR-conscious setup, the recommended drop-in replacement is:

**Formward (formward.eu)** — hosted in Sweden with an all-EU/EEA sub-processor
register, a published DPA (accepted in the dashboard), IP hashing,
retention/disposal controls, consent records and export/erasure tools.
Integration is identical to FormSubmit: create a form in their dashboard, set
the notification email, accept the DPA, then point `FORM_ENDPOINT` in
`js/main.js` at the endpoint they give you (the JS only adds FormSubmit-specific
`_`-fields when the endpoint is formsubmit.co, so the swap is one line).
Free tier covers low volume — check `formward.eu/plans` for the current limit.

Runner-up: **nForms (nforms.eu)** — EU-only by architecture (Cloudflare EU
Workers in Frankfurt, EU database/storage, zero cookies, no US routing),
proof-of-work bot protection instead of CAPTCHA; integrates via one script tag
+ API key.

The others, briefly: **Formhook** (EU-hosted, free 250/mo, but keeps submissions
permanently on the free plan — weak on GDPR storage limitation; needs a per-form
CORS allowlist entry for your domain) · **Formspark** (EEA storage in Ireland/
Germany + DPA, single endpoint, but stores submissions in its dashboard) ·
**Formbricks** (Germany, open source, DPA — but it is a survey platform that
needs an SDK embed, not a drop-in contact-form endpoint) · **Tripetto**
(Netherlands; SDK/iframe based, paid SDK from €325/mo — overkill here).

Account requirements: **FormSubmit needs no account** (just the one-time
confirmation email). **Formward and nForms both require a free account** (no
credit card on the free tier) — Formward: email login to the dashboard, free
50 submissions/month; nForms: sign up with **Google or GitHub only** at
nforms.eu/login, free 100 submissions/month. The account is what gives you the
per-form endpoint/API key and the dashboard where submissions are collected.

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
Commons (license machine-verified at import, 2017). CC BY 2.0 permits
commercial use; we comply by giving credit + a license link in the site
footer (required by the license) and by noting the downscaling — see
`assets/CREDITS.md`.
