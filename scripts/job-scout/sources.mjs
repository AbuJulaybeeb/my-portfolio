const HEADERS = { "User-Agent": "job-scout/1.0", Accept: "application/json, application/rss+xml, */*" };

export async function get(url, attempts = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
      if (response.ok) return response;
      // A 4xx other than "slow down" will not change on a retry.
      if (response.status < 500 && response.status !== 429) attempt = attempts;
      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}
export const getJson = async (url) => (await get(url)).json();

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(text) {
  return text.replace(/&(#x?[\da-f]+|\w+);/gi, (whole, code) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : "";
  });
}

export function toText(html = "") {
  // Decoded twice because several feeds escape HTML that is already escaped.
  return decode(decode(String(html)).replace(/<(br|\/p|\/li|\/h\d|\/div)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+/g, " ")
    .trim();
}

export function parseRss(xml) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map(([, body]) => (tag) => {
    const match = body.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`));
    if (!match) return "";
    const cdata = match[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
    return cdata ? cdata[1] : decode(match[1]).trim();
  });
}

const utc = (value) => Date.parse(/Z$|[+-]\d\d:?\d\d$|GMT/.test(value) ? value : `${value}Z`);

async function remotive() {
  const { jobs } = await getJson("https://remotive.com/api/remote-jobs?category=software-dev");
  return jobs.map((job) => ({
    id: `remotive:${job.id}`,
    title: job.title,
    company: job.company_name,
    url: job.url,
    location: job.candidate_required_location,
    description: toText(job.description),
    tags: job.tags,
    pay: job.salary,
    postedAt: utc(job.publication_date),
  }));
}

async function remoteOk() {
  const rows = await getJson("https://remoteok.com/api");
  return rows.filter((row) => row.id && row.position).map((job) => ({
    id: `remoteok:${job.id}`,
    title: toText(job.position),
    company: job.company,
    url: job.url,
    location: job.location,
    description: toText(job.description),
    tags: job.tags,
    pay: job.salary_min > 0 ? `$${job.salary_min} to $${job.salary_max} a year` : "",
    postedAt: Date.parse(job.date),
  }));
}

async function himalayas() {
  const queries = [
    "node.js", "typescript", "react", "full stack", "solidity", "web3", "smart contract", "stellar",
    "blockchain", "project manager", "product manager", "program manager",
  ];
  const pages = await Promise.all(
    queries.map((query) =>
      getJson(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(query)}&sort=recent&worldwide=true`),
    ),
  );
  return pages.flatMap((page) => page.jobs).map((job) => ({
    id: `himalayas:${job.guid}`,
    title: job.title,
    company: job.companyName,
    url: job.guid,
    location: job.locationRestrictions?.length ? job.locationRestrictions.join(", ") : "Worldwide",
    description: toText(job.description),
    senior: job.seniority?.length > 0 && !job.seniority.some((level) => /entry|junior|mid/i.test(level)),
    pay: job.minSalary ? `${job.currency} ${job.minSalary} to ${job.maxSalary} (${job.salaryPeriod})` : "",
    postedAt: job.pubDate * 1000,
    expiresAt: job.expiryDate * 1000,
  }));
}

async function jobicy() {
  const pages = await Promise.all(
    ["engineering", "management", "project-management"].map((industry) =>
      getJson(`https://jobicy.com/api/jobs?count=100&industry=${industry}`),
    ),
  );
  return pages.flatMap((page) => page.jobs ?? []).map((job) => ({
    id: `jobicy:${job.id}`,
    title: toText(job.jobTitle),
    company: toText(job.companyName),
    url: job.url,
    location: job.jobGeo,
    description: toText(job.jobDescription),
    postedAt: utc(job.pubDate),
    expiresAt: job.expiryDate ? utc(job.expiryDate) : undefined,
  }));
}

async function weWorkRemotely() {
  const categories = ["remote-back-end-programming-jobs", "remote-full-stack-programming-jobs", "remote-front-end-programming-jobs", "remote-product-jobs", "remote-management-and-finance-jobs"];
  const feeds = await Promise.all(
    categories.map(async (name) => (await get(`https://weworkremotely.com/categories/${name}.rss`)).text()),
  );
  return feeds.flatMap(parseRss).map((field) => {
    const [company, ...title] = field("title").split(":");
    return {
      id: `wwr:${field("guid")}`,
      title: title.join(":").trim() || company,
      company: title.length ? company.trim() : "",
      url: field("guid"),
      location: field("region"),
      description: toText(field("description")),
      tags: [field("skills")],
      postedAt: Date.parse(field("pubDate")),
      expiresAt: Date.parse(field("expires_at")) || undefined,
    };
  });
}

async function hackerNews() {
  const threads = await getJson("https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=6");
  const thread = threads.hits.find((hit) => /who is hiring/i.test(hit.title));
  if (!thread) throw new Error("no hiring thread found");
  const { hits } = await getJson(
    `https://hn.algolia.com/api/v1/search_by_date?tags=comment,story_${thread.objectID}&hitsPerPage=1000`,
  );
  return hits
    .filter((hit) => String(hit.parent_id) === thread.objectID && /\|/.test(hit.comment_text ?? ""))
    .map((hit) => {
      const text = toText(hit.comment_text);
      const header = text.split("\n")[0].slice(0, 250);
      const parts = header.split("|").map((part) => part.trim());
      const remote = parts.find((part) => /remote/i.test(part));
      return {
        id: `hn:${hit.objectID}`,
        title: parts.slice(1).find((part) => /engineer|developer|(product|project|program) manager/i.test(part)) ?? header,
        company: parts[0],
        url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
        location: remote ?? "On site",
        description: text,
        postedAt: hit.created_at_i * 1000,
      };
    });
}

