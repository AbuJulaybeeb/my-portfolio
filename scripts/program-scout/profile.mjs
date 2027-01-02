// What the program scout looks for. Edit this file to widen or narrow it.

export const programs = {
  maxPerEmail: 15,
  maxAgeDays: 45,
  // Sent a second time this many days before it closes.
  remindDays: 3,
  // Article pages opened in one run, to go easy on the sites.
  maxPages: 40,
};

// Program types, in the order they appear in the email.
export const KINDS = {
  internship: "Internships",
  accelerator: "Accelerators and incubators",
  funding: "Funding and support for startups",
  training: "Fellowships and training for developers",
};
