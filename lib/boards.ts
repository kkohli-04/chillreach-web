/**
 * Links that repeat a student's search on the big job sites, already filtered for freshers.
 * We link instead of copying their listings: LinkedIn, Naukri and Indeed all bar automated scraping.
 */
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function boardLinks(query: string, city: string) {
  const words = query.trim();
  const place = city && city !== "India" ? city : "";
  const link = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`;
  return [
    {
      name: "LinkedIn", // f_E 1,2 = internship and entry level. f_TPR = posted in the last 7 days
      url: link("https://www.linkedin.com/jobs/search/", {
        keywords: words || "fresher", location: place ? `${place}, India` : "India", f_E: "1,2", f_TPR: "r604800",
      }),
    },
    {
      name: "Naukri", // experience 0 = fresher
      url: link(`https://www.naukri.com/${slug(words) || "fresher"}-jobs${place ? `-in-${slug(place)}` : ""}`, { experience: "0" }),
    },
    {
      name: "Indeed",
      url: link("https://in.indeed.com/jobs", { q: words ? `${words} fresher` : "fresher", l: place || "India", fromage: "7" }),
    },
  ];
}
