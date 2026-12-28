// Finds postings that fit profile.mjs and emails the new ones.
//   npm run scout:preview   print matches, send nothing
//   npm run scout           send the email and remember what was sent
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
import { buildEmail } from "./email.mjs";
import { evaluate } from "./match.mjs";
import { profile } from "./profile.mjs";
import { sources } from "./sources.mjs";

const preview = process.argv.includes("--preview");
const stateFile = join(dirname(fileURLToPath(import.meta.url)), ".state", "seen.json");
const REMEMBER_MS = 60 * 86_400_000;

async function loadSeen() {
  try {
    return JSON.parse(await readFile(stateFile, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

const normalise = (value) => (value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const isWebUrl = (value) => /^https?:\/\//i.test(value ?? "");

const password = process.env.GMAIL_APP_PASSWORD;
if (!preview && !password) {
  console.error("GMAIL_APP_PASSWORD is not set. See README.md, or use npm run scout:preview.");
  process.exit(1);
}

const now = Date.now();
const names = Object.keys(sources);
const results = await Promise.allSettled(names.map((name) => sources[name]()));

const postings = [];
const failed = [];
results.forEach((result, index) => {
  const name = names[index];
  if (result.status === "fulfilled") {
    console.log(`${name}: ${result.value.length} postings`);
    postings.push(...result.value.map((item) => ({ ...item, source: name })));
  } else {
    failed.push(name);
    console.error(`${name}: failed (${result.reason?.message ?? result.reason})`);
  }
});
if (failed.length === names.length) {
  console.error("Every source failed.");
  process.exit(1);
}

const seen = await loadSeen();
const rejected = {};
const accepted = new Map();
for (const item of postings) {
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

const user = process.env.GMAIL_USER || profile.recipient;
const mailer = nodemailer.createTransport({ service: "gmail", auth: { user, pass: password } });
if (!preview) {
  // Checked even on days without a match, so a bad password fails the run.
  await mailer.verify();
  console.log("Gmail login works.");
}
if (!matches.length) process.exit(0);

const email = buildEmail(matches, failed);
if (preview) {
  console.log(`\nSubject: ${email.subject}\n\n${email.text}`);
  process.exit(0);
}

await mailer.sendMail({ from: { name: "Job scout", address: user }, to: profile.recipient, ...email });
console.log(`Emailed ${matches.length} matches.`);

// Saved only after the email is accepted, so a failed send is retried next run.
for (const match of matches) seen[match.key] = now;
const recent = Object.fromEntries(Object.entries(seen).filter(([, time]) => now - time < REMEMBER_MS));
await mkdir(dirname(stateFile), { recursive: true });
await writeFile(stateFile, JSON.stringify(recent));
