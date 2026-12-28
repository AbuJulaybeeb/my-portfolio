// What the scout looks for. Edit this file as your skills and goals change.

export const profile = {
  recipient: "abujulaybeeb08@gmail.com",

  // A posting must reach this fit score to be emailed. It measures how well the
  // posting matches this file. It is not a probability of being hired.
  minScore: 75,
  maxPerEmail: 12,

  // Postings that ask for more years than this are dropped.
  maxYearsRequired: 3,
  maxJobAgeDays: 30,
  // Older than this, the email says to check the job is still open.
  freshDays: 14,

  gigs: {
    maxAgeDays: 3,
    // Bidding against a crowd is poor odds, however good the match.
    maxBids: 25,
    minFixedUsd: 100,
    minHourlyUsd: 12,
  },

  // Counted as "you have this".
  skills: [
    "node.js", "express", "typescript", "javascript", "postgresql", "mysql",
    "redis", "docker", "rest", "react", "next.js", "tailwind", "firebase",
    "solidity", "soroban", "stellar", "clarity", "ethers", "viem",
    "smart contracts", "web3", "php", "supabase", "aws rds", "aws s3",
    "cloudflare r2", "stripe", "posthog", "better auth", "prisma",
    "vercel", "nginx", "github actions",
  ],

  // At least one of these must appear.
  core: [
    "node.js", "typescript", "react", "next.js", "solidity", "soroban",
    "stellar", "smart contracts",
  ],

  // Rare skills that shrink the field of applicants.
  edge: ["soroban", "stellar", "solidity", "clarity", "smart contracts", "web3"],
};
