"use client";
import { useRef, useState } from "react";
import { asTable, cleanSheet, type SheetResult } from "@/lib/sheet";
import { SheetJobs } from "./SheetJobs";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function SheetOpener() {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [result, setResult] = useState<SheetResult | null>(null);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  const [copied, setCopied] = useState(false);

  async function open(file: Blob, fileName: string) {
    setProblem(""); setResult(null); setCopied(false); setName(fileName);
    try {
      const { readCsv, readXlsx } = await import("@/lib/xlsx");
      const rows = /\.csv$/i.test(fileName) ? readCsv(await file.text()) : readXlsx(new Uint8Array(await file.arrayBuffer()));
      setResult(cleanSheet(rows));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "This file can't be read. Save it as .xlsx and try again.");
    }
  }

  async function openSample() {
    try {
      const res = await fetch("/sample-job-sheet.xlsx");
      if (!res.ok) throw new Error();
      await open(await res.blob(), "sample-job-sheet.xlsx");
    } catch {
      setProblem("The sample sheet didn't load. Check your connection and try again.");
    }
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(asTable(result.jobs));
      setCopied(true);
    } catch {
      setProblem("Your browser blocked copying.");
    }
  }

  const hidden = result && [
    result.hidden.old && plural(result.hidden.old, "old or closed job", "old or closed jobs"),
    result.hidden.experienced && plural(result.hidden.experienced, "role that needs experience", "roles that need experience"),
    result.hidden.noLink && plural(result.hidden.noLink, "row with no link", "rows with no link"),
  ].filter(Boolean).join(", ");

  return (
    <section aria-label="Open a job sheet">
      <div
        className={over ? "drop over" : "drop"}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) void open(f, f.name); }}
      >
        <input
          ref={input} type="file" hidden accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void open(f, f.name); }}
        />
        <button className="button" onClick={() => input.current?.click()}>Open Excel or CSV</button>
        <button className="linkish" onClick={openSample}>Try a sample sheet</button>
      </div>

      <div aria-live="polite">
        {problem && <p className="problem">{problem}</p>}
        {result && (
          <div className="result">
            <div>
              <h2>{plural(result.jobs.length, "job you can apply to", "jobs you can apply to")}</h2>
              <p className="soft">From {name}.{hidden && ` Hidden: ${hidden}.`}</p>
            </div>
            {result.jobs.length > 0 && <button className="button quiet" onClick={copy}>{copied ? "Copied" : "Copy clean list"}</button>}
          </div>
        )}
      </div>
      {result && result.jobs.length > 0 && <SheetJobs jobs={result.jobs} />}
    </section>
  );
}
