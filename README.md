# PlusMinus: JEE Main Rank Predictor

Free tool that estimates a JEE Main NTA percentile and All India Rank from raw marks out of 300.

**Live site:** https://srijands.github.io/rank_predictor/

## Pages

| File | What it is |
|---|---|
| `index.html` | The calculator. Enter marks and shift difficulty (easier / average / tougher), press **Get my percentile and rank**. Also finds the marks needed for a target percentile or rank. |
| `jee-main-marks-vs-percentile.html` | Marks vs percentile table for every mark from 0 to 300, marks needed per target percentile, and the 2026 shift-wise data. |
| `jee-main-percentile-vs-rank.html` | Percentile to rank formula and table for 14 and 16 lakh candidates. |
| `nta-normalisation-explained.html` | How NTA turns raw marks into percentiles, with a worked example. |
| `cbse-class-12-maths-2026-solutions.html` | Section A (Q1–Q20) video solutions for the CBSE Class 12 Maths 2026 paper from the Maths Only channel, plus the 75% / top 20 percentile admission rule. |
| `class-12-marks-for-jee.html` | The 75% rule: Class 12 marks needed for NIT/IIIT/IIT admission, by category, with examples. |
| `exam-dates-2027.html` | 2027 exam dates directory (JEE Main, JEE Advanced, CBSE Class 12, BITSAT, VITEEE, MHT CET, COMEDK) with status, official links and days-to-go. Re-check dates when bodies publish notices. |
| `about.html` | What PlusMinus is, what's on the site, how the numbers are made, what it will never do. |
| `privacy.html` | Privacy page: no sign-up, marks stay on the device (localStorage), hosting, font and Cloudflare Web Analytics services disclosed. **Update before adding ads or changing analytics.** |
| `teachers-notes.html` | "From the classroom": index of short 3-minute reads, each with an illustration. |
| `story-two-stones.html` | Story 1: The Two Stones (on deciding to work hard). |
| `site.css` | Shared styles and colour tokens for all pages (see Colour guide). |

## Data and discovery files

| File | Purpose |
|---|---|
| `data.csv`, `data.json` | Estimated percentile for each mark 0–300, by shift difficulty. Readable by AI assistants and other tools. |
| `llms.txt` | Plain-text guide for AI assistants: how to look up a percentile and compute a rank. |
| `sitemap.xml` | List of pages for Google Search Console and Bing Webmaster Tools. |
| `robots.txt` | Allows all crawlers and points to the sitemap. Only takes effect at a domain root, so it starts working once a custom domain is added. |

## Colour guide

One brand palette on every page: **Violet + Lemon**, following the 60-30-10 rule. Tokens live in `site.css` with light and dark values.

| Role | Light | Dark | Used for |
|---|---|---|---|
| Ground (60%) | `#FFFFFF`, soft `#F1EDFB` | `#120E22`, soft `#211A3A` | Page background, calm panels, the calculator hero |
| Brand violet (30%) | `#4B2FA6` | `#B39DFF` (bands `#2A1D5E`) | Page header bands, links, buttons, the curve, the ± mark |
| Lemon highlight (10%) | `#FFD23F` | `#FFDD66` | Only the "You" dot, section label chips on violet, small marks. Never text on white. |
| Ink | `#1C1630` | `#ECE8F7` | Text |

Rules: sections are told apart by a small label chip at the top of each page (JEE Main, Class 12 boards, Plan your year, From the classroom), not by new colours. The body classes `s-jee`, `s-boards`, `s-notes`, `s-util` only choose that label. Every page has a light/dark switch at the top right; the choice is remembered on the viewer's device (`localStorage` key `pm-theme`), otherwise the device setting is used.

## Brand

Name **PlusMinus**, sign **±** in a violet rounded square (`favicon.svg`). Planned address: `theplusminus.in`.

## Menu

Every page has the same menu: the PlusMinus name and ± mark, an "Exam dates" shortcut, and a **Menu** button that opens a grouped panel (JEE Main · Class 12 boards · Plan your year · From the classroom · YouTube). The menu is defined once in `MENU` in `tools/gen.js`; the build also writes it into `index.html` between the `<!--nav-->` markers.

## Explore graph

A map of every page: violet circles round a ± hub, the current page in lemon. Tapping (phones) or hovering (laptops) a circle shows what the page holds, with an "Open this page" button; a second tap opens it. It is defined once in `GRAPH` in `tools/gen.js` (link, label lines, section, one-line description). On `index.html` it is the first section (written between the `<!--explore-->` markers); on every other page it sits above the footer. The "± Explore" link in the top bar jumps to it. A single ring fits about 12 pages; beyond that, split it into section clusters.

## Adding a story

Stories live in the `STORIES` list in `tools/gen.js` (slug, title, theme, minutes, summary, illustration SVG, story HTML). Each gets its own page and a card on `teachers-notes.html`. Run `node tools/gen.js .` and commit.

## How the estimates work

- **Marks → percentile:** a curve through the January 2026 shift-wise marks-vs-percentile points (compiled by Careers360), interpolated on the distance of each percentile from 100. Below 90 percentile it follows Careers360's 0–300 band table, rescaled to meet the shift's 90-percentile point. The easier / average / tougher shift types use the highest / median / lowest marks across the ten 2026 shifts.
- **Percentile → rank:** rank ≈ (100 − percentile) × N ÷ 100, with N ≈ 14,00,000 candidates. The rank range allows ±7% on N plus the spread between easier and tougher shifts.

These are estimates, not official NTA data.

## Updating

The explainer pages, data files, `sitemap.xml` and `llms.txt` are generated from the model inside `index.html` by `tools/gen.js` (run `node tools/gen.js .` from the repo folder), so the tables always match the calculator. After changing the model or the 2026/2027 data, re-run the script and commit the output.

## Key dates

- JEE Main 2027 session 1: January 20–24 and 28, 2027.

## Changelog

- **21 Dec 2026:** Explore graph: every page as a violet circle round the ± hub, current page in lemon, tap or hover for what each page holds. First thing on the landing page, at the bottom of every other page, and a "± Explore" link in the top bar. Contact is no longer an email address in the code: it points to YouTube comments until a contact form link is set in `CONTACT_FORM`.
- **20 Dec 2026:** Contact details on the About and Privacy pages.
- **20 Dec 2026:** Rebrand to PlusMinus: Violet + Lemon palette, ± mark and favicon, graph-first calculator (curve on top, "You" dot after pressing), light/dark switch on every page, About page.
- **20 Dec 2026:** Colour guide (JEE blue, boards teal, stories plum, utility slate, YouTube red); grouped Menu on every page; next-step cue at the end of every page; Teacher's notes section with story 1, The Two Stones.
- **20 Dec 2026:** Cloudflare Web Analytics (cookieless visit counts) on every page; privacy page updated to say so.
- **20 Dec 2026:** Privacy page, footer links to it, and a trust line under the calculator button.
- **19 Dec 2026:** Exam dates 2027 directory and Class 12 marks (75% rule) pages; shorter menu labels.
- **19 Dec 2026:** CBSE Class 12 Maths 2026 solutions page (links open each video via a channel search until direct links are added).
- **19 Dec 2026:** Links to the Maths Only YouTube channel (menu, footer, a box under the calculator result, Keep reading).
- **19 Dec 2026:** Google Search Console verification tag.
- **14 Dec 2026:** Calculate button with a stale-result notice; three explainer pages; data.csv, data.json, llms.txt, sitemap.xml, robots.txt.
- **14 Dec 2026:** Launched on GitHub Pages.
