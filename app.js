import { cfg } from "./firebase-config.js";
const REPO = "YOUR-USERNAME/YOUR-REPO"; // set after creating your GitHub repo
const B = "https://www.gstatic.com/firebasejs/10.12.2/";
const $ = i => document.getElementById(i);
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const ok = u => typeof u === "string" && u.startsWith("https://");
const on = !!(cfg && cfg.apiKey && !/^YOUR/.test(cfg.apiKey));
let PRJ = null, courses = [], user = null, mine = {}, revs = {}, F = null, view = "browse", cost = "all", q = "", cat = "All", open = {}, msg = "";
const stars = n => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
const rs = c => { const L = revs[c.id] || []; return L.length ? { n: L.length, m: L.reduce((s, r) => s + r.rating, 0) / L.length } : null };
const ERR = { "invalid-credential": "Email or password is incorrect.", "email-already-in-use": "An account with that email already exists. Sign in instead.", "weak-password": "Use at least 6 characters.", "invalid-email": "Enter a valid email address.", "unauthorized-domain": "This site’s address isn’t authorized in Firebase yet (see FIREBASE_SETUP.md)." };
const fail = e => { const k = String(e.code || "").replace("auth/", ""); if (k !== "popup-closed-by-user") msg = ERR[k] || "Something went wrong: " + (e.message || k); render() };

async function init() {
  try { courses = await (await fetch("courses.json")).json() } catch (e) { msg = "Couldn’t load courses.json. Open the site through Live Server or GitHub Pages."; }
  try { PRJ = await (await fetch("projects.json")).json() } catch (e) { }
  render();
  if (!on) return;
  const [a, au, fs] = await Promise.all(["app", "auth", "firestore"].map(m => import(B + "firebase-" + m + ".js")));
  const app = a.initializeApp(cfg); F = { au, fs, auth: au.getAuth(app), db: fs.getFirestore(app) };
  loadRevs();
  au.onAuthStateChanged(F.auth, async u => { user = u; mine = {}; if (u) await loadMine(); render() });
}
async function loadMine() { try { const s = await F.fs.getDocs(F.fs.collection(F.db, "users", user.uid, "programs")); s.forEach(d => mine[d.id] = d.data()) } catch (e) { msg = "Couldn’t load your library: " + e.message } }
async function loadRevs() { try { const { getDocs, collection, query, limit } = F.fs; const s = await getDocs(query(collection(F.db, "reviews"), limit(500))); revs = {}; s.forEach(d => { const r = d.data(); (revs[r.courseId] = revs[r.courseId] || []).push(r) }); render() } catch (e) { msg = "Couldn’t load reviews: " + e.message; render() } }
async function put(id, p) { try { await F.fs.setDoc(F.fs.doc(F.db, "users", user.uid, "programs", id), p, { merge: true }); mine[id] = Object.assign(mine[id] || {}, p) } catch (e) { msg = "Couldn’t save: " + e.message } render() }
async function postRev(id, rating, comment) { try { const name = (user.displayName || user.email.split("@")[0]).slice(0, 60); await F.fs.setDoc(F.fs.doc(F.db, "reviews", id + "_" + user.uid), { courseId: id, uid: user.uid, name, rating: +rating, comment, updated: Date.now() }); msg = "Review saved."; await loadRevs() } catch (e) { msg = "Couldn’t save review: " + e.message; render() } }
async function delRev(id) { try { await F.fs.deleteDoc(F.fs.doc(F.db, "reviews", id + "_" + user.uid)); await loadRevs() } catch (e) { msg = "Couldn’t delete: " + e.message; render() } }
function need() { if (!on) { msg = "Accounts aren’t set up yet. Follow FIREBASE_SETUP.md first."; render(); return true } if (!user) { msg = "Sign in or create an account first."; location.hash = "account"; render(); return true } return false }

