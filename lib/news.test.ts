import test from "node:test";
import assert from "node:assert/strict";
import { parseFeed } from "./news";

test("keeps funding rounds and drops everything else", () => {
  const item = (t: string) => `<item><title><![CDATA[${t}]]></title><link>https://x.in/a</link><pubDate>Sun, 27 Dec 2026 02:21:36 +0000</pubDate></item>`;
  const xml = ["Acme raises $3 Mn seed", "Battery Smart IPO: raised 772 Cr", "Dark patterns checked"].map(item).join("");
  assert.deepEqual(parseFeed(xml, "X").map((h) => h.title), ["Acme raises $3 Mn seed"]);
});
