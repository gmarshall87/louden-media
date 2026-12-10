// Louden standard graphic v2 (Saturday / matchday / heads-up), illustrated background.
// The standard from 10 Dec 2026. Backgrounds and their rules are in BACKGROUNDS.md.
//
// Run from a working folder OUTSIDE the repo that has the fonts installed:
//   npm i @fontsource/anton @fontsource/oswald @fontsource/permanent-marker
//   LOUDEN_REPO=/home/claude/louden-media NODE_PATH="$(npm root -g)" node louden-matchday-graphic-v2.js jobs.json
// Output is a 1080x1350 JPG per job.
//
// STANDARD JOBS (the script writes the wording):
//   {"out":"2026-12-19-saturday-ibrox.jpg","kind":"saturday","date":"2026-12-19","open":"11am"}
//   {"out":"2026-12-20-rangers-v-hearts.jpg","kind":"matchday","date":"2026-12-20","home":"Rangers","away":"Hearts",
//    "venue":"Ibrox","kickoff":"2.30pm","open":"11am","tv":"Sky Sports"}
//   {"out":"2026-12-20-rangers-v-hearts-headsup.jpg","kind":"headsup", ...same fields as matchday}
// Optional on any job: "tv" (omit for pay-per-view or no UK broadcast), "kickoff" (omit when the time is TBC),
//   "note" (replaces the small line under the band), "areas" (footer, default "BAR \u00b7 LOUNGE \u00b7 BEER GARDEN"),
//   "noLounge": true (keeps Lounge backgrounds out and drops the Lounge from the footer),
//   "bg": one of the keys in BACKGROUNDS below, to choose the background yourself.
// Without "bg" the background rotates by date, so consecutive posts differ.
//
// CUSTOM JOBS (you write every line): out, bg (key or file path), bgpos, bgsize, script, h1, sub, bandA, bandB, note, fix, areas, ft2
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const REPO = process.env.LOUDEN_REPO || path.resolve(__dirname, '..');
const f = (p) => 'data:font/woff2;base64,' + fs.readFileSync(p).toString('base64');
const anton = f('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2');
const osw5 = f('node_modules/@fontsource/oswald/files/oswald-latin-500-normal.woff2');
const osw7 = f('node_modules/@fontsource/oswald/files/oswald-latin-700-normal.woff2');
const pm = f('node_modules/@fontsource/permanent-marker/files/permanent-marker-latin-400-normal.woff2');
const logoPath = fs.existsSync(path.join(REPO, 'tools/logo_crop.png')) ? path.join(REPO, 'tools/logo_crop.png') : 'logo_crop.png';
const logo = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
const img = (p) => 'data:image/jpeg;base64,' + fs.readFileSync(p).toString('base64');

// Agreed working set (BACKGROUNDS.md). The pie background is never chosen automatically.
const BACKGROUNDS = {
  // Bar and frontage: redrawn 11 Dec 2026 from the real Bar and frontage photos Greg supplied.
  'bar-long':      { file: 'generated/2026-12-11-bg-bar-long-ai.jpg', pos: 'center top' },
  'bar-tables':    { file: 'generated/2026-12-11-bg-bar-tables-ai.jpg', pos: 'center bottom' },
  'bar-pint':      { file: 'generated/2026-12-11-bg-bar-pint-v2-ai.jpg', pos: 'center top' },
  'pies':          { file: 'generated/2026-12-11-bg-bar-pies-ai.jpg', pos: 'center top' },
  'front':         { file: 'generated/2026-12-11-bg-front-angle-logo-v2-ai.jpg', pos: 'center top' },
  'front-flat':    { file: 'generated/2026-12-11-bg-front-logo-v2-ai.jpg', pos: '100% 4%', size: '1242px auto' },
  'garden-evening':{ file: 'generated/2026-12-13-final-e2b-beer-garden-plaques-ai.jpg', pos: 'center top' },
  'garden-golden': { file: 'generated/2026-12-10-bg-garden-golden-ai.jpg', pos: 'center 92%' },
  'lounge-wide':   { file: 'generated/2026-12-10-bg-lounge-wide-v2-ai.jpg', pos: 'center bottom', lounge: true },
  'lounge-seats':  { file: 'generated/2026-12-10-bg-lounge-seats-ai.jpg', pos: 'center bottom', lounge: true },
};
const ROTATION = {
  saturday: ['front', 'garden-golden', 'lounge-wide', 'front-flat', 'bar-tables', 'garden-evening'],
  home:     ['bar-long', 'lounge-seats', 'front', 'bar-pint', 'lounge-wide'],
  away:     ['bar-long', 'lounge-seats', 'bar-tables', 'bar-pint'],
};
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOT = ' <span style="color:#8fb3ff">\u00b7</span> ';
const up = (s) => String(s || '').toUpperCase();

