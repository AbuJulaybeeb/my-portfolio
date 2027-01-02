// Decides whether an announcement is an open program that suits a developer and
// founder in Nigeria, and what to say about it.
import { NOT_FROM_NIGERIA } from "../job-scout/match.mjs";
import { deadlineIn, moneyIn, payIn } from "./page.mjs";
import { programs } from "./profile.mjs";

const DAY = 86_400_000;

const INTERNSHIP = /\b(intern(ship)?s?|externships?|trainees?|traineeships?|apprentices?|apprenticeships?|siwes|industrial training|outreachy|summer of code)\b/i;
const ACCELERATOR = /\b(accelerator|acceleration|incubat\w+|pre-?acceler\w+|founders?['’]? (lab|program(me)?|fellowship|institute|residency)|start-?up (program(me)?|studio|foundry|school|academy|bootcamp|mentorship|lab|launchpad)|venture (studio|builder|building)|entrepreneur(s|ship)? (program(me)?|bootcamp|academy|fellowships?)|mentorship program(me)?)\b/i;
const MONEY_WORD = /\b(grants?|seed|equity-free|funding|fund|prizes?|pitch\w*|credits|awards?|competition|challenge|world cup|financ\w+)\b/i;
const FOUNDER = /\b(start-?ups?|founders?|\w*preneur\w*|innovators?|innovation|msmes?|smes?|ventures?|business(es)?)\b/i;
const LEARNING = /\b(fellowships?|bootcamps?|training|mentorship|hackathons?|residency|leaders program(me)?|cohort)\b/i;

const TECH = /\b(software|developers?|programm(er|ing)|coding|full[- ]?stack|front[- ]?end|back[- ]?end|web ?3?|blockchain|crypto|smart contracts?|tech|technolog(y|ies)|techies|ict|computer|computing|data (science|scien\w+|engineer\w*|analy\w+)|ai|artificial intelligence|machine learning|cloud|cyber ?security|product (manage|design)\w*|ui ?\/ ?ux|open[- ]source|aws|robotics|fintech|digital (skills|product\w*|innovation))\b/i;
const IT = /\bIT\b/;
const isTech = (text) => TECH.test(text) || IT.test(text);
// Job titles need a closer match: a "Digital Sales Intern" is not a developer.
const DEVELOPER_JOB = /\b(software|developer|programmer|full[- ]?stack|front[- ]?end|back[- ]?end|web (dev\w*|design\w*)|blockchain|smart contracts?|solidity|ict|computer|data (scien\w+|engineer\w*|analy\w+)|ai|machine learning|cloud|devops|cyber ?security|product manage\w+|project manage\w+|ui ?\/ ?ux|protocol|engineering intern)\b/i;
const TAKES_COMPUTING = /\b(computer (science|engineering)|software (engineering|development)|information technology|ICT)\b/;

const OTHER_FIELD = /\b(journalis\w+|reporting|media professionals|scholarships?|scholars|ph\.?d|master['’]?s|postgraduate|undergraduate (degree|research)|research (fellowship|experiences)|researchers?|nurs\w+|medical|health\w*|hospital|pharma\w*|agri\w*|agro\w*|agrifood\w*|food\w*|farm\w*|livestock|cashew|ship-?owners?|vessel|films?|arts?|artists?|fashion|music|sports?|teachers?|ngos?|non-?profits?|conservation|ocean|wildlife|climate|biodiversity|policy|diplomacy|public affairs|audiovisual|legal|law|oil|petroleum|philanthropy|tenders?|consultancy|sales|marketing|graphic|content|social media|accounting|finance intern|hr|human resources?)\b/i;
const NEWS = /\b(raises?|raised|secures?|acquires?|acquisition|winners?|finalists|selected for|graduates from|commits|disburses?|beneficiaries|in review|to watch|how (i|we)|what (our|is)|why)\b|^how to\b|^(the )?(top |best )?\d+ (\w+ ){0,3}(scholarships?|grants?|internships?|opportunit\w+|startups|programmes?|programs|hot|best|of)\b|:\s*\d+ (\w+,? ){0,4}(scholarships|grants|opportunities)/i;
const OPEN_CALL = /\b(apply|applicants?|applications?|call for|deadline|nominations?|register|entries|submit)\b/i;

const PLACES = "south african?|uganda(n|ns)?|kenya(n|ns)?|ghana(ian|ians)?|rwanda(n|ns)?|tanzania(n|ns)?|zambia(n|ns)?|zimbabwe(an|ans)?|ethiopia(n|ns)?|egypt(ian|ians)?|morocc(o|an|ans)|tunisia(n|ns)?|cameroon(ian|ians)?|senegal(ese)?|congo(lese)?|rd congo|ivorian|namibia(n|ns)?|botswana|malawi(an|ans)?|india(n|ns)?|pakistan(i|is)?|bangladesh(i|is)?|nepal(i|ese)?|philippines?|filipino|indonesia(n|ns)?|american|u\\.?s\\.?a?|united states|uk|british|canad(a|ian|ians)|australia(n|ns)?|european|indigenous|refugees?|ukrain(e|ian|ians)|latin america(n)?|caribbean";
// "for Kenyan startups", "startups in India", "(India)". Plain "in Paris" is only where it happens.
const ONLY_THERE = new RegExp(`\\b(for|to) ((young|early-stage|emerging|aspiring|all|final.year|graduate|women) ){0,3}(${PLACES})\\b|\\b(startups?|entrepreneurs|founders|smes|businesses|graduates|students) (in|from) (the )?(${PLACES})\\b|\\((${PLACES})\\)|\\ben rd congo\\b`, "i");
const NIGERIA = /\b(nigerian?s?|lagos|abuja)\b/i;
const AFRICA = /\b(african?s?|sub-saharan|ecowas|emerging markets|developing countries|global south)\b/i;
const ANYWHERE = /\b(worldwide|any (country|nationality)|all (countries|nationalities|nations)|international (students|applicants|candidates|startups)|global(ly)?|open to (everyone|all)|anywhere|across the world|from around the world)\b/i;
const ELIGIBLE_COUNTRIES = /\b(eligible (countries|regions?|nationalities)|open to|target countries)\s*[:–-]\s*([^\n]{3,300})/i;

const WOMEN_ONLY = /\b(women|female|woman|girls)\b[- ]?(only|led|owned|founders?|entrepreneurs?|innovators|in tech)\b|\bfor (\w+ ){0,2}(women|girls)\b/i;
const STUDENTS = /\b(currently enrolled|enrolled in (a|an)|university students|undergraduates?|penultimate|final[- ]year|current students?)\b/i;

/** One post can list several openings: "for the positions of Accountant, Software Developer Intern and Cook". */
const hiddenInternship = ({ description }) =>
  description.slice(0, 1500).split(/[,;:.\n]|\band\b/)
    .find((part) => part.length < 80 && INTERNSHIP.test(part) && (DEVELOPER_JOB.test(part) || IT.test(part)))?.trim();

/** What sort of program the title announces, or null. */
export function kindOf(item) {
  const { title } = item;
  if (INTERNSHIP.test(title) || (item.job && hiddenInternship(item))) return "internship";
  if (item.job) return null;
  if (ACCELERATOR.test(title)) return "accelerator";
  if (MONEY_WORD.test(title) && (item.startups || FOUNDER.test(title))) return "funding";
  if (LEARNING.test(title) && isTech(title)) return FOUNDER.test(title) ? "accelerator" : "training";
  return null;
}

/** Checks the title alone, to decide whether the page is worth opening. */
export function screen(item, now = Date.now()) {
  const reject = (reason) => ({ accepted: false, reason });
  const kind = kindOf(item);
  if (!kind) return reject("not a program");
  if (!Number.isFinite(item.postedAt)) return reject("no date");
  if (now - item.postedAt > programs.maxAgeDays * DAY) return reject("too old");
  if (!item.job && NEWS.test(item.title)) return reject("news or a list");
  const listed = item.job && !INTERNSHIP.test(item.title) ? hiddenInternship(item) : null;
  const titleTech = item.job ? Boolean(listed) || DEVELOPER_JOB.test(item.title) || IT.test(item.title) : isTech(item.title);
  if (item.job && !titleTech) return reject("different field");
  if (!listed && OTHER_FIELD.test(item.title)) return reject("different field");
  if (ONLY_THERE.test(item.title) && !NIGERIA.test(item.title)) return reject("another country");
  return { accepted: true, kind, titleTech, listed };
}

/** Full check, once `item.text` holds the article. */
export function evaluate(item, now = Date.now()) {
  const reject = (reason) => ({ accepted: false, reason });
  const first = screen(item, now);
  if (!first.accepted) return first;
  const { kind, titleTech, listed } = first;
  const text = item.text || item.description;
  const all = `${item.title}\n${item.location ?? ""}\n${text}`;
  if (!item.job && !OPEN_CALL.test(all)) return reject("not open for applications");

  const deadline = deadlineIn(text, { now, postedAt: item.postedAt });
  if (deadline && deadline < now) return reject("closed");

  const nigeria = NIGERIA.test(all);
  const eligible = text.match(ELIGIBLE_COUNTRIES)?.[3];
  const included = eligible && (NIGERIA.test(eligible) || AFRICA.test(eligible) || ANYWHERE.test(eligible) || !new RegExp(`\\b(${PLACES})\\b`, "i").test(eligible));
  if (eligible && !included) return reject("another country");
  if (!nigeria && NOT_FROM_NIGERIA.some((pattern) => pattern.test(all))) return reject("another country");
  // A job with a place other than Nigeria or remote needs a visa before anything else.
  if (item.job && item.location && !nigeria && !AFRICA.test(item.location) && !/\b(remote|worldwide|anywhere|global)\b/i.test(item.location))
    return reject("another country");

  const checks = [];
  if (kind === "internship" && !titleTech) {
    if (!TAKES_COMPUTING.test(text)) return reject("different field");
    checks.push("Not only for tech, but it names computing or IT");
  }

  const africa = AFRICA.test(all);
  const reasons = listed ? [`One of several openings: ${listed}`] : [];
  if (nigeria) reasons.push("Names Nigeria");
  else if (africa) reasons.push("Open to Africa");
  else if (ANYWHERE.test(all)) reasons.push("Takes people from any country");
  else checks.push("Confirm that people in Nigeria can apply");
  if (WOMEN_ONLY.test(item.title)) checks.push("May be only for women");
  const forLearners = kind === "internship" || kind === "training";
  if (forLearners && STUDENTS.test(text)) checks.push("May be only for students or recent graduates");

  // Only from the title: an article mentions other sums too.
  const money = moneyIn(item.title);
  const pay = forLearners ? (item.pay ? `Paid, ${item.pay}` : payIn(all)) : "";
  if (money) reasons.push(`Offers up to ${money}, according to the announcement`);
  if (!deadline) checks.push(/\brolling\b/i.test(text) ? "Rolling applications, so apply early" : "No closing date found, so check it soon");

  const score =
    (nigeria ? 30 : africa ? 20 : ANYWHERE.test(all) ? 12 : 0) +
    (isTech(item.title) ? 20 : isTech(text) ? 8 : 0) +
    (deadline ? 10 : 0) + (money ? 8 : 0) + (pay.startsWith("Paid") ? 6 : 0) - checks.length * 2;
  return { accepted: true, kind, deadline, pay, reasons, checks, score };
}

const FILLER = new Set(
  "the a an and or of for in to by with at on from is are up your you how apply now open opens call calls applications application program programme programs programmes 2025 2026 2027 2028 2029 young african africa africans nigerian nigeria nigerians startups startup start ups entrepreneurs fully funded funding seed capital share support paid free international global requirements annual edition cohort usd intern internship internships at prize prizes award awards nominations submit register deadline million business businesses early stage".split(" "),
);
const wordsOf = (title) =>
  // What comes after a colon or bracket is the blog's own wording.
  new Set(
    title.toLowerCase().replace(/^(call for applications?|apply( now)?|nominations open|cfas?)\s*[:-]\s*/, "").split(/[:(|]| [–—-] /)[0]
      .replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((word) => word.length > 1 && !FILLER.has(word)),
  );
const yearOf = (title) => title.match(/\b20(2\d|3\d)\b/)?.[0];

/** A link without the tracking added by the blog. */
export const plainLink = (link) => link?.replace(/([?&])utm_[^&]*/g, "$1").replace(/[?&]+$/, "");

/** Several blogs announce the same program in different words. */
export function sameProgram(one, other) {
  if (plainLink(one.url) === plainLink(other.url)) return true;
  if (one.official && plainLink(one.official) === plainLink(other.official)) return true;
  const [a, b] = [one.title, other.title];
  if (yearOf(a) && yearOf(b) && yearOf(a) !== yearOf(b)) return false;
  const [left, right] = [wordsOf(a), wordsOf(b)];
  const shared = [...left].filter((word) => right.has(word)).length;
  const smaller = Math.min(left.size, right.size);
  if (!smaller) return a.toLowerCase() === b.toLowerCase();
  if (smaller > 1) return shared / smaller >= 0.75;
  // A single word is enough only if it is a name, such as "AfricaTech".
  return shared === 1 && ([...left].some((word) => right.has(word) && word.length >= 8) || left.size === right.size);
}
