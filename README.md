# ChillReach

Helps freshers in India find work in two ways:

1. **Fresher jobs.** Reads public job feeds from company hiring pages (Greenhouse, Lever, Ashby, SmartRecruiters) every 6 hours. A job is listed only if its own text says a fresher can apply, and the page shows those words. Students apply on the company's site.
2. **Funded startups.** Lists startups that recently raised money, each with a source. Writes a short email the student can edit and send from their own Gmail or mail app.

There is no login, database or API key. What a student types stays in their browser.

## Run it

    npm install
    npm run dev      # http://localhost:3000
    npm test

## Where things are

| To change | Edit |
| --- | --- |
| Which companies are read | `lib/jobs.ts` |
| What counts as a fresher job | `lib/fresher.ts` (tests in `lib/fresher.test.ts`) |
| The list of funded startups | `data/startups.json` |
| The email text | `lib/mail.ts` |
| Jobs shown if every feed is down | `data/jobs-snapshot.json` |

## Limits

- Only companies with a public feed are covered. LinkedIn and Naukri are not covered, because they have no public job feed.
- The funded startup list is updated by hand. The news section under it updates by itself.
