import test from "node:test";
import assert from "node:assert/strict";
import { EMPTY_SENDER, gmailLink, hasBlanks, isEmail, mailtoLink, writeMail, writeNote } from "./mail";

const startup = { name: "Connect & Heal", about: "", city: "", amount: "$50 Mn", stage: "", investor: "Novo Holdings", announced: "", sortDate: "", source: "" };

test("marks blanks until the student fills them in", () => {
  assert.ok(hasBlanks(writeMail(startup, EMPTY_SENDER).body));
  const full = writeMail(startup, { name: "Asha", college: "Thapar", role: "product intern", proof: "Built an app", link: "" });
  assert.ok(!hasBlanks(full.subject + full.body));
  const note = writeNote(startup, { name: "Asha Rao", college: "Thapar University", role: "product intern", proof: "", link: "" });
  assert.ok(!hasBlanks(note) && note.length <= 200, `${note.length} characters`);
  assert.match(full.body, /\$50 Mn round led by Novo Holdings/);
});

test("links keep special characters and line breaks", () => {
  const url = new URL(gmailLink("a@b.in", "A & B", "one\n\ntwo"));
  assert.equal(url.searchParams.get("su"), "A & B");
  assert.equal(url.searchParams.get("body"), "one\n\ntwo");
  assert.ok(mailtoLink("a@b.in", "A & B", "x").includes("subject=A%20%26%20B"));
});

test("accepts one address at a time", () => {
  assert.ok(isEmail("careers@acme.in"));
  assert.ok(!isEmail("a@acme.in, b@acme.in"));
  assert.ok(!isEmail("careers@"));
});
