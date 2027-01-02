// Reads the details out of an announcement: the text, the deadline, pay and the official link.
import { toText } from "../job-scout/sources.mjs";

const START = /<(?:div|section|article)\b[^>]*class="[^"]*\b(?:entry-content|td-post-content|post-content|single-content|article-content|theme-post-content|program-description)\b[^"]*"[^>]*>/i;
const END = /(?:id|class)="[^"]*\b(?:comments?|respond|related[\w-]*|jp-relatedposts|sharedaddy|author-box|post-navigation|sidebar|widget-area|yarpp[\w-]*|newsletter)\b/i;

/** The article itself, without menus, related posts or comments. */
export function articleHtml(html) {
  const clean = html.replace(/<(script|style|noscript|svg|form)\b[\s\S]*?<\/\1>/gi, " ");
  const start = clean.match(START);
  const from = start ? start.index : Math.max(0, clean.search(/<h1\b/i));
  const rest = clean.slice(from);
  const end = rest.slice(600).search(END);
  return end < 0 ? rest : rest.slice(0, end + 600).replace(/<[^>]*$/, "");
}

const SOCIAL = /(facebook|twitter|whatsapp|telegram|linkedin|instagram|youtube|pinterest|reddit|tiktok)\.|\/\/(x\.com|t\.me|wa\.me|bit\.ly\/\w*wa|play\.google|apps\.apple|akismet)/i;

/** The link to the organiser's own page or form, if the article has one. */
export function officialLink(html, pageUrl) {
  const site = new URL(pageUrl).hostname.replace(/^www\./, "");
  const links = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .map(([, href, label]) => ({ href: toText(href), label: toText(label) }))
    .filter(({ href }) => URL.canParse(href) && !new URL(href).hostname.endsWith(site) && !SOCIAL.test(href));
  const find = (pattern) => links.find(({ label }) => pattern.test(label))?.href;
  return find(/\b(apply|application (form|portal|link)|register)\b/i) ?? find(/\b(official|website|web ?page|portal)\b/i) ?? null;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?";
const DAY_NUMBER = "(\\d{1,2})(?:st|nd|rd|th)?";
const DATES = [
  { pattern: new RegExp(`\\b${DAY_NUMBER}\\s+(?:of\\s+)?${MONTH}(?:,?\\s+(20\\d\\d))?`, "i"), day: 1, month: 2, year: 3 },
  { pattern: new RegExp(`\\b${MONTH}\\s+${DAY_NUMBER}\\b(?:,?\\s+(20\\d\\d))?`, "i"), month: 1, day: 2, year: 3 },
  { pattern: /\b(20\d\d)-(\d\d)-(\d\d)\b/, year: 1, number: 2, day: 3 },
];

function readDate(text, postedAt) {
  const found = DATES.map((format) => ({ format, match: text.match(format.pattern) }))
    .filter(({ match }) => match)
    .sort((a, b) => a.match.index - b.match.index)[0];
  if (!found) return null;
  const { format, match } = found;
  const month = format.number ? Number(match[format.number]) - 1 : MONTHS.indexOf(match[format.month].slice(0, 3).toLowerCase());
  const day = Number(match[format.day]);
  // The end of that day.
  const at = (year) => Date.UTC(year, month, day + 1) - 1;
  if (match[format.year]) return at(Number(match[format.year]));
  const year = new Date(postedAt).getUTCFullYear();
  return at(year) < postedAt ? at(year + 1) : at(year);
}

/** When applications close, or null if the text does not say. */
export function deadlineIn(text, { now, postedAt }) {
  const keyword = /\b(deadlines?|closing date|applications? (?:will )?(?:close|end)s?|(?:apply|submit\w*|register) (?:\w+ ){0,4}(?:by|before)|open (?:until|till)|closes? (?:on|by)|(?:no|not) later than)\b/gi;
  const dates = [...text.matchAll(keyword)]
    .map((match) => readDate(text.slice(match.index + match[0].length, match.index + match[0].length + 90), postedAt || now))
    .filter((date) => date && Math.abs(date - now) < 500 * 86_400_000);
  // Later stages have deadlines too, so the first one still ahead is the one to meet.
  return dates.find((date) => date >= now) ?? dates[0] ?? null;
}

const UNPAID = /\b(unpaid|no (?:stipend|salary|pay|remuneration)|not (?:a )?(?:paid|remunerated)|voluntary (?:role|position|internship)|without (?:pay|remuneration))\b/i;
const PAID = /\b(paid (?:\w+ )?(?:internship|position|role|fellowship|program(?:me)?)|stipend|monthly allowance|salary|remuneration|remunerated|compensation|fully[ -]funded|(?:per|a|an) (?:hour|month|week))\b/i;
const MONEY = /(?:US\$|USD ?\$?|[$€£₦]|NGN ?|N(?=\d{2,3},\d{3})|\bR(?=\d))\s?\d[\d.,]*\d?(?:\s?(?:k|m|bn|million|billion)\b)?/i;

export const payIn = (text) => (UNPAID.test(text) ? "Unpaid" : PAID.test(text) ? "Paid" : "Pay not stated");
export const moneyIn = (text) => text.match(MONEY)?.[0].replace(/[.,]$/, "").trim() ?? null;
