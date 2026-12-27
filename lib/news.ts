export type Headline = { title: string; url: string; date: string; site: string };

const FEEDS = [
  { site: "StartupFeed", url: "https://startupfeed.in/feed/" },
  { site: "Inc42", url: "https://inc42.com/feed/" },
];
const FUNDING = /\b(raises?|raised|bags|secures|funding|seed|pre-series|series [a-f])\b/i;
const NOT_A_ROUND = /\bipo\b|drhp|layoff|tracker/i;

const clean = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim();

export function parseFeed(xml: string, site: string): Headline[] {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].flatMap(([item]) => {
    const pick = (tag: string) => clean(item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? "");
    const title = pick("title");
    const url = pick("link");
    const date = new Date(pick("pubDate"));
    const ok = FUNDING.test(title) && !NOT_A_ROUND.test(title) && url.startsWith("https://") && !Number.isNaN(date.getTime());
    return ok ? [{ title, url, date: date.toISOString().slice(0, 10), site }] : [];
  });
}

/** Fresh funding headlines. Returns an empty list if the news sites can't be reached. */
export async function getFundingNews(): Promise<Headline[]> {
  const results = await Promise.allSettled(
    FEEDS.map(async ({ site, url }) => {
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(`${res.status} from ${url}`);
      return parseFeed(await res.text(), site);
    }),
  );
  return results
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);
}
