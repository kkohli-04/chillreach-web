import test from "node:test";
import assert from "node:assert/strict";
import { cityOf, fresherProof, plainText } from "./fresher";

test("accepts a job only when the listing says freshers can apply", () => {
  assert.equal(fresherProof("Product Management Intern", ""), "Intern");
  assert.equal(fresherProof("Analyst, Financial Operations", "You have 0 to 2 years of experience"), "0 to 2 years");
  assert.equal(fresherProof("Associate SDE", "Freshers are welcome"), "Freshers");
  assert.equal(fresherProof("Junior Service Desk Analyst", "", true), "Entry level");
  assert.equal(fresherProof("Data Analyst", "3-5 years of experience"), null);
});

test("rejects senior roles even when the text mentions freshers", () => {
  assert.equal(fresherProof("Senior Associate - Payroll", "You will train freshers"), null);
  assert.equal(fresherProof("IN_RBAI_Senior Process Engineer", "", true), null);
  assert.equal(fresherProof("Manager, Campus Hiring", "campus"), null);
});

test("rejects listings that turn freshers away", () => {
  assert.equal(fresherProof("Sales Associate", "Freshers need not apply. 0-1 years"), null);
  assert.equal(fresherProof("Engineer", "10-12 years of experience"), null);
});

test("reads cities and escaped HTML", () => {
  assert.equal(cityOf("Bangalore, Karnataka"), "Bengaluru");
  assert.equal(cityOf("Remote, India"), "India");
  assert.equal(plainText("&lt;p&gt;0&amp;ndash;1 years&lt;/p&gt;"), "0–1 years");
});
