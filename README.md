# ChillReach

Helps freshers in India find work in three ways:

1. **Fresher jobs.** Reads public job feeds from company hiring pages (Greenhouse, Lever, Ashby, SmartRecruiters) every 6 hours. A job is listed only if its own text says a fresher can apply, and the page shows those words. Students apply on the company's site.
2. **Funded startups.** Lists startups that recently raised money, each with a source. Writes a short email the student can edit and send from their own Gmail or mail app.
3. **Job sheets.** Opens the Excel sheets shared in WhatsApp groups, hides old jobs, senior roles and rows with no link, and finds links hidden behind words like "Apply". The file is read in the browser and is never uploaded. A group's Google Sheet can also be shown to everyone.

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
| Which Google Sheet is shown | `data/sheet.json`: put the link from File > Share > Publish to web > CSV |
| How job sheets are cleaned | `lib/sheet.ts` |
| Jobs shown if every feed is down | `data/jobs-snapshot.json` |

## Limits

- Only companies with a public feed are covered. LinkedIn, Naukri and Indeed bar scraping, so the site links to the same search there, filtered for freshers (`lib/boards.ts`).
- To add ads from many more job sites, get two free keys from https://developer.adzuna.com and set `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` in Vercel.
- The funded startup list is updated by hand. The news section under it updates by itself.
- Founder emails are not collected. Students use the address a startup publishes, or a LinkedIn note.
