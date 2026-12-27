"use client";
import { useMemo, useState } from "react";
import type { Job } from "@/lib/jobs";
import { shortDate } from "@/lib/dates";
import { useStored } from "@/lib/useStored";

type Kind = "all" | "internship" | "full-time";

export function JobList({ jobs }: { jobs: Job[] }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [applied, setApplied] = useStored<string[]>("chillreach.applied", []);

  const cities = useMemo(() => [...new Set(jobs.map((j) => j.city))].sort(), [jobs]);
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return jobs.filter((j) => {
      const text = `${j.title} ${j.company} ${j.city}`.toLowerCase();
      return words.every((w) => text.includes(w)) && (!city || j.city === city) &&
        (kind === "all" || (kind === "internship") === j.internship);
    });
  }, [jobs, query, city, kind]);

  const clear = () => { setQuery(""); setCity(""); setKind("all"); };
  const toggle = (id: string) => setApplied(applied.includes(id) ? applied.filter((x) => x !== id) : [...applied, id]);

  return (
    <section aria-label="Fresher jobs">
      <div className="filters">
        <label className="grow">
          <span>Role or company</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Product, SDE, Paytm" />
        </label>
        <label>
          <span>City</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => <option key={c} value={c}>{c === "India" ? "Anywhere in India" : c}</option>)}
          </select>
        </label>
        <label>
          <span>Type</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            <option value="all">All types</option>
            <option value="internship">Internships</option>
            <option value="full-time">Full-time jobs</option>
          </select>
        </label>
      </div>

      <p className="count" aria-live="polite">Showing {shown.length} of {jobs.length}</p>

      {shown.length === 0 ? (
        <div className="empty">
          <p>No role matches these filters. Try a wider search, or write to a startup that just raised money.</p>
          <button className="button quiet" onClick={clear}>Clear filters</button>
        </div>
      ) : (
        <ul className="rows">
          {shown.map((j) => {
            const done = applied.includes(j.id);
            return (
              <li key={j.id} className="row">
                <div className="main">
                  <h2>{j.title}</h2>
                  <p>{j.company}, {j.city}</p>
                </div>
                <div className="proof">
                  <mark>{j.proof}</mark>
                  <p>Posted {shortDate(j.posted)}</p>
                </div>
                <div className="actions">
                  <a className="button" href={j.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${j.title} at ${j.company}`}>Open listing</a>
                  <label className="tick">
                    <input type="checkbox" checked={done} onChange={() => toggle(j.id)} aria-label={`I applied to ${j.title} at ${j.company}`} /> I applied
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
