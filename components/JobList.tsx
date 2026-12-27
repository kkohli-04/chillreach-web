"use client";
import { useMemo, useState } from "react";
import { boardLinks } from "@/lib/boards";
import type { Job } from "@/lib/jobs";
import { shortDate } from "@/lib/dates";
import { useStored } from "@/lib/useStored";

const PER_COMPANY = 3;

export function JobList({ jobs }: { jobs: Job[] }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [kind, setKind] = useState("");
  const [opened, setOpened] = useState<string[]>([]);
  const [applied, setApplied] = useStored<string[]>("chillreach.applied", []);

  const cities = useMemo(() => [...new Set(jobs.map((j) => j.city))].filter((c) => c !== "India").sort(), [jobs]);
  const matches = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return jobs.filter((j) => {
      const text = `${j.title} ${j.company} ${j.city}`.toLowerCase();
      return words.every((w) => text.includes(w)) && (!city || j.city === city) && (!kind || (kind === "internship") === j.internship);
    });
  }, [jobs, query, city, kind]);

  // One company can post many roles. Show its newest few, then a button for the rest.
  const { shown, hidden } = useMemo(() => {
    const count: Record<string, number> = {};
    const shown = matches.filter((j) => (count[j.company] = (count[j.company] ?? 0) + 1) <= PER_COMPANY || opened.includes(j.company));
    const hidden = Object.entries(count).filter(([c, n]) => n > PER_COMPANY && !opened.includes(c)).map(([c, n]) => [c, n - PER_COMPANY] as const);
    return { shown, hidden };
  }, [matches, opened]);

  const toggle = (id: string) => setApplied(applied.includes(id) ? applied.filter((x) => x !== id) : [...applied, id]);

  return (
    <section aria-label="Fresher jobs">
      <div className="filters">
        <label className="grow">
          <span>Search</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Role or company" />
        </label>
        <label>
          <span>City</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>
          <span>Type</span>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">All types</option>
            <option value="internship">Internships</option>
            <option value="full-time">Full-time jobs</option>
          </select>
        </label>
      </div>

      <div className="boards">
        <span>{query.trim() ? `Search "${query.trim()}" for freshers on` : "See more fresher jobs on"}</span>
        {boardLinks(query, city).map((b) => (
          <a key={b.name} className="button quiet" href={b.url} target="_blank" rel="noopener noreferrer">{b.name}</a>
        ))}
      </div>

      <p className="count" aria-live="polite">{matches.length} {matches.length === 1 ? "job" : "jobs"}</p>

      {matches.length === 0 ? (
        <div className="empty">
          <p>No job matches here. Try the sites above with the same search, or clear the filters.</p>
          <button className="button quiet" onClick={() => { setQuery(""); setCity(""); setKind(""); }}>Clear filters</button>
        </div>
      ) : (
        <ul className="rows">
          {shown.map((j) => (
            <li key={j.id} className="row">
              <div>
                <h2>{j.title}</h2>
                <p>{j.company}, {j.city}</p>
                <p>Listing says <mark>{j.proof}</mark>. Posted {shortDate(j.posted)}{j.source === "Adzuna" && ", via Adzuna"}.</p>
              </div>
              <div className="actions">
                <a className="button" href={j.url} target="_blank" rel="noopener noreferrer" aria-label={`Apply for ${j.title} at ${j.company}`}>Apply</a>
                <label className="tick">
                  <input type="checkbox" checked={applied.includes(j.id)} onChange={() => toggle(j.id)} aria-label={`I applied for ${j.title} at ${j.company}`} /> Applied
                </label>
              </div>
            </li>
          ))}
          {hidden.map(([company, n]) => (
            <li key={company} className="more">
              <button className="linkish" onClick={() => setOpened([...opened, company])}>Show {n} more from {company}</button>
            </li>
          ))}
        </ul>
      )}
      {jobs.some((j) => j.source === "Adzuna") && <p className="count"><a href="https://www.adzuna.in">Jobs by Adzuna</a></p>}
    </section>
  );
}
