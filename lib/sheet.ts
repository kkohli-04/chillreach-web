import { cityOf, fresherProof, isTooSenior } from "./fresher";
import type { Cell } from "./xlsx";

export type SheetJob = { title: string; company: string; city: string; url: string; site: string; posted: string; proof: string | null };
export type SheetResult = { jobs: SheetJob[]; hidden: { old: number; experienced: number; noLink: number } };

const MAX_AGE_DAYS = 30;

/** Job sheets name their columns in many ways. The first match wins, so a closing date is not read as a posting date. */
const COLUMNS = [
  ["closes", /last date|deadline|closing|valid till|expir/i],
  ["experience", /\bexp/i],
  ["company", /company|organi[sz]ation|employer/i],
  ["link", /link|url|apply/i],
  ["city", /location|city|place/i],
  ["posted", /date|posted|added/i],
  ["title", /title|role|position|profile|designation|job|opening/i],
] as const;
type Column = (typeof COLUMNS)[number][0];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Reads 2026-12-28, 28/12/2026, 28-12-26, 28 Dec 2026 and 28-Dec-26. Day comes first, as in India. */
export function readDate(text: string): string {
  const iso = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})/);
  const dmy = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?[\s/.-]+(\d{1,2}|[a-z]{3,9})[\s/.,-]+(\d{4}|\d{2})\b/i);
  const [y, m, d] = iso ? [iso[1], iso[2], iso[3]] : dmy ? [dmy[3], dmy[2], dmy[1]] : [];
  if (!y || !m || !d) return "";
  const month = /\d/.test(m) ? Number(m) : MONTHS.indexOf(m.slice(0, 3).toLowerCase()) + 1;
  const year = Number(y) < 100 ? 2000 + Number(y) : Number(y);
  const date = new Date(Date.UTC(year, month - 1, Number(d)));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === Number(d) ? date.toISOString().slice(0, 10) : "";
}

function findHeader(rows: Cell[][]) {
  for (const [at, row] of rows.slice(0, 15).entries()) {
    const columns: Partial<Record<Column, number>> = {};
    row.forEach((cell, i) => {
      const name = COLUMNS.find(([key, re]) => cell.text.length < 40 && re.test(cell.text) && columns[key] === undefined)?.[0];
      if (name) columns[name] = i;
    });
    if (columns.title !== undefined && columns.link !== undefined) return { at, columns };
  }
  return null;
}

function webLink(cell: Cell | undefined): URL | null {
  const text = cell?.link ?? cell?.text.match(/https?:\/\/\S+/i)?.[0] ?? "";
  try {
    const url = new URL(text);
    return /^https?:$/.test(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

/** Turns a job sheet into a clean list. Only job columns are read, so phone numbers and emails in a sheet are ignored. */
export function cleanSheet(rows: Cell[][], today = new Date()): SheetResult {
  const header = findHeader(rows);
  if (!header) throw new Error("No job columns found. The sheet needs one row with names like Role, Company and Link.");
  const { at, columns } = header;
  const now = today.toISOString().slice(0, 10);
  const oldest = new Date(today.getTime() - MAX_AGE_DAYS * 86_400_000).toISOString().slice(0, 10);
  const hidden = { old: 0, experienced: 0, noLink: 0 };
  const seen = new Set<string>();
  const jobs: SheetJob[] = [];

  for (const row of rows.slice(at + 1)) {
    const get = (c: Column) => (columns[c] === undefined ? "" : row[columns[c]]?.text ?? "").replace(/\s+/g, " ");
    const title = get("title");
    if (!title) continue;
    const url = webLink(row[columns.link!]);
    if (!url) { hidden.noLink++; continue; }
    const posted = readDate(get("posted"));
    const closes = readDate(get("closes"));
    if ((posted && posted < oldest) || (closes && closes < now)) { hidden.old++; continue; }
    const years = get("experience").match(/\d+/);
    if (isTooSenior(title) || (years && Number(years[0]) >= 2 && Number(years[0]) < 40)) { hidden.experienced++; continue; }
    if (seen.has(url.href)) continue;
    seen.add(url.href);
    const place = get("city");
    const city = cityOf(place);
    jobs.push({
      title, company: get("company"), city: city === "India" ? place : city, url: url.href, site: url.hostname.replace(/^www\./, ""),
      posted, proof: fresherProof(title, get("experience")),
    });
  }
  jobs.sort((a, b) => b.posted.localeCompare(a.posted));
  return { jobs, hidden };
}

/** Rows ready to paste into Google Sheets or Excel. */
export const asTable = (jobs: SheetJob[]) =>
  [["Role", "Company", "City", "Link", "Posted"], ...jobs.map((j) => [j.title, j.company, j.city, j.url, j.posted])]
    .map((r) => r.map((v) => v.replace(/[\t\r\n]+/g, " ").replace(/^([=+@-])/, "'$1")).join("\t")).join("\n");
