import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AbilityBar } from "../parts/ability-bar";
import { Accordion } from "../parts/accordion";
import { AgentTimeline } from "../parts/agent-timeline";
import { AllocationRing } from "../parts/allocation-ring";
import { AmountKeypad } from "../parts/amount-keypad";
import { ApiKey } from "../parts/api-key";
import { ApprovalCard } from "../parts/approval-card";
import { BeforeAfter } from "../parts/before-after";
import { BotCompanion } from "../parts/bot-companion";
import { CandleChart, type Candle } from "../parts/candle-chart";
import { CardCarousel } from "../parts/card-carousel";
import { CardFreeze } from "../parts/card-freeze";
import { CardHand } from "../parts/card-hand";
import { ChatLauncher } from "../parts/chat-launcher";
import { CitedAnswer } from "../parts/cited-answer";
import { ComboCounter } from "../parts/combo-counter";
import { CommandMenu } from "../parts/command-menu";
import { CompareBars } from "../parts/compare-bars";
import { ContextMeter } from "../parts/context-meter";
import { CopyButton } from "../parts/copy-button";
import { DataTable } from "../parts/data-table";
import { DateRange } from "../parts/date-range";
import { Dock } from "../parts/dock";
import { DotBuddy } from "../parts/dot-buddy";
import { EditReview } from "../parts/edit-review";
import { ElasticSlider } from "../parts/elastic-slider";
import { ElasticTabs } from "../parts/elastic-tabs";
import { ExpandGallery } from "../parts/expand-gallery";
import { FilterTokens } from "../parts/filter-tokens";
import { Funnel } from "../parts/funnel";
import { Gauge } from "../parts/gauge";
import { GrowthPlanner } from "../parts/growth-planner";
import { HealthBar } from "../parts/health-bar";
import { HeatMap } from "../parts/heat-map";
import { HeroSelect } from "../parts/hero-select";
import { HoldButton } from "../parts/hold-button";
import { ImageReveal } from "../parts/image-reveal";
import { InventoryGrid } from "../parts/inventory-grid";
import { InviteField } from "../parts/invite-field";
import { Joystick } from "../parts/joystick";
import { HoopUpload } from "../parts/hoop-upload";
import { HourglassLoader } from "../parts/hourglass-loader";
import { ToiletDelete } from "../parts/toilet-delete";
import { CoinFlip } from "../parts/coin-flip";
import { VinylScrubber } from "../parts/vinyl-scrubber";
import { PaperShredder } from "../parts/paper-shredder";
import { PatchBay } from "../parts/patch-bay";
import { LevelBar } from "../parts/level-bar";
import { LikeButton } from "../parts/like-button";
import { LivePulse } from "../parts/live-pulse";
import { LootChest } from "../parts/loot-chest";
import { MetricGrid } from "../parts/metric-grid";
import { OrderBook } from "../parts/order-book";
import { PinInput } from "../parts/pin-input";
import { PlanPicker } from "../parts/plan-picker";
import { PriceAlert } from "../parts/price-alert";
import { PrizeWheel } from "../parts/prize-wheel";
import { PromptBox } from "../parts/prompt-box";
import { Ranking } from "../parts/ranking";
import { ReceiptList } from "../parts/receipt-list";
import { ReorderList } from "../parts/reorder-list";
import { RollingNumber } from "../parts/rolling-number";
import { SaveBar } from "../parts/save-bar";
import { ScrambleText } from "../parts/scramble-text";
import { SeatStepper } from "../parts/seat-stepper";
import { SetupList } from "../parts/setup-list";
import { SideNav } from "../parts/side-nav";
import { SlideToSend } from "../parts/slide-to-send";
import { SourceTrace } from "../parts/source-trace";
import { SparkLine } from "../parts/spark-line";
import { StatusPill } from "../parts/status-pill";
import { StreamText } from "../parts/stream-text";
import { SwapCard } from "../parts/swap-card";
import { SwipeDeck } from "../parts/swipe-deck";
import { ThemeSwitch } from "../parts/theme-switch";
import { ThinkingSteps } from "../parts/thinking-steps";
import { TiltCard } from "../parts/tilt-card";
import { ToastStack } from "../parts/toast-stack";
import { UploadList } from "../parts/upload-list";
import { UsageMeter } from "../parts/usage-meter";
import { VoiceOrb } from "../parts/voice-orb";
import { WordOdds } from "../parts/word-odds";
import { WorkspaceSwitcher } from "../parts/workspace-switcher";
import type { Hands } from "./Demo";
import lobbyAfter from "../assets/lobby-after.webp";
import lobbyBefore from "../assets/lobby-before.webp";
import eth from "../assets/logos/eth.svg";
import usdc from "../assets/logos/usdc.svg";
import cardFoil from "../assets/textures/card-cobalt-a-foil.webp";
import cardSurface from "../assets/textures/card-cobalt-a.webp";

const photos = import.meta.glob<{ src: string }>("../assets/photos/*.webp", { eager: true, import: "default" });
const photo = (name: string) => photos[`../assets/photos/${name}.webp`].src;
const sprites = import.meta.glob<{ src: string }>("../assets/game/*.webp", { eager: true, import: "default" });
const art = (name: string) => sprites[`../assets/game/${name}.webp`].src;

export type Control = { label: string; min: number; max: number; step: number; value: number; unit: string };
type Values = Record<string, number>;
type Demo = {
  tag: string;
  /** Props that are not sliders, exactly as they should appear in the copied code. */
  fixed: string[];
  controls: Record<string, Control>;
  /** cubic-bezier of the main movement, drawn as a curve. */
  easing?: [number, number, number, number];
  /** Width and height in em. The page scales the part to fit from this. */
  size: [number, number];
  /** One round of the part playing itself. */
  auto?: (h: Hands, values: Values) => Promise<void>;
  render: (values: Values, auto: boolean) => ReactNode;
};

const control = (label: string, min: number, max: number, step: number, value: number, unit: string): Control => ({ label, min, max, step, value, unit });
const usd = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

