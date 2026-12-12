// Adds starter projects for new free courses, and harder "Level N" versions of existing projects.
// Rule-based (no AI). Generated projects are flagged "auto": true so the site labels them "Auto-suggested".
const fs = require("fs");
const courses = JSON.parse(fs.readFileSync("courses.json", "utf8"));
const projects = JSON.parse(fs.readFileSync("projects.json", "utf8"));
const MAX_NEW = 6, MAX_HARDER = 3, MAX_LEVEL = 3;
const T = {
  "AI": ["AI mini-project", "Build a small demo that uses what you learned in {t}, then write up what worked and what didn't."],
  "Data": ["Data mini-project", "Pick a public dataset, answer one question with what you learned in {t}, and present the result with a chart."],
  "Programming": ["Coding mini-project", "Build a small working program or web page using what you learned in {t}, and publish the code."],
  "Engineering": ["Engineering mini-project", "Solve one real engineering problem using what you learned in {t}, and document your method and results."],
  "Business": ["Business mini-project", "Write a one-page analysis of a real company or deal using what you learned in {t}."],
  "Marketing": ["Marketing mini-project", "Plan a small campaign for a real or imaginary product using what you learned in {t}, with goals and a budget."],
  "Networking & Security": ["Security mini-project", "Audit a small setup, such as a home network, using what you learned in {t}, and write a plain-language checklist."],
  "Cloud": ["Cloud mini-project", "Design a simple cloud architecture for a small app using what you learned in {t}, and explain your choices."],
  "General": ["Learning mini-project", "Teach what you learned in {t} to someone else by writing a short guide with examples."]
};
const byId = Object.fromEntries(courses.map(c => [c.id, c])), free = courses.filter(c => !c.paid && !c.hidden), ids = new Set(projects.map(p => p.id));
const covered = new Set(projects.flatMap(p => p.requires)); let made = 0, harder = 0; const log = [];
for (const c of free) {
  if (made >= MAX_NEW) break; if (covered.has(c.id)) continue;
  const [h, s] = T[c.category] || T.General, id = "auto-" + c.id; if (ids.has(id)) continue;
  projects.push({ id, title: `${h}: ${c.title}`, summary: s.replace("{t}", c.title), requires: [c.id], level: 1, auto: true }); ids.add(id); covered.add(c.id); made++; log.push("NEW  " + id);
}
for (const p of [...projects]) {
  if (harder >= MAX_HARDER) break; const lvl = p.level || 1; if (lvl >= MAX_LEVEL || projects.some(q => q.base === p.id)) continue;
  const cat = (byId[p.requires[0]] || {}).category, extra = free.find(c => c.category === cat && !p.requires.includes(c.id)); if (!extra) continue;
  const root = p.id.replace(/-l\d$/, ""), id = `${root}-l${lvl + 1}`; if (ids.has(id)) continue;
  projects.push({ id, title: p.title.replace(/ \(Level \d\)$/, "") + ` (Level ${lvl + 1})`, summary: `Harder version. ${p.summary.replace(/^Harder version\. /, "").replace(/ Then extend it using .*$/, "")} Then extend it using ${extra.title}, and document your design choices.`, requires: [...p.requires, extra.id], level: lvl + 1, base: p.id, auto: true });
  ids.add(id); harder++; log.push("HARD " + id);
}
fs.writeFileSync("projects.json", JSON.stringify(projects, null, 1)); console.log(log.join("\n") || "No changes."); console.log("Projects now:", projects.length);