async function freelancer() {
  const queries = ["solidity", "smart contract", "stellar", "node.js", "next.js", "typescript", "postgresql", "web3", "project manager"];
  const pages = await Promise.all(
    queries.map((query) =>
      getJson(
        "https://www.freelancer.com/api/projects/0.1/projects/active/?limit=50&full_description=true&job_details=true" +
          `&sort_field=time_updated&languages%5B%5D=en&query=${encodeURIComponent(query)}`,
      ),
    ),
  );
  return pages.flatMap((page) => page.result.projects).map((project) => {
    const rate = project.currency.exchange_rate ?? 0;
    const { minimum = 0, maximum } = project.budget ?? {};
    return {
      id: `freelancer:${project.id}`,
      kind: "gig",
      title: project.title,
      company: "",
      url: `https://www.freelancer.com/projects/${project.seo_url}`,
      description: project.description ?? project.preview_description ?? "",
      tags: (project.jobs ?? []).map((job) => job.name),
      bids: project.bid_stats?.bid_count ?? 0,
      hourly: project.type === "hourly",
      budgetUsd: (maximum ?? minimum) * rate,
      pay: `${project.currency.code} ${minimum}${maximum ? ` to ${maximum}` : "+"} ${project.type === "hourly" ? "an hour" : "fixed"}`,
      postedAt: project.time_submitted * 1000,
    };
  });
}

async function cryptoJobsList() {
  const items = parseRss(await (await get("https://cryptojobslist.com/rss.xml")).text());
  return items.map((field) => ({
    id: `cjl:${field("guid")}`,
    title: toText(field("title")),
    company: toText(field("dc:creator")),
    url: field("link"),
    location: toText(field("media:location")) || "Not stated",
    description: toText(field("description")),
    web3: true,
    // The feed holds the newest 100 postings but gives no dates.
    undated: true,
  }));
}

// Web3 organisations that publish their openings through a public hiring feed.
const BOARDS = {
  ashby: {
    stellar: "Stellar Development Foundation", solanalabs: "Solana Labs", "ava-labs": "Ava Labs",
    "polygon-labs": "Polygon Labs", oplabs: "OP Labs (Optimism)", "matter-labs": "Matter Labs (ZKsync)",
    starknetfoundation: "Starknet Foundation", aptosfoundation: "Aptos Foundation", mystenlabs: "Mysten Labs (Sui)",
    hashgraph: "Hashgraph (Hedera)", stacks: "Stacks", parity: "Parity (Polkadot)", layerzerolabs: "LayerZero",
    "eigen-labs": "Eigen Labs", uniswap: "Uniswap", morpho: "Morpho", alchemy: "Alchemy", quicknode: "QuickNode",
    phantom: "Phantom", opensea: "OpenSea", magiceden: "Magic Eden", consensys: "Consensys", "kraken.com": "Kraken",
  },
  greenhouse: { aptoslabs: "Aptos Labs", consensys: "Consensys", openzeppelin: "OpenZeppelin", ripple: "Ripple", bitgo: "BitGo" },
  lever: { arbitrumfoundation: "Arbitrum Foundation", offchainlabs: "Offchain Labs (Arbitrum)", "1inch": "1inch", moonpay: "MoonPay" },
};

const readBoard = {
  async ashby(slug) {
    const { jobs = [] } = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${slug}`);
    return jobs.map((job) => ({
      id: job.id,
      title: job.title,
      url: job.jobUrl,
      location: [job.location, ...(job.secondaryLocations ?? []).map((place) => place.location)].filter(Boolean).join(", "),
      description: job.descriptionPlain ?? "",
      postedAt: Date.parse(job.publishedAt),
    }));
  },
  async greenhouse(slug) {
    const { jobs = [] } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`);
    return jobs.map((job) => ({
      id: job.id,
      title: job.title,
      url: job.absolute_url,
      location: job.location?.name,
      description: toText(job.content),
      postedAt: Date.parse(job.first_published ?? job.updated_at),
    }));
  },
  async lever(slug) {
    const jobs = await getJson(`https://api.lever.co/v0/postings/${slug}?mode=json`);
    return jobs.map((job) => ({
      id: job.id,
      title: job.text,
      url: job.hostedUrl,
      location: (job.categories?.allLocations ?? [job.categories?.location]).filter(Boolean).join(", "),
      description: [job.descriptionPlain, ...(job.lists ?? []).map((list) => `${list.text}\n${toText(list.content)}`), job.additionalPlain].join("\n"),
      postedAt: job.createdAt,
    }));
  },
};

export async function web3Organisations() {
  const boards = Object.entries(BOARDS).flatMap(([system, names]) =>
    Object.entries(names).map(async ([slug, company]) =>
      (await readBoard[system](slug)).map((job) => ({ ...job, id: `${system}:${job.id}`, company, web3: true })),
    ),
  );
  const results = await Promise.allSettled(boards);
  const working = results.filter((result) => result.status === "fulfilled");
  if (!working.length) throw new Error("no hiring feed answered");
  return working.flatMap((result) => result.value);
}

/** `every` is the shortest gap in minutes, so free feeds are not overloaded. */
export const sources = {
  Freelancer: { read: freelancer, every: 0 },
  "Remote OK": { read: remoteOk, every: 30 },
  "Web3 organisations": { read: web3Organisations, every: 60 },
  CryptoJobsList: { read: cryptoJobsList, every: 60 },
  Himalayas: { read: himalayas, every: 60 },
  Jobicy: { read: jobicy, every: 60 },
  "We Work Remotely": { read: weWorkRemotely, every: 60 },
  "Hacker News": { read: hackerNews, every: 60 },
  // Remotive asks for no more than about four requests a day.
  Remotive: { read: remotive, every: 360 },
};
