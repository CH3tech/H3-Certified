// Reads the RSS/Atom feeds in course-sources.json and lists NEW items as candidates for you to review.
const fs = require("fs");
const cfg = JSON.parse(fs.readFileSync("course-sources.json", "utf8"));
const courses = JSON.parse(fs.readFileSync("courses.json", "utf8"));
let store = { candidates: [] }; try { store = JSON.parse(fs.readFileSync("course-candidates.json", "utf8")) } catch (e) { }
const known = new Set([...courses.flatMap(c => [c.link, c.altLink]), ...store.candidates.map(c => c.link)].filter(Boolean));
const strip = s => String(s || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;|&gt;|&quot;|&#39;/g, " ").replace(/\s+/g, " ").trim();
const tagv = (x, t) => { const m = x.match(new RegExp("<" + t + "[^>]*>([\\s\\S]*?)</" + t + ">", "i")); return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : "" };
function parse(xml) {
  const out = [], re = /<(item|entry)\b[\s\S]*?<\/\1>/gi; let m;
  while ((m = re.exec(xml))) {
    const b = m[0]; let link = tagv(b, "link"); const h = b.match(/<link[^>]*href=["']([^"']+)["']/i); if (h) link = h[1];
    out.push({ title: strip(tagv(b, "title")), link: strip(link), summary: strip(tagv(b, "description") || tagv(b, "summary")).slice(0, 250) });
  }
  return out;
}
(async () => {
  const fresh = [];
  for (const s of cfg.sources.filter(s => s.enabled)) {
    try {
      const r = await fetch(s.url, { headers: { "user-agent": "H3CertifiedBot/1.0" }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error("HTTP " + r.status);
      for (const it of parse(await r.text())) {
        if (!it.title || !it.link.startsWith("https://") || known.has(it.link)) continue;
        const text = (it.title + " " + it.summary).toLowerCase(); if (cfg.keywords.length && !cfg.keywords.some(k => text.includes(k.toLowerCase()))) continue;
        known.add(it.link); fresh.push({ ...it, source: s.name, found: new Date().toISOString().slice(0, 10) });
      }
      console.log(s.name, "ok");
    } catch (e) { console.log(s.name, "failed:", e.message) }
  }
  store.candidates = fresh.concat(store.candidates).slice(0, 200); fs.writeFileSync("course-candidates.json", JSON.stringify(store, null, 1));
  const md = "New possible courses found. Check each is real, free or paid, and from an official provider. To add one: **Actions > Add course > Run workflow**.\n\n" + fresh.map(c => `- [ ] **${c.title}** (${c.source}) ${c.link}`).join("\n") + "\n";
  fs.writeFileSync("new-candidates.md", md); console.log(fresh.length, "new candidates");
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "new=" + fresh.length + "\n");
})();
