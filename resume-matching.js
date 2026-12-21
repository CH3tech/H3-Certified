const PDFJS_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
const PDFJS_WORKER_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
const MAMMOTH_URL = "https://cdn.jsdelivr.net/npm/mammoth@1.13.1/mammoth.browser.min.js";
const MAX_PDF_PAGES = 30;
const MAX_TEXT_LENGTH = 100000;
let pdfjsPromise = null, mammothPromise = null;

const STOP_WORDS = new Set([
  "a", "about", "an", "and", "are", "as", "at", "be", "been", "by", "completed", "course", "courses",
  "certificate", "certificates", "certification", "certifications", "for", "from", "getting", "has", "have",
  "how", "in", "into", "is", "it", "of", "on", "or", "professional", "program", "programs", "resume",
  "skills", "skill", "the", "this", "to", "using", "was", "with", "work", "working", "your", "you",
  "basics", "beginner", "beginners", "explained", "fundamentals", "introduction", "intro", "learn", "online"
]);

const COURSE_TOPICS = {
  c01: ["agentic ai", "artificial intelligence", "generative ai", "large language models", "machine learning"],
  c02: ["digital twin", "scene assembly", "simulation", "3d modeling"],
  c03: ["robotics", "autonomous systems", "isaac sim", "simulation"],
  c04: ["artificial intelligence", "generative ai", "machine learning", "large language models"],
  c05: ["nvidia omniverse", "3d modeling", "digital twin", "simulation"],
  c06: ["robotics", "autonomous systems", "robotics engineering"],
  c07: ["matlab", "mathematics", "simulation", "data analysis"],
  c08: ["python", "programming", "software development"],
  c09: ["excel", "microsoft office", "spreadsheets", "data analysis"],
  c10: ["solidworks", "cad", "mechanical design", "3d modeling"],
  c11: ["solidworks", "cad", "mechanical design", "3d modeling"],
  c12: ["finance", "financial markets", "economics", "investment", "banking"],
  c13: ["computer science", "programming", "coding", "algorithms", "software development"],
  c14: ["digital marketing", "seo", "search engine optimization", "social media", "advertising", "content marketing"],
  c15: ["data analysis", "data analytics", "data science", "digital skills"],
  c16: ["networking", "cybersecurity", "network security", "cisco", "ccna", "it support"],
  c17: ["marketing", "inbound marketing", "content marketing", "sales", "seo"],
  c18: ["programming", "coding", "web development", "javascript", "html", "css", "python"],
  c19: ["data science", "data analytics", "python", "machine learning", "statistics", "sql"],
  c21: ["artificial intelligence", "agentic ai", "claude", "coding", "software development"],
  c22: ["networking", "linux", "software defined networking", "network infrastructure"],
  c23: ["digital marketing", "advertising", "social media", "campaign management"],
  c24: ["generative ai", "artificial intelligence", "prompt engineering", "large language models"],
  c25: ["cybersecurity", "cyber security", "information security", "risk management", "incident response"],
  c26: ["data analytics", "data science", "sql", "statistics", "data visualization"],
  c27: ["generative ai", "artificial intelligence", "agentic ai", "machine learning"],
  c28: ["generative ai", "artificial intelligence", "cloud computing", "aws", "machine learning"],
  c29: ["generative ai", "artificial intelligence", "machine learning", "large language models"],
  c30: ["artificial intelligence", "machine learning", "computer science"],
  c31: ["investment banking", "finance", "financial markets", "investment", "economics"],
  c32: ["microsoft azure", "cloud computing", "cloud infrastructure", "it support"],
  c33: ["aws", "amazon web services", "cloud computing", "cloud infrastructure"],
  c34: ["cybersecurity", "cyber security", "network security", "information security"],
  c35: ["networking", "network infrastructure", "cisco", "ccna", "it support"],
  c36: ["large language models", "llm", "natural language processing", "nlp", "machine learning"],
  c37: ["artificial intelligence", "machine learning", "deep learning", "data science"],
  c38: ["mongodb", "database", "nosql", "sql", "data storage"],
  c39: ["programming", "coding", "software development", "web development", "developer"],
  c40: ["seo", "digital marketing", "search engine optimization", "analytics", "advertising"]
};

