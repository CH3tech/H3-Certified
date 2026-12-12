// Adds one course to courses.json. Values come from environment variables (set by the "Add course" workflow).
const fs = require("fs"); const e = process.env;
const die = m => { console.error("ERROR:", m); process.exit(1) };
const title = (e.TITLE || "").trim(), provider = (e.PROVIDER || "").trim(), link = (e.LINK || "").trim();
if (!title || !provider) die("Title and provider are required.");
if (!link.startsWith("https://")) die("The link must start with https://");
const courses = JSON.parse(fs.readFileSync("courses.json", "utf8"));
if (courses.some(c => c.link === link || c.altLink === link)) die("That link is already in the list.");
(async () => {
  try { const r = await fetch(link, { method: "GET", redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (compatible; H3CertifiedBot/1.0)" }, signal: AbortSignal.timeout(20000) }); if (r.status === 404 || r.status === 410) die("The link returned HTTP " + r.status); console.log("Link check: HTTP", r.status) }
  catch (x) { console.log("Link check could not complete (" + x.message + "). Added anyway; the weekly checker will test it.") }
  const n = Math.max(0, ...courses.map(c => parseInt(String(c.id).slice(1), 10) || 0)) + 1, paid = (e.COST || "free") === "paid";
  courses.push({ id: "c" + String(n).padStart(2, "0"), title, provider, details: (e.DETAILS || "").trim(), category: e.CATEGORY || "General", paid, costNote: paid ? "Check the provider for the current price." : "", link, altLink: "", resumeLine: `Completed ${title} (${provider})`, linkStatus: "added-by-owner", added: new Date().toISOString().slice(0, 10) });
  fs.writeFileSync("courses.json", JSON.stringify(courses, null, 1)); console.log("Added", title, "as c" + String(n).padStart(2, "0"));
})();
