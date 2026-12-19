// Builds the explainer pages, data files, sitemap and llms.txt from the model in index.html.
// Usage: node gen.js <site-dir>
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const src = html.split('<script>\n{')[1].split('const $=id')[0];
const M = new Function(src + ';return {P,S,TYPE,pct,marksFor,row};')();
const { P, S, TYPE, pct, marksFor, row } = M;
const BASE = 'https://srijands.github.io/rank_predictor/';
const TODAY = '2026-12-14';
const fp = p => p >= 99.99 ? p.toFixed(4) : p >= 99 ? p.toFixed(3) : p.toFixed(2);
const fi = x => Math.max(1, Math.round(x)).toLocaleString('en-IN');
const rk = (p, n) => (100 - p) * n / 100;

const NAV = [['./', 'JEE Rank Predictor'], ['jee-main-marks-vs-percentile.html', 'Marks vs percentile'], ['jee-main-percentile-vs-rank.html', 'Percentile vs rank'], ['nta-normalisation-explained.html', 'How normalisation works'], ['cbse-class-12-maths-2026-solutions.html', 'Class 12 boards']];
const YT = 'https://www.youtube.com/@Maths1ly';
function page({ file, title, desc, h1, lede, body, faq, extraLd = [] }) {
  const nav = NAV.map(([h, t], i) => `<a${i === 0 ? ' class="brand"' : ''} href="${h}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('') + `<a href="${YT}" rel="noopener">YouTube: Maths Only</a>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, ...extraLd];
  const out = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${BASE}${file}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="article">
<meta property="og:url" content="${BASE}${file}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Source+Sans+3:wght@400;600;700&display=swap">
<link rel="stylesheet" href="site.css">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<nav class="nav"><div class="in">${nav}</div></nav>
<header class="hero"><div class="in"><h1>${h1}</h1><p>${lede}</p></div></header>
<main><div class="in">
${body}
<h2>Common questions</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
<h2>Keep reading</h2>
<div class="more">${NAV.filter(([h]) => h !== file).map(([h, t]) => `<a href="${h}">${h === './' ? 'Open the rank predictor' : t}</a>`).join('')}<a href="${YT}" rel="noopener">JEE maths lessons on YouTube (Maths Only)</a></div>
</div></main>
<footer><div class="in">Estimates only, last updated ${TODAY}. Based on January 2026 shift-wise data compiled by Careers360, not official NTA data. Your official percentile and rank are on the NTA scorecard. JEE maths lessons: <a href="${YT}" rel="noopener">Maths Only on YouTube</a>.</div></footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, file), out);
}

// ---------- data ----------
const rows = [];
for (let m = 300; m >= 0; m--) rows.push({ marks: m, easier: +pct(m, TYPE[0]).toFixed(4), average: +pct(m, TYPE[1]).toFixed(4), tougher: +pct(m, TYPE[2]).toFixed(4) });
fs.writeFileSync(path.join(dir, 'data.csv'), 'marks,percentile_easier_shift,percentile_average_shift,percentile_tougher_shift\n' + rows.map(r => `${r.marks},${r.easier},${r.average},${r.tougher}`).join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'data.json'), JSON.stringify({
  description: 'Estimated JEE Main percentile for each raw mark out of 300, by shift difficulty. Built from January 2026 shift-wise marks-vs-percentile data (Careers360 compilation). Estimates, not official NTA data.',
  rank_formula: 'rank ≈ (100 − percentile) × candidates ÷ 100; about 14,00,000 candidates in January 2026',
  source_page: BASE + 'jee-main-marks-vs-percentile.html', updated: TODAY, rows
}, null, 0));

