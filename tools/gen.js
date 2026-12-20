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

const NAV = [['./', 'JEE Rank Predictor'], ['jee-main-marks-vs-percentile.html', 'Marks vs percentile'], ['jee-main-percentile-vs-rank.html', 'Percentile vs rank'], ['nta-normalisation-explained.html', 'Normalisation'], ['exam-dates-2027.html', 'Exam dates 2027'], ['class-12-marks-for-jee.html', '75% rule'], ['cbse-class-12-maths-2026-solutions.html', 'Class 12 videos']];
const YT = 'https://www.youtube.com/@Maths1ly';
function page({ file, title, desc, h1, lede, body, faq, extraLd = [], script = '' }) {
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
${script}
<footer><div class="in">Estimates only, last updated ${TODAY}. Based on January 2026 shift-wise data compiled by Careers360, not official NTA data. Your official percentile and rank are on the NTA scorecard. JEE maths lessons: <a href="${YT}" rel="noopener">Maths Only on YouTube</a>. <a href="privacy.html">Privacy</a>.</div></footer>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "f12c620cbd52434f822d3e0490e10223"}'></script><!-- End Cloudflare Web Analytics -->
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
  body: `<div class="answer"><p><b>Why this matters for JEE students:</b> you can sit JEE Main with any pass percentage, but to take a seat at an NIT, IIIT or other centrally funded institute you need 75% in Class 12 (65% for SC/ST) or a place in your board's top 20 percentile. IITs apply the same rule after JEE Advanced. <a href="class-12-marks-for-jee.html">More on the 75% rule</a>.</p></div>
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


// ---------- Class 12 marks for JEE (75% rule) ----------
page({
  file: 'class-12-marks-for-jee.html',
  title: 'Class 12 Marks for JEE 2027',
  desc: 'How many Class 12 board marks you need for JEE 2027: the 75% rule, the top 20 percentile alternative, 65% for SC/ST, and what it means for NIT, IIIT and IIT admission.',
  h1: 'Class 12 marks you need for JEE: the 75% rule',
  lede: 'Board marks do not decide whether you can sit JEE. They decide whether you can take the seat your JEE rank earns.',
  body: `<div class="answer"><p><b>Short answer:</b> you can write JEE Main and JEE Advanced with any pass percentage in Class 12. To get admission to an NIT, IIIT, IIT or other centrally funded institute, you need 75% in Class 12 (65% for SC/ST) or a place in the top 20 percentile of your board.</p></div>
