const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Written by hand so the server and every browser print the same text.
const inIndia = (iso: string) => new Date(new Date(iso).getTime() + 5.5 * 3_600_000);

export const shortDate = (iso: string) => {
  const d = inIndia(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

export const dateAndTime = (iso: string) => {
  const d = inIndia(iso);
  const h = d.getUTCHours();
  return `${shortDate(iso)}, ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
