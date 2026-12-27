import test from "node:test";
import assert from "node:assert/strict";
import { boardLinks } from "./boards";

test("carries the search and the fresher filter to each site", () => {
  const [linkedin, naukri, indeed] = boardLinks("product analyst", "Bengaluru").map((b) => new URL(b.url));
  assert.equal(linkedin.searchParams.get("keywords"), "product analyst");
  assert.equal(linkedin.searchParams.get("f_E"), "1,2");
  assert.equal(naukri.pathname, "/product-analyst-jobs-in-bengaluru");
  assert.equal(naukri.searchParams.get("experience"), "0");
  assert.equal(indeed.searchParams.get("q"), "product analyst fresher");
});

test("works with an empty or odd search", () => {
  const [, naukri] = boardLinks("", "India").map((b) => new URL(b.url));
  assert.equal(naukri.pathname, "/fresher-jobs");
  assert.equal(new URL(boardLinks("C++ / ADAS", "")[1].url).pathname, "/c-adas-jobs");
});
