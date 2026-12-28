import { profile } from "./profile.mjs";

// Every technology the scout can recognise, including ones not in the profile,
// so a posting is marked down for what it needs that you do not have.
const TECH = {
  "node.js": /\bnode(\.?js)?\b/i,
  express: /\bexpress(\.?js)\b/i,
  typescript: /\btypescript\b/i,
  javascript: /\bjavascript\b/i,
  postgresql: /\bpostgres(ql)?\b/i,
  mysql: /\bmysql\b/i,
  redis: /\bredis\b/i,
  docker: /\bdocker\b/i,
  rest: /\brest(ful)?[ -]?apis?\b/i,
  react: /\breact(\.?js)?\b(?![ -]native)/i,
  "next.js": /\bnext\.?js\b/i,
  tailwind: /\btailwind\b/i,
  firebase: /\b(firebase|firestore)\b/i,
  solidity: /\bsolidity\b/i,
  soroban: /\bsoroban\b/i,
  stellar: /\bstellar (network|blockchain|development|ecosystem|lumens)\b|\bon stellar\b/i,
  clarity: /\bclarity (smart )?contracts?\b/i,
  ethers: /\bethers(\.?js)?\b/i,
  viem: /\bviem\b/i,
  "smart contracts": /\bsmart[ -]contracts?\b/i,
  web3: /\bweb3\b/i,
  php: /\bphp\b/i,
  laravel: /\blaravel\b/i,
  wordpress: /\bwordpress\b/i,
  shopify: /\bshopify\b/i,
  java: /\bjava\b/i,
  kotlin: /\bkotlin\b/i,
  spring: /\bspring boot\b/i,
  ".net": /(^|[^\w])\.net\b|\bc#/i,
  "c++": /\bc\+\+/i,
  golang: /\bgolang\b|\bgo (developer|engineer|services?)\b/i,
  rust: /\brust\b/i,
  python: /\bpython\b/i,
  django: /\bdjango\b/i,
  ruby: /\bruby\b|\brails\b/i,
  scala: /\bscala\b/i,
  elixir: /\belixir\b/i,
  swift: /\bswift\b/i,
  "react native": /\breact[ -]native\b/i,
  flutter: /\bflutter\b/i,
  angular: /\bangular(js)?\b/i,
  vue: /\bvue(\.?js)?\b/i,
  svelte: /\bsvelte\b/i,
  electron: /\belectron\b/i,
  graphql: /\bgraphql\b/i,
  mongodb: /\bmongo(db)?\b/i,
  kafka: /\bkafka\b/i,
  kubernetes: /\bkubernetes\b|\bk8s\b/i,
  terraform: /\bterraform\b/i,
  supabase: /\bsupabase\b/i,
  "aws rds": /\b(aws|amazon) rds\b/i,
  "aws s3": /\bs3\b/i,
  "cloudflare r2": /\bcloudflare r2\b/i,
  prisma: /\bprisma\b/i,
  vercel: /\bvercel\b/i,
  nginx: /\bnginx\b/i,
  "github actions": /\bgithub actions\b/i,
  stripe: /\bstripe\b/i,
  posthog: /\bposthog\b/i,
  "better auth": /\bbetter[ -]auth\b/i,
  // Services you use by name do not count as needing AWS in general.
  aws: /\baws\b(?! (rds|s3)\b)/i,
  gcp: /\bgcp\b|\bgoogle cloud\b/i,
  azure: /\bazure\b/i,
  solana: /\bsolana\b/i,
  "machine learning": /\bmachine learning\b|\bpytorch\b|\btensorflow\b/i,
};

const ROLE =
  /\b(software|back[ -]?end|front[ -]?end|full[ -]?stack|web3?|blockchain|smart[ -]contracts?|solidity|soroban|dapp|protocol|node(\.?js)?|react(\.?js)?|next\.?js|typescript|javascript|api|product|platform)\b.*\b(engineer|developer|programmer|dev)\b|\b(engineer|developer|programmer)\b.*\b(back[ -]?end|front[ -]?end|full[ -]?stack|web3|blockchain|smart[ -]contracts?|solidity|node(\.?js)?|react|typescript|javascript)\b/i;

const TOO_SENIOR =
  /\b(senior|sr\.?|staff|principal|lead|head|director|manager|architect|vp|chief|cto|founding)\b/i;

const WRONG_ROLE =
  /\b(sales|support|recruit\w*|marketing|designer|qa|test(er|ing)?|data (engineer|scientist)|devops|sre|security|android|ios|mobile|embedded|firmware|hardware|unpaid|volunteer)\b/i;

