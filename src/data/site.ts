export const site = {
  name: "Jibril Raji Qasim",
  url: "https://my-portfolio-u1vz.vercel.app",
  email: "abujulaybeeb08@gmail.com",
  github: "https://github.com/AbuJulaybeeb",
  linkedin: "https://www.linkedin.com/in/jibril-raji-qasim-076850458",
  x: "https://x.com/AJDEV01",
  mergedPrs: "https://github.com/search?q=author%3AAbuJulaybeeb+type%3Apr+is%3Amerged&type=pullrequests",
  description:
    "Full-stack developer in Nigeria. I build backends, web platforms and Stellar smart contracts.",
};

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Open source", href: "#open-source" },
  { label: "About", href: "#about" },
];

/** Merged pull requests by AbuJulaybeeb on GitHub, counted on 27 December 2026. */
export const mergedPrCount = 472;

export interface Project {
  name: string;
  role: string;
  summary: string;
  tech: string[];
  /** Screenshot in /public/work, 1280x800. */
  image?: string;
  live?: string;
  code?: string;
}

export const featured: Project[] = [
  {
    name: "The Zango",
    role: "Design and full-stack build",
    summary:
      "A news publication covering Northern Nigeria and the Sahel. Writers draft offline and sync later; editors review and publish from their own dashboard.",
    tech: ["Next.js", "TypeScript", "Firestore"],
    image: "/work/thezango.jpg",
    live: "https://thezango.com",
  },
  {
    name: "VeraOS",
    role: "Co-owner and developer",
    summary:
      "Checks whether an AI agent really finished the task it says it finished, and records the evidence on Stellar so someone else can verify it.",
    tech: ["Next.js", "TypeScript", "Soroban"],
    image: "/work/veraos.jpg",
    live: "https://vera-os-nine.vercel.app",
    code: "https://github.com/Vera-Protocal/VeraOS",
  },
  {
    name: "StormSale",
    role: "Founder and lead developer",
    summary:
      "Affiliate commissions, prize splits and team payouts on Stellar. Soroban contracts hold the money and release it, so nobody has to chase a payment.",
    tech: ["Soroban", "TypeScript", "React"],
    image: "/work/stormsale.jpg",
    live: "https://stormsale-one.vercel.app",
    code: "https://github.com/StormSale/StormSale",
  },
  {
    name: "Northdemy",
    role: "Lead platform developer",
    summary:
      "The website and student platform for a technology and creative centre in Dutse, Jigawa. I rebuilt it and moved it into production on Hostinger.",
    tech: ["Node.js", "PHP", "MySQL"],
    image: "/work/northdemy.jpg",
    live: "https://northdemy.com",
  },
  {
    name: "Sico Lines",
    role: "Co-developer",
    summary:
      "Company site and customer portal for a shipping line: service catalogue, quote requests and shipment tracking.",
    tech: ["TypeScript", "Node.js", "Tailwind CSS"],
    image: "/work/sicolines.jpg",
    live: "https://sicolines.com",
  },
];

export const moreWork: Project[] = [
  {
    name: "360 Radio & TV",
    role: "Full-stack developer",
    summary: "Live radio and television for a broadcaster in Dutse, with a schedule and newsroom.",
    tech: ["React", "HLS", "Node.js"],
    live: "https://360radiotv.com",
  },
  {
    name: "Fixeroni",
    role: "Backend lead",
    summary: "Finds vetted plumbers, electricians and carpenters nearby, with payment held in escrow.",
    tech: ["Node.js", "PostgreSQL", "Redis"],
    live: "https://fixeroni-page.netlify.app/",
  },
  {
    name: "Stellar MarketPay",
    role: "Payments and escrow",
    summary: "A freelance marketplace that releases payment from a Soroban escrow once work is approved.",
    tech: ["Soroban", "Next.js"],
    live: "https://stellar-market-pay.vercel.app",
    code: "https://github.com/AbuJulaybeeb/Stellar-MarketPay-",
  },
  {
    name: "ZyraDex",
    role: "Collaborator",
    summary: "Token swaps and liquidity pools on the Pi Network.",
    tech: ["React", "DeFi"],
    code: "https://github.com/Pi-Defi-world/Zyradex-frontend",
  },
  {
    name: "MediFlow",
    role: "Backend and architecture",
    summary: "Hospital triage queues, and a way to find which pharmacy has a prescription in stock.",
    tech: ["Node.js", "PostgreSQL", "React"],
    code: "https://github.com/Sardaunatechworks/MediFlow",
  },
  {
    name: "Xpend",
    role: "Personal project",
    summary: "Transfers and airtime top-ups over WhatsApp, backed by a double-entry ledger.",
    tech: ["Node.js", "PostgreSQL", "Redis"],
  },
];

const prs = (repo: string) =>
  `https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3AAbuJulaybeeb`;

export const openSource = [
  {
    repo: "accensa/x402-facilitator-stellar",
    about: "Payment facilitator for x402 on Stellar",
    work: "Durable settlement store, multi-signer pool, graceful shutdown",
  },
  {
    repo: "Sorokit/core",
    about: "TypeScript SDK for Stellar apps",
    work: "Batch account fetching, memo validation, fee caching by network load",
  },
  {
    repo: "Tollcraft/soroban-cost-linter",
    about: "Rust linter for expensive Soroban contract patterns",
    work: "Test contracts for new lints, a benchmark gate in CI",
  },
  {
    repo: "Savitura/crowdpay",
    about: "Crowdfunding on Stellar",
    work: "Escrow security, fee rules, recurring payouts",
  },
  {
    repo: "sublime247/mobile-money",
    about: "MTN, Airtel and Orange money bridged to Stellar",
    work: "Reconciliation CLI, TypeScript and Python SDKs, dispute workflow",
  },
  {
    repo: "Obiajulu-gif/eduvault-archive",
    about: "Student-owned document storage",
    work: "Reconciliation, creator verification, keyboard access",
  },
].map((item) => ({ ...item, href: prs(item.repo) }));

export const experience = [
  { period: "2024 to now", role: "Lead platform developer", org: "Northdemy" },
  { period: "2024 to now", role: "Founder and lead developer", org: "StormSale" },
  { period: "2024 to now", role: "Co-owner and developer", org: "Vera Protocol" },
  { period: "2023 to now", role: "Backend lead", org: "Fixeroni" },
  { period: "2023 to now", role: "Collaborator", org: "PI-DEFI World" },
  { period: "2022 to 2024", role: "Full-stack developer", org: "360 Radio & TV, Sico Lines" },
];

export const skills = [
  { area: "Backend", items: ["Node.js", "Express", "REST APIs", "Docker"] },
  { area: "Smart contracts", items: ["Soroban", "Rust", "Solidity", "Clarity", "Ethers.js", "Viem"] },
  { area: "Frontend", items: ["TypeScript", "React", "Next.js", "Tailwind CSS"] },
  { area: "Databases", items: ["PostgreSQL", "Prisma", "Redis", "AWS RDS", "Neon", "Supabase", "Firebase"] },
  { area: "Hosting and deployment", items: ["Hostinger", "VPS", "Vercel", "Fly.io", "Nginx", "GitHub Actions"] },
  { area: "File storage", items: ["AWS S3", "Cloudflare R2", "Backblaze B2"] },
  { area: "Sign-in", items: ["Clerk", "Better Auth"] },
  { area: "Payments", items: ["Stripe", "Dodo Payments"] },
  { area: "Analytics and email", items: ["PostHog", "MailHive"] },
];
