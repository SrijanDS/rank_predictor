# JEE Main Rank Predictor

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

Every page belongs to one content family, set by a class on `<body>`. Neutrals (white / near-black background, ink text, grey lines) are shared by all pages. Each family has one colour, used for the page header band, links, buttons and soft panels. All values are tokens in `site.css` with light and dark versions.

| Family | Class | Colour (light) | Used for |
|---|---|---|---|
| JEE | `s-jee` | Blue `#1b3a8c` band, `#2457d6` accent | Rank predictor, marks vs percentile, percentile vs rank, normalisation |
| Class 12 boards | `s-boards` | Teal `#0d5c63` band, `#0e7c86` accent | 75% rule, Class 12 Maths videos |
| From the classroom | `s-notes` | Plum `#4a2a6e` band, `#7a45b0` accent | Teacher's notes and stories |
| Planning & utility | `s-util` | Slate `#2b3445` band, `#3d5a80` accent | Exam dates, privacy |
| YouTube | (elements only) | Red `#cc1f1f` | Only on links and boxes that open YouTube |

Rules: one family per page; a "next step" cue at the end of every page takes the colour of the page it points to (`n-jee`, `n-boards`, `n-notes`, `n-util`, `n-yt`); YouTube red never appears on non-YouTube elements.

## Menu

Every page has the same menu: the site name, an "Exam dates" shortcut, and a **Menu** button that opens a grouped panel (JEE Main · Class 12 boards · Plan your year · From the classroom · YouTube). The menu is defined once in `MENU` in `tools/gen.js`; the build also writes it into `index.html` between the `<!--nav-->` markers.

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

- **20 Dec 2026:** Colour guide (JEE blue, boards teal, stories plum, utility slate, YouTube red); grouped Menu on every page; next-step cue at the end of every page; Teacher's notes section with story 1, The Two Stones.
- **20 Dec 2026:** Cloudflare Web Analytics (cookieless visit counts) on every page; privacy page updated to say so.
- **20 Dec 2026:** Privacy page, footer links to it, and a trust line under the calculator button.
- **19 Dec 2026:** Exam dates 2027 directory and Class 12 marks (75% rule) pages; shorter menu labels.
- **19 Dec 2026:** CBSE Class 12 Maths 2026 solutions page (links open each video via a channel search until direct links are added).
- **19 Dec 2026:** Links to the Maths Only YouTube channel (menu, footer, a box under the calculator result, Keep reading).
- **19 Dec 2026:** Google Search Console verification tag.
- **14 Dec 2026:** Calculate button with a stale-result notice; three explainer pages; data.csv, data.json, llms.txt, sitemap.xml, robots.txt.
- **14 Dec 2026:** Launched on GitHub Pages.
