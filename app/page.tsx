import { JobList } from "@/components/JobList";
import { dateAndTime } from "@/lib/dates";
import { getJobs } from "@/lib/jobs";

export const revalidate = 21600; // check the hiring pages every 6 hours
export const maxDuration = 60;

export default async function JobsPage() {
  const { jobs, checkedAt, live } = await getJobs();
  const companies = new Set(jobs.map((j) => j.company)).size;
  return (
    <div className="wrap">
      <section className="intro">
        <h1>Jobs open to freshers, with the line that proves it</h1>
        <p>
          {jobs.length} open roles in India from {companies} companies, read from their own hiring pages. The highlighted
          words come from the listing. You apply on the company&rsquo;s site.
        </p>
        <p className="checked">
          {live ? `Last checked ${dateAndTime(checkedAt)}` : `Hiring pages can't be reached right now. This list was saved on ${dateAndTime(checkedAt)}.`}
        </p>
      </section>
      <JobList jobs={jobs} />
    </div>
  );
}
