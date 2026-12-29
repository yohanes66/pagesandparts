import { useRef, useState, type CSSProperties } from "react";
import "./pin-input.css";

type Props = {
  length?: number;
  /** Return true when the code is right. May be async. */
  check: (code: string) => boolean | Promise<boolean>;
  /** Shake distance in em. */
  shake?: number;
  /** Delay between cells in the success wave, in ms. */
  wave?: number;
};

export function PinInput({ length = 4, check, shake = 0.6, wave = 70 }: Props) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"typing" | "wrong" | "right">("typing");
  const input = useRef<HTMLInputElement>(null);

  const type = async (value: string) => {
    const next = value.replace(/\D/g, "").slice(0, length);
    setCode(next);
    setState("typing");
    if (next.length === length) setState((await check(next)) ? "right" : "wrong");
  };

  return (
    <label className="pin" data-state={state} style={{ "--pin-shake": `${shake}em`, "--pin-wave": `${wave}ms` } as CSSProperties}>
      {/* One real input under the cells, so paste, autofill from SMS and screen readers all work. */}
      <input
        ref={input}
        value={code}
        onChange={(e) => type(e.target.value)}
        disabled={state === "right"}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={`${length} digit code`}
        aria-invalid={state === "wrong"}
      />
      <span
        className="pin-cells"
        aria-hidden="true"
        onAnimationEnd={(e) => {
          if (e.target !== e.currentTarget) return;
          setCode("");
          setState("typing");
        }}
      >
        {Array.from({ length }, (_, i) => (
          <span key={i} data-next={i === code.length || undefined} style={{ "--i": i } as CSSProperties}>
            {code[i] && <b key={code[i] + i}>{code[i]}</b>}
          </span>
        ))}
      </span>
      <span className="pin-note" role="status">{{ typing: "Enter the code we sent you", wrong: "That is not it. Try again", right: "You are in" }[state]}</span>
    </label>
  );
}
