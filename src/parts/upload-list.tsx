import type { CSSProperties } from "react";
import "./upload-list.css";

type Props = {
  /** `progress` runs from 0 to 1. */
  files: { id: string; name: string; size: string; progress: number; failed?: boolean }[];
  onRetry?: (id: string) => void;
  onRemove?: (id: string) => void;
  /** Smooths the steps between two progress reports, in ms. */
  glide?: number;
  /** Delay between rows as they arrive, in ms. */
  stagger?: number;
};

const tones: Record<string, string> = { pdf: "#ffb39f", png: "#a9d4ff", jpg: "#a9d4ff", csv: "#9be8c4", fig: "#c9bcff", mp4: "#ffc53d" };

export function UploadList({ files, onRetry, onRemove, glide = 450, stagger = 70 }: Props) {
  const ready = files.filter((f) => f.progress >= 1).length;
  return (
    <div className="upload" style={{ "--glide": `${glide}ms`, "--upload-step": `${stagger}ms` } as CSSProperties}>
      <p role="status"><b>{ready === files.length ? "All files are in" : "Uploading"}</b>{ready} of {files.length}</p>
      <ul>
        {files.map((file, i) => {
          const end = file.name.split(".").pop()!, state = file.failed ? "failed" : file.progress >= 1 ? "done" : "busy";
          return (
            <li key={file.id} data-state={state} style={{ "--i": i, "--p": Math.min(1, file.progress), "--tone": tones[end] ?? "#e4e5ee" } as CSSProperties}>
              <i aria-hidden="true">{end}</i>
              <span><span>{file.name}</span><small>{state === "failed" ? "The connection dropped" : state === "done" ? file.size : `${Math.round(file.progress * 100)}% of ${file.size}`}</small></span>
              <span className="upload-end">
                <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="13" /><circle cx="18" cy="18" r="13" pathLength="1" /><path d="M12 18.5l4.2 4L24.5 14" pathLength="1" /></svg>
                {state === "failed"
                  ? <button type="button" onClick={() => onRetry?.(file.id)} aria-label={`Try ${file.name} again`}>Retry</button>
                  : <button type="button" onClick={() => onRemove?.(file.id)} aria-label={`Remove ${file.name}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg></button>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
