import { cfg, APP_CHECK_SITE_KEY } from "./firebase-config.js";
import { assertContentAllowed } from "./content-moderation.js";
import { getResumeMatches } from "./resume-matching.js";
import { PORTFOLIO_STORAGE_URL } from "./portfolio-storage-config.js";
import { LANGUAGES, translate } from "./i18n.js";
const REPO = "YOUR-USERNAME/YOUR-REPO"; // set after creating your GitHub repo
const B = "https://www.gstatic.com/firebasejs/13.5.1/";
const $ = i => document.getElementById(i);
let UI_LANGUAGE = "en";
const ORIGINAL_TEXT_NODES = new WeakMap(), ORIGINAL_ATTRIBUTES = new WeakMap();
let LOCALIZATION_OBSERVER = null;
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
function localizeDocument() {
  if (document.documentElement.lang !== UI_LANGUAGE) document.documentElement.lang = UI_LANGUAGE;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!ORIGINAL_TEXT_NODES.has(node)) ORIGINAL_TEXT_NODES.set(node, node.nodeValue);
    const original = ORIGINAL_TEXT_NODES.get(node), leading = original.match(/^\s*/)[0], trailing = original.match(/\s*$/)[0];
    if (!original.trim()) continue;
    const text = original.slice(leading.length, original.length - trailing.length);
    const localized = leading + translate(text, UI_LANGUAGE) + trailing;
    if (node.nodeValue !== localized) node.nodeValue = localized;
  }
  document.querySelectorAll("[placeholder], [aria-label], [title]").forEach(element => {
    let originals = ORIGINAL_ATTRIBUTES.get(element);
    if (!originals) { originals = {}; ORIGINAL_ATTRIBUTES.set(element, originals) }
    ["placeholder", "aria-label", "title"].forEach(name => {
      if (!element.hasAttribute(name)) return;
      if (!Object.prototype.hasOwnProperty.call(originals, name)) originals[name] = element.getAttribute(name);
      const localized = translate(originals[name], UI_LANGUAGE);
      if (element.getAttribute(name) !== localized) element.setAttribute(name, localized);
    });
  });
  if (!LOCALIZATION_OBSERVER) {
    LOCALIZATION_OBSERVER = new MutationObserver(() => localizeDocument());
    LOCALIZATION_OBSERVER.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"] });
  }
}
const ok = u => typeof u === "string" && u.startsWith("https://");
const isYouTubeVideo = u => typeof u === "string" && /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(u);
const on = !!(cfg && cfg.apiKey && !/^YOUR/.test(cfg.apiKey));
const ADMIN_EMAIL = "h3.tech.inc@gmail.com";
const PER = 15; let pageHome = 1, pageLib = 1, REVLOADED = {}, PRLOADED = false, POSTSLOADED = false, POSTS_CURSOR = null, POSTS_HAS_MORE = true, POSTS_LOADING = false, POSTS_REFRESH_AFTER_LOAD = false, POSTS_ERROR = "", PORTFOLIO_PROFILE_ROUTE = "", PORTFOLIO_PROFILE_STATE = null, PORTFOLIO_COMMENTS = {}, PORTFOLIO_COMMENT_OPEN = {}, portfolioDraft = null, portfolioForm = null, ADMIN_ROLE = "", ADMIN_ACCESS_LOADED = false, ADMIN_ACCESS_ERROR = "", ADMIN_ROLES_ERROR = "", ADMIN_REPORTS_ERROR = "", ADMIN_ROLES_LOADING = false, ADMIN_REPORTS_LOADING = false, SITE_SETTINGS = null, SITE_SETTINGS_LOADED = false, SITE_SETTINGS_ERROR = "", SITE_UPDATES = [], SITE_UPDATES_LOADED = false, SITE_UPDATES_ERROR = "", ADMIN_ASSIGNED_ROLES = null, ADMIN_REPORTS = null, ADMIN_EDITING_UPDATE = null, sortBy = "default", RES = null, RESLOADED = false, PR = {}, POSTS = [], JOBS = null, PRJ = null, courses = [], user = null, mine = {}, revs = {}, F = null, view = "browse", cost = "all", q = "", cat = "All", open = {}, msg = "";
let PORTFOLIO_LIKES = {};
const PORTFOLIO_OBJECT_URLS = new Set();
let PORTFOLIO_INSTRUCTIONS_OPEN = {};
const stars = n => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
const rs = c => { const L = revs[c.id] || []; return L.length ? { n: L.length, m: L.reduce((s, r) => s + r.rating, 0) / L.length } : null };
const ERR = { "invalid-credential": "Email or password is incorrect.", "email-already-in-use": "An account with that email already exists. Sign in instead.", "weak-password": "Use at least 6 characters.", "invalid-email": "Enter a valid email address.", "unauthorized-domain": "This site’s address isn’t authorized in Firebase yet (see FIREBASE_SETUP.md).", "operation-not-allowed": "This sign-in method is disabled in Firebase Authentication. Enable it under Sign-in method.", "popup-blocked": "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.", "popup-closed-by-user": "The Google sign-in window closed before sign-in completed. Check the Firebase provider and authorized domain, then try again." };
const fail = e => { const k = String(e.code || "").replace("auth/", ""); msg = ERR[k] || "Something went wrong: " + (e.message || k); render() };
const POLICY_VERSION = "2026-12-21";
const COOKIE_CONSENT_KEY = "h3-cookie-consent-v1";
const POLICY_DOCS = [
  { id: "privacy", title: "Privacy Policy", path: "content/privacy.html" },
  { id: "cookies", title: "Cookie Policy", path: "content/cookies.html" },
  { id: "terms", title: "Terms and Conditions", path: "content/terms.html" }
];
let policyInertElements = [], policyGateUid = null, COOKIE_CONSENT = null, COOKIE_CUSTOMIZING = false;
let RELEASE_NOTES = [], RELEASE_NOTES_LOADED = false, RELEASE_NOTES_ERROR = "";
let UPDATE_HISTORY_PAGE = 1, UPDATE_HISTORY_OPEN = false, UPDATE_SEARCH = "";
let RESUME_MATCH_KEY = "", RESUME_MATCHING_FOR = "", RESUME_MATCHES = [], RESUME_MATCH_ERROR = "";
let RESUME_MATCH_FILTER = "all";
let SUPPORT_INBOX = null, SUPPORT_INBOX_LOADING = false, SUPPORT_INBOX_ERROR = "";
let MY_SUPPORT_MESSAGES = null, MY_SUPPORT_LOADING = false, MY_SUPPORT_ERROR = "";
let SUPPORT_CATEGORY_FILTER = "all", SUPPORT_RESPONSE_FILTER = "all";
const SUPPORT_CATEGORIES = ["Beta feedback", "Question", "Comment", "Report a broken link", "Suggest a course"];
let JOBS_SEARCH = "", INTERNSHIPS_SEARCH = "", INTERNSHIP_TYPE_FILTER = "internships", PROJECTS_SEARCH = "", PROJECT_SUGGESTION_FILTER = "all";
let JOBS_SUGGESTION_FILTER = "all", INTERNSHIPS_SUGGESTION_FILTER = "all";
let PROJECTS_PAGE = 1, JOBS_PAGE = 1, INTERNSHIPS_PAGE = 1, POSTS_PAGE = 1, PORTFOLIO_PROFILE_PAGE = 1, ACCOUNT_PROGRAM_PAGE = 1, ACCOUNT_PROJECT_PAGE = 1;
let MY_SUPPORT_PAGE = 1, MY_SUPPORT_OPEN = false, SUPPORT_INBOX_PAGE = 1, ADMIN_SITE_UPDATES_PAGE = 1, ADMIN_ROLES_PAGE = 1, ADMIN_REPORTS_PAGE = 1;
let REVIEW_PAGES = {}, PORTFOLIO_COMMENT_PAGES = {};
let PORTFOLIO_CREATE_MODE = false;

function hasCurrentPolicyConsent() {
  const consent = mine.profile && mine.profile.policyConsent;
  return !!(consent && consent.version === POLICY_VERSION && POLICY_DOCS.every(policy => consent.policies && consent.policies[policy.id] === true));
}
function closePolicyGate() {
  const overlay = $("policyGate"); if (overlay) overlay.remove();
  policyInertElements.forEach(({ element, wasInert }) => { element.inert = wasInert });
  policyInertElements = []; policyGateUid = null; document.body.classList.remove("policy-required");
}
function showPolicyGate() {
  if ($("policyGate") && policyGateUid === user.uid) return;
  if ($("policyGate")) closePolicyGate();
  const overlay = mk("div", "policy-backdrop"), dialog = mk("section", "policy-dialog");
  overlay.id = "policyGate"; dialog.setAttribute("role", "dialog"); dialog.setAttribute("aria-modal", "true"); dialog.setAttribute("aria-labelledby", "policy-title");
  const title = mk("h2", null, "Please review and accept our policies"), intro = mk("p", null, "You must agree to all three policies before continuing to use your account.");
  title.id = "policy-title"; dialog.appendChild(title); dialog.appendChild(intro);
  const documents = mk("div", "policy-documents"), checks = [], status = mk("p", "policy-status");
  status.setAttribute("role", "status"); dialog.appendChild(documents);
  POLICY_DOCS.forEach(policy => {
    const section = mk("details", "policy-document"), summary = mk("summary", null, policy.title), content = mk("div", "policy-document-content", "Loading policy…");
    section.open = true; section.appendChild(summary); section.appendChild(content); documents.appendChild(section);
    const label = mk("label", "policy-check"), checkbox = mk("input"), text = mk("span", null, "I have read and agree to the " + policy.title + ".");
    checkbox.type = "checkbox"; label.appendChild(checkbox); label.appendChild(text); dialog.appendChild(label); checks.push(checkbox);
  });
  const accept = mk("button", "btn", "Agree and continue"); accept.type = "button"; accept.disabled = true;
  let loadedPolicies = 0, failedPolicies = false;
  const updateAccept = () => { accept.disabled = failedPolicies || loadedPolicies !== POLICY_DOCS.length || checks.some(checkbox => !checkbox.checked) };
  checks.forEach(checkbox => checkbox.addEventListener("change", updateAccept));
  POLICY_DOCS.forEach((policy, index) => {
    const content = documents.querySelectorAll(".policy-document-content")[index];
    fetch(policy.path).then(response => {
      if (!response.ok) throw new Error("Could not load " + policy.title + ".");
      return response.text();
    }).then(html => { content.innerHTML = html; loadedPolicies++; updateAccept() }).catch(error => {
      failedPolicies = true; content.textContent = error.message; status.textContent = "A policy could not be loaded. Check your connection and reload before accepting."; updateAccept();
    });
  });
  accept.onclick = async () => {
    if (accept.disabled || !user) return;
    accept.disabled = true; status.textContent = "Saving your agreement…";
    const policyConsent = { version: POLICY_VERSION, acceptedAt: Date.now(), policies: { privacy: true, cookies: true, terms: true } };
    try {
      await F.fs.setDoc(F.fs.doc(F.db, "users", user.uid, "programs", "profile"), { policyConsent }, { merge: true });
      mine.profile = Object.assign(mine.profile || {}, { policyConsent }); render();
    } catch (error) {
      status.textContent = "Could not save your agreement: " + error.message; updateAccept();
    }
  };
  dialog.appendChild(status); dialog.appendChild(accept);
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); return }
    if (event.key !== "Tab") return;
    const focusable = Array.from(dialog.querySelectorAll("summary, input:not(:disabled), button:not(:disabled), a[href]"));
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  });
  overlay.appendChild(dialog);
  policyInertElements = Array.from(document.body.children).filter(element => element !== overlay).map(element => ({ element, wasInert: element.inert }));
  policyInertElements.forEach(({ element }) => { element.inert = true });
  policyGateUid = user.uid; document.body.classList.add("policy-required"); document.body.appendChild(overlay);
  dialog.querySelector("summary").focus();
}
function syncPolicyGate() {
  if (!user || hasCurrentPolicyConsent() || (SITE_SETTINGS && SITE_SETTINGS.maintenance && !canManageSite())) closePolicyGate();
  else showPolicyGate();
}

function readCookieConsent() {
  try {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!stored) return null;
    const consent = JSON.parse(stored);
    return consent && consent.version === 1 && typeof consent.preferences === "boolean" ? consent : null;
  } catch (error) {
    msg = "Couldn’t read cookie choices: " + error.message;
    return null;
  }
}
function saveCookieConsent(preferences) {
  const consent = { version: 1, essential: true, preferences: !!preferences, analytics: false, marketing: false, savedAt: Date.now() };
  try {
    if (preferences) localStorage.setItem("theme", document.documentElement.dataset.theme === "blueprint" ? "blueprint" : "light");
    else localStorage.removeItem("theme");
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
    COOKIE_CONSENT = consent; COOKIE_CUSTOMIZING = false; msg = "";
    applyTheme(preferences ? document.documentElement.dataset.theme : "light", false);
    render();
  } catch (error) {
    msg = "Couldn’t save cookie choices: " + error.message; render();
  }
}
function renderCookieNotice() {
  const notice = $("cookieNotice"); if (!notice) return;
  notice.textContent = "";
  if (COOKIE_CONSENT && !COOKIE_CUSTOMIZING) { notice.hidden = true; return }
  notice.hidden = false;
  notice.appendChild(mk("h2", null, COOKIE_CUSTOMIZING ? "Cookie settings" : "Your cookie choices"));
  const description = mk("p", null, "Essential storage supports sign-in, security, and your cookie choice. Optional preference storage remembers your theme. We don’t use analytics or marketing cookies.");
  notice.appendChild(description);
  const policyLink = mk("a", null, "Read the Cookie Policy"); policyLink.href = "#cookies"; notice.appendChild(policyLink);
  const actions = mk("div", "cookie-actions");
  const button = (label, style, action) => { const element = mk("button", "btn " + style, label); element.type = "button"; element.onclick = action; actions.appendChild(element) };
  if (COOKIE_CUSTOMIZING) {
    const essential = mk("label", "cookie-category"), required = mk("input"), requiredText = mk("span", null, "Essential storage — always on");
    required.type = "checkbox"; required.checked = true; required.disabled = true; essential.appendChild(required); essential.appendChild(requiredText); notice.appendChild(essential);
    const preferences = mk("label", "cookie-category"), optional = mk("input"), optionalText = mk("span", null, "Preferences — remember my theme on this device");
    optional.type = "checkbox"; optional.checked = !!(COOKIE_CONSENT && COOKIE_CONSENT.preferences); preferences.appendChild(optional); preferences.appendChild(optionalText); notice.appendChild(preferences);
    button("Save choices", "", () => saveCookieConsent(optional.checked));
    button("Cancel", "alt", () => { COOKIE_CUSTOMIZING = false; renderCookieNotice() });
  } else {
    button("Accept preferences", "", () => saveCookieConsent(true));
    button("Reject optional", "alt", () => saveCookieConsent(false));
    button("Customize", "alt", () => { COOKIE_CUSTOMIZING = true; renderCookieNotice() });
  }
  notice.appendChild(actions);
}

async function init() {
  try { courses = (await (await fetch("courses.json")).json()).filter(c => !c.hidden) } catch (e) { msg = "Couldn’t load courses.json. Open the site through Live Server or GitHub Pages."; }
  try { PRJ = await (await fetch("projects.json")).json() } catch (e) { }
  try { JOBS = await (await fetch("jobs.json")).json() } catch (e) { }
  await loadReleaseNotes();
  render();
  if (!on) return;
  const [a, au, fs, st] = await Promise.all(["app", "auth", "firestore", "storage"].map(m => import(B + "firebase-" + m + ".js")));
  const app = a.initializeApp(cfg);
  if (APP_CHECK_SITE_KEY) {
    try {
      const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import(B + "firebase-app-check.js");
      initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
    } catch (error) {
      msg = "Couldn’t initialize Firebase App Check: " + error.message; render(); return;
    }
  }
  F = { au, fs, st, auth: au.getAuth(app), db: fs.getFirestore(app), storage: st.getStorage(app) };
  await Promise.all([loadSiteSettings(), loadAnnouncements()]);
  au.onAuthStateChanged(F.auth, async u => {
    user = u; mine = {}; UI_LANGUAGE = "en"; PORTFOLIO_LIKES = {}; RES = null; RESLOADED = false; RESUME_MATCH_KEY = ""; RESUME_MATCHING_FOR = ""; RESUME_MATCHES = []; RESUME_MATCH_ERROR = ""; RESUME_MATCH_FILTER = "all"; PROJECT_SUGGESTION_FILTER = "all"; JOBS_SUGGESTION_FILTER = "all"; INTERNSHIPS_SUGGESTION_FILTER = "all"; SUPPORT_INBOX = null; SUPPORT_INBOX_LOADING = false; SUPPORT_INBOX_ERROR = ""; MY_SUPPORT_MESSAGES = null; MY_SUPPORT_LOADING = false; MY_SUPPORT_ERROR = ""; MY_SUPPORT_PAGE = 1; MY_SUPPORT_OPEN = false; SUPPORT_INBOX_PAGE = 1; SUPPORT_CATEGORY_FILTER = "all"; SUPPORT_RESPONSE_FILTER = "all"; ADMIN_ROLE = ""; ADMIN_ACCESS_ERROR = ""; ADMIN_ACCESS_LOADED = !u; ADMIN_ASSIGNED_ROLES = null; ADMIN_REPORTS = null; ADMIN_ROLES_ERROR = ""; ADMIN_REPORTS_ERROR = "";
    render();
    if (u) { syncPolicyGate(); await loadAdminAccess(u); await Promise.all([loadMine(), syncUserDirectory(u)]) }
    render();
  });
}
function canManageSite() { return ADMIN_ROLE === "owner" || ADMIN_ROLE === "admin" }
function canModerateContent() { return canManageSite() || ADMIN_ROLE === "moderator" }
function canEditUpdates() { return canManageSite() || ADMIN_ROLE === "editor" }
function hasAdminPortalAccess() { return canModerateContent() || ADMIN_ROLE === "editor" }
async function loadAdminAccess(account) {
  ADMIN_ACCESS_ERROR = "";
  try {
    if (account.email === ADMIN_EMAIL) {
      if (!account.emailVerified) throw new Error("Verify this email address before using the owner portal.");
      ADMIN_ROLE = "owner"; return;
    }
    const snapshot = await F.fs.getDoc(F.fs.doc(F.db, "siteAdmins", account.uid));
    const role = snapshot.exists() ? snapshot.data().role : "";
    if (["admin", "moderator", "editor"].includes(role)) ADMIN_ROLE = role;
  } catch (error) {
    ADMIN_ACCESS_ERROR = "Couldn’t verify admin access: " + error.message;
  } finally { ADMIN_ACCESS_LOADED = true }
}
async function syncUserDirectory(account) {
  if (!account.email || (SITE_SETTINGS && SITE_SETTINGS.maintenance && !canManageSite())) return;
  try {
    await F.fs.setDoc(F.fs.doc(F.db, "userDirectory", account.uid), { email: account.email, updated: Date.now() }, { merge: true });
  } catch (error) { msg = "Couldn’t update your account directory entry: " + error.message }
}
async function loadSiteSettings() {
  try {
    const snapshot = await F.fs.getDoc(F.fs.doc(F.db, "siteSettings", "site"));
    SITE_SETTINGS = Object.assign({ maintenance: false, maintenanceMessage: "" }, snapshot.exists() ? snapshot.data() : {});
  } catch (error) { SITE_SETTINGS_ERROR = "Couldn’t check site availability: " + error.message }
  SITE_SETTINGS_LOADED = true;
}
async function loadAnnouncements() {
  try {
    const { collection, query, orderBy, getDocs } = F.fs;
    const snapshot = await getDocs(query(collection(F.db, "updates"), orderBy("created", "desc")));
    const updates = snapshot.docs.map(item => Object.assign({ id: item.id }, item.data()));
    let versionFloor = updates.length;
    updates.forEach(item => { if (Number.isInteger(item.version) && item.version > versionFloor) versionFloor = item.version });
    const usedVersions = new Set(updates.filter(item => Number.isInteger(item.version) && item.version > 0).map(item => item.version));
    SITE_UPDATES = updates.map(item => {
      if (!Number.isInteger(item.version) || item.version < 1) {
        while (usedVersions.has(versionFloor)) versionFloor--;
        item.version = versionFloor--;
        usedVersions.add(item.version);
      }
      return item;
    });
    SITE_UPDATES_ERROR = "";
  } catch (error) { SITE_UPDATES_ERROR = "Couldn’t load site updates: " + error.message }
  SITE_UPDATES_LOADED = true;
}
async function loadReleaseNotes() {
  try {
    const response = await fetch("release-notes.json");
    if (!response.ok) throw new Error("Couldn’t load release-notes.json.");
    const notes = await response.json();
    if (!Array.isArray(notes) || notes.some(item => !item || typeof item.version !== "string" || typeof item.title !== "string" || typeof item.body !== "string" || !Number.isFinite(Date.parse(item.publishedAt)))) {
      throw new Error("release-notes.json contains an invalid entry.");
    }
    RELEASE_NOTES = notes.map(item => {
      const published = Date.parse(item.publishedAt);
      return { id: "release-" + item.version, kind: "release", version: item.version, title: item.title, body: item.body, created: published, updated: published, name: "H3 Certified" };
    });
    RELEASE_NOTES_ERROR = "";
  } catch (error) {
    RELEASE_NOTES_ERROR = "Couldn’t load public release notes: " + error.message;
  }
  RELEASE_NOTES_LOADED = true;
}
function publicUpdateHistory() {
  return SITE_UPDATES.concat(RELEASE_NOTES).sort((left, right) => right.created - left.created);
}
function updateVersionLabel(item) { return item.kind === "release" ? "Release v" + item.version : "Update v" + item.version }
function nextUpdateVersion() { return SITE_UPDATES.reduce((highest, item) => Math.max(highest, Number.isInteger(item.version) ? item.version : 0), 0) + 1 }
function updateDateTime(timestamp) { return timestamp ? new Date(timestamp).toLocaleString(UI_LANGUAGE) : "Date unavailable" }
async function loadMine() {
  if (SITE_SETTINGS && SITE_SETTINGS.maintenance && !canManageSite()) return;
  const uid = user && user.uid;
  if (!uid) return;
  try {
    const s = await F.fs.getDocs(F.fs.collection(F.db, "users", uid, "programs"));
    if (!user || user.uid !== uid) return;
    s.forEach(d => mine[d.id] = d.data());
  } catch (e) {
    if (user && user.uid === uid) msg = "Couldn’t load your library: " + e.message;
  }
  if (!user || user.uid !== uid) return;
  const preferredLanguage = mine.profile && mine.profile.language;
  UI_LANGUAGE = LANGUAGES.some(language => language.code === preferredLanguage) ? preferredLanguage : "en";
}
async function loadCourseRevs(id) { try { const { getDocs, collection, query, where, limit } = F.fs; const q = await getDocs(query(collection(F.db, "reviews"), where("courseId", "==", id), limit(50))); revs[id] = []; q.forEach(d => revs[id].push(d.data())); REVLOADED[id] = true; render() } catch (e) { msg = "Couldn’t load reviews: " + e.message; render() } }
async function put(id, p) {
  try {
    assertContentAllowed(Object.entries(p).filter(([key]) => key !== "photo" && key !== "policyConsent").map(([, value]) => value));
    await F.fs.setDoc(F.fs.doc(F.db, "users", user.uid, "programs", id), p, { merge: true });
    mine[id] = Object.assign(mine[id] || {}, p);
    if (msg.startsWith("Couldn’t save:")) msg = "";
    render();
    return true;
  } catch (e) {
    msg = "Couldn’t save: " + e.message;
    const status = $("msg");
    if (status) status.textContent = msg;
    return false;
  }
}
async function postRev(id, rating, comment) { try { assertContentAllowed(comment); await F.fs.setDoc(F.fs.doc(F.db, "reviews", id + "_" + user.uid), { courseId: id, uid: user.uid, name: "Community member", rating: +rating, comment, updated: Date.now() }); msg = "Review saved."; await loadCourseRevs(id) } catch (e) { msg = "Couldn’t save review: " + e.message; render() } }
async function delRev(id) { try { await F.fs.deleteDoc(F.fs.doc(F.db, "reviews", id + "_" + user.uid)); await loadCourseRevs(id) } catch (e) { msg = "Couldn’t delete: " + e.message; render() } }
function need() { if (!on) { msg = "Accounts aren’t set up yet. Follow FIREBASE_SETUP.md first."; render(); return true } if (!user) { msg = "Sign in or create an account first."; location.hash = "account"; render(); return true } return false }

