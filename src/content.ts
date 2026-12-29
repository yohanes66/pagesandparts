// The one file to edit when you add a template or a component.

export const site = {
  name: "Pages & Parts",
  description: "Free landing page templates and interface components. Try them, copy them, use them.",
  // Repo that holds the templates.
  templates: "yohanes66/templatevibecode",
  // Repo that will hold this site. The component install commands read registry.json from it.
  components: "yohanes66/pagesandparts",
  portfolio: "https://yohanesnick.site/",
  // TODO: add your own page name after the slash.
  coffee: "https://saweria.co/",
};

/** Files in src/assets/backdrops. The part before the dash is the colour shown while the picture loads. */
export type Backdrop =
  | "lilac-arches" | "lilac-ribbon" | "sun-rays" | "sun-weave" | "coral-terrazzo" | "coral-waves"
  | "mint-leaf" | "mint-topo" | "pink-petals" | "sky-clouds" | "sky-steps" | "ink-orbits";

type Base = {
  slug: string;
  name: string;
  /** What it is for: Finance, SaaS, Store. A part of a template is also found under the topic of that template. */
  topic?: string;
  description: string;
  backdrop: Backdrop;
  /** Tile height in the feed at full size, in px. Keep it even. */
  height: number;
  added: string;
};
export type Template = Base & {
  kind: "template";
  topic: string;
  demo: string;
  folder: string;
  stack: string;
  /** Each one needs assets/sections/<slug>-<section>.webp and a time in films.json. */
  sections: [file: string, label: string][];
  parts?: [slug: string, where: string][];
};
export type Component = Base & {
  kind: "component";
  /** What it is. One of these per component, they are the chips above the feed. */
  type: "Charts & numbers" | "Inputs" | "Cards" | "Buttons" | "Lists" | "Navigation" | "Media" | "Feedback" | "Text";
  /** File name in src/parts, without the extension. */
  file: string;
  prompt: string;
  /** How it works: one line on the motion, one on the input. */
  motion: string;
  input: string;
  from?: string;
};
export type Item = Template | Component;