const places = [
  { photo: photo("rooftop"), title: "Kaia rooftop", text: "Seminyak, open until 1 am" },
  { photo: photo("bathroom"), title: "The garden suite", text: "Stone, teak and morning light" },
  { photo: photo("lounge"), title: "Lobby lounge", text: "Good chairs, better coffee" },
  { photo: photo("corridor"), title: "West corridor", text: "Shade all afternoon" },
];
const products = [["perfume", "Sela No. 4"], ["rings", "Oma hoops"], ["serum", "Aurora serum"], ["gown", "Lune gown"], ["denim", "Hara denim"]].map(([p, label]) => ({ photo: photo(p), label }));
const tabs = [["Rooms", "bathroom", "The garden suite", "2 guests, 48 m²"], ["Dining", "rooftop", "Kaia rooftop", "Dinner from 6 pm"], ["Spa", "corridor", "Stone bath", "60 minutes"]].map(([label, p, title, text]) => ({
  label,
  panel: <div className="demo-tab"><img src={photo(p)} alt="" /><div><b>{title}</b><span>{text}</span></div></div>,
}));
const questions = [
  { title: "Can I use it at work?", text: "Yes. Everything here is MIT, so client work and paid products are fine." },
  { title: "Do I need to credit you?", text: "Not on your site. Just keep the licence with the code." },
  { title: "Does it need Tailwind?", text: "No. Each part is one React file and one plain CSS file." },
];
const icon = (d: string) => <svg viewBox="0 0 24 24"><path d={d} /></svg>;
const app = (color: string, d: string) => <span className="demo-app" style={{ background: color }}>{icon(d)}</span>;
const apps = [
  { label: "Home", icon: app("#a9d4ff", "M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z") },
  { label: "Mail", icon: app("#ffc53d", "M4 6h16v12H4zM4 7l8 6 8-6") },
  { label: "Music", icon: app("#ff7a59", "M9 18V6l10-2v12M9 18a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM19 16a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z") },
  { label: "Photos", icon: app("#9be8c4", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01") },
  { label: "Notes", icon: app("#c9bcff", "M6 4h12v16H6zM9 9h6M9 13h6M9 17h3") },
  { label: "Settings", icon: app("#ffb8e0", "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4") },
];
const tasks = [
  ["brief", "Read the brief", "#a9d4ff", "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"],
  ["sketch", "Sketch three ideas", "#ffc53d", "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"],
  ["build", "Build the best one", "#ff7a59", "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"],
  ["ship", "Ship it", "#9be8c4", "M20 4L3 11l6 2.5L20 4l-5 16-3.5-6.5M9 13.5V19l2.5-3"],
].map(([id, label, color, d]) => ({ id, label, color, icon: icon(d) }));
// Few points with big steps, so the Smooth slider has something to smooth.
const series = {
  "7D": [1840, 2460, 2010, 3120, 2280, 2690, 1980, 3340, 2900],
  "30D": [3280, 2540, 2980, 1760, 2390, 1620, 2750, 2210, 3060],
  "90D": [1420, 1980, 1610, 2540, 2120, 3010, 2480, 3560, 3890],
};

/* Parts that are driven by a prop need something to change it. */
const Next = <T,>({ list, label, children }: { list: T[]; label: string; children: (item: T, i: number) => ReactNode }) => {
  const [i, set] = useState(0);
  return <div className="demo-col">{children(list[i % list.length], i)}<button type="button" className="demo-btn" onClick={() => set(i + 1)}>{label}</button></div>;
};
const weeks = [[44, 38, 27, 19], [31, 40, 46, 22], [28, 33, 41, 52], [49, 24, 36, 30]];
const brands = [["Lattera", "#ffd98a"], ["Puregard", "#a9d4ff"], ["Soapify", "#9be8c4"], ["Cleanly", "#ffb8e0"]];

const news = [
  ["Order placed", "Arrives on Friday", "#9be8c4", "M5 8h14l-1 12H6zM9 8V7a3 3 0 016 0v1"],
  ["New follower", "Laras started following you", "#a9d4ff", "M14 8a4 4 0 11-8 0 4 4 0 018 0zM3 20c0-3.5 3-5.5 7-5.5 2 0 3.7.5 5 1.5M18 14v6M15 17h6"],
  ["Payment received", "$340 from Oma Studio", "#ffc53d", "M3 7h18v11H3zM3 11h18M7 15h3"],
  ["Backup finished", "2,104 files are safe", "#c9bcff", "M7 18a4 4 0 01-.5-8A6 6 0 0118 9.5 4.3 4.3 0 0117.5 18zM9.5 13.5l2 2 3.5-3.5"],
];
const toast = (i: number) => { const [title, text, color, d] = news[i % news.length]; return { id: i, title, text, color, icon: icon(d) }; };
function Toasts(props: { peek: number; gap: number }) {
  const [list, setList] = useState([0, 1, 2].map(toast));
  const [next, setNext] = useState(3);
  return (
    <div className="demo-toasts">
      <ToastStack toasts={list} onDismiss={(id) => setList((now) => now.filter((t) => t.id !== id))} {...props} />
      <button type="button" className="demo-btn" onClick={() => { setList([...list, toast(next)].slice(-3)); setNext(next + 1); }}>Notify me</button>
    </div>
  );
}
const labels = { idle: "Ready to publish", loading: "Publishing", done: "Live on yoursite.com", failed: "Could not connect" };
function Pill(props: { duration: number; bounce: number }) {
  const [[state, tries], set] = useState<[keyof typeof labels, number]>(["idle", 0]);
  const run = () => {
    set(["loading", tries + 1]);
    // Every third try fails, so you get to see that one too.
    setTimeout(() => set([(tries + 1) % 3 ? "done" : "failed", tries + 1]), 1500);
  };
  return <div className="demo-col"><StatusPill state={state} labels={labels} {...props} /><button type="button" className="demo-btn" disabled={state === "loading"} onClick={run}>{state === "failed" ? "Try again" : "Publish"}</button></div>;
}
const chats = [
  ["Where should we eat on Friday?", "Try the rooftop at Kaia. It opens at six, the corner table has the best view, and they are kind about late arrivals."],
  ["What do I wear?", "Linen if it stays dry. Bring one warm layer, because the wind picks up after nine."],
];
const lines = [["GATE 14 OPEN", "Boarding starts in 5 minutes"], ["DENPASAR 21:40", "On time, window seat"], ["NOW BOARDING", "Rows 1 to 12"]];

/* Finance. Every price below is made up. */
// A small seeded random, so the server and the browser draw the same thing.
const dice = (seed: number) => { seed *= 48271; return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; };
const candles: Candle[] = [];
for (let i = 0, last = 3180, roll = dice(12); i < 90; i++) {
  const close = Math.round(last + (roll() - 0.47) * 90);
  candles.push([last, Math.round(Math.max(last, close) + roll() * 32), Math.round(Math.min(last, close) - roll() * 32), close]);
  last = close;
}
const tokens: Parameters<typeof SwapCard>[0]["tokens"] = [
  { symbol: "ETH", name: "Ether", logo: <img src={eth.src} alt="" />, price: 3600 },
  { symbol: "USDC", name: "USD Coin", logo: <img src={usdc.src} alt="" />, price: 1 },
];
// Each turn changes about a third of the rows.
type Book = Pick<Parameters<typeof OrderBook>[0], "asks" | "bids">;
const books: Book[] = [];
for (let i = 0, roll = dice(41); i < 24; i++) {
  const size = (old?: number) => (old && roll() > 0.35 ? old : Math.round(roll() * 260 + 30) / 100);
  const side = (from: number, by: number, old?: Book["asks"]) => [0, 1, 2, 3].map((n): [number, number] => [from + n * by, size(old?.[n][1])]);
  books.push({ asks: side(3602, 1, books[i - 1]?.asks), bids: side(3600, -1, books[i - 1]?.bids) });
}
const money = [
  [["Shares", 12400, "#2b3bff"], ["Bonds", 6200, "#a9d4ff"], ["Gold", 3100, "#ffc53d"], ["Crypto", 2300, "#ff7a59"]],
  [["Shares", 9600, "#2b3bff"], ["Bonds", 8400, "#a9d4ff"], ["Gold", 4800, "#ffc53d"], ["Crypto", 1200, "#ff7a59"]],
].map((mix) => mix.map(([name, value, color]) => ({ name, value, color }) as { name: string; value: number; color: string }));
const usd2 = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD" });
const spent = [
  { id: "coffee", title: "Kopi Senja", note: "Today, 08:12", amount: -5.4, color: "#ffc53d", icon: icon("M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4zM16 10h2a2 2 0 010 5h-2M8 3v3M12 3v3"), lines: [["Flat white", "$3.90"], ["Oat milk", "$0.60"], ["Tip", "$0.90"], ["Total", "$5.40"]] },
  { id: "salary", title: "Oma Studio", note: "Yesterday", amount: 2850, color: "#9be8c4", icon: icon("M12 4v14M6 12l6 6 6-6M5 21h14"), lines: [["Invoice", "INV-204"], ["Fee", "$0.00"], ["Received", "$2,850.00"]] },
  { id: "train", title: "City rail", note: "Yesterday", amount: -12.8, color: "#a9d4ff", icon: icon("M7 3h10a2 2 0 012 2v9a3 3 0 01-3 3H8a3 3 0 01-3-3V5a2 2 0 012-2zM5 10h14M8 21l2-4M16 21l-2-4M9 13.5h.01M15 13.5h.01"), lines: [["Two tickets", "$11.00"], ["Seats", "$1.80"], ["Total", "$12.80"]] },
] as Parameters<typeof ReceiptList>[0]["items"];
const prices = [402, 409, 405, 418, 414, 426, 421, 415, 424, 432, 428, 437, 431, 425, 434, 430];

/* Dashboards. All numbers are made up. */
const count = (v: number) => v.toLocaleString("en-US");
const years = [7, 23].map((seed) => { const roll = dice(seed); return Array.from({ length: 18 * 7 }, (_, i) => (roll() < (i % 7 > 4 ? 0.6 : 0.14) ? 0 : Math.ceil(roll() ** 1.6 * (6 + i / 10)))); });
const dayName = (i: number) => new Date(Date.UTC(2026, 7, 24 + i)).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });
const months = [["Jul", 42, 31], ["Aug", 38, 40], ["Sep", 55, 37], ["Oct", 61, 44], ["Nov", 72, 58], ["Dec", 66, 49]].map(([name, now, before]) => ({ name, now: +now * 1000, before: +before * 1000 }) as Parameters<typeof CompareBars>[0]["bars"][number]);
const visits = [[8200, 4920, 2310, 1180], [8200, 6350, 4140, 1960], [8200, 3900, 1420, 610]].map((row) => ["Visited", "Signed up", "Activated", "Paid"].map((name, i) => ({ name, value: row[i] })));
const beatAt = (id: number) => ({ id, value: Math.round(34 + 16 * Math.sin(id / 3) + 14 * Math.sin(id * 1.7)) });
function Live(props: { count: number; duration: number }) {
  const [last, setLast] = useState(40);
  useEffect(() => { const timer = setInterval(() => setLast((n) => n + 1), props.duration); return () => clearInterval(timer); }, [props.duration]);
  return <LivePulse label="On the site now" beats={Array.from({ length: 42 }, (_, i) => beatAt(last - 41 + i))} {...props} />;
}
const metrics = [
  { label: "Revenue", value: "$48.2k", change: 12, points: [20, 24, 22, 30, 28, 36, 34, 44] },
  { label: "New users", value: "1,294", change: 8, points: [12, 18, 16, 15, 22, 21, 27, 30] },
  { label: "Churn", value: "2.1%", change: -4, points: [30, 28, 29, 24, 25, 20, 18, 17] },
  { label: "Sessions", value: "86.4k", change: 21, points: [10, 12, 18, 17, 25, 24, 33, 41] },
];
const customers = [["Oma Studio", "Active", 2400], ["Kaia Hotels", "Trial", 0], ["Lune Atelier", "Active", 860], ["Hara Denim", "Paused", 320], ["Sela Care", "Active", 1750]].map(([name, state, spend]) => ({ id: String(name), name, state, spend }));
const moods: Record<string, string> = { Active: "#c9f2de", Trial: "#dfe2ff", Paused: "#ffe9b3" };
const pages = [
  ["Overview", "M4 5h6v7H4zM14 5h6v4h-6zM14 13h6v6h-6zM4 16h6v3H4z"],
  ["Customers", "M14 8a4 4 0 11-8 0 4 4 0 018 0zM3 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16.5 4.5a4 4 0 010 7M21 20c0-2.5-1-4-2.5-5"],
  ["Inbox", "M4 13l2.5-8h11L20 13v6H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20", 4],
  ["Reports", "M5 20V10M12 20V4M19 20v-7"],
  ["Settings", "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4"],
].map(([label, d, n]) => ({ label: String(label), icon: icon(String(d)), count: n as number | undefined }));

/* SaaS */
const plans = [{ name: "Starter", note: "For one person", month: 0, year: 0 }, { name: "Team", note: "Up to 10 seats", month: 24, year: 18 }, { name: "Business", note: "Roles and audit log", month: 60, year: 45 }];
const setup = [
  { id: "team", title: "Name your workspace", text: "People see it in every invite.", action: "Use Oma Studio" },
  { id: "invite", title: "Invite two teammates", text: "It is more useful with company.", action: "Send the invites" },
  { id: "data", title: "Connect your data", text: "Pick a source. You can add more later.", action: "Connect" },
];
const commands = [["Create a project", "M5 12h14M12 5v14", "C"], ["Invite a teammate", "M14 8a4 4 0 11-8 0 4 4 0 018 0zM3 20c0-3.5 3-5.5 7-5.5 2 0 3.7.5 5 1.5M18 14v6M15 17h6", "I"], ["Open billing", "M3 7h18v11H3zM3 11h18M7 15h3", "B"], ["Switch to dark mode", "M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z", "D"], ["Copy the page link", "M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1", "L"]].map(([label, d, keys]) => ({ label, icon: icon(d), keys }));
const storage = [[18, 9, 5], [31, 17, 8], [46, 24, 11], [58, 34, 16]].map((row) => [["Images", "#2b3bff"], ["Videos", "#ff7a59"], ["Backups", "#9be8c4"]].map(([name, color], i) => ({ name, color, value: row[i] })));
const spaces = [{ id: "oma", name: "Oma Studio", note: "Business, 12 people", color: "#ffc53d" }, { id: "kaia", name: "Kaia Hotels", note: "Team, 6 people", color: "#9be8c4" }, { id: "lune", name: "Lune Atelier", note: "Starter, just you", color: "#ffb8e0" }];
function Settings(props: { shake: number; stay: number }) {
  const saved = { mail: true, weekly: false, sound: true };
  const [was, setWas] = useState(saved);
  const [now, setNow] = useState(saved);
  const [nudge, setNudge] = useState(0);
  const keys = Object.keys(saved) as (keyof typeof saved)[];
  const changes = keys.filter((k) => was[k] !== now[k]).length;
  return (
    <div className="demo-settings">
      <button type="button" onClick={() => changes && setNudge(nudge + 1)}>{icon("M14.5 6l-6 6 6 6")}Back</button>
      {([["mail", "Email me about replies"], ["weekly", "Weekly summary"], ["sound", "Play sounds"]] as const).map(([key, label]) => <label key={key}>{label}<input type="checkbox" role="switch" checked={now[key]} onChange={() => setNow({ ...now, [key]: !now[key] })} /></label>)}
      <SaveBar changes={changes} nudge={nudge} onReset={() => setNow(was)} onSave={() => new Promise<void>((done) => setTimeout(() => { setWas(now); done(); }, 900))} {...props} />
    </div>
  );
}
const papers = [["Brand book.pdf", "8.2 MB", 0.05], ["Lobby at night.png", "3.4 MB", 0.09], ["Guests 2026.csv", "640 KB", 0.16]] as const;
function Uploads(props: { glide: number; stagger: number }) {
  const [run, setRun] = useState(0);
  const [tick, setTick] = useState(0);
  const [mended, setMended] = useState<number | null>(null);
  const [gone, setGone] = useState<string[]>([]);
  // The first round starts a little way in, so there is something to see before you press the button.
  useEffect(() => { const timer = setInterval(() => setTick((n) => Math.min(80, n + 1)), 300); return () => clearInterval(timer); }, [run]);
  const files = papers.map(([name, size, speed], i) => {
    const drops = i === 1 && tick >= 7 && mended === null;
    return { id: name, name, size, failed: drops, progress: Math.min(1, i === 1 && tick >= 7 ? 0.63 + (mended === null ? 0 : (tick - mended) * speed) : tick * speed) };
  }).filter((f) => !gone.includes(f.id));
  return (
    <div className="demo-uploads">
      <UploadList key={run} files={files} onRetry={() => setMended(tick)} onRemove={(id) => setGone([...gone, id])} {...props} />
      <button type="button" className="demo-btn" onClick={() => { setRun(run + 1); setTick(0); setMended(null); setGone([]); }}>Upload again</button>
    </div>
  );
}

