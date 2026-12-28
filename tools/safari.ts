// Every page of one site in Safari's engine at one width: sideways scroll, missing pictures, fonts, script errors, text left hidden after a full scroll.
// Usage: bun tools/safari.ts <width> <height> [address of the built site; the live one if left out]
const site = ".", [w, h] = [Number(process.argv[2]), Number(process.argv[3])], L = (process.argv[4] ?? "https://trayambakbasak.github.io/CDR-G/").replace(/\/?$/, "/");
setTimeout(() => { console.log(site, w, "time limit"); process.exit(2); }, 75000).unref();
const v = new (Bun as any).WebView({ width: w, height: h, backend: "webkit" }); let bad = 0, n = 0;
for (const p of ["", "research.html", "publications.html", "people.html", "news.html", "life.html", "join.html"]) {
  await v.navigate(L + site + "/" + p); await v.evaluate(`(window.__err=[],addEventListener('error',e=>__err.push(e.message||('missing '+(e.target.src||e.target.href))),true),1)`); await Bun.sleep(1500);
  const H = await v.evaluate("document.documentElement.scrollHeight"); for (let y = 0; y <= H; y += h * .8) { await v.evaluate(`(scrollTo({top:${Math.round(y)},behavior:'instant'}),1)`); await Bun.sleep(170); } await Bun.sleep(1800);
  const r = JSON.parse(await v.evaluate(`JSON.stringify({title:document.title,overflow:document.documentElement.scrollWidth-innerWidth,pics:document.images.length,missing:[...document.images].filter(i=>i.getClientRects().length&&(!i.complete||!i.naturalWidth)).map(i=>i.src.split('/').pop()),fonts:[...document.fonts].filter(f=>f.status==='error').map(f=>f.family),errors:__err,hidden:[...document.querySelectorAll('h1,h2,h3,p,figcaption,li,a')].filter(e=>e.getClientRects().length&&e.textContent.trim()&&(()=>{let o=1;for(let n=e;n;n=n.parentElement)o*=+getComputedStyle(n).opacity;return o<.3})()).map(e=>e.textContent.trim().slice(0,30))})`));
  n++; const ok = r.title && r.overflow <= 0 && !r.missing.length && !r.fonts.length && !r.errors.length && !r.hidden.length && !/not found|404/i.test(r.title); if (!ok) { bad++; console.log("PROBLEM", site, w, p || "home", JSON.stringify(r)); } else console.log("ok", site, w, p || "home", r.pics + " pictures");
}
console.log(site, w, bad ? bad + " with problems" : "all " + n + " fine"); v.close?.(); process.exit(bad ? 1 : 0);
