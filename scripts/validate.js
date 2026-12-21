// Fails (exit 1) if courses.json or projects.json has mistakes, so a broken file can't go live unnoticed.
const fs = require("fs"); const errs = [];
let C, P; try { C = JSON.parse(fs.readFileSync("courses.json", "utf8")); P = JSON.parse(fs.readFileSync("projects.json", "utf8")) } catch (e) { console.log("Could not read a JSON file:", e.message); process.exit(1) }
const CATS = ["AI", "Engineering", "Programming", "Business", "Marketing", "Data", "Networking & Security", "Cloud", "General"], ids = new Set();
for (const c of C) {
  for (const k of ["id", "title", "provider", "category", "link"]) if (!c[k]) errs.push(`${c.id || "?"}: missing ${k}`);
  if (ids.has(c.id)) errs.push("duplicate course id " + c.id); ids.add(c.id);
  if (!String(c.link).startsWith("https://")) errs.push(`${c.id}: link must start with https://`);
  if (c.altLink && !c.altLink.startsWith("https://")) errs.push(`${c.id}: altLink must start with https://`);
  if (!CATS.includes(c.category)) errs.push(`${c.id}: unknown category "${c.category}"`);
  if (typeof c.paid !== "boolean") errs.push(`${c.id}: paid must be true or false`);
}
const pids = new Set();
for (const p of P) {
  if (!p.id || !p.title || !Array.isArray(p.requires) || !p.requires.length) errs.push(`project ${p.id || "?"}: needs id, title and requires`);
  if (pids.has(p.id)) errs.push("duplicate project id " + p.id); pids.add(p.id);
  for (const r of p.requires || []) if (!ids.has(r)) errs.push(`project ${p.id}: requires unknown course ${r}`);
  if (p.resources !== undefined && !Array.isArray(p.resources)) errs.push(`project ${p.id}: resources must be an array`);
  for (const resource of Array.isArray(p.resources) ? p.resources : []) {
    if (!resource || typeof resource.title !== "string" || !resource.title || typeof resource.channel !== "string" || !resource.channel) errs.push(`project ${p.id}: each resource needs a title and channel`);
    if (!resource || !/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(resource.url || "")) errs.push(`project ${p.id}: resource URL must be a canonical YouTube watch link`);
  }
}
console.log(errs.length ? errs.join("\n") : `OK: ${C.length} courses, ${P.length} projects`); process.exit(errs.length ? 1 : 0);