const template = (t: Omit<Template, "kind" | "added">): Template => ({ kind: "template", added: "2026-12-29", ...t });
const component = (c: Omit<Component, "kind" | "added">): Component => ({ kind: "component", added: "2026-12-29", ...c });
/** Feed order, newest first. */
export const items: Item[] = [
  template({
    slug: "scalar", name: "Scalar", topic: "SaaS", backdrop: "lilac-ribbon", height: 290,
    description: "A landing page for an AI visibility tool. The hero is a simulator you can use, and there is a full dashboard behind it.",
    demo: "https://yohanesnickscalar.vercel.app", folder: "scalar-ai", stack: "TanStack Start, React 19",
    sections: [["hero", "Hero"], ["problem", "Problem"], ["features", "Features"], ["case-study", "Case study"], ["pricing", "Pricing"], ["reviews", "Reviews"], ["cta", "Call to action"], ["footer", "Footer"]],
    parts: [["stream-text", "The answer in the hero"], ["source-trace", "Which source said it"], ["ranking", "Share of voice"], ["rolling-number", "Visibility score"]],
  }),
  component({
    slug: "swap-card", name: "Swap card", type: "Inputs", topic: "Finance", backdrop: "sky-steps", height: 290, file: "swap-card",
    description: "Two tokens trade places. They swing past each other, and what you got becomes what you pay.",
    motion: "The amounts travel with their token, so nothing is recalculated in front of you.",
    input: "Type an amount, or flip with the button",
    prompt: "Build a React token swap card with two sides, pay and get. Store only the amount that was typed and derive the other one from the prices. A round button in the middle swaps the sides: both boxes slide to the other place, one arcs over the other, and the button turns half a circle.",
  }),
  component({
    slug: "swipe-deck", name: "Swipe deck", type: "Cards", backdrop: "coral-terrazzo", height: 390, file: "swipe-deck", from: "Mira, chapter one",
    description: "A pile of cards you throw left or right. A quick flick is enough, and there are buttons if you would rather not drag.",
    motion: "The cards behind start moving up the moment the top one leaves, so the pile never looks empty.",
    input: "Drag, flick, or use the two buttons",
    prompt: "Build a React swipe deck. Show three stacked cards. Dragging the top one moves and rotates it, a stamp fades in, and letting go past a threshold (distance plus speed) throws it out while the cards behind move up. Add Skip and Keep buttons that do the same.",
  }),
  component({
    slug: "rolling-number", name: "Rolling number", type: "Charts & numbers", backdrop: "mint-topo", height: 260, file: "rolling-number", from: "Scalar, visibility score",
    description: "Digits roll to their new value like an old counter, and overshoot a little before they settle.",
    motion: "Columns start one after another from the left, with a small overshoot at the end.",
    input: "Screen readers get the plain number",
    prompt: "Build a React rolling number. Render every digit as a column of 0 to 9 and move the column with translate. Key the columns from the right so the cents stay the cents when the number grows. Mask the top and bottom so digits fade in and out.",
  }),
  component({
    slug: "candle-chart", name: "Candle chart", type: "Charts & numbers", topic: "Finance", backdrop: "ink-orbits", height: 340, file: "candle-chart",
    description: "A price chart that moves along with every new candle and rescales as it goes. Point at one to read it.",
    motion: "Candles are plain elements with a stable key, so old ones slide while the new one grows in.",
    input: "Pointer, touch or arrow keys",
    prompt: "Build a React candlestick chart from an array of open, high, low, close. Show the last N candles and position them with percentages so a new candle makes the others slide left while the scale eases. Hovering or using the arrow keys picks a candle, dims the rest and shows its four prices.",
  }),
  component({
    slug: "before-after", name: "Before and after", type: "Media", backdrop: "sky-steps", height: 270, file: "before-after", from: "Sorrel, hero",
    description: "Drag to compare two photos. It is a normal range input under the hood, so touch and arrow keys just work.",
    motion: "Only clip-path and the handle move, so the photos never shift.",
    input: "Drag, arrow keys, Home and End",
    prompt: "Build a React before/after photo slider. Stack two photos and clip the top one with clip-path, driven by a CSS variable. Put a transparent native range input over the photo so mouse, touch and keyboard work without extra code.",
  }),
  template({
    slug: "mira", name: "Mira", topic: "Mobile app", backdrop: "pink-petals", height: 340,
    description: "A landing page for an AI dating coach. Visitors can chat, swipe and plan a date before they sign up.",
    demo: "https://yohanesnickmiradating.vercel.app", folder: "mira-dating", stack: "React 19, Vite, GSAP",
    sections: [["hero", "Hero"], ["chapters", "Four chapters"], ["statement", "Statement"], ["privacy", "Privacy"], ["stories", "Stories"], ["cta", "Call to action"]],
    parts: [["swipe-deck", "Chapter one"], ["elastic-slider", "Tone, in the hero chat"]],
  }),
  component({
    slug: "allocation-ring", name: "Allocation ring", type: "Charts & numbers", topic: "Finance", backdrop: "lilac-arches", height: 300, file: "allocation-ring",
    description: "Where the money is. Point at a slice and it swells while the middle tells you its share.",
    motion: "Every slice is one circle with a dash. Rebalancing only changes the dash, so the slices push each other round.",
    input: "Hover, tap or Tab through the list",
    prompt: "Build a React donut chart for a portfolio. Draw each part as an SVG circle with pathLength 100 and stroke-dasharray so CSS can animate changes. Hovering a slice or its row in the legend thickens it, dims the others and swaps the text in the middle to its name and percentage.",
  }),
  component({
    slug: "hold-to-confirm", name: "Hold to confirm", type: "Buttons", backdrop: "sun-rays", height: 250, file: "hold-button",
    description: "A button for things you cannot undo. Press and hold until it fills, let go to cancel.",
    motion: "The fill carries its own copy of the label, so the text changes colour exactly at the edge.",
    input: "Hold the pointer, Space or Enter",
    prompt: "Build a React hold-to-confirm button. A dark layer wipes over the button with clip-path while the pointer, Space or Enter is held. Releasing early sends it back quickly. When the wipe finishes, call onConfirm. With reduced motion, fade the layer instead.",
  }),
  component({
    slug: "source-trace", name: "Source trace", type: "Charts & numbers", backdrop: "lilac-arches", height: 290, file: "source-trace", from: "Scalar, which source said it",
    description: "Two lists joined by lines. Pick an item and light runs to everything it is linked to.",
    motion: "The pulse is a short dash that travels by changing stroke-dashoffset.",
    input: "Hover, tap or Tab through the items",
    prompt: "Build a React link map: two columns of buttons with an SVG between them. Draw a curve for every link. Hovering or focusing an item highlights its lines, the items on the other side, and sends a pulse along each line with stroke-dashoffset.",
  }),
  component({
    slug: "slide-to-send", name: "Slide to send", type: "Buttons", topic: "Finance", backdrop: "mint-topo", height: 230, file: "slide-to-send",
    description: "Moving money should take a real gesture. Slide all the way to send, let go early and it springs back.",
    motion: "The words fade under the handle and the arrow leaves just before the check draws itself.",
    input: "Drag, or the right arrow key",
    prompt: "Build a React slide-to-confirm control for a money transfer. Dragging the handle fills the track and fades the label. Letting go before a threshold springs it back, after it the handle travels to the end and the arrow turns into a check. Make the handle a slider for keyboards.",
  }),
  component({
    slug: "dock", name: "Dock", type: "Navigation", backdrop: "sky-clouds", height: 240, file: "dock",
    description: "Icons swell under the pointer and push their neighbours aside. Click one and it hops.",
    motion: "Size follows a cosine curve, so the swell has no hard edge.",
    input: "Pointer or Tab, both magnify",
    prompt: "Build a React dock. Track the pointer across the row and size each icon with a cosine falloff by distance. Neighbours make room because the width really changes. Show the label above the icon under the pointer and make a clicked icon hop.",
  }),
  template({
    slug: "norte", name: "Norte", topic: "Agency", backdrop: "sun-weave", height: 330,
    description: "An editorial site for a fashion and beauty agency. The giant wordmark shrinks into the logo as you scroll.",
    demo: "https://yohanesnicknorte.vercel.app", folder: "norte-studio", stack: "React 19, Vite",
    sections: [["hero", "Prologue"], ["about", "About"], ["services", "Services"], ["cases", "Selected work"], ["backstage", "Backstage"], ["contact", "Contact"], ["footer", "Footer"]],
  }),
  component({
    slug: "receipt-list", name: "Receipt list", type: "Lists", topic: "Finance", backdrop: "sun-weave", height: 330, file: "receipt-list",
    description: "Tap a payment and its receipt prints out underneath, one line at a time.",
    motion: "The row opens smoothly but the paper moves in small stops, like a real printer.",
    input: "Buttons with aria-expanded",
    prompt: "Build a React transaction list where a row expands into a paper receipt. Animate the row height with grid-template-rows and slide the paper down with a steps() easing so it looks printed. Give the paper a zigzag bottom edge with a CSS mask and dim the other rows while one is open.",
  }),
  component({
    slug: "card-carousel", name: "Card carousel", type: "Cards", backdrop: "pink-petals", height: 300, file: "card-carousel", from: "Maren, shade finder",
    description: "Photos turn away in depth as they leave the middle. It loops forever in both directions.",
    motion: "Everything comes from one number, so dragging and snapping are the same movement.",
    input: "Drag, click a side card, or arrow keys",
    prompt: "Build a React 3D card carousel. Position every card from one number (the current place) with translateX, translateZ and rotateY. Dragging changes that number directly, letting go snaps it to a whole one. Loop it by wrapping each card to the nearest side.",
  }),
  component({
    slug: "elastic-tabs", name: "Elastic tabs", type: "Navigation", backdrop: "mint-leaf", height: 260, file: "elastic-tabs",
    description: "The pill stretches towards the tab you pick, then its tail catches up.",
    motion: "Both edges travel the same distance at different speeds. That is the whole trick.",
    input: "Arrow keys, Home and End",
    prompt: "Build React tabs with a pill indicator. Animate its left and right edges separately: the edge in the direction of travel is fast, the other one slower, so the pill stretches. Slide the panel in from the same side. Follow the ARIA tabs pattern.",
  }),
  component({
    slug: "card-freeze", name: "Card freeze", type: "Cards", topic: "Finance", backdrop: "coral-terrazzo", height: 300, file: "card-freeze",
    description: "Flip the switch and frost creeps over the card until it is locked.",
    motion: "One registered number drives the edge of the ice, so it can turn back halfway.",
    input: "A real switch for keyboard and screen readers",
    prompt: "Build a React bank card with a freeze switch. When it is on, a frost layer (backdrop blur, a pale blue tint and SVG noise) grows from the corner next to the switch using a radial mask driven by a registered CSS custom property. A Frozen label lands near the end. Turning it off melts it back.",
  }),
  component({
    slug: "theme-switch", name: "Theme switch", type: "Inputs", backdrop: "coral-waves", height: 220, file: "theme-switch",
    description: "The sun sets, a shadow turns it into a moon and the stars come out.",
    motion: "The sky is one tall gradient that scrolls, so the change passes through a sunset.",
    input: "A real switch for keyboard and screen readers",
    prompt: "Build a React dark mode switch as a small sky. The knob is a sun that becomes a moon when a mask circle slides over it. The background is a tall gradient that scrolls from day through sunset to night. Clouds sink and stars appear.",
  }),
  component({
    slug: "toast-stack", name: "Toast stack", type: "Feedback", backdrop: "sky-clouds", height: 300, file: "toast-stack",
    description: "Messages pile up in a tidy stack. Hover to spread them out, swipe one away to dismiss it.",
    motion: "New toasts rise from below with @starting-style, no mount animation library.",
    input: "Hover, swipe right, or Tab to a close button",
    prompt: "Build a React toast stack. Older toasts peek out behind the newest one, slightly smaller. Hovering or focusing the stack spreads them into a list. Each toast can be swiped to the right or closed with a button, and the rest close the gap.",
  }),
  component({
    slug: "price-alert", name: "Price alert", type: "Inputs", topic: "Finance", backdrop: "mint-leaf", height: 300, file: "price-alert",
    description: "Drag the line to the price you care about. Drop it and the bell rings once.",
    motion: "The colour follows the side of the price you are on: green above, red below, always with a plus or minus.",
    input: "Drag, or the up and down arrow keys",
    prompt: "Build a React price alert picker. Show a line chart with a horizontal line you can drag up and down, snapping to round prices. Fill the area between the current price and the line, change the wording to rises to or falls to, show the distance in percent and ring the bell icon when it is dropped.",
  }),
  template({
    slug: "maren", name: "Maren", topic: "Store", backdrop: "coral-waves", height: 340,
    description: "A beauty storefront. Pick the skin tone closest to yours and see every shade on it before you buy.",
    demo: "https://yohanesnickmarenbotanical.vercel.app", folder: "maren-botanical", stack: "React 19, Vite",
    sections: [["hero", "Campaign"], ["bestsellers", "Bestsellers"], ["shade-finder", "Shade finder"], ["skincare", "Skincare"], ["body-care", "Body care"], ["sets", "Sets"], ["reviews", "Reviews"], ["rewards", "Rewards"]],
    parts: [["card-carousel", "Shade finder"]],
  }),
  component({
    slug: "like-button", name: "Like button", type: "Buttons", backdrop: "ink-orbits", height: 250, file: "like-button",
    description: "The heart squeezes, pops and throws confetti in two rings.",
    motion: "The heart shrinks first. That short wind-up is what makes the pop feel strong.",
    input: "A toggle button with the count in its label",
    prompt: "Build a React like button. On like, the heart shrinks, then overshoots while small dots fly out in two rings and fade. The count rolls up by one. Unliking is quiet.",
  }),
  component({
    slug: "amount-keypad", name: "Amount keypad", type: "Inputs", topic: "Finance", backdrop: "pink-petals", height: 360, file: "amount-keypad",
    description: "Digits drop in, the amount shrinks to fit, and it shakes its head when you go over your balance.",
    motion: "Only the digit you typed moves. The rest stays still, so the number is always readable.",
    input: "Tap, click or type on a keyboard",
    prompt: "Build a React amount keypad for a banking app. New digits drop into a large amount that gets smaller as it grows longer. A thin bar shows how much of the balance is used. Going over the balance turns it red and shakes it once. Support the physical keyboard, two decimals and thousands separators.",
  }),
  component({
    slug: "elastic-slider", name: "Elastic slider", type: "Inputs", backdrop: "sun-weave", height: 250, file: "elastic-slider", from: "Mira, tone slider",
    description: "The value bubble leans back when you drag fast and swings to a stop when you do.",
    motion: "The lean comes from how far the value jumped, then a long springy transition lets go of it.",
    input: "Native range, so arrow keys work",
    prompt: "Build a React slider on top of a native range input. Show the value in a bubble above the thumb. Tilt the bubble against the direction of travel, based on speed, and let it swing back with an overshooting transition when the thumb stops.",
  }),
  component({
    slug: "expand-gallery", name: "Expanding gallery", type: "Media", backdrop: "mint-topo", height: 290, file: "expand-gallery",
    description: "A row of narrow photos. The one you point at opens up and the others make room.",
    motion: "Photos keep their size and are only uncovered, so nothing stretches.",
    input: "Hover, tap or keyboard",
    prompt: "Build a React expanding photo row. Animate flex-grow on the active photo. Keep every image at one fixed size and centred, so photos are uncovered instead of stretched. Fade the caption in once there is room for it.",
  }),
  component({
    slug: "order-book", name: "Order book", type: "Charts & numbers", topic: "Finance", backdrop: "sky-clouds", height: 380, file: "order-book",
    description: "Bids and asks with depth behind them. Point at a row to see what it costs to go that far.",
    motion: "Only rows that changed light up, so a busy market does not turn into flicker.",
    input: "Hover, tap or Tab. A click hands over the price",
    prompt: "Build a React order book with asks above and bids below the spread. Draw cumulative depth as a bar behind each row with scaleX so it can animate. Flash only the rows whose size changed. Hovering a row highlights everything up to it and shows the total size and average price in the middle.",
  }),
  component({
    slug: "spark-line", name: "Spark line", type: "Charts & numbers", backdrop: "lilac-ribbon", height: 280, file: "spark-line",
    description: "A small chart that draws itself, follows your pointer and bends into the next period.",
    motion: "Switching period eases the numbers, not the path, so the dot and the value stay correct on the way.",
    input: "Pointer, touch or arrow keys",
    prompt: "Build a React spark line with several series. Draw a smooth SVG path, reveal it from left to right once, and morph between series by easing the numbers instead of the path. Scrub with a transparent range input and show the value at that point.",
  }),
  template({
    slug: "sorrel", name: "Sorrel", topic: "Agency", backdrop: "mint-leaf", height: 300,
    description: "A company site for an interior design studio. Drag the hero to see a hotel lobby before and after the work.",
    demo: "https://yohanesnicksorrel.vercel.app", folder: "sorrel-studio", stack: "React 19, Vite",
    sections: [["hero", "Hero"], ["clients", "Clients"], ["projects", "Projects"], ["services", "Services"], ["planner", "Project planner"], ["studio", "Studio"], ["journal", "Journal"], ["faq", "Questions"]],
    parts: [["before-after", "In the hero"]],
  }),
  component({
    slug: "growth-planner", name: "Growth planner", type: "Charts & numbers", topic: "Finance", backdrop: "sun-rays", height: 340, file: "growth-planner",
    description: "Pick a monthly amount and watch the years stack up. Blue is what you put in, green is what it grew.",
    motion: "Every bar takes a little longer than the one before, so the slider sends a wave through the years.",
    input: "Slider with arrow keys, hover a bar for its year",
    prompt: "Build a React compound growth planner. A slider sets a monthly amount and a row of bars shows the value for each year, split into money put in and growth. Give each next bar a slightly longer transition so changes run through them like a wave. Hovering a bar shows that year. State the yearly return as an assumption.",
  }),
  component({
    slug: "pin-input", name: "PIN input", type: "Inputs", backdrop: "coral-terrazzo", height: 250, file: "pin-input",
    description: "Digits drop into place. A wrong code shakes, the right one sends a wave across.",
    motion: "The wave is one animation with a delay per cell.",
    input: "One real input: paste and SMS autofill work",
    prompt: "Build a React one-time code input. Use one real input under styled cells, so paste and SMS autofill work. Digits drop in with a small overshoot. A wrong code shakes the row and clears it, the right one turns the cells dark in a wave.",
  }),
  component({
    slug: "status-pill", name: "Status pill", type: "Feedback", backdrop: "lilac-arches", height: 240, file: "status-pill",
    description: "One pill for the whole story: ready, working, done or failed. It changes width to fit each message.",
    motion: "The new label is measured first, so the pill lands on the exact width with a small bounce.",
    input: "Announced to screen readers",
    prompt: "Build a React status pill with four states: idle, loading, done, failed. Morph the icon from a dot to a spinner to a drawn check or cross. Animate the width to the measured size of the new label, and blur the text in.",
  }),
  component({
    slug: "tilt-card", name: "Tilt card", type: "Cards", backdrop: "sky-steps", height: 290, file: "tilt-card",
    description: "A card that leans towards your pointer, shimmers like foil and turns over when you click.",
    motion: "The hover area never moves, only the card inside it. That stops the flicker at the edges.",
    input: "Pointer to tilt, click or Enter to flip",
    prompt: "Build a React card that tilts in 3D towards the pointer, with a soft light that follows it and a rainbow foil layer (color-dodge blend) that slides as the card leans. Clicking flips it to the back with a small overshoot. Keep the hover area still while the card moves, and disable the tilt for reduced motion.",
  }),
  component({
    slug: "reorder-list", name: "Reorder list", type: "Lists", backdrop: "sun-rays", height: 320, file: "reorder-list",
    description: "Pick up a row and the others step aside. Drop it and it falls into place.",
    motion: "Rows are placed by index with transform, so the order can change mid-drag without a jump.",
    input: "Drag, or arrow keys on the handle",
    prompt: "Build a React sortable list without a library. Place every row with translateY from its index. While dragging, the held row follows the pointer, lifts and tilts, and the others spring to their new index as soon as it passes the middle. Support arrow keys on a handle.",
  }),
  component({
    slug: "stream-text", name: "Streaming text", type: "Text", backdrop: "pink-petals", height: 340, file: "stream-text", from: "Scalar, hero",
    description: "An answer that arrives word by word, out of a soft blur.",
    motion: "Pure CSS. Each word has a delay from its position, no timers.",
    input: "Nothing to operate, the text is there from the start",
    prompt: "Build a React streaming text effect. Split the text into words and fade each one in with blur and a small rise, on a delay from its position. Words start in the accent colour and cool down. The whole text is in the page from the start for screen readers.",
  }),
  component({
    slug: "ranking", name: "Live ranking", type: "Charts & numbers", backdrop: "mint-leaf", height: 340, file: "ranking", from: "Scalar, share of voice",
    description: "Bars grow and rows trade places when the numbers change.",
    motion: "Rows never remount. They only move, so they can change direction halfway.",
    input: "Read as a normal numbered list",
    prompt: "Build a React ranking that animates when its values change. Keep the rows in a fixed order in the page and move each one with translateY to its rank. Animate the bar widths at the same time, with a small delay between rows.",
  }),
  component({
    slug: "copy-button", name: "Copy button", type: "Buttons", backdrop: "sky-steps", height: 230, file: "copy-button",
    description: "Two sheets merge into a check mark, the label swaps and one ring leaves the button.",
    motion: "The check starts drawing just as the two sheets meet.",
    input: "A normal button, the result is announced",
    prompt: "Build a React copy button. On success the two sheets of the icon slide together and a check draws itself, the label rolls to Copied and the width follows. One ring expands and fades. Show Try again when the clipboard fails.",
  }),
  component({
    slug: "accordion", name: "Accordion", type: "Lists", backdrop: "coral-waves", height: 330, file: "accordion",
    description: "The open row breaks away from the group and its neighbours round off.",
    motion: "Height animates with grid rows from 0fr to 1fr, so nothing has to be measured.",
    input: "Buttons with aria-expanded",
    prompt: "Build a React accordion as one block of rows. The open row gets space around it and rounded corners, and its neighbours round the corners that face it. Animate height with grid-template-rows from 0fr to 1fr. The plus turns into a minus.",
  }),
  component({
    slug: "scramble-text", name: "Scramble text", type: "Text", backdrop: "sun-weave", height: 260, file: "scramble-text",
    description: "Letters shuffle like a departure board and settle from left to right.",
    motion: "A monospace font keeps the line still while the letters change.",
    input: "Screen readers only hear the final text",
    prompt: "Build a React text scramble. When the text changes, every letter shuffles through random glyphs and settles from left to right over a set time. Use a monospace font so nothing jumps, and keep the real text available to screen readers.",
  }),
];

