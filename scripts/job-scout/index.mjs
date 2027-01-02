// Finds postings that fit profile.mjs and emails the new ones.
//   npm run scout:preview   print matches, send nothing
//   npm run scout           send the email and remember what was sent
import { fileURLToPath } from "node:url";
import { buildEmail } from "./email.mjs";
import { evaluate } from "./match.mjs";
import { profile } from "./profile.mjs";
import { createMailer, DAY, loadState, readSources, requirePassword, saveState } from "./shared.mjs";
import { sources } from "./sources.mjs";

const preview = process.argv.includes("--preview");
const stateFile = fileURLToPath(new URL(".state/seen.json", import.meta.url));
const now = Date.now();
requirePassword(preview);

const normalise = (value) => (value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const isWebUrl = (value) => /^https?:\/\//i.test(value ?? "");

const state = { seen: {}, checked: {}, ...(await loadState(stateFile)) };
const save = () => {
  state.seen = Object.fromEntries(Object.entries(state.seen).filter(([, time]) => now - time < 60 * DAY));
  return saveState(stateFile, state);
};
const { seen } = state;
const { items, failed } = await readSources(sources, state.checked, { now, all: preview });

const rejected = {};
const accepted = new Map();
for (const item of items) {
  // The same job is often on several boards.
  const key = item.kind === "gig" ? item.id : `${normalise(item.company)}|${normalise(item.title)}`;
  if (seen[key] || !isWebUrl(item.url)) continue;
  const verdict = evaluate(item, now);
  if (!verdict.accepted) {
    rejected[verdict.reason] = (rejected[verdict.reason] ?? 0) + 1;
  } else if (!(accepted.get(key)?.score >= verdict.score)) {
    accepted.set(key, { ...item, ...verdict, key });
  }
}
const matches = [...accepted.values()].sort((a, b) => b.score - a.score).slice(0, profile.maxPerEmail);

console.log("Rejected:", rejected);
console.log(`New matches: ${accepted.size}`);

const email = matches.length ? buildEmail(matches, failed) : null;
if (preview) {
  if (email) console.log(`\nSubject: ${email.subject}\n\n${email.text}`);
  process.exit(0);
}

const mailer = createMailer({ name: "Job scout", state, save, now });
await mailer.check();
if (email) {
  await mailer.send(email);
  console.log(`Emailed ${matches.length} matches.`);
  // Marked only after the email is accepted, so a failed send is tried again.
  for (const match of matches) seen[match.key] = now;
}
await save();