/* Games */
const rare = { common: "#c3e0ff", rare: "#9be8c4", epic: "#c9bcff", legend: "#ffc53d" };
const loot = [["Tidebreaker", "Legendary", "sword", rare.legend], ["Night bottle", "Rare", "potion", rare.rare], ["Heart of Oma", "Epic", "gem", rare.epic]].map(([name, rarity, image, color]) => ({ name, rarity, image: art(image), color }));
const bag = [
  ["sword", "Tidebreaker", "42 damage", rare.legend], ["potion", "Night bottle", "Heals 35", rare.rare, 3], ["shield", "Round oak", "18 armour", rare.common],
  ["key", "Cellar key", "Opens one door", rare.common], ["boots", "Quiet boots", "+12 speed", rare.rare], ["gem", "Heart of Oma", "Sells for 900", rare.epic], ["scroll", "Old map", "Half of it", rare.common, 2],
].map(([id, name, note, color, count]) => ({ id, name, note, color, count, image: art(String(id)) }) as Parameters<typeof InventoryGrid>[0]["items"][number]);
const abilities = [
  ["Fireball", "1", "#ff9b7d", 2600, "M12 3c.6 3.4 5.5 5.3 5.5 10.3a5.5 5.5 0 01-11 0c0-2.1 1-3.4 2.1-4.5.3 1.5 1 2.3 1.9 2.6C10.2 8.5 10.7 5.5 12 3z"],
  ["Frost", "2", "#a9d4ff", 4200, "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"],
  ["Mend", "3", "#9be8c4", 6000, "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"],
  ["Gale", "4", "#c9bcff", 3400, "M3 9h11.5a2.8 2.8 0 10-2.7-3.5M3 13h15.5a2.8 2.8 0 11-2.7 3.5M3 17h7.5a2 2 0 11-1.9 2.6"],
].map(([name, hotkey, color, cooldown, d]) => ({ name: String(name), hotkey: String(hotkey), color: String(color), cooldown: +cooldown, icon: icon(String(d)) }));
const deck = [["sword", "Quick cut", 1, "Deal 6 damage", rare.legend], ["shield", "Hold firm", 1, "Block the next 8", rare.common], ["potion", "Deep breath", 2, "Heal 5 and draw", rare.rare], ["scroll", "Read ahead", 0, "See three cards", rare.common], ["gem", "Last resort", 3, "Deal 20, lose 5", rare.epic]].map(([image, name, cost, text, color]) => ({ id: String(image), name: String(name), cost: +cost, text: String(text), color: String(color), image: art(String(image)) }));
const party = [
  { name: "Bram", role: "Knight, stands in front", image: art("hero-knight"), color: "#ffdc8a", stats: { Power: 72, Armour: 94, Speed: 34, Magic: 18 } },
  { name: "Wren", role: "Ranger, never seen", image: art("hero-ranger"), color: "#b9edd5", stats: { Power: 58, Armour: 40, Speed: 96, Magic: 36 } },
  { name: "Odile", role: "Mage, reads a lot", image: art("hero-mage"), color: "#d3c9ff", stats: { Power: 44, Armour: 26, Speed: 52, Magic: 98 } },
];
const wins = [["Potion", "potion", "#ffcfe8"], ["Shield", "shield", "#c3e0ff"], ["Gem", "gem", "#ffdc8a"], ["Boots", "boots", "#b9edd5"], ["Key", "key", "#d3c9ff"], ["Bow", "bow", "#ffb39c"]].map(([name, image, color]) => ({ name, image: art(image), color }));
function Fight(props: { trail: number; shake: number }) {
  const [value, setValue] = useState(100);
  const [turn, setTurn] = useState(0);
  const hit = () => { setValue(Math.max(0, value - [18, 31, 12, 24][turn % 4])); setTurn(turn + 1); };
  return (
    <div className="demo-col">
      <HealthBar name="Bram" value={value} image={art("hero-knight")} {...props} />
      <div className="demo-pair"><button type="button" className="demo-btn" onClick={hit}>Take a hit</button><button type="button" className="demo-btn" onClick={() => setValue(Math.min(100, value + 35))}>Drink a potion</button></div>
    </div>
  );
}
/** A small meadow, so the stick has someone to move. */
function Meadow(props: { reach: number; springBack: number }) {
  const hero = useRef<HTMLImageElement>(null);
  const push = useRef({ x: 0, y: 0 });
  const [walking, setWalking] = useState(false);
  useEffect(() => {
    if (!walking) return;
    const el = hero.current!, field = el.parentElement!;
    const em = parseFloat(getComputedStyle(field).fontSize);
    let last = performance.now(), frame = 0;
    const step = (now: number) => {
      const far = ((now - last) / 1000) * 9;
      last = now;
      const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
      const x = clamp(+(el.dataset.x ?? 15) + push.current.x * far, field.clientWidth / em - 4.5), y = clamp(+(el.dataset.y ?? 4) + push.current.y * far, field.clientHeight / em - 6.5);
      Object.assign(el.dataset, { x, y });
      el.style.translate = `${x}em ${y}em`;
      if (Math.abs(push.current.x) > 0.1) el.style.scale = `${Math.sign(push.current.x)} 1`;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [walking]);
  return (
    <div className="demo-field">
      <img ref={hero} src={art("hero-ranger")} alt="" data-walking={walking || undefined} />
      <Joystick label="Move Wren" onMove={(x, y) => { push.current = { x, y }; setWalking(Boolean(x || y)); }} {...props} />
    </div>
  );
}
function Practice(props: { time: number; kick: number }) {
  const [hits, setHits] = useState(0);
  return (
    <div className="demo-col">
      <ComboCounter hits={hits} {...props} />
      <button type="button" className="demo-target" aria-label="Hit the shield" onClick={() => setHits(hits + 1)}><img key={hits} src={art("shield")} alt="" /></button>
    </div>
  );
}

/* AI. No model is called anywhere, every answer below is written by hand. */
/** Counts up from 0 to `end` in steps, and starts over when `run` changes. */
const useTicks = (end: number, every: number, run: unknown) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setTick(0);
    const timer = setInterval(() => setTick((n) => { if (n >= end) clearInterval(timer); return Math.min(end, n + 1); }), every);
    return () => clearInterval(timer);
  }, [end, every, run]);
  return tick;
};
const ideas = ["Plan a weekend in Ubud", "Explain this error", "Name my café"];
function Asking(props: { duration: number; rows: number }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return; const timer = setTimeout(() => setBusy(false), 2600); return () => clearTimeout(timer); }, [busy]);
  return <PromptBox ideas={ideas} busy={busy} onSend={() => setBusy(true)} onStop={() => setBusy(false)} {...props} />;
}
const thoughts = [
  { title: "Reading the question", text: "Two people, one weekend, no car" },
  { title: "Checking the opening hours", text: "The temple closes at five on Sundays" },
  { title: "Comparing three routes", text: "The ridge walk is shorter and has shade" },
  { title: "Writing the plan" },
];
function Thinking(props: { duration: number; sweep: number }) {
  const [run, setRun] = useState(0);
  const at = useTicks(thoughts.length, 1500, run);
  return <div className="demo-thinking"><ThinkingSteps key={run} steps={thoughts} at={at} seconds={6} {...props} /><button type="button" className="demo-btn" onClick={() => setRun(run + 1)}>Think again</button></div>;
}
function Voice(props: { bars: number; reach: number }) {
  const [state, setState] = useState<Parameters<typeof VoiceOrb>[0]["state"]>("idle");
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (state === "idle") return;
    const [next, ms] = ({ listening: ["thinking", 3200], thinking: ["speaking", 1700], speaking: ["idle", 3400] } as const)[state];
    const end = setTimeout(() => setState(next), ms), talk = setInterval(() => setBeat((n) => n + 1), 100);
    return () => { clearTimeout(end); clearInterval(talk); };
  }, [state]);
  // Words with gaps between them, instead of a microphone.
  const level = Math.max(0.06, Math.abs(Math.sin(beat * 0.9) * Math.cos(beat * 0.23)) * (beat % 11 > 8 ? 0.2 : 1));
  return <VoiceOrb state={state} level={level} onPress={() => setState(state === "idle" ? "listening" : state === "listening" ? "thinking" : "idle")} {...props} />;
}
const calls = [
  { name: "Read the brief", from: 0, to: 1.1, color: "#a9d4ff", text: "Two pages, one deadline, no budget" },
  { name: "Search flights", from: 0.8, to: 4.6, color: "#ffc53d", text: "14 found, 3 of them direct" },
  { name: "Search hotels", from: 0.8, to: 3.4, color: "#ff9b7d", text: "Kaia has a room for both nights" },
  { name: "Check calendar", from: 1.3, to: 2.2, color: "#c9bcff", text: "Friday is free after three" },
  { name: "Write the plan", from: 4.7, to: 6.4, color: "#9be8c4", text: "Leaves Friday 16:20, back on Sunday" },
];
function Agent(props: { glide: number; gap: number }) {
  const [run, setRun] = useState(0);
  const now = useTicks(Math.ceil(6400 / props.glide), props.glide, run) * props.glide / 1000;
  return <div className="demo-col"><AgentTimeline label="Weekend trip" calls={calls} now={Math.min(6.4, now)} {...props} /><button type="button" className="demo-btn" onClick={() => setRun(run + 1)}>Run again</button></div>;
}
const draft = ["We are ", { from: "very excited to be launching", to: "launching" }, " a new way to book a table. ", { from: "Utilise", to: "Use" }, " it on your phone, pick a time", { from: "", to: " and a chair" }, ", and we keep it for you", { from: " in a seamless manner", to: "" }, "."];
const windows = [[8, 12, 9], [8, 34, 26], [8, 58, 71], [8, 58, 11]].map((row) => [["Instructions", "#ffc53d"], ["Files", "#a9d4ff"], ["Chat", "#2b3bff"]].map(([name, color], i) => ({ name, color, value: row[i] })));
function Painting(props: { columns: number; blur: number }) {
  const [run, setRun] = useState(0);
  const tick = useTicks(40, 110, run);
  const [name, alt] = ([["rooftop", "A rooftop bar at dusk"], ["lounge", "A hotel lounge with deep chairs"], ["bathroom", "A stone bath with morning light"]] as const)[run % 3];
  return <div className="demo-col"><ImageReveal key={run} src={photo(name)} alt={alt} progress={tick / 40} {...props} /><button type="button" className="demo-btn" onClick={() => setRun(run + 1)}>Another one</button></div>;
}
const cited = ["The ridge walk is best early, ", { text: "before eight the path is still in the shade", source: 0 }, ". ", { text: "It takes about ninety minutes there and back", source: 1 }, ", and there is a café at the far end that ", { text: "opens at seven", source: 2 }, "."];
const pagesRead = [
  { site: "Island walks", title: "Ridge walk, a short guide", quote: "Start by seven. After eight there is no shade until the village.", color: "#b9edd5" },
  { site: "Trail notes", title: "Times and distances", quote: "4.2 km return. Most people need an hour and a half.", color: "#ffdc8a" },
  { site: "Kopi Senja", title: "Opening hours", quote: "Every day from 07:00. The kitchen follows at eight.", color: "#d3c9ff" },
];
const guesses: [string, number][][] = [
  [["The", 97], ["Our", 2]], [["soup", 91], ["broth", 6]], [["tastes", 84], ["is", 11]], [["of", 96], ["like", 3]], [["ginger", 48], ["lime", 27], ["lemongrass", 19]], [["and", 93], ["with", 5]],
  [["smoke,", 31], ["rain,", 24], ["coconut,", 22], ["home,", 9]], [["and", 72], ["so", 14]], [["it", 88], ["that", 7]], [["keeps", 54], ["makes", 29], ["leaves", 12]], [["you", 95], ["us", 3]], [["warm.", 66], ["awake.", 21], ["full.", 8]],
];