export const templates = items.filter((i) => i.kind === "template");
export const components = items.filter((i) => i.kind === "component");
export const href = (i: Item) => `/${i.kind}s/${i.slug}`;

export const typeOf = (i: Item) => (i.kind === "component" ? i.type : undefined);
export const topicOf = (i: Item) => i.topic ?? templates.find((t) => t.parts?.some(([slug]) => slug === i.slug))?.topic;

/** Requests are GitHub issues. The form is .github/ISSUE_TEMPLATE/request.yml. */
export const requests = {
  ask: `https://github.com/${site.components}/issues/new?template=request.yml`,
  all: `https://github.com/${site.components}/issues?q=${encodeURIComponent("is:issue is:open label:request sort:reactions-+1-desc")}`,
};

/** The command people copy. */
export const command = (i: Item) =>
  i.kind === "template"
    ? `npx degit ${site.templates}/apps/${i.folder} ${i.slug}`
    : `npx shadcn@latest add ${site.components}/${i.slug}`;

/** The same type first, then the same topic, never another kind or the item itself. */
export const related = (item: Item) => {
  const near = (i: Item) => Number(typeOf(i) === typeOf(item)) * 2 + Number(topicOf(i) === topicOf(item));
  return items
    .filter((i) => i !== item && i.kind === item.kind)
    .sort((a, b) => near(b) - near(a))
    .slice(0, 4);
};
