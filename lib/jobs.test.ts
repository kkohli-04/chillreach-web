import test from "node:test";
import assert from "node:assert/strict";
import { fromAdzuna, toJob } from "./jobs";

const ad = (title: string, description: string, company = "Acme") => ({
  title, description, created: "2026-12-20T10:00:00Z", redirect_url: "https://www.adzuna.in/x",
  company: { display_name: company }, location: { display_name: "Bangalore, Karnataka" },
});

test("Adzuna ads go through the same fresher rule", () => {
  const jobs = fromAdzuna([
    ad("Java <strong>Fresher</strong>", ""), ad("Data Analyst", "0-1 years"), ad("Data Analyst", "5 years"),
    ad("Earn 50k from home, freshers", ""), ad("Fresher Engineer", "", ""),
  ]).map((r) => toJob(r, "2026-09-01")).filter(Boolean);
  assert.deepEqual(jobs.map((j) => [j!.title, j!.city, j!.proof]), [["Java Fresher", "Bengaluru", "Fresher"], ["Data Analyst", "Bengaluru", "0-1 years"]]);
});
