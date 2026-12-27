import test from "node:test";
import assert from "node:assert/strict";
import { asTable, cleanSheet, readDate } from "./sheet";
import { readCsv } from "./xlsx";

const today = new Date("2026-12-28T06:00:00Z");

test("cleans a messy sheet and says what it hid", () => {
  const rows = readCsv(`Daily jobs by Group Admin,,,,,
S.No,Company Name,Job Role,Location,Experience,Apply Link,Last Date,HR Number
1,Acme,"Analyst, Growth",Bangalore,0-1 years,https://acme.in/1,05/01/2027,9999999999
2,Acme,Senior Analyst,Pune,0-1,https://acme.in/2,,
3,Beta,Data Analyst,Pune,3-5 yrs,https://beta.in/1,,
4,Beta,Tester,Pune,Fresher,https://beta.in/2,20/12/2026,
5,Beta,Tester,Pune,Fresher,Apply,,
6,Acme,Analyst Growth,Bangalore,0-1,https://acme.in/1,,`);
  const { jobs, hidden } = cleanSheet(rows, today);
  assert.deepEqual(jobs.map((j) => [j.title, j.company, j.city, j.site, j.proof]), [["Analyst, Growth", "Acme", "Bengaluru", "acme.in", "0-1 years"]]);
  assert.deepEqual(hidden, { old: 1, experienced: 2, noLink: 1 });
  assert.ok(!JSON.stringify(jobs).includes("9999999999"));
});

test("hides jobs posted more than 30 days ago and unsafe links", () => {
  const rows = readCsv("Role,Link,Date\nA,https://a.in,01-Nov-2026\nB,https://b.in,20 Dec 2026\nC,javascript:alert(1),20 Dec 2026");
  assert.deepEqual(cleanSheet(rows, today).jobs.map((j) => j.title), ["B"]);
});

test("reads Indian dates", () => {
  for (const d of ["2026-12-05", "05/12/2026", "5-12-26", "5 Dec 2026", "5th December 2026", "05-Dec-26"]) assert.equal(readDate(d), "2026-12-05", d);
  assert.equal(readDate("31/02/2026"), "");
  assert.equal(readDate("ASAP"), "");
});

test("explains a sheet with no job columns", () => {
  assert.throws(() => cleanSheet(readCsv("a,b\n1,2")), /No job columns/);
});

test("copied rows can't run as formulas", () => {
  const job = { title: "=cmd", company: "A\tB", city: "", url: "https://a.in/", site: "a.in", posted: "", proof: null };
  assert.equal(asTable([job]).split("\n")[1], "'=cmd\tA B\t\thttps://a.in/\t");
});
