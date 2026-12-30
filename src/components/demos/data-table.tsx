import { DataTable } from "../../parts/data-table";
import { control, usd, type Demo } from "../demo-kit";

const moods: Record<string, string> = { Active: "#c9f2de", Trial: "#dfe2ff", Paused: "#ffe9b3" };
const customers = [["Oma Studio", "Active", 2400], ["Kaia Hotels", "Trial", 0], ["Lune Atelier", "Active", 860], ["Hara Denim", "Paused", 320], ["Sela Care", "Active", 1750]].map(([name, state, spend]) => ({ id: String(name), name, state, spend }));

export const demo: Demo = {
  tag: "DataTable", fixed: ['label="Customers"', "columns={columns}", "rows={rows}", "actions={(ids) => <button>Email</button>}"], size: [31, 20.5], easing: [0.3, 1.1, 0.35, 1],
  controls: { duration: control("Duration", 100, 1500, 20, 460, "ms"), stagger: control("Stagger", 0, 120, 2, 22, "ms") },
  auto: async (h) => { await h.click(".table th:nth-child(4) button"); await h.wait(1300); await h.click(".table tbody tr:nth-child(1) input"); await h.click(".table tbody tr:nth-child(2) input"); await h.wait(1300); await h.click(".table-bar button:last-child"); await h.wait(500); await h.click(".table th:nth-child(2) button"); await h.wait(1300); },
  render: (v) => <DataTable label="Customers" rows={customers} columns={[{ key: "name", label: "Customer" }, { key: "state", label: "Status", show: (s) => <span className="demo-tag" style={{ background: moods[s] }}>{s}</span> }, { key: "spend", label: "Spend", end: true, show: (n) => usd(+n) }]} actions={() => <button type="button">Email</button>} {...v} />,
};
