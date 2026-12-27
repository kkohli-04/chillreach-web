import snapshot from "@/data/jobs-snapshot.json";
import { cityOf, fresherProof, isInIndia, isInternship, plainText } from "./fresher";

export type Job = {
  id: string;
  title: string;
  company: string;
  city: string;
  internship: boolean;
  proof: string;
  posted: string; // YYYY-MM-DD
  url: string;
  source: string;
};

export type JobsResult = { jobs: Job[]; checkedAt: string; live: boolean };

const MAX_AGE_DAYS = 120;

/** Company hiring pages with a public job feed. Add a company by adding its board name here. */
const GREENHOUSE: Record<string, string> = {
  razorpaysoftwareprivatelimited: "Razorpay", rubrik: "Rubrik", stripe: "Stripe", mongodb: "MongoDB", groww: "Groww",
  inmobi: "InMobi", glance: "Glance", sigmoid: "Sigmoid", zscaler: "Zscaler", hackerrank: "HackerRank", druva: "Druva",
  highradius: "HighRadius", truecaller: "Truecaller", tide: "Tide", observeai: "Observe.AI", okta: "Okta",
  sumologic: "Sumo Logic", twilio: "Twilio", agoda: "Agoda", gitlab: "GitLab", turing: "Turing",
  pubmatic: "PubMatic", payoneer: "Payoneer", celonis: "Celonis", zenoti: "Zenoti", zoominfo: "ZoomInfo", netskope: "Netskope",
  imc: "IMC", worldquant: "WorldQuant", towerresearchcapital: "Tower Research",
};
const LEVER: Record<string, string> = {
  paytm: "Paytm", fampay: "FamPay", hevodata: "Hevo Data", zeta: "Zeta", drivetrain: "Drivetrain", cred: "CRED",
  meesho: "Meesho", mindtickle: "Mindtickle", nium: "Nium", netomi: "Netomi", saviynt: "Saviynt", pocketfm: "Pocket FM", gohighlevel: "HighLevel", veeva: "Veeva",
};
const ASHBY: Record<string, string> = {
  sarvam: "Sarvam AI", atlan: "Atlan", bureau: "Bureau", spotdraft: "SpotDraft", signoz: "SigNoz", lyzr: "Lyzr",
  headout: "Headout", ema: "Ema", plane: "Plane", smallest: "Smallest AI", bolna: "Bolna", cognition: "Cognition",
};
const SMARTRECRUITERS: Record<string, string> = {
  Swiggy: "Swiggy", Freshworks: "Freshworks", BoschGroup: "Bosch", Endava: "Endava", Continental: "Continental",
  Experian: "Experian", NielsenIQ: "NielsenIQ", Nagarro1: "Nagarro", WesternDigital: "Western Digital", Ubisoft2: "Ubisoft",
};

type Raw = {
  title: string; company: string; location: string; inIndia?: boolean; text: string;
  posted: string; url: string; source: string; entryLevel?: boolean;
};

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
  return res.json() as Promise<T>;
}