// Phrases that rule out someone living in Nigeria.
const NOT_FROM_NIGERIA = [
  /\b(must|need to|required to|have to) (be )?(currently )?(based|located|reside|residing|live|living) (in|within)\b(?!\s+(africa|nigeria|emea))/i,
  /\bauthori[sz](ed|ation) to work in (the )?(us|u\.s\.|usa|united states|uk|united kingdom|eu|european union|canada)\b/i,
  /\b(us|u\.s\.|american|uk|eu|canadian) (citizens?|citizenship|persons?|residents?|work authori[sz]ation)\b/i,
  /\bsecurity clearance\b/i,
  /\b(us|u\.s\.|usa|uk|eu|europe|canada|india|latam|north america)[ -]only\b/i,
  /\bremote (in|within) (the )?(us|u\.s\.|usa|united states|uk|eu|europe|canada|india|latam)\b/i,
  /\bremote ?[-,(/]+ ?(us|u\.s\.|usa|united states|uk|eu|europe|canada|india|latam)\b/i,
];

const OPEN_LOCATION = /\b(worldwide|anywhere|global(ly)?|africa|nigeria|emea|lagos|abuja)\b/i;
const VAGUE_LOCATION = /^\s*(remote|fully remote|100% remote)?\s*$/i;

// "React, Angular or Vue" asks for one of them, so having React is enough.
const REACT_ALTERNATIVES = ["angular", "vue", "svelte"];

const DAY = 86_400_000;

export function techIn(text) {
  return Object.keys(TECH).filter((name) => TECH[name].test(text));
}

/** Highest number of years of experience the posting asks for, or null. */
export function yearsRequired(text) {
  const found = [];
  const pattern =
    /(\d{1,2})\s*(?:\+|plus|or more)?\s*(?:(?:-|–|—|to)\s*\d{1,2}\s*\+?\s*)?(?:years?|yrs?)\b([^.;\n]{0,60})/gi;
  for (const [, low, after] of text.matchAll(pattern)) {
    const years = Number(low);
    if (years <= 15 && /\b(experience|exp|building|developing|working|in|of|with|as)\b/i.test(after)) {
      found.push(years);
    }
  }
  return found.length ? Math.max(...found) : null;
}

/** Whether someone in Nigeria can apply: "open", "unstated" or "closed". */
export function eligibility(item) {
  const location = item.location ?? "";
  if (NOT_FROM_NIGERIA.some((pattern) => pattern.test(`${location}\n${item.title}\n${item.description}`))) {
    return "closed";
  }
  if (OPEN_LOCATION.test(location)) return "open";
  if (!VAGUE_LOCATION.test(location)) return "closed";
  return /\b(work from anywhere|anywhere in the world|worldwide|globally distributed|remote[ -]global)\b/i.test(item.description)
    ? "open"
    : "unstated";
}

/**
 * Checks one posting. Hard requirements come first, because meeting them is
 * what makes an application realistic; the score then ranks what is left.
 */
export function evaluate(item, now = Date.now()) {
  const reject = (reason) => ({ accepted: false, reason });
  const text = `${item.title}\n${(item.tags ?? []).join(", ")}\n${item.description}`;
  const isGig = item.kind === "gig";
  const ageDays = (now - item.postedAt) / DAY;
  const maxAge = isGig ? profile.gigs.maxAgeDays : profile.maxJobAgeDays;

  if (!Number.isFinite(ageDays)) return reject("no date");
  if (ageDays > maxAge) return reject("too old");
  if (item.expiresAt && item.expiresAt < now) return reject("expired");
  if (WRONG_ROLE.test(item.title)) return reject("different role");

  const years = yearsRequired(text);
  let access = "open";

  if (isGig) {
    const { maxBids, minFixedUsd, minHourlyUsd } = profile.gigs;
    if (item.bids > maxBids) return reject("too many bids");
    const floor = item.hourly ? minHourlyUsd : minFixedUsd;
    if (!(item.budgetUsd >= floor)) return reject("budget too low");
  } else {
    if (!ROLE.test(item.title)) return reject("different role");
    if (TOO_SENIOR.test(item.title) || item.senior) return reject("too senior");
    access = eligibility(item);
    if (access === "closed") return reject("location");
  }
  if (years !== null && years > profile.maxYearsRequired) return reject("too many years");

  const named = techIn(text);
  const tech = named.includes("react")
    ? named.filter((name) => !REACT_ALTERNATIVES.includes(name))
    : named;
  const have = tech.filter((name) => profile.skills.includes(name));
  const missing = tech.filter((name) => !profile.skills.includes(name));
  if (!have.some((name) => profile.core.includes(name))) return reject("no core skill");
  const missingInTitle = techIn(item.title).filter((name) => !profile.skills.includes(name));
  if (missingInTitle.length) return reject("title needs a skill you lack");

  const edge = have.filter((name) => profile.edge.includes(name));
  const score = Math.round(
    50 * (have.length / tech.length) +
      Math.min(have.length, 5) * 4 +
      (edge.length ? 10 : 0) +
      (access === "open" ? 10 : 0) +
      (isGig ? 10 * (1 - item.bids / (profile.gigs.maxBids + 1)) : years !== null ? 10 : 0),
  );
  if (score < profile.minScore) return reject("score below minimum");

  const reasons = [`Your matching skills: ${have.join(", ")}`];
  const checks = [];
  if (isGig) {
    reasons.push(`${item.bids} ${item.bids === 1 ? "bid" : "bids"} so far`);
  } else {
    if (access === "open") reasons.push(`Open to your location (${item.location || "says worldwide"})`);
    else checks.push("Says remote without naming countries, so confirm Nigeria is accepted");
    if (years !== null) reasons.push(`Asks for ${years} ${years === 1 ? "year" : "years"} of experience`);
    else checks.push("Does not state years of experience");
  }
  const days = Math.max(0, Math.floor(ageDays));
  const posted = days === 0 ? "Posted today" : `Posted ${days} ${days === 1 ? "day" : "days"} ago`;
  if (!isGig && days > profile.freshDays) checks.push(`${posted}, so confirm it is still open`);
  else reasons.push(posted);
  if (missing.length) checks.push(`Also mentions ${missing.join(", ")}`);

  return { accepted: true, score: Math.min(score, 100), reasons, checks };
}
