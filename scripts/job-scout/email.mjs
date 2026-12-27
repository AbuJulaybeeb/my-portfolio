const escape = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function buildEmail(matches, failedSources) {
  const jobs = matches.filter((match) => match.kind !== "gig").length;
  const gigs = matches.length - jobs;
  const counts = [jobs && plural(jobs, "job"), gigs && plural(gigs, "gig")].filter(Boolean).join(" and ");
  const subject = `${counts} worth applying to: ${matches[0].title}`.replace(/\s+/g, " ").slice(0, 140);

  const note =
    "Fit is how closely a posting matches your profile, out of 100. It is not your chance of being hired.";
  const failed = failedSources.length ? `Could not be checked today: ${failedSources.join(", ")}.` : "";

  const text = [
    ...matches.map((match) =>
      [
        `${match.title}${match.company ? `, ${match.company}` : ""}`,
        `Fit ${match.score}/100${match.pay ? ` | ${match.pay}` : ""} | via ${match.source}`,
        ...match.reasons.map((reason) => `+ ${reason}`),
        ...match.checks.map((check) => `? ${check}`),
        match.url,
      ].join("\n"),
    ),
    note,
    failed,
  ]
    .filter(Boolean)
    .join("\n\n");

  const list = (items) => items.map((item) => `<li style="margin:4px 0">${escape(item)}</li>`).join("");
  const rows = matches
    .map(
      (match) => `
<div style="border-top:1px solid #d5dbe3;padding:18px 0">
  <a href="${escape(match.url)}" style="color:#2f4d7a;font-size:18px;font-weight:bold">${escape(match.title)}</a>
  <div style="color:#515b69;margin-top:4px">${escape(
    [match.company, match.pay, `fit ${match.score}/100`, `via ${match.source}`].filter(Boolean).join(", "),
  )}</div>
  <ul style="margin:10px 0 0;padding-left:20px">${list(match.reasons)}</ul>
  ${match.checks.length ? `<div style="margin-top:10px;font-weight:bold">Check first</div><ul style="margin:4px 0 0;padding-left:20px">${list(match.checks)}</ul>` : ""}
</div>`,
    )
    .join("");
  const html = `<div style="font:16px/1.5 Arial,sans-serif;color:#14181f;max-width:600px">${rows}
<p style="border-top:1px solid #d5dbe3;padding-top:14px;color:#515b69;font-size:14px">${escape(note)} ${escape(failed)}</p></div>`;

  return { subject, text, html };
}
