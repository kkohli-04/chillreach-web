"use client";
import { useMemo, useState } from "react";
import type { Startup } from "@/lib/mail";
import { shortDate } from "@/lib/dates";
import { useStored } from "@/lib/useStored";
import { MailDialog } from "./MailDialog";

const EARLY = ["Seed", "Pre-Series A", "Series A"];

export function StartupList({ startups }: { startups: Startup[] }) {
  const [query, setQuery] = useState("");
  const [early, setEarly] = useState(false);
  const [open, setOpen] = useState<Startup | null>(null);
  const [mailed, setMailed] = useStored<Record<string, string>>("chillreach.mailed", {});

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return startups.filter((s) => `${s.name} ${s.about} ${s.city}`.toLowerCase().includes(q) && (!early || EARLY.includes(s.stage)));
  }, [startups, query, early]);

  return (
    <section aria-label="Funded startups">
      <div className="filters">
        <label className="grow">
          <span>Search</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Startup, field or city" />
        </label>
        <label className="tick boxed">
          <input type="checkbox" checked={early} onChange={(e) => setEarly(e.target.checked)} /> Early stage only
        </label>
      </div>
      <p className="count" aria-live="polite">{shown.length} {shown.length === 1 ? "startup" : "startups"}</p>

      {shown.length === 0 ? (
        <div className="empty">
          <p>No startup matches. Try a field like &ldquo;AI&rdquo; or a city.</p>
          <button className="button quiet" onClick={() => { setQuery(""); setEarly(false); }}>Clear filters</button>
        </div>
      ) : (
        <ul className="rows">
          {shown.map((s) => (
            <li key={s.name} className="row">
              <div>
                <h2>{s.name}</h2>
                <p>{s.about}{s.city && `, ${s.city}`}</p>
                <p>
                  <strong>{s.amount}</strong>{s.stage && ` ${s.stage}`}, led by {s.investor}.{" "}
                  <a href={s.source} target="_blank" rel="noopener noreferrer">{s.announced}, source</a>
                </p>
              </div>
              <div className="actions">
                <button className="button" onClick={() => setOpen(s)} aria-label={`Write an email to ${s.name}`}>Write email</button>
                {mailed[s.name] && <span className="done">Drafted {mailed[s.name]}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <MailDialog
          key={open.name} startup={open} mailedOn={mailed[open.name]} onClose={() => setOpen(null)}
          onMailed={() => setMailed({ ...mailed, [open.name]: shortDate(new Date().toISOString()) })}
        />
      )}
    </section>
  );
}
