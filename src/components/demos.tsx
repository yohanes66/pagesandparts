import { useState, type CSSProperties, type ReactNode } from "react";
import { Accordion } from "../parts/accordion";
import { AllocationRing } from "../parts/allocation-ring";
import { AmountKeypad } from "../parts/amount-keypad";
import { BeforeAfter } from "../parts/before-after";
import { CandleChart, type Candle } from "../parts/candle-chart";
import { CardCarousel } from "../parts/card-carousel";
import { CardFreeze } from "../parts/card-freeze";
import { CopyButton } from "../parts/copy-button";
import { Dock } from "../parts/dock";
import { ElasticSlider } from "../parts/elastic-slider";
import { ElasticTabs } from "../parts/elastic-tabs";
import { ExpandGallery } from "../parts/expand-gallery";
import { GrowthPlanner } from "../parts/growth-planner";
import { HoldButton } from "../parts/hold-button";
import { LikeButton } from "../parts/like-button";
import { OrderBook } from "../parts/order-book";
import { PinInput } from "../parts/pin-input";
import { PriceAlert } from "../parts/price-alert";
import { Ranking } from "../parts/ranking";
import { ReceiptList } from "../parts/receipt-list";
import { ReorderList } from "../parts/reorder-list";
import { RollingNumber } from "../parts/rolling-number";
import { ScrambleText } from "../parts/scramble-text";
import { SlideToSend } from "../parts/slide-to-send";
import { SourceTrace } from "../parts/source-trace";
import { SparkLine } from "../parts/spark-line";
import { StatusPill } from "../parts/status-pill";
import { StreamText } from "../parts/stream-text";
import { SwapCard } from "../parts/swap-card";
import { SwipeDeck } from "../parts/swipe-deck";
import { ThemeSwitch } from "../parts/theme-switch";
import { TiltCard } from "../parts/tilt-card";
import { ToastStack } from "../parts/toast-stack";
import type { Hands } from "./Demo";
import lobbyAfter from "../assets/lobby-after.webp";
import lobbyBefore from "../assets/lobby-before.webp";
import eth from "../assets/logos/eth.svg";
import usdc from "../assets/logos/usdc.svg";
import cardFoil from "../assets/textures/card-cobalt-a-foil.webp";
import cardSurface from "../assets/textures/card-cobalt-a.webp";

const photos = import.meta.glob<{ src: string }>("../assets/photos/*.webp", { eager: true, import: "default" });
const photo = (name: string) => photos[`../assets/photos/${name}.webp`].src;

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
  auto?: (h: Hands) => Promise<void>;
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

/** To make a part tunable, list its number props in `controls`. The sliders and the copied code both come from that. */
export const demos: Record<string, Demo> = {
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
};
