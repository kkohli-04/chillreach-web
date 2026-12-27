import { shortDate } from "@/lib/dates";
import type { SheetJob } from "@/lib/sheet";

export function SheetJobs({ jobs }: { jobs: SheetJob[] }) {
  return (
    <ul className="rows">
      {jobs.map((j) => (
        <li key={j.url} className="row">
          <div>
            <h3>{j.title}</h3>
            <p>{[j.company, j.city].filter(Boolean).join(", ")}</p>
            <p>Opens {j.site}{j.posted && `. Posted ${shortDate(j.posted)}`}.</p>
          </div>
          <div className="actions">
            <a className="button" href={j.url} target="_blank" rel="noopener noreferrer" aria-label={`Apply for ${j.title}${j.company && ` at ${j.company}`}`}>Apply</a>
          </div>
        </li>
      ))}
    </ul>
  );
}
