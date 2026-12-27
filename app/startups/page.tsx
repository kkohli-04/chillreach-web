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
  // Small teams first: an email from a student is more likely to reach a founder there.
  const early = (stage: string) => (["Seed", "Pre-Series A", "Series A"].includes(stage) ? 0 : 1);
  const list = [...startups].sort((a, b) => early(a.stage) - early(b.stage) || b.sortDate.localeCompare(a.sortDate));
  return (
    <div className="wrap">
      <section className="intro">
        <h1>Startups that just raised money</h1>
        <p>New funding often means new hiring. Pick one, edit the email, and send it from your own account.</p>
      </section>
      <StartupList startups={list} />
      {news.length > 0 && (
        <section className="news">
          <h2>Latest funding news</h2>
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