/* A small robot with seven poses. The demos call it Pip. */
const pip = (pose: string) => art(`bot-${pose}`);
const poses = { idle: pip("idle"), blink: pip("blink"), think: pip("think"), talk: pip("talk"), happy: pip("happy"), oops: pip("oops"), sleep: pip("sleep") };
function Buddy(props: { look: number; squish: number }) {
  const moods = [["idle", "Wait"], ["listening", "Listen"], ["thinking", "Think"], ["happy", "Cheer"], ["sleeping", "Sleep"]] as const;
  const [mood, setMood] = useState<(typeof moods)[number][0]>("idle");
  return (
    <div className="demo-col">
      <DotBuddy mood={mood} onPoke={() => setMood(mood === "happy" ? "idle" : "happy")} {...props} />
      <div className="demo-moods">{moods.map(([m, label]) => <button key={m} type="button" aria-pressed={m === mood} onClick={() => setMood(m)}>{label}</button>)}</div>
    </div>
  );
}
const lineOf = {
  hello: ["idle", "Hi, I am Pip. Ask me something, or poke me."],
  think: ["think", ""],
  answer: ["idle", "Three trains go today. The 16:20 is the quiet one, so I kept two seats for you."],
  thanks: ["happy", "Any time!"],
  oops: ["oops", "That did not work. Shall I try it again?"],
  sleep: ["sleep", ""],
} as const;
function Pal(props: { pace: number; bounce: number }) {
  const [now, setNow] = useState<keyof typeof lineOf>("hello");
  useEffect(() => {
    if (now === "sleep") return;
    // Left alone for a while, it falls asleep.
    const timer = setTimeout(() => setNow(now === "think" ? "answer" : "sleep"), now === "think" ? 1700 : 14000);
    return () => clearTimeout(timer);
  }, [now]);
  const [mood, says] = lineOf[now];
  return (
    <div className="demo-col">
      <BotCompanion name="Pip" poses={poses} mood={mood} says={says} onPoke={() => setNow(now === "sleep" ? "hello" : "thanks")} {...props} />
      <div className="demo-moods"><button type="button" onClick={() => setNow("think")}>Ask it</button><button type="button" onClick={() => setNow("thanks")}>Say thanks</button><button type="button" onClick={() => setNow("oops")}>Break it</button><button type="button" onClick={() => setNow("sleep")}>Good night</button></div>
    </div>
  );
}