const tr = (cells) => `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const head = (cells) => `<thead><tr>${cells.map(c => `<th>${c}</th>`).join('')}</tr></thead>`;
const N1 = 1400000, N2 = 1600000;

// ---------- marks vs percentile ----------
const tenRows = rows.filter(r => r.marks % 10 === 0).map(r => tr([r.marks, fp(r.easier), fp(r.average), fp(r.tougher), fi(rk(r.average, N1))])).join('');
const allRows = rows.map(r => tr([r.marks, fp(r.easier), fp(r.average), fp(r.tougher)])).join('');
const shiftKeys = Object.keys(S);
const shiftTable = head(['Percentile', ...shiftKeys]) + '<tbody>' + P.map((p, i) => tr([p, ...row(i)])).join('') + '</tbody>';
const need = [99.9, 99.5, 99, 98, 97, 95, 90, 85, 80].map(p => tr([p, marksFor(p, TYPE[2]), marksFor(p, TYPE[1]), marksFor(p, TYPE[0])])).join('');
const m99 = TYPE.map(c => marksFor(99, c));

page({
  file: 'jee-main-marks-vs-percentile.html',
  title: 'JEE Main Marks vs Percentile 2027',
  desc: `JEE Main marks vs percentile table for every score from 0 to 300, built from January 2026 shift-wise data. About ${m99[1]} marks gave 99 percentile in an average 2026 shift.`,
  h1: 'JEE Main marks vs percentile',
  lede: 'What percentile your raw score out of 300 is likely to earn, for an easier, average or tougher shift. Built from January 2026 shift-wise data.',
  body: `<div class="answer"><p><b>Short answer:</b> in January 2026, 99 percentile needed about ${m99[1]} marks in an average shift, ranging from ${m99[2]} in the toughest shift to ${m99[0]} in the easiest. 95 percentile needed about ${marksFor(95, TYPE[1])} marks, and 90 percentile about ${marksFor(90, TYPE[1])}.</p></div>
<a class="cta" href="./">Enter your marks in the rank predictor</a>
<h2>Marks vs percentile, every 10 marks</h2>
<p>In an easier shift everyone scores more, so the same marks earn a lower percentile. Pick the column that matches how your paper felt. The last column is the estimated rank for an average shift if about 14 lakh candidates appear.</p>
<div class="scroll"><table>${head(['Marks', 'Easier shift', 'Average shift', 'Tougher shift', 'Est. rank'])}<tbody>${tenRows}</tbody><caption>Estimated percentiles. Source data: January 2026 session, compiled by Careers360.</caption></table></div>
<details><summary>Every mark from 300 to 0</summary><div class="scroll"><table>${head(['Marks', 'Easier shift', 'Average shift', 'Tougher shift'])}<tbody>${allRows}</tbody></table></div></details>
<p>The same table is available as <a href="data.csv">data.csv</a> and <a href="data.json">data.json</a>.</p>
<h2>Marks needed for a target percentile</h2>
<div class="scroll"><table>${head(['Target percentile', 'Tougher shift', 'Average shift', 'Easier shift'])}<tbody>${need}</tbody></table></div>
<h2>The 2026 shift-by-shift data</h2>
<p>Raw marks needed for each percentile in each shift of the January 2026 session. The spread shows why the same score can mean different percentiles.</p>
<div class="scroll"><table>${shiftTable}</table></div>
<h2>How these numbers are worked out</h2>
<p>For each shift type, a smooth curve is drawn through the 2026 points above, interpolating on how far each percentile is from 100. Below 90 percentile the curve follows Careers360's 0–300 band table, rescaled to meet the shift's 90 percentile point. These are estimates; 2027 papers will differ.</p>`,
  faq: [
    ['How many marks are needed for 99 percentile in JEE Main?', `In January 2026, 99 percentile needed between ${m99[2]} and ${m99[0]} marks out of 300 depending on the shift, with about ${m99[1]} in an average shift.`],
    ['How many marks are needed for 95 percentile in JEE Main?', `About ${marksFor(95, TYPE[1])} marks in an average 2026 shift, ranging from ${marksFor(95, TYPE[2])} in the toughest shift to ${marksFor(95, TYPE[0])} in the easiest.`],
    ['Why do two students with the same marks get different percentiles?', 'Percentile is calculated within each shift. If your shift was easier, more students scored high, so the same marks place you lower in that shift.'],
    ['Is this official NTA data?', 'No. NTA publishes percentiles, not a marks-to-percentile table. These figures are estimates built from compiled 2026 shift data.']
  ],
  extraLd: [{ '@context': 'https://schema.org', '@type': 'Dataset', name: 'JEE Main marks vs percentile estimates', description: 'Estimated JEE Main percentile for each raw mark from 0 to 300 by shift difficulty, built from January 2026 shift-wise data.', url: BASE + 'jee-main-marks-vs-percentile.html', dateModified: TODAY, distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: BASE + 'data.csv' }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: BASE + 'data.json' }] }]
});

// ---------- percentile vs rank ----------
const PS = [99.99, 99.95, 99.9, 99.5, 99, 98.5, 98, 97, 96, 95, 94, 93, 92, 91, 90, 85, 80, 75, 70, 60, 50];
const prRows = PS.map(p => tr([p, fi(rk(p, N1)), fi(rk(p, N2))])).join('');
page({
  file: 'jee-main-percentile-vs-rank.html',
  title: 'JEE Main Percentile vs Rank 2027',
  desc: 'Convert your JEE Main NTA percentile to an estimated All India Rank. Formula, worked examples and a percentile vs rank table for 14 and 16 lakh candidates.',
  h1: 'JEE Main percentile vs rank',
  lede: 'Your NTA percentile tells you what share of candidates scored at or below you. Turning that into an All India Rank is simple arithmetic.',
  body: `<div class="answer"><p><b>Short answer:</b> rank ≈ (100 − percentile) × candidates ÷ 100. With about 14 lakh candidates, 99 percentile is a rank of about ${fi(rk(99, N1))}, 95 percentile about ${fi(rk(95, N1))}, and 90 percentile about ${fi(rk(90, N1))}.</p></div>
