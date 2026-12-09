// Cup final "No ticket needed" tiles, v2 copy. Usage: node final2.js jobs.json
const { chromium } = require('playwright');
const fs = require('fs');
const f = (p) => 'data:font/woff2;base64,' + fs.readFileSync(p).toString('base64');
const anton = f('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2');
const osw5 = f('node_modules/@fontsource/oswald/files/oswald-latin-500-normal.woff2');
const osw7 = f('node_modules/@fontsource/oswald/files/oswald-latin-700-normal.woff2');
const pm = f('node_modules/@fontsource/permanent-marker/files/permanent-marker-latin-400-normal.woff2');
const logo = 'data:image/png;base64,' + fs.readFileSync('/home/claude/louden-media/tools/logo_crop.png').toString('base64');
const img = (p) => 'data:image/jpeg;base64,' + fs.readFileSync(p).toString('base64');

const page = (o) => `<!doctype html><html><head><style>
@font-face{font-family:Anton;src:url(${anton})}
@font-face{font-family:Oswald;font-weight:500;src:url(${osw5})}
@font-face{font-family:Oswald;font-weight:700;src:url(${osw7})}
@font-face{font-family:PM;src:url(${pm})}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;font-family:Oswald,sans-serif;background:#f3f0e8}
.top{position:absolute;left:0;top:0;width:1080px;height:1090px;overflow:hidden;background:#0a1a42}
.photo{position:absolute;inset:0;background:${o.bg ? `url(${img(o.bg)}) ${o.bgpos || "center"}/cover` : "radial-gradient(ellipse at 50% 40%,#1d3f8a 0%,#10285e 55%,#0a1a42 100%)"}}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.05) 1.2px,transparent 1.3px);background-size:8px 8px}
.wm{position:absolute;left:50%;top:640px;width:560px;transform:translateX(-50%);opacity:.08;filter:grayscale(1) brightness(2)}
.fixbig{top:690px;font-family:Anton;font-size:104px}.fixbig span{color:#8fb3ff}
.ko{top:840px;font-weight:700;font-size:46px;letter-spacing:7px}.ko span{color:#8fb3ff}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,26,66,.95) 0%,rgba(10,26,66,.86) 40%,rgba(10,26,66,.55) 55%,rgba(10,26,66,0) 64%,rgba(10,26,66,0) 84%,rgba(10,26,66,.88) 100%)}
.str{position:absolute;width:700px;height:190px;left:-430px;top:-55px;transform:rotate(-45deg);background:repeating-linear-gradient(90deg,#2a5fd6 0 40px,#f3f0e8 40px 54px,#c8102e 54px 62px,#f3f0e8 62px 76px)}
.c{position:absolute;left:0;right:0;text-align:center;color:#fff}
.script{top:34px;left:80px;font-family:PM,cursive;color:#e0283c;font-size:54px;transform:rotate(-2.5deg)}
.h1{top:112px;font-family:Anton;font-size:140px;line-height:1.0;letter-spacing:2px;text-shadow:0 4px 18px rgba(0,0,0,.35)}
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
<div class="top"><div class="photo"></div>${o.bg ? '<div class="shade"></div>' : `<div class="dots"></div><img class="wm" src="${logo}"><div class="c fixbig">RANGERS <span>V</span> HIBS</div><div class="c ko">KICK-OFF 3PM <span>·</span> PREMIER SPORTS</div>`}<div class="str"></div>
<div class="c script">${o.script||"Cup Final · Sunday 13 December"}</div>
<div class="c h1">${o.h1||"NO TICKET<br>NEEDED"}</div>
<div class="c sub"><span class="pill">${o.sub||'JUST WALK IN <span style="color:#8fb3ff">·</span> BAR, LOUNGE &amp; BEER GARDEN'}</span></div>
<div class="band"><span class="a">${o.bandA||"OPEN FROM"}</span><span class="b">${o.bandB||"11AM"}</span></div>
<div class="c note"><span class="pill">SEATS SOLD OUT <span>·</span> PLENTY OF ROOM TO STAND</span></div>
${o.bg ? '' : '<!--'}<div class="c fix"><span class="pill">RANGERS <span>V</span> HIBS · 3PM · PREMIER SPORTS</span></div>${o.bg ? '' : '-->'}
</div>
<div class="foot"><img src="${logo}"><div><div class="ft1">BAR · LOUNGE · BEER GARDEN</div><div class="ft2">WALK-INS · OPEN TO ALL OVER 18s</div></div></div>
</body></html>`;

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const j of jobs) {
    await p.setContent(page(j), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: j.out, type: 'jpeg', quality: 92 });
  }
  await b.close();
})();
