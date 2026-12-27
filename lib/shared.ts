import config from "@/data/sheet.json";
import { cleanSheet, type SheetJob } from "./sheet";
import { readCsv } from "./xlsx";

/** The group's Google Sheet, published as CSV. Set its link in data/sheet.json. */
export async function getSharedJobs(): Promise<SheetJob[]> {
  if (!config.csvUrl) return [];
  try {
    const res = await fetch(config.csvUrl, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`Google Sheet answered ${res.status}`);
    return cleanSheet(readCsv(await res.text())).jobs;
  } catch (error) {
    console.error("Could not read the shared sheet:", error);
    return [];
  }
}
