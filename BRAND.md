# Divine Journey — Brand Identity & UI System

Single source of truth for the look and feel of the Divine Journey Funeral
Arrangements website. The hex values below were **extracted directly from the
official logo artwork** (`logo/divinejourney_logo_with_teaser.jpeg`), so the
site matches the logo pixel-for-pixel in tone.

When the brand changes, update this file **and** the CSS custom properties in
`css/styles.css` (`:root`), which mirror the tokens documented here.

---

## 1. Color palette

| Token              | Hex       | Role                                                                 | CSS variable   |
|--------------------|-----------|----------------------------------------------------------------------|----------------|
| Deep Navy Blue     | `#23365B` | Foundational brand color (logo hands & wordmark). Headings, footer background, primary text accents — trust, dignity, competence. | `--navy`       |
| Navy Deep          | `#1A2947` | Darker navy for footer background depth and button text on gold.    | `--navy-deep`  |
| Warm Mustard Gold  | `#D8A037` | Accent (logo sun & rays). **Interactive elements only**: CTA buttons, text links, focus rings, subtle highlights. | `--gold`       |
| Gold Deep          | `#B9822A` | Gold for link text on light backgrounds (better contrast), hover state. | `--gold-deep`  |
| Crisp White        | `#FFFFFF` | Primary background (cards, form surfaces).                          | `--white`      |
| Soft Pearl         | `#F7F5F0` | Page background — calm, uncluttered.                                | `--pearl`      |
| Muted Charcoal-Navy| `#414D68` | Long-form body text (softer than pure black).                        | `--ink`        |

Contrast (WCAG) notes:
- Navy `#23365B` on pearl `#F7F5F0` ≈ 10.5:1 — passes AAA for body text.
- Navy-deep `#1A2947` on gold `#D8A037` ≈ 6.3:1 — passes AA for the CTA button label.
- Gold `#D8A037` is used for links on the dark navy footer (≈ 7:1) and never as
  body text on white.

## 2. Typography system ("editorial" approach)

Loaded from Google Fonts in `index.html` with `font-display: swap`.

| Role                                   | Font                              | Style                                                        |
|----------------------------------------|-----------------------------------|--------------------------------------------------------------|
| Primary headings (H1, H2)              | **Playfair Display** (600/700)    | Warm, elegant serif — heritage, authority, traditional warmth. Fallback: Georgia, serif. |
| Subtitles, navigation, form labels    | **Montserrat** (400–600)          | ALL-CAPS, wide letter-spacing (`.16em`–`.18em`) — mirrors the "FUNERAL ARRANGEMENTS" line in the logo. |
| Body copy                              | **Montserrat** (400)              | Sentence case, `1rem` / line-height `1.7` — clean modern readability. |
| Quotes, tagline, empathy text          | **Montserrat italic** (300/400)   | Mirrors the italic tagline in the logo.                      |

CSS variables: `--font-serif`, `--font-sans`.

## 3. Visual interface (UI) & layout

- **Soft geometry** — rounded corners everywhere: `--radius: 10px` for buttons,
  form fields and image frames, `--radius-lg: 12px` for cards. No sharp 90°
  angles (echoes the sweeping curves of the hands in the logo).
- **Generous whitespace** — section padding `clamp(4rem, 10vw, 7rem)`, content
  max-width `72rem`. The page should feel breathable and organized.
- **Photography direction** — Gambian landscapes and golden-hour light. The
  hero photo is graded in CSS with a deep-navy scrim plus a faint warm gold
  tint near the horizon so imagery harmonizes with the palette.
- **Page structure** — three sections only:
  1. **Hero** — full-viewport (`100svh`) forest backdrop, centered logo, H1
     "Compassionate Care, Dignified Farewells", intro paragraph, italic
     tagline, gold "Contact Us" button scrolling to the form.
  2. **Contact** — "Get in Touch" + subtitle + form (see §5).
  3. **Footer** — navy, three verbatim lines (see §5).

## 4. Logo assets (`assets/`)

| File                        | Use                                             |
|-----------------------------|-------------------------------------------------|
| `logo.png` / `logo.webp`    | Full lockup, navy on transparent — light backgrounds.                   |
| `logo-light.png` / `logo-light.webp` | Same lockup with navy recolored to soft pearl — dark backgrounds (hero, footer). |
| `favicon-32.png`, `favicon-512.png`, `favicon-192.png`, `apple-touch-icon.png` | Emblem only (sun + hands), for browser tabs / home screen. |
| `og-image.jpg`              | 1200×630 social-share card (logo on pearl).    |

Source artwork: `logo/divinejourney_logo_with_teaser.jpeg` (kept in the repo).
Regenerate all derived files with `python3 tools/prepare-assets.py` (needs
`pip install pillow`).

## 5. Voice, copy & required content

- **Tagline:** "In caring hands, wherever you are."
- **Tone:** calm, dignified, warm; short sentences; no jargon. We are the
  stress-free project manager for a grieving family.
- **Hero H1:** "Compassionate Care, Dignified Farewells"
- **Hero paragraph:** "When life comes to a close, honouring your loved one
  with grace and respect is our highest calling. At Divine Journey Funeral
  Arrangements, we walk gently with your family through every step of the
  arrangement process."
- **Contact section:** title "Get in Touch", subtitle "Feel free to contact us
  for any inquiries". Fields: Last name*, First name*, Email, Phone*, Message.
  CTA: "Contact us". Submissions are emailed to **divinejourneyfa@gmail.com**.
- **Footer lines (verbatim):**
  1. `Divine Journey Funeral Arrangements, Fajara, The Gambia`
  2. `Tel. +220 83 5106602`
  3. `divinejourneyfa@gmail.com`

## 6. Technical notes

- Mobile-first CSS: base styles target small screens; `min-width` media
  queries scale up (breakpoints at 34rem, 56rem).
- Accessibility: skip link, labelled form fields, visible gold focus ring,
  `aria-live` form status, `prefers-reduced-motion` support, semantic
  landmarks (`header` / `main` / `section` / `footer`).
- SEO/GEO: semantic HTML, meta description, Open Graph + Twitter cards,
  `geo.region` / `geo.placename` / `ICBM` meta tags, and a JSON-LD
  `FuneralHome` structured-data block in `index.html`.
