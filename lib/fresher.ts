/**
 * The rule that decides whether a job is open to a fresher.
 * A job passes only if we can point at the words that say so.
 */

const TOO_SENIOR =
  /\b(senior|sr\.?|staff|principal|lead|leader|director|head|vp|vice president|manager|architect|expert|owner|captain|ii|iii|iv)\b/i;

const FRESHER_TITLE = /\b(intern|internship|trainee|fresher|graduate|new grad|entry[- ]level|campus|apprentice)\b/i;

const FRESHER_TEXT =
  /\bfreshers?\b|\b(recent|fresh) graduates?\b|\b0\s*(?:-|–|—|to)\s*[12]\s*\+?\s*(?:years?|yrs?)\b|\bentry[- ]level\b/i;

const NOT_FOR_FRESHERS = /\bno freshers?\b|\bfreshers? (?:need not|should not|cannot|can't|do not|please do not)\b/i;

const INDIA =
  /\bindia\b|bengaluru|bangalore|mumbai|delhi|gurgaon|gurugram|noida|hyderabad|pune|chennai|kolkata|ahmedabad|jaipur|faridabad|kochi/i;

const CITIES: [RegExp, string][] = [
  [/bengaluru|bangalore/i, "Bengaluru"],
  [/gurugram|gurgaon/i, "Gurugram"],
  [/noida/i, "Noida"],
  [/mumbai/i, "Mumbai"],
  [/delhi/i, "Delhi"],
  [/hyderabad/i, "Hyderabad"],
  [/pune/i, "Pune"],
  [/chennai/i, "Chennai"],
  [/kolkata/i, "Kolkata"],
  [/ahmedabad|sanand/i, "Ahmedabad"],
  [/jaipur/i, "Jaipur"],
  [/faridabad/i, "Faridabad"],
];

export const isTooSenior = (title: string) => TOO_SENIOR.test(title.replace(/_/g, " "));

export const isInIndia = (location: string) => INDIA.test(location);

export const cityOf = (location: string) => CITIES.find(([re]) => re.test(location))?.[1] ?? "India";

export const isInternship = (title: string) => /\b(intern|internship|trainee|apprentice)\b/i.test(title);

/** Returns the words that show a fresher can apply, or null if nothing does. */
export function fresherProof(rawTitle: string, description: string, employerSaysEntryLevel = false): string | null {
  const title = rawTitle.replace(/_/g, " ");
  if (TOO_SENIOR.test(title)) return null;
  if (NOT_FOR_FRESHERS.test(description)) return null;
  const inTitle = title.match(FRESHER_TITLE);
  if (inTitle) return inTitle[0];
  const inText = description.match(FRESHER_TEXT);
  if (inText) return inText[0].replace(/\s+/g, " ");
  return employerSaysEntryLevel ? "Entry level" : null;
}

export function plainText(html: string): string {
  const decode = (s: string) =>
    s
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
      .replace(/&#39;|&rsquo;/g, "'").replace(/&nbsp;/g, " ").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—")
      .replace(/&amp;/g, "&");
  return decode(decode(html)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
