// What both scouts need: remembering what was sent, reading sources when due, and Gmail.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import nodemailer from "nodemailer";
import { profile } from "./profile.mjs";

export const DAY = 86_400_000;

export async function loadState(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

export async function saveState(file, state) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(state));
}

/** Reads every source that is due. One that fails does not stop the others. */
export async function readSources(sources, checked, { now, all }) {
  // Runs start every few minutes, but each site is only asked when it is due.
  const names = Object.keys(sources).filter(
    (name) => all || now - (checked[name] ?? 0) >= (sources[name].every - 3) * 60_000,
  );
  // A few at a time: a slow connection drops requests when all start together.
  const results = [];
  const waiting = names.map((name, index) => [name, index]);
  const worker = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift())
      [results[next[1]]] = await Promise.allSettled([sources[next[0]].read()]);
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  const items = [];
  const failed = [];
  results.forEach((result, index) => {
    const name = names[index];
    if (result.status === "fulfilled") {
      console.log(`${name}: ${result.value.length} postings`);
      checked[name] = now;
      items.push(...result.value.map((item) => ({ ...item, source: name })));
    } else {
      failed.push(name);
      // A site that refuses is asked again at its usual time, not on every run.
      if (/^HTTP 4/.test(result.reason?.message)) checked[name] = now;
      console.error(`${name}: failed (${result.reason?.message ?? result.reason})`);
    }
  });
  return { items, failed };
}

/** Gmail for one scout. Problems end the run, and are reported at most once a day. */
export function createMailer({ name, state, save, now }) {
  const user = process.env.GMAIL_USER || profile.recipient;
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: process.env.GMAIL_APP_PASSWORD },
  });

  /** GitHub emails about every failed run, so report the same problem once a day. */
  async function stop(message) {
    console.error(message);
    const report = now - (state.reportedAt ?? 0) > DAY;
    if (report) state.reportedAt = now;
    await save();
    process.exit(report ? 1 : 0);
  }

  return {
    /** Once a day even without a match, so a bad password does not go unnoticed. */
    async check() {
      if (now - (state.mailCheckedAt ?? 0) <= DAY) return;
      await transport.verify().catch((error) => stop(`Gmail login failed: ${error.message}`));
      state.mailCheckedAt = now;
      console.log("Gmail login works.");
    },
    async send(email) {
      await transport
        .sendMail({ from: { name, address: user }, to: profile.recipient, ...email })
        .catch((error) => stop(`Email not sent: ${error.message}`));
    },
  };
}

export function requirePassword(preview) {
  if (preview || process.env.GMAIL_APP_PASSWORD) return;
  console.error("GMAIL_APP_PASSWORD is not set. See README.md, or use the preview command.");
  process.exit(1);
}
