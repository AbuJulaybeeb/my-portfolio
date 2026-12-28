import assert from "node:assert/strict";
import test from "node:test";
import { buildEmail } from "./email.mjs";
import { eligibility, evaluate, techIn, yearsRequired } from "./match.mjs";
import { parseRss, toText } from "./sources.mjs";

const now = Date.parse("2026-12-27T12:00:00Z");
const job = (overrides = {}) => ({
  id: "x:1",
  title: "Full Stack Developer",
  company: "Acme",
  url: "https://example.com/1",
  location: "Worldwide",
  description: "2+ years of experience with Node.js, TypeScript, React and PostgreSQL.",
  postedAt: now - 86_400_000,
  ...overrides,
});
const gig = (overrides = {}) =>
  job({ kind: "gig", title: "Solidity escrow contract", description: "Smart contract in Solidity with a React front end", bids: 4, budgetUsd: 500, ...overrides });
const reason = (item) => evaluate(item, now).reason;

test("accepts a job that fits", () => {
  const result = evaluate(job(), now);
  assert.equal(result.accepted, true);
  assert.ok(result.score >= 75 && result.score <= 100);
});

test("rejects jobs that fail a hard requirement", () => {
  assert.equal(reason(job({ title: "Senior Full Stack Developer" })), "too senior");
  assert.equal(reason(job({ description: "5+ years of experience with Node.js and React" })), "too many years");
  assert.equal(reason(job({ location: "USA Only" })), "location");
  assert.equal(reason(job({ title: "Sales Engineer" })), "different role");
  assert.equal(reason(job({ title: "Java Software Developer" })), "title needs a skill you lack");
  assert.equal(reason(job({ postedAt: now - 31 * 86_400_000 })), "too old");
  assert.equal(reason(job({ postedAt: NaN })), "no date");
});

test("marks a job down for skills outside the profile", () => {
  const extra = "Node.js with Kotlin, Kafka, Kubernetes, Terraform, AWS, Scala";
  assert.equal(reason(job({ description: extra })), "score below minimum");
});

test("reads years of experience", () => {
  assert.equal(yearsRequired("3-5 years of experience"), 3);
  assert.equal(yearsRequired("5+ yrs building APIs, 2 years with React"), 5);
  assert.equal(yearsRequired("Founded 40 years ago in Berlin"), null);
  assert.equal(yearsRequired("No number here"), null);
});

test("works out whether Nigeria is eligible", () => {
  const at = (location, description = "") => eligibility({ title: "", location, description });
  assert.equal(at("Anywhere in the World"), "open");
  assert.equal(at("Europe, Africa"), "open");
  assert.equal(at("Remote"), "unstated");
  assert.equal(at("Remote", "You can work from anywhere"), "open");
  assert.equal(at("Remote (US)"), "closed");
  assert.equal(at("Berlin, Germany"), "closed");
  assert.equal(at("Worldwide", "You must be authorized to work in the United States"), "closed");
  assert.equal(at("Worldwide", "Must be based in Canada"), "closed");
});

test("keeps React and React Native apart", () => {
  assert.deepEqual(techIn("React Native app"), ["react native"]);
  assert.deepEqual(techIn("Java and JavaScript").sort(), ["java", "javascript"]);
});

test("treats Angular and Vue as alternatives to React, except in the title", () => {
  const description = "1 year of experience with TypeScript and React, Angular or Vue";
  assert.equal(evaluate(job({ description }), now).accepted, true);
  assert.equal(reason(job({ title: "Angular Frontend Developer", description })), "title needs a skill you lack");
});

test("tells the AWS services you use from AWS in general", () => {
  assert.deepEqual(techIn("AWS S3 and AWS RDS").sort(), ["aws rds", "aws s3"]);
  assert.deepEqual(techIn("Deep AWS knowledge"), ["aws"]);
});

test("filters gigs on bids and budget", () => {
  assert.equal(evaluate(gig(), now).accepted, true);
  assert.equal(reason(gig({ bids: 90 })), "too many bids");
  assert.equal(reason(gig({ budgetUsd: 30 })), "budget too low");
  assert.equal(reason(gig({ hourly: true, budgetUsd: 5 })), "budget too low");
});

test("parses feeds and strips markup", () => {
  const [field] = parseRss("<rss><item><title><![CDATA[A & B: Dev]]></title><description>&lt;p&gt;Hi&lt;/p&gt;</description></item></rss>");
  assert.equal(field("title"), "A & B: Dev");
  assert.equal(toText(field("description")), "Hi");
  assert.equal(field("missing"), "");
});

test("escapes posting text in the email", () => {
  const match = { ...job({ title: "<img src=x onerror=alert(1)>\nBcc: a@b.c" }), ...evaluate(job(), now), source: "Test" };
  const email = buildEmail([match], ["Remotive"]);
  assert.ok(!email.html.includes("<img"));
  assert.ok(!email.subject.includes("\n"));
  assert.ok(email.text.includes("Could not be checked this time: Remotive"));
});

test("keeps an older job but asks to confirm it is still open", () => {
  const verdict = evaluate(job({ postedAt: now - 20 * 86_400_000 }), now);
  assert.equal(verdict.accepted, true);
  assert.ok(verdict.checks.some((check) => /20 days ago/.test(check)));
});

const manager = (overrides = {}) =>
  job({
    title: "Product Manager",
    description:
      "A blockchain ecosystem team. 3 years of experience. Own the roadmap, work with engineers and stakeholders, run agile sprints.",
    ...overrides,
  });

test("accepts project and product manager roles in Web3 and software", () => {
  assert.equal(evaluate(manager(), now).accepted, true);
  assert.equal(evaluate(manager({ title: "Technical Project Manager" }), now).accepted, true);
  assert.equal(evaluate(manager({ title: "Ecosystem Program Manager" }), now).accepted, true);
});

test("rejects manager roles that do not fit", () => {
  assert.equal(reason(manager({ title: "Senior Product Manager" })), "too senior");
  assert.equal(reason(manager({ title: "Lead Product Manager" })), "too senior");
  assert.equal(reason(manager({ title: "Product Marketing Manager" })), "different role");
  assert.equal(reason(manager({ title: "Construction Project Manager" })), "different role");
  assert.equal(reason(manager({ location: "New York" })), "location");
  assert.equal(reason(manager({ description: "Run events for a hotel group." })), "not a software or Web3 role");
});

test("rejects jobs that need another language", () => {
  assert.equal(reason(manager({ title: "Product Manager (Fluent English + Russian)" })), "needs another language");
  assert.equal(reason(job({ description: "Fluent German. 2 years with React and Node.js" })), "needs another language");
  assert.equal(evaluate(manager({ description: `${manager().description} Fluent English.` }), now).accepted, true);
});