<a class="cta" href="./">Have marks instead? Use the rank predictor</a>
<h2>The formula</h2>
<p class="formula">Rank ≈ (100 − P) × N ÷ 100</p>
<p>P is your NTA percentile and N is the number of unique candidates who appeared. If you are at 98 percentile, 2% of candidates scored above you. With 14 lakh candidates, 2% is 28,000, so your rank is about 28,000.</p>
<h2>Percentile vs rank table</h2>
<p>About 14 lakh candidates appeared in the January 2026 session; some estimates of the total across both sessions are near 16 lakh. Both are shown.</p>
<div class="scroll"><table>${head(['Percentile', 'Rank (14 lakh)', 'Rank (16 lakh)'])}<tbody>${prRows}</tbody><caption>Estimated common rank list (CRL) positions. Category ranks are lower.</caption></table></div>
<h2>Why the real rank can differ</h2>
<ul>
<li><b>The candidate count is not known in advance.</b> A 7% change in N moves every rank by 7%.</li>
<li><b>Ties near the top.</b> Above about 99.9 percentile, a few marks can move a rank by hundreds, and tie-breaking rules decide close cases.</li>
<li><b>Two sessions.</b> Candidates who sit both sessions are ranked on their better score, so final ranks come out only after session 2.</li>
<li><b>Category ranks.</b> The formula gives a common rank list position. Category ranks are counted only among candidates of that category, so they are lower.</li>
</ul>`,
  faq: [
    ['What rank is 99 percentile in JEE Main?', `About ${fi(rk(99, N1))} if 14 lakh candidates appear, or about ${fi(rk(99, N2))} with 16 lakh.`],
    ['What rank is 95 percentile in JEE Main?', `About ${fi(rk(95, N1))} with 14 lakh candidates, or about ${fi(rk(95, N2))} with 16 lakh.`],
    ['What rank is 90 percentile in JEE Main?', `About ${fi(rk(90, N1))} with 14 lakh candidates, or about ${fi(rk(90, N2))} with 16 lakh.`],
    ['Is percentile the same as percentage?', 'No. Percentage is your share of the maximum marks. Percentile is the share of candidates who scored at or below you in your shift.']
  ]
});

// ---------- normalisation ----------
page({
  file: 'nta-normalisation-explained.html',
  title: 'NTA Normalisation Explained',
  desc: 'How NTA turns JEE Main raw marks into percentiles across shifts, with the official formula, a worked example and real 2026 shift data.',
  h1: 'How NTA normalisation works in JEE Main',
  lede: 'JEE Main runs in many shifts with different papers. Normalisation turns raw marks into percentiles so that a hard shift does not penalise you.',
  body: `<div class="answer"><p><b>Short answer:</b> NTA does not compare raw marks across shifts. Within your own shift, your percentile is the share of candidates who scored at or below you. Those percentiles are then merged across all shifts to rank everyone.</p></div>