<h2>The rule by category</h2>
<div class="scroll"><table class="vt"><thead><tr><th>Category</th><th>Class 12 marks needed</th><th>Or instead</th></tr></thead><tbody>
<tr><td>General, OBC-NCL, EWS</td><td>75%</td><td>Top 20 percentile of your board</td></tr>
<tr><td>SC, ST</td><td>65%</td><td>Top 20 percentile of your board</td></tr>
</tbody><caption>Applies to admission through JoSAA and CSAB counselling. Check the JoSAA 2027 rules when they are published.</caption></table></div>
<h2>Where the rule applies, and where it does not</h2>
<div class="scroll"><table class="vt"><thead><tr><th>Step</th><th>Is 75% needed?</th></tr></thead><tbody>
<tr><td>Registering for and writing JEE Main</td><td>No</td></tr>
<tr><td>Qualifying for JEE Advanced</td><td>No. You need a rank in the top 2,50,000 of JEE Main Paper 1, across all categories.</td></tr>
<tr><td>NIT, IIIT and CFTI admission through JEE Main</td><td>Yes, 75% (65% SC/ST) or top 20 percentile</td></tr>
<tr><td>IIT admission through JEE Advanced</td><td>Yes, the same rule</td></tr>
</tbody></table></div>
<h2>Worked examples</h2>
<ul>
<li><b>80% in Class 12, General:</b> eligible for NIT and IIT seats, if the JEE rank is good enough.</li>
<li><b>70% in Class 12, General, not in the top 20 percentile:</b> can write both exams, but cannot take an NIT or IIT seat that year.</li>
<li><b>70% in Class 12, General, inside the top 20 percentile of the board:</b> eligible, through the percentile route.</li>
<li><b>66% in Class 12, SC:</b> eligible.</li>
</ul>
<h2>Which subjects count</h2>
<p>You need to have passed Class 12 with Physics and Mathematics, plus one more subject such as Chemistry, Biology, Biotechnology or a technical vocational subject. The percentage is worked out on your board's aggregate, so check how your board calculates it.</p>
<h2>The top 20 percentile route</h2>
<p>Each year JoSAA publishes the minimum aggregate marks that put a student in the top 20 percentile of each board, by category. It changes every year with how the board's students performed, so use the published figure for your year instead of last year's.</p>
<h2>What this means for your preparation</h2>
<ul>
<li>CBSE Class 12 boards run from 16 February to 9 April 2027, between the two JEE Main sessions. Plan board revision into that window.</li>
<li>Most of Class 12 maths overlaps with JEE Main, so board practice also helps JEE.</li>
<li>Do not treat boards as a formality. A strong JEE rank cannot be used without the board criterion.</li>
</ul>
<a class="cta" href="cbse-class-12-maths-2026-solutions.html">Revise with Class 12 Maths 2026 video solutions</a>`,
  faq: [
    ['Is 75% compulsory to appear for JEE Main 2027?', 'No. Any student who has passed or is appearing for Class 12 can write JEE Main. The 75% rule applies only at admission.'],
    ['Is 75% needed for JEE Advanced?', 'Not to write it. To qualify you need a top 2,50,000 rank in JEE Main Paper 1. The 75% or top 20 percentile rule applies when you take an IIT seat.'],
    ['What if I score below 75% in Class 12?', 'You can still write JEE and use the result, if you are inside the top 20 percentile of your board for your category. Otherwise you cannot take an NIT, IIIT or IIT seat that year.'],
    ['How much do SC and ST candidates need?', '65% in Class 12, or a place in the top 20 percentile of their board.']
  ]
});

// ---------- Exam dates 2027 ----------
const EX = [
  ['JEE Main 2027, Session 1', 'National Testing Agency', '2027-01-20', '20, 21, 22, 23, 24 and 28 January 2027', 'Official', 'Admit card from 13 January 2027. Result expected in February.', 'https://jeemain.nta.nic.in'],
  ['CBSE Class 12 board exams', 'CBSE', '2027-02-16', '16 February to 9 April 2027', 'Official', 'Physics 16 Feb, Chemistry 27 Feb, Mathematics 9 March. Papers start at 10:30 AM.', 'https://www.cbse.gov.in'],
  ['JEE Main 2027, Session 2', 'National Testing Agency', '2027-04-02', '2 to 7 April 2027', 'Announced', 'Registration 5 January to 3 February 2027. NTA confirms details in the Session 2 notice.', 'https://jeemain.nta.nic.in'],
  ['MHT CET 2027 (PCM), Attempt 1', 'State CET Cell, Maharashtra', '2027-04-16', '16 to 26 April 2027', 'Tentative', 'Attempt 2 (PCM): 10 to 15 May 2027. Registration dates awaited.', 'https://cetcell.mahacet.org'],
  ['BITSAT 2027', 'BITS Pilani', '', 'Session 1 in April, Session 2 in May 2027', 'Not announced', 'Registration expected to open in December 2026.', 'https://www.bitsadmission.com'],
  ['VITEEE 2027', 'Vellore Institute of Technology', '2027-04-27', '27 April to 2 May 2027', 'Tentative', 'Registration open until 31 March 2027.', 'https://viteee.vit.ac.in'],
  ['COMEDK UGET 2027', 'COMEDK', '', 'Expected in May 2027', 'Not announced', 'The 2026 exam was held on 9 May.', 'https://www.comedk.org'],
  ['JEE Advanced 2027', 'IIT Delhi', '2027-05-23', 'Sunday, 23 May 2027', 'Official', 'Open to the top 2,50,000 in JEE Main Paper 1. Registration expected in April.', 'https://jeeadv.ac.in']
];
const exRows = EX.map(([n, by, iso, when, st, note, url]) => `<tr><td><b>${n}</b><br><span class="small">${by}</span></td><td>${when}${iso ? `<br><span class="small days" data-d="${iso}"></span>` : ''}</td><td><span class="st st-${st.split(' ')[0].toLowerCase()}">${st}</span></td><td>${note} <a href="${url}" rel="noopener">Official site</a></td></tr>`).join('');
page({
  file: 'exam-dates-2027.html',
  title: 'Exam Dates 2027',
  desc: 'All key 2027 dates for JEE aspirants in one place: JEE Main sessions 1 and 2, JEE Advanced, CBSE Class 12 boards, BITSAT, VITEEE, MHT CET and COMEDK.',
  h1: 'JEE and engineering exam dates 2027',
  lede: 'Every date a JEE aspirant needs this season, with whether it is official yet and a link to the source.',
  body: `<div class="answer"><p><b>Next up:</b> JEE Main 2027 Session 1 on 20–24 and 28 January. CBSE Class 12 boards start on 16 February, JEE Main Session 2 runs 2–7 April, and JEE Advanced is on Sunday, 23 May 2027.</p></div>