/** To make a part tunable, list its number props in `controls`. The sliders and the copied code both come from that. */
export const demos: Record<string, Demo> = {
  "hourglass-loader": {
    tag: "HourglassLoader", fixed: ['label="Loading"'], size: [21, 24],
    controls: { duration: control("Pour time", 2500, 12000, 500, 6500, "ms") },
    auto: async (h, v) => {
      await h.click(".hg-action"); await h.wait(v.duration * 0.35);
      await h.click(".hg-action"); await h.wait(750);
      await h.click(".hg-action"); await h.wait(v.duration * 0.85 + 600);
      await h.click(".hg-action"); await h.wait(1800); h.restart(); await h.wait(500);
    },
    render: (v) => <HourglassLoader label="Loading" duration={v.duration} />,
  },
  "toilet-delete": {
    tag: "ToiletDelete", fixed: ['files={[{ name: "Draft.pdf", size: "840 KB" }, { name: "Old-layout.png", size: "2.4 MB" }, { name: "Notes.txt", size: "12 KB" }]}'], size: [24, 33],
    controls: { duration: control("Flush", 900, 2800, 100, 1700, "ms") },
    auto: async (h, v) => {
      await h.drag(".td-queue li:nth-child(1) .td-file-stage", 1, 16.2, 850); await h.wait(550);
      await h.click(".td-queue li:nth-child(2) .td-file-stage"); await h.wait(550);
      await h.click(".td-flush"); await h.wait(v.duration + 800);
      await h.click(".td-undo"); await h.wait(1200); h.restart(); await h.wait(500);
    },
    render: (v) => <ToiletDelete files={[{ name: "Draft.pdf", size: "840 KB" }, { name: "Old-layout.png", size: "2.4 MB" }, { name: "Notes.txt", size: "12 KB" }]} duration={v.duration} />,
  },
  "coin-flip": {
    tag: "CoinFlip", fixed: ['metal="gold"', 'initialSide="heads"'], size: [20, 22],
    controls: { duration: control("Flip time", 600, 2000, 50, 1150, "ms"), turns: control("Turns", 1, 6, 1, 3, "") },
    auto: async (h, v) => { await h.click(".coin-flip-button"); await h.wait(v.duration + 600); await h.drag(".coin-stage", 4.5, 1, 750); await h.wait(500); await h.click(".coin-spin-button"); await h.wait(1800); await h.click(".coin-spin-button"); await h.wait(700); h.restart(); await h.wait(500); },
    render: (v) => <CoinFlip metal="gold" initialSide="heads" duration={v.duration} turns={v.turns} />,
  },

  "hoop-upload": {
    tag: "HoopUpload", fixed: ['files={[{ name: "Court-side.png", size: "2.4 MB" }, { name: "Match-notes.pdf", size: "840 KB" }]}'], size: [25, 29], easing: [.3, .1, .5, .9],
    controls: { flightDuration: control("Flight", 250, 1200, 10, 540, "ms"), duration: control("Upload", 600, 2200, 100, 1400, "ms") },
    auto: async (h, v) => {
      const wait = Math.max(v.flightDuration, v.duration) + v.flightDuration * 750 / 540 + 550;
      await h.drag(".hoop-shot", 0, -3.5, 520); await h.wait(wait);
      await h.click(".hoop-reset"); await h.wait(550);
      await h.drag(".hoop-shot", 0, -5.2, 650); await h.wait(wait);
      h.restart(); await h.wait(800);
    },
    render: (v) => <HoopUpload files={[{ name: "Court-side.png", size: "2.4 MB" }, { name: "Match-notes.pdf", size: "840 KB" }]} flightDuration={v.flightDuration} duration={v.duration} />,
  },
  "vinyl-scrubber": {
    tag: "VinylScrubber", fixed: ['title="Studio take"', 'subtitle="FIELD NOTES / 01"', 'duration={186}', 'initialTime={42}'], size: [23, 19],
    controls: { secondsPerTurn: control("Seek per turn", 12, 120, 6, 48, "s") },
    auto: async (h) => { await h.click(".vinyl-play"); await h.wait(1200); await h.drag(".vinyl-disc", 4.5, -1.8, 900); await h.wait(1200); h.restart(); await h.wait(800); },
    render: (v) => <VinylScrubber title="Studio take" subtitle="FIELD NOTES / 01" duration={186} initialTime={42} secondsPerTurn={v.secondsPerTurn} />,
  },
  "paper-shredder": {
    tag: "PaperShredder", fixed: ['filename="Project brief.pdf"'], size: [23, 20],
    controls: { duration: control("Shred", 750, 2200, 50, 1450, "ms") },
    auto: async (h) => { await h.drag(".ps-sheet", 0, 2.3, 650); await h.wait(1750); await h.click(".ps-action"); await h.wait(1100); h.restart(); await h.wait(500); },
    render: (v) => <PaperShredder filename="Project brief.pdf" duration={v.duration} />,
  },
  "patch-bay": {
    tag: "PatchBay", fixed: ['initialConnections={[{ source: "events", destination: "inbox" }]}'], size: [23, 18],
    controls: { settle: control("Snap", 120, 700, 20, 360, "ms") },
    auto: async (h) => {
      await h.drag('.patch-source[data-port="files"]', 13, 0, 850); await h.wait(700);
      await h.click('.patch-source[data-port="forms"]'); await h.click('.patch-destination[data-port="sheets"]'); await h.wait(1100);
      h.restart(); await h.wait(750);
    },
    render: (v) => <PatchBay settle={v.settle} initialConnections={[{ source: "events", destination: "inbox" }]} />,
  },
  "rolling-number": {
    tag: "RollingNumber", fixed: ["value={total}"], size: [21, 12], easing: [0.3, 1.25, 0.4, 1],
    controls: { duration: control("Roll", 200, 2000, 50, 900, "ms"), stagger: control("Stagger", 0, 150, 5, 45, "ms") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(2000); },
    render: (v) => <Next list={[1248.5, 986.2, 12486.5, 7310.75]} label="New total">{(value) => <div className="demo-total"><RollingNumber value={value} {...v} /></div>}</Next>,
  },
  "before-after": {
    tag: "BeforeAfter", fixed: ['before="/lobby-before.webp"', 'after="/lobby-after.webp"', 'name="Hotel lobby"'], size: [30, 17],
    controls: { start: control("Start", 0, 100, 1, 42, "%"), handle: control("Handle", 2, 5, 0.1, 3.2, "em") },
    auto: async (h) => { await h.slide("input", 84, 1100); await h.wait(400); await h.slide("input", 14, 1400); await h.wait(400); await h.slide("input", 50, 900); await h.wait(700); },
    render: (v) => <BeforeAfter before={lobbyBefore.src} after={lobbyAfter.src} name="Hotel lobby" {...v} />,
  },
  "hold-to-confirm": {
    tag: "HoldButton", fixed: ["onConfirm={placeOrder}"], size: [19, 9], easing: [0.35, 0, 0.35, 1],
    controls: { duration: control("Fill", 300, 2000, 50, 900, "ms"), springBack: control("Spring back", 0, 1000, 20, 240, "ms"), radius: control("Radius", 0, 48, 2, 48, "px") },
    auto: async (h) => { await h.hold(".hold", 450); await h.wait(900); await h.hold(".hold", 1300); await h.wait(1300); h.restart(); await h.wait(500); },
    render: (v) => <HoldButton {...v} />,
  },
  "swipe-deck": {
    tag: "SwipeDeck", fixed: ["cards={places}", "onSwipe={save}"], size: [20, 26],
    controls: { threshold: control("Threshold", 40, 200, 5, 90, "px"), tilt: control("Tilt", 0, 24, 1, 9, "deg") },
    auto: async (h) => { await h.drag(".deck-card:last-child", 9, -1, 480); await h.wait(1100); await h.drag(".deck-card:last-child", -9, -1, 480); await h.wait(1100); await h.click(".deck-actions button:last-child"); await h.wait(1200); },
    render: (v) => <SwipeDeck cards={places} {...v} />,
  },
  "card-carousel": {
    tag: "CardCarousel", fixed: ["items={products}"], size: [30, 21], easing: [0.25, 1.2, 0.4, 1],
    controls: { spread: control("Spread", 40, 120, 2, 72, "%"), angle: control("Angle", 0, 70, 2, 34, "deg") },
    auto: async (h) => { await h.drag(".carousel-stage", -9, 0, 600); await h.wait(1000); await h.drag(".carousel-stage", -9, 0, 600); await h.wait(1000); await h.drag(".carousel-stage", 18, 0, 800); await h.wait(1000); },
    render: (v) => <CardCarousel items={products} {...v} />,
  },
  "tilt-card": {
    tag: "TiltCard", fixed: ["front={<Front />}", "back={<Back />}"], size: [25, 17.5],
    controls: { tilt: control("Tilt", 0, 35, 1, 16, "deg"), shine: control("Shine", 0, 1, 0.05, 0.55, ""), foil: control("Foil", 0, 1, 0.05, 0.6, "") },
    auto: async (h) => { await h.hover(".tilt", [[0.2, 0.25], [0.85, 0.2], [0.8, 0.85], [0.2, 0.8], [0.5, 0.5]], 2600, true); await h.click(".tilt"); await h.wait(700); await h.hover(".tilt", [[0.5, 0.5], [0.85, 0.3], [0.2, 0.7]], 1500); await h.click(".tilt"); await h.wait(1100); },
    // The only part with a printed surface: here the card is the subject. Parts you read from stay plain.
    render: (v) => (
      <div style={{ "--texture": `url(${cardSurface.src})`, "--foil-map": `url(${cardFoil.src})` } as CSSProperties}>
        <TiltCard
          front={<span className="demo-pay"><i className="demo-chip" /><span>Kaia</span><b>4921 08•• •••• 3310</b><span className="demo-rings"><i /><i /></span></span>}
          back={<span className="demo-back"><span>Maya Putri <b>427</b></span></span>}
          {...v}
        />
      </div>
    ),
  },
  "expand-gallery": {
    tag: "ExpandGallery", fixed: ["items={places}"], size: [30, 20], easing: [0.25, 1.12, 0.35, 1],
    controls: { grow: control("Grow", 2, 10, 0.5, 5, "x"), duration: control("Duration", 200, 1600, 20, 620, "ms") },
    auto: async (h) => { for (const i of [2, 4, 3, 1]) { await h.click(`button:nth-child(${i})`); await h.wait(1300); } },
    render: (v) => <ExpandGallery items={places} {...v} />,
  },
  "elastic-tabs": {
    tag: "ElasticTabs", fixed: ["tabs={tabs}"], size: [24, 14], easing: [0.3, 1.2, 0.4, 1],
    controls: { duration: control("Duration", 100, 900, 20, 260, "ms"), stretch: control("Stretch", 1, 4, 0.1, 1.9, "x") },
    auto: async (h) => { for (const i of [3, 2, 1]) { await h.click(`[role=tab]:nth-child(${i})`); await h.wait(1200); } },
    render: (v) => <ElasticTabs tabs={tabs} {...v} />,
  },
  accordion: {
    tag: "Accordion", fixed: ["items={questions}"], size: [25, 18], easing: [0.25, 1.15, 0.35, 1],
    controls: { duration: control("Duration", 150, 1200, 10, 420, "ms"), gap: control("Gap", 0, 1.6, 0.1, 0.6, "em") },
    auto: async (h) => { for (const i of [2, 3, 1]) { await h.click(`.acc-row:nth-child(${i}) button`); await h.wait(1500); } },
    render: (v) => <div style={{ height: "15.5em" }}><Accordion items={questions} {...v} /></div>,
  },
  dock: {
    tag: "Dock", fixed: ["items={apps}"], size: [23, 10.5],
    controls: { magnify: control("Magnify", 1, 2.5, 0.05, 1.75, "x"), reach: control("Reach", 0.5, 5, 0.1, 2.4, "") },
    auto: async (h) => { await h.hover(".dock", [[0.05, 0.5], [0.9, 0.5], [0.42, 0.5]], 3000, true); await h.click(".dock li:nth-child(3) button"); await h.wait(900); h.leave(".dock"); await h.wait(900); },
    render: (v) => <div style={{ paddingTop: "3em" }}><Dock items={apps} {...v} /></div>,
  },
  "elastic-slider": {
    tag: "ElasticSlider", fixed: ['label="Nightly budget"', "max={600}", "start={220}", "format={usd}"], size: [24, 13], easing: [0.25, 2.6, 0.4, 0.9],
    controls: { lean: control("Lean", 0, 70, 2, 32, "deg") },
    auto: async (h) => { await h.slide("input", 520, 650); await h.wait(900); await h.slide("input", 90, 650); await h.wait(900); await h.slide("input", 300, 450); await h.wait(1000); },
    render: (v) => <ElasticSlider label="Nightly budget" max={600} start={220} format={usd} {...v} />,
  },
  "theme-switch": {
    tag: "ThemeSwitch", fixed: ["onChange={setDark}"], size: [15, 8], easing: [0.5, -0.25, 0.25, 1.2],
    controls: { duration: control("Sunset", 200, 2400, 50, 700, "ms") },
    auto: async (h) => { await h.click(".sky"); await h.wait(1900); },
    render: (v) => <ThemeSwitch {...v} />,
  },
  "pin-input": {
    tag: "PinInput", fixed: ["check={isRight}"], size: [20, 9.5],
    controls: { shake: control("Shake", 0, 2, 0.1, 0.6, "em"), wave: control("Wave", 0, 200, 5, 70, "ms") },
    auto: async (h) => { await h.type("input", "1234"); await h.wait(1300); await h.type("input", "4921"); await h.wait(2000); h.restart(); await h.wait(700); },
    render: (v) => <PinInput check={(code) => code === "4921"} {...v} />,
  },
  "copy-button": {
    tag: "CopyButton", fixed: ['text="https://example.com"'], size: [13, 6.5],
    controls: { hold: control("Stay", 600, 4000, 100, 1600, "ms") },
    auto: async (h) => { await h.click(".copy"); await h.wait(2700); },
    // The self-playing version leaves your clipboard alone.
    render: (v, auto) => <CopyButton text="https://example.com" copy={auto ? () => {} : undefined} {...v} />,
  },
  "like-button": {
    tag: "LikeButton", fixed: ["count={1284}"], size: [13, 9],
    controls: { pieces: control("Pieces", 4, 32, 1, 14, ""), spread: control("Spread", 1.5, 7, 0.1, 3.4, "em") },
    auto: async (h) => { await h.click(".like"); await h.wait(1700); await h.click(".like"); await h.wait(500); },
    render: (v) => <LikeButton count={1284} {...v} />,
  },
  "spark-line": {
    tag: "SparkLine", fixed: ['label="Revenue"', "series={series}", "format={usd}"], size: [25, 16],
    controls: { morph: control("Morph", 0, 2000, 50, 600, "ms"), smooth: control("Smooth", 0, 1, 0.05, 1, "") },
    auto: async (h) => { await h.slide("input", 2, 1300); await h.wait(300); await h.click(".spark-head button:nth-child(2)"); await h.wait(900); await h.slide("input", 6, 1100); await h.click(".spark-head button:nth-child(3)"); await h.wait(1100); await h.click(".spark-head button:nth-child(1)"); await h.wait(900); },
    render: (v) => <SparkLine label="Revenue" series={series} format={usd} {...v} />,
  },
  ranking: {
    tag: "Ranking", fixed: ["rows={brands}"], size: [25, 21], easing: [0.3, 1.25, 0.4, 1],
    controls: { duration: control("Duration", 150, 1800, 50, 700, "ms"), stagger: control("Stagger", 0, 200, 5, 45, "ms") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(1800); },
    render: (v) => <Next list={weeks} label="Next week">{(week) => <Ranking rows={brands.map(([name, color], i) => ({ name, color, value: week[i] }))} format={(n) => `${n}%`} {...v} />}</Next>,
  },
  "source-trace": {
    tag: "SourceTrace", fixed: ["left={claims}", "right={sources}", "links={links}"], size: [29, 16],
    controls: { speed: control("Pulse", 400, 4000, 100, 1400, "ms"), curve: control("Curve", 0, 1, 0.05, 0.5, "") },
    auto: async (h) => { for (const s of ["ul:first-child li:nth-child(2)", "ul:last-child li:nth-child(3)", "ul:first-child li:nth-child(3)", "ul:first-child li:nth-child(1)"]) { await h.click(`${s} button`); await h.wait(1700); } },
    render: (v) => <SourceTrace left={["Opens at six", "Best view", "Kind staff"]} right={["Their menu", "Map reviews", "A food blog"]} links={[[0, 0], [1, 1], [1, 2], [2, 1], [2, 2]]} {...v} />,
  },
  "toast-stack": {
    tag: "ToastStack", fixed: ["toasts={toasts}", "onDismiss={dismiss}"], size: [25, 21], easing: [0.25, 1.2, 0.4, 1],
    controls: { peek: control("Peek", 0, 2, 0.1, 0.8, "em"), gap: control("Gap", 0, 2, 0.1, 0.6, "em") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(1100); await h.hover(".toasts", [[0.5, 0.6], [0.6, 0.4]], 1500); await h.wait(500); await h.drag(".toasts li:last-child", 9, 0, 450); await h.wait(1100); },
    render: (v) => <Toasts peek={v.peek} gap={v.gap} />,
  },
  "status-pill": {
    tag: "StatusPill", fixed: ["state={state}", "labels={labels}"], size: [18, 10], easing: [0.3, 1.5, 0.4, 1],
    controls: { duration: control("Duration", 150, 1500, 10, 520, "ms"), bounce: control("Bounce", 1, 3, 0.1, 1.5, "") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(3600); },
    render: (v) => <Pill duration={v.duration} bounce={v.bounce} />,
  },
  "stream-text": {
    tag: "StreamText", fixed: ["text={answer}"], size: [24, 20],
    controls: { pace: control("Pace", 10, 200, 5, 55, "ms"), blur: control("Blur", 0, 24, 1, 8, "px") },
    auto: async (h) => { await h.wait(2600); await h.click(".demo-btn"); await h.wait(900); },
    render: (v) => <Next list={chats} label="Ask something else">{([ask, answer], i) => <div className="demo-chat" key={i}><p className="demo-ask">{ask}</p><StreamText text={answer} {...v} /></div>}</Next>,
  },
  "scramble-text": {
    tag: "ScrambleText", fixed: ["text={status}"], size: [23, 12.5],
    controls: { duration: control("Duration", 200, 3000, 50, 900, "ms") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(2100); },
    render: (v) => <Next list={lines} label="Next announcement">{([line, note]) => <div className="demo-board"><ScrambleText text={line} {...v} /><span>{note}</span></div>}</Next>,
  },
  "reorder-list": {
    tag: "ReorderList", fixed: ["items={tasks}", "onChange={save}"], size: [23, 18], easing: [0.25, 1.25, 0.4, 1],
    controls: { lift: control("Lift", 1, 1.2, 0.01, 1.05, "x"), tilt: control("Tilt", -10, 10, 1, -2, "deg") },
    auto: async (h) => { await h.drag("li:nth-child(1)", 0.4, 7.8, 1100); await h.wait(700); await h.drag("li:nth-child(4)", -0.4, -7.8, 1100); await h.wait(700); h.restart(); await h.wait(500); },
    render: (v) => <ReorderList items={tasks} {...v} />,
  },
  "swap-card": {
    tag: "SwapCard", fixed: ["tokens={[eth, usdc]}", "start={0.5}"], size: [25, 19],
    controls: { duration: control("Duration", 200, 1600, 20, 620, "ms"), swing: control("Swing", 0, 4, 0.1, 1.6, "em") },
    auto: async (h) => { await h.click(".swap-flip"); await h.wait(1600); await h.click(".swap-flip"); await h.wait(700); for (const n of ["1", "1.", "1.2", "1.25"]) { await h.type("[data-top] input", n, true); } await h.wait(1200); await h.type("[data-top] input", "0.5", true); await h.wait(900); },
    render: (v) => <SwapCard tokens={tokens} start={0.5} {...v} />,
  },
  "candle-chart": {
    tag: "CandleChart", fixed: ['label="ETH / USD"', "candles={candles}", "format={usd}"], size: [28, 23.5], easing: [0.3, 0.9, 0.2, 1],
    controls: { count: control("In view", 8, 30, 1, 18, ""), duration: control("Move", 100, 1600, 50, 600, "ms") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(800); await h.click(".demo-btn"); await h.wait(900); await h.hover(".candle-plot", [[0.9, 0.5], [0.25, 0.4], [0.6, 0.6]], 2600); await h.wait(700); },
    render: (v) => <Next list={Array.from({ length: 60 }, (_, i) => candles.slice(0, i + 31))} label="Next candle">{(seen) => <CandleChart label="ETH / USD" candles={seen} format={usd} {...v} />}</Next>,
  },
  "order-book": {
    tag: "OrderBook", fixed: ["asks={asks}", "bids={bids}", 'unit="ETH"', "format={usd}", "onPick={setPrice}"], size: [26, 26], easing: [0.3, 0.9, 0.2, 1],
    controls: { duration: control("Bars", 100, 1500, 50, 500, "ms"), flash: control("Flash", 0, 1, 0.05, 0.5, "") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(900); await h.click(".demo-btn"); await h.wait(900); for (const i of [1, 2, 4]) { await h.hover(`.book ul:last-child li:nth-child(${i}) button`, [[0.55, 0.5], [0.6, 0.5]], 500, true); } await h.wait(700); h.leave(".book ul:last-child li:nth-child(4) button"); await h.wait(500); },
    render: (v) => <Next list={books} label="New orders">{(now) => <OrderBook {...now} unit="ETH" format={usd} {...v} />}</Next>,
  },
  "allocation-ring": {
    tag: "AllocationRing", fixed: ['label="Portfolio"', "parts={parts}", "format={usd}"], size: [30, 21],
    controls: { thickness: control("Thickness", 4, 18, 1, 11, ""), gap: control("Gap", 0, 6, 0.2, 1.6, "%"), duration: control("Duration", 100, 1600, 50, 700, "ms") },
    auto: async (h) => { for (const i of [1, 2, 4]) { await h.hover(`.ring li:nth-child(${i}) button`, [[0.6, 0.5], [0.65, 0.5]], 750, true); } h.leave(".ring li:nth-child(4) button"); await h.click(".demo-btn"); await h.wait(1500); },
    render: (v) => <Next list={money} label="Rebalance">{(parts) => <AllocationRing label="Portfolio" parts={parts} format={usd} {...v} />}</Next>,
  },
  "slide-to-send": {
    tag: "SlideToSend", fixed: ["onSend={transfer}"], size: [24, 9], easing: [0.3, 1.35, 0.4, 1],
    controls: { threshold: control("Threshold", 50, 100, 1, 85, "%"), springBack: control("Spring back", 100, 1500, 20, 520, "ms") },
    auto: async (h) => { await h.drag(".send-thumb", 7, 0, 600); await h.wait(1000); await h.drag(".send-thumb", 17.5, 0, 1000); await h.wait(2000); h.restart(); await h.wait(700); },
    render: (v) => <SlideToSend {...v} />,
  },
  "amount-keypad": {
    tag: "AmountKeypad", fixed: ["balance={2480}", "onChange={setAmount}"], size: [21, 24.5], easing: [0.3, 1.7, 0.4, 1],
    controls: { drop: control("Drop", 0, 1.5, 0.05, 0.5, "em"), shake: control("Shake", 0, 1.5, 0.05, 0.5, "em") },
    auto: async (h) => { const key = (n: number) => h.click(`.keypad-keys button:nth-child(${n})`); for (const n of [1, 2, 5, 11]) await key(n); await h.wait(700); await key(11); await h.wait(1100); for (let i = 0; i < 5; i++) await key(12); await h.wait(500); },
    render: (v) => <AmountKeypad balance={2480} {...v} />,
  },
  "receipt-list": {
    tag: "ReceiptList", fixed: ["items={transactions}", "format={usd}"], size: [25, 23],
    controls: { duration: control("Print", 200, 2400, 50, 700, "ms"), steps: control("Stops", 1, 20, 1, 6, "") },
    auto: async (h) => { for (const i of [1, 3, 2, 2]) { await h.click(`.receipts li:nth-child(${i}) > button`); await h.wait(1500); } },
    render: (v) => <div style={{ height: "21em" }}><ReceiptList items={spent} format={usd2} {...v} /></div>,
  },
  "card-freeze": {
    tag: "CardFreeze", fixed: ['bank="Kaia"', 'name="Maya Putri"', 'digits="5210 07•• •••• 8846"', "onChange={setFrozen}"], size: [22, 18.5], easing: [0.4, 0.1, 0.2, 1],
    controls: { duration: control("Freeze", 200, 3000, 50, 1100, "ms"), blur: control("Blur", 0, 14, 1, 5, "px") },
    auto: async (h) => { await h.click(".freeze button"); await h.wait(2500); await h.click(".freeze button"); await h.wait(1500); },
    render: (v) => <CardFreeze bank="Kaia" name="Maya Putri" digits="5210 07•• •••• 8846" {...v} />,
  },
  "price-alert": {
    tag: "PriceAlert", fixed: ['label="Now"', "prices={prices}", "format={usd}", "onSet={saveAlert}"], size: [25, 19],
    controls: { snap: control("Snap", 1, 10, 1, 1, "$"), swing: control("Swing", 0, 50, 1, 22, "deg") },
    auto: async (h) => { await h.drag(".alert-line i", 0, 5.4, 1300); await h.wait(1300); await h.drag(".alert-line i", 0, -6.6, 1500); await h.wait(1400); await h.drag(".alert-line i", 0, 1.2, 500); await h.wait(1100); },
    render: (v) => <PriceAlert label="Now" prices={prices} format={usd} {...v} />,
  },
  "growth-planner": {
    tag: "GrowthPlanner", fixed: ["format={usd}"], size: [28, 24], easing: [0.3, 1.35, 0.4, 1],
    controls: { rate: control("Yearly return", 0, 12, 0.5, 6, "%"), years: control("Years", 3, 30, 1, 12, ""), stagger: control("Stagger", 0, 100, 5, 25, "ms") },
    auto: async (h) => { await h.slide("input", 800, 1300); await h.wait(700); for (const i of [11, 7, 3]) await h.hover(`.grow-bars > span:nth-child(${i})`, [[0.5, 0.8], [0.6, 0.8]], 350, true); h.leave(".grow-bars > span:nth-child(3)"); await h.slide("input", 125, 1100); await h.wait(700); await h.slide("input", 400, 700); await h.wait(900); },
    render: (v) => <GrowthPlanner format={usd} {...v} />,
  },
  "activity-heatmap": {
    tag: "HeatMap", fixed: ['label="Contributions, 18 weeks"', "days={days}", "name={dayName}"], size: [28, 18.5],
    controls: { bump: control("Bump", 0, 1, 0.05, 0.45, "x"), stagger: control("Stagger", 0, 80, 2, 22, "ms") },
    auto: async (h) => { await h.hover(".heat-days", [[0.1, 0.3], [0.45, 0.75], [0.7, 0.2], [0.92, 0.6]], 3200); await h.wait(400); await h.click(".demo-btn"); await h.wait(1500); },
    render: (v) => <Next list={years} label="Another person">{(days) => <HeatMap label="Contributions, 18 weeks" days={days} name={dayName} {...v} />}</Next>,
  },
  "compare-bars": {
    tag: "CompareBars", fixed: ['label="Revenue"', "bars={months}", "format={usd}"], size: [26, 21], easing: [0.3, 1.25, 0.4, 1],
    controls: { duration: control("Duration", 100, 1600, 20, 520, "ms"), stagger: control("Stagger", 0, 150, 5, 35, "ms") },
    auto: async (h) => { await h.click(".versus-head button"); await h.wait(1300); for (const i of [2, 4, 5]) await h.hover(`.versus li:nth-child(${i}) button`, [[0.5, 0.5], [0.6, 0.5]], 700, true); h.leave(".versus ul"); await h.wait(300); await h.click(".versus-head button"); await h.wait(1300); },
    render: (v) => <CompareBars label="Revenue" bars={months} format={usd} {...v} />,
  },
  gauge: {
    tag: "Gauge", fixed: ['label="Server load"', "value={load}", "format={percent}"], size: [21, 24], easing: [0.3, 1.5, 0.45, 1],
    controls: { ticks: control("Marks", 11, 81, 10, 41, ""), duration: control("Swing", 200, 2400, 50, 900, "ms"), swing: control("Overshoot", 1, 2.5, 0.1, 1.5, "") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(1900); },
    render: (v) => <Next list={[38, 72, 94, 16]} label="Check again">{(load) => <Gauge label="Server load" value={load} format={(n) => `${n}%`} {...v} />}</Next>,
  },
  funnel: {
    tag: "Funnel", fixed: ['label="Visit to paid"', "steps={steps}", "format={count}"], size: [28, 23], easing: [0.3, 1.1, 0.35, 1],
    controls: { duration: control("Duration", 100, 2000, 50, 700, "ms"), curve: control("Curve", 0, 1, 0.05, 0.6, "") },
    auto: async (h) => { for (const i of [2, 3, 4]) await h.hover(`.funnel li:nth-child(${i}) button`, [[0.5, 0.4], [0.6, 0.4]], 900, true); h.leave(".funnel ol"); await h.click(".demo-btn"); await h.wait(1500); },
    render: (v) => <Next list={visits} label="Next month">{(steps) => <Funnel label="Visit to paid" steps={steps} format={count} {...v} />}</Next>,
  },
  "live-pulse": {
    tag: "LivePulse", fixed: ['label="On the site now"', "beats={beats}"], size: [27, 16.5],
    controls: { count: control("In view", 10, 40, 1, 24, ""), duration: control("Pace", 300, 2500, 50, 1000, "ms") },
    render: (v) => <Live count={v.count} duration={v.duration} />,
  },
  "metric-grid": {
    tag: "MetricGrid", fixed: ["items={metrics}"], size: [29, 21], easing: [0.3, 1.15, 0.35, 1],
    controls: { grow: control("Grow", 1, 2, 0.1, 1.8, "x"), duration: control("Duration", 100, 1600, 20, 520, "ms") },
    auto: async (h) => { for (const i of [1, 4, 2, 2]) { await h.click(`.metrics button:nth-child(${i})`); await h.wait(1500); } },
    render: (v) => <MetricGrid items={metrics} {...v} />,
  },
  "date-range": {
    tag: "DateRange", fixed: ["month={new Date()}", "onChange={setRange}"], size: [23, 26], easing: [0.2, 0.9, 0.3, 1],
    controls: { duration: control("Follow", 0, 1000, 20, 260, "ms"), round: control("Round", 0, 1.2, 0.1, 1.2, "em") },
    auto: async (h) => { await h.drag(".dates-days button:nth-of-type(8)", 8.2, 2.4, 1100); await h.wait(1200); await h.drag(".dates-days button:nth-of-type(19)", 2.8, 2.4, 900); await h.wait(1300); await h.click(".dates-head button:last-child"); await h.wait(1300); await h.click(".dates-head button:first-child"); await h.wait(700); },
    render: (v) => <DateRange month={new Date(Date.UTC(2027, 1, 1))} {...v} />,
  },
  "data-table": {
    tag: "DataTable", fixed: ['label="Customers"', "columns={columns}", "rows={rows}", "actions={(ids) => <button>Email</button>}"], size: [31, 20.5], easing: [0.3, 1.1, 0.35, 1],
    controls: { duration: control("Duration", 100, 1500, 20, 460, "ms"), stagger: control("Stagger", 0, 120, 2, 22, "ms") },
    auto: async (h) => { await h.click(".table th:nth-child(4) button"); await h.wait(1300); await h.click(".table tbody tr:nth-child(1) input"); await h.click(".table tbody tr:nth-child(2) input"); await h.wait(1300); await h.click(".table-bar button:last-child"); await h.wait(500); await h.click(".table th:nth-child(2) button"); await h.wait(1300); },
    render: (v) => <DataTable label="Customers" rows={customers} columns={[{ key: "name", label: "Customer" }, { key: "state", label: "Status", show: (s) => <span className="demo-tag" style={{ background: moods[s] }}>{s}</span> }, { key: "spend", label: "Spend", end: true, show: (n) => usd(+n) }]} actions={() => <button type="button">Email</button>} {...v} />,
  },
  "filter-tokens": {
    tag: "FilterTokens", fixed: ["fields={fields}", "onChange={setFilters}"], size: [27, 14.5], easing: [0.3, 1.4, 0.4, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 320, "ms"), bounce: control("Bounce", 1, 3, 0.1, 1.4, "") },
    auto: async (h) => { await h.click(".tokens-add"); await h.wait(700); await h.click(".tokens-menu button:nth-child(1)"); await h.wait(700); await h.click(".tokens-one:nth-child(1) button:first-child"); await h.wait(700); await h.click(".tokens-add"); await h.wait(600); await h.click(".tokens-menu button:nth-child(1)"); await h.wait(1000); await h.click(".tokens-one:nth-child(1) button:last-child"); await h.wait(1000); h.restart(); await h.wait(500); },
    render: (v) => <div style={{ width: "26em", height: "13em" }}><FilterTokens fields={{ Status: ["Active", "Trial", "Paused"], Plan: ["Team", "Business", "Starter"], Country: ["Indonesia", "Japan", "Kenya"] }} value={{ Status: "Active" }} {...v} /></div>,
  },
  "side-nav": {
    tag: "SideNav", fixed: ['label="Main"', "items={pages}", "onSelect={open}"], size: [18, 21.5], easing: [0.3, 1.15, 0.35, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 380, "ms"), wide: control("Width", 12, 18, 0.5, 15, "em") },
    auto: async (h) => { await h.click(".side-nav li:nth-child(3) button"); await h.wait(800); await h.click(".side-nav-fold"); await h.wait(1000); await h.click(".side-nav li:nth-child(4) button"); await h.wait(800); await h.click(".side-nav-fold"); await h.wait(900); await h.click(".side-nav li:nth-child(1) button"); await h.wait(900); },
    render: (v) => <SideNav label="Demo" items={pages} {...v} />,
  },
  "plan-picker": {
    tag: "PlanPicker", fixed: ["plans={plans}", "onChoose={checkout}"], size: [25, 25], easing: [0.3, 1.25, 0.4, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 420, "ms"), bounce: control("Bounce", 1, 2.5, 0.05, 1.25, "") },
    auto: async (h) => { await h.click(".plans-term button:last-child"); await h.wait(1300); await h.click(".plans label:nth-child(3) input"); await h.wait(1100); await h.click(".plans-term button:first-child"); await h.wait(1200); await h.click(".plans label:nth-child(2) input"); await h.wait(1000); },
    render: (v) => <PlanPicker plans={plans} {...v} />,
  },
  "setup-list": {
    tag: "SetupList", fixed: ['title="Get started"', "steps={steps}", "onDone={save}"], size: [25, 24], easing: [0.3, 1.05, 0.35, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 420, "ms"), pause: control("Pause", 0, 1500, 50, 350, "ms") },
    auto: async (h) => { for (const i of [1, 2, 3]) { await h.click(`.setup li:nth-child(${i}) > div button`); await h.wait(1500); } await h.wait(900); h.restart(); await h.wait(700); },
    render: (v) => <div style={{ height: "22em" }}><SetupList title="Get started" steps={setup} {...v} /></div>,
  },
  "command-menu": {
    tag: "CommandMenu", fixed: ["items={commands}", "onRun={run}"], size: [27, 21.5], easing: [0.2, 1.1, 0.3, 1],
    controls: { rows: control("Rows", 2, 5, 1, 5, ""), duration: control("Duration", 0, 800, 20, 220, "ms") },
    auto: async (h) => { for (const i of [2, 4, 3]) await h.hover(`.palette li:nth-child(${i})`, [[0.4, 0.5], [0.45, 0.5]], 450, true); await h.type(".palette input", "in"); await h.wait(1400); await h.type(".palette input", "", true); await h.wait(900); },
    render: (v) => <div style={{ height: "19.5em" }}><CommandMenu items={commands} {...v} /></div>,
  },
  "seat-stepper": {
    tag: "SeatStepper", fixed: ["price={12}", "onChange={setSeats}"], size: [23, 18], easing: [0.3, 1.8, 0.4, 1],
    controls: { faces: control("Faces", 2, 6, 1, 6, ""), bounce: control("Bounce", 1, 3, 0.1, 1.8, "") },
    auto: async (h) => { for (let i = 0; i < 5; i++) { await h.click(".seats-step button:last-child"); await h.wait(180); } await h.wait(900); for (let i = 0; i < 5; i++) { await h.click(".seats-step button:first-child"); await h.wait(120); } await h.wait(900); },
    render: (v) => <SeatStepper price={12} {...v} />,
  },
  "invite-field": {
    tag: "InviteField", fixed: ["onInvite={send}"], size: [26, 15], easing: [0.3, 1.6, 0.4, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 380, "ms"), shake: control("Shake", 0, 1.5, 0.05, 0.5, "em") },
    auto: async (h) => { for (const text of ["maya@", "maya@oma.co", "maya@oma.co "]) { await h.type(".invite input", text, true); await h.wait(300); } await h.type(".invite input", "bimo@oma.co ", true); await h.wait(700); await h.type(".invite input", "laras ", true); await h.wait(1300); await h.type(".invite input", "laras@oma.co ", true); await h.wait(800); await h.click(".invite-send"); await h.wait(2200); },
    render: (v) => <InviteField {...v} />,
  },
  "api-key": {
    tag: "ApiKey", fixed: ['name="Live key"', "value={key}"], size: [29, 9.5], easing: [0.3, 1.2, 0.4, 1],
    controls: { stagger: control("Stagger", 0, 80, 2, 18, "ms"), stay: control("Readable for", 1000, 15000, 500, 5000, "ms") },
    auto: async (h) => { await h.click(".key-head button:nth-child(2)"); await h.wait(1500); await h.click(".key-head button:nth-child(3)"); await h.wait(5200); },
    // Not a real key. The self-playing version leaves your clipboard alone.
    render: (v, auto) => <ApiKey name="Live key" value="demo_live_4fQ9xT2mLr7VbK1s" open={10} copy={auto ? () => {} : undefined} {...v} />,
  },
  "usage-meter": {
    tag: "UsageMeter", fixed: ['label="Storage"', "parts={parts}", "limit={100}", "format={gb}"], size: [26, 24], easing: [0.3, 1.1, 0.35, 1],
    controls: { warn: control("Warn at", 40, 100, 5, 80, "%"), duration: control("Fill", 100, 2000, 50, 700, "ms") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(1900); },
    render: (v) => <div style={{ display: "grid", alignContent: "center", height: "22em" }}><Next list={storage} label="Next month">{(row) => <UsageMeter label="Storage" parts={row} limit={100} format={(n) => `${n} GB`} {...v}><button type="button">Upgrade</button></UsageMeter>}</Next></div>,
  },
  "save-bar": {
    tag: "SaveBar", fixed: ["changes={changes}", "nudge={triedToLeave}", "onSave={save}", "onReset={reset}"], size: [25, 19.5], easing: [0.3, 1.3, 0.4, 1],
    controls: { shake: control("Shake", 0, 2, 0.1, 0.7, "em"), stay: control("Stay", 400, 4000, 100, 1400, "ms") },
    auto: async (h) => { await h.click(".demo-settings label:nth-of-type(2) input"); await h.wait(900); await h.click(".demo-settings label:nth-of-type(3) input"); await h.wait(800); await h.click(".demo-settings > button"); await h.wait(1200); await h.click(".save-actions button:last-child"); await h.wait(3600); },
    render: (v) => <Settings shake={v.shake} stay={v.stay} />,
  },
  "workspace-switcher": {
    tag: "WorkspaceSwitcher", fixed: ["items={workspaces}", "onSwitch={open}"], size: [21, 20], easing: [0.3, 1.2, 0.4, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 380, "ms"), bounce: control("Bounce", 1, 2.5, 0.1, 1.2, "") },
    auto: async (h) => { for (const i of [2, 3, 1]) { await h.click(".spaces-now"); await h.wait(700); await h.click(`.spaces li:nth-child(${i}) button`); await h.wait(1200); } },
    render: (v) => <div style={{ height: "17em" }}><WorkspaceSwitcher items={spaces} {...v} /></div>,
  },
  "upload-list": {
    tag: "UploadList", fixed: ["files={files}", "onRetry={retry}", "onRemove={remove}"], size: [26, 24],
    controls: { glide: control("Glide", 0, 1500, 50, 450, "ms"), stagger: control("Stagger", 0, 300, 10, 70, "ms") },
    auto: async (h) => { await h.wait(3400); await h.click(".upload li:nth-child(2) button"); await h.wait(4200); await h.click(".demo-btn"); },
    render: (v) => <Uploads glide={v.glide} stagger={v.stagger} />,
  },
  "loot-chest": {
    tag: "LootChest", fixed: ['closed="/chest-closed.webp"', 'opened="/chest-open.webp"', "rewards={rewards}", "onOpen={give}"], size: [22, 24], easing: [0.25, 1.35, 0.4, 1],
    controls: { tension: control("Tension", 100, 2500, 50, 900, "ms"), rise: control("Rise", 5, 12, 0.5, 10, "em") },
    auto: async (h) => { await h.click(".loot"); await h.wait(3600); await h.click(".loot"); await h.wait(1000); },
    render: (v) => <LootChest closed={art("chest-closed")} opened={art("chest-open")} rewards={loot} {...v} />,
  },
  "health-bar": {
    tag: "HealthBar", fixed: ['name="Bram"', "value={health}", 'image="/knight.webp"'], size: [27, 15], easing: [0.5, 0, 0.2, 1],
    controls: { trail: control("Trail waits", 0, 1500, 50, 450, "ms"), shake: control("Shake", 0, 2, 0.1, 0.7, "em") },
    auto: async (h) => { for (let i = 0; i < 3; i++) { await h.click(".demo-btn"); await h.wait(1100); } await h.wait(600); await h.click(".demo-btn + .demo-btn"); await h.wait(1200); await h.click(".demo-btn + .demo-btn"); await h.wait(1500); },
    render: (v) => <Fight trail={v.trail} shake={v.shake} />,
  },
  "ability-bar": {
    tag: "AbilityBar", fixed: ['label="Abilities"', "items={abilities}", "onUse={cast}"], size: [25, 9.5], easing: [0.3, 1.5, 0.4, 1],
    controls: { pace: control("Pace", 0.5, 4, 0.1, 1, "x"), pop: control("Pop", 1, 1.6, 0.05, 1.2, "x") },
    auto: async (h) => { for (const i of [1, 4, 2]) { await h.click(`.skills button:nth-child(${i})`); await h.wait(350); } await h.click(".skills button:nth-child(4)"); await h.wait(900); await h.click(".skills button:nth-child(1)"); await h.wait(500); await h.click(".skills button:nth-child(3)"); await h.wait(3200); },
    render: (v) => <AbilityBar label="Abilities" items={abilities} {...v} />,
  },
  "inventory-grid": {
    tag: "InventoryGrid", fixed: ['label="Backpack"', "items={items}", "onChange={save}"], size: [23, 24], easing: [0.25, 1.25, 0.4, 1],
    controls: { lift: control("Lift", 1, 1.6, 0.05, 1.25, "x"), duration: control("Settle", 0, 1200, 20, 380, "ms") },
    auto: async (h) => { await h.drag('.bag [aria-label="Tidebreaker"]', 10, 5, 900); await h.wait(900); await h.drag('.bag [aria-label="Heart of Oma"]', -5, 5, 700); await h.wait(900); await h.drag('.bag [aria-label="Night bottle"]', 5, 0, 600); await h.wait(1000); h.restart(); await h.wait(600); },
    render: (v) => <InventoryGrid label="Backpack" items={bag} {...v} />,
  },
  "level-bar": {
    tag: "LevelBar", fixed: ["xp={xp}", "onLevel={celebrate}"], size: [26, 15], easing: [0.35, 0.7, 0.25, 1],
    controls: { duration: control("Fill", 100, 2500, 50, 700, "ms"), pieces: control("Pieces", 0, 40, 1, 16, "") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(2300); },
    render: (v) => <Next list={[380]} label="Finish a quest">{(gain, i) => <LevelBar xp={6420 + i * gain} {...v} />}</Next>,
  },
  joystick: {
    tag: "Joystick", fixed: ['label="Move"', "onMove={walk}"], size: [28, 19], easing: [0.3, 2.2, 0.4, 1],
    controls: { reach: control("Reach", 1, 3.5, 0.1, 2.4, "em"), springBack: control("Spring back", 0, 1500, 20, 420, "ms") },
    auto: async (h) => { await h.drag(".stick", -2.2, 0.9, 1000); await h.wait(700); await h.drag(".stick", 2.4, 0.8, 1100); await h.wait(700); await h.drag(".stick", 0.3, -2.4, 900); await h.wait(900); },
    render: (v) => <Meadow reach={v.reach} springBack={v.springBack} />,
  },
  "prize-wheel": {
    tag: "PrizeWheel", fixed: ["prizes={prizes}", "draw={pickOnServer}", "onWin={give}"], size: [21, 25], easing: [0.12, 0.72, 0.08, 1],
    controls: { turns: control("Turns", 1, 12, 1, 5, ""), duration: control("Duration", 800, 9000, 100, 4200, "ms") },
    auto: async (h) => { await h.click(".wheel button"); await h.wait(6200); },
    render: (v) => <PrizeWheel prizes={wins} {...v} />,
  },
  "card-hand": {
    tag: "CardHand", fixed: ["cards={cards}", "onPlay={play}"], size: [31, 25], easing: [0.25, 1.2, 0.4, 1],
    controls: { fan: control("Fan", 0, 14, 0.5, 8, "deg"), lift: control("Lift", 0, 5, 0.1, 2.6, "em") },
    auto: async (h) => { for (const i of [2, 3, 5]) await h.hover(`.hand > button:nth-of-type(${i})`, [[0.5, 0.4], [0.55, 0.45]], 450); await h.drag(".hand > button:nth-of-type(3)", 0, -9, 700); await h.wait(900); await h.click(".hand > button:nth-of-type(1)"); await h.wait(700); await h.click(".hand > button:nth-of-type(4)"); await h.wait(1300); h.restart(); await h.wait(500); },
    render: (v) => <CardHand cards={deck} {...v} />,
  },
  "hero-select": {
    tag: "HeroSelect", fixed: ['label="Choose your hero"', "heroes={heroes}", "onSelect={setHero}"], size: [31, 21], easing: [0.3, 1.15, 0.4, 1],
    controls: { duration: control("Duration", 100, 1500, 20, 520, "ms"), stagger: control("Stagger", 0, 250, 5, 60, "ms") },
    auto: async (h) => { for (const i of [2, 3, 1]) { await h.click(`.heroes-pick label:nth-child(${i}) input`); await h.wait(1600); } },
    render: (v) => <HeroSelect label="Choose your hero" heroes={party} {...v} />,
  },
  "combo-counter": {
    tag: "ComboCounter", fixed: ["hits={hits}", "onEnd={addScore}"], size: [22, 18], easing: [0.2, 1.4, 0.4, 1],
    controls: { time: control("Time to hit", 500, 4000, 100, 1400, "ms"), kick: control("Kick", 1, 2.5, 0.1, 1.5, "x") },
    auto: async (h) => { for (let i = 0; i < 10; i++) await h.click(".demo-target"); await h.wait(2800); },
    render: (v) => <Practice time={v.time} kick={v.kick} />,
  },
  "prompt-box": {
    tag: "PromptBox", fixed: ["ideas={ideas}", "busy={isWriting}", "onSend={ask}", "onStop={stop}"], size: [29, 16], easing: [0.3, 1.2, 0.4, 1],
    controls: { duration: control("Duration", 100, 1200, 20, 280, "ms"), rows: control("Lines", 1, 6, 1, 5, "") },
    auto: async (h) => { await h.click(".talk-ideas button:nth-child(3)"); await h.wait(900); await h.click(".talk-send"); await h.wait(3200); await h.type(".talk textarea", "What is a good name"); await h.type(".talk textarea", "What is a good name for a café that only opens when it rains?", true); await h.wait(1100); await h.click(".talk-send"); await h.wait(1200); await h.click(".talk-send"); await h.wait(1000); },
    render: (v) => <div style={{ height: "14em", display: "grid", alignContent: "center" }}><Asking duration={v.duration} rows={v.rows} /></div>,
  },
  "thinking-steps": {
    tag: "ThinkingSteps", fixed: ["steps={steps}", "at={current}", "seconds={6}"], size: [27, 24], easing: [0.3, 1.05, 0.35, 1],
    controls: { duration: control("Duration", 100, 1500, 20, 420, "ms"), sweep: control("Light", 600, 4000, 100, 1700, "ms") },
    auto: async (h) => { await h.wait(7200); await h.click(".think > button"); await h.wait(1800); await h.click(".demo-btn"); },
    render: (v) => <Thinking duration={v.duration} sweep={v.sweep} />,
  },
  "voice-orb": {
    tag: "VoiceOrb", fixed: ["state={state}", "level={volume}", "onPress={next}"], size: [20, 21.5],
    controls: { bars: control("Bars", 12, 96, 4, 48, ""), reach: control("Reach", 1, 4, 0.1, 3, "em") },
    auto: async (h) => { await h.click(".orb button"); await h.wait(9600); },
    render: (v) => <Voice bars={v.bars} reach={v.reach} />,
  },
  "agent-timeline": {
    tag: "AgentTimeline", fixed: ['label="Weekend trip"', "calls={calls}", "now={seconds}"], size: [31, 28],
    controls: { glide: control("Update", 50, 1000, 50, 100, "ms"), gap: control("Gap", 0, 1.2, 0.1, 0.5, "em") },
    auto: async (h) => { await h.wait(6600); for (const i of [2, 3]) { await h.click(`.lanes li:nth-child(${i}) button`); await h.wait(1100); } await h.click(".demo-btn"); },
    render: (v) => <Agent glide={v.glide} gap={v.gap} />,
  },
  "edit-review": {
    tag: "EditReview", fixed: ["parts={draft}", "onDone={save}"], size: [29, 19], easing: [0.3, 1, 0.35, 1],
    controls: { duration: control("Close up", 100, 1500, 20, 380, "ms"), pause: control("Pause", 0, 1500, 50, 300, "ms") },
    auto: async (h) => { await h.wait(500); for (const i of [3, 3, 2, 3]) { await h.click(`.edits-bar > :nth-child(${i})`); await h.wait(1100); } await h.wait(900); await h.click(".edits-bar > :last-child"); await h.wait(900); },
    render: (v) => <EditReview parts={draft} {...v} />,
  },
  "context-meter": {
    tag: "ContextMeter", fixed: ['label="Context"', "parts={parts}", "limit={200}", "format={tokens}"], size: [29, 23], easing: [0.3, 2, 0.4, 1],
    controls: { cells: control("Squares", 40, 160, 20, 120, ""), stagger: control("Stagger", 0, 40, 1, 6, "ms") },
    auto: async (h) => { await h.click(".demo-btn"); await h.wait(1500); await h.click(".demo-btn"); await h.wait(1500); for (const i of [2, 3]) await h.hover(`.ctx li:nth-child(${i}) button`, [[0.5, 0.5], [0.6, 0.5]], 700, true); h.leave(".ctx ul"); await h.click(".demo-btn"); await h.wait(2000); await h.click(".demo-btn"); await h.wait(1200); },
    render: (v) => <Next list={windows} label="Keep talking">{(parts) => <ContextMeter label="Context" parts={parts} limit={160} format={(n) => `${n}k`} {...v} />}</Next>,
  },
  "image-reveal": {
    tag: "ImageReveal", fixed: ["src={partial}", 'alt="A rooftop bar at dusk"', "progress={progress}"], size: [26, 24], easing: [0.3, 1.1, 0.4, 1],
    controls: { columns: control("Squares", 4, 20, 4, 12, ""), blur: control("Blur", 0, 40, 1, 18, "px") },
    auto: async (h) => { await h.wait(6000); await h.click(".demo-btn"); },
    render: (v) => <Painting columns={v.columns} blur={v.blur} />,
  },
  "approval-card": {
    tag: "ApprovalCard", fixed: ['question="Can I run this command?"', 'detail="git push origin main"', "onAnswer={reply}"], size: [28, 18.5], easing: [0.3, 1.6, 0.4, 1],
    controls: { wait: control("Refuse after", 3, 60, 1, 20, "s"), duration: control("Duration", 100, 1500, 20, 460, "ms") },
    auto: async (h) => { await h.wait(900); await h.click(".permit-actions button:last-child"); await h.wait(2300); h.restart(); await h.wait(900); await h.click(".permit-actions button:first-child"); await h.wait(2300); h.restart(); await h.wait(500); },
    render: (v) => <div style={{ display: "grid", alignContent: "center", height: "16.5em" }}><ApprovalCard question="Can I run this command?" detail="git push origin main" note="Everyone on the team will see the result." {...v} /></div>,
  },
  "cited-answer": {
    tag: "CitedAnswer", fixed: ["parts={answer}", "sources={sources}"], size: [29, 22.5], easing: [0.4, 0, 0.2, 1],
    controls: { sweep: control("Marker", 0, 2000, 50, 600, "ms"), duration: control("Arrow", 100, 1500, 20, 420, "ms") },
    auto: async (h) => { for (const i of [4, 6, 2]) { await h.click(`.cite p > span:nth-child(${i}) button`); await h.wait(2000); } },
    render: (v) => <CitedAnswer parts={cited} sources={pagesRead} {...v} />,
  },
  "word-odds": {
    tag: "WordOdds", fixed: ["words={words}", "onPick={rewriteFrom}"], size: [29, 21], easing: [0.3, 1.35, 0.4, 1],
    controls: { below: control("Mark below", 0, 100, 5, 60, "%"), duration: control("Duration", 100, 1200, 20, 380, "ms") },
    auto: async (h) => { await h.click(".odds p > span:nth-child(7) button"); await h.wait(1200); await h.click(".odds li:nth-child(2) button"); await h.wait(1200); await h.click(".odds p > span:nth-child(5) button"); await h.wait(1200); await h.click(".odds li:nth-child(3) button"); await h.wait(1500); h.restart(); await h.wait(500); },
    render: (v) => <div style={{ height: "19em" }}><WordOdds words={guesses} {...v} /></div>,
  },
  "bot-companion": {
    tag: "BotCompanion", fixed: ['name="Pip"', "poses={poses}", "mood={mood}", "says={answer}", "onPoke={cheer}"], size: [31, 21], easing: [0.3, 1.3, 0.4, 1],
    controls: { pace: control("Words", 40, 400, 10, 130, "ms"), bounce: control("Bounce", 0, 0.4, 0.02, 0.14, "") },
    auto: async (h) => { await h.wait(1800); await h.click(".demo-moods button:nth-child(1)"); await h.wait(5200); await h.click(".pal > button"); await h.wait(2300); await h.click(".demo-moods button:nth-child(3)"); await h.wait(2800); await h.click(".demo-moods button:nth-child(4)"); await h.wait(3000); await h.click(".pal > button"); },
    render: (v) => <Pal pace={v.pace} bounce={v.bounce} />,
  },
  "dot-buddy": {
    tag: "DotBuddy", fixed: ["mood={mood}", "onPoke={cheer}"], size: [25, 19], easing: [0.3, 2.4, 0.4, 1],
    controls: { look: control("Look", 0, 1.6, 0.1, 0.9, "em"), squish: control("Squish", 0, 0.5, 0.05, 0.25, "") },
    auto: async (h) => { await h.hover(".buddy", [[-0.5, 0.2], [0.5, -0.3], [1.5, 0.2], [1.2, 1.1], [0.5, 0.6]], 2600); await h.click(".buddy"); await h.wait(1700); for (const i of [2, 3, 5, 1]) { await h.click(`.demo-moods button:nth-child(${i})`); await h.wait(1900); } },
    render: (v) => <Buddy look={v.look} squish={v.squish} />,
  },
  "chat-launcher": {
    tag: "ChatLauncher", fixed: ['name="Pip"', "poses={poses}", 'greeting="Hi, I am Pip."', "replies={replies}", "onAsk={ask}"], size: [24, 33], easing: [0.25, 1.25, 0.4, 1],
    controls: { peek: control("Peek", 4, 9, 0.1, 8, "em"), delay: control("Thinks for", 200, 4000, 100, 1300, "ms") },
    auto: async (h) => { await h.hover(".helper-corner button", [[0.4, 0.4], [0.6, 0.5]], 700, true); await h.click(".helper-corner button"); await h.wait(1500); await h.click(".helper-asks button:nth-child(1)"); await h.wait(3000); await h.click(".helper-asks button:nth-child(2)"); await h.wait(3000); await h.click(".helper-corner button"); await h.wait(700); h.restart(); await h.wait(200); },
    render: (v) => <ChatLauncher name="Pip" poses={poses} greeting="Hi, I am Pip. What can I do for you?" replies={[{ ask: "Where is my order?", answer: "On a bike, eight minutes away." }, { ask: "Can I change it?", answer: "Until it leaves the kitchen, yes." }]} {...v} />,
  },
};