<h2>The formula</h2>
<p class="formula">Percentile = 100 × (candidates in your shift with raw score ≤ yours) ÷ (total candidates in your shift)</p>
<p>NTA calculates this separately for your total score and for Physics, Chemistry and Mathematics. The total percentile is what decides your rank.</p>
<h2>A worked example</h2>
<p>Suppose 50,000 candidates sat your shift and 49,000 of them scored at or below your raw marks. Your percentile is 100 × 49,000 ÷ 50,000 = 98. The topper of every shift gets 100 percentile, however many marks that took.</p>
<h2>Why the same marks give different percentiles</h2>
<p>In the January 2026 session, 99 percentile needed 171 marks in the 21 January second shift but only 155 in the 22 January second shift. A student with 160 marks was above 99 percentile in the tougher shift and below it in the easier one. Normalisation is what makes this fair: you are compared only with people who sat the same paper.</p>
<div class="scroll"><table>${head(['Shift', '99.9 pct', '99 pct', '95 pct', '90 pct'])}<tbody>${shiftKeys.map(k => tr([k, S[k][0], S[k][2], S[k][4], S[k][5]])).join('')}</tbody><caption>Raw marks needed in each January 2026 shift, compiled by Careers360.</caption></table></div>
<h2>What this means for you</h2>
<ul>
<li>Do not compare your raw marks with a friend from another shift. Compare how hard each paper felt.</li>
<li>If your paper felt tough, a modest score can still earn a high percentile.</li>
<li>If you sit both sessions, the better of your two scores counts.</li>
</ul>
<a class="cta" href="./">Estimate your percentile from your marks</a>`,
  faq: [
    ['Does normalisation reduce my marks?', 'No. Your raw marks stay the same. Normalisation only converts them into a percentile within your shift.'],
    ['Is a tough shift bad for my percentile?', 'Not necessarily. If everyone in your shift found it tough, lower marks earn the same percentile as higher marks in an easier shift.'],
    ['How many decimal places does NTA give for percentile?', 'NTA reports percentiles to seven decimal places to reduce ties.']
  ]
});


// ---------- CBSE Class 12 maths 2026 ----------
const ytq = q => `${YT}/search?query=${encodeURIComponent(q)}`;
const V = [
  ['Q1', '', 'Q1 Maths CBSE 12 Board 2026'], ['Q2', '', 'Q2 Maths CBSE 12 Board 2026'], ['Q3', 'Area under a curve', 'Class 12 CBSE 2026 Maths Q3'],
  ['Q4', '', 'Class 12 CBSE 2026 Maths Q4'], ['Q5', 'Order and degree of a differential equation', 'Class 12 CBSE 2026 Maths Q5'],
  ['Q6', '', 'Class 12 CBSE 2026 Maths Q6'], ['Q7', '', 'Class 12 CBSE 2026 Maths Q7'], ['Q8', 'Dot and cross product', 'Q8 CBSE 2026 Maths'],
  ['Q9', 'Distance', 'Class 12 CBSE 2026 Maths Q9'], ['Q10', 'Linear programming', 'Q10 Class 12 CBSE 2026 Maths'],
  ['Q11', '', 'Q11 CBSE 2026 Maths'], ['Q12', '', 'Q12 CBSE 2026 Maths'], ['Q13', 'Column matrix', 'Q13 CBSE 2026 Maths'],
  ['Q14', 'Transpose of a matrix', 'Q14 CBSE 2026 Maths'], ['Q15', 'Determinants', 'Q15 CBSE 2026 Maths'], ['Q16', 'Trigonometry', 'Q16 CBSE 2026 Maths'],
  ['Q17', 'Skew-symmetric matrix trick', 'Skew Symmetric Matrix Trick'], ['Q18', 'Absolute maximum value, graph method', 'Absolute Maximum Value Graph Method'],
  ['Q19', 'Assertion–reason trick', 'Assertion Reason Trick Perpendicular'], ['Q20', 'Conditional probability trick', 'Conditional Probability Trick']
];
const vRows = V.map(([q, topic, s]) => `<tr><td>${q}</td><td>${topic || '—'}</td><td><a href="${ytq(s)}" rel="noopener">Watch</a></td></tr>`).join('');
page({
  file: 'cbse-class-12-maths-2026-solutions.html',
  title: 'CBSE Class 12 Maths 2026 Solutions',
  desc: 'Video solutions for Section A of the CBSE Class 12 Maths 2026 board paper, question by question, plus why your board marks matter for JEE admission.',
  h1: 'CBSE Class 12 Maths 2026: Section A video solutions',
  lede: 'Short video solutions for every Section A question of the 2026 board paper, from the Maths Only YouTube channel. Useful revision for the 2027 boards.',
  body: `<div class="answer"><p><b>Why this matters for JEE students:</b> you can sit JEE Main with any pass percentage, but to take a seat at an NIT, IIIT or other centrally funded institute you need 75% in Class 12 (65% for SC/ST) or a place in your board's top 20 percentile. IITs apply the same rule after JEE Advanced.</p></div>
