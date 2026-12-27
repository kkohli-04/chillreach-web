import { strFromU8, unzipSync } from "fflate";

export type Cell = { text: string; link?: string };

const MAX_FILE = 5 * 1024 * 1024;
const MAX_PART = 40 * 1024 * 1024;

const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const tags = (node: Document | Element, name: string) => [...node.getElementsByTagNameNS("*", name)];

/** Excel stores a date as days since 30 Dec 1899. */
const serialToDate = (n: number) => new Date(Math.round((n - 25569) * 86_400_000)).toISOString().slice(0, 10);

const columnOf = (ref: string) => [...ref.replace(/\d+/g, "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** Reads the first sheet of an .xlsx file in the browser, including links hidden behind words like "Apply". */
export function readXlsx(bytes: Uint8Array): Cell[][] {
  if (bytes.length > MAX_FILE) throw new Error("This file is over 5 MB. Open a smaller sheet.");
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error("This isn't an .xlsx file. In Excel, use Save As and pick .xlsx.");

  const files = unzipSync(bytes, { filter: (f) => /\.(xml|rels)$/.test(f.name) && f.originalSize < MAX_PART });
  const xml = (path: string) =>
    files[path] ? new DOMParser().parseFromString(strFromU8(files[path]), "application/xml") : null;
  const relations = (path: string) => {
    const doc = xml(path.replace(/([^/]+)$/, "_rels/$1.rels"));
    return new Map(doc ? tags(doc, "Relationship").map((r) => [r.getAttribute("Id"), r.getAttribute("Target") ?? ""]) : []);
  };

  const workbook = xml("xl/workbook.xml");
  const first = workbook && tags(workbook, "sheet").find((s) => !/hidden/i.test(s.getAttribute("state") ?? ""));
  const target = first && relations("xl/workbook.xml").get(first.getAttributeNS(REL, "id"));
  const path = target?.startsWith("/") ? target.slice(1) : `xl/${target}`;
  const sheet = xml(path);
  if (!sheet) throw new Error("This Excel file has no sheet that can be read.");

  const strings = xml("xl/sharedStrings.xml");
  const textOf = (el: Element) => tags(el, "t").filter((t) => t.parentElement?.localName !== "rPh").map((t) => t.textContent).join("");
  const shared = strings ? tags(strings, "si").map(textOf) : [];

  const styles = xml("xl/styles.xml");
  const formats = new Map(styles ? tags(styles, "numFmt").map((f) => [f.getAttribute("numFmtId"), f.getAttribute("formatCode") ?? ""]) : []);
  const styleList = styles ? tags(styles, "cellXfs")[0] : undefined;
  const isDate = (styleList ? tags(styleList, "xf") : []).map((x) => {
    const id = Number(x.getAttribute("numFmtId"));
    return (id >= 14 && id <= 22) || /[dy]/i.test((formats.get(String(id)) ?? "").replace(/\[[^\]]*\]|"[^"]*"/g, ""));
  });

  const targets = relations(path);
  const links = new Map(tags(sheet, "hyperlink").map((h) => [h.getAttribute("ref")?.split(":")[0], targets.get(h.getAttributeNS(REL, "id")) ?? ""]));

  return tags(sheet, "row").map((row) => {
    const cells: Cell[] = [];
    for (const c of tags(row, "c")) {
      const ref = c.getAttribute("r") ?? "";
      const raw = tags(c, "v")[0]?.textContent ?? "";
      const type = c.getAttribute("t");
      let text = raw;
      if (type === "s") text = shared[Number(raw)] ?? "";
      else if (type === "inlineStr") text = textOf(c);
      else if (raw && isDate[Number(c.getAttribute("s"))] && Number(raw) > 0) text = serialToDate(Number(raw));
      const formula = tags(c, "f")[0]?.textContent?.match(/HYPERLINK\(\s*"([^"]+)"/i)?.[1];
      const at = ref ? columnOf(ref) : cells.length;
      cells[at] = { text: text.trim(), link: formula ?? (links.get(ref) || undefined) };
    }
    return Array.from(cells, (c) => c ?? { text: "" });
  });
}

/** Reads CSV text, including quoted commas and line breaks. */
export function readCsv(text: string): Cell[][] {
  const rows: Cell[][] = [];
  let row: Cell[] = [], value = "", quoted = false;
  const endCell = () => { row.push({ text: value.trim() }); value = ""; };
  const endRow = () => { endCell(); if (row.some((c) => c.text)) rows.push(row); row = []; };
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch !== '"') value += ch;
      else if (s[i + 1] === '"') { value += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") endCell();
    else if (ch === "\n") endRow();
    else if (ch !== "\r") value += ch;
  }
  endRow();
  return rows;
}
