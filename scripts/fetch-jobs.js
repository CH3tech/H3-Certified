// Fetches jobs from Adzuna and USAJOBS into jobs.json. Keys come from environment variables (GitHub Secrets).
const fs = require("fs");
const cfg = JSON.parse(fs.readFileSync("jobs-config.json", "utf8"));
const TAGS = {
  "AI": /\b(ai|machine learning|ml|llm|generative)\b/i, "Data": /\b(data|analytics|analyst|sql)\b/i,
  "Programming": /\b(software|developer|programmer|python|javascript|web)\b/i, "Engineering": /\b(engineer|engineering|mechanical|electrical|robotics|cad|matlab)\b/i,
  "Business": /\b(finance|financial|investment|banking|accounting|business)\b/i, "Marketing": /\b(marketing|seo|social media|campaign|brand)\b/i,
  "Networking & Security": /\b(network|networking|security|cyber|infosec)\b/i, "Cloud": /\b(cloud|aws|azure|devops)\b/i
};
const tag = t => Object.keys(TAGS).filter(k => TAGS[k].test(t));
const snip = s => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220);
async function adzuna() {
  const { ADZUNA_APP_ID: id, ADZUNA_APP_KEY: key } = process.env; if (!id || !key) return null; const out = [];
  for (const q of cfg.queries) {
    const u = `https://api.adzuna.com/v1/api/jobs/${cfg.country}/search/1?app_id=${id}&app_key=${key}&results_per_page=50&what=${encodeURIComponent(q)}` + (cfg.where ? `&where=${encodeURIComponent(cfg.where)}` : "");
    const r = await fetch(u); if (!r.ok) throw new Error("Adzuna HTTP " + r.status);
    for (const j of (await r.json()).results || []) out.push({ id: "az" + j.id, title: snip(j.title), company: j.company?.display_name || "", location: j.location?.display_name || "", url: j.redirect_url, posted: j.created, summary: snip(j.description), source: "Adzuna" });
  }
  return out;
}
async function usajobs() {
  const { USAJOBS_EMAIL: em, USAJOBS_KEY: key } = process.env; if (!em || !key) return null; const out = [];
  for (const q of cfg.queries) {
    const r = await fetch("https://data.usajobs.gov/api/search?ResultsPerPage=50&Keyword=" + encodeURIComponent(q), { headers: { "User-Agent": em, "Authorization-Key": key } });
    if (!r.ok) throw new Error("USAJOBS HTTP " + r.status);
    for (const i of (await r.json()).SearchResult?.SearchResultItems || []) { const d = i.MatchedObjectDescriptor || {}; out.push({ id: "us" + i.MatchedObjectId, title: snip(d.PositionTitle), company: d.OrganizationName || "", location: d.PositionLocationDisplay || "", url: d.PositionURI, posted: d.PublicationStartDate, summary: snip(d.QualificationSummary), source: "USAJOBS" }) }
  }
  return out;
}
(async () => {
  let prev = { jobs: [] }; try { prev = JSON.parse(fs.readFileSync("jobs.json", "utf8")) } catch (e) { }
  let jobs = prev.jobs.filter(j => j.source !== "sample"), got = 0;
  for (const [name, fn] of [["Adzuna", adzuna], ["USAJOBS", usajobs]]) {
    try { const r = await fn(); if (r === null) { console.log(name, "skipped (no keys set)"); continue } jobs = jobs.filter(j => j.source !== name).concat(r); got++; console.log(name, r.length, "listings") }
    catch (e) { console.log(name, "failed:", e.message, "- keeping its old data") }
  }
  if (!got) { console.log("No source updated; jobs.json left as is."); return }
  const seen = new Set();
  jobs = jobs.filter(j => { const k = j.source + j.id; if (seen.has(k) || !String(j.url).startsWith("https://")) return false; seen.add(k); return true })
    .map(j => ({ ...j, tags: tag(j.title + " " + j.summary) })).sort((a, b) => String(b.posted).localeCompare(String(a.posted))).slice(0, cfg.maxJobs || 300);
  fs.writeFileSync("jobs.json", JSON.stringify({ updated: new Date().toISOString(), jobs }, null, 1)); console.log("Saved", jobs.length, "jobs");
})();