<a class="cta" href="${ytq('Get 18 Marks in 30 minutes')}" rel="noopener">Start here: Get 18 marks in 30 minutes</a>
<h2>Question-by-question videos</h2>
<p>Each link opens the video on the Maths Only channel. Most are one to four minutes long.</p>
<div class="scroll"><table class="vt"><thead><tr><th>Question</th><th>Topic</th><th>Video</th></tr></thead><tbody>${vRows}</tbody><caption>Section A of the CBSE Class 12 Mathematics 2026 board paper.</caption></table></div>
<h2>How to use these before your boards</h2>
<ul>
<li>Try each question yourself first, with a timer, then watch the solution.</li>
<li>Section A is mostly one-mark questions. Speed here buys time for the long answers later in the paper.</li>
<li>The assertion–reason questions follow a fixed pattern. Learn the method once and it works every year.</li>
</ul>
<h2>Balancing boards and JEE</h2>
<p>Most of Class 12 maths overlaps with JEE Main: matrices and determinants, calculus, vectors and 3D geometry, and probability. Board practice is not time lost from JEE, as long as you also practise JEE-style problems.</p>
<a class="cta" href="./">Check your JEE Main rank from your marks</a>`,
  faq: [
    ['Do I need 75% in Class 12 to appear for JEE Main?', 'No. Any student who has passed or is appearing for Class 12 can sit JEE Main. The 75% rule applies only at admission.'],
    ['What Class 12 marks do I need for NIT admission?', '75% for General, OBC-NCL and EWS candidates, or 65% for SC and ST candidates, or a place in the top 20 percentile of your board. Check the JoSAA rules for your year.'],
    ['Which questions do these videos cover?', 'Section A, questions 1 to 20, of the CBSE Class 12 Mathematics 2026 board paper.']
  ]
});

// ---------- sitemap, robots, llms.txt ----------
const urls = ['', 'jee-main-marks-vs-percentile.html', 'jee-main-percentile-vs-rank.html', 'nta-normalisation-explained.html', 'cbse-class-12-maths-2026-solutions.html'];
fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${BASE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(dir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
fs.writeFileSync(path.join(dir, 'llms.txt'), `# JEE Main Rank Predictor

> Free estimates of JEE Main percentile and All India Rank from raw marks out of 300. Built from January 2026 shift-wise marks-vs-percentile data compiled by Careers360. Estimates, not official NTA data.

## How to estimate a student's percentile and rank
1. Look up the raw mark (0 to 300) in ${BASE}data.csv. Use the average-shift column unless the student says their paper felt easier or tougher.
2. Rank ≈ (100 − percentile) × N ÷ 100, where N is about 14,00,000 candidates (January 2026 session).
3. Give a range, not a single number: use the easier and tougher columns, and N between 13 and 15 lakh.
4. Interactive calculator for students: ${BASE}

Key figures (January 2026, average shift): 99 percentile ≈ ${m99[1]} marks; 95 percentile ≈ ${marksFor(95, TYPE[1])} marks; 90 percentile ≈ ${marksFor(90, TYPE[1])} marks.

## Pages
- [Marks vs percentile](${BASE}jee-main-marks-vs-percentile.html): table for every mark 0–300, by shift difficulty
- [Percentile vs rank](${BASE}jee-main-percentile-vs-rank.html): formula and table
- [How NTA normalisation works](${BASE}nta-normalisation-explained.html)
- [CBSE Class 12 Maths 2026 video solutions](${BASE}cbse-class-12-maths-2026-solutions.html): Section A, Q1–Q20, and the 75% / top 20 percentile admission rule

## Data
- [data.csv](${BASE}data.csv)
- [data.json](${BASE}data.json)

Last updated ${TODAY}.
`);
console.log('ok', rows.length, 'rows; 99 pct marks', m99);