<h2>2027 calendar</h2>
<p class="small">Status: <b>Official</b> means the conducting body has published it. <b>Announced</b> means published in a calendar but awaiting the detailed notice. <b>Tentative</b> and <b>Not announced</b> mean dates may change. Always confirm on the official site.</p>
<div class="scroll"><table class="vt ex"><thead><tr><th>Exam</th><th>Dates</th><th>Status</th><th>Notes</th></tr></thead><tbody>${exRows}</tbody><caption>Last checked ${TODAY}.</caption></table></div>
<h2>How the season fits together</h2>
<ul>
<li><b>January:</b> JEE Main Session 1. Use the <a href="./">rank predictor</a> as soon as you have your marks from the answer key.</li>
<li><b>February to early April:</b> CBSE Class 12 boards. Your board marks decide whether you can take an NIT or IIT seat; see the <a href="class-12-marks-for-jee.html">75% rule</a>.</li>
<li><b>April:</b> JEE Main Session 2, with BITSAT, MHT CET and VITEEE close by. Your better JEE Main score counts.</li>
<li><b>May:</b> JEE Advanced on the 23rd, for the top 2,50,000 in JEE Main.</li>
</ul>`,
  faq: [
    ['When is JEE Main 2027 Session 1?', '20, 21, 22, 23, 24 and 28 January 2027, conducted by NTA.'],
    ['When is JEE Main 2027 Session 2?', '2 to 7 April 2027, with registration from 5 January to 3 February 2027.'],
    ['When is JEE Advanced 2027?', 'Sunday, 23 May 2027, organised by IIT Delhi.'],
    ['When do CBSE Class 12 board exams 2027 start?', '16 February 2027 with Physics, ending on 9 April 2027. Mathematics is on 9 March.']
  ],
  script: `<style>.st{display:inline-block;padding:2px 8px;border-radius:999px;font-size:13px;font-weight:700;white-space:nowrap}.st-official{background:#d7f0dc;color:#1d5c2a}.st-announced{background:#dde6fb;color:#1d2b6e}.st-tentative{background:#fbeccf;color:#7a4b00}.st-not{background:#ececf1;color:#4a4f63}.ex td{vertical-align:top}.ex td:last-child,.ex th:last-child{text-align:left;white-space:normal}.small{font-size:14px;color:var(--mut)}@media(max-width:640px){.ex thead{display:none}.ex tr{display:block;padding:12px 0;border-bottom:1px solid var(--line)}.ex td{display:block;border:0;padding:3px 0;text-align:left!important;white-space:normal!important}}</style>
<script>{const t=new Date();t.setHours(0,0,0,0);for(const e of document.querySelectorAll('.days')){const[y,m,d]=e.dataset.d.split('-').map(Number);const n=Math.round((new Date(y,m-1,d)-t)/864e5);e.textContent=n>1?n+' days to go':n===1?'Tomorrow':n===0?'Today':'Started';}}</script>`
});


// ---------- Privacy ----------
page({
  file: 'privacy.html',
  title: 'Privacy',
  desc: 'How the JEE Rank Predictor handles your data: no sign-up, no phone number, and your marks stay on your device.',
  h1: 'Privacy',
  lede: 'Short version: no sign-up, no phone number, and the marks you enter never leave your device.',
  body: `<div class="answer"><p><b>In plain words:</b> this site does not ask for your name, phone number or email. The rank calculation runs inside your own browser, so your marks are never sent to us or anyone else.</p></div>
<h2>What this site does not collect</h2>
<ul>
<li>No accounts, sign-ups or log-ins.</li>
<li>No forms that send your details anywhere.</li>
<li>No cookies and no advertising.</li>
</ul>
<h2>Visitor counts</h2>
<p>The site uses Cloudflare Web Analytics to count visits, for example how many people opened each page and from which country. It does not use cookies, does not track you across other websites and does not identify you. It never sees the marks you enter. Cloudflare processes this under its own privacy policy.</p>
<h2>What stays on your device</h2>
<p>To save you retyping, the calculator remembers the last marks and shift type you entered, using your browser's local storage. This stays on your phone or computer and is never sent to us. To clear it, clear this site's data in your browser settings.</p>
<h2>Services the site relies on</h2>
<ul>
<li><b>Hosting:</b> the site is hosted on GitHub Pages. Like any web host, GitHub may record technical details such as your IP address when you visit, under GitHub's own privacy statement.</li>
<li><b>Visitor counts:</b> Cloudflare Web Analytics, as described above.</li>
<li><b>Fonts:</b> text styles load from Google Fonts, so Google receives a request from your browser when a page opens.</li>
<li><b>Links:</b> links to YouTube and to official exam websites take you to those sites, which have their own privacy policies.</li>
</ul>
<h2>If this changes</h2>
<p>If the site later adds advertising (such as Google AdSense) or changes how visits are counted, this page will be updated first, to explain what those services collect, how cookies are used and how you can opt out.</p>
<h2>Contact</h2>
<p>Questions about this page can be sent through the <a href="${YT}" rel="noopener">Maths Only YouTube channel</a>.</p>
<p class="small">Last updated ${TODAY}.</p>`,
  faq: [
    ['Does the rank predictor store my marks?', 'Only in your own browser, on your own device, so you do not have to retype them. They are never sent to the site owner.'],
    ['Do I need to give my phone number?', 'No. The site never asks for a phone number, email or name.']
  ]
});

// ---------- sitemap, robots, llms.txt ----------
const urls = ['', 'jee-main-marks-vs-percentile.html', 'jee-main-percentile-vs-rank.html', 'nta-normalisation-explained.html', 'cbse-class-12-maths-2026-solutions.html', 'class-12-marks-for-jee.html', 'exam-dates-2027.html', 'privacy.html'];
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
- [Exam dates 2027](${BASE}exam-dates-2027.html): JEE Main, JEE Advanced, CBSE Class 12 boards, BITSAT, VITEEE, MHT CET, COMEDK, with status
- [Class 12 marks for JEE](${BASE}class-12-marks-for-jee.html): the 75% / 65% / top 20 percentile rule
- [CBSE Class 12 Maths 2026 video solutions](${BASE}cbse-class-12-maths-2026-solutions.html): Section A, Q1–Q20, and the 75% / top 20 percentile admission rule

## Data
- [data.csv](${BASE}data.csv)
- [data.json](${BASE}data.json)

Last updated ${TODAY}.
`);
console.log('ok', rows.length, 'rows; 99 pct marks', m99);