function build(j) {
  const o = Object.assign({}, j);
  if (j.kind) {
    const [y, m, d] = j.date.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dateText = DAYS[dt.getUTCDay()] + ' ' + d + ' ' + MONTHS[m - 1];
    const dayOfYear = Math.round((dt - Date.UTC(y, 0, 0)) / 864e5);
    const isHome = /^rangers$/i.test(j.home || '');
    const group = j.kind === 'saturday' ? 'saturday' : (isHome ? 'home' : 'away');
    if (!o.bg) {
      let list = ROTATION[group];
      if (j.noLounge) list = list.filter((k) => !BACKGROUNDS[k].lounge);
      o.bg = list[(dayOfYear + (j.kind === 'headsup' ? 1 : 0)) % list.length];
    }
    if (j.noLounge && !o.areas) o.areas = 'BAR \u00b7 BEER GARDEN';
    o.bandA = o.bandA || 'OPEN FROM';
    o.bandB = o.bandB || up(j.open || '11am');
    o.fix = o.fix === undefined ? 'ACROSS FROM IBROX SUBWAY STATION' : o.fix;
    if (j.kind === 'saturday') {
      o.script = o.script || dateText;
      o.h1 = o.h1 || 'SATURDAY AT<br>THE LOUDEN';
      o.sub = o.sub || 'OPEN EVERY SATURDAY';
      o.note = o.note === undefined ? 'WALK IN <span>\u00b7</span> FIRST COME, FIRST SERVED' : o.note;
    } else {
      o.script = o.script || ((j.kind === 'headsup' ? 'Tomorrow' : 'Matchday') + ' \u00b7 ' + dateText);
      o.h1 = o.h1 || (up(j.home) + '<br><span>V</span> ' + up(j.away));
      o.sub = o.sub || [up(j.venue), j.kickoff ? 'KICK-OFF ' + up(j.kickoff) : ''].filter(Boolean).join(DOT);
      o.note = o.note === undefined ? (j.tv ? 'LIVE ON ' + up(j.tv) : 'WALK IN <span>\u00b7</span> FIRST COME, FIRST SERVED') : o.note;
    }
  }
  if (o.bg && BACKGROUNDS[o.bg]) { o.bgpos = o.bgpos || BACKGROUNDS[o.bg].pos; o.bgsize = o.bgsize || BACKGROUNDS[o.bg].size; o.bg = path.join(REPO, BACKGROUNDS[o.bg].file); }
  if (o.bg && !fs.existsSync(o.bg)) { console.log('WARNING background not found, plain navy used: ' + o.bg); o.bg = undefined; }
  return o;
}

