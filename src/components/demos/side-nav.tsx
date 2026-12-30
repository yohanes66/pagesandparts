import { SideNav } from "../../parts/side-nav";
import { control, icon, type Demo } from "../demo-kit";

const pages = [
  ["Overview", "M4 5h6v7H4zM14 5h6v4h-6zM14 13h6v6h-6zM4 16h6v3H4z"],
  ["Customers", "M14 8a4 4 0 11-8 0 4 4 0 018 0zM3 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16.5 4.5a4 4 0 010 7M21 20c0-2.5-1-4-2.5-5"],
  ["Inbox", "M4 13l2.5-8h11L20 13v6H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20", 4],
  ["Reports", "M5 20V10M12 20V4M19 20v-7"],
  ["Settings", "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4"],
].map(([label, d, n]) => ({ label: String(label), icon: icon(String(d)), count: n as number | undefined }));

export const demo: Demo = {
  tag: "SideNav", fixed: ['label="Main"', "items={pages}", "onSelect={open}"], size: [18, 21.5], easing: [0.3, 1.15, 0.35, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 380, "ms"), wide: control("Width", 12, 18, 0.5, 15, "em") },
  auto: async (h) => { await h.click(".side-nav li:nth-child(3) button"); await h.wait(800); await h.click(".side-nav-fold"); await h.wait(1000); await h.click(".side-nav li:nth-child(4) button"); await h.wait(800); await h.click(".side-nav-fold"); await h.wait(900); await h.click(".side-nav li:nth-child(1) button"); await h.wait(900); },
  render: (v) => <SideNav label="Demo" items={pages} {...v} />,
};
