export type Startup = {
  name: string; about: string; city: string; amount: string; stage: string;
  investor: string; announced: string; sortDate: string; source: string;
};

export type Sender = { name: string; college: string; role: string; proof: string; link: string };

export const EMPTY_SENDER: Sender = { name: "", college: "", role: "", proof: "", link: "" };

const or = (value: string, blank: string) => value.trim() || `[${blank}]`;

export function writeMail(s: Startup, me: Sender) {
  const role = or(me.role, "role you want");
  const round = s.stage ? `${s.amount} ${s.stage} round` : `${s.amount} round`;
  const subject = `${role.charAt(0).toUpperCase()}${role.slice(1)} at ${s.name}: ${or(me.name, "your name")}, ${or(me.college, "your college")}`;
  const body = [
    `Hi ${s.name} team,`,
    `Congratulations on the ${round} led by ${s.investor}. I'm ${or(me.name, "your name")} from ${or(me.college, "your college")}, and I'd like to join you as a ${role}.`,
    `One thing I have done: ${or(me.proof, "a project or result, in one line")}`,
    ...(me.link.trim() ? [`You can see my work here: ${me.link.trim()}`] : []),
    `Are you hiring for this now, or in the next few months? I can do a short task or a call this week.`,
    `Thank you,\n${or(me.name, "your name")}`,
  ].join("\n\n");
  return { subject, body };
}

/** A short LinkedIn message for a founder, since most founders don't publish an email address. */
export const writeNote = (s: Startup, me: Sender) =>
  `Hi, congrats on the ${s.amount}${s.stage && ` ${s.stage}`} round. I'm ${or(me.name, "your name")} from ${or(me.college, "your college")}. I'd love to join ${s.name} as a ${or(me.role, "role you want")}. May I share my work?`;

export const hasBlanks = (text: string) => /\[[^\]]+\]/.test(text);
export const isEmail = (text: string) => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(text.trim());

export const gmailLink = (to: string, subject: string, body: string) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: to.trim(), su: subject, body })}`;

export const mailtoLink = (to: string, subject: string, body: string) =>
  `mailto:${encodeURIComponent(to.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const searchLink = (query: string) => `https://www.google.com/search?${new URLSearchParams({ q: query })}`;
