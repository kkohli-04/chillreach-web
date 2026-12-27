import type { Metadata } from "next";
import { SheetJobs } from "@/components/SheetJobs";
import { SheetOpener } from "@/components/SheetOpener";
import { getSharedJobs } from "@/lib/shared";

export const revalidate = 900; // read the shared sheet every 15 minutes
export const metadata: Metadata = {
  title: "Job sheets",
  description: "Open an Excel sheet of jobs from a WhatsApp group and see only the ones a fresher can still apply to.",
};

export default async function SheetsPage() {
  const shared = await getSharedJobs();
  return (
    <div className="wrap">
      <section className="intro">
        <h1>Clean up a job sheet</h1>
        <p>
          Got an Excel sheet of jobs on WhatsApp? Open it here. ChillReach hides old jobs, senior roles and rows with no
          link. The file stays on your device.
        </p>
      </section>
      <SheetOpener />
      {shared.length > 0 && (
        <section className="shared">
          <h2>Shared by students</h2>
          <p className="soft">Added by hand from group sheets. ChillReach has not checked these, so never pay to apply.</p>
          <SheetJobs jobs={shared} />
        </section>
      )}
    </div>
  );
}
