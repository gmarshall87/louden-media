const { chromium } = require('playwright');
const fs=require('fs');
const pm='data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/permanent-marker/files/permanent-marker-latin-400-normal.woff2').toString('base64');
const logo='data:image/png;base64,'+fs.readFileSync('logo_crop.png').toString('base64');
const page=(o)=>`<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap" rel="stylesheet">
<style>
@font-face{font-family:PM;src:url(${pm}) format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;font-family:Oswald,sans-serif;background:#f3f0e8}
.top{position:absolute;left:0;top:0;width:1080px;height:1090px;overflow:hidden;
 background:radial-gradient(ellipse at 50% 40%,#1d3f8a 0%,#10285e 55%,#0a1a42 100%)}
.top:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.05) 1.2px,transparent 1.3px);background-size:8px 8px}
.wm{position:absolute;left:50%;top:330px;width:620px;transform:translateX(-50%);opacity:.07;filter:grayscale(1) brightness(2)}
.str{position:absolute;width:900px;height:260px;background:repeating-linear-gradient(90deg,#2a5fd6 0 40px,#f3f0e8 40px 54px,#c8102e 54px 62px,#f3f0e8 62px 76px)}
.s1{left:-470px;top:-30px;transform:rotate(-45deg)}
.s2{right:-470px;bottom:-30px;transform:rotate(-45deg)}
.c{position:absolute;left:0;right:0;text-align:center;color:#fff}
.script{top:${o.scriptTop}px;font-family:PM,cursive;color:#d7192f;font-size:72px;transform:rotate(-3deg)}
.h1{top:${o.h1Top}px;font-family:Anton,sans-serif;font-size:${o.h1Size}px;line-height:1;letter-spacing:2px;
 background:#fff;-webkit-background-clip:text;color:transparent;
 -webkit-mask-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.9'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>");}
.date{top:${o.dateTop}px;font-weight:700;font-size:52px;letter-spacing:8px}
.fix{top:${o.fixTop}px;font-family:Anton,sans-serif;font-size:92px;line-height:1.05;letter-spacing:1px}
.fix span{color:#8fb3ff}
.band{position:absolute;left:105px;top:${o.bandTop}px;width:880px;height:150px;background:#c8102e;transform:rotate(-2.5deg);
 clip-path:polygon(0 8%,3% 0,40% 6%,70% 1%,100% 7%,99% 90%,97% 100%,60% 94%,30% 100%,1% 93%);
 display:flex;align-items:center;justify-content:center;gap:28px;color:#f3e6e6}
.band .a{font-family:Anton;font-size:62px}.band .b{font-family:Anton;font-size:120px}
.live{top:${o.liveTop}px;font-weight:700;font-size:54px;letter-spacing:10px}.live span{color:#8fb3ff}
.open{position:absolute;top:${o.openTop}px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:22px}
.open .t{font-family:Anton;font-size:84px;color:#fff}
.open .p{font-family:Anton;font-size:84px;color:#fff;background:#c8102e;padding:0 20px}
.foot{position:absolute;left:0;right:0;top:1090px;height:260px;border-top:10px solid #c8102e;display:flex;align-items:center;padding:0 70px;gap:50px}
.foot img{height:200px}
.ft1{font-family:Anton;font-size:60px;color:#10285e;letter-spacing:1px}.ft2{font-weight:500;font-size:38px;color:#2b58a8;letter-spacing:5px;margin-top:6px}
</style></head><body>
<div class="top"><img class="wm" src="${logo}"><div class="str s1"></div><div class="str s2"></div>
<div class="c script">${o.script}</div>
<div class="c h1">${o.h1}</div>
<div class="c date">${o.date}</div>
<div class="c fix">${o.fixture}</div>
<div class="band"><span class="a">KICK-OFF</span><span class="b">${o.ko}</span></div>
${o.tv?`<div class="c live">LIVE ON <span>${o.tv}</span></div>`:""}
<div class="open"><span class="t">OPEN FROM</span><span class="p">${o.open}</span></div>
</div>
<div class="foot"><img src="${logo}"><div><div class="ft1">BAR · LOUNGE · BEER GARDEN</div><div class="ft2">WALK-INS ONLY · 18+</div></div></div>
</body></html>`;
// Usage: node louden-matchday-graphic.js jobs.json
// jobs.json: [{"out":"file.png","script":"Tomorrow night","h1":"IBROX","date":"TUESDAY 24 NOVEMBER","fixture":"RANGERS <span>V</span> ABERDEEN","ko":"8PM","tv":"SKY SPORTS","open":"3PM"}]
// Needs logo_crop.png (louden_logo_master.png from Drive, cropped to its alpha bbox) and npm @fontsource/permanent-marker beside it.
// "tv" empty string hides the LIVE ON line (use for PPV or no UK broadcast).
const base={scriptTop:40,h1Top:150,h1Size:190,dateTop:365,fixTop:470,bandTop:640,liveTop:835,openTop:935};
(async()=>{
 const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1350}});
 for (const j of jobs){ await p.setContent(page({...base,...j}),{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(1500); await p.screenshot({path:j.out,type:'png'}); }
 await b.close();
})();