function panel(c) {
  const p = mk("div", "rev"), L = revs[c.id] || [], canReview = !!(user && (mine[c.id] || {}).completed), own = user && L.find(r => r.uid === user.uid);
  if (!L.length) p.appendChild(mk("p", "note", "No reviews yet."));
  const reviewPages = Math.max(1, Math.ceil(L.length / PER)); let reviewPage = REVIEW_PAGES[c.id] || 1;
  if (reviewPage > reviewPages) reviewPage = REVIEW_PAGES[c.id] = reviewPages;
  L.slice((reviewPage - 1) * PER, reviewPage * PER).forEach(r => { const d = mk("div", "r"), heading = mk("b"); heading.appendChild(mk("span", null, "Community member")); heading.appendChild(document.createTextNode(" " + stars(r.rating))); d.appendChild(heading); if (r.comment) d.appendChild(mk("div", null, r.comment)); if (user && r.uid === user.uid) { const x = mk("button", "lnk", "Delete my review"); x.onclick = () => delRev(c.id); d.appendChild(x) } else if (user) d.appendChild(reportBtn("review", c.id + "_" + r.uid)); p.appendChild(d) });
  pager(p, L.length, reviewPage, page => { REVIEW_PAGES[c.id] = page; render() }, "reviews");
  if (!user) { p.appendChild(mk("p", "note", on ? "Sign in and complete this program to rate or review it." : "Reviews turn on once accounts are set up.")); return p }
  if (!canReview) { p.appendChild(mk("p", "note", "Complete this program in your library to rate or review it. You can still read all reviews and ratings.")); return p }
  const sel = mk("select"); sel.setAttribute("aria-label", "Rating"); [5, 4, 3, 2, 1].forEach(n => { const o = mk("option", null, n + " – " + stars(n)); o.value = n; sel.appendChild(o) }); if (own) sel.value = own.rating;
  const ta = mk("textarea"); ta.maxLength = 1000; ta.rows = 3; ta.placeholder = "Comment (optional)"; ta.setAttribute("aria-label", "Comment"); if (own) ta.value = own.comment || "";
  const b = mk("button", "btn", own ? "Update review" : "Post review"); b.onclick = () => postRev(c.id, sel.value, ta.value.trim());
  [sel, ta, b].forEach(e => { e.style.marginTop = "8px"; p.appendChild(e) }); return p;
}
function card(c, resumeMatch) {
  const m = mine[c.id] || {}, d = mk("div", "card" + (c.paid ? " paid" : "")), h = mk("h3", null, c.title);
  h.appendChild(mk("span", "pill " + (c.paid ? "p" : "f"), c.paid ? "Paid" : "Free")); if (m.completed) { h.appendChild(mk("span", "pill ok", "✓ Completed")); d.classList.add("done") } else if (m.saved) { h.appendChild(mk("span", "pill blue", m.status === "progress" ? "◐ In progress" : "★ In your library")); d.classList.add("saved") } if (isNew(c)) h.appendChild(mk("span", "pill p", "New"));
  if (resumeMatch) { d.classList.add("resume-match"); h.appendChild(mk("span", "resume-match-badge", "Resume match")) }
  d.appendChild(h); d.appendChild(mk("div", "meta", [c.provider, c.details, c.category].filter(Boolean).join(" • ")));
  if (resumeMatch) d.appendChild(mk("p", "resume-match-topics", "Topic overlap: " + resumeMatch.topics.join(", ")));
  if (c.costNote) d.appendChild(mk("div", "meta", c.costNote)); if (c.lastChecked) d.appendChild(mk("div", "meta", "Link last checked " + c.lastChecked));
  const r = rs(c); d.appendChild(mk("div", "meta", r ? stars(r.m) + " " + r.m.toFixed(1) + " (" + r.n + ")" : REVLOADED[c.id] ? "No ratings yet" : "Tap “Rate & review” to see ratings"));
  const a = mk("div", "acts");
  if (ok(c.link)) { const l = mk("a", null, "Open course"); l.href = c.link; l.target = "_blank"; l.rel = "noopener" + (c.paid ? " sponsored" : ""); a.appendChild(l) }
  if (ok(c.altLink)) { const l = mk("a", null, "Alternate link"); l.href = c.altLink; l.target = "_blank"; l.rel = "noopener"; a.appendChild(l) }
  const cp = mk("button", null, "Copy resume line"); cp.onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(c.resumeLine); cp.textContent = "Copied" };
  const sv = mk("button", null, m.saved ? "Remove from library" : "Add to library"); sv.onclick = () => m.saved ? put(c.id, { saved: false, completed: false, completedAt: null }) : (need() || put(c.id, { saved: true, savedAt: Date.now() }));
  const rv = mk("button", null, open[c.id] ? "Hide reviews" : m.completed ? "Rate & review" : "Reviews & ratings"); rv.onclick = () => { open[c.id] = !open[c.id]; if (open[c.id] && F && !REVLOADED[c.id]) loadCourseRevs(c.id); render() };
  [cp, sv, rv].forEach(x => a.appendChild(x)); d.appendChild(a); if (open[c.id]) d.appendChild(panel(c)); return d;
}
function browse(a) {
  const fr = courses.filter(c => !c.paid), pd = courses.filter(c => c.paid);
  if (user && RES === null && !RESLOADED) { RESLOADED = true; loadRes() }
  const resume = RES || {}, hasResume = !!(user && typeof resume.data === "string" && resume.data.startsWith("data:"));
  if (hasResume) startResumeMatching(resume, resumeMatchKey(resume));
  const resumeMatches = new Map(RESUME_MATCHES.filter(match => !(mine[match.course.id] || {}).saved).map(match => [match.course.id, match]));
  const qi = mk("input"); qi.type = "search"; qi.placeholder = "Search bar"; qi.value = q; qi.setAttribute("aria-label", "Search courses or providers");
  qi.oninput = () => { q = qi.value.toLowerCase(); pageHome = 1; render(); const n = $("app").querySelector("input[type=search]"); n.focus(); n.setSelectionRange(99, 99) };
  const row = mk("div", "dd"), cs = mk("select"), ps = mk("select"), ms = mk("select"); cs.setAttribute("aria-label", "Field"); ps.setAttribute("aria-label", "Price"); ms.setAttribute("aria-label", "Resume match");
  [["All", "All"]].concat([...new Set(courses.map(c => c.category))].map(c => [c, c])).forEach(([v, t]) => { const o = mk("option", null, t); o.value = v; cs.appendChild(o) });
  [["all", "All"], ["free", "Free"], ["paid", "Paid"]].forEach(([v, t]) => { const o = mk("option", null, t); o.value = v; ps.appendChild(o) });
  [["all", "All programs"], ["matches", "Resume matches only"]].forEach(([v, t]) => { const o = mk("option", null, t); o.value = v; o.disabled = v === "matches" && !hasResume; ms.appendChild(o) });
  cs.value = cat; ps.value = cost; ms.value = RESUME_MATCH_FILTER; cs.onchange = () => { cat = cs.value; pageHome = 1; render() }; ps.onchange = () => { cost = ps.value; pageHome = 1; render() }; ms.onchange = () => { RESUME_MATCH_FILTER = ms.value; pageHome = 1; render() };
  const sel = (label, el) => { const w = mk("label", "sel"); w.appendChild(mk("span", "sel-l", label)); w.appendChild(el); return w }; cs.classList.toggle("active", cat !== "All"); ps.classList.toggle("active", cost !== "all"); ms.classList.toggle("active", RESUME_MATCH_FILTER !== "all"); row.appendChild(sel("Field", cs)); row.appendChild(sel("Price", ps)); row.appendChild(sel("Resume match", ms)); a.appendChild(qi); a.appendChild(row);
  if (hasResume) a.appendChild(mk("p", "note", RESUME_MATCHING_FOR ? "Checking resume topics on this device…" : RESUME_MATCH_ERROR || "Resume text is analyzed on this device and isn’t saved separately or sent to an AI service."));
  else if (user) a.appendChild(mk("p", "note", "Upload a text-based PDF or DOCX resume in Account to enable resume matches and filtering."));
  else a.appendChild(mk("p", "note", "Sign in and upload a text-based PDF or DOCX resume in Account to enable resume matches and filtering."));
  const so = mk("select"); so.setAttribute("aria-label", "Sort"); [["default", "Default"], ["new", "Newest first"], ["az", "A to Z"]].forEach(([v, t]) => { const o = mk("option", null, t); o.value = v; so.appendChild(o) }); so.value = sortBy; so.onchange = () => { sortBy = so.value; pageHome = 1; render() }; so.classList.toggle("active", sortBy !== "default"); row.appendChild(sel("Sort", so));
  a.appendChild(mk("p", "note", "Free: costs nothing to take (some providers charge only for an optional verified certificate). Paid: needs an exam or enrollment fee."));
  const f = c => (cat === "All" || c.category === cat) && (!q || (c.title + " " + c.provider).toLowerCase().includes(q)) && (RESUME_MATCH_FILTER !== "matches" || resumeMatches.has(c.id));
  const all = []; [["free", "Free programs", fr], ["paid", "Paid programs", pd]].forEach(([t, h, L]) => { if (cost !== "all" && cost !== t) return; L.filter(f).sort(srt).forEach(c => all.push({ c, h })) });
  const pages = Math.max(1, Math.ceil(all.length / PER)); if (pageHome > pages) pageHome = pages;
  if (!all.length) a.appendChild(mk("p", "note", RESUME_MATCH_FILTER === "matches" ? RESUME_MATCHING_FOR ? "Checking resume topics…" : RESUME_MATCH_ERROR || "No new strong resume matches found." : "Nothing matches.")); else a.appendChild(mk("p", "note", pageInfo(all.length, pageHome)));
  let last = ""; all.slice((pageHome - 1) * PER, pageHome * PER).forEach(({ c, h }) => { if (h !== last) { a.appendChild(mk("h2", null, h)); last = h } a.appendChild(card(c, resumeMatches.get(c.id))) });
  pager(a, all.length, pageHome, p => { pageHome = p; render(); window.scrollTo({ top: 0 }) });
}
async function loadHtml(a, url, fallback, tab, onLoad) {
  const d = mk("div", "box"); a.appendChild(d);
  try { const r = await fetch(url); if (!r.ok) throw 0; const t = await r.text(); if (view !== tab) return; d.innerHTML = t; if (onLoad) onLoad(d) } catch (e) { d.textContent = fallback }
}
function initAboutTabs(d) {
  const content = Array.from(d.childNodes), tabs = mk("div", "about-tabs"), panels = [], buttons = [];
  if (!content.some(node => node.nodeType === 1 && node.matches("h3"))) return;
  tabs.setAttribute("role", "tablist"); tabs.setAttribute("aria-label", "About us sections"); d.textContent = ""; d.appendChild(tabs);
  let panel = null;
  content.forEach(node => {
    if (node.nodeType === 1 && node.matches("h3")) {
      const i = panels.length, tabId = "about-tab-" + i, panelId = "about-panel-" + i;
      panel = mk("section", "about-panel"); panel.id = panelId; panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", tabId); panel.hidden = i !== 0;
      node.id = "about-heading-" + i; panel.appendChild(node); panels.push(panel);
      const button = mk("button", "about-tab", node.textContent); button.type = "button"; button.id = tabId; button.setAttribute("role", "tab"); button.setAttribute("aria-controls", panelId); button.setAttribute("aria-selected", i === 0 ? "true" : "false"); button.tabIndex = i === 0 ? 0 : -1;
      buttons.push(button); tabs.appendChild(button);
    } else if (panel && (node.nodeType !== 3 || node.textContent.trim())) panel.appendChild(node);
  });
  const activate = i => {
    buttons.forEach((button, index) => { const selected = index === i; button.setAttribute("aria-selected", String(selected)); button.tabIndex = selected ? 0 : -1; panels[index].hidden = !selected });
  };
  buttons.forEach((button, i) => {
    button.addEventListener("click", () => activate(i));
    button.addEventListener("keydown", event => {
      let next;
      if (event.key === "ArrowRight") next = (i + 1) % buttons.length;
      else if (event.key === "ArrowLeft") next = (i + buttons.length - 1) % buttons.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      else return;
      event.preventDefault(); activate(next); buttons[next].focus();
    });
  });
  panels.forEach(item => d.appendChild(item));
}
function about(a) { a.appendChild(mk("h2", null, "About us")); loadHtml(a, "content/about.html", "About text coming soon.", "about", initAboutTabs) }
function projectsView(a) {
  if (F && !PRLOADED) { PRLOADED = true; loadPR() }
  a.appendChild(mk("h2", null, "Projects")); a.appendChild(mk("p", "note", "Each project lists the certificates that prepare you for it. New and harder versions are added as new certificates arrive."));
  if (user && RES === null && !RESLOADED) { RESLOADED = true; loadRes() }
  const resume = RES || {}, hasResume = !!(user && typeof resume.data === "string" && resume.data.startsWith("data:"));
  if (hasResume) startResumeMatching(resume, resumeMatchKey(resume));
  const completedIds = new Set(courses.filter(course => programStatus(mine[course.id] || {}) === "completed").map(course => course.id));
  if ((PROJECT_SUGGESTION_FILTER === "resume" && !hasResume) || (PROJECT_SUGGESTION_FILTER === "completed" && !completedIds.size)) PROJECT_SUGGESTION_FILTER = "all";
  const resumeCourseIds = new Set(RESUME_MATCHES.map(match => match.course.id));
  const search = mk("input"); search.type = "search"; search.id = "projectSearch"; search.placeholder = "Search projects or required programs"; search.value = PROJECTS_SEARCH; search.setAttribute("aria-label", "Search projects or required programs");
  search.oninput = () => { PROJECTS_SEARCH = search.value; PROJECTS_PAGE = 1; render(); const next = $("projectSearch"); if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length) } };
  const filter = mk("select"); filter.setAttribute("aria-label", "Filter project suggestions");
  [["all", "All projects"], ["resume", "Suggested by resume"], ["completed", "Suggested by completed programs"]].forEach(([value, label]) => {
    const option = mk("option", null, label); option.value = value; option.disabled = (value === "resume" && !hasResume) || (value === "completed" && !completedIds.size); filter.appendChild(option);
  });
  filter.value = PROJECT_SUGGESTION_FILTER; filter.onchange = () => { PROJECT_SUGGESTION_FILTER = filter.value; PROJECTS_PAGE = 1; render() };
  const filters = mk("div", "dd"), searchLabel = mk("label", "sel"), filterLabel = mk("label", "sel");
  searchLabel.appendChild(mk("span", "sel-l", "Search")); searchLabel.appendChild(search);
  filterLabel.appendChild(mk("span", "sel-l", "Suggestions")); filterLabel.appendChild(filter);
  filters.appendChild(searchLabel); filters.appendChild(filterLabel); a.appendChild(filters);
  if (user && hasResume && RESUME_MATCHING_FOR) a.appendChild(mk("p", "note", "Checking resume topics on this device…"));
  else if (user && hasResume && RESUME_MATCH_ERROR) a.appendChild(mk("p", "note", RESUME_MATCH_ERROR));
  else if (user) a.appendChild(mk("p", "note", "Resume suggestions are based on required programs matched to your resume. Completed-program suggestions use projects that require at least one certificate you completed."));
  else a.appendChild(mk("p", "note", "Sign in, upload a resume, or complete programs to enable project suggestions."));
  const searchTerm = PROJECTS_SEARCH.trim().toLowerCase();
  const matchingProjects = (PRJ || []).filter(project => {
    const resumePrereqs = project.requires.filter(id => resumeCourseIds.has(id));
    const completedPrereqs = project.requires.filter(id => completedIds.has(id));
    const requiredCourses = project.requires.map(id => courses.find(course => course.id === id)).filter(Boolean);
    const resourceTerms = Array.isArray(project.resources) ? project.resources.flatMap(resource => resource ? [resource.title, resource.channel].filter(value => typeof value === "string") : []) : [];
    const text = [project.title, project.summary, ...requiredCourses.flatMap(course => [course.title, course.provider, course.category]), ...resourceTerms].join(" ").toLowerCase();
    return (!searchTerm || text.includes(searchTerm))
      && (PROJECT_SUGGESTION_FILTER === "all" || (PROJECT_SUGGESTION_FILTER === "resume" ? resumePrereqs.length > 0 : completedPrereqs.length > 0));
  });
  if (!matchingProjects.length) {
    PROJECTS_PAGE = 1;
    const message = PROJECT_SUGGESTION_FILTER === "resume" && RESUME_MATCHING_FOR ? "Checking resume topics…" : PROJECT_SUGGESTION_FILTER === "resume" && RESUME_MATCH_ERROR ? RESUME_MATCH_ERROR : PROJECT_SUGGESTION_FILTER !== "all" ? "No projects match this suggestion filter." : searchTerm ? "No projects match your search." : "No projects are available right now.";
    a.appendChild(mk("p", "note", message)); return;
  }
  const projectPages = Math.ceil(matchingProjects.length / PER); if (PROJECTS_PAGE > projectPages) PROJECTS_PAGE = projectPages;
  a.appendChild(mk("p", "note", pageInfo(matchingProjects.length, PROJECTS_PAGE, "projects")));
  matchingProjects.slice((PROJECTS_PAGE - 1) * PER, PROJECTS_PAGE * PER).forEach(p => {
    const need = p.requires.map(id => courses.find(c => c.id === id)).filter(Boolean), miss = need.filter(c => programStatus(mine[c.id] || {}) !== "completed");
    const resumePrereqs = need.filter(c => resumeCourseIds.has(c.id)), completedPrereqs = need.filter(c => completedIds.has(c.id));
    const ready = user && !miss.length, pm = mine["proj_" + p.id] || {}, d = mk("div", "card"), h = mk("h3", null, p.title);
    h.appendChild(mk("span", "pill " + (pm.projectDone || ready ? "f" : "p"), pm.projectDone ? "Completed" : ready ? "Ready to start" : user ? miss.length + " to go" : "Requirements"));
    if ((p.level || 1) > 1) h.appendChild(mk("span", "pill p", "Level " + p.level)); if (p.auto) h.appendChild(mk("span", "pill p", "Auto-suggested"));
    if (resumePrereqs.length) h.appendChild(mk("span", "resume-match-badge", "Resume match"));
    if (completedPrereqs.length) h.appendChild(mk("span", "pill ok", "Based on completed programs"));
    if (resumePrereqs.length || completedPrereqs.length) d.classList.add("project-suggestion");
    d.appendChild(h); d.appendChild(mk("div", "meta", p.summary));
    if (resumePrereqs.length) d.appendChild(mk("div", "resume-match-topics", "Resume-matched programs: " + resumePrereqs.map(c => c.title).join(", ")));
    if (completedPrereqs.length) d.appendChild(mk("div", "meta", "Completed programs: " + completedPrereqs.map(c => c.title).join(", ")));
    need.forEach(c => d.appendChild(mk("div", "meta", ((mine[c.id] || {}).completed ? "✓ " : "○ ") + c.title + (c.paid ? " (paid)" : ""))));
    const resources = (Array.isArray(p.resources) ? p.resources : []).filter(resource => resource && resource.title && resource.channel && isYouTubeVideo(resource.url));
    if (resources.length) {
      const section = mk("section", "project-resources"); section.setAttribute("aria-label", "Video resources"); section.appendChild(mk("h4", null, "Video resources"));
      resources.forEach(resource => {
        const row = mk("p", "meta"), link = mk("a", null, resource.title);
        link.href = resource.url; link.target = "_blank"; link.rel = "noopener noreferrer";
        row.appendChild(link); row.appendChild(document.createTextNode(" • " + resource.channel)); section.appendChild(row);
      });
      d.appendChild(section);
    }
    const R = PR[p.id] || [], avg = k => (R.reduce((s, r) => s + r[k], 0) / R.length).toFixed(1);
    d.appendChild(mk("div", "meta", R.length ? "Usefulness " + avg("usefulness") + "/5 • Difficulty " + avg("difficulty") + "/5 (" + R.length + " ratings)" : "No ratings yet"));
    const tg = mk("button", "lnk", open["p" + p.id] ? "Hide rating" : "Rate this project"); tg.style.cssText = "display:block;margin-top:6px"; tg.onclick = () => { open["p" + p.id] = !open["p" + p.id]; render() }; d.appendChild(tg);
    if (open["p" + p.id]) d.appendChild(user ? rateForm(p) : mk("p", "note", "Sign in to rate this project."));
    if (!user) d.appendChild(mk("div", "note", "Sign in to add this project to your account."));
    else {
      const asg = pm.assigned || pm.projectDone, row = mk("div", "acts"); row.style.marginTop = "8px";
      const ab = mk("button", "btn" + (asg ? " alt" : ""), asg ? "Unassign from my account" : "Add to my projects");
      ab.onclick = () => asg ? put("proj_" + p.id, { assigned: false, projectDone: false, projectDoneAt: null }) : put("proj_" + p.id, { assigned: true, assignedAt: Date.now() }); row.appendChild(ab);
      if (asg && ready) { const b = mk("button", "btn alt", pm.projectDone ? "Mark as not done" : "Mark project completed"); b.onclick = () => put("proj_" + p.id, { assigned: true, projectDone: !pm.projectDone, projectDoneAt: pm.projectDone ? null : Date.now() }); row.appendChild(b) }
      d.appendChild(row); if (pm.projectDone) d.classList.add("done"); else if (pm.assigned) { h.appendChild(mk("span", "pill blue", "★ Assigned to you")); d.classList.add("saved") }
    }
    a.appendChild(d)
  });
  pager(a, matchingProjects.length, PROJECTS_PAGE, page => { PROJECTS_PAGE = page; render(); window.scrollTo({ top: 0 }) }, "projects");
}
function portfolio(a) {
  if (PORTFOLIO_CREATE_MODE) {
    a.appendChild(mk("h2", null, "Post creation is unreleased"));
    const back = mk("button", "btn alt", "Back to live posts"); back.type = "button"; back.onclick = () => { location.hash = "portfolio" };
    a.appendChild(back);
    a.appendChild(mk("p", "note", "Creating posts is currently an unreleased feature. You can view the example post in the live Portfolio feed."));
    return;
  }
  if (!user) {
    a.appendChild(mk("h2", null, "Portfolio"));
    a.appendChild(portfolioExampleCard());
    a.appendChild(mk("p", "note", on ? "Sign in to browse member posts, view live portfolio pages, like posts, and comment. Post creation is unreleased." : "Portfolio features turn on once accounts are set up."));
    const signIn = mk("button", "btn", "Sign in"); signIn.onclick = () => { location.hash = "account" }; a.appendChild(signIn); return;
  }
  const username = mine.profile && mine.profile.usernameKey;
  const profileState = PORTFOLIO_PROFILE_ROUTE ? PORTFOLIO_PROFILE_STATE : null;
  if (F && PORTFOLIO_PROFILE_ROUTE && (!profileState || profileState.key !== PORTFOLIO_PROFILE_ROUTE)) loadPortfolioProfile(PORTFOLIO_PROFILE_ROUTE);
  else if (F && !PORTFOLIO_PROFILE_ROUTE && !POSTSLOADED) { POSTSLOADED = true; loadPosts(false) }
  const heading = mk("div", "portfolio-heading");
  heading.appendChild(mk("h2", null, PORTFOLIO_PROFILE_ROUTE ? (profileState && profileState.name ? profileState.name + "'s Portfolio" : "Member Portfolio") : "Portfolio"));
  if (!PORTFOLIO_PROFILE_ROUTE) {
    const createPost = mk("button", "btn alt", "Create a post (unreleased)"); createPost.type = "button"; createPost.disabled = true;
    createPost.title = "Post creation is currently unreleased.";
    heading.appendChild(createPost);
  }
  a.appendChild(heading);
  if (PORTFOLIO_PROFILE_ROUTE) {
    const back = mk("button", "lnk", "Back to all portfolios"); back.onclick = () => { location.hash = "portfolio" }; a.appendChild(back);
    if (username && username === PORTFOLIO_PROFILE_ROUTE) {
      const link = window.location.href.split("#")[0] + "#portfolio/" + username;
      const share = mk("div", "box"); share.appendChild(mk("p", "note", "Your live portfolio page is available to signed-in members."));
      const pageLink = mk("a", null, link); pageLink.href = link; pageLink.style.overflowWrap = "anywhere"; share.appendChild(pageLink);
      const copyLink = mk("button", "btn alt", "Copy page link"); copyLink.style.marginTop = "8px"; copyLink.onclick = async () => {
        try { await navigator.clipboard.writeText(link); copyLink.textContent = "Link copied" }
        catch (error) { msg = "Couldn’t copy the link. Select and copy the address above."; render() }
      };
      share.appendChild(copyLink); a.appendChild(share);
    }
    if (profileState && profileState.loading) { a.appendChild(mk("p", "note", "Loading portfolio…")); return }
    if (!profileState) { a.appendChild(mk("p", "note", "Loading portfolio…")); return }
    if (profileState && profileState.error) { a.appendChild(mk("p", "note", profileState.error)); return }
    if (profileState && !profileState.uid) { a.appendChild(mk("p", "note", "No account was found for that username.")); return }
  } else {
    a.appendChild(mk("p", "note", "Browse Portfolio posts, like them, and comment. Post creation is currently an unreleased feature."));
    if (username) {
      const ownPage = mk("button", "btn alt", "View my live portfolio"); ownPage.onclick = () => { location.hash = "portfolio/" + username }; a.appendChild(ownPage);
    }
  }
  const posts = PORTFOLIO_PROFILE_ROUTE ? (profileState && profileState.posts || []) : POSTS;
  const postsPageCount = Math.max(1, Math.ceil(posts.length / PER));
  if (PORTFOLIO_PROFILE_ROUTE && PORTFOLIO_PROFILE_PAGE > postsPageCount) PORTFOLIO_PROFILE_PAGE = postsPageCount;
  if (!PORTFOLIO_PROFILE_ROUTE && POSTS_PAGE > postsPageCount) POSTS_PAGE = postsPageCount;
  const currentPostsPage = PORTFOLIO_PROFILE_ROUTE ? PORTFOLIO_PROFILE_PAGE : POSTS_PAGE;
  const pagePosts = posts.slice((currentPostsPage - 1) * PER, currentPostsPage * PER);
  const feed = mk("section", "portfolio-feed"); feed.setAttribute("aria-label", "Live Portfolio feed");
  feed.appendChild(mk("h3", null, "Live Portfolio posts"));
  if (!PORTFOLIO_PROFILE_ROUTE) feed.appendChild(portfolioExampleCard());
  if (!posts.length) feed.appendChild(mk("p", "note", PORTFOLIO_PROFILE_ROUTE ? "No portfolio posts yet." : POSTS_LOADING ? "Loading member posts…" : POSTS_ERROR || "No member posts yet. Post creation is currently unreleased."));
  pagePosts.forEach(p => {
    const d = mk("div", "card"), pr = (PRJ || []).find(x => x.id === p.projectId); d.appendChild(mk("h3", null, p.title));
    d.appendChild(mk("div", "meta", "by " + p.name + " • " + new Date(p.created).toLocaleDateString() + (pr ? " • " + pr.title : "") + (p.copiedFromName ? " • Inspired by " + p.copiedFromName : "")));
    if (p.certification && typeof p.certification.title === "string") {
      const state = { saved: "Saved", "in-progress": "In progress", completed: "Completed" }[p.certification.status] || "Selected";
      d.appendChild(mk("div", "meta", "Certification (" + state + ", self-reported): " + p.certification.title + (p.certification.provider ? " — " + p.certification.provider : "")));
    }
    const bd = mk("div", null, p.body); bd.style.cssText = "white-space:pre-wrap;margin-top:8px;overflow-wrap:anywhere"; d.appendChild(bd);
    renderPortfolioInstructions(d, p);
    renderPortfolioMedia(d, p);
    const likes = portfolioLikePanel(p); d.appendChild(likes); loadPortfolioLikes(p);
    d.appendChild(portfolioCommentPanel(p));
    if (user && (p.uid === user.uid || canManageSite())) {
      const x = mk("button", "lnk", p.uid === user.uid ? "Delete my entry" : "Delete post"); x.style.marginTop = "8px"; x.onclick = () => delPost(p.id, p.media, p.uid); d.appendChild(x);
    } else if (user) d.appendChild(reportBtn("portfolio", p.id));
    feed.appendChild(d)
  });
  if (PORTFOLIO_PROFILE_ROUTE) {
    pager(feed, posts.length, PORTFOLIO_PROFILE_PAGE, page => { PORTFOLIO_PROFILE_PAGE = page; render(); window.scrollTo({ top: 0 }) }, "posts");
  } else {
    pager(feed, posts.length, POSTS_PAGE, page => { POSTS_PAGE = page; render(); window.scrollTo({ top: 0 }) }, POSTS_HAS_MORE ? "loaded posts" : "posts");
    if (POSTS_ERROR) {
      const retry = mk("button", "btn alt", "Retry loading uploads"); retry.onclick = () => loadPosts(true); feed.appendChild(retry);
    } else if (POSTS_HAS_MORE && POSTS_PAGE === postsPageCount) {
      const more = mk("button", "btn alt", POSTS_LOADING ? "Loading next page…" : "Next page"); more.disabled = POSTS_LOADING; more.onclick = async () => {
        const previousCount = POSTS.length; await loadPosts(false);
        if (POSTS.length > previousCount) { POSTS_PAGE++; render(); window.scrollTo({ top: 0 }) }
      }; feed.appendChild(more);
    }
  }
  a.appendChild(feed);
}
function portfolioExampleCard() {
  const post = {
    id: "portfolio-example-post",
    instructions: [
      "Plan the topology in a simulator or authorized lab. Identify the router/firewall, managed switch, access point, staff devices, and guest devices.",
      "Use separate VLANs for staff (VLAN 10) and guest Wi-Fi (VLAN 20). Choose non-overlapping private subnets, such as 192.168.10.0/24 and 192.168.20.0/24, and note each gateway address.",
      "Create both VLANs on the switch. Assign staff ports and the staff SSID to VLAN 10, guest Wi-Fi to VLAN 20, and configure uplinks to carry only the VLANs needed at each connection.",
      "Set up a separate DHCP scope for each subnet, including its gateway and DNS settings. Connect a test device to each network and confirm it receives the expected address.",
      "Set firewall rules to allow required DHCP, DNS, and internet access while blocking guest devices from reaching staff devices and management interfaces. Allow only the staff-to-resource access the design requires.",
      "Test internet access and isolation from both networks, record expected and actual results, then save a sanitized topology and configuration summary without passwords or other secrets."
    ].join("\n")
  };
  const card = mk("article", "card portfolio-example");
  card.appendChild(mk("span", "pill blue", "Example post"));
  card.appendChild(mk("h3", null, "Building a segmented office network"));
  card.appendChild(mk("div", "meta", "Demonstration content — not a member post"));
  const image = mk("img");
  image.className = "portfolio-example-image"; image.src = "assets/portfolio-example-network.svg";
  image.alt = "Diagram of a router and firewall separating staff devices from guest Wi-Fi.";
  card.appendChild(image);
  const body = mk("div", null, "I designed a small-office network with separate staff and guest VLANs, then checked that guest traffic could not reach internal devices. This project helped me practice subnet planning, switch configuration, and connectivity testing.");
  body.style.cssText = "white-space:pre-wrap;margin-top:8px;overflow-wrap:anywhere";
  card.appendChild(body);
  renderPortfolioInstructions(card, post);
  card.appendChild(mk("p", "note", "Sample content only. Member post creation is currently unreleased."));
  return card;
}
function renderPortfolioInstructions(card, post) {
  if (typeof post.instructions !== "string" || !post.instructions.trim()) return;
  const section = mk("details", "portfolio-instructions");
  section.open = PORTFOLIO_INSTRUCTIONS_OPEN[post.id] === true;
  section.appendChild(mk("summary", null, "Build instructions"));
  let list = null;
  const populate = () => {
    if (list) return;
    list = mk("ol");
    post.instructions.split(/\r?\n/).slice(0, 30).forEach(step => {
      if (step.trim()) list.appendChild(mk("li", null, step));
    });
    if (list.childElementCount) section.appendChild(list);
  };
  if (section.open) populate();
  section.addEventListener("toggle", () => {
    PORTFOLIO_INSTRUCTIONS_OPEN[post.id] = section.open;
    if (section.open) populate();
    else if (list) { list.remove(); list = null }
  });
  card.appendChild(section);
}
function portfolioCommentPanel(post) {
  const panel = mk("div", "rev"), id = post.id, state = PORTFOLIO_COMMENTS[id] || { loaded: false, loading: false, comments: [] }, isOpen = !!PORTFOLIO_COMMENT_OPEN[id];
  const toggle = mk("button", "lnk", isOpen ? "Hide comments" : "Comments"); toggle.setAttribute("aria-expanded", String(isOpen)); toggle.onclick = () => {
    PORTFOLIO_COMMENT_OPEN[id] = !isOpen;
    if (!isOpen && !state.loaded && !state.loading) loadPortfolioComments(id);
    else render();
  };
  panel.appendChild(toggle);
  if (!isOpen) return panel;
  if (state.loading) { panel.appendChild(mk("p", "note", "Loading comments…")); return panel }
  if (state.error) panel.appendChild(mk("p", "note", state.error));
  const comments = state.comments || [];
  if (!comments.length && !state.loading && !state.error) panel.appendChild(mk("p", "note", "No comments yet."));
  const commentPages = Math.max(1, Math.ceil(comments.length / PER)); let commentPage = PORTFOLIO_COMMENT_PAGES[id] || 1;
  if (commentPage > commentPages) commentPage = PORTFOLIO_COMMENT_PAGES[id] = commentPages;
  comments.slice((commentPage - 1) * PER, commentPage * PER).forEach(comment => {
    const row = mk("div", "r"); row.appendChild(mk("b", null, comment.name || "Member"));
    const text = mk("div", null, comment.text); text.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere"; row.appendChild(text);
    row.appendChild(mk("div", "meta", new Date(comment.created).toLocaleString()));
    if (comment.uid === user.uid || post.uid === user.uid || canModerateContent()) {
      const remove = mk("button", "lnk", comment.uid === user.uid ? "Delete my comment" : "Delete comment"); remove.onclick = () => deletePortfolioComment(id, comment.id); row.appendChild(remove);
    }
    else row.appendChild(reportBtn("portfolio", id + "_comment_" + comment.id));
    panel.appendChild(row);
  });
  pager(panel, comments.length, commentPage, page => { PORTFOLIO_COMMENT_PAGES[id] = page; PORTFOLIO_COMMENT_OPEN[id] = true; render() }, "comments");
  const input = mk("textarea"); input.maxLength = 1000; input.rows = 3; input.placeholder = "Write a comment…"; input.setAttribute("aria-label", "Portfolio comment"); panel.appendChild(input);
  const send = mk("button", "btn", "Post comment"); send.style.marginTop = "8px"; send.onclick = () => {
    const text = input.value.trim(); if (!text) { input.focus(); return }
    send.disabled = true; postPortfolioComment(id, text);
  };
  panel.appendChild(send); return panel;
}
function portfolioLikeState(postId) {
  return PORTFOLIO_LIKES[postId] || (PORTFOLIO_LIKES[postId] = { loaded: false, loading: false, saving: false, count: 0, liked: false, error: "", panels: new Set() });
}
function portfolioLikePanel(post) {
  const state = portfolioLikeState(post.id), panel = mk("div", "portfolio-actions");
  state.post = post; state.panels.add(panel); drawPortfolioLikePanel(post, panel, state);
  return panel;
}
function drawPortfolioLikePanel(post, panel, state) {
  panel.textContent = "";
  const button = mk("button", "lnk portfolio-like", state.liked ? "♥ Liked" : "♡ Like");
  button.type = "button"; button.disabled = !state.loaded || state.loading || state.saving;
  button.setAttribute("aria-label", state.liked ? "Unlike project" : "Like project");
  button.setAttribute("aria-pressed", String(state.liked)); button.onclick = () => togglePortfolioLike(post);
  panel.appendChild(button);
  panel.appendChild(mk("span", "meta", state.loaded ? state.count + (state.count === 1 ? " like" : " likes") : "Loading likes…"));
  if (state.error) {
    panel.appendChild(mk("p", "note", state.error));
    const retry = mk("button", "lnk", "Retry"); retry.type = "button"; retry.onclick = () => loadPortfolioLikes(post, true); panel.appendChild(retry);
  }
}
function refreshPortfolioLikePanels(postId) {
  const state = portfolioLikeState(postId);
  state.panels.forEach(panel => {
    if (!panel.isConnected) { state.panels.delete(panel); return }
    drawPortfolioLikePanel(state.post, panel, state);
  });
}
async function loadPortfolioLikes(post, force) {
  if (!user || !F) return;
  const state = portfolioLikeState(post.id);
  if (state.loading || (state.loaded && !force)) return;
  state.post = post; state.loading = true; state.error = ""; refreshPortfolioLikePanels(post.id);
  try {
    const likes = F.fs.collection(F.db, "portfolio", post.id, "likes");
    const [count, ownLike] = await Promise.all([
      F.fs.getCountFromServer(likes),
      F.fs.getDoc(F.fs.doc(likes, user.uid))
    ]);
    state.count = count.data().count; state.liked = ownLike.exists(); state.loaded = true;
  } catch (error) {
    state.error = "Couldn’t load likes: " + error.message;
  } finally {
    state.loading = false; refreshPortfolioLikePanels(post.id);
  }
}
async function togglePortfolioLike(post) {
  if (!user || !F) return;
  const state = portfolioLikeState(post.id);
  if (!state.loaded || state.loading || state.saving) return;
  const desired = !state.liked, uid = user.uid; state.saving = true; state.error = "";
  refreshPortfolioLikePanels(post.id);
  try {
    const like = F.fs.doc(F.db, "portfolio", post.id, "likes", uid);
    const result = await F.fs.runTransaction(F.db, async transaction => {
      const current = await transaction.get(like), changed = current.exists() !== desired;
      if (changed && desired) transaction.set(like, { uid, created: Date.now() });
      else if (changed) transaction.delete(like);
      return { liked: desired, changed };
    });
    state.liked = result.liked;
    if (result.changed) state.count = Math.max(0, state.count + (desired ? 1 : -1));
  } catch (error) {
    state.error = "Couldn’t update like: " + error.message;
  } finally {
    state.saving = false; refreshPortfolioLikePanels(post.id);
  }
  if (!state.error) await loadPortfolioLikes(post, true);
}
function renderPortfolioMedia(card, post) {
  if (!F || !Array.isArray(post.media)) return;
  const prefix = "portfolio/" + post.uid + "/" + post.id + "/", files = post.media.slice(0, 5);
  files.forEach((file, index) => {
    if (!file || typeof file.path !== "string" || !file.path.startsWith(prefix) || typeof file.type !== "string") return;
    const isImage = /^image\/(jpeg|png|webp|gif)$/.test(file.type), isVideo = /^video\/(mp4|webm|quicktime)$/.test(file.type);
    const isDownload = PORTFOLIO_DOWNLOAD_TYPES.has(file.type);
    if (!isImage && !isVideo && !isDownload) return;
    const holder = mk("div", "portfolio-media-item");
    card.appendChild(holder);
    if (isDownload && file.provider === "r2") {
      const fileName = typeof file.name === "string" && file.name ? file.name : "Download project file";
      const button = mk("button", "btn alt", "Download " + fileName), status = mk("p", "note");
      button.type = "button"; status.setAttribute("role", "status");
      if (Number.isFinite(file.size) && file.size > 0) status.textContent = Math.max(1, Math.ceil(file.size / 1024)) + " KB";
      button.onclick = async () => {
        button.disabled = true; status.textContent = "Preparing a secure download…";
        try {
          const url = await loadR2PortfolioMedia(post, file), link = document.createElement("a");
          link.href = url; link.download = fileName; link.rel = "noopener"; document.body.appendChild(link); link.click(); link.remove();
          setTimeout(() => releasePortfolioObjectUrl(url), 60_000);
          status.textContent = "Your download is starting.";
        } catch (error) {
          status.textContent = "Could not prepare download: " + error.message;
        } finally { button.disabled = false }
      };
      holder.appendChild(button); holder.appendChild(status); return;
    }
    if (!isImage && !isVideo) {
      holder.appendChild(mk("p", "note", "This download is not available in the current storage format."));
      return;
    }
    const displayName = (isImage ? "Project photo " : "Project video ") + (index + 1);
    const status = mk("p", "note");
    holder.appendChild(status);
    const attachMedia = url => {
      if (!holder.isConnected) { releasePortfolioObjectUrl(url); return }
      status.remove();
      const media = isImage ? mk("img") : mk("video");
      if (isImage) media.alt = displayName;
      else { media.controls = true; media.preload = "metadata"; media.setAttribute("aria-label", displayName) }
      media.src = url; holder.appendChild(media);
      holder.appendChild(mk("div", "meta", displayName));
    };
    if (file.provider === "r2" && isVideo) {
      const button = mk("button", "btn alt", "Load video");
      button.type = "button"; status.textContent = "Select Load video to retrieve this file from private storage.";
      button.onclick = async () => {
        button.disabled = true; status.textContent = "Loading " + displayName + "…";
        try { attachMedia(await loadR2PortfolioMedia(post, file)) }
        catch (error) {
          if (holder.isConnected) { status.textContent = "Could not load " + (file.name || "project media") + ": " + error.message; button.disabled = false }
        }
      };
      holder.appendChild(button);
      return;
    }
    const load = file.provider === "r2"
      ? loadR2PortfolioMedia(post, file)
      : F.st.getDownloadURL(F.st.ref(F.storage, file.path));
    load.then(attachMedia).catch(error => {
      if (holder.isConnected) status.textContent = "Could not load " + (file.name || "project media") + ": " + error.message;
    });
  });
}
function renderJobListings(a, L, emptyMessage, searchType) {
  if (user && RES === null && !RESLOADED) { RESLOADED = true; loadRes() }
  const resume = RES || {}, hasResume = !!(user && typeof resume.data === "string" && resume.data.startsWith("data:"));
  if (hasResume) startResumeMatching(resume, resumeMatchKey(resume));
  const isInternship = searchType === "internships", searchId = searchType + "Search";
  const listingLabel = isInternship ? (INTERNSHIP_TYPE_FILTER === "externships" ? "externships" : "internships") : "jobs";
  const completedCourses = courses.filter(course => programStatus(mine[course.id] || {}) === "completed");
  const completedProjects = (PRJ || []).filter(project => (mine["proj_" + project.id] || {}).projectDone);
  const categoryKey = value => String(value || "").trim().toLowerCase();
  const categoriesForCourses = list => new Set(list.map(course => categoryKey(course.category)).filter(Boolean));
  const suggestionCategories = {
    resume: categoriesForCourses(RESUME_MATCHES.map(match => match.course)),
    projects: categoriesForCourses(completedProjects.flatMap(project => (project.requires || []).map(id => courses.find(course => course.id === id)).filter(Boolean))),
    certificates: categoriesForCourses(completedCourses)
  };
  const available = { resume: hasResume, projects: completedProjects.length > 0, certificates: completedCourses.length > 0 };
  let selectedFilter = isInternship ? INTERNSHIPS_SUGGESTION_FILTER : JOBS_SUGGESTION_FILTER;
  if (selectedFilter !== "all" && !available[selectedFilter]) selectedFilter = "all";
  if (isInternship) INTERNSHIPS_SUGGESTION_FILTER = selectedFilter; else JOBS_SUGGESTION_FILTER = selectedFilter;

  const b = mk("div", "box");
  b.appendChild(mk("p", "note", user ? "Use the suggestion tabs to find roles by resume-matched course area, skills from projects you completed, or completed certification area. Suggestions are category matches, not predictions." : "Sign in and add a resume, complete projects, or complete certificates to personalize role suggestions."));
  if (JOBS && JOBS.updated) b.appendChild(mk("p", "note", "Last updated " + new Date(JOBS.updated).toLocaleDateString() + ". Always confirm details on the employer’s page."));
  a.appendChild(b);

  const searchLabel = mk("label", "sel"), search = mk("input");
  search.type = "search"; search.id = searchId; search.placeholder = "Search " + listingLabel + " by title, company, location, or skill"; search.setAttribute("aria-label", "Search " + listingLabel);
  search.value = isInternship ? INTERNSHIPS_SEARCH : JOBS_SEARCH;
  search.oninput = () => {
    if (isInternship) INTERNSHIPS_SEARCH = search.value; else JOBS_SEARCH = search.value;
    if (isInternship) INTERNSHIPS_PAGE = 1; else JOBS_PAGE = 1;
    render(); const next = $(searchId); if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length) }
  };
  searchLabel.appendChild(mk("span", "sel-l", "Search")); searchLabel.appendChild(search); a.appendChild(searchLabel);

  const panelId = searchType + "-suggestions-panel", tabList = mk("div", "suggestion-tabs"), tabButtons = [];
  tabList.setAttribute("role", "tablist"); tabList.setAttribute("aria-label", isInternship ? "Internship suggestions" : "Job suggestions");
  const options = [["all", "All"], ["resume", "Resume"], ["projects", "Completed projects"], ["certificates", "Completed certificates"]];
  options.forEach(([value, label]) => {
    const tab = mk("button", "suggestion-tab", label), tabId = searchType + "-suggestion-tab-" + value;
    tab.type = "button"; tab.id = tabId; tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", panelId);
    tab.setAttribute("aria-label", value === "all" ? "All listings" : "Suggested by " + (value === "resume" ? "resume" : value === "projects" ? "completed projects" : "completed certifications"));
    tab.disabled = value !== "all" && !available[value];
    tab.setAttribute("aria-selected", String(value === selectedFilter)); tab.tabIndex = value === selectedFilter ? 0 : -1;
    tab.onclick = () => {
      if (isInternship) { INTERNSHIPS_SUGGESTION_FILTER = value; INTERNSHIPS_PAGE = 1 }
      else { JOBS_SUGGESTION_FILTER = value; JOBS_PAGE = 1 }
      render();
      const selectedTab = $(tabId); if (selectedTab) selectedTab.focus();
    };
    tab.onkeydown = event => {
      const enabled = tabButtons.filter(button => !button.disabled), index = enabled.indexOf(tab);
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % enabled.length;
      else if (event.key === "ArrowLeft") next = (index + enabled.length - 1) % enabled.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = enabled.length - 1;
      else return;
      event.preventDefault(); enabled[next].focus(); enabled[next].click();
    };
    tabButtons.push(tab); tabList.appendChild(tab);
  });
  a.appendChild(tabList);

  const results = mk("section", "job-listings-results");
  results.id = panelId; results.setAttribute("role", "tabpanel"); results.tabIndex = 0;
  results.setAttribute("aria-labelledby", searchType + "-suggestion-tab-" + selectedFilter);
  if (user && hasResume && RESUME_MATCHING_FOR) results.appendChild(mk("p", "note", "Checking resume topics on this device…"));
  const term = search.value.trim().toLowerCase();
  const allCategories = new Set([...suggestionCategories.resume, ...suggestionCategories.projects, ...suggestionCategories.certificates]);
  const activeCategories = selectedFilter === "all" ? allCategories : suggestionCategories[selectedFilter];
  const scoreFor = (job, categories) => (job.tags || []).reduce((score, tag) => score + (categories.has(categoryKey(tag)) ? 1 : 0), 0);
  const filtered = L.filter(job => {
    const matchesSearch = !term || [job.title, job.company, job.location, job.summary, job.source, ...(job.tags || [])].filter(Boolean).join(" ").toLowerCase().includes(term);
    return matchesSearch && (selectedFilter === "all" || scoreFor(job, activeCategories) > 0);
  });
  if (!filtered.length) {
    let message = emptyMessage || "No listings are available right now.";
    if (term) message = selectedFilter === "all" ? "No listings match your search." : "No listings match both your search and selected suggestion.";
    else if (selectedFilter === "resume" && RESUME_MATCHING_FOR) message = "Checking resume topics…";
    else if (selectedFilter === "resume" && RESUME_MATCH_ERROR) message = RESUME_MATCH_ERROR;
    else if (selectedFilter === "resume") message = "No listings match your resume suggestion yet.";
    else if (selectedFilter === "projects") message = "No listings match the skill areas from your completed projects yet.";
    else if (selectedFilter === "certificates") message = "No listings match the areas from your completed certificates yet.";
    results.appendChild(mk("p", "note", message)); a.appendChild(results); return;
  }
  const score = job => scoreFor(job, activeCategories);
  const sorted = [...filtered].sort((x, y) => score(y) - score(x)), pageCount = Math.ceil(sorted.length / PER);
  let currentPage = isInternship ? INTERNSHIPS_PAGE : JOBS_PAGE;
  if (currentPage > pageCount) currentPage = pageCount;
  if (isInternship) INTERNSHIPS_PAGE = currentPage; else JOBS_PAGE = currentPage;
  results.appendChild(mk("p", "note", pageInfo(sorted.length, currentPage, listingLabel)));
  sorted.slice((currentPage - 1) * PER, currentPage * PER).forEach(job => {
    const d = mk("div", "card"), h = mk("h3");
    if (typeof job.url === "string" && job.url.startsWith("https://")) { const l = mk("a", null, job.title); l.href = job.url; l.target = "_blank"; l.rel = "noopener nofollow"; h.appendChild(l) } else h.textContent = job.title;
    [["resume", "Resume match"], ["projects", "Project match"], ["certificates", "Certification match"]].forEach(([source, label]) => {
      if (scoreFor(job, suggestionCategories[source])) h.appendChild(mk("span", "pill f", label));
    });
    if (job.source === "sample") h.appendChild(mk("span", "pill p", "Sample"));
    d.appendChild(h); d.appendChild(mk("div", "meta", [job.company, job.location, job.source !== "sample" ? job.source : ""].filter(Boolean).join(" • ")));
    if (job.summary) d.appendChild(mk("div", "meta", job.summary)); if ((job.tags || []).length) d.appendChild(mk("div", "meta", "Skills: " + job.tags.join(", ")));
    results.appendChild(d);
  });
  pager(results, sorted.length, currentPage, page => { if (isInternship) INTERNSHIPS_PAGE = page; else JOBS_PAGE = page; render(); window.scrollTo({ top: 0 }) }, listingLabel);
  if (L.some(job => job.source === "Adzuna")) { const p = mk("p", "note", "Listings by "); const l = mk("a", null, "Adzuna"); l.href = "https://www.adzuna.com"; l.target = "_blank"; l.rel = "noopener"; p.appendChild(l); p.appendChild(document.createTextNode(" (see Adzuna’s terms for the required logo).")); results.appendChild(p) }
  if (L.some(job => job.source === "USAJOBS")) results.appendChild(mk("p", "note", "Federal listings from USAJOBS.gov."));
  a.appendChild(results);
}
function jobs(a) { a.appendChild(mk("h2", null, "Jobs & internships")); renderJobListings(a, (JOBS && JOBS.jobs) || [], "", "jobs") }
function internships(a) {
  a.appendChild(mk("h2", null, "Internships"));
  a.appendChild(mk("p", "note", "Explore internship or externship opportunities. Listings are provided by third-party sources and should be confirmed with the employer."));
  const filterLabel = mk("label", "sel"), filter = mk("select"); filter.setAttribute("aria-label", "Opportunity type");
  [["internships", "Internships"], ["externships", "Externships"]].forEach(([value, label]) => {
    const option = mk("option", null, label); option.value = value; filter.appendChild(option);
  });
  filter.value = INTERNSHIP_TYPE_FILTER;
  filter.onchange = () => { INTERNSHIP_TYPE_FILTER = filter.value; INTERNSHIPS_PAGE = 1; render() };
  filterLabel.appendChild(mk("span", "sel-l", "Opportunity type")); filterLabel.appendChild(filter);
  const filters = mk("div", "dd"); filters.appendChild(filterLabel); a.appendChild(filters);
  const matches = (JOBS && JOBS.jobs) || [], pattern = INTERNSHIP_TYPE_FILTER === "externships" ? /\bexternships?\b/i : /\bintern(?:ship)?s?\b/i;
  const listings = matches.filter(job => pattern.test([job.title, job.summary].filter(Boolean).join(" ")));
  const emptyMessage = INTERNSHIP_TYPE_FILTER === "externships" ? "No externship listings are available right now. Check back later." : "No internship listings are available right now. Check back later.";
  renderJobListings(a, listings, emptyMessage, "internships");
}
async function loadMySupportMessages() {
  if (!user || MY_SUPPORT_LOADING) return;
  const uid = user.uid; MY_SUPPORT_LOADING = true; MY_SUPPORT_ERROR = "";
  try {
    const { collection, getDocs, query, where } = F.fs;
    const result = await getDocs(query(collection(F.db, "support"), where("uid", "==", uid)));
    if (user && user.uid === uid) MY_SUPPORT_MESSAGES = result.docs.map(item => Object.assign({ id: item.id }, item.data())).sort((left, right) => right.created - left.created);
  } catch (error) {
    if (user && user.uid === uid) { MY_SUPPORT_ERROR = "Couldn’t load your support messages: " + error.message; MY_SUPPORT_MESSAGES = [] }
  } finally {
    if (user && user.uid === uid) { MY_SUPPORT_LOADING = false; render() }
  }
}
async function loadSupportInbox() {
  if (!canManageSite() || SUPPORT_INBOX_LOADING) return;
  const uid = user.uid; SUPPORT_INBOX_LOADING = true; SUPPORT_INBOX_ERROR = "";
  try {
    const { collection, getDocs } = F.fs, result = await getDocs(collection(F.db, "support"));
    if (user && user.uid === uid && canManageSite()) SUPPORT_INBOX = result.docs.map(item => Object.assign({ id: item.id }, item.data())).sort((left, right) => right.created - left.created);
  } catch (error) {
    if (user && user.uid === uid) { SUPPORT_INBOX_ERROR = "Couldn’t load support inbox: " + error.message; SUPPORT_INBOX = [] }
  } finally {
    if (user && user.uid === uid) { SUPPORT_INBOX_LOADING = false; render() }
  }
}
function mySupportHistory(a) {
  if (MY_SUPPORT_MESSAGES === null && !MY_SUPPORT_LOADING) loadMySupportMessages();
  const box = mk("details", "box support-history"); box.open = MY_SUPPORT_OPEN;
  box.addEventListener("toggle", () => { MY_SUPPORT_OPEN = box.open });
  box.appendChild(mk("summary", null, "Your support requests"));
  const refresh = mk("button", "btn alt", "Refresh support history"); refresh.style.marginTop = "8px"; refresh.onclick = () => { MY_SUPPORT_MESSAGES = null; MY_SUPPORT_PAGE = 1; loadMySupportMessages(); render() }; box.appendChild(refresh);
  if (MY_SUPPORT_ERROR) box.appendChild(mk("p", "note", MY_SUPPORT_ERROR));
  else if (MY_SUPPORT_LOADING) box.appendChild(mk("p", "note", "Loading your support requests…"));
  else if (!MY_SUPPORT_MESSAGES || !MY_SUPPORT_MESSAGES.length) box.appendChild(mk("p", "note", "You haven’t sent any support requests yet."));
  else {
    const messages = MY_SUPPORT_MESSAGES || [], pages = Math.ceil(messages.length / PER);
    if (MY_SUPPORT_PAGE > pages) MY_SUPPORT_PAGE = pages;
    box.appendChild(mk("p", "note", pageInfo(messages.length, MY_SUPPORT_PAGE, "support requests")));
    messages.slice((MY_SUPPORT_PAGE - 1) * PER, MY_SUPPORT_PAGE * PER).forEach(item => {
      const card = mk("article", "card"); card.appendChild(mk("h3", null, item.type + " • " + new Date(item.created).toLocaleString()));
      card.appendChild(mk("p", null, item.text));
      if (item.response) {
        card.appendChild(mk("p", "note", "H3 Certified replied • " + new Date(item.respondedAt).toLocaleString()));
        card.appendChild(mk("p", null, item.response));
      } else card.appendChild(mk("p", "note", "Awaiting a reply. Replies appear here and are not emailed."));
      box.appendChild(card);
    });
    pager(box, messages.length, MY_SUPPORT_PAGE, page => { MY_SUPPORT_PAGE = page; MY_SUPPORT_OPEN = true; render() }, "support requests");
  }
  a.appendChild(box);
}
function support(a) {
  a.appendChild(mk("h2", null, "Support")); const f = mk("div", "box"); f.appendChild(mk("h3", null, "Ask a question or leave a comment"));
  const donation = mk("p", "note", "Want to help keep H3 Certified growing? "); const donationLink = mk("a", null, "Visit the Donations page"); donationLink.href = "#donations"; donation.appendChild(donationLink); a.appendChild(donation);
  if (!user) f.appendChild(mk("p", "note", on ? "Sign in to send a message." : "Messages turn on once accounts are set up."));
  else {
    const sel = mk("select"); SUPPORT_CATEGORIES.forEach(t => { const o = mk("option", null, t); o.value = t; sel.appendChild(o) });
    const ta = mk("textarea"); ta.rows = 4; ta.maxLength = 2000; ta.placeholder = "Your message"; ta.setAttribute("aria-label", "Message"); const b = mk("button", "btn", "Send");
    [sel, ta, b].forEach(e => { e.style.marginTop = "8px"; f.appendChild(e) });
    f.appendChild(mk("p", "note", "Replies are shown in your Support history and are not emailed."));
    b.onclick = async () => { const t = ta.value.trim(), name = (user.displayName || user.email.split("@")[0]).slice(0, 60); if (!t) { msg = "Write a message first."; render(); return } b.disabled = true; try { assertContentAllowed(t, name); await F.fs.addDoc(F.fs.collection(F.db, "support"), { uid: user.uid, name, type: sel.value, text: t, created: Date.now() }); MY_SUPPORT_MESSAGES = null; MY_SUPPORT_PAGE = 1; MY_SUPPORT_OPEN = true; msg = "Thanks! Your message was sent." } catch (e) { msg = "Couldn’t send: " + e.message } render() }
  }
  a.appendChild(f);
  if (user) mySupportHistory(a);
}
function updates(a) {
  a.appendChild(mk("h2", null, "Site updates"));
  if (!RELEASE_NOTES_LOADED || (on && !SITE_UPDATES_LOADED)) { a.appendChild(mk("p", "note", "Loading updates…")); return }
  if (RELEASE_NOTES_ERROR) a.appendChild(mk("p", "note", RELEASE_NOTES_ERROR));
  if (on && SITE_UPDATES_ERROR) a.appendChild(mk("p", "note", SITE_UPDATES_ERROR));
  const search = mk("input"); search.type = "search"; search.id = "updateSearch"; search.placeholder = "Search updates"; search.value = UPDATE_SEARCH; search.setAttribute("aria-label", "Search updates"); search.style.marginTop = "8px";
  search.oninput = () => {
    UPDATE_SEARCH = search.value; UPDATE_HISTORY_PAGE = 1; UPDATE_HISTORY_OPEN = true; render();
    const next = $("updateSearch"); if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length) }
  };
  a.appendChild(search);
  const allItems = publicUpdateHistory(), query = UPDATE_SEARCH.trim().toLowerCase();
  const historyItems = allItems.filter(item => !query || [item.title, item.body, item.version, item.name, updateVersionLabel(item), updateDateTime(item.created)].join(" ").toLowerCase().includes(query));
  if (!allItems.length) { a.appendChild(mk("p", "note", "No updates have been posted yet.")); return }
  if (!historyItems.length) { a.appendChild(mk("p", "note", "No updates match “" + UPDATE_SEARCH.trim() + "”.")); return }
  const pageSize = PER, pageCount = Math.ceil(historyItems.length / pageSize);
  UPDATE_HISTORY_PAGE = Math.min(UPDATE_HISTORY_PAGE, pageCount);
  const start = (UPDATE_HISTORY_PAGE - 1) * pageSize, pageItems = historyItems.slice(start, start + pageSize);
  const history = mk("details", "box update-history"); history.open = UPDATE_HISTORY_OPEN;
  history.addEventListener("toggle", () => { UPDATE_HISTORY_OPEN = history.open });
  history.appendChild(mk("summary", null, "Update history — showing " + (start + 1) + "–" + (start + pageItems.length) + " of " + historyItems.length + (query ? " matching updates" : "")));
  pageItems.forEach(item => {
    const card = mk("article", "card"); card.appendChild(mk("h3", null, item.title));
    const revised = item.updated && item.updated !== item.created ? " • Revised " + updateDateTime(item.updated) : "";
    card.appendChild(mk("div", "meta", updateVersionLabel(item) + " • Published " + updateDateTime(item.created) + revised + (item.name ? " • " + item.name : "")));
    const body = mk("div", null, item.body); body.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere"; card.appendChild(body); history.appendChild(card);
  });
  if (pageCount > 1) {
    const controls = mk("div", "pager"), previous = mk("button", "btn alt", "Previous 15"), page = mk("span", "note", "Page " + UPDATE_HISTORY_PAGE + " of " + pageCount), next = mk("button", "btn alt", "Next 15");
    previous.disabled = UPDATE_HISTORY_PAGE === 1; previous.onclick = () => { UPDATE_HISTORY_PAGE--; render() };
    next.disabled = UPDATE_HISTORY_PAGE === pageCount; next.onclick = () => { UPDATE_HISTORY_PAGE++; render() };
    controls.appendChild(previous); controls.appendChild(page); controls.appendChild(next); history.appendChild(controls);
  }
  a.appendChild(history);
}
function donations(a) { a.appendChild(mk("h2", null, "Donations")); loadHtml(a, "content/donations.html", "Thank you for supporting H3 Certified.", "donations") }
function pageInfo(total, cur, label) { const pages = Math.ceil(total / PER); return "Showing " + ((cur - 1) * PER + 1) + "–" + Math.min(total, cur * PER) + " of " + total + " " + (label || "programs") + (pages > 1 ? " · Page " + cur + " of " + pages : "") }
function pager(a, total, cur, go, label) {
  const pages = Math.ceil(total / PER); if (pages < 2) return;
  const bar = mk("div", "pager"); bar.setAttribute("role", "navigation"); bar.setAttribute("aria-label", "Pages");
  const btn = (t, p, dis, isCur, label) => { const x = mk("button", "pg" + (isCur ? " cur" : ""), t); x.setAttribute("aria-label", label); if (isCur) x.setAttribute("aria-current", "page"); x.disabled = !!dis; x.onclick = () => go(p); bar.appendChild(x) };
  btn("‹ Previous", cur - 1, cur === 1, false, "Previous page");
  for (let p = 1; p <= pages; p++) btn(String(p), p, false, p === cur, "Page " + p);
  btn("Next ›", cur + 1, cur === pages, false, "Next page");
  a.appendChild(bar); a.appendChild(mk("p", "note", pageInfo(total, cur, label))).style.textAlign = "center";
}
function programStatus(m) {
  return m.completed || m.status === "completed" ? "completed" : m.status === "progress" ? "progress" : "saved";
}
function setProgramStatus(id, status) {
  const m = mine[id] || {};
  return put(id, { status, completed: status === "completed", completedAt: status === "completed" ? (m.completedAt || Date.now()) : null });
}
function programStatusSelect(course, accountView) {
  const select = mk("select", "program-status-select" + (accountView ? " account-status-select" : ""));
  select.setAttribute("aria-label", "Status for " + course.title);
  [["saved", "Saved"], ["progress", "In progress"], ["completed", "Completed"]].forEach(([value, label]) => {
    const option = mk("option", null, label); option.value = value; select.appendChild(option);
  });
  select.value = programStatus(mine[course.id] || {});
  select.onchange = async () => {
    const saved = await setProgramStatus(course.id, select.value);
    if (!saved) select.value = programStatus(mine[course.id] || {});
  };
  return select;
}
function library(a) {
  a.appendChild(mk("h2", null, "My library"));
  if (!user) { a.appendChild(mk("p", "note", "Sign in to save programs and build your library.")); const b = mk("button", "btn", "Sign in"); b.onclick = () => { location.hash = "account" }; a.appendChild(b); return }
  a.appendChild(mk("p", "note", "Keep private notes and next steps for each program in your library. Only you can view them."));
  const L = courses.filter(c => (mine[c.id] || {}).saved); if (!L.length) a.appendChild(mk("p", "note", "Nothing saved yet. Use “Add to library” on any program in Browse."));
  const lp = Math.max(1, Math.ceil(L.length / PER)); if (pageLib > lp) pageLib = lp; if (L.length > PER) a.appendChild(mk("p", "note", pageInfo(L.length, pageLib)));
  L.slice((pageLib - 1) * PER, pageLib * PER).forEach(c => {
    a.appendChild(card(c)); const m = mine[c.id] || {}, w = mk("div", "box"); w.style.marginTop = "-6px";
    const st = programStatusSelect(c, false);
    const dt = mk("input"); dt.type = "date"; dt.value = m.target || ""; dt.setAttribute("aria-label", "Target date for " + c.title); dt.style.marginTop = "8px"; dt.onchange = () => put(c.id, { target: dt.value });
    const nt = mk("textarea"); nt.rows = 3; nt.maxLength = 1000; nt.placeholder = "Personal notes about this program"; nt.value = m.note || ""; nt.setAttribute("aria-label", "Personal notes for " + c.title); nt.style.marginTop = "8px"; nt.onchange = () => put(c.id, { note: nt.value.trim() });
    const ns = mk("textarea"); ns.rows = 3; ns.maxLength = 1000; ns.placeholder = "Next steps or things to look into"; ns.value = m.nextSteps || ""; ns.setAttribute("aria-label", "Next steps for " + c.title); ns.style.marginTop = "8px"; ns.onchange = () => put(c.id, { nextSteps: ns.value.trim() });
    [st, dt, nt, ns].forEach(e => w.appendChild(e)); a.appendChild(w)
  });
  pager(a, L.length, pageLib, p => { pageLib = p; render(); window.scrollTo({ top: 0 }) });
}
function legal(a, k) {
  const titles = { privacy: "Privacy Policy", cookies: "Cookie Policy", terms: "Terms and Conditions" };
  a.appendChild(mk("h2", null, titles[k])); loadHtml(a, "content/" + k + ".html", "Coming soon.", k);
}
const isNew = c => c.added && (Date.now() - new Date(c.added)) < 14 * 864e5;
const srt = (x, y) => sortBy === "new" ? String(y.added || "").localeCompare(String(x.added || "")) : sortBy === "az" ? x.title.localeCompare(y.title) : 0;
function reportBtn(type, id) { const b = mk("button", "lnk", "Report"); b.style.marginLeft = "12px"; b.onclick = async () => { try { await F.fs.setDoc(F.fs.doc(F.db, "reports", type + "_" + id), { uid: user.uid, type, targetId: id, created: Date.now() }); b.textContent = "Reported, thank you"; b.disabled = true } catch (e) { msg = "Couldn’t send report (it may already be reported): " + e.message; render() } }; return b }
const ukey = s => String(s || "").trim().toLowerCase(), uok = s => /^[A-Za-z0-9_]{3,20}$/.test(s);
async function claimName(name, u) {
  assertContentAllowed(name);
  const { doc, getDoc, writeBatch } = F.fs, key = ukey(name), ref = doc(F.db, "usernames", key), snap = await getDoc(ref);
  if (snap.exists() && snap.data().uid !== u.uid) throw new Error("That username is taken. Try another.");
  const pref = doc(F.db, "users", u.uid, "programs", "profile"), old = (await getDoc(pref)).data()?.usernameKey, b = writeBatch(F.db);
  if (!snap.exists()) b.set(ref, { uid: u.uid }); if (old && old !== key) b.delete(doc(F.db, "usernames", old));
  b.set(pref, { usernameKey: key }, { merge: true });
  await b.commit(); await F.au.updateProfile(u, { displayName: name });
  if (user && user.uid === u.uid) mine.profile = Object.assign(mine.profile || {}, { usernameKey: key });
}
async function loadPR() { try { const { getDocs, collection, query, limit } = F.fs; const s = await getDocs(query(collection(F.db, "projectRatings"), limit(200))); PR = {}; s.forEach(d => { const r = d.data(); (PR[r.projectId] = PR[r.projectId] || []).push(r) }); render() } catch (e) { msg = "Couldn’t load project ratings: " + e.message; render() } }
async function ratePrj(id, u, d) { try { await F.fs.setDoc(F.fs.doc(F.db, "projectRatings", id + "_" + user.uid), { projectId: id, uid: user.uid, usefulness: +u, difficulty: +d, updated: Date.now() }); msg = "Rating saved."; await loadPR() } catch (e) { msg = "Couldn’t save rating: " + e.message; render() } }
const PORTFOLIO_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]), PORTFOLIO_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const PORTFOLIO_DOWNLOAD_MIME = new Map([
  ["pdf", "application/pdf"], ["zip", "application/zip"], ["txt", "text/plain"],
  ["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
]);
const PORTFOLIO_DOWNLOAD_TYPES = new Set(PORTFOLIO_DOWNLOAD_MIME.values());
const PORTFOLIO_MIME_BY_EXTENSION = new Map([
  ["jpg", "image/jpeg"], ["jpeg", "image/jpeg"], ["png", "image/png"], ["webp", "image/webp"], ["gif", "image/gif"],
  ["mp4", "video/mp4"], ["webm", "video/webm"], ["mov", "video/quicktime"],
  ...PORTFOLIO_DOWNLOAD_MIME
]);
function portfolioFileType(file) {
  const extension = String(file.name || "").split(".").pop().toLowerCase(), type = PORTFOLIO_MIME_BY_EXTENSION.get(extension);
  if (!type || (file.type && file.type !== type && !PORTFOLIO_DOWNLOAD_MIME.has(extension))) {
    throw new Error(file.name + " is not a supported file. Use JPG, PNG, WebP, GIF, MP4, WebM, MOV, PDF, ZIP, TXT, or DOCX.");
  }
  return type;
}
function validatePortfolioFiles(files) {
  if (files.length > 5) throw new Error("Choose no more than 5 photos, videos, or download files.");
  const types = files.map(portfolioFileType);
  if (files.length && !types.some(type => PORTFOLIO_IMAGE_TYPES.has(type) || PORTFOLIO_DOWNLOAD_TYPES.has(type))) {
    throw new Error("Add at least one project photo or downloadable file (PDF, ZIP, TXT, or DOCX).");
  }
  files.forEach(file => {
    const type = portfolioFileType(file);
    if (!file.size) throw new Error(file.name + " is empty.");
    if (PORTFOLIO_IMAGE_TYPES.has(type)) {
      if (file.size > 10 * 1024 * 1024) throw new Error(file.name + " is larger than the 10 MB image limit.");
    } else if (PORTFOLIO_VIDEO_TYPES.has(type)) {
      if (file.size > 50 * 1024 * 1024) throw new Error(file.name + " is larger than the 50 MB video limit.");
    } else if (PORTFOLIO_DOWNLOAD_TYPES.has(type)) {
      if (file.size > 25 * 1024 * 1024) throw new Error(file.name + " is larger than the 25 MB download limit.");
    }
  });
}
function uploadPortfolioFile(postId, file, type, onProgress, index) {
  return user.getIdToken().then(token => new Promise((resolve, reject) => {
    const slot = String(index + 1).padStart(2, "0"), endpoint = PORTFOLIO_STORAGE_URL.replace(/\/+$/, "");
    const request = new XMLHttpRequest();
    request.open("POST", endpoint + "/upload/" + encodeURIComponent(postId) + "/" + slot);
    request.timeout = 5 * 60 * 1000;
    request.setRequestHeader("Authorization", "Bearer " + token);
    request.setRequestHeader("Content-Type", type);
    request.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    request.upload.onprogress = event => {
      if (event.lengthComputable) onProgress(index, event.loaded / event.total);
    };
    request.onload = () => {
      let result;
      try { result = JSON.parse(request.responseText) }
      catch { reject(new Error("The portfolio storage service returned an unreadable response.")); return }
      if (request.status < 200 || request.status >= 300) { reject(new Error(result.error || "File upload failed (HTTP " + request.status + ").")); return }
      const expectedPath = "portfolio/" + user.uid + "/" + postId + "/" + slot + "-media";
      if (!result || result.provider !== "r2" || result.path !== expectedPath || result.type !== type
        || typeof result.name !== "string" || result.size !== file.size) {
        reject(new Error("The portfolio storage service returned invalid file details.")); return;
      }
      resolve(result);
    };
    request.onerror = () => reject(new Error("Could not reach the portfolio storage service. Check the Worker URL and allowed site origins."));
    request.ontimeout = () => reject(new Error("The file upload timed out. Try again with a smaller file."));
    request.send(file);
  }));
}
async function portfolioStorageRequest(method, path) {
  if (!PORTFOLIO_STORAGE_URL) throw new Error("Portfolio file storage is not configured.");
  if (!user) throw new Error("Sign in to access portfolio files.");
  const token = await user.getIdToken();
  const response = await fetch(PORTFOLIO_STORAGE_URL.replace(/\/+$/, "") + path, {
    method,
    headers: { "Authorization": "Bearer " + token }
  });
  if (!response.ok) {
    let message = "Portfolio file request failed (HTTP " + response.status + ").";
    if ((response.headers.get("Content-Type") || "").includes("application/json")) {
      const result = await response.json();
      if (result && result.error) message = result.error;
    }
    throw new Error(message);
  }
  return response;
}
function releasePortfolioObjectUrl(url) {
  if (!PORTFOLIO_OBJECT_URLS.has(url)) return;
  URL.revokeObjectURL(url); PORTFOLIO_OBJECT_URLS.delete(url);
}
async function loadR2PortfolioMedia(post, file) {
  const slot = portfolioMediaSlot(file, post);
  const response = await portfolioStorageRequest("GET", "/media/" + encodeURIComponent(post.uid) + "/" + encodeURIComponent(post.id) + "/" + slot);
  const contentType = (response.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== file.type) throw new Error("The portfolio storage service returned an unexpected file type.");
  const url = URL.createObjectURL(await response.blob());
  PORTFOLIO_OBJECT_URLS.add(url);
  return url;
}
function portfolioMediaSlot(file, post) {
  const prefix = "portfolio/" + post.uid + "/" + post.id + "/";
  if (typeof file.path !== "string" || !file.path.startsWith(prefix)) throw new Error("This portfolio file reference is invalid.");
  const slot = file.path.slice(prefix.length).replace(/-media$/, "");
  if (!/^0[1-5]$/.test(slot)) throw new Error("This portfolio file reference is invalid.");
  return slot;
}
async function removeR2PortfolioMedia(path, ownerUid, postId) {
  const slot = path.slice(("portfolio/" + ownerUid + "/" + postId + "/").length).replace(/-media$/, "");
  if (!/^0[1-5]$/.test(slot)) throw new Error("This portfolio file reference is invalid.");
  await portfolioStorageRequest("DELETE", "/remove/" + encodeURIComponent(ownerUid) + "/" + encodeURIComponent(postId) + "/" + slot);
}
async function loadPosts(reset) {
  if (!F || !user) return;
  if (POSTS_LOADING) { if (reset) POSTS_REFRESH_AFTER_LOAD = true; return }
  if (!reset && POSTSLOADED && !POSTS_HAS_MORE) return;
  if (reset) { POSTS = []; POSTS_CURSOR = null; POSTS_HAS_MORE = true; POSTS_PAGE = 1; POSTS_ERROR = "" }
  POSTS_LOADING = true; POSTS_ERROR = "";
  try {
    const { getDocs, collection, query, orderBy, limit, startAfter } = F.fs, constraints = [orderBy("created", "desc"), limit(PER)];
    if (POSTS_CURSOR) constraints.push(startAfter(POSTS_CURSOR));
    const result = await getDocs(query(collection(F.db, "portfolio"), ...constraints));
    result.forEach(item => POSTS.push(Object.assign({ id: item.id }, item.data())));
    POSTS_CURSOR = result.docs.length ? result.docs[result.docs.length - 1] : POSTS_CURSOR;
    POSTS_HAS_MORE = result.docs.length === PER;
  } catch (error) {
    POSTS_ERROR = "Couldn’t load uploads: " + error.message; msg = POSTS_ERROR;
  } finally {
    POSTS_LOADING = false; POSTSLOADED = true; render();
    if (POSTS_REFRESH_AFTER_LOAD) { POSTS_REFRESH_AFTER_LOAD = false; loadPosts(true) }
  }
}
async function loadPortfolioProfile(username) {
  if (!user || !F) return;
  PORTFOLIO_PROFILE_PAGE = 1;
  const state = { key: username, loading: true, uid: null, name: username, posts: [], error: "" };
  PORTFOLIO_PROFILE_STATE = state; render();
  try {
    const { doc, getDoc, collection, query, where, getDocs } = F.fs;
    const usernameDoc = await getDoc(doc(F.db, "usernames", username));
    if (!usernameDoc.exists()) { state.loading = false; render(); return }
    state.uid = usernameDoc.data().uid;
    const results = await getDocs(query(collection(F.db, "portfolio"), where("uid", "==", state.uid)));
    state.posts = results.docs.map(item => Object.assign({ id: item.id }, item.data())).sort((left, right) => right.created - left.created);
    state.name = state.posts.length ? state.posts[0].name : username;
    state.loading = false;
  } catch (error) {
    state.loading = false; state.error = "Couldn’t load this portfolio: " + error.message;
  }
  if (PORTFOLIO_PROFILE_ROUTE === username) render();
}
async function loadPortfolioComments(postId, force) {
  if (!user || !F) return;
  const state = PORTFOLIO_COMMENTS[postId] || (PORTFOLIO_COMMENTS[postId] = { loaded: false, loading: false, comments: [] });
  if (state.loading || (state.loaded && !force)) return;
  state.loading = true; state.error = ""; render();
  try {
    const { collection, query, orderBy, limit, getDocs } = F.fs;
    const results = await getDocs(query(collection(F.db, "portfolio", postId, "comments"), orderBy("created", "desc"), limit(50)));
    state.comments = results.docs.map(item => Object.assign({ id: item.id }, item.data())).reverse();
    state.loaded = true;
  } catch (error) {
    state.error = "Couldn’t load comments: " + error.message;
  } finally {
    state.loading = false; render();
  }
}
async function postPortfolioComment(postId, text) {
  try {
    const name = (user.displayName || user.email.split("@")[0]).slice(0, 60);
    assertContentAllowed(name, text);
    const comments = F.fs.collection(F.db, "portfolio", postId, "comments"), ref = F.fs.doc(comments);
    await F.fs.setDoc(ref, { uid: user.uid, name, text, created: Date.now() });
    msg = "Comment posted."; await loadPortfolioComments(postId, true);
  } catch (error) {
    const state = PORTFOLIO_COMMENTS[postId] || (PORTFOLIO_COMMENTS[postId] = { loaded: true, loading: false, comments: [] });
    state.error = "Couldn’t post comment: " + error.message; msg = state.error; render();
  }
}
async function deletePortfolioComment(postId, commentId) {
  try {
    await F.fs.deleteDoc(F.fs.doc(F.db, "portfolio", postId, "comments", commentId));
    msg = "Comment deleted."; await loadPortfolioComments(postId, true);
  } catch (error) { msg = "Couldn’t delete comment: " + error.message; render() }
}
async function publish(title, projectId, certificationId, body, instructions, files, onProgress, copiedFrom) {
  if (!title || !body) throw new Error("Add a project title and description.");
  if (files.length) throw new Error("Photo, video, and file uploads are an unreleased feature. Publish without media for now.");
  const certification = certificationId ? courses.find(course => {
    const progress = mine[course.id] || {};
    return course.id === certificationId && (progress.saved || progress.status === "progress" || progress.status === "completed" || progress.completed);
  }) : null;
  if (certificationId && !certification) throw new Error("Select a certification saved in your library, in progress, or marked complete.");
  assertContentAllowed(title, body, instructions, user.displayName || "member", files.map(file => file.name), certification && [certification.title, certification.provider]);
  validatePortfolioFiles(files);
  const postRef = F.fs.doc(F.fs.collection(F.db, "portfolio")), uploaded = [], media = [];
  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i], type = portfolioFileType(file);
      const uploadedFile = await uploadPortfolioFile(postRef.id, file, type, onProgress, i);
      uploaded.push(uploadedFile);
      media.push({ path: uploadedFile.path, type, provider: "r2", name: uploadedFile.name, size: uploadedFile.size });
    }
    const post = { uid: user.uid, name: (user.displayName || "member").slice(0, 60), title, body, projectId, instructions, media, created: Date.now() };
    if (certification) {
      const progress = mine[certification.id] || {};
      const status = progress.completed || progress.status === "completed" ? "completed" : progress.status === "progress" ? "in-progress" : "saved";
      post.certification = { id: certification.id, title: certification.title, provider: certification.provider, status };
    }
    if (copiedFrom) { post.copiedFrom = copiedFrom.id; post.copiedFromName = copiedFrom.name }
    await F.fs.setDoc(postRef, post);
  } catch (error) {
    const cleanup = await Promise.allSettled(uploaded.map(file => removeR2PortfolioMedia(file.path, user.uid, postRef.id))), failedCleanup = cleanup.find(result => result.status === "rejected");
    if (failedCleanup) throw new Error(error.message + " Some uploaded files could not be removed: " + failedCleanup.reason.message);
    throw error;
  }
  msg = "Project published."; await loadPosts(true);
  if (PORTFOLIO_PROFILE_ROUTE) await loadPortfolioProfile(PORTFOLIO_PROFILE_ROUTE);
}
async function delPost(id, media, postUid, throwOnError) {
  try {
    const prefix = "portfolio/" + (postUid || user.uid) + "/" + id + "/";
    const files = Array.isArray(media) ? media.filter(file => file && typeof file.path === "string" && file.path.startsWith(prefix)) : [];
    await Promise.all(files.map(async file => {
      try {
        if (file.provider === "r2") await removeR2PortfolioMedia(file.path, postUid || user.uid, id);
        else await F.st.deleteObject(F.st.ref(F.storage, file.path));
      }
      catch (error) { if (error.code !== "storage/object-not-found") throw error }
    }));
    const comments = await F.fs.getDocs(F.fs.collection(F.db, "portfolio", id, "comments"));
    for (const comment of comments.docs) await F.fs.deleteDoc(comment.ref);
    const likes = await F.fs.getDocs(F.fs.collection(F.db, "portfolio", id, "likes"));
    for (const like of likes.docs) await F.fs.deleteDoc(like.ref);
    await F.fs.deleteDoc(F.fs.doc(F.db, "portfolio", id)); await loadPosts(true);
    if (PORTFOLIO_PROFILE_ROUTE) await loadPortfolioProfile(PORTFOLIO_PROFILE_ROUTE);
    return true;
  } catch (error) {
    if (throwOnError) throw error;
    msg = "Couldn’t delete portfolio entry: " + error.message; render(); return false;
  }
}
function rateForm(p) {
  const own = (PR[p.id] || []).find(r => r.uid === user.uid), w = mk("div", "rev");
  const sel = (label, v) => { w.appendChild(mk("div", "meta", label)); const s = mk("select"); s.setAttribute("aria-label", label); s.style.cssText = "width:100%;padding:8px;border:2px solid var(--bd);background:var(--field);color:var(--tx);margin-bottom:6px"; [5, 4, 3, 2, 1].forEach(n => { const o = mk("option", null, n + " – " + stars(n)); o.value = n; s.appendChild(o) }); s.value = v; w.appendChild(s); return s };
  const u = sel("How useful was it? (5 = very useful)", own ? own.usefulness : 4), d = sel("How difficult was it? (5 = very hard)", own ? own.difficulty : 3);
  const b = mk("button", "btn", own ? "Update rating" : "Save rating"); b.onclick = () => ratePrj(p.id, u.value, d.value); w.appendChild(b); return w;
}
function openPhotoCrop(image, objectUrl, returnFocus) {
  const previewSize = 280, overlay = mk("div", "photo-crop-backdrop"), dialog = mk("section", "photo-crop-dialog");
  overlay.id = "photoCrop"; dialog.setAttribute("role", "dialog"); dialog.setAttribute("aria-modal", "true"); dialog.setAttribute("aria-labelledby", "photo-crop-title");
  const title = mk("h2", null, "Crop and rotate profile photo"); title.id = "photo-crop-title"; dialog.appendChild(title);
  dialog.appendChild(mk("p", "note", "Drag the image to position it. Use the zoom slider or arrow keys to adjust the crop."));
  const canvas = mk("canvas", "photo-crop-preview"); canvas.width = canvas.height = previewSize; canvas.tabIndex = 0; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", "Crop preview. Drag the image or use arrow keys to move it.");
  dialog.appendChild(canvas);
  const ctx = canvas.getContext("2d"), controls = mk("div", "photo-crop-controls"), rotateLeft = mk("button", "btn alt", "Rotate left"), rotateRight = mk("button", "btn alt", "Rotate right");
  rotateLeft.type = rotateRight.type = "button"; controls.appendChild(rotateLeft); controls.appendChild(rotateRight);
  const zoomLabel = mk("label", "photo-zoom"), zoomText = mk("span", null, "Zoom"), zoom = mk("input");
  zoom.type = "range"; zoom.min = "1"; zoom.max = "3"; zoom.step = ".01"; zoom.value = "1"; zoom.setAttribute("aria-label", "Crop zoom"); zoomLabel.appendChild(zoomText); zoomLabel.appendChild(zoom); controls.appendChild(zoomLabel); dialog.appendChild(controls);
  const status = mk("p", "photo-crop-status"); status.setAttribute("role", "status"); dialog.appendChild(status);
  const actions = mk("div", "photo-crop-actions"), cancel = mk("button", "btn alt", "Cancel"), save = mk("button", "btn", "Use photo");
  cancel.type = save.type = "button"; actions.appendChild(cancel); actions.appendChild(save); dialog.appendChild(actions);
  let rotation = 0, scale = 1, offsetX = 0, offsetY = 0, drag = null;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const draw = target => {
    if (!ctx) throw new Error("Your browser could not create a photo preview.");
    const size = target.width, ratio = size / previewSize, angle = rotation * Math.PI / 180;
    const rotatedWidth = image.naturalWidth * Math.abs(Math.cos(angle)) + image.naturalHeight * Math.abs(Math.sin(angle));
    const rotatedHeight = image.naturalWidth * Math.abs(Math.sin(angle)) + image.naturalHeight * Math.abs(Math.cos(angle));
    const baseScale = Math.max(previewSize / rotatedWidth, previewSize / rotatedHeight);
    const maxX = Math.max(0, (rotatedWidth * baseScale * scale - previewSize) / 2);
    const maxY = Math.max(0, (rotatedHeight * baseScale * scale - previewSize) / 2);
    offsetX = clamp(offsetX, -maxX, maxX); offsetY = clamp(offsetY, -maxY, maxY);
    const context = target.getContext("2d"); if (!context) throw new Error("Your browser could not create the cropped photo.");
    context.fillStyle = "#fff"; context.fillRect(0, 0, size, size); context.save();
    context.translate(size / 2 + offsetX * ratio, size / 2 + offsetY * ratio); context.rotate(angle); context.scale(baseScale * scale * ratio, baseScale * scale * ratio);
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2); context.restore();
  };
  const redraw = () => { try { draw(canvas); status.textContent = "" } catch (error) { status.textContent = error.message } };
  const rotate = degrees => { rotation = (rotation + degrees + 360) % 360; redraw() };
  rotateLeft.onclick = () => rotate(-90); rotateRight.onclick = () => rotate(90);
  zoom.oninput = () => { scale = Number(zoom.value); redraw() };
  canvas.addEventListener("pointerdown", event => {
    drag = { x: event.clientX, y: event.clientY, offsetX, offsetY }; canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag) return;
    const rect = canvas.getBoundingClientRect();
    offsetX = drag.offsetX + (event.clientX - drag.x) * previewSize / rect.width;
    offsetY = drag.offsetY + (event.clientY - drag.y) * previewSize / rect.height; redraw();
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => canvas.addEventListener(type, () => { drag = null }));
  canvas.addEventListener("keydown", event => {
    const step = event.shiftKey ? 1 : 10;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "ArrowLeft") offsetX -= step;
    if (event.key === "ArrowRight") offsetX += step;
    if (event.key === "ArrowUp") offsetY -= step;
    if (event.key === "ArrowDown") offsetY += step;
    redraw();
  });
  const inertElements = Array.from(document.body.children).filter(element => element !== overlay).map(element => ({ element, wasInert: element.inert }));
  const close = () => {
    overlay.remove(); inertElements.forEach(({ element, wasInert }) => { element.inert = wasInert });
    document.body.classList.remove("photo-crop-open"); URL.revokeObjectURL(objectUrl);
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  };
  cancel.onclick = close;
  save.onclick = async () => {
    save.disabled = true; status.textContent = "Preparing photo…";
    try {
      const output = document.createElement("canvas"); output.width = output.height = 200; draw(output);
      const photo = output.toDataURL("image/jpeg", .82); close(); await put("profile", { photo });
    } catch (error) { status.textContent = "Could not crop the photo: " + error.message; save.disabled = false }
  };
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); close(); return }
    if (event.key !== "Tab") return;
    const focusable = Array.from(dialog.querySelectorAll("button:not(:disabled), input:not(:disabled), canvas[tabindex]"));
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  });
  overlay.appendChild(dialog); inertElements.forEach(({ element }) => { element.inert = true });
  document.body.classList.add("photo-crop-open"); document.body.appendChild(overlay); redraw(); zoom.focus();
}
function photoBox(a) {
  const pr = mine.profile || {}, bx = mk("div", "box"); bx.appendChild(mk("h3", null, "Profile picture"));
  const row = mk("div", "item"); row.style.borderBottom = "0";
  const icon = path => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    svg.setAttribute("fill", "none"); svg.setAttribute("stroke", "currentColor"); svg.setAttribute("stroke-width", "1.8"); svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    const shape = document.createElementNS("http://www.w3.org/2000/svg", "path"); shape.setAttribute("d", path); svg.appendChild(shape); return svg;
  };
  const sh = "width:96px;height:96px;border-radius:50%;border:2px solid var(--bd);flex:none;";
  if (typeof pr.photo === "string" && pr.photo.startsWith("data:image/")) { const im = mk("img"); im.alt = "Your profile picture"; im.src = pr.photo; im.style.cssText = sh + "object-fit:cover"; row.appendChild(im) }
  else { const ph = mk("div", null, (user.displayName || user.email || "?").charAt(0).toUpperCase()); ph.style.cssText = sh + "background:var(--soft);color:var(--tx);display:flex;align-items:center;justify-content:center;font-size:2rem"; row.appendChild(ph) }
  const side = mk("div"); side.style.flex = "1"; const choose = mk("label", "photo-picker"), fi = mk("input");
  choose.appendChild(icon("M4 5h16v14H4z M5 16l4-4 3 3 2-2 5 5 M18 3v6 M15 6h6")); choose.appendChild(mk("span", null, "Choose photo"));
  fi.type = "file"; fi.accept = "image/*"; fi.className = "photo-file"; fi.setAttribute("aria-label", "Choose a profile picture"); choose.appendChild(fi); side.appendChild(choose);
  fi.onchange = () => {
    const f = fi.files[0]; fi.value = ""; if (!f) return; if (!f.type.startsWith("image/")) { msg = "Choose an image file."; render(); return }
    const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => openPhotoCrop(i, u, fi);
    i.onerror = () => { URL.revokeObjectURL(u); msg = "Couldn’t read that image."; render() }; i.src = u
  };
  if (pr.photo) { const x = mk("button", "lnk photo-remove"); x.appendChild(icon("M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6 M14 11v6")); x.appendChild(document.createTextNode("Remove photo")); x.style.marginTop = "8px"; x.onclick = () => put("profile", { photo: null }); side.appendChild(x) }
  row.appendChild(side); bx.appendChild(row); a.appendChild(bx);
}
async function loadRes() { try { const s = await F.fs.getDoc(F.fs.doc(F.db, "users", user.uid, "files", "resume")); RES = s.exists() ? s.data() : {} } catch (e) { RES = {}; msg = "Couldn’t load resume: " + e.message } render() }
async function saveRes(p) { try { assertContentAllowed(p.name || ""); await F.fs.setDoc(F.fs.doc(F.db, "users", user.uid, "files", "resume"), p, { merge: true }); RES = Object.assign(RES || {}, p); RESUME_MATCH_KEY = ""; RESUME_MATCHING_FOR = ""; RESUME_MATCHES = []; RESUME_MATCH_ERROR = ""; RESUME_MATCH_FILTER = "all"; PROJECT_SUGGESTION_FILTER = "all"; JOBS_SUGGESTION_FILTER = "all"; INTERNSHIPS_SUGGESTION_FILTER = "all" } catch (e) { msg = "Couldn’t save: " + e.message } render() }
function resumeMatchKey(resume) { return [user.uid, resume.updated || "", resume.name || "", resume.size || "", resume.data.length].join(":") }
function startResumeMatching(resume, key) {
  if (RESUME_MATCH_KEY === key) return;
  RESUME_MATCH_KEY = key; RESUME_MATCHING_FOR = key; RESUME_MATCHES = []; RESUME_MATCH_ERROR = "";
  const programs = courses;
  getResumeMatches(resume.data, resume.name, programs).then(matches => {
    if (RESUME_MATCH_KEY === key) RESUME_MATCHES = matches;
  }).catch(error => {
    if (RESUME_MATCH_KEY === key) RESUME_MATCH_ERROR = error.message || "Couldn’t analyze this resume.";
  }).finally(() => {
    if (RESUME_MATCH_KEY === key) { RESUME_MATCHING_FOR = ""; render() }
  });
}
function resumeBox(a) {
  if (RES === null && !RESLOADED) { RESLOADED = true; loadRes() } const r = RES || {}, bx = mk("div", "box"); bx.appendChild(mk("h3", null, "Resume"));
  bx.appendChild(mk("p", "note", "PDF, DOC or DOCX, up to 600 KB. Only your account can open it through this site. Text-based PDF and DOCX resumes can be matched on this device; legacy DOC files need conversion for suggestions."));
  if (typeof r.data === "string" && r.data.startsWith("data:")) {
    const l = mk("a", null, (r.name || "resume") + " (" + Math.max(1, Math.round((r.size || 0) / 1024)) + " KB)"); l.href = r.data; l.download = r.name || "resume"; bx.appendChild(l);
    const x = mk("button", "lnk", "Remove resume"); x.style.marginLeft = "14px"; x.onclick = () => saveRes({ data: null, name: null, size: null }); bx.appendChild(x)
  } else bx.appendChild(mk("p", "note", "No resume uploaded yet."));
  const fi = mk("input"); fi.type = "file"; fi.accept = ".pdf,.doc,.docx,application/pdf"; fi.setAttribute("aria-label", "Choose a resume file"); fi.style.marginTop = "10px";
  fi.onchange = () => { const f = fi.files[0]; if (!f) return; if (f.size > 600 * 1024) { msg = "That file is too large (limit 600 KB). Try exporting a smaller PDF."; render(); return } const rd = new FileReader(); rd.onload = () => saveRes({ name: f.name.slice(0, 100), size: f.size, data: rd.result, updated: Date.now() }); rd.readAsDataURL(f) };
  bx.appendChild(fi); a.appendChild(bx);
}
function exportBox(a) {
  const done = courses.filter(c => (mine[c.id] || {}).completed).sort((x, y) => (mine[x.id].completedAt || 0) - (mine[y.id].completedAt || 0)), bx = mk("div", "box"); bx.appendChild(mk("h3", null, "Resume & LinkedIn export"));
  if (!done.length) { bx.appendChild(mk("p", "note", "Mark certificates as completed to build your list.")); a.appendChild(bx); return }
  const fmt = t => new Date(t).toLocaleDateString(UI_LANGUAGE, { month: "short", year: "numeric" });
  const text = "Certifications\n" + done.map(c => "• " + c.title + " — " + c.provider + (mine[c.id].completedAt ? " (" + fmt(mine[c.id].completedAt) + ")" : "")).join("\n");
  const pre = mk("div", null, text); pre.style.cssText = "white-space:pre-wrap;font-size:.9rem;background:var(--soft);border:1px solid var(--line);padding:10px;margin:8px 0"; bx.appendChild(pre);
  const cp = mk("button", "btn alt", "Copy"); cp.onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(text); cp.textContent = "Copied" };
  const dl = mk("button", "btn alt", "Download .txt"); dl.style.marginLeft = "8px"; dl.onclick = () => { const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([text], { type: "text/plain" })); l.download = "certifications.txt"; l.click(); URL.revokeObjectURL(l.href) };
  bx.appendChild(cp); bx.appendChild(dl); bx.appendChild(mk("p", "note", "Completion is self-reported. List only certificates you actually earned, and check each provider for the exact credential name.")); a.appendChild(bx);
}
async function loadAdminReports() {
  if (ADMIN_REPORTS_LOADING || !canModerateContent()) return;
  ADMIN_REPORTS_LOADING = true; ADMIN_REPORTS_ERROR = "";
  try {
    const { collection, query, orderBy, limit, getDocs } = F.fs;
    const result = await getDocs(query(collection(F.db, "reports"), orderBy("created", "desc"), limit(100)));
    ADMIN_REPORTS = result.docs.map(item => Object.assign({ id: item.id }, item.data()));
  } catch (error) {
    ADMIN_REPORTS_ERROR = "Couldn’t load reports: " + error.message; ADMIN_REPORTS = [];
  } finally { ADMIN_REPORTS_LOADING = false; render() }
}
async function loadAssignedRoles() {
  if (ADMIN_ROLES_LOADING || ADMIN_ROLE !== "owner") return;
  ADMIN_ROLES_LOADING = true; ADMIN_ROLES_ERROR = "";
  try {
    const { collection, getDocs, doc, getDoc } = F.fs, result = await getDocs(collection(F.db, "siteAdmins"));
    ADMIN_ASSIGNED_ROLES = await Promise.all(result.docs.map(async item => {
      const directory = await getDoc(doc(F.db, "userDirectory", item.id));
      return { uid: item.id, role: item.data().role, email: directory.exists() ? directory.data().email : "" };
    }));
  } catch (error) {
    ADMIN_ROLES_ERROR = "Couldn’t load delegated roles: " + error.message; ADMIN_ASSIGNED_ROLES = [];
  } finally { ADMIN_ROLES_LOADING = false; render() }
}
async function resolveAdminTarget(value) {
  const target = value.trim();
  if (target.includes("@")) {
    const { collection, query, where, getDocs } = F.fs;
    const result = await getDocs(query(collection(F.db, "userDirectory"), where("email", "==", target.toLowerCase())));
    if (result.empty) throw new Error("No matching account is registered yet. Ask the user to sign in once, then try again.");
    if (result.docs.length !== 1) throw new Error("More than one account matches that email. Use the user's Firebase UID instead.");
    return result.docs[0].id;
  }
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(target)) throw new Error("Enter an account email or Firebase UID.");
  return target;
}
async function assignAdminRole(target, role) {
  if (ADMIN_ROLE !== "owner") throw new Error("Only the owner can assign roles.");
  if (!["admin", "moderator", "editor"].includes(role)) throw new Error("Choose Admin, Moderator, or Editor.");
  const uid = await resolveAdminTarget(target);
  if (uid === user.uid) throw new Error("The owner already has full access; choose a different account.");
  await F.fs.setDoc(F.fs.doc(F.db, "siteAdmins", uid), { role, grantedAt: Date.now(), grantedBy: user.uid });
  ADMIN_ASSIGNED_ROLES = null; await loadAssignedRoles();
}
async function revokeAdminRole(uid) {
  if (ADMIN_ROLE !== "owner") throw new Error("Only the owner can revoke roles.");
  await F.fs.deleteDoc(F.fs.doc(F.db, "siteAdmins", uid));
  ADMIN_ASSIGNED_ROLES = null; await loadAssignedRoles();
}
async function setMaintenanceMode(enabled, message) {
  if (!canManageSite()) throw new Error("Only the owner or an Admin can change maintenance mode.");
  const settings = { maintenance: !!enabled, maintenanceMessage: message.trim().slice(0, 500), updated: Date.now(), updatedBy: user.uid };
  await F.fs.setDoc(F.fs.doc(F.db, "siteSettings", "site"), settings, { merge: true });
  SITE_SETTINGS = settings; SITE_SETTINGS_LOADED = true; SITE_SETTINGS_ERROR = "";
}
async function saveSiteUpdate(title, body, banner) {
  if (!canEditUpdates()) throw new Error("You don’t have permission to publish updates.");
  assertContentAllowed(title, body, user.displayName || "member");
  const { collection, doc, addDoc, updateDoc } = F.fs, now = Date.now();
  if (ADMIN_EDITING_UPDATE) {
    const ref = doc(F.db, "updates", ADMIN_EDITING_UPDATE.id);
    await updateDoc(ref, { title, body, banner: !!banner, version: ADMIN_EDITING_UPDATE.version || nextUpdateVersion(), updated: now });
  } else {
    await addDoc(collection(F.db, "updates"), { uid: user.uid, name: (user.displayName || "member").slice(0, 60), title, body, banner: !!banner, version: nextUpdateVersion(), created: now, updated: now });
  }
  ADMIN_EDITING_UPDATE = null; await loadAnnouncements();
}
async function deleteSiteUpdate(id) {
  await F.fs.deleteDoc(F.fs.doc(F.db, "updates", id));
  if (ADMIN_EDITING_UPDATE && ADMIN_EDITING_UPDATE.id === id) ADMIN_EDITING_UPDATE = null;
  await loadAnnouncements();
}
async function removeReportedContent(report) {
  if (!canModerateContent()) throw new Error("You don’t have permission to moderate content.");
  if (report.type === "review") {
    await F.fs.deleteDoc(F.fs.doc(F.db, "reviews", report.targetId));
  } else if (report.type === "portfolio") {
    const marker = report.targetId.indexOf("_comment_");
    if (marker >= 0) {
      const postId = report.targetId.slice(0, marker), commentId = report.targetId.slice(marker + 9);
      await F.fs.deleteDoc(F.fs.doc(F.db, "portfolio", postId, "comments", commentId));
      if (PORTFOLIO_COMMENTS[postId]) PORTFOLIO_COMMENTS[postId].loaded = false;
    } else {
      const { doc, getDoc } = F.fs, postRef = doc(F.db, "portfolio", report.targetId), post = await getDoc(postRef);
      if (post.exists() && !(await delPost(report.targetId, post.data().media, post.data().uid, true))) return;
    }
  }
  await F.fs.deleteDoc(F.fs.doc(F.db, "reports", report.id));
  ADMIN_REPORTS = null; await loadAdminReports();
}
function maintenancePanel(a) {
  const box = mk("section", "box"); box.appendChild(mk("h3", null, "Whole-site maintenance"));
  const active = !!(SITE_SETTINGS && SITE_SETTINGS.maintenance);
  box.appendChild(mk("p", "note", active ? "Maintenance mode is active. Regular visitors see the maintenance notice." : "The site is open to visitors."));
  if (SITE_SETTINGS_ERROR) box.appendChild(mk("p", "note", SITE_SETTINGS_ERROR));
  const message = mk("textarea"); message.rows = 3; message.maxLength = 500; message.value = SITE_SETTINGS && SITE_SETTINGS.maintenanceMessage || ""; message.placeholder = "Optional message shown while the site is closed"; message.setAttribute("aria-label", "Maintenance message");
  const save = mk("button", "btn" + (active ? "" : " alt"), active ? "Reopen site" : "Close site for updates"); save.style.marginTop = "8px";
  save.onclick = async () => {
    save.disabled = true;
    try { await setMaintenanceMode(!active, message.value); msg = active ? "The site is open again." : "Maintenance mode is active."; render() }
    catch (error) { msg = "Couldn’t update site availability: " + error.message; render() }
  };
  box.appendChild(message); box.appendChild(save); a.appendChild(box);
}
function updatesAdminPanel(a) {
  const box = mk("section", "box"); box.appendChild(mk("h3", null, ADMIN_EDITING_UPDATE ? "Edit site update" : "Post a site update"));
  const title = mk("input"); title.maxLength = 120; title.placeholder = "Update title"; title.value = ADMIN_EDITING_UPDATE ? ADMIN_EDITING_UPDATE.title : ""; title.setAttribute("aria-label", "Update title");
  const body = mk("textarea"); body.rows = 5; body.maxLength = 5000; body.placeholder = "Write an update for visitors"; body.value = ADMIN_EDITING_UPDATE ? ADMIN_EDITING_UPDATE.body : ""; body.setAttribute("aria-label", "Update message");
  const bannerLabel = mk("label", "item"), banner = mk("input"); banner.type = "checkbox"; banner.checked = ADMIN_EDITING_UPDATE ? !!ADMIN_EDITING_UPDATE.banner : true; bannerLabel.appendChild(banner); bannerLabel.appendChild(mk("span", null, "Show this update in the site-wide banner"));
  const save = mk("button", "btn", ADMIN_EDITING_UPDATE ? "Save update" : "Publish update"); save.style.marginTop = "8px";
  save.onclick = async () => {
    if (!title.value.trim() || !body.value.trim()) { msg = "Enter an update title and message."; render(); return }
    save.disabled = true;
    try { await saveSiteUpdate(title.value.trim(), body.value.trim(), banner.checked); msg = "Site update saved."; render() }
    catch (error) { msg = "Couldn’t save update: " + error.message; render() }
  };
  [title, body, bannerLabel, save].forEach(element => { element.style.marginTop = "8px"; box.appendChild(element) });
  if (ADMIN_EDITING_UPDATE) {
    const cancel = mk("button", "btn alt", "Cancel edit"); cancel.style.marginTop = "8px"; cancel.onclick = () => { ADMIN_EDITING_UPDATE = null; render() }; box.appendChild(cancel);
  }
  a.appendChild(box);
  const list = mk("section", "box"); list.appendChild(mk("h3", null, "Published updates"));
  if (!SITE_UPDATES_LOADED) list.appendChild(mk("p", "note", "Loading updates…"));
  else if (SITE_UPDATES_ERROR) list.appendChild(mk("p", "note", SITE_UPDATES_ERROR));
  else if (!SITE_UPDATES.length) list.appendChild(mk("p", "note", "No updates have been published."));
  const updatePages = Math.max(1, Math.ceil(SITE_UPDATES.length / PER)); if (ADMIN_SITE_UPDATES_PAGE > updatePages) ADMIN_SITE_UPDATES_PAGE = updatePages;
  SITE_UPDATES.slice((ADMIN_SITE_UPDATES_PAGE - 1) * PER, ADMIN_SITE_UPDATES_PAGE * PER).forEach(item => {
    const row = mk("div", "item"), details = mk("span", null, "v" + item.version + " • " + updateDateTime(item.updated || item.created) + " • " + item.title + (item.banner ? " • banner" : "")); details.style.flex = "1"; row.appendChild(details);
    if (canManageSite() || (ADMIN_ROLE === "editor" && item.uid === user.uid)) {
      const edit = mk("button", "lnk", "Edit"); edit.onclick = () => { ADMIN_EDITING_UPDATE = item; render() }; row.appendChild(edit);
      const remove = mk("button", "lnk", "Delete"); remove.onclick = async () => {
        remove.disabled = true;
        try { await deleteSiteUpdate(item.id); msg = "Site update deleted."; render() }
        catch (error) { msg = "Couldn’t delete update: " + error.message; render() }
      }; row.appendChild(remove);
    }
    list.appendChild(row);
  });
  pager(list, SITE_UPDATES.length, ADMIN_SITE_UPDATES_PAGE, page => { ADMIN_SITE_UPDATES_PAGE = page; render() }, "updates");
  a.appendChild(list);
}
function adminRolesPanel(a) {
  if (ADMIN_ASSIGNED_ROLES === null && !ADMIN_ROLES_LOADING) loadAssignedRoles();
  const box = mk("section", "box"); box.appendChild(mk("h3", null, "Delegate access"));
  box.appendChild(mk("p", "note", "Only the owner can assign roles. Enter an account email (the user must sign in once first) or a Firebase UID."));
  const target = mk("input"); target.placeholder = "Account email or Firebase UID"; target.setAttribute("aria-label", "Account email or Firebase UID");
  const role = mk("select"); [["admin", "Admin — site controls, updates, and moderation"], ["moderator", "Moderator — remove reported posts and comments"], ["editor", "Editor — publish and manage site updates"]].forEach(([value, label]) => { const option = mk("option", null, label); option.value = value; role.appendChild(option) });
  const grant = mk("button", "btn", "Assign role"); grant.style.marginTop = "8px"; grant.onclick = async () => {
    grant.disabled = true;
    try { await assignAdminRole(target.value, role.value); target.value = ""; msg = "Access role assigned."; render() }
    catch (error) { msg = "Couldn’t assign role: " + error.message; render() }
  };
  [target, role, grant].forEach(element => { element.style.marginTop = "8px"; box.appendChild(element) });
  if (ADMIN_ROLES_ERROR) box.appendChild(mk("p", "note", ADMIN_ROLES_ERROR));
  if (ADMIN_ROLES_ERROR) { const retry = mk("button", "btn alt", "Reload delegated roles"); retry.onclick = () => { ADMIN_ASSIGNED_ROLES = null; loadAssignedRoles() }; box.appendChild(retry) }
  else if (ADMIN_ROLES_LOADING) box.appendChild(mk("p", "note", "Loading delegated roles…"));
  else if (!ADMIN_ASSIGNED_ROLES || !ADMIN_ASSIGNED_ROLES.length) box.appendChild(mk("p", "note", "No delegated roles assigned."));
  const roles = ADMIN_ASSIGNED_ROLES || [], rolePages = Math.max(1, Math.ceil(roles.length / PER)); if (ADMIN_ROLES_PAGE > rolePages) ADMIN_ROLES_PAGE = rolePages;
  roles.slice((ADMIN_ROLES_PAGE - 1) * PER, ADMIN_ROLES_PAGE * PER).forEach(entry => {
    const row = mk("div", "item"), detail = mk("span", null, (entry.email || entry.uid) + " — " + entry.role); detail.style.flex = "1"; row.appendChild(detail);
    const revoke = mk("button", "lnk", "Revoke"); revoke.onclick = async () => {
      revoke.disabled = true;
      try { await revokeAdminRole(entry.uid); msg = "Access role revoked."; render() }
      catch (error) { msg = "Couldn’t revoke role: " + error.message; render() }
    };
    row.appendChild(revoke); box.appendChild(row);
  });
  pager(box, roles.length, ADMIN_ROLES_PAGE, page => { ADMIN_ROLES_PAGE = page; render() }, "delegated roles");
  a.appendChild(box);
}
function adminReportsPanel(a) {
  if (ADMIN_REPORTS === null && !ADMIN_REPORTS_LOADING) loadAdminReports();
  const box = mk("section", "box"); box.appendChild(mk("h3", null, "Reports"));
  if (ADMIN_REPORTS_ERROR) {
    box.appendChild(mk("p", "note", ADMIN_REPORTS_ERROR));
    const retry = mk("button", "btn alt", "Reload reports"); retry.onclick = () => { ADMIN_REPORTS = null; loadAdminReports() }; box.appendChild(retry);
  } else if (ADMIN_REPORTS_LOADING) box.appendChild(mk("p", "note", "Loading reports…"));
  else if (!ADMIN_REPORTS || !ADMIN_REPORTS.length) box.appendChild(mk("p", "note", "No open reports."));
  const reports = ADMIN_REPORTS || [], reportPages = Math.max(1, Math.ceil(reports.length / PER)); if (ADMIN_REPORTS_PAGE > reportPages) ADMIN_REPORTS_PAGE = reportPages;
  reports.slice((ADMIN_REPORTS_PAGE - 1) * PER, ADMIN_REPORTS_PAGE * PER).forEach(report => {
    const row = mk("div", "item"), summary = mk("span", null, report.type + " • " + report.targetId + " • " + new Date(report.created).toLocaleString()); summary.style.flex = "1"; row.appendChild(summary);
    const removeContent = mk("button", "lnk", "Remove content"); removeContent.onclick = async () => {
      removeContent.disabled = true;
      try { await removeReportedContent(report); msg = "Reported content removed."; render() }
      catch (error) { msg = "Couldn’t remove reported content: " + error.message; render() }
    };
    const dismiss = mk("button", "lnk", "Dismiss"); dismiss.onclick = async () => {
      dismiss.disabled = true;
      try {
        await F.fs.deleteDoc(F.fs.doc(F.db, "reports", report.id)); ADMIN_REPORTS = ADMIN_REPORTS.filter(item => item.id !== report.id); render();
      } catch (error) { msg = "Couldn’t dismiss report: " + error.message; render() }
    };
    row.appendChild(removeContent); row.appendChild(dismiss); box.appendChild(row);
  });
  pager(box, reports.length, ADMIN_REPORTS_PAGE, page => { ADMIN_REPORTS_PAGE = page; render() }, "reports");
  a.appendChild(box);
}
function supportInboxPanel(a) {
  if (!canManageSite()) return;
  if (SUPPORT_INBOX === null && !SUPPORT_INBOX_LOADING) loadSupportInbox();
  const box = mk("section", "box"); box.appendChild(mk("h3", null, "Support inbox"));
  box.appendChild(mk("p", "note", "Read support requests and reply here. Replies appear in the sender’s Support history and are not emailed."));
  if (SUPPORT_INBOX_ERROR) {
    box.appendChild(mk("p", "note", SUPPORT_INBOX_ERROR));
    const retry = mk("button", "btn alt", "Reload support requests"); retry.onclick = () => { SUPPORT_INBOX = null; loadSupportInbox() }; box.appendChild(retry);
  } else if (SUPPORT_INBOX_LOADING) box.appendChild(mk("p", "note", "Loading support requests…"));
  else {
    const refresh = mk("button", "btn alt", "Refresh support requests"); refresh.style.marginBottom = "8px"; refresh.onclick = () => { SUPPORT_INBOX = null; SUPPORT_INBOX_PAGE = 1; loadSupportInbox(); render() }; box.appendChild(refresh);
    const filters = mk("div", "dd"), category = mk("select"), responseStatus = mk("select");
    category.setAttribute("aria-label", "Filter support by category"); responseStatus.setAttribute("aria-label", "Filter support by response status");
    [["all", "All categories"]].concat(SUPPORT_CATEGORIES.map(value => [value, value])).forEach(([value, label]) => { const option = mk("option", null, label); option.value = value; category.appendChild(option) });
    [["all", "All requests"], ["waiting", "Awaiting reply"], ["replied", "Replied"]].forEach(([value, label]) => { const option = mk("option", null, label); option.value = value; responseStatus.appendChild(option) });
    category.value = SUPPORT_CATEGORY_FILTER; responseStatus.value = SUPPORT_RESPONSE_FILTER;
    category.onchange = () => { SUPPORT_CATEGORY_FILTER = category.value; SUPPORT_INBOX_PAGE = 1; render() };
    responseStatus.onchange = () => { SUPPORT_RESPONSE_FILTER = responseStatus.value; SUPPORT_INBOX_PAGE = 1; render() };
    const label = (title, control) => { const wrapper = mk("label", "sel"); wrapper.appendChild(mk("span", "sel-l", title)); wrapper.appendChild(control); return wrapper };
    filters.appendChild(label("Category", category)); filters.appendChild(label("Response status", responseStatus)); box.appendChild(filters);
    const messages = (SUPPORT_INBOX || []).filter(item =>
      (SUPPORT_CATEGORY_FILTER === "all" || item.type === SUPPORT_CATEGORY_FILTER)
      && (SUPPORT_RESPONSE_FILTER === "all" || (SUPPORT_RESPONSE_FILTER === "replied" ? !!item.response : !item.response))
    );
    const inboxPages = Math.max(1, Math.ceil(messages.length / PER)); if (SUPPORT_INBOX_PAGE > inboxPages) SUPPORT_INBOX_PAGE = inboxPages;
    if (!messages.length) box.appendChild(mk("p", "note", SUPPORT_INBOX && SUPPORT_INBOX.length ? "No support requests match these filters." : "No support requests yet."));
    messages.slice((SUPPORT_INBOX_PAGE - 1) * PER, SUPPORT_INBOX_PAGE * PER).forEach(item => {
      const card = mk("article", "card"), heading = item.type + " • " + (item.name || "Member") + " • " + new Date(item.created).toLocaleString();
      card.appendChild(mk("h3", null, heading)); card.appendChild(mk("p", null, item.text));
      if (item.response) card.appendChild(mk("p", "note", "Last replied " + new Date(item.respondedAt).toLocaleString()));
      const reply = mk("textarea"); reply.rows = 3; reply.maxLength = 2000; reply.value = item.response || ""; reply.placeholder = "Write a reply visible to the sender in Support"; reply.setAttribute("aria-label", "Reply to " + (item.name || "member") + " — " + item.type);
      const save = mk("button", "btn", item.response ? "Update reply" : "Send reply"); save.style.marginTop = "8px";
      const status = mk("p", "note"); status.setAttribute("role", "status");
      save.onclick = async () => {
        const text = reply.value.trim();
        if (!text) { status.textContent = "Write a reply before saving."; reply.focus(); return }
        save.disabled = true; status.textContent = "Saving reply…";
        try {
          assertContentAllowed(text);
          const respondedAt = Date.now();
          await F.fs.updateDoc(F.fs.doc(F.db, "support", item.id), { response: text, respondedAt, respondedBy: user.uid });
          SUPPORT_INBOX = SUPPORT_INBOX.map(message => message.id === item.id ? Object.assign({}, message, { response: text, respondedAt, respondedBy: user.uid }) : message);
          msg = "Support reply saved."; render();
        } catch (error) {
          status.textContent = "Couldn’t save reply: " + error.message; save.disabled = false;
        }
      };
      card.appendChild(reply); card.appendChild(save); card.appendChild(status); box.appendChild(card);
    });
    pager(box, messages.length, SUPPORT_INBOX_PAGE, page => { SUPPORT_INBOX_PAGE = page; render() }, "support requests");
  }
  a.appendChild(box);
}
function adminPortal(a) {
  a.appendChild(mk("h2", null, "Admin Portal"));
  if (!user) {
    a.appendChild(mk("p", "note", "Sign in with an authorized account to open admin tools."));
    const login = mk("button", "btn", "Sign in"); login.onclick = () => { location.hash = "account" }; a.appendChild(login); return;
  }
  if (!ADMIN_ACCESS_LOADED) { a.appendChild(mk("p", "note", "Checking admin access…")); return }
  if (!ADMIN_ROLE) {
    if (user.email === ADMIN_EMAIL && !user.emailVerified) {
      a.appendChild(mk("p", "note", "Verify " + ADMIN_EMAIL + " to enable the owner portal, then refresh your verification status."));
      const verify = mk("button", "btn", "Send verification email"); verify.onclick = async () => {
        try { await F.au.sendEmailVerification(user); msg = "Verification email sent."; render() }
        catch (error) { msg = "Couldn’t send verification email: " + error.message; render() }
      }; a.appendChild(verify);
      const refresh = mk("button", "btn alt", "Refresh verification status"); refresh.style.marginLeft = "8px"; refresh.onclick = async () => {
        try { await F.au.reload(user); await F.au.getIdToken(user, true); ADMIN_ROLE = ""; await loadAdminAccess(user); render() }
        catch (error) { msg = "Couldn’t refresh verification status: " + error.message; render() }
      }; a.appendChild(refresh);
    } else a.appendChild(mk("p", "note", ADMIN_ACCESS_ERROR || "This account does not have admin access."));
    return;
  }
  const labels = { owner: "Owner", admin: "Admin", moderator: "Moderator", editor: "Editor" };
  a.appendChild(mk("p", "note", "Signed in with " + labels[ADMIN_ROLE] + " access."));
  if (ADMIN_ACCESS_ERROR) a.appendChild(mk("p", "note", ADMIN_ACCESS_ERROR));
  if (canManageSite()) maintenancePanel(a);
  if (canEditUpdates()) updatesAdminPanel(a);
  if (canModerateContent()) adminReportsPanel(a);
  if (canManageSite()) supportInboxPanel(a);
  if (ADMIN_ROLE === "owner") adminRolesPanel(a);
}
function maintenancePage(a) {
  a.appendChild(mk("h2", null, "Temporarily closed for updates"));
  a.appendChild(mk("p", "note", SITE_SETTINGS && SITE_SETTINGS.maintenanceMessage || "H3 Certified is temporarily unavailable while updates are being made. Please check back soon."));
  a.appendChild(mk("p", "note", "Your account and saved information are not affected."));
}
function renderSiteNotice() {
  const notice = $("siteNotice"); if (!notice) return;
  notice.textContent = "";
  if (SITE_SETTINGS && SITE_SETTINGS.maintenance && !canManageSite()) {
    notice.hidden = false; notice.appendChild(mk("strong", null, "Site maintenance: "));
    notice.appendChild(document.createTextNode(SITE_SETTINGS.maintenanceMessage || "The site is temporarily closed for updates.")); return;
  }
  const update = SITE_UPDATES.find(item => item.banner);
  if (!update) { notice.hidden = true; return }
  notice.hidden = false; notice.appendChild(mk("strong", null, update.title));
  const body = update.body || "";
  notice.appendChild(document.createTextNode(" • v" + update.version + " • " + updateDateTime(update.updated || update.created) + " — " + body.slice(0, 220) + (body.length > 220 ? "…" : "")));
  const link = mk("a", null, "Read updates"); link.href = "#updates"; notice.appendChild(link);
}
function dangerBox(a) {
  const bx = mk("div", "box"); bx.appendChild(mk("h3", null, "Delete my account")); bx.appendChild(mk("p", "note", "Deletes your account and accessible data, including portfolio interactions. Support messages and older orphaned data may remain; contact us to request removal."));
  const ci = mk("input"); ci.placeholder = "Type DELETE to confirm"; ci.setAttribute("aria-label", "Type DELETE to confirm"); const b = mk("button", "btn alt", "Delete my account and data"); b.style.marginTop = "8px";
  b.onclick = () => { if (ci.value.trim() !== "DELETE") { msg = "Type DELETE to confirm."; render(); return } delAccount() }; bx.appendChild(ci); bx.appendChild(b); a.appendChild(bx);
}
async function delAccount() {
  try {
    const account = user, { collection, getDoc, getDocs, deleteDoc, doc, query, where, writeBatch } = F.fs, uid = account.uid;
    const token = await account.getIdTokenResult(true), authTime = token.claims.auth_time;
    const age = Date.now() / 1000 - authTime;
    if (typeof authTime !== "number" || !Number.isFinite(age) || age < -60 || age > 240) {
      throw new Error("Sign out, sign in again, and immediately retry account deletion before any data is removed.");
    }
    const kill = async q => { const s = await getDocs(q); for (const d of s.docs) await deleteDoc(d.ref) };
    const posts = await getDocs(collection(F.db, "portfolio"));
    for (const post of posts.docs) {
      if (post.data().uid === uid) await delPost(post.id, post.data().media, uid, true);
      else {
        await kill(query(collection(F.db, "portfolio", post.id, "comments"), where("uid", "==", uid)));
        await deleteDoc(doc(F.db, "portfolio", post.id, "likes", uid));
      }
    }
    for (const c of ["reviews", "projectRatings"]) await kill(query(collection(F.db, c), where("uid", "==", uid)));
    const profileRef = doc(F.db, "users", uid, "programs", "profile"), profile = await getDoc(profileRef), key = profile.exists() && profile.data().usernameKey;
    const programs = await getDocs(collection(F.db, "users", uid, "programs"));
    for (const program of programs.docs) if (program.id !== "profile") await deleteDoc(program.ref);
    await kill(collection(F.db, "users", uid, "files"));
    const batch = writeBatch(F.db);
    if (key) batch.delete(doc(F.db, "usernames", key));
    if (profile.exists()) batch.delete(profileRef);
    batch.delete(doc(F.db, "userDirectory", uid));
    await batch.commit();
    await kill(query(collection(F.db, "usernames"), where("uid", "==", uid)));
    await F.au.deleteUser(account); msg = "Your account was deleted. Contact us about retained Support messages or older orphaned portfolio data."; location.hash = "";
  } catch (e) { msg = e.code === "auth/requires-recent-login" ? "Accessible data was removed, but your login remains. Sign in again and retry deletion; contact us about retained Support messages or older orphaned data." : "Couldn’t delete everything: " + e.message }
  render();
}
function languagePreferenceBox(a) {
  const box = mk("div", "box"); box.appendChild(mk("h3", null, "Language preferences"));
  const label = mk("div", "sel"), labelText = mk("span", "sel-l", "Language"), picker = mk("details", "language-picker"), summary = mk("summary"), select = mk("select");
  select.id = "account-language"; select.setAttribute("aria-label", "Language");
  LANGUAGES.forEach(language => {
    const option = mk("option", null, language.name); option.value = language.code; select.appendChild(option);
  });
  select.value = UI_LANGUAGE; select.size = Math.min(LANGUAGES.length, 6);
  const selectedLanguage = LANGUAGES.find(language => language.code === UI_LANGUAGE);
  summary.textContent = selectedLanguage ? selectedLanguage.name : LANGUAGES[0].name;
  select.onchange = async () => {
    picker.open = false;
    await saveLanguagePreference(select.value);
    const currentLanguage = LANGUAGES.find(language => language.code === UI_LANGUAGE);
    summary.textContent = currentLanguage ? currentLanguage.name : LANGUAGES[0].name;
  };
  picker.appendChild(summary); picker.appendChild(select);
  label.appendChild(labelText); label.appendChild(picker); box.appendChild(label);
  box.appendChild(mk("p", "note", "Choose your preferred interface language. Your choice is saved to your account."));
  box.appendChild(mk("p", "note", "Most interface and informational text is translated; legal documents, course and job descriptions, site updates, and member content remain in their original language."));
  a.appendChild(box);
}
async function saveLanguagePreference(language) {
  if (!user || !F || !LANGUAGES.some(option => option.code === language)) {
    msg = "Choose a supported language while signed in.";
    render(); return;
  }
  const uid = user.uid, select = $("account-language"); if (select) select.disabled = true;
  try {
    await F.fs.setDoc(F.fs.doc(F.db, "users", uid, "programs", "profile"), { language }, { merge: true });
    if (!user || user.uid !== uid) return;
    mine.profile = Object.assign(mine.profile || {}, { language });
    UI_LANGUAGE = language;
    msg = "Language preference saved.";
  } catch (error) {
    if (user && user.uid === uid) msg = translate("Couldn’t save language preference", UI_LANGUAGE) + ": " + error.message;
  } finally {
    if (user && user.uid === uid) {
      if (select) { select.disabled = false; if (UI_LANGUAGE !== language) select.value = UI_LANGUAGE }
      const status = $("msg"); if (status) status.textContent = msg;
      localizeDocument();
    }
  }
}
function account(a) {
  if (user) {
    a.appendChild(mk("h2", null, user.displayName || "Your account")); a.appendChild(mk("p", "note", user.email || "")); languagePreferenceBox(a); const ni = mk("input"); ni.value = user.displayName || ""; ni.placeholder = "Username (3–20 letters, numbers, _)"; ni.maxLength = 20; ni.setAttribute("aria-label", "Username"); const nb = mk("button", "btn alt", "Save username"); nb.style.marginTop = "8px";
    nb.onclick = async () => { const n = ni.value.trim(); if (!uok(n)) { msg = "Usernames are 3–20 letters, numbers or underscores."; render(); return } try { await claimName(n, user); msg = "Username saved." } catch (e) { msg = e.message || "Couldn’t save username." } render() };
    if (!(mine.profile && mine.profile.usernameKey)) a.appendChild(mk("p", "note", "Pick a unique username. You need one to publish in the Portfolio.")); a.appendChild(ni); a.appendChild(nb); photoBox(a); resumeBox(a); exportBox(a);
    const L = courses.filter(c => (mine[c.id] || {}).saved), n = L.filter(c => programStatus(mine[c.id] || {}) === "completed").length;
    a.appendChild(mk("p", null, n + " of " + L.length + " saved programs completed.")); a.appendChild(mk("h2", null, "Program status"));
    a.appendChild(mk("p", "note", "Change a program’s status here or in My library; both views stay in sync."));
    if (!L.length) a.appendChild(mk("p", "note", "Add programs to your library first."));
    const accountProgramPages = Math.max(1, Math.ceil(L.length / PER)); if (ACCOUNT_PROGRAM_PAGE > accountProgramPages) ACCOUNT_PROGRAM_PAGE = accountProgramPages;
    L.slice((ACCOUNT_PROGRAM_PAGE - 1) * PER, ACCOUNT_PROGRAM_PAGE * PER).forEach(c => {
      const m = mine[c.id] || {}, row = mk("div", "item account-program-status"), title = mk("span", null, c.title);
      title.style.flex = "1";
      if (programStatus(m) === "completed" && m.completedAt) title.appendChild(document.createTextNode(" – completed " + new Date(m.completedAt).toLocaleDateString(UI_LANGUAGE)));
      row.appendChild(title); row.appendChild(programStatusSelect(c, true)); a.appendChild(row);
    });
    pager(a, L.length, ACCOUNT_PROGRAM_PAGE, page => { ACCOUNT_PROGRAM_PAGE = page; render() }, "saved programs");
    a.appendChild(mk("h2", null, "My projects")); const mp = (PRJ || []).filter(p => { const q = mine["proj_" + p.id] || {}; return q.assigned || q.projectDone }); if (!mp.length) a.appendChild(mk("p", "note", "None yet. Add one from the Projects tab."));
    const accountProjectPages = Math.max(1, Math.ceil(mp.length / PER)); if (ACCOUNT_PROJECT_PAGE > accountProjectPages) ACCOUNT_PROJECT_PAGE = accountProjectPages;
    mp.slice((ACCOUNT_PROJECT_PAGE - 1) * PER, ACCOUNT_PROJECT_PAGE * PER).forEach(p => { const q = mine["proj_" + p.id], r = mk("div", "item"), t = mk("span", null, p.title + (q.projectDone ? " (completed)" : " (in progress)")); t.style.flex = "1"; const u = mk("button", "lnk", "Unassign"); u.onclick = () => put("proj_" + p.id, { assigned: false, projectDone: false, projectDoneAt: null }); r.appendChild(t); r.appendChild(u); a.appendChild(r) });
    pager(a, mp.length, ACCOUNT_PROJECT_PAGE, page => { ACCOUNT_PROJECT_PAGE = page; render() }, "projects");
    dangerBox(a); const o = mk("button", "btn alt", "Sign out"); o.style.marginTop = "16px"; o.onclick = () => F.au.signOut(F.auth); a.appendChild(o); return;
  }
  const bx = mk("div", "box"); bx.appendChild(mk("h2", null, "Sign in or create an account")); a.appendChild(bx);
  if (!on) { bx.appendChild(mk("p", "note", "Accounts aren’t set up yet. Follow FIREBASE_SETUP.md, then reload.")); return }
  const inp = (t, p) => { const i = mk("input"); i.type = t; i.placeholder = p; i.setAttribute("aria-label", p); i.style.marginTop = "8px"; bx.appendChild(i); return i };
  const nm = inp("text", "Username (new accounts)"), em = inp("email", "Email"), pw = inp("password", "Password");
  const btn = (t, cl, fn) => { const b = mk("button", "btn " + cl, t); b.style.margin = "10px 8px 0 0"; b.onclick = fn; bx.appendChild(b) };
  btn("Sign in", "", () => F.au.signInWithEmailAndPassword(F.auth, em.value.trim(), pw.value).catch(fail));
  btn("Create account", "alt", async () => { const n = nm.value.trim(); if (!uok(n)) { msg = "Choose a username: 3–20 letters, numbers or underscores."; render(); return } try { assertContentAllowed(n) } catch (e) { msg = e.message; render(); return } try { const t = await F.fs.getDoc(F.fs.doc(F.db, "usernames", ukey(n))); if (t.exists()) { msg = "That username is taken. Try another."; render(); return } const c = await F.au.createUserWithEmailAndPassword(F.auth, em.value.trim(), pw.value); user = c.user; mine = {}; render(); await claimName(n, c.user); render() } catch (e) { fail(e) } });
  btn("Continue with Google", "alt", () => F.au.signInWithPopup(F.auth, new F.au.GoogleAuthProvider()).catch(fail));
  const rp = mk("button", "lnk", "Forgot password?"); rp.style.display = "block"; rp.style.marginTop = "12px"; rp.onclick = () => em.value ? F.au.sendPasswordResetEmail(F.auth, em.value.trim()).then(() => { msg = "Password reset email sent."; render() }).catch(fail) : (msg = "Enter your email first.", render()); bx.appendChild(rp);
}
const NAV_GROUPS = [
  { label: "Home", entries: [{ view: "browse", label: "Home" }, { view: "library", label: "Library" }] },
  { label: "About Us", entries: [{ view: "about", label: "About Us" }] },
  { label: "Support", entries: [{ view: "support", label: "Support" }, { view: "updates", label: "Updates" }, { view: "donations", label: "Donations" }] },
  { label: "Work", entries: [{ view: "jobs", label: "Jobs" }, { view: "internships", label: "Internships" }, { view: "projects", label: "Projects" }] },
  { label: "Account", entries: [{ view: "account", label: "Account" }, { view: "portfolio", label: "Portfolio" }, { view: "portfolio-create", label: "Post creation (unreleased)" }] }
];
function closeNavMenus() {
  const n = $("nav"); if (!n) return;
  n.querySelectorAll(".nav-group.open").forEach(group => {
    group.classList.remove("open"); group.querySelector(".nav-trigger").setAttribute("aria-expanded", "false"); group.querySelector(".nav-dropdown").hidden = true;
  });
}
function visitNavRoute(target) {
  msg = ""; closeNavMenus();
  const hash = target === "browse" ? "" : "#" + target;
  if (location.hash === hash) render(); else location.hash = hash;
}
function render() {
  PORTFOLIO_OBJECT_URLS.forEach(url => URL.revokeObjectURL(url));
  PORTFOLIO_OBJECT_URLS.clear();
  const route = location.hash.slice(1) || "browse", portfolioRoute = /^portfolio\/([a-z0-9_]{3,20})$/i.exec(route), portfolioCreateRoute = route === "portfolio-create";
  PORTFOLIO_CREATE_MODE = portfolioCreateRoute;
  PORTFOLIO_PROFILE_ROUTE = portfolioRoute ? portfolioRoute[1].toLowerCase() : "";
  view = portfolioRoute ? "portfolio" : route;
  if (!NAV_GROUPS.some(group => group.entries.some(entry => entry.view === view)) && !["login", "privacy", "cookies", "terms", "admin"].includes(view)) view = "browse";
  if (view === "login" && user) { location.hash = "account"; return }
  const n = $("nav"); n.textContent = "";
  NAV_GROUPS.forEach(group => {
    const key = group.label.toLowerCase().replace(/[^a-z0-9]+/g, "-"), active = group.entries.some(entry => entry.view === view) || (group.label === "Account" && view === "login");
    const wrapper = mk("div", "nav-group" + (active ? " active" : "")), trigger = mk("button", "tab nav-trigger" + (active ? " on" : ""), group.label), dropdown = mk("div", "nav-dropdown");
    trigger.type = "button"; trigger.setAttribute("aria-expanded", "false"); trigger.setAttribute("aria-controls", "nav-dropdown-" + key);
    const chevron = mk("span", "nav-chevron", "▾"); chevron.setAttribute("aria-hidden", "true"); trigger.appendChild(chevron);
    dropdown.id = "nav-dropdown-" + key; dropdown.hidden = true;
    const entries = group.entries.slice();
    if (group.label === "Account") entries.push(user ? { action: "signout", label: "Sign out" } : { view: "login", label: "Log in / Sign up" });
    if (group.label === "Account" && hasAdminPortalAccess()) entries.push({ view: "admin", label: "Admin portal" });
    entries.forEach(entry => {
      const item = mk("button", "nav-item" + (entry.view === view ? " on" : ""), entry.label); item.type = "button";
      if (entry.view === view) item.setAttribute("aria-current", "page");
      item.onclick = () => {
        if (entry.action === "signout") {
          closeNavMenus();
          F.au.signOut(F.auth).then(() => { msg = "You’re signed out."; location.hash = ""; render() }).catch(e => { msg = "Couldn’t sign out: " + e.message; render() });
        } else visitNavRoute(entry.view);
      };
      dropdown.appendChild(item);
    });
    const openDropdown = () => {
      closeNavMenus(); wrapper.classList.add("open"); dropdown.hidden = false; trigger.setAttribute("aria-expanded", "true");
    };
    const closeDropdown = () => {
      wrapper.classList.remove("open"); dropdown.hidden = true; trigger.setAttribute("aria-expanded", "false");
    };
    wrapper.addEventListener("mouseenter", openDropdown);
    wrapper.addEventListener("mouseleave", () => {
      if (wrapper.contains(document.activeElement) && document.activeElement !== trigger) return;
      closeDropdown();
    });
    trigger.onclick = () => {
      if (dropdown.hidden || wrapper.matches(":hover")) openDropdown(); else closeDropdown();
    };
    wrapper.addEventListener("keydown", event => {
      if (event.key === "Escape") { closeNavMenus(); trigger.focus() }
    });
    wrapper.addEventListener("focusout", () => {
      setTimeout(() => { if (!wrapper.contains(document.activeElement) && !wrapper.matches(":hover")) closeDropdown() }, 0);
    });
    wrapper.appendChild(trigger); wrapper.appendChild(dropdown); n.appendChild(wrapper);
  });
  $("who").textContent = user ? translate("Signed in as", UI_LANGUAGE) + " " + (user.displayName || user.email) : ""; $("msg").textContent = msg;
  const me = $("me"); me.hidden = !user; me.textContent = ""; if (user) { const p = mine.profile || {}; if (typeof p.photo === "string" && p.photo.startsWith("data:image/")) { const im = mk("img"); im.alt = "Your account"; im.src = p.photo; me.appendChild(im) } else me.textContent = (user.displayName || user.email || "?").charAt(0).toUpperCase() }
  renderSiteNotice();
  renderCookieNotice();
  const a = $("app"); a.textContent = "";
  if (view === "admin") adminPortal(a);
  else if (F && SITE_SETTINGS_ERROR && !canManageSite()) { a.appendChild(mk("h2", null, "Site status unavailable")); a.appendChild(mk("p", "note", SITE_SETTINGS_ERROR)); a.appendChild(mk("p", "note", "Reload the site to check availability again.")) }
  else if (SITE_SETTINGS && SITE_SETTINGS.maintenance && !canManageSite()) maintenancePage(a);
  else ({ privacy: a => legal(a, "privacy"), cookies: a => legal(a, "cookies"), terms: a => legal(a, "terms"), browse, about, library, projects: projectsView, portfolio, "portfolio-create": portfolio, jobs, internships, support, updates, donations, account, login: account }[view] || browse)(a);
  syncPolicyGate();
  localizeDocument();
}
document.addEventListener("click", event => { const n = $("nav"); if (n && !n.contains(event.target)) closeNavMenus() });
window.addEventListener("hashchange", render);
function applyTheme(t, persist) {
  document.documentElement.dataset.theme = t;
  if (persist !== false && COOKIE_CONSENT && COOKIE_CONSENT.preferences) {
    try { localStorage.setItem("theme", t) }
    catch (error) { msg = "Couldn’t save your theme preference: " + error.message; const status = $("msg"); if (status) status.textContent = msg }
  }
  const b = $("themeBtn"); if (b) { b.textContent = t === "blueprint" ? "☀ Light" : "☾ Blueprint"; b.setAttribute("aria-pressed", String(t === "blueprint")) }
  localizeDocument();
}
COOKIE_CONSENT = readCookieConsent();
if (!COOKIE_CONSENT) {
  try { localStorage.removeItem("theme") }
  catch (error) { msg = "Couldn’t clear an unconsented theme preference: " + error.message }
}
{
  const tb = $("themeBtn");
  if (tb) {
    tb.onclick = () => applyTheme(document.documentElement.dataset.theme === "blueprint" ? "light" : "blueprint");
    let theme = "light";
    if (COOKIE_CONSENT && COOKIE_CONSENT.preferences) {
      try { theme = localStorage.getItem("theme") === "blueprint" ? "blueprint" : "light" }
      catch (error) { msg = "Couldn’t read your theme preference: " + error.message }
    }
    applyTheme(theme, false);
  }
  const settings = $("cookieSettings");
  if (settings) settings.onclick = () => { COOKIE_CUSTOMIZING = true; renderCookieNotice(); const optional = $("cookieNotice").querySelector(".cookie-category input:not(:disabled)"); if (optional) optional.focus() };
}
init();
