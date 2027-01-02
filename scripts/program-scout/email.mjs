import { KINDS } from "./profile.mjs";

const DAY = 86_400_000;
const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const SINGULAR = { internship: "internship", accelerator: "accelerator", funding: "startup funding offer", training: "fellowship" };
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
const date = (time) => new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function closing(deadline, now) {
  const days = Math.floor((deadline - now) / DAY);
  return `Closes ${date(deadline)} (${days === 0 ? "today" : days === 1 ? "1 day left" : `${days} days left`})`;
}

/** `matches` are new. `reminders` were sent before and are about to close. */
export function buildEmail({ matches, reminders = [], failed = [] }, now) {
  const counts = Object.keys(KINDS)
    .map((kind) => [matches.filter((match) => match.kind === kind).length, SINGULAR[kind]])
    .filter(([count]) => count)
    .map(([count, word]) => plural(count, word));
  const subject = (
    matches.length ? `${counts.join(", ")}: ${matches[0].title}` : `Closing soon: ${reminders.map((item) => item.title).join("; ")}`
  ).replace(/\s+/g, " ").slice(0, 140);

  const sections = [
    ["Closing soon", reminders],
    ...Object.entries(KINDS).map(([kind, heading]) => [heading, matches.filter((match) => match.kind === kind)]),
  ].filter(([, items]) => items.length);
  const facts = (item) => [item.deadline && closing(item.deadline, now), item.pay, item.location, `via ${item.source}`].filter(Boolean);
  const note = failed.length ? `Could not be checked this time: ${failed.join(", ")}.` : "";

  const text = [
    ...sections.flatMap(([heading, items]) => [
      heading.toUpperCase(),
      ...items.map((item) =>
        [
          item.title,
          facts(item).join(" | "),
          ...(item.reasons ?? []).map((reason) => `+ ${reason}`),
          ...(item.checks ?? []).map((check) => `? ${check}`),
          item.official && `Apply: ${item.official}`,
          `Details: ${item.url}`,
        ].filter(Boolean).join("\n"),
      ),
    ]),
    "Never pay a fee to apply. Check the closing date and rules on the official page.",
    note,
  ].filter(Boolean).join("\n\n");

  const list = (items) => items.map((item) => `<li style="margin:4px 0">${escape(item)}</li>`).join("");
  const button = (href, label, solid) =>
    `<a href="${escape(href)}" style="display:inline-block;margin:12px 8px 0 0;padding:9px 16px;border-radius:8px;border:1px solid #14181f;text-decoration:none;font-weight:bold;${solid ? "background:#14181f;color:#ffffff" : "color:#14181f"}">${label}</a>`;
  const html = `<div style="font:16px/1.5 Arial,sans-serif;color:#14181f;max-width:600px">${sections
    .map(
      ([heading, items]) => `<h2 style="font-size:20px;margin:28px 0 8px">${escape(heading)}</h2>${items
        .map(
          (item) => `
<div style="border-top:1px solid #d5dbe3;padding:16px 0">
  <div style="font-size:18px;font-weight:bold">${escape(item.title)}</div>
  <div style="color:#515b69;margin-top:4px">${escape(facts(item).join(", "))}</div>
  ${item.reasons?.length ? `<ul style="margin:10px 0 0;padding-left:20px">${list(item.reasons)}</ul>` : ""}
  ${item.checks?.length ? `<div style="margin-top:10px;font-weight:bold">Check first</div><ul style="margin:4px 0 0;padding-left:20px">${list(item.checks)}</ul>` : ""}
  ${item.official ? button(item.official, "Apply", true) : ""}${button(item.url, "Read the details", !item.official)}
</div>`,
        )
        .join("")}`,
    )
    .join("")}
<p style="border-top:1px solid #d5dbe3;padding-top:14px;color:#515b69;font-size:14px">Never pay a fee to apply. Check the closing date and rules on the official page. ${escape(note)}</p></div>`;

  return { subject, text, html };
}
