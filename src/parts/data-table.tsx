import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./data-table.css";

type Row = { id: string; [key: string]: string | number };
type Props = {
  label: string;
  /** `end` lines a column up on the right, for numbers. */
  columns: { key: string; label: string; end?: boolean; show?: (value: string | number, row: Row) => ReactNode }[];
  rows: Row[];
  /** Buttons for the bar that comes up with a selection. */
  actions?: (ids: string[]) => ReactNode;
  /** In ms. */
  duration?: number;
  /** Delay between rows, in ms. */
  stagger?: number;
};

export function DataTable({ label, columns, rows, actions, duration = 460, stagger = 22 }: Props) {
  const [sort, setSort] = useState<{ key: string; down: boolean }>({ key: columns[0].key, down: false });
  const [chosen, setChosen] = useState<string[]>([]);
  const body = useRef<HTMLTableSectionElement>(null);
  const was = useRef(new Map<Element, number>());

  const list = [...rows].sort((a, b) => {
    const [x, y] = [a[sort.key], b[sort.key]];
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * (sort.down ? -1 : 1);
  });

  // The rows are already in their new place. Each one starts where it was and travels.
  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    [...body.current!.children].forEach((row, i) => {
      const top = (row as HTMLElement).offsetTop, from = was.current.get(row);
      if (from !== undefined && from !== top && !calm) row.animate([{ transform: `translateY(${from - top}px)` }, { transform: "none" }], { duration, delay: i * stagger, fill: "backwards", easing: "cubic-bezier(0.3, 1.1, 0.35, 1)" });
      was.current.set(row, top);
    });
  });

  const all = chosen.length === rows.length;
  // Keeps the last number while the bar leaves, instead of saying 0.
  const shown = useRef(0);
  if (chosen.length) shown.current = chosen.length;
  return (
    <div className="table" data-chosen={chosen.length > 0 || undefined}>
      <table aria-label={label}>
        <thead>
          <tr>
            <th><input type="checkbox" aria-label="Select all" checked={all} ref={(el) => { if (el) el.indeterminate = chosen.length > 0 && !all; }} onChange={() => setChosen(all ? [] : rows.map((r) => r.id))} /></th>
            {columns.map((c) => {
              const on = sort.key === c.key;
              return (
                <th key={c.key} data-end={c.end || undefined} aria-sort={on ? (sort.down ? "descending" : "ascending") : undefined}>
                  <button type="button" onClick={() => setSort({ key: c.key, down: on ? !sort.down : !!c.end })}>{c.label}<svg viewBox="0 0 24 24" aria-hidden="true" data-down={sort.down || undefined}><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody ref={body}>
          {list.map((row) => {
            const on = chosen.includes(row.id);
            return (
              <tr key={row.id} data-on={on || undefined}>
                <td><input type="checkbox" aria-label={`Select ${row[columns[0].key]}`} checked={on} onChange={() => setChosen(on ? chosen.filter((id) => id !== row.id) : [...chosen, row.id])} /></td>
                {columns.map((c) => <td key={c.key} data-end={c.end || undefined}>{c.show ? c.show(row[c.key], row) : row[c.key]}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="table-bar" inert={!chosen.length} style={{ "--n": chosen.length } as CSSProperties}>
        <span role="status">{shown.current} selected</span>
        {actions?.(chosen)}
        <button type="button" onClick={() => setChosen([])}>Clear</button>
      </div>
    </div>
  );
}
