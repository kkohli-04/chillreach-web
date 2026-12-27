import { JobList } from "@/components/JobList";
import { dateAndTime } from "@/lib/dates";
import { getJobs } from "@/lib/jobs";

export const revalidate = 21600; // check for new jobs every 6 hours
export const maxDuration = 60;

export default async function JobsPage() {
  const { jobs, checkedAt, live } = await getJobs();
  return (
    <div className="wrap">
      <section className="intro">
        <h1>Fresher jobs in India</h1>
        <p>Every job here says a fresher can apply. You apply on the company&rsquo;s own site.</p>
        <p className="checked">
          {live ? `Updated ${dateAndTime(checkedAt)}` : `Company sites can't be reached right now. This list was saved on ${dateAndTime(checkedAt)}.`}
        </p>
      </section>
      <JobList jobs={jobs} />
    </div>
  );
}