function panel(c) {
  const p = mk("div", "rev"), L = revs[c.id] || [], own = user && L.find(r => r.uid === user.uid);
  if (!L.length) p.appendChild(mk("p", "note", "No reviews yet."));
  L.forEach(r => { const d = mk("div", "r"); d.appendChild(mk("b", null, r.name + " " + stars(r.rating))); if (r.comment) d.appendChild(mk("div", null, r.comment)); if (user && r.uid === user.uid) { const x = mk("button", "lnk", "Delete my review"); x.onclick = () => delRev(c.id); d.appendChild(x) } p.appendChild(d) });
  if (!user) { p.appendChild(mk("p", "note", on ? "Sign in to rate this program." : "Reviews turn on once accounts are set up.")); return p }
  const sel = mk("select"); sel.setAttribute("aria-label", "Rating"); [5, 4, 3, 2, 1].forEach(n => { const o = mk("option", null, n + " – " + stars(n)); o.value = n; sel.appendChild(o) }); if (own) sel.value = own.rating;
  const ta = mk("textarea"); ta.maxLength = 1000; ta.rows = 3; ta.placeholder = "Comment (optional)"; ta.setAttribute("aria-label", "Comment"); if (own) ta.value = own.comment || "";
  const b = mk("button", "btn", own ? "Update review" : "Post review"); b.onclick = () => postRev(c.id, sel.value, ta.value.trim());
  [sel, ta, b].forEach(e => { e.style.marginTop = "8px"; p.appendChild(e) }); return p;
}
function card(c) {
  const m = mine[c.id] || {}, d = mk("div", "card" + (c.paid ? " paid" : "")), h = mk("h3", null, c.title);
  h.appendChild(mk("span", "pill " + (c.paid ? "p" : "f"), c.paid ? "Paid" : "Free")); if (m.completed) h.appendChild(mk("span", "pill f", "Completed"));
  d.appendChild(h); d.appendChild(mk("div", "meta", [c.provider, c.details, c.category].filter(Boolean).join(" • ")));
  if (c.costNote) d.appendChild(mk("div", "meta", c.costNote));
  const r = rs(c); d.appendChild(mk("div", "meta", r ? stars(r.m) + " " + r.m.toFixed(1) + " (" + r.n + ")" : "No ratings yet"));
  const a = mk("div", "acts");
  if (ok(c.link)) { const l = mk("a", null, "Open course"); l.href = c.link; l.target = "_blank"; l.rel = "noopener" + (c.paid ? " sponsored" : ""); a.appendChild(l) }
  if (ok(c.altLink)) { const l = mk("a", null, "Alternate link"); l.href = c.altLink; l.target = "_blank"; l.rel = "noopener"; a.appendChild(l) }
  const cp = mk("button", null, "Copy resume line"); cp.onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(c.resumeLine); cp.textContent = "Copied" };
  const sv = mk("button", null, m.saved ? "Remove from library" : "Add to library"); sv.onclick = () => m.saved ? put(c.id, { saved: false, completed: false, completedAt: null }) : (need() || put(c.id, { saved: true, savedAt: Date.now() }));
  const rv = mk("button", null, open[c.id] ? "Hide reviews" : "Rate & review"); rv.onclick = () => { open[c.id] = !open[c.id]; render() };
  [cp, sv, rv].forEach(x => a.appendChild(x)); d.appendChild(a); if (open[c.id]) d.appendChild(panel(c)); return d;
}
function browse(a) {
  const fr = courses.filter(c => !c.paid), pd = courses.filter(c => c.paid);
  const qi = mk("input"); qi.type = "search"; qi.placeholder = "Search bar"; qi.value = q; qi.setAttribute("aria-label", "Search courses or providers");
  qi.oninput = () => { q = qi.value.toLowerCase(); render(); const n = $("app").querySelector("input[type=search]"); n.focus(); n.setSelectionRange(99, 99) };
  const row = mk("div", "dd"), cs = mk("select"), ps = mk("select"); cs.setAttribute("aria-label", "Major"); ps.setAttribute("aria-label", "Price");
  [["All", "Major"]].concat([...new Set(courses.map(c => c.category))].map(c => [c, c])).forEach(([v, t]) => { const o = mk("option", null, t); o.value = v; cs.appendChild(o) });
  [["all", "Price"], ["free", "Free"], ["paid", "Paid"]].forEach(([v, t]) => { const o = mk("option", null, t); o.value = v; ps.appendChild(o) });
  cs.value = cat; ps.value = cost; cs.onchange = () => { cat = cs.value; render() }; ps.onchange = () => { cost = ps.value; render() };
  row.appendChild(cs); row.appendChild(ps); a.appendChild(qi); a.appendChild(row);
  a.appendChild(mk("p", "note", "Free: costs nothing to take (some providers charge only for an optional verified certificate). Paid: needs an exam or enrollment fee."));
  const f = c => (cat === "All" || c.category === cat) && (!q || (c.title + " " + c.provider).toLowerCase().includes(q));
  [["free", "Free programs", fr], ["paid", "Paid programs", pd]].forEach(([t, h, L]) => { if (cost !== "all" && cost !== t) return; a.appendChild(mk("h2", null, h)); const v = L.filter(f); if (!v.length) a.appendChild(mk("p", "note", "Nothing matches.")); v.forEach(c => a.appendChild(card(c))) });
}
async function loadHtml(a, url, fallback, tab) {
  const d = mk("div", "box"); a.appendChild(d);
  try { const r = await fetch(url); if (!r.ok) throw 0; const t = await r.text(); if (view !== tab) return; d.innerHTML = t } catch (e) { d.textContent = fallback }
}
function about(a) { a.appendChild(mk("h2", null, "About us")); loadHtml(a, "content/about.html", "About text coming soon.", "about") }
function projectsView(a) {
  a.appendChild(mk("h2", null, "Projects")); a.appendChild(mk("p", "note", "Starter ideas. Each lists the certificates that prepare you for it. Complete them to unlock the project."));
  (PRJ || []).forEach(p => {
    const need = p.requires.map(id => courses.find(c => c.id === id)).filter(Boolean), miss = need.filter(c => !(mine[c.id] || {}).completed);
    const ready = user && !miss.length, pm = mine["proj_" + p.id] || {}, d = mk("div", "card"), h = mk("h3", null, p.title);
    h.appendChild(mk("span", "pill " + (pm.projectDone || ready ? "f" : "p"), pm.projectDone ? "Completed" : ready ? "Ready to start" : user ? miss.length + " to go" : "Requirements"));
    d.appendChild(h); d.appendChild(mk("div", "meta", p.summary));
    need.forEach(c => d.appendChild(mk("div", "meta", ((mine[c.id] || {}).completed ? "✓ " : "○ ") + c.title + (c.paid ? " (paid)" : ""))));
    if (ready) { const b = mk("button", "btn alt", pm.projectDone ? "Mark as not done" : "Mark project completed"); b.style.marginTop = "8px"; b.onclick = () => put("proj_" + p.id, { projectDone: !pm.projectDone, projectDoneAt: pm.projectDone ? null : Date.now() }); d.appendChild(b) }
    else if (!user) d.appendChild(mk("div", "note", "Sign in to see your progress toward this project."));
    a.appendChild(d)
  });
}
function jobs(a) {
  a.appendChild(mk("h2", null, "Jobs & internships")); const b = mk("div", "box");
  b.appendChild(mk("p", null, "Coming next: job and internship matches based on your completed certificates and your resume."));
  const n = courses.filter(c => (mine[c.id] || {}).completed).length; b.appendChild(mk("p", "note", user ? "Certificates completed so far: " + n : "Sign in so your completed certificates can be used.")); a.appendChild(b)
}
function support(a) {
  a.appendChild(mk("h2", null, "Support")); const f = mk("div", "box"); f.appendChild(mk("h3", null, "Ask a question or leave a comment"));
  if (!user) f.appendChild(mk("p", "note", on ? "Sign in to send a message." : "Messages turn on once accounts are set up."));
  else {
    const sel = mk("select"); ["Question", "Comment", "Report a broken link", "Suggest a course"].forEach(t => { const o = mk("option", null, t); o.value = t; sel.appendChild(o) });
    const ta = mk("textarea"); ta.rows = 4; ta.maxLength = 2000; ta.placeholder = "Your message"; ta.setAttribute("aria-label", "Message"); const b = mk("button", "btn", "Send");
    [sel, ta, b].forEach(e => { e.style.marginTop = "8px"; f.appendChild(e) });
    b.onclick = async () => { const t = ta.value.trim(); if (!t) { msg = "Write a message first."; render(); return } try { await F.fs.addDoc(F.fs.collection(F.db, "support"), { uid: user.uid, name: (user.displayName || user.email.split("@")[0]).slice(0, 60), type: sel.value, text: t, created: Date.now() }); msg = "Thanks! Your message was sent." } catch (e) { msg = "Couldn’t send: " + e.message } render() }
  }
  a.appendChild(f); a.appendChild(mk("h2", null, "Site updates")); loadHtml(a, "content/updates.html", "No updates yet.", "support");
}
function library(a) {
  a.appendChild(mk("h2", null, "My library"));
  if (!user) { a.appendChild(mk("p", "note", "Sign in to save programs and build your library.")); const b = mk("button", "btn", "Sign in"); b.onclick = () => { location.hash = "account" }; a.appendChild(b); return }
  const L = courses.filter(c => (mine[c.id] || {}).saved); if (!L.length) a.appendChild(mk("p", "note", "Nothing saved yet. Use “Add to library” on any program in Browse.")); L.forEach(c => a.appendChild(card(c)));
}
function photoBox(a) {
  const pr = mine.profile || {}, bx = mk("div", "box"); bx.appendChild(mk("h3", null, "Profile picture"));
  const row = mk("div", "item"); row.style.borderBottom = "0";
  const sh = "width:96px;height:96px;border-radius:50%;border:2px solid #111;flex:none;";
  if (typeof pr.photo === "string" && pr.photo.startsWith("data:image/")) { const im = mk("img"); im.alt = "Your profile picture"; im.src = pr.photo; im.style.cssText = sh + "object-fit:cover"; row.appendChild(im) }
  else { const ph = mk("div", null, (user.displayName || user.email || "?").charAt(0).toUpperCase()); ph.style.cssText = sh + "background:#ddd;display:flex;align-items:center;justify-content:center;font-size:2rem"; row.appendChild(ph) }
  const side = mk("div"); side.style.flex = "1"; const fi = mk("input"); fi.type = "file"; fi.accept = "image/*"; fi.setAttribute("aria-label", "Choose a profile picture"); side.appendChild(fi);
  fi.onchange = () => {
    const f = fi.files[0]; if (!f) return; if (!f.type.startsWith("image/")) { msg = "Choose an image file."; render(); return }
    const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { const s = Math.min(i.width, i.height), c = document.createElement("canvas"); c.width = c.height = 200; c.getContext("2d").drawImage(i, (i.width - s) / 2, (i.height - s) / 2, s, s, 0, 0, 200, 200); URL.revokeObjectURL(u); put("profile", { photo: c.toDataURL("image/jpeg", .82) }) };
    i.onerror = () => { msg = "Couldn’t read that image."; render() }; i.src = u
  };
  if (pr.photo) { const x = mk("button", "lnk", "Remove photo"); x.style.marginTop = "8px"; x.onclick = () => put("profile", { photo: null }); side.appendChild(x) }
  row.appendChild(side); bx.appendChild(row); a.appendChild(bx);
}
function resumeBox(a) {
  const r = mine.resume || {}, bx = mk("div", "box"); bx.appendChild(mk("h3", null, "Resume"));
  bx.appendChild(mk("p", "note", "PDF, DOC or DOCX, up to 600 KB. Only your account can open it through this site."));
  if (typeof r.data === "string" && r.data.startsWith("data:")) {
    const l = mk("a", null, (r.name || "resume") + " (" + Math.max(1, Math.round((r.size || 0) / 1024)) + " KB)"); l.href = r.data; l.download = r.name || "resume"; bx.appendChild(l);
    const x = mk("button", "lnk", "Remove resume"); x.style.marginLeft = "14px"; x.onclick = () => put("resume", { data: null, name: null, size: null }); bx.appendChild(x)
  } else bx.appendChild(mk("p", "note", "No resume uploaded yet."));
  const fi = mk("input"); fi.type = "file"; fi.accept = ".pdf,.doc,.docx,application/pdf"; fi.setAttribute("aria-label", "Choose a resume file"); fi.style.marginTop = "10px";
  fi.onchange = () => { const f = fi.files[0]; if (!f) return; if (f.size > 600 * 1024) { msg = "That file is too large (limit 600 KB). Try exporting a smaller PDF."; render(); return } const rd = new FileReader(); rd.onload = () => put("resume", { name: f.name.slice(0, 100), size: f.size, data: rd.result, updated: Date.now() }); rd.readAsDataURL(f) };
  bx.appendChild(fi); a.appendChild(bx);
}
function account(a) {
  if (user) {
    a.appendChild(mk("h2", null, user.displayName || "Your account")); a.appendChild(mk("p", "note", user.email || "")); const ni = mk("input"); ni.value = user.displayName || ""; ni.placeholder = "Display name"; ni.maxLength = 40; ni.setAttribute("aria-label", "Display name"); const nb = mk("button", "btn alt", "Save name"); nb.style.marginTop = "8px";
    nb.onclick = () => F.au.updateProfile(user, { displayName: ni.value.trim() }).then(() => { msg = "Name saved."; render() }).catch(fail); a.appendChild(ni); a.appendChild(nb); photoBox(a); resumeBox(a);
    const L = courses.filter(c => (mine[c.id] || {}).saved), n = L.filter(c => mine[c.id].completed).length;
    a.appendChild(mk("p", null, n + " of " + L.length + " saved programs completed.")); a.appendChild(mk("h2", null, "Mark programs you’ve completed"));
    if (!L.length) a.appendChild(mk("p", "note", "Add programs to your library first."));
    L.forEach(c => { const m = mine[c.id], d = mk("label", "item"), cb = mk("input"); cb.type = "checkbox"; cb.checked = !!m.completed; cb.onchange = () => put(c.id, { completed: cb.checked, completedAt: cb.checked ? Date.now() : null });
      const t = mk("span", null, c.title + (m.completed && m.completedAt ? " – completed " + new Date(m.completedAt).toLocaleDateString() : "")); d.appendChild(cb); d.appendChild(t); a.appendChild(d) });
    a.appendChild(mk("h2", null, "Completed projects")); const dp = (PRJ || []).filter(p => (mine["proj_" + p.id] || {}).projectDone); if (!dp.length) a.appendChild(mk("p", "note", "None yet. See the Projects tab.")); dp.forEach(p => a.appendChild(mk("div", "item", p.title)));
    const o = mk("button", "btn alt", "Sign out"); o.style.marginTop = "16px"; o.onclick = () => F.au.signOut(F.auth); a.appendChild(o); return;
  }
  const bx = mk("div", "box"); bx.appendChild(mk("h2", null, "Sign in or create an account")); a.appendChild(bx);
  if (!on) { bx.appendChild(mk("p", "note", "Accounts aren’t set up yet. Follow FIREBASE_SETUP.md, then reload.")); return }
  const inp = (t, p) => { const i = mk("input"); i.type = t; i.placeholder = p; i.setAttribute("aria-label", p); i.style.marginTop = "8px"; bx.appendChild(i); return i };
  const nm = inp("text", "Name (new accounts)"), em = inp("email", "Email"), pw = inp("password", "Password");
  const btn = (t, cl, fn) => { const b = mk("button", "btn " + cl, t); b.style.margin = "10px 8px 0 0"; b.onclick = fn; bx.appendChild(b) };
  btn("Sign in", "", () => F.au.signInWithEmailAndPassword(F.auth, em.value.trim(), pw.value).catch(fail));
  btn("Create account", "alt", () => F.au.createUserWithEmailAndPassword(F.auth, em.value.trim(), pw.value).then(c => nm.value.trim() ? F.au.updateProfile(c.user, { displayName: nm.value.trim() }).then(render) : 0).catch(fail));
  btn("Continue with Google", "alt", () => F.au.signInWithPopup(F.auth, new F.au.GoogleAuthProvider()).catch(fail));
  const rp = mk("button", "lnk", "Forgot password?"); rp.style.display = "block"; rp.style.marginTop = "12px"; rp.onclick = () => em.value ? F.au.sendPasswordResetEmail(F.auth, em.value.trim()).then(() => { msg = "Password reset email sent."; render() }).catch(fail) : (msg = "Enter your email first.", render()); bx.appendChild(rp);
}
const TABS = [["browse", "Home"], ["about", "About us"], ["library", "Library"], ["projects", "Projects"], ["jobs", "Jobs"], ["support", "Support"], ["account", "Account"], ["login", "Login / Sign Up"]];
function render() {
  view = location.hash.slice(1) || "browse"; if (!TABS.some(t => t[0] === view)) view = "browse";
  if (view === "login" && user) { location.hash = "account"; return }
  const n = $("nav"); n.textContent = "";
  TABS.forEach(([v, t]) => {
    const out = v === "login" && user, b = mk("button", "tab" + (view === v ? " on" : ""), out ? "Sign out" : t);
    b.onclick = () => { msg = ""; if (out) F.au.signOut(F.auth).then(() => { msg = "You’re signed out."; location.hash = ""; render() }).catch(e => { msg = "Couldn’t sign out: " + e.message; render() }); else location.hash = v === "browse" ? "" : v };
    n.appendChild(b)
  });
  $("who").textContent = user ? "Signed in as " + (user.displayName || user.email) : ""; $("msg").textContent = msg;
  const a = $("app"); a.textContent = ""; ({ browse, about, library, projects: projectsView, jobs, support, account, login: account }[view])(a);
}
window.addEventListener("hashchange", render); init();