const day = (value: string | number | undefined) => {
  const date = new Date(value ?? NaN);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

async function greenhouse(board: string, company: string): Promise<Raw[]> {
  type R = { jobs: { title: string; location?: { name?: string }; content?: string; first_published?: string; updated_at?: string; absolute_url: string }[] };
  const { jobs } = await getJson<R>(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`);
  return jobs.filter((j) => isInIndia(j.location?.name ?? "")).map((j) => ({
    title: j.title, company, location: j.location?.name ?? "", text: plainText(j.content ?? ""),
    posted: day(j.first_published ?? j.updated_at), url: j.absolute_url, source: "Greenhouse",
  }));
}

async function lever(board: string, company: string): Promise<Raw[]> {
  type R = { text: string; country?: string; createdAt: number; hostedUrl: string; descriptionPlain?: string; additionalPlain?: string; categories?: { location?: string }; lists?: { content: string }[] }[];
  const jobs = await getJson<R>(`https://api.lever.co/v0/postings/${board}?mode=json`);
  return jobs.map((j) => ({
    title: j.text, company, location: j.categories?.location ?? "", inIndia: j.country === "IN",
    text: [j.descriptionPlain, ...(j.lists ?? []).map((l) => plainText(l.content)), j.additionalPlain].join(" "),
    posted: day(j.createdAt), url: j.hostedUrl, source: "Lever",
  }));
}

async function ashby(board: string, company: string): Promise<Raw[]> {
  type R = { jobs: { title: string; location?: string; descriptionPlain?: string; publishedAt?: string; jobUrl: string }[] };
  const { jobs } = await getJson<R>(`https://api.ashbyhq.com/posting-api/job-board/${board}`);
  return jobs.map((j) => ({
    title: j.title, company, location: j.location ?? "", text: j.descriptionPlain ?? "",
    posted: day(j.publishedAt), url: j.jobUrl, source: "Ashby",
  }));
}

async function smartRecruiters(board: string, company: string): Promise<Raw[]> {
  type R = { totalFound: number; content: { id: string; name: string; releasedDate: string; location?: { city?: string }; experienceLevel?: { id?: string } }[] };
  const all: R["content"] = [];
  let total = 1;
  for (let offset = 0; offset < total && offset < 700; offset += 100) {
    const page = await getJson<R>(`https://api.smartrecruiters.com/v1/companies/${board}/postings?country=in&limit=100&offset=${offset}`);
    total = page.totalFound;
    all.push(...page.content);
  }
  return all.map((j) => ({
    title: j.name, company, location: `${j.location?.city ?? ""}, India`, text: "", posted: day(j.releasedDate),
    url: `https://jobs.smartrecruiters.com/${board}/${j.id}`, source: "SmartRecruiters",
    entryLevel: ["internship", "entry_level"].includes(j.experienceLevel?.id ?? ""),
  }));
}

const ADZUNA_SEARCHES = ["fresher", "internship", "graduate trainee", "entry level"];
const SPAM = /\bearn\b|work from home|no investment|part[- ]time job/i;

export type AdzunaJob = {
  title: string; description?: string; created: string; redirect_url: string;
  company?: { display_name?: string }; location?: { display_name?: string };
};

export const fromAdzuna = (jobs: AdzunaJob[]): Raw[] =>
  jobs.filter((j) => j.company?.display_name && !SPAM.test(j.title)).map((j) => ({
    title: plainText(j.title), company: j.company!.display_name!, location: j.location?.display_name ?? "", inIndia: true,
    text: plainText(j.description ?? ""), posted: day(j.created), url: j.redirect_url, source: "Adzuna",
  }));

/** Adzuna collects ads from many job sites and offers an official API. Used only when its two keys are set. */
function adzuna(): Promise<Raw[]>[] {
  const id = process.env.ADZUNA_APP_ID, key = process.env.ADZUNA_APP_KEY;
  if (!id || !key) return [];
  return ADZUNA_SEARCHES.map(async (what) => {
    const params = new URLSearchParams({ app_id: id, app_key: key, what, results_per_page: "50", max_days_old: "30", sort_by: "date" });
    const { results } = await getJson<{ results: AdzunaJob[] }>(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params}`);
    return fromAdzuna(results);
  });
}

export function toJob(raw: Raw, oldest: string): Job | null {
  if (!raw.inIndia && !isInIndia(raw.location)) return null;
  if (!raw.posted || raw.posted < oldest) return null;
  const proof = fresherProof(raw.title, raw.text, raw.entryLevel);
  if (!proof) return null;
  return {
    id: raw.url, title: raw.title.replace(/_/g, " ").replace(/\s+/g, " ").trim(), company: raw.company,
    city: cityOf(raw.location), internship: isInternship(raw.title), proof, posted: raw.posted, url: raw.url, source: raw.source,
  };
}

/** Newest first, keeping one row when a company lists the same role twice in a city. */
function tidy(jobs: Job[]): Job[] {
  const seen = new Set<string>();
  return [...jobs]
    .sort((a, b) => b.posted.localeCompare(a.posted))
    .filter((j) => {
      const key = `${j.company}|${j.title}|${j.city}`.toLowerCase();
      return seen.has(key) ? false : (seen.add(key), true);
    });
}

export async function getJobs(): Promise<JobsResult> {
  const read = (boards: Record<string, string>, fn: (b: string, c: string) => Promise<Raw[]>) =>
    Object.entries(boards).map(([board, company]) => fn(board, company));
  const results = await Promise.allSettled([
    ...read(GREENHOUSE, greenhouse), ...read(LEVER, lever), ...read(ASHBY, ashby), ...read(SMARTRECRUITERS, smartRecruiters),
    ...adzuna(),
  ]);
  const oldest = day(Date.now() - MAX_AGE_DAYS * 86_400_000);
  const jobs = results
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .map((raw) => toJob(raw, oldest))
    .filter((j): j is Job => j !== null);

  // If the feeds can't be reached, show the last saved list and say so on the page.
  if (jobs.length === 0) return { jobs: tidy(snapshot.jobs as Job[]), checkedAt: snapshot.checkedAt, live: false };
  return { jobs: tidy(jobs), checkedAt: new Date().toISOString(), live: true };
}
