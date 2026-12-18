const BLOCKED_WORDS = [
  "ass", "asshole", "bastard", "bitch", "blowjob", "bullshit", "cock", "crap", "cunt", "damn", "dick",
  "fuck", "hell", "heilhitler", "motherfucker", "masturbate", "masturbation", "nazi", "nudes", "orgasm",
  "piss", "porn", "pornography", "pussy", "rape", "shit", "slut", "suicide", "whore"
];
const WORD_PATTERNS = BLOCKED_WORDS.map(word => new RegExp("(^|[^a-z0-9])" + word.split("").join("[^a-z0-9]*") + "([^a-z0-9]|$)", "i"));
const PHRASE_PATTERNS = [
  /\b(?:i(?: am|'m)? going to|i will|i'll|gonna)\s+(?:kill|hurt|shoot|bomb)\b/i,
  /\b(?:kill|hurt|shoot|bomb)\s+(?:you|him|her|them|everyone|all)\b/i,
  /\b(?:white\s+power|white\s+supremac(?:y|ist)|heil\s+hitler|ethnic\s+cleansing|sexual\s+assault)\b/i,
  /\b(?:child\s+porn|sex\s+toy|onlyfans)\b/i
];
const PERSONAL_INFO_PATTERNS = [
  /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i,
  /(?:^|[^0-9])(?:\+?1[\s().-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?:$|[^0-9])/,
  /\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/,
  /\b(?:\d[ -]?){13,19}\b/,
  /\b\d{1,6}\s+(?:[a-z0-9.'-]+\s+){0,5}(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|court|ct|parkway|pkwy)\b/i
];
const BLOCK_MESSAGE = "Remove profanity, explicit or hateful language, threats, and personal contact or identification details before submitting.";

export function contentBlockReason(...values) {
  const texts = values.flat(Infinity).filter(value => typeof value === "string");
  for (const value of texts) {
    const text = value.normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "");
    const normalized = text.toLowerCase().replace(/[013457$!]/g, char => ({ "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "$": "s", "!": "i" })[char]);
    const variants = [normalized, normalized.replace(/@/g, "a"), normalized.replace(/@/g, "u"), normalized.replace(/@/g, "i")];
    if (variants.some(variant => WORD_PATTERNS.some(pattern => pattern.test(variant))) || PHRASE_PATTERNS.some(pattern => pattern.test(normalized)) || PERSONAL_INFO_PATTERNS.some(pattern => pattern.test(text))) return BLOCK_MESSAGE;
  }
  return "";
}

export function assertContentAllowed(...values) {
  const reason = contentBlockReason(...values);
  if (reason) throw new Error(reason);
}
