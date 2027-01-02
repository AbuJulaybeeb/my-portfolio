import assert from "node:assert/strict";
import test from "node:test";
import { buildEmail } from "./email.mjs";
import { evaluate, kindOf, sameProgram } from "./match.mjs";
import { articleHtml, deadlineIn, moneyIn, officialLink, payIn } from "./page.mjs";

const DAY = 86_400_000;
const now = Date.parse("2027-01-02T12:00:00Z");
const post = (title, text = "Applications are open. Deadline: February 7, 2027. Open to Nigerian applicants.", more = {}) => ({
  title, url: "https://blog.example/post", description: text, text, postedAt: now - DAY, source: "Blog", ...more,
});
const reason = (...args) => evaluate(post(...args), now).reason;

test("sorts programs into kinds", () => {
  assert.equal(kindOf(post("Software Engineering Internship 2027")), "internship");
  assert.equal(kindOf(post("iDICE Founders Lab Cohort 3")), "accelerator");
  assert.equal(kindOf(post("Seed Grants for African Startups 2027")), "funding");
  assert.equal(kindOf(post("Open-Source AI Fellowship 2027")), "training");
  assert.equal(kindOf(post("Why banks are merging")), null);
});

test("accepts an open program and reads its facts", () => {
  const result = evaluate(post("iDICE Founders Lab Cohort 3: ₦10 Million for Young Nigerian Tech Innovators"), now);
  assert.equal(result.accepted, true);
  assert.equal(new Date(result.deadline).toISOString().slice(0, 10), "2027-02-07");
  assert.ok(result.reasons.some((line) => line.includes("₦10 Million")));
});

test("rejects what cannot be applied for", () => {
  assert.equal(reason("Tech Startup Accelerator 2027", "Applications open. Deadline: 20 December 2026"), "closed");
  assert.equal(reason("Startup Grant Program (India)"), "another country");
  assert.equal(reason("Graduate Internship for Young South African graduates"), "another country");
  assert.equal(reason("10 Grant Opportunities for Businesses in 2027"), "news or a list");
  assert.equal(reason("Egyptian startup raises seed funding"), "news or a list");
  assert.equal(reason("Agriculture Startup Accelerator 2027"), "different field");
  assert.equal(reason("Tech Startup Accelerator", "Apply now. Eligible countries: Kenya and Rwanda"), "another country");
});

test("keeps a 'how to apply' post", () => {
  assert.equal(evaluate(post("Foundation Entrepreneurship Programme 2027: Requirements and How to Apply"), now).accepted, true);
});

test("accepts paid and unpaid internships, and labels them", () => {
  const job = { job: true, location: "Nigeria" };
  assert.equal(evaluate(post("Backend Developer Intern at Acme", "A monthly allowance is given.", job), now).pay, "Paid");
  assert.equal(evaluate(post("Backend Developer Intern at Acme", "This is an unpaid internship.", job), now).pay, "Unpaid");
  assert.equal(evaluate(post("Backend Developer Intern at Acme", "Join the team.", job), now).pay, "Pay not stated");
  assert.equal(reason("Marketing Intern at Acme", "Join the team.", job), "different field");
  assert.equal(reason("Software Intern at Acme", "Join the team.", { job: true, location: "Berlin" }), "another country");
});

test("finds a tech internship inside a post with several openings", () => {
  const text = "Acme is recruiting to fill the following positions: Accountant, Software Developer Intern, Driver and Cook.";
  const result = evaluate(post("Acme Limited Job Recruitment (4 Positions)", text, { job: true, location: "Nigeria" }), now);
  assert.equal(result.accepted, true);
  assert.match(result.reasons[0], /Software Developer Intern/);
});

test("reads closing dates in several forms", () => {
  const on = (text) => {
    const time = deadlineIn(text, { now, postedAt: now });
    return time && new Date(time).toISOString().slice(0, 10);
  };
  assert.equal(on("Application Deadline: March 1st, 2027"), "2027-03-01");
  assert.equal(on("Apply on or before the 16th of January 2027."), "2027-01-16");
  assert.equal(on("Applications close on 22 January"), "2027-01-22");
  assert.equal(on("Deadline\n2027-02-10"), "2027-02-10");
  assert.equal(on("Early deadline: 1 December 2026. Final deadline: 5 February 2027"), "2027-02-05");
  assert.equal(on("The programme starts on 5 May 2027"), null);
});

test("reads pay and amounts", () => {
  assert.equal(payIn("No stipend is offered"), "Unpaid");
  assert.equal(moneyIn("Up to $5,000 in seed capital"), "$5,000");
  assert.equal(moneyIn("₦10 million for founders"), "₦10 million");
  assert.equal(moneyIn("Open to all"), null);
});

test("takes the article and the official link from a page", () => {
  const html = `<nav><a href="https://ads.example">Apply for cards</a></nav><div class="entry-content"><p>${"Text ".repeat(150)}</p>
    <a href="https://facebook.com/x">Apply with friends</a><a href="https://forms.example/a?x=1&amp;y=2">Apply here</a></div>
    <div id="comments">Deadline: 1 May 2020</div>`;
  const article = articleHtml(html);
  assert.ok(!article.includes("2020") && !article.includes("ads.example"));
  assert.equal(officialLink(article, "https://www.blog.example/p"), "https://forms.example/a?x=1&y=2");
});

test("recognises one program on several blogs", () => {
  const same = (a, b, more = {}) => sameProgram({ title: a, url: "a", ...more }, { title: b, url: "b", ...more });
  assert.ok(same("AfricaTech Prize 2027 for African Startups", "Call For Applications: AfricaTech Prize 2027 For African Startups To Pitch At VivaTech In Paris"));
  assert.ok(same("The Tony Elumelu Foundation Entrepreneurship Programme (TEEP) 2027", "Tony Elumelu Foundation Entrepreneurship Programme 2027: Apply for $5,000"));
  assert.ok(same("One name", "Another name entirely", { official: "https://forms.example/1" }));
  assert.ok(!same("UNDP Internship Programme 2027", "OECD Internship Programme 2027"));
  assert.ok(!same("Tony Elumelu Foundation Programme 2027", "Tony Elumelu Foundation Programme 2028"));
});

test("builds the email with sections, reminders and safe text", () => {
  const match = { ...post("<b>Lab</b> 2027"), ...evaluate(post("Founders Lab 2027"), now), official: "https://apply.example" };
  const email = buildEmail({ matches: [match], reminders: [{ title: "Old one", url: "https://x.example", deadline: now + DAY, source: "Blog" }], failed: ["Site"] }, now);
  assert.match(email.subject, /^1 accelerator: /);
  assert.ok(!email.html.includes("<b>Lab"));
  assert.match(email.text, /CLOSING SOON[\s\S]*1 day left[\s\S]*ACCELERATORS[\s\S]*Apply: https:\/\/apply\.example/);
  assert.match(email.text, /Could not be checked this time: Site/);
});
