# Jibril Raji Qasim, portfolio

The site is built with Next.js, Tailwind CSS, shadcn/ui, Magic UI and Motion. A daily job scout runs on GitHub Actions.

## Run it

```bash
npm install
npm run dev
```

Projects, skills, experience and links are in `src/data/site.ts`. Colours are at the top of `src/app/globals.css`. Project screenshots are 1280 by 800 JPEGs in `public/work`.

## Search

`/sitemap.xml` and `/robots.txt` are generated. The four pages under `/hire` target people searching for a developer or project manager, and their text is in `services` in `src/data/site.ts`. When the site changes, update `site.updated` there. When it moves to its own domain, change `site.url`.

`public/google3272eccc7fdbceb5.html` proves ownership to Google Search Console. Keep it there.

## Turn on email

The contact form and the job scout both send through Gmail and need an app password.

1. Turn on 2-step verification for the Google account, then create a password at <https://myaccount.google.com/apppasswords>.
2. For the contact form, add it to the hosting project as `GMAIL_APP_PASSWORD` and redeploy. For local use, copy `.env.example` to `.env.local`.
3. For the scout, run `gh secret set GMAIL_APP_PASSWORD` in this folder and paste the password.

Without the password the form tells visitors their message was not sent and offers a pre-filled email instead.

## Job scout

`.github/workflows/job-scout.yml` starts every 7 minutes, about 200 times a day, and emails new matches as soon as it finds them. GitHub skips some scheduled runs when it is busy. Freelancer is checked on every run and Remote OK every half hour. Himalayas, Jobicy, We Work Remotely, Hacker News "Who is hiring", CryptoJobsList and the hiring feeds of about 30 Web3 organisations are checked every hour, and Remotive every six hours. Each posting is sent once.

It looks for developer roles, and for project, product and program manager roles in Web3 or software. The Web3 organisations are in `BOARDS` in `scripts/job-scout/sources.mjs`.

A posting is dropped if it excludes applicants in Nigeria, asks for more than 3 years of experience, has a senior title, is more than 30 days old, or needs a main skill that is not in the profile. Gigs are also dropped if they have more than 25 bids or a very low budget. The rest get a fit score, and only those at 75 or above are sent.

The fit score measures how well a posting matches the profile. It is not the chance of being hired.

```bash
npm run scout:preview   # print current matches without sending
npm run scout:test      # check the matching rules
```

Skills, limits and the recipient are in `scripts/job-scout/profile.mjs`. Lower `minScore` to get more results.

GitHub pauses scheduled workflows in public repositories after 60 days without a commit. It sends an email first, and the workflow can be re-enabled from the Actions tab.
