import { ReceiptList } from "../../parts/receipt-list";
import { control, icon, type Demo } from "../demo-kit";

const usd2 = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD" });
const spent = [
  { id: "coffee", title: "Kopi Senja", note: "Today, 08:12", amount: -5.4, color: "#ffc53d", icon: icon("M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4zM16 10h2a2 2 0 010 5h-2M8 3v3M12 3v3"), lines: [["Flat white", "$3.90"], ["Oat milk", "$0.60"], ["Tip", "$0.90"], ["Total", "$5.40"]] },
  { id: "salary", title: "Oma Studio", note: "Yesterday", amount: 2850, color: "#9be8c4", icon: icon("M12 4v14M6 12l6 6 6-6M5 21h14"), lines: [["Invoice", "INV-204"], ["Fee", "$0.00"], ["Received", "$2,850.00"]] },
  { id: "train", title: "City rail", note: "Yesterday", amount: -12.8, color: "#a9d4ff", icon: icon("M7 3h10a2 2 0 012 2v9a3 3 0 01-3 3H8a3 3 0 01-3-3V5a2 2 0 012-2zM5 10h14M8 21l2-4M16 21l-2-4M9 13.5h.01M15 13.5h.01"), lines: [["Two tickets", "$11.00"], ["Seats", "$1.80"], ["Total", "$12.80"]] },
] as Parameters<typeof ReceiptList>[0]["items"];

export const demo: Demo = {
  tag: "ReceiptList", fixed: ["items={transactions}", "format={usd}"], size: [25, 23],
  controls: { duration: control("Print", 200, 2400, 50, 700, "ms"), steps: control("Stops", 1, 20, 1, 6, "") },
  auto: async (h) => { for (const i of [1, 3, 2, 2]) { await h.click(`.receipts li:nth-child(${i}) > button`); await h.wait(1500); } },
  render: (v) => <div style={{ height: "21em" }}><ReceiptList items={spent} format={usd2} {...v} /></div>,
};