function normalizeText(value) {
  return String(value || "").toLowerCase()
    .replace(/c\s*\+\s*\+/g, "cplusplus")
    .replace(/c\s*#/g, "csharp")
    .replace(/\.net/g, "dotnet")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function bytesFromDataUrl(data) {
  const match = /^data:[^,]*;base64,([\s\S]+)$/i.exec(data || "");
  if (!match) throw new Error("The saved resume file could not be read.");
  if (match[1].length > 900000) throw new Error("This resume is too large to analyze in the browser.");
  const binary = atob(match[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function loadPdfJs() {
  if (!pdfjsPromise) pdfjsPromise = import(PDFJS_URL);
  try { return await pdfjsPromise }
  catch (error) { pdfjsPromise = null; throw new Error("Could not load the PDF reader. Check your connection and try again.") }
}

function loadMammoth() {
  if (window.mammoth) return Promise.resolve(window.mammoth);
  if (!mammothPromise) {
    mammothPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = MAMMOTH_URL;
      script.async = true;
      script.onload = () => {
        if (window.mammoth) resolve(window.mammoth);
        else { mammothPromise = null; reject(new Error("The DOCX reader did not initialize.")) }
      };
      script.onerror = () => {
        mammothPromise = null;
        reject(new Error("Could not load the DOCX reader. Check your connection and try again."));
      };
      document.head.appendChild(script);
    });
  }
  return mammothPromise;
}

async function extractPdfText(bytes) {
  const pdfjs = await loadPdfJs();
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
  const loadingTask = pdfjs.getDocument({ data: bytes, isEvalSupported: false });
  let documentProxy = null;
  try {
    documentProxy = await loadingTask.promise;
    if (documentProxy.numPages > MAX_PDF_PAGES) throw new Error("For privacy and performance, resume matching supports PDFs up to 30 pages.");
    const pages = [];
    for (let pageNumber = 1; pageNumber <= documentProxy.numPages; pageNumber++) {
      const page = await documentProxy.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map(item => typeof item.str === "string" ? item.str : "").join(" "));
      page.cleanup();
      if (pages.join(" ").length >= MAX_TEXT_LENGTH) break;
    }
    return pages.join(" ").slice(0, MAX_TEXT_LENGTH);
  } finally {
    if (documentProxy) await documentProxy.destroy();
    else await loadingTask.destroy();
  }
}

async function extractDocxText(bytes) {
  const mammoth = await loadMammoth();
  const result = await mammoth.extractRawText({ arrayBuffer: bytes.buffer });
  return result.value.slice(0, MAX_TEXT_LENGTH);
}

export async function extractResumeText(data, fileName) {
  const name = String(fileName || "").toLowerCase();
  const bytes = bytesFromDataUrl(data);
  let text;
  if (name.endsWith(".pdf") || /^data:application\/pdf[;,]/i.test(data || "")) {
    text = await extractPdfText(bytes);
  } else if (name.endsWith(".docx")) {
    text = await extractDocxText(bytes);
  } else {
    throw new Error("Automatic matching supports text-based PDF and DOCX files. Convert legacy .DOC files to PDF or DOCX for suggestions.");
  }
  if (text.trim().length < 20) throw new Error("We couldn’t find readable text. Scanned/image-only PDFs need OCR before they can be matched.");
  return text;
}

function phraseInText(text, phrase) {
  return (" " + text + " ").includes(" " + normalizeText(phrase) + " ");
}

function displayTopic(topic) {
  return ({
    ai: "AI", aws: "AWS", cplusplus: "C++", csharp: "C#", ccna: "CCNA", cisco: "Cisco",
    cybersecurity: "Cybersecurity", gcp: "Google Cloud", it: "IT", javascript: "JavaScript",
    llm: "LLM", linux: "Linux", nlp: "NLP", python: "Python", seo: "SEO", sql: "SQL",
    typescript: "TypeScript"
  })[topic] || topic.replace(/\b[a-z]/g, letter => letter.toUpperCase());
}

export function findResumeMatches(text, programs) {
  const normalized = normalizeText(text), resumeTerms = new Set(normalized.split(" ").filter(term => term.length > 1 && !STOP_WORDS.has(term)));
  const matches = [];
  (programs || []).forEach(course => {
    const titleTerms = new Set(normalizeText(course.title).split(" ").filter(term => term.length > 1 && !STOP_WORDS.has(term)));
    const titleMatches = [...titleTerms].filter(term => resumeTerms.has(term));
    const topicMatches = (COURSE_TOPICS[course.id] || []).filter(topic => phraseInText(normalized, topic));
    const score = titleMatches.length * 3 + topicMatches.length * 2;
    if (score < 2) return;
    const topics = [...new Set(topicMatches.concat(titleMatches))].map(displayTopic);
    matches.push({ course, score, topics });
  });
  return matches.sort((a, b) => b.score - a.score || a.course.title.localeCompare(b.course.title)).slice(0, 5);
}

export async function getResumeMatches(data, fileName, programs) {
  const text = await extractResumeText(data, fileName);
  return findResumeMatches(text, programs);
}
