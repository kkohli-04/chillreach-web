"use client";
import { useEffect, useRef, useState } from "react";
import { EMPTY_SENDER, gmailLink, hasBlanks, isEmail, mailtoLink, searchLink, writeMail, writeNote, type Sender, type Startup } from "@/lib/mail";
import { useStored } from "@/lib/useStored";

type Props = { startup: Startup; mailedOn?: string; onClose: () => void; onMailed: () => void };

export function MailDialog({ startup, mailedOn, onClose, onMailed }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [me, setMe] = useStored<Sender>("chillreach.me", EMPTY_SENDER);
  const [to, setTo] = useState("");
  const [edited, setEdited] = useState<{ subject: string; body: string } | null>(null);
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; dialog?.close(); };
  }, []);

  const mail = edited ?? writeMail(startup, me);
  const set = (field: keyof Sender) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setMe({ ...me, [field]: e.target.value });
    setProblem("");
  };

  const ready = () => {
    if (!isEmail(to)) return setProblem("Add one email address. You can usually find it on their careers or contact page."), false;
    if (hasBlanks(mail.subject + mail.body)) return setProblem("Fill in the parts in [brackets] before you send."), false;
    setProblem("");
    return true;
  };
  const openGmail = () => {
    if (!ready()) return;
    window.open(gmailLink(to, mail.subject, mail.body), "_blank", "noopener");
    onMailed();
  };
  const openMailApp = () => {
    if (!ready()) return;
    window.location.href = mailtoLink(to, mail.subject, mail.body);
    onMailed();
  };
  const copy = async (what: "email" | "note") => {
    const text = what === "email" ? `${mail.subject}\n\n${mail.body}` : writeNote(startup, me);
    if (hasBlanks(text)) return setProblem("Fill in your name, college and role first.");
    try {
      await navigator.clipboard.writeText(text);
      setProblem("");
      setCopied(what);
    } catch {
      setProblem("Your browser blocked copying. Select the text and copy it yourself.");
    }
  };

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="mail-title" onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet">
        <div className="sheet-head">
          <h2 id="mail-title">Email {startup.name}</h2>
          <button className="button quiet" onClick={onClose}>Close</button>
        </div>
        {mailedOn && <p className="note">You opened an email to {startup.name} on {mailedOn}. Wait about a week before you write again.</p>}

        <div className="columns">
          <div className="fields">
            <label><span>Your name</span><input value={me.name} onChange={set("name")} autoComplete="name" /></label>
            <label><span>College</span><input value={me.college} onChange={set("college")} /></label>
            <label><span>Role you want</span><input value={me.role} onChange={set("role")} placeholder="product intern" /></label>
            <label><span>One thing you have done</span><input value={me.proof} onChange={set("proof")} placeholder="Built an app 40 classmates use" /></label>
            <label><span>Link to your work (optional)</span><input value={me.link} onChange={set("link")} inputMode="url" placeholder="https://" /></label>
          </div>
          <div className="fields">
            <label>
              <span>Send to</span>
              <input type="email" value={to} onChange={(e) => { setTo(e.target.value); setProblem(""); }} />
            </label>
            <p className="hint">
              Look for a careers or contact address on <a href={searchLink(`${startup.name} startup careers contact email`)} target="_blank" rel="noopener noreferrer">their site</a>.
              No address? Copy the LinkedIn note below and send it to a <a href={searchLink(`${startup.name} founder CEO CTO LinkedIn India`)} target="_blank" rel="noopener noreferrer">founder</a>.
            </p>
            <label><span>Subject</span><input value={mail.subject} onChange={(e) => setEdited({ ...mail, subject: e.target.value })} /></label>
            <label><span>Message</span><textarea rows={13} value={mail.body} onChange={(e) => setEdited({ ...mail, body: e.target.value })} /></label>
            {edited && <button className="linkish" onClick={() => setEdited(null)}>Undo my edits and use the details on this form</button>}
          </div>
        </div>

        <div className="send">
          <p role="alert" className="problem">{problem}</p>
          <button className="button" onClick={openGmail}>Open in Gmail</button>
          <button className="button quiet" onClick={openMailApp}>Open in mail app</button>
          <button className="button quiet" onClick={() => copy("email")}>{copied === "email" ? "Copied" : "Copy email"}</button>
          <button className="button quiet" onClick={() => copy("note")}>{copied === "note" ? "Copied" : "Copy LinkedIn note"}</button>
        </div>
      </div>
    </dialog>
  );
}
