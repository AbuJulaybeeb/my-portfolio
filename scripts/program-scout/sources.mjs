// Public feeds that announce internships, accelerators, grants and fellowships.
import { get, getJson, parseRss, toText, web3Organisations } from "../job-scout/sources.mjs";

/** `page` marks posts worth opening for the deadline, pay and official link. */
const feed = (...urls) => async () => {
  const pages = await Promise.all(urls.map(async (url) => parseRss(await (await get(url)).text())));
  return pages.flat().map((field) => ({
    title: toText(field("title")),
    url: field("link"),
    description: toText(field("content:encoded") || field("description")),
    postedAt: Date.parse(field("pubDate")),
    page: true,
  }));
};

/** Sites that only list support for startups. */
const startupFeed = (...urls) => async () => (await feed(...urls)()).map((item) => ({ ...item, startups: true }));

const nigerianJobs = (url) => async () =>
  (await feed(url)()).map((item) => ({ ...item, job: true, location: "Nigeria" }));

async function himalayasInternships() {
  const queries = ["intern", "internship", "software intern", "developer intern", "blockchain intern"];
  const pages = await Promise.all(
    queries.map((query) =>
      getJson(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(query)}&sort=recent&worldwide=true`),
    ),
  );
  const jobs = new Map(pages.flatMap((page) => page.jobs).map((job) => [job.guid, job]));
  return [...jobs.values()].map((job) => ({
    title: `${job.title} at ${job.companyName}`,
    url: job.guid,
    description: toText(job.description),
    location: "Remote, worldwide",
    pay: job.minSalary ? `${job.currency} ${job.minSalary} to ${job.maxSalary}` : "",
    postedAt: job.pubDate * 1000,
    job: true,
  }));
}

async function web3Internships() {
  return (await web3Organisations()).map((job) => ({
    title: `${job.title} at ${job.company}`,
    url: job.url,
    description: job.description,
    location: job.location || "Not stated",
    postedAt: job.postedAt,
    job: true,
    web3: true,
  }));
}

/** `every` is the shortest gap in minutes, so the sites are not overloaded. */
export const sources = {
  "Opportunities for Africans": {
    read: feed("https://www.opportunitiesforafricans.com/feed/", "https://www.opportunitiesforafricans.com/category/internships/feed/"),
    every: 60,
  },
  "Opportunity Desk": {
    read: feed("https://opportunitydesk.org/feed/", "https://opportunitydesk.org/category/fellowships-and-scholarships/internships/feed/"),
    every: 60,
  },
  "Opportunities for Youth": { read: feed("https://opportunitiesforyouth.org/feed/"), every: 60 },
  "Opportunities Circle": { read: feed("https://www.opportunitiescircle.com/feed/"), every: 60 },
  "OYA Opportunities": { read: feed("https://oyaop.com/feed/"), every: 60 },
  "MSME Africa": { read: feed("https://msmeafricaonline.com/category/opportunities/feed/"), every: 60 },
  "Utibe Etim": { read: feed("https://utibeetim.com/feed/"), every: 60 },
  VC4A: {
    read: startupFeed("https://vc4a.com/programs/feed/", "https://vc4a.com/programs/feed/?paged=2", "https://vc4a.com/programs/feed/?paged=3"),
    every: 180,
  },
  "Funds for Companies": { read: startupFeed("https://fundsforcompanies.fundsforngos.org/feed/"), every: 180 },
  "AIbase Nigeria": { read: feed("https://aibase.ng/feed/"), every: 60 },
  MyJobMag: { read: nigerianJobs("https://www.myjobmag.com/jobsxml.xml"), every: 60 },
  "Hot Nigerian Jobs": { read: nigerianJobs("https://www.hotnigerianjobs.com/feed/rss.xml"), every: 60 },
  "Himalayas internships": { read: himalayasInternships, every: 60 },
  "Web3 internships": { read: web3Internships, every: 180 },
};
