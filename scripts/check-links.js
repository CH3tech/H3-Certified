// Usage: node scripts/check-links.js   (Node 18+). Exit 1 if any link is dead. Stamps "lastChecked" on courses whose main link passed.
const fs = require("fs");
const courses = JSON.parse(fs.readFileSync("courses.json", "utf8"));
const UA = "Mozilla/5.0 (compatible; CertLinkChecker/1.0)", today = new Date().toISOString().slice(0, 10);
async function check(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(url, { method, redirect: "follow", headers: { "user-agent": UA }, signal: AbortSignal.timeout(20000) });
      if (r.status === 404 || r.status === 410) return { ok: false, note: `HTTP ${r.status}` };
      if (r.ok) return { ok: true, note: `HTTP ${r.status}` };
      if (method === "GET") return { ok: [401, 403, 405, 429].includes(r.status), warn: true, note: `HTTP ${r.status} (site may block bots: open manually)` };
    } catch (e) { if (method === "GET") return { ok: false, note: String(e.cause?.code || e.message) }; }
  }
}
(async () => {
  const bad = [], warn = [];
  for (const c of courses) for (const [k, u] of [["link", c.link], ["altLink", c.altLink]]) {
    if (!u) continue; const r = await check(u);
    if (!r.ok) bad.push(`- ${c.title} (${k}): ${u} → ${r.note}`);
    else if (r.warn) warn.push(`- ${c.title} (${k}): ${u} → ${r.note}`);
    else if (k === "link") c.lastChecked = today;
  }
  fs.writeFileSync("courses.json", JSON.stringify(courses, null, 1));
  const report = `${bad.length ? "## Broken links\n" + bad.join("\n") : "All links OK."}\n${warn.length ? "\n## Needs manual check\n" + warn.join("\n") : ""}\n`;
  fs.writeFileSync("link-report.md", report); console.log(report); process.exit(bad.length ? 1 : 0);
})();
