// Finds open internships, accelerators, startup funding and developer fellowships,
// and emails the new ones. Reminds once, shortly before each closes.
//   npm run programs:preview   print matches, send nothing
//   npm run programs           send the email and remember what was sent
import { fileURLToPath } from "node:url";
import { createMailer, DAY, loadState, readSources, requirePassword, saveState } from "../job-scout/shared.mjs";
import { get, toText } from "../job-scout/sources.mjs";
import { buildEmail } from "./email.mjs";
import { evaluate, plainLink, sameProgram, screen } from "./match.mjs";
import { articleHtml, officialLink } from "./page.mjs";
import { programs } from "./profile.mjs";
import { sources } from "./sources.mjs";

const preview = process.argv.includes("--preview");
// Next to the job scout's file, so the workflow keeps both in one cache.
const stateFile = fileURLToPath(new URL("../job-scout/.state/programs.json", import.meta.url));
const now = Date.now();
requirePassword(preview);

// `sent` holds the programs already emailed, `skipped` the links already judged unsuitable.
const state = { sent: [], skipped: {}, checked: {}, ...(await loadState(stateFile)) };
const save = () => {
  state.sent = state.sent.filter((item) => now - item.at < 300 * DAY);
  state.skipped = Object.fromEntries(Object.entries(state.skipped).filter(([, at]) => now - at < 60 * DAY));
  return saveState(stateFile, state);
};

const { items, failed } = await readSources(sources, state.checked, { now, all: preview });
const rejected = {};
const skip = (item, reason) => {
  rejected[reason] = (rejected[reason] ?? 0) + 1;
  if (process.env.VERBOSE) console.log(`  - ${reason}: ${item.title}`);
  state.skipped[item.url] = now;
};

// First by title, so that only promising pages are opened.
const candidates = [];
const links = new Set();
for (const item of items) {
  if (!/^https?:\/\//i.test(item.url) || links.has(item.url) || state.skipped[item.url]) continue;
  links.add(item.url);
  if (state.sent.some((sent) => sameProgram(sent, item))) continue;
  const verdict = screen(item, now);
  if (verdict.accepted) candidates.push(item);
  else skip(item, verdict.reason);
}
candidates.sort((a, b) => b.postedAt - a.postedAt);

/** Opens the announcement. If the site refuses, the feed's own text is used. */
async function open(item) {
  if (!item.page) return item;
  try {
    const html = articleHtml(await (await get(item.url, 2)).text());
    const text = toText(html);
    return { ...item, text: text.length > item.description.length ? text : item.description, official: plainLink(officialLink(html, item.url)) };
  } catch (error) {
    console.error(`Could not open ${item.url} (${error.message})`);
    // Anything else is a passing fault: leave it for the next run.
    return /^HTTP 4/.test(error.message) ? item : null;
  }
}

const accepted = [];
const queue = candidates.slice(0, programs.maxPages);
// Three at a time, to go easy on the sites.
for (let i = 0; i < queue.length; i += 3) {
  for (const item of await Promise.all(queue.slice(i, i + 3).map(open))) {
    // Checked again now that the official link is known.
    if (!item || state.sent.some((sent) => sameProgram(sent, item))) continue;
    const verdict = evaluate(item, now);
    if (!verdict.accepted) {
      skip(item, verdict.reason);
      continue;
    }
    const match = { ...item, ...verdict, url: plainLink(item.url) };
    const twin = accepted.findIndex((other) => sameProgram(other, item));
    if (twin < 0) accepted.push(match);
    else {
      // Of two posts about one program, keep the one that says more, and the link from either.
      const [best, other] = match.score > accepted[twin].score ? [match, accepted[twin]] : [accepted[twin], match];
      accepted[twin] = { ...best, official: best.official ?? other.official, deadline: best.deadline ?? other.deadline };
    }
  }
}
const matches = accepted.sort((a, b) => b.score - a.score).slice(0, programs.maxPerEmail);
const reminders = state.sent.filter(
  ({ deadline, at, reminded }) =>
    deadline && !reminded && deadline > now && deadline - now <= programs.remindDays * DAY && now - at > 2 * DAY,
);

console.log("Rejected:", rejected);
console.log(`New matches: ${accepted.length}, closing soon: ${reminders.length}`);

const email = matches.length || reminders.length ? buildEmail({ matches, reminders, failed }, now) : null;
if (preview) {
  if (email) console.log(`\nSubject: ${email.subject}\n\n${email.text}`);
  process.exit(0);
}

const mailer = createMailer({ name: "Program scout", state, save, now });
await mailer.check();
if (email) {
  await mailer.send(email);
  console.log(`Emailed ${matches.length} programs and ${reminders.length} reminders.`);
  // Marked only after the email is accepted, so a failed send is tried again.
  for (const item of reminders) item.reminded = true;
  for (const { title, url, official, deadline, pay, source } of matches)
    state.sent.push({ title, url, official, deadline, pay, source, at: now });
}
await save();
