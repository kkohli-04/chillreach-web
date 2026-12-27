import type { Metadata } from "next";
import { StartupList } from "@/components/StartupList";
import startups from "@/data/startups.json";
import { shortDate } from "@/lib/dates";
import { getFundingNews } from "@/lib/news";

export const revalidate = 21600;
export const metadata: Metadata = {
  title: "Startups that just raised money",
  description: "Recently funded Indian startups, with a ready email you can edit and send from your own account.",
};

export default async function StartupsPage() {
  const news = await getFundingNews();
  const list = [...startups].sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  return (
    <div className="wrap">
      <section className="intro">
        <h1>They just raised money. Write to them early.</h1>
        <p>
          New funding often means new hiring. Pick a startup, fill in a few details, and send a short email from your own
          account. {list.length} rounds announced in November and December 2026.
        </p>
      </section>
      <StartupList startups={list} />
      {news.length > 0 && (
        <section className="news">
          <h2>Funding in the news now</h2>
          <ul>
            {news.map((n) => (
              <li key={n.url}><a href={n.url} target="_blank" rel="noopener noreferrer">{n.title}</a> <span>{n.site}, {shortDate(n.date)}</span></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
