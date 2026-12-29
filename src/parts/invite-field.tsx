import { useRef, useState, type CSSProperties } from "react";
import "./invite-field.css";

type Props = {
  onInvite?: (emails: string[]) => void;
  /** In ms. */
  duration?: number;
  /** How far a wrong address shakes, in em. */
  shake?: number;
};

const colors = ["#a9d4ff", "#ffc53d", "#9be8c4", "#ffb8e0", "#c9bcff"];
const isEmail = (text: string) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]{2,}$/.test(text);

export function InviteField({ onInvite, duration = 380, shake = 0.5 }: Props) {
  const [emails, setEmails] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState(0);
  const [sent, setSent] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  /** Takes every good address out of the text and leaves the rest to be fixed. */
  const add = (raw: string) => {
    const words = raw.split(/[\s,;]+/).filter(Boolean);
    const good = [...new Set([...emails, ...words.filter(isEmail)])], bad = words.filter((w) => !isEmail(w));
    setEmails(good);
    setText(bad.join(" "));
    if (bad.length) setWrong((n) => n + 1);
    return { good, bad };
  };
  const send = () => {
    const { good, bad } = add(text);
    if (bad.length || !good.length) return input.current!.focus();
    onInvite?.(good);
    setSent(good.length);
    setEmails([]);
  };

  return (
    <form className="invite" style={{ "--invite-ms": `${duration}ms`, "--shake": `${shake}em` } as CSSProperties} onSubmit={(e) => { e.preventDefault(); if (text.trim()) add(text); }}>
      {/* A click anywhere in the box ends up in the input. */}
      <div className="invite-box" data-wrong={wrong > 0 && text ? (wrong % 2 ? "a" : "b") : undefined} onClick={(e) => e.target === e.currentTarget && input.current!.focus()}>
        {emails.map((email) => (
          <span key={email}>
            <i style={{ background: colors[email.length % colors.length] }} aria-hidden="true">{email[0].toUpperCase()}</i>{email.split("@")[0]}
            <button type="button" aria-label={`Remove ${email}`} onClick={() => setEmails(emails.filter((e) => e !== email))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg></button>
          </span>
        ))}
        <input
          ref={input}
          type="text"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          aria-label="Email addresses"
          aria-invalid={(wrong > 0 && !!text) || undefined}
          placeholder={emails.length ? "And who else?" : "name@company.com"}
          value={text}
          onChange={(e) => { setSent(0); if (/[\s,;]/.test(e.target.value)) add(e.target.value); else setText(e.target.value); }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !text) setEmails(emails.slice(0, -1)); }}
        />
      </div>
      <button type="button" className="invite-send" data-sent={sent > 0 || undefined} onClick={send}>
        <span key={sent ? "sent" : emails.length} role="status">{sent ? `${sent} on the way` : emails.length ? `Invite ${emails.length}` : "Invite"}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L3 11l6.5 2.5L20 4l-5 16-3.5-6.5" /></svg>
      </button>
    </form>
  );
}