const page = (o) => `<!doctype html><html><head><style>
@font-face{font-family:Anton;src:url(${anton})}
@font-face{font-family:Oswald;font-weight:500;src:url(${osw5})}
@font-face{font-family:Oswald;font-weight:700;src:url(${osw7})}
@font-face{font-family:PM;src:url(${pm})}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;font-family:Oswald,sans-serif;background:#f3f0e8}
.top{position:absolute;left:0;top:0;width:1080px;height:1090px;overflow:hidden;background:#0a1a42}
.photo{position:absolute;inset:0;background:${o.bg ? `url(${img(o.bg)}) ${o.bgpos || "center"}/${o.bgsize || "cover"}` : "radial-gradient(ellipse at 50% 40%,#1d3f8a 0%,#10285e 55%,#0a1a42 100%)"}}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.05) 1.2px,transparent 1.3px);background-size:8px 8px}
.wm{position:absolute;left:50%;top:640px;width:560px;transform:translateX(-50%);opacity:.08;filter:grayscale(1) brightness(2)}
.fixbig{top:690px;font-family:Anton;font-size:104px}.fixbig span{color:#8fb3ff}
.ko{top:840px;font-weight:700;font-size:46px;letter-spacing:7px}.ko span{color:#8fb3ff}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,26,66,.95) 0%,rgba(10,26,66,.86) 40%,rgba(10,26,66,.55) 55%,rgba(10,26,66,0) 64%,rgba(10,26,66,0) 84%,rgba(10,26,66,.88) 100%)}
.str{position:absolute;width:700px;height:190px;left:-430px;top:-55px;transform:rotate(-45deg);background:repeating-linear-gradient(90deg,#2a5fd6 0 40px,#f3f0e8 40px 54px,#c8102e 54px 62px,#f3f0e8 62px 76px)}
.c{position:absolute;left:0;right:0;text-align:center;color:#fff}
.script{top:34px;left:80px;font-family:PM,cursive;color:#e0283c;font-size:54px;transform:rotate(-2.5deg)}
.h1{top:112px;height:280px;display:flex;align-items:center;justify-content:center;font-family:Anton;font-size:140px;line-height:1.0;letter-spacing:2px;text-shadow:0 4px 18px rgba(0,0,0,.35)}.h1 span{color:#8fb3ff}.h1 div{white-space:nowrap}
.pill{display:inline-block;background:rgba(10,26,66,.72);padding:6px 18px;border-radius:4px}
.sub{top:408px;font-weight:700;font-size:38px;letter-spacing:3px;white-space:nowrap}
.band{position:absolute;left:110px;top:478px;width:860px;height:116px;background:#c8102e;transform:rotate(-2deg);
 clip-path:polygon(0 8%,3% 0,40% 6%,70% 1%,100% 7%,99% 90%,97% 100%,60% 94%,30% 100%,1% 93%);
 display:flex;align-items:center;justify-content:center;gap:24px;color:#f3e6e6}
.band .a{font-family:Anton;font-size:56px}.band .b{font-family:Anton;font-size:96px}
.note{top:622px;font-weight:700;font-size:31px;letter-spacing:3px}
.note span,.fix span{color:#8fb3ff}
.fix{top:1018px;font-weight:700;font-size:38px;letter-spacing:5px}
.foot{position:absolute;left:0;right:0;top:1090px;height:260px;border-top:10px solid #c8102e;display:flex;align-items:center;padding:0 64px;gap:44px}
.foot img{height:200px}
.ft1{font-family:Anton;font-size:56px;color:#10285e;letter-spacing:1px}.ft2{font-weight:500;font-size:33px;color:#2b58a8;letter-spacing:3px;margin-top:6px}
</style></head><body>
<div class="top"><div class="photo"></div>${o.bg ? '<div class="shade"></div>' : `<div class="dots"></div><img class="wm" src="${logo}">`}<div class="str"></div>
<div class="c script"><span id="sc" style="display:inline-block;white-space:nowrap">${o.script||""}</span></div>
<div class="c h1"><div id="h1">${o.h1||""}</div></div>
${o.sub?`<div class="c sub"><span class="pill">${o.sub}</span></div>`:''}
<div class="band"><span class="a">${o.bandA||"OPEN FROM"}</span><span class="b">${o.bandB||"11AM"}</span></div>
${o.note?`<div class="c note"><span class="pill">${o.note}</span></div>`:""}
${o.fix?`<div class="c fix"><span class="pill">${o.fix}</span></div>`:""}
</div>
<div class="foot"><img src="${logo}"><div><div class="ft1">${o.areas||"BAR · LOUNGE · BEER GARDEN"}</div><div class="ft2">${o.ft2||"WALK-INS ONLY · 18+"}</div></div></div>
</body></html>`;

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const job of jobs) {
    const j = build(job);
    await p.setContent(page(j), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => { const h=document.getElementById('h1'); let fs=140; while(h.scrollWidth>980 && fs>80){ fs-=4; h.parentElement.style.fontSize=fs+'px'; } });
    await p.evaluate(() => { const s=document.getElementById('sc'); let fs=54; while(s.scrollWidth>900 && fs>34){ fs-=2; s.parentElement.style.fontSize=fs+'px'; } });
    await p.waitForTimeout(300);
    await p.screenshot({ path: j.out, type: 'jpeg', quality: 92 });
    console.log(j.out + '  background: ' + (job.bg || path.basename(j.bg || 'none')));
  }
  await b.close();
})();
