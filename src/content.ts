// The one file to edit when you add a template or a component.
import { origin, brand, galleryMeta } from "./seo.ts";

export const site = {
  name: brand,
  description: galleryMeta.all.description,
  // Repo that holds the templates.
  templates: "yohanes66/templatevibecode",
  // Repo that will hold this site. The component install commands read registry.json from it.
  components: "yohanes66/pagesandparts",
  // Canonical public URL. If the site moves to a custom domain, change this URL.
  url: origin,
  // Preserve previously shared MCP endpoints when adding a custom domain.
  mcpLegacyUrls: ["https://pagesandparts.yohanesnico50.workers.dev"],
  portfolio: "https://yohanesnick.site/",
  coffee: "https://saweria.co/yohanesnico",
};

/** Files in src/assets/backdrops. The part before the dash is the colour shown while the picture loads. */
export type Backdrop =
  | "lilac-arches" | "lilac-ribbon" | "sun-rays" | "sun-weave" | "coral-terrazzo" | "coral-waves"
  | "mint-leaf" | "mint-topo" | "pink-petals" | "sky-clouds" | "sky-steps" | "ink-orbits";

type Base = {
  slug: string;
  name: string;
  /** What it is for: Finance, SaaS, AI. A part of a template is also found under the topic of that template. */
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
  /** Applications use a live device preview by default, with screenshots of their screens. */
  app?: boolean;
  /** App-specific implementation and privacy guidance for copy prompt and MCP. */
  appGuidance?: string;
  /** Each one needs assets/sections/<slug>-<section>.webp; websites also need a time in films.json. */
  sections: [file: string, label: string][];
  parts?: [slug: string, where: string][];
};
export type Component = Base & {
  kind: "component";
  /** What it is. One of these per component, they are the chips above the feed. */
  type: "Charts & numbers" | "Inputs" | "Cards" | "Buttons" | "Lists" | "Navigation" | "Media" | "Feedback" | "Text" | "Experimental";
  /** File name in src/parts, without the extension. */
  file: string;
  prompt: string;
  /** How it works: one line on the motion, one on the input. */
  motion: string;
  input: string;
  from?: string;
};
export type Item = Template | Component;

const template = (t: Omit<Template, "kind" | "added"> & { added?: string }): Template => ({ kind: "template", added: "2026-12-29", ...t });
const component = (c: Omit<Component, "kind" | "added"> & { added?: string }): Component => ({ kind: "component", added: "2026-12-29", ...c });
/** Catalog order, independent of the editorial gallery order below. */
export const items: Item[] = [
  template({
    slug: "tricrest", name: "Tricrest", topic: "Game", backdrop: "sky-steps", height: 360, added: "2027-01-01",
    description: "A card duel you can play right here. Read the crests your rival holds, pick the card that beats them and go all in with a comic-book ultimate.",
    demo: "https://tricrest.vercel.app", folder: "tricrest", stack: "React 19, TypeScript, Vite, CSS, Web Audio", app: true,
    appGuidance: "Fighters, cards, items and arenas are plain data in src/content.ts, and the rules are in src/rules.ts. Keep the crest triangle and run npm run check after changing numbers, because it tests the rules and shows the balance. Progress is only stored in the browser, so add your own backend for accounts or multiplayer.",
    sections: [["overview", "Title screen"], ["choose", "Choose your fighter"], ["camp", "Camp and bag"], ["duel", "Card duel"], ["settings", "Settings"], ["parts", "Components inside"]],
    parts: [["card-hand", "Your hand in the ring"], ["slant-panels", "Choosing your fighter"], ["health-bar", "Both fighters"], ["inventory-grid", "Your bag"], ["hold-to-confirm", "Going all in"], ["combo-counter", "Hits of an ultimate"], ["loot-chest", "After a win"], ["level-bar", "Camp and results"], ["festive-button", "Every big button"], ["bot-companion", "How to play"], ["elastic-slider", "Volume"], ["copy-button", "The list of components"]],
  }),
  template({
    slug: "tunas", name: "Tunas", topic: "Education", backdrop: "sun-weave", height: 360,
    description: "A learning game for primary school in Bahasa Indonesia, an LMS that feels like play. Follow Piko through three worlds, answer six kinds of questions and fill a bag with treasures.",
    demo: "https://tunas-lms.vercel.app", folder: "tunas-lms", stack: "React 19, TypeScript, Vite, TanStack Router", app: true,
    appGuidance: "Worlds, questions and treasures are plain data in src/content.ts. Run npm run check after changing them, because it tests that every question can be answered and every picture exists. The gallery components keep their behaviour but are redrawn for this world in one block of src/styles.css, so change their shapes there. For real children, add a reviewed curriculum, permission and privacy controls, secure storage and accounts before you collect any student information.",
    sections: [["overview", "Learning path"], ["questions", "Questions"], ["result", "Result and chest"], ["rewards", "Treasures and bag"], ["profile", "Profile"], ["parts", "Components inside"]],
    parts: [["swipe-deck", "True or false questions"], ["elastic-slider", "Slide to the answer"], ["reorder-list", "Put in order"], ["combo-counter", "Right answers in a row"], ["reward-track", "Treasures for stars"], ["inventory-grid", "Piko's stitched bag"], ["loot-chest", "The end of every world"], ["level-bar", "Level and result"], ["setup-list", "Missions of today"], ["festive-button", "Start and continue"], ["theme-switch", "The window in the profile"], ["activity-heatmap", "Learning calendar"], ["rolling-number", "Days in a row"], ["toast-stack", "Finished missions"], ["hold-to-confirm", "Start over"], ["copy-button", "The list of components"]],
  }),
  component({
    slug: "hourglass-loader", name: "Hourglass loader", type: "Experimental", topic: "SaaS", backdrop: "sky-steps", height: 360, file: "hourglass-loader",
    description: "A realistic hourglass loader that pours, turns itself over, and repeats.",
    motion: "Visible grains fall individually through the glass neck and form a rough, textured mound below; the hourglass automatically turns over and repeats.",
    input: "None. The loader pours and turns automatically.",
    prompt: "Build a genuinely dimensional hourglass loader in React with plain CSS and inline SVG. Use a recognizable transparent hourglass with curved bulbs, a narrow waist, realistic glass reflections, caps with depth and a visible seated glass flange centred on the lower wooden cap, dense granular sand with irregular matte pile edges and tiny asynchronously shimmering mineral flecks. Animate individual falling grains rather than a continuous liquid stroke. Show the top sand level decreasing and a pile accumulating below in sync with progress. Rotate the whole object smoothly through 180 degrees and retain its accumulated angle between cycles; continuously settle the inverted sand pile under gravity before pouring again. Start immediately and loop automatically without buttons or a simulated cursor. Use a minimal Loading status; display a percentage only for determinate progress. Expose a numeric duration, optional controlled progress from 0 to 1, an opt-out of repetition and a completion callback. Pause offscreen, cancel animation on unmount, and use a static display for indefinite loading under reduced motion. Use em-based sizing and no external assets or libraries.",
  }),
  component({
    slug: "hoop-upload", name: "Hoop upload", type: "Experimental", topic: "SaaS", backdrop: "sky-clouds", height: 380, file: "hoop-upload",
    description: "Throw files through a basketball hoop. Choose multiple files, see their names and progress, then send each one through the net.",
    motion: "The file follows an arc or snaps toward the ring on a direct drop. Its shadow moves below it, and the swish only completes when upload succeeds.",
    input: "Choose multiple files, then drag a file up and release at the hoop, or use Upload.",
    prompt: "Build a tactile multi-file upload in React using plain CSS and inline SVG. Use a rounded 26em-wide white panel and light shadow, with burnt-orange action controls echoing the hoop rim. Use an original hand-painted 2.5D hoop asset split into the backboard, front rim and animated net with a cobalt-blue board and orange ring. At the top show Upload files, uploaded/total count, a Choose files button opening a multiple file picker, and a compact scrollable queue of full filenames, file sizes, individual progress and completed/queued states. Below, show a warm yellow court with subtle court markings, cobalt and white ceramic backboard, orange rim and woven white net. The draggable object is a folded-corner white document icon with its file extension, centered directly beneath the hoop, not a basketball. Show a floor shadow aligned beneath it that tracks the pointer and shrinks as the file rises. Highlight the ring and shrink the file when directly aimed; release at the target or flick upwards to begin upload. A normal Upload button and keyboard activation offer the same action. Animate a direct drop or flight, hold above the rim until async upload resolves, then let the file pass through the net and mark that row done. Failure bounces it back and offers Retry. The Next file action makes the next named file active; when all finish show the completed count. Keep independent flightDuration and duration props, support reduced motion, abort on reset/unmount, accept initial files or local File objects and an opt-in async callback. The demo must not actually send files over the network.",
  }),
  component({
    slug: "dev-terminal", name: "Terminal", type: "Text", topic: "Developer tools", backdrop: "mint-topo", height: 340, file: "dev-terminal",
    description: "An interactive developer terminal with a real input, command history and streamed demo output.",
    motion: "Output streams line by line, status and cursor update during a command, and scrolling follows only while near the end.",
    input: "Type a supported demo command and press Enter or Run. Use arrow keys for history, Escape or Stop to cancel, and Ctrl/Cmd+L or Clear to reset.",
    prompt: "Build a compact React developer terminal using plain CSS. Give it a dark neutral window, a clear monospace prompt, colored status output, editable command input, and arrow-key command history. Simulate exact-match commands like help, ls, pwd, git status, npm test, npm run dev/build and clear locally. Animate streamed output at a configurable line interval, follow the end only when the reader is nearby, expose cancellation and clear actions, allow custom local result text and callbacks, support mobile touch and reduced motion, and clean up timers. Do not execute a shell or contact an external service.",
  }),
  component({
    slug: "code-diff", name: "Code diff", type: "Text", topic: "Developer tools", backdrop: "lilac-arches", height: 350, file: "code-diff",
    description: "Review a code patch hunk by hunk, with numbered additions and removals and reversible review decisions.",
    motion: "Accordions open with smooth height transitions; progress segments and hunk status update when a reviewer accepts or rejects.",
    input: "Expand a hunk, accept or reject it, click the selected action to undo, or reset all decisions.",
    prompt: "Build a compact interactive code diff in React and plain CSS. Show structured unified diff hunks with exact old and new line numbers, syntax highlighting, add/remove markers and restrained green/red surfaces. Animate expandable hunks, provide progress and reversible accept/reject decisions, reset, configurable duration and line height, keyboard and touch controls and reduced motion. Accept structured hunks and an onReview callback without modifying any actual repository.",
  }),
  component({
    slug: "file-explorer", name: "File explorer", type: "Navigation", topic: "Developer tools", backdrop: "sky-clouds", height: 380, file: "file-explorer",
    description: "Explore a project tree with recognizable file types, filter matching files and inspect their source preview.",
    motion: "Folders unfold in place, search keeps matching paths visible, and the selected file preview updates.",
    input: "Expand folders, filter files, select a file to read its source, or navigate with the keyboard.",
    prompt: "Build a compact developer project explorer in React and plain CSS. Use a nested folder and file tree with clear file-type icons, disclosure controls, modified/added indicators and selection. Add a filter that preserves matching ancestors and a syntax-highlighted, line-numbered file preview. Animate tree expansion, expose configurable duration and indentation, support tree keyboard navigation, touch and reduced motion, with reusable project data and callbacks. Keep all file operations simulated locally.",
  }),
  component({
    slug: "model-switcher", name: "Model switcher", type: "Inputs", topic: "AI", backdrop: "sun-weave", height: 390, file: "model-switcher",
    description: "A multi-provider chat composer. Switch between OpenAI and Claude, tune reasoning effort with a tactile slider, and add models locally.",
    motion: "The composer opens a provider-grouped model panel or a discrete effort slider; selected identity, checkmark, slider track and thumb move naturally.",
    input: "Choose a model from the composer toolbar, drag or click the reasoning effort slider, type a prompt, or add a custom model. Arrow keys, Home/End, Enter and Escape work.",
    prompt: "Build a clear multi-provider AI chat composer in React and plain CSS. Include a real message input and compact model/effort controls with a local send callback. Anchor the model panel above the composer, open a single-column sequential list grouped by provider, with full-width model names, concise capability descriptions, a restrained selected check and consistent official provider marks. Show compact content-fit model and effort pills in the composer, not full-width inputs. Group rows beneath small provider headings, and offer a functional Add another model action at the bottom, with a local form, an accessible editable provider combobox with custom consistent chevron and callback for provider, name and optional description. Add a draggable, discrete labeled reasoning-effort slider with per-model configurable levels and a callback; keep stop dots and thumb on one exact axis within a single pill rail, animate the fill, support keyboard input and preserve each model’s effort selection. Use real published example names GPT-6.3 Astra, GPT-6.2 Sol, Claude Opus 5.6 and Claude Sonnet 5.6. Accept provider icons through React props; use only authorized, unmodified brand assets and do not include them under the component code license. Animate the tray identity and staggered row reveal, preserve comparison while switching when configured, expose controlled/uncontrolled selection, closeOnSelect, duration and stagger. Support mouse, touch, arrow keys, Home/End/Enter, Escape, outside dismissal and reduced motion. This is a local interface demo, not a live provider integration.",
  }),
  component({
    slug: "bot-companion", name: "Bot companion", type: "Feedback", topic: "AI", backdrop: "mint-leaf", height: 290, file: "bot-companion",
    description: "A little robot that blinks, thinks, talks and sulks when something breaks. Leave it alone and it falls asleep.",
    motion: "Seven pictures and one squash between them. Its mouth moves word by word with the text.",
    input: "Poke it",
    prompt: "Build a React mascot for an AI assistant from seven transparent pictures with the feet in the same place: idle, blink, think, talk, happy, oops and sleep. Stack them and show one. Every change of mood squashes and stretches it from the feet. It blinks at random moments. When it gets a text, a speech bubble pops up at its final size, words appear one by one and the mouth opens and closes with them. Put the full text in a status region at once.",
  }),
  component({
    slug: "voice-orb", name: "Voice button", type: "Buttons", topic: "AI", backdrop: "sky-clouds", height: 330, file: "voice-orb",
    description: "A ring of bars that hears you, thinks, and talks back. You can see whose turn it is without reading.",
    motion: "One number moves all the bars. Each of them has its own share of the volume, so it looks like a voice.",
    input: "One button for every state",
    prompt: "Build a React voice button with four states: idle, listening, thinking and speaking. Bars stand in a ring around it and scale with a volume from 0 to 1, each with its own fixed share. While thinking there is no volume, so a wave runs around the ring instead. The microphone turns into three dots that bounce and then follow the voice. Name the state in a status region and keep the bars with reduced motion.",
  }),
  component({
    slug: "thinking-steps", name: "Thinking steps", type: "Feedback", topic: "AI", backdrop: "lilac-arches", height: 330, file: "thinking-steps",
    description: "Shows what the model is doing while you wait, then folds into one line that says how long it took.",
    motion: "A light runs over the step it is on. The line to the next one is drawn only when this one is finished.",
    input: "Click, or Tab and Enter, to open it again",
    prompt: "Build a React component for the reasoning steps of a model. The header shows the current step with a light sweeping through the text, new titles roll in from below. Steps open one by one under it on a line that is drawn from dot to dot. When it is finished it folds to one line with the time it took, and opens again on click. The fold uses grid-template-rows and is inert when closed.",
  }),
  component({
    slug: "vinyl-scrubber", name: "Vinyl scrubber", type: "Experimental", topic: "Mobile app", backdrop: "coral-terrazzo", height: 330, file: "vinyl-scrubber",
    description: "A turntable that doubles as a media timeline. Rotate the record to scrub through a track.",
    motion: "Record grooves rotate as you seek, playback turns the platter and the needle reflects its position.",
    input: "Rotate the record by dragging, use the timeline, or use keyboard controls.",
    prompt: "Build a 23em-wide tactile turntable in React and CSS, with a rounded white enamel chassis, warm ivory recessed face, beveled edges and soft depth. Put a large black vinyl record on the left, with a textured groove face, warm burnt-orange label, silver spindle and a silver tonearm pivoting from the upper right toward the record. Below the face, align a dark square play/pause button, track title and small subtitle, elapsed/duration text and a slim orange progress slider. Rotate around the disc with pointer gestures to seek continuously by unwrapped angle; dragging from its center also scrubs. Animate the record during playback and let the tonearm track position. Accept duration, controlled position/playback and callbacks, include keyboard seeking and the range input, and respect pointer cancel and reduced motion. Demonstrate a silent timeline, without a music recording.",
  }),
  component({
    slug: "toilet-delete", name: "File flush", type: "Experimental", topic: "SaaS", backdrop: "mint-leaf", height: 400, file: "toilet-delete",
    description: "Drop multiple files into a porcelain toilet and flush the selected queue. Undo restores the removed items.",
    motion: "File cards travel toward the bowl, then spiral into a swirling flush. The water settles and removed files can be restored.",
    input: "Drag or tap files to stage them, use Flush explicitly, and Undo to restore the batch.",
    prompt: "Build a playful but clear multi-file deletion interaction in React with plain CSS and inline SVG. Render a recognizable seated white porcelain toilet with a cistern, flush handle, oval rim, recessed bowl and blue water, using a hand-painted tactile object texture and separate live water and file overlays. Use water-toned teal action controls. Show a compact named file queue, with full filenames and individual staged states. Drag files into the bowl or select them via a tap and keyboard-accessible controls. Show a convincing staged preview; do not remove any file until the explicit Flush button is pressed. Animate water swirling down into the bowl and documents following the spiral, then show the removed count and an Undo action to restore the last batch. Allow a native multiple-file picker and external file drop to add local file descriptors, and preserve removed filenames until Undo or the next flush. Expose files, flush duration and callbacks. Respect reduced motion and pointer cancellation, keep controls clear and responsive, and never delete or transfer actual files in the demo.",
  }),
  component({
    slug: "loot-chest", name: "Loot chest", type: "Feedback", topic: "Game", backdrop: "ink-orbits", height: 360, file: "loot-chest",
    description: "Press it and it starts to shake. Then the lid flies up and your reward comes out.",
    motion: "Seven jolts, each one wilder than the last. The wait is what makes the reward feel good.",
    input: "Click, or Enter",
    prompt: "Build a React loot chest from two pictures, one shut and one open. A click makes it shake harder and harder for a set time, squash, and swap to the open picture. The reward rises out of it on a spring in front of slowly turning rays, with sparks in the colour of its rarity. Announce the name and the rarity in a status region. The next click brings a new chest.",
  }),
  component({
    slug: "dot-buddy", name: "Dot", type: "Buttons", topic: "AI", backdrop: "pink-petals", height: 290, file: "dot-buddy",
    description: "Just a dot with two eyes. They follow you around, and the dot listens, thinks, cheers and sleeps.",
    motion: "No pictures at all. Every mood is another shape for the same two eyes.",
    input: "It looks at your pointer, and you can squeeze it",
    prompt: "Build a React character out of CSS only: a round button with two pill shaped eyes. The eyes follow the pointer anywhere on the page through CSS variables, less when it is close. Moods change the colour of the body and the shape of the eyes: tall when listening, small and circling when thinking, arcs when happy, flat lines when sleeping. It breathes, blinks, jumps with a shadow that stays on the ground, and squashes when pressed.",
  }),
  component({
    slug: "prompt-box", name: "Prompt box", type: "Inputs", topic: "AI", backdrop: "sun-weave", height: 270, file: "prompt-box",
    description: "Grows with what you type. Send it and the arrow flies off, and the same button now stops the answer.",
    motion: "Your message leaves upwards, to where the conversation is.",
    input: "Enter sends, Shift and Enter makes a new line",
    prompt: "Build a React prompt box. The textarea grows with its content by animating its height up to a number of lines, then scrolls. Enter sends, Shift+Enter adds a line, and Enter does nothing while an input method is composing. Sending lets the text float up and fade. The send button turns into a stop button with a spinning ring while busy. Suggestions below fill the box and step aside once there is text.",
  }),
  component({
    slug: "booster-pack", name: "Booster pack", type: "Cards", topic: "Game", backdrop: "lilac-ribbon", height: 400, file: "booster-pack", added: "2027-01-02",
    description: "Tear a collectible foil pack to draw three Tricrest heroes. Inspect them in 3D and discover a special Epic card.",
    motion: "The attached foil stays fixed while the torn strip folds around the moving tear point. The empty wrapper falls away, the cards slide out, and the Epic reveal flips through a gold and purple burst.",
    input: "Pull the seal from either edge; partial tears remain and can be continued. Tap or press Enter to open accessibly. Drag to rotate, hover to inspect the foil, or tap to flip; choose the next card or revisit revealed cards.",
    prompt: "Build a reusable React collectible booster pack with plain CSS. Accept an ordered array of one to six cards (name, role, rarity, character image, emblem, crest, pattern, two house colors), a brand name, optional pack logo/back pattern, duration and onReveal callback. In the demo use three original Tricrest characters (Bram Common, Wren Rare and Odile Epic). The physical tear must progress from either edge with a clipped stationary attached strip, a folded free strip travelling around the tear point and a jagged foil edge exposed only where torn. Keep partial progress on release. After the seal separates, animate the card rising as the empty wrapper folds and drops out of view, not an abrupt fade. Let visitors drag to rotate, hover to tilt and control specular shine, tap or keyboard activate to see both sides, and reveal/inspect each card. A fresh Epic pull turns from its back with a special gold frame, engraved ornament, radial light, burst and foil sweep. Keep revealed cards selectable. Use a local deterministic collection, no real purchases, wagering, persistence or external services; no idle timer, pointer cancellation and animation cleanup, reduced-motion and keyboard support. Demo image URLs are supplied by the caller.",
  }),
  component({
    slug: "card-hand", name: "Hand of cards", type: "Cards", topic: "Game", backdrop: "pink-petals", height: 330, file: "card-hand",
    description: "A fan of cards. The one you look at stands up straight, the others make room, and you throw it on the table.",
    motion: "All cards turn around one point far below the hand, so the fan closes by itself when one leaves.",
    input: "Drag up, click, or Tab and Enter",
    prompt: "Build a React hand of cards. The cards share a transform-origin far below them and rotate around it to form a fan. The hovered or focused card rises, stands upright and grows, and its neighbours move aside, the closest ones the most. Dragging a card up past a line, clicking it or pressing Enter plays it onto a pile, and the rest of the fan closes up.",
  }),
  component({
    slug: "agent-timeline", name: "Agent timeline", type: "Charts & numbers", topic: "AI", backdrop: "coral-terrazzo", height: 340, file: "agent-timeline",
    description: "Every tool an agent uses, on one clock. You see what runs at the same time and what everyone is waiting for.",
    motion: "The scale stretches with the time, so the bars get shorter as the run gets longer.",
    input: "Click a row to read its result",
    prompt: "Build a React timeline of the tool calls of an agent. Each call has a start, an optional end and a result. All bars share one time scale from zero to now, so calls that run in parallel lie under each other. Running bars have moving stripes. Bars glide linearly between two updates. The line below follows the newest call until one is picked.",
  }),
  template({
    slug: "grove-hris", name: "Grove HR", topic: "Dashboard", backdrop: "mint-topo", height: 350,
    description: "A clean, fully interactive HRIS dashboard. Manage people, time off, attendance, payroll, documents and settings with a local demo workspace.",
    demo: `${site.url}/previews/grove-hris`, folder: "grove-hris", stack: "React 19, TypeScript, Vite, TanStack Router", app: true,
    appGuidance: "Replace the fictional workspace and demo records, and connect a secure backend before processing real employee data.",
    sections: [["overview", "Overview"], ["people", "People"], ["time-off", "Time off"], ["attendance", "Attendance"], ["payroll", "Payroll"], ["documents", "Documents"], ["settings", "Settings"]],
  }),
  component({
    slug: "coin-flip", name: "Coin flip", type: "Experimental", topic: "Game", backdrop: "sun-rays", height: 350, file: "coin-flip",
    description: "A dimensional metallic coin you can turn in your hand. Drag it to inspect both sides, then flip it.",
    motion: "The engraved faces, beveled rim, thick edge and changing highlights rotate together; a flip arcs upward and settles onto one face.",
    input: "Drag horizontally or vertically to rotate, or use the flip and rotation controls.",
    prompt: "Build a fully dimensional original coin in React using CSS 3D transforms and standalone embedded face textures, without external requests. Use a soft, muted sage presentation well and bronze action controls. Show two original textured embossed sun and moon faces, a beveled metal rim and a visible layered/reeded edge instead of a flat disc. Let mouse or touch drags rotate the coin around both axes with responsive highlights; add keyboard or button controls for turning. Flip the coin on an eased airborne trajectory with multiple full rotations, a changing grounded shadow and a convincing landing. Clearly announce the resulting face, expose numeric timing and rotation controls with callbacks, and support reduced motion and timer cleanup. No monetary wagering or real-world trademark.",
  }),
  component({
    slug: "sticker-peel", name: "Sticker peel", type: "Experimental", topic: "Game", backdrop: "lilac-ribbon", height: 360, file: "sticker-peel", added: "2027-01-02",
    description: "Decorate a clothbound notebook with die-cut stickers, peel them back, or upload your own images.",
    motion: "The paper folds across the held crease and reveals its textured underside, then settles back or peels away. Empty backing follows the sticker silhouette.",
    input: "Drag or tap a sticker to place it, pull an edge to peel, or use the Uploads sheet to add and remove local images. Keyboard activation works for both placing and peeling.",
    prompt: "Build a reusable React and CSS sticker playground around a photographed clothbound notebook and curled cream sticker sheet. Use six colorful die-cut game stickers with white paper margins and silhouettes that remain on their backing. A placed sticker folds along the pull direction, revealing its reflected paper underside and grounded shadow; short pulls return, longer pulls peel it off. Tap and keyboard activation also work. Use a second Uploads sheet that automatically becomes active after selecting PNG, JPEG or WebP files up to 8 MB; trim transparent padding, generate the white silhouette locally, and cap uploads at six. A separate X appears only on uploaded stickers available on the sheet; it disappears while dragged or placed on the book and reappears after peeling back. The X removes only that upload, without deleting the original file or interrupting drag and tap. Reset restores defaults; no network request, server storage, idle animation or third-party package. Support pointer cancellation, responsive layout, reduced motion and adjustable peel timing.",
  }),
  component({
    slug: "photo-zine", name: "Photo zine", type: "Experimental", topic: "Portfolio", backdrop: "mint-topo", height: 360, file: "photo-zine",
    description: "An open photographic zine with tactile paper that bends and catches the light as you turn each page.",
    motion: "The held corner twists independently as a continuous 3D paper mesh flexes along its bound spine; highlights and shadows follow the bending sheet.",
    input: "Hold either outer corner and pull vertically or diagonally to deform the sheet. Drag across the spine to turn it; release a partial pull to let it settle back. Tap or use the arrow keys to navigate.",
    prompt: "Build a realistic open photo zine in React and plain CSS with a continuous curved paper turn, not a rigid card flip or carousel. Use two facing photo-led editorial pages with a contact-sheet layout, photography without printed captions or folios, and narrow print gutters, an actual spine/gutter, slightly thick covers, stacked paper edges, subtle paper grain and original photo placeholders supplied through page props. Render the moving leaf as a continuous double-sided WebGL mesh with joined vertices, 44 columns and 24 rows; integrate the tangent of each horizontal fiber from a fixed spine and vary curl by distance from the held corner. Track both x and y of the captured pointer. Pulling vertically or diagonally twists and lifts only the grabbed region while the rest stays anchored. On release ease the curl and vertical deformation back to neutral, then either finish the page turn or return to the spread. Vary specular reflections with the surface normals and cast a changing soft shadow. Preserve a CSS-strip fallback when WebGL or image textures are unavailable. Ease to the next spread when dragged far enough, otherwise return to the current spread; avoid image swaps or seams mid-turn. Keep the open book as the main focal point: no visible arrow buttons, spread counter or instructions; keep progress announced for assistive technology. Provide tap, mouse/touch drag, arrow-key navigation and screen-reader-accessible previous/next actions, configurable duration and paper flex, reduced-motion support and requestAnimationFrame cleanup. Use adjustable em sizing, no external libraries, and accept user-provided photo URLs and captions.",
  }),
  component({
    slug: "paper-shredder", name: "Paper shredder", type: "Experimental", topic: "SaaS", backdrop: "sun-weave", height: 370, file: "paper-shredder",
    description: "Feed a document into a paper shredder. Watch it fall into strips, and undo the removal if you change your mind.",
    motion: "The paper feeds into the slot and individual strips tumble out with staggered movement.",
    input: "Drag the document into the slot or use the shred button; Undo restores it.",
    prompt: "Build a 23em by 20em paper-shredding interaction in React and CSS. Center a hand-painted 2.5D cobalt enamel shredder with a silver lid, recessed cutter slot, orange button and smoky transparent waste bin; animate the paper strips in a separate layer in the bin. Float a white document above it with a folded corner, file icon, filename, gray text lines and a small PRIVATE marking. Drag the document downward into the slot or use the explicit Shred button. Feed the sheet down behind the cutter, then release a pile of narrow uneven white paper strips into the bin with staggered falls and rotations. Leave a consistent 1.4em vertical gap below the machine before the status and CTA row; align both to the machine’s outer edges and keep the action width stable in every state. Show what happened beside an Undo button; Undo recreates the document and clears the bin. Use callbacks for reversible state, no filesystem operation, keyboard/touch support, timer cleanup, and a reduced-motion result.",
  }),
  component({
    slug: "activity-heatmap", name: "Activity heatmap", type: "Charts & numbers", topic: "Dashboard", backdrop: "sky-clouds", height: 280, file: "heat-map",
    description: "A square for every day. The ones around your pointer grow, and the total turns into that day.",
    motion: "New numbers roll in week by week instead of all at once.",
    input: "Move over it, or use the arrow keys",
    prompt: "Build a React activity heatmap. Weeks are columns of seven squares, coloured in five steps relative to the busiest day. Squares near the pointer scale up by distance, and the header switches from the total to the day under the pointer. Make the grid one keyboard stop where arrow keys move by day and by week. When the data changes, colours fade in one column after the other.",
  }),
  component({
    slug: "chat-launcher", name: "Chat launcher", type: "Buttons", topic: "AI", backdrop: "sun-weave", height: 380, file: "chat-launcher",
    description: "Someone lives behind the chat button. It peeks out now and then, and climbs on top of the chat when you open it.",
    motion: "The panel grows out of the button, and the robot comes up behind it only when it has arrived.",
    input: "Click, Tab and Enter, Escape closes it",
    prompt: "Build a React chat launcher with a mascot. The mascot peeks out from behind a round button every few seconds and comes up all the way on hover or focus. Opening scales a panel out of the button, then the mascot climbs up behind its top edge. Quick replies add your message, show three bouncing dots while the mascot thinks, and then an answer. The closed panel is inert, Escape closes it and gives the focus back to the button.",
  }),
  component({
    slug: "approval-card", name: "Approval card", type: "Cards", topic: "AI", backdrop: "mint-leaf", height: 280, file: "approval-card",
    description: "The agent wants to do something that matters. Allow it, or do nothing and it is refused.",
    motion: "The ring runs out and then says no. It holds still while you point at the card, so you have time to read.",
    input: "Three buttons, and the clock waits while you are in it",
    prompt: "Build a React card where an agent asks for permission. It shows a question, the exact command, and the buttons Don't allow, Always and Allow once. A ring on Don't allow counts down as a CSS animation and refuses when it ends, but pauses while the card is hovered or has the focus. The answer stamps a shield with a tick or a cross and folds the card to one quiet line.",
  }),
  component({
    slug: "hero-select", name: "Hero select", type: "Cards", topic: "Game", backdrop: "lilac-ribbon", height: 300, file: "hero-select",
    description: "Pick who you want to be. The old one leans out, the new one walks in, and the bars settle on new numbers.",
    motion: "Heroes stand in one row, so they always come in from the side they are on in the picker.",
    input: "Real radio buttons, so the arrow keys work",
    prompt: "Build a React character picker as a radio group. All character pictures stay mounted in one row, those that are not chosen sit outside the frame on their own side and lean over. Changing the selection slides them with a small overshoot, changes the background colour and moves the stat bars one after the other.",
  }),
  component({
    slug: "edit-review", name: "Edit review", type: "Text", topic: "AI", backdrop: "pink-petals", height: 300, file: "edit-review",
    description: "Go through the changes a model made to your text, one by one. Keep it or undo it, and the sentence closes up.",
    motion: "Old and new words are columns that go from full width to none, so the rest of the line moves along.",
    input: "Two buttons, or click a change to jump to it",
    prompt: "Build a React component to review edits in a text. Removed words are struck through in red, added words are green, both inline. The current edit has a frame. Keep and Undo close the losing side with an inline grid going from 1fr to 0fr while the winning side loses its colour, then the frame moves to the next open edit. At the end the main button offers to review again and keeps the focus.",
  }),
  component({
    slug: "patch-bay", name: "Patch bay", type: "Experimental", topic: "SaaS", backdrop: "mint-topo", height: 340, file: "patch-bay",
    description: "Connect integrations with patch cables. Pull a cable between ports and see the connection light up.",
    motion: "A curved cable follows the pointer, then snaps into a socket; status lights reflect its connections.",
    input: "Drag from source to destination, or select each port with a click or keyboard.",
    prompt: "Build a 23em-wide tactile patch bay in React, plain CSS and inline SVG. Use a crisp neutral-white enclosure with a graphite recessed socket deck and restrained dot-grid and a linked-count indicator with green LED. Label OUTPUT on the left and INPUT on the right, with three source rows (Files, Forms, Events) and three destinations (Storage, Sheets, Inbox); each socket has a recessed circular jack and distinct golden amber, mint green or sky blue port accent. Drag a cable from a source port to a destination: layered SVG Bézier strokes make a curved cable with shadow, edge and highlight, a plug follows the pointer and snaps to the socket. Keep one-to-one mapping and linked status lights; click or keyboard select two ports, unplug linked destinations, or Clear all connections. Expose connection change callback, handle pointer cancellation and reduced motion, and never make external connections automatically.",
  }),
  component({
    slug: "plan-picker", name: "Plan picker", type: "Cards", topic: "SaaS", backdrop: "lilac-ribbon", height: 350, file: "plan-picker",
    description: "Three plans, monthly or yearly. One frame travels to the plan you choose and the prices roll over.",
    motion: "Prices leave upwards or downwards, depending on whether they went down or up.",
    input: "Real radio buttons, so the arrow keys work",
    prompt: "Build a React plan picker with a monthly and yearly switch and a list of plans as radio buttons. A single highlighted frame slides to the chosen plan. When the billing term changes, each price rolls to its new value, up for yearly and down for monthly. Show the best saving next to Yearly, worked out from the prices.",
  }),
  component({
    slug: "image-reveal", name: "Image reveal", type: "Media", topic: "AI", backdrop: "ink-orbits", height: 350, file: "image-reveal",
    description: "A picture while it is being made. First a soft sketch, then sharp squares appear all over it.",
    motion: "The squares follow a fixed shuffle, so the detail grows everywhere at once instead of from top to bottom.",
    input: "Nothing to touch, it only needs the progress",
    prompt: "Build a React component for an image that is being generated. It takes the picture and a progress from 0 to 1. A blurred version fades in first, then squares of the sharp version grow in through an SVG clip path in a fixed shuffled order. A small label tells the stage and the percentage and drops out at the end, when the picture settles into its frame.",
  }),
  component({
    slug: "health-bar", name: "Health bar", type: "Feedback", topic: "Game", backdrop: "coral-waves", height: 240, file: "health-bar",
    description: "Shows what a hit has cost you. The lost part stays pale for a moment, then drains away.",
    motion: "Damage is instant and the trail is slow. For healing it is the other way round.",
    input: "Nothing to touch, it only needs a number",
    prompt: "Build a React health bar as a meter. On damage the main bar drops at once while a paler bar behind it waits and then drains to the same value. When healing, the pale bar jumps ahead and the main bar catches up. Shake the whole bar in proportion to the damage, float the amount above it, change the colour by share and let it beat when it is low.",
  }),
  component({
    slug: "cited-answer", name: "Cited answer", type: "Text", topic: "AI", backdrop: "mint-topo", height: 310, file: "cited-answer",
    description: "Touch a number and a marker runs through the words it proves, with the source right below.",
    motion: "The card stays where it is. Only its arrow travels, so your eyes do not have to search.",
    input: "Hover, tap, or Tab through the numbers",
    prompt: "Build a React answer with numbered sources. Pointing at a number, or focusing it, runs a highlighter through the words it belongs to with a background-size transition that works across lines. One card below shows the title, site and quote of that source, and its little arrow slides to the number. Give the numbers a larger touch area than they look.",
  }),
  component({
    slug: "live-pulse", name: "Live visitors", type: "Charts & numbers", topic: "Dashboard", backdrop: "ink-orbits", height: 260, file: "live-pulse",
    description: "A bar for every second, moving past in one steady stream with the newest in green.",
    motion: "A bar takes exactly as long to move one place as the time between two numbers, so it never stops and starts.",
    input: "Nothing to touch, it only needs numbers",
    prompt: "Build a React live chart that takes a list of values with ids. The newest bar grows in on the right while all bars slide one place to the left with linear timing equal to the update interval, so the movement looks continuous. Mark the newest bar, draw a dashed line at the peak and scale the bars to it.",
  }),
  template({
    slug: "scalar", name: "Scalar", topic: "SaaS", backdrop: "lilac-ribbon", height: 290,
    description: "A landing page for an AI visibility tool. The hero is a simulator you can use, and there is a full dashboard behind it.",
    demo: "https://yohanesnickscalar.vercel.app", folder: "scalar-ai", stack: "TanStack Start, React 19",
    sections: [["hero", "Hero"], ["problem", "Problem"], ["features", "Features"], ["case-study", "Case study"], ["pricing", "Pricing"], ["reviews", "Reviews"], ["cta", "Call to action"], ["footer", "Footer"]],
    parts: [["stream-text", "The answer in the hero"], ["source-trace", "Which source said it"], ["ranking", "Share of voice"], ["rolling-number", "Visibility score"]],
  }),
  component({
    slug: "context-meter", name: "Context window", type: "Charts & numbers", topic: "AI", backdrop: "sun-rays", height: 320, file: "context-meter",
    description: "What fills up the memory of the model, in squares. When it gets full it is compacted, and you see what came free.",
    motion: "Filling runs forwards and clearing runs backwards, like taking things out again.",
    input: "Hover a name, or Tab, to see only that part",
    prompt: "Build a React meter for the context window of a model as a grid of squares, coloured by instructions, files and chat. Every part gets at least one square. New squares pop in one after the other, and when the total drops they clear from the back while a chip says how much was freed. Pointing at a name in the legend dims all the others.",
  }),
  component({
    slug: "inventory-grid", name: "Inventory", type: "Inputs", topic: "Game", backdrop: "sun-weave", height: 330, file: "inventory-grid",
    description: "Drag things to another slot. If something is there already, the two trade places.",
    motion: "In your hand only the item is left, without its tile, so it feels like you picked it up.",
    input: "Drag, or move an item with the arrow keys",
    prompt: "Build a React inventory grid with items on slots. Items are absolutely positioned buttons that are dragged with pointer events, the slot under the pointer lights up, and dropping on a taken slot swaps the two with a spring. Outside the grid the item flies back. Arrow keys move the focused item by one slot and a status region says where it went. Tint each tile by rarity.",
  }),
  component({
    slug: "slant-panels", name: "Slanted panels", type: "Cards", topic: "Game", backdrop: "sky-clouds", height: 330, file: "slant-panels",
    description: "Characters share one stage, each on a slanted strip. Point at one and it steps forward while the rest make room.",
    motion: "The figures are not cut off by their own strip, so they lean over the edge into the one next door.",
    input: "Hover, tap or keyboard. Tap again to close",
    prompt: "Build a React row of slanted panels, each with its own colour, a CSS pattern (rays, dots or rings) and a cut-out figure. Skew the button itself and skew its content back, so the visible edge is also the hit edge. All panels are equal until one is opened with real mouse movement, a tap or the keyboard. Animate flex-grow, scale the open figure up and the others down with less colour, and widen a dark name tag to show one line about it. Never clip a figure to its panel. Ignore pointer events caused by a panel sliding under a mouse that stands still, and mouse events that follow a tap.",
  }),
  component({
    slug: "reward-track", name: "Reward track", type: "Feedback", topic: "Game", backdrop: "pink-petals", height: 340, file: "reward-track",
    description: "One number everybody pushes up together. Every goal it passes opens a gift you can claim.",
    motion: "The bar moves at one speed, so each gift can jump at the exact moment the bar gets to it.",
    input: "Claim with a click or Enter. Locked gifts say when they open",
    prompt: "Build a React milestone track that takes a value and a list of rewards with goals. Space the cards evenly although the goals are not, and give every stretch between two nodes its own scale. When the value grows, fill the bar with linear easing and compute for each newly passed goal when the bar reaches its node. Use that as the delay to light the node, open the card and make the picture jump. Open rewards have a claim button that turns into a tick. Announce unlocked rewards in a status region, and show everything at once with reduced motion.",
  }),
  component({
    slug: "festive-button", name: "Festive button", type: "Buttons", topic: "Game", backdrop: "lilac-arches", height: 300, file: "festive-button",
    description: "A button from a game menu, with a gold rim and a medal. Loud on the outside, easy to read in the middle.",
    motion: "It drops onto its own shadow when you press it, and the medal spins and throws sparks.",
    input: "A normal button, so everything a button can do still works",
    prompt: "Build a festive game button in React with plain CSS. Layer a dark slab, a gold gradient rim and a coloured face with one slanted clip-path, and put a round four-colour medal with an emblem over the left edge. Keep a dot pattern to the right of the label, so the words always sit on a plain area. On hover it lifts, a streak of light crosses the face and the medal makes one turn. While pressed it drops onto the slab, and a click throws sparks from behind the medal. Pass all native button props through, support disabled, a clear focus ring and reduced motion.",
  }),
  component({
    slug: "word-odds", name: "Word odds", type: "Text", topic: "AI", backdrop: "lilac-ribbon", height: 300, file: "word-odds",
    description: "See where the model was guessing. Open a marked word and pick what it could have said instead.",
    motion: "The less sure it was, the stronger the colour. The bars in the menu show how close it was.",
    input: "Click a word, Escape closes the menu",
    prompt: "Build a React text where every word knows the alternatives a language model had and their chances. Words below a threshold are marked, stronger the less likely they were. Clicking a word opens a menu under it that never leaves the card, with a bar for each option. Choosing one swaps the word with a small jump and gives the focus back. Escape closes the menu.",
  }),
  component({
    slug: "setup-list", name: "Setup checklist", type: "Lists", topic: "SaaS", backdrop: "mint-topo", height: 340, file: "setup-list",
    description: "The first steps of a new account. Finish one and it is ticked, crossed out, and the next one opens.",
    motion: "The tick comes first and the next step a moment later, because two things at once are hard to follow.",
    input: "Click, or Tab and Enter",
    prompt: "Build a React onboarding checklist. One step is open at a time with a line of text and one button. Pressing it draws a tick, runs a line through the title, fills a progress ring and, after a short pause, opens the next unfinished step. When all are done the ring turns into a tick.",
  }),
  component({
    slug: "prize-wheel", name: "Prize wheel", type: "Buttons", topic: "Game", backdrop: "coral-terrazzo", height: 350, file: "prize-wheel",
    description: "Give it a spin. A little flap is knocked by every pin that goes by, until it stops.",
    motion: "The flap reads the real angle of the wheel, so it slows down together with it.",
    input: "One button, and the winner can be drawn on your server",
    prompt: "Build a React prize wheel with a conic gradient and pictures. Pick the winner first, then turn the wheel several full rounds to a random spot in that slice with a long ease-out. While it turns, read its computed rotation every frame and kick the pointer flap each time a pin passes. Announce the prize in a status region. With reduced motion, show the result at once.",
  }),
  component({
    slug: "metric-grid", name: "Metric grid", type: "Cards", topic: "Dashboard", backdrop: "sun-rays", height: 290, file: "metric-grid",
    description: "Four numbers in a square. Press one and it takes the room, with its chart.",
    motion: "The columns and rows change size, so the others make way instead of being covered.",
    input: "Press a tile, press again to close",
    prompt: "Build a React grid of four metric tiles. Clicking one animates grid-template-columns and rows with fr units, so the tile takes about two thirds of both directions while the others shrink but stay readable. The open tile fades in a sparkline from its own data.",
  }),
  component({
    slug: "ability-bar", name: "Ability bar", type: "Buttons", topic: "Game", backdrop: "mint-topo", height: 220, file: "ability-bar",
    description: "Four spells that need time to recover. A dark cover opens like a clock, and the button jumps when it is ready.",
    motion: "Pressing too early gives a small shake of the head, so you know it was heard.",
    input: "Click, or press 1 to 4",
    prompt: "Build a React ability bar. Using an ability starts its cooldown: a dark conic gradient sweeps open through a registered custom property, a number counts down, and the button pops with a ring when it is ready. Pressing it too early shakes it. Buttons stay focusable with aria-disabled, tell the time left in their label, and number keys work while the bar has focus.",
  }),
  component({
    slug: "command-menu", name: "Command menu", type: "Navigation", topic: "SaaS", backdrop: "lilac-arches", height: 310, file: "command-menu",
    description: "Type to find an action. The list closes up around what is left and shows which letters matched.",
    motion: "One highlight slides between the rows, for the mouse and the arrow keys alike.",
    input: "Type, arrow keys, Enter",
    prompt: "Build a React command menu as an ARIA combobox with a listbox. Typing filters the commands and marks the matching letters. A single highlight moves to the active row with a transform. The panel height follows the number of results. Arrow keys wrap around and Enter runs the command.",
  }),
  component({
    slug: "level-bar", name: "Level up", type: "Feedback", topic: "Game", backdrop: "sun-rays", height: 240, file: "level-bar",
    description: "Points come in, the bar fills up, and at the end the badge flips over to the next level.",
    motion: "It fills to the end first, then turns the badge, and only then adds what is left over.",
    input: "Nothing to touch, it only needs the total",
    prompt: "Build a React level bar that takes the total points. When new points cross a level, animate in three steps: fill the bar to the end, flip the badge to the new number with a burst of pieces while the bar jumps back to empty without a transition, then fill the remainder. Show the gained points as a small chip and announce the new level.",
  }),
  component({
    slug: "compare-bars", name: "Comparison bars", type: "Charts & numbers", topic: "Dashboard", backdrop: "pink-petals", height: 310, file: "compare-bars",
    description: "This year, and one switch to see last year next to it. Hover a month and the header counts only that one.",
    motion: "The second bar waits behind the first and steps out, so you see which belongs to which.",
    input: "A switch, and Tab through the months",
    prompt: "Build a React bar chart for one period with a switch that compares it with an earlier one. When it turns on, each bar narrows to the right half while a paler bar slides out from behind it to its own height, one after the other. Show the change in percent in the header, for all bars or for the one under the pointer.",
  }),
  component({
    slug: "combo-counter", name: "Combo counter", type: "Feedback", topic: "Game", backdrop: "lilac-arches", height: 290, file: "combo-counter",
    description: "Keep hitting. The number jumps, the word gets better, and the bar shows how long you have for the next one.",
    motion: "The clock is the animation itself. When the bar has run out, the combo ends, without a timer in the code.",
    input: "It only needs the number of hits",
    prompt: "Build a React combo counter that takes the total number of hits. Every new hit makes the number jump with a tilt that switches sides, and restarts a time bar as a CSS animation. When that animation ends the combo is over and the best one is shown. Words and colours change at set numbers of hits.",
  }),
  template({
    slug: "mira", name: "Mira", topic: "Mobile app", backdrop: "pink-petals", height: 340,
    description: "A landing page for an AI dating coach. Visitors can chat, swipe and plan a date before they sign up.",
    demo: "https://yohanesnickmiradating.vercel.app", folder: "mira-dating", stack: "React 19, Vite, GSAP",
    sections: [["hero", "Hero"], ["chapters", "Four chapters"], ["statement", "Statement"], ["privacy", "Privacy"], ["stories", "Stories"], ["cta", "Call to action"]],
    parts: [["swipe-deck", "Chapter one"], ["elastic-slider", "Tone, in the hero chat"]],
  }),
  component({
    slug: "joystick", name: "Joystick", type: "Inputs", topic: "Game", backdrop: "mint-leaf", height: 290, file: "joystick",
    description: "A thumb stick for touch screens. The rim lights up on the side you push to, and it swings back when you let go.",
    motion: "The thumb follows without delay while you hold it. Only letting go has a spring.",
    input: "Drag, or hold the arrow keys",
    prompt: "Build a React virtual joystick. Pointer events with capture move the thumb, limited to the rim, and report x and y from -1 to 1. A piece of the rim lights up in the direction of the push, as strong as the push. Letting go springs the thumb back with overshoot and reports 0, 0. Holding arrow keys works too, also two at once, and losing focus lets go.",
  }),
  component({
    slug: "save-bar", name: "Unsaved changes bar", type: "Feedback", topic: "SaaS", backdrop: "sky-steps", height: 280, file: "save-bar",
    description: "Comes up when something changed, counts the changes, and shakes if you try to leave without saving.",
    motion: "The dot that says unsaved grows into the tick that says saved.",
    input: "Buttons, and it announces itself",
    prompt: "Build a React save bar that takes the number of unsaved changes. It springs up from the bottom when there are any, with Reset and Save. Saving awaits a promise, then the small dot grows into a circle with a drawn tick and the bar leaves. If saving fails the bar stays. A nudge prop makes it shake when someone tries to leave.",
  }),
  component({
    slug: "date-range", name: "Date range picker", type: "Inputs", topic: "Dashboard", backdrop: "coral-terrazzo", height: 360, file: "date-range",
    description: "Drag across the days, or click the first and the last one. A bar stretches after you.",
    motion: "Each week has one bar with two free ends, so it stretches towards the day you reach.",
    input: "Drag, two clicks, or arrow keys and Enter",
    prompt: "Build a React date range picker for one month. Dragging across days selects them, and so do two separate clicks with a preview in between. Draw the selection as one bar per week whose left and right edges transition on their own. Use a roving tabindex so arrow keys move between days, and format dates with Intl.",
  }),
  component({
    slug: "seat-stepper", name: "Seat stepper", type: "Inputs", topic: "SaaS", backdrop: "sun-weave", height: 260, file: "seat-stepper",
    description: "Add a seat and someone takes it. When the row is full the rest becomes a number.",
    motion: "An empty seat takes no room, so the row stays in the middle while it fills.",
    input: "Buttons, typing, or up and down",
    prompt: "Build a React seat stepper with minus and plus buttons around a number you can also type. Each seat shows an avatar that pops in with a small overshoot, up to a maximum, after which a +N circle counts on. The total price rolls up or down with the direction of the change.",
  }),
  component({
    slug: "data-table", name: "Sortable table", type: "Lists", topic: "Dashboard", backdrop: "mint-leaf", height: 290, file: "data-table",
    description: "Sort by any column and the rows travel to their new place. Select a few and a bar with actions comes up.",
    motion: "It is a real table. The rows are moved first and then animated from where they were.",
    input: "Buttons and checkboxes, all with the keyboard",
    prompt: "Build a React data table with a real table element, sortable headers with aria-sort and a checkbox per row. After sorting, measure each row and animate it from its old position to its new one with the Web Animations API. When rows are selected, a dark bar slides up from the bottom with the count and actions.",
  }),
  component({
    slug: "api-key", name: "Self-hiding API key", type: "Text", topic: "SaaS", backdrop: "ink-orbits", height: 230, file: "api-key",
    description: "Show it and the dots roll over into letters. A few seconds later it hides itself again.",
    motion: "A thin line runs out at the bottom, so you know how long you have.",
    input: "Show, hide and copy buttons",
    prompt: "Build a React API key field that shows the first letters and hides the rest behind dots. Show rolls each dot up and its letter in, one after the other. A line along the bottom runs out, then the key hides itself. Keep the hidden letters out of the page and offer a copy button that works without showing the key.",
  }),
  component({
    slug: "gauge", name: "Gauge", type: "Charts & numbers", topic: "Dashboard", backdrop: "sky-clouds", height: 330, file: "gauge",
    description: "A dial with a needle that swings a little too far before it settles, like a real one.",
    motion: "The marks light up as the needle goes past, not all at once.",
    input: "Nothing to touch, it only needs a number",
    prompt: "Build a React gauge in SVG with a 240 degree dial of tick marks and a needle. Changing the value rotates the needle with an overshoot, while the ticks up to that value light up one after the other. The last ticks use warning colours. Use the meter role.",
  }),
  component({
    slug: "invite-field", name: "Invite by email", type: "Inputs", topic: "SaaS", backdrop: "pink-petals", height: 270, file: "invite-field",
    description: "Type an address and it turns into a person. Paste ten and it sorts out the good ones.",
    motion: "Anything that is not an address stays in the field and gives a short shake.",
    input: "Space, comma or Enter adds, Backspace removes",
    prompt: "Build a React invite field. An address becomes a chip on space, comma or Enter, and pasting a list adds every valid one and leaves the rest in the input with a shake. Backspace in the empty input removes the last chip. The button counts the people and, after sending, turns green while a paper plane flies through.",
  }),
  template({
    slug: "norte", name: "Norte", topic: "Agency", backdrop: "sun-weave", height: 330,
    description: "An editorial site for a fashion and beauty agency. The giant wordmark shrinks into the logo as you scroll.",
    demo: "https://yohanesnicknorte.vercel.app", folder: "norte-studio", stack: "React 19, Vite",
    sections: [["hero", "Prologue"], ["about", "About"], ["services", "Services"], ["cases", "Selected work"], ["backstage", "Backstage"], ["contact", "Contact"], ["footer", "Footer"]],
  }),
  component({
    slug: "side-nav", name: "Folding side menu", type: "Navigation", topic: "Dashboard", backdrop: "coral-waves", height: 310, file: "side-nav",
    description: "A side menu that folds down to its icons. The labels come back as you hover.",
    motion: "Counts move from the end of the row up to the icon, so nothing gets lost.",
    input: "A button folds it, Tab goes through",
    prompt: "Build a React sidebar that folds from labels to icons only. The width springs, labels fade one after the other and counters move to the corner of the icon. One highlight slides to the current page. When folded, hovering or focusing a row shows its label next to it.",
  }),
  component({
    slug: "usage-meter", name: "Plan usage", type: "Feedback", topic: "SaaS", backdrop: "lilac-arches", height: 330, file: "usage-meter",
    description: "What fills up the plan, in one bar. Get close to the limit and it makes room for a way out.",
    motion: "Over the limit the bar knocks against its end.",
    input: "Hover a row to find it in the bar",
    prompt: "Build a React usage meter with one bar divided into coloured parts and a legend. Parts change width with a short delay between them. Past a warning level a message with a button opens below, and past the limit the bar gives a small knock and the message changes colour. Hovering a legend row dims the other parts.",
  }),
  component({
    slug: "funnel", name: "Conversion funnel", type: "Charts & numbers", topic: "Dashboard", backdrop: "sun-rays", height: 320, file: "funnel",
    description: "Where people drop out, as one shape. Point at a step and it says how many went on.",
    motion: "The whole shape bends to the new month in one move.",
    input: "Hover, or Tab through the steps",
    prompt: "Build a React funnel chart from a list of steps. Draw every step as an SVG path that starts at its own height and ends at the height of the next, with soft shoulders. Hovering or focusing a step shows the share that went on and how many left. New data morphs the paths with a CSS transition on d.",
  }),
  component({
    slug: "workspace-switcher", name: "Workspace switcher", type: "Navigation", topic: "SaaS", backdrop: "mint-topo", height: 290, file: "workspace-switcher",
    description: "Unrolls out of its own button. Choose another workspace and the logo turns over.",
    motion: "The panel is cut open from the top edge, so nothing inside gets squashed.",
    input: "Arrow keys, Enter, Escape",
    prompt: "Build a React workspace switcher. The button shows the current workspace, and a panel unrolls beneath it with clip-path while the rows slide in one after the other. Choosing one closes the panel, flips the logo like a card and rolls in the new name. Arrow keys move, Escape closes and focus returns to the button.",
  }),
  component({
    slug: "filter-tokens", name: "Filter tokens", type: "Inputs", topic: "Dashboard", backdrop: "sky-steps", height: 260, file: "filter-tokens",
    description: "Filters you can read as a sentence. Press one to change its value, or take it away.",
    motion: "A removed token folds up first, so the next ones slide over instead of jumping.",
    input: "Click, Tab, Escape closes the menu",
    prompt: "Build a React filter bar. Each filter is a token that reads like Status is Active. Clicking it goes to the next value, which rolls in, and a cross removes it by animating its width to zero. A Filter button opens a small menu with the fields that are not used yet, and new tokens spring in.",
  }),
  component({
    slug: "upload-list", name: "Upload list", type: "Feedback", topic: "SaaS", backdrop: "coral-terrazzo", height: 330, file: "upload-list",
    description: "Every row is its own progress bar. When one fails it says so and waits for you.",
    motion: "Progress arrives in jumps and is smoothed, so the bar keeps moving.",
    input: "Remove or retry with a button",
    prompt: "Build a React upload list driven by progress values. The background of each row fills up as its progress bar, next to a ring that closes and turns into a tick. Smooth the steps between updates with a linear transition. A failed row changes colour, keeps its progress and offers a retry button.",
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
  component({
    slug: "allocation-ring", name: "Allocation ring", type: "Charts & numbers", topic: "Finance", backdrop: "lilac-arches", height: 300, file: "allocation-ring",
    description: "Where the money is. Point at a slice and it swells while the middle tells you its share.",
    motion: "Every slice is one circle with a dash. Rebalancing only changes the dash, so the slices push each other round.",
    input: "Hover, tap or Tab through the list",
    prompt: "Build a React donut chart for a portfolio. Draw each part as an SVG circle with pathLength 100 and stroke-dasharray so CSS can animate changes. Hovering a slice or its row in the legend thickens it, dims the others and swaps the text in the middle to its name and percentage.",
  }),
  template({
    slug: "maren", name: "Maren", topic: "Store", backdrop: "coral-waves", height: 340,
    description: "A beauty storefront. Pick the skin tone closest to yours and see every shade on it before you buy.",
    demo: "https://yohanesnickmarenbotanical.vercel.app", folder: "maren-botanical", stack: "React 19, Vite",
    sections: [["hero", "Campaign"], ["bestsellers", "Bestsellers"], ["shade-finder", "Shade finder"], ["skincare", "Skincare"], ["body-care", "Body care"], ["sets", "Sets"], ["reviews", "Reviews"], ["rewards", "Rewards"]],
    parts: [["card-carousel", "Shade finder"]],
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
  component({
    slug: "like-button", name: "Like button", type: "Buttons", backdrop: "ink-orbits", height: 250, file: "like-button",
    description: "The heart squeezes, pops and throws confetti in two rings.",
    motion: "The heart shrinks first. That short wind-up is what makes the pop feel strong.",
    input: "A toggle button with the count in its label",
    prompt: "Build a React like button. On like, the heart shrinks, then overshoots while small dots fly out in two rings and fade. The count rolls up by one. Unliking is quiet.",
  }),
  template({
    slug: "sorrel", name: "Sorrel", topic: "Agency", backdrop: "mint-leaf", height: 300,
    description: "A company site for an interior design studio. Drag the hero to see a hotel lobby before and after the work.",
    demo: "https://yohanesnicksorrel.vercel.app", folder: "sorrel-studio", stack: "React 19, Vite",
    sections: [["hero", "Hero"], ["clients", "Clients"], ["projects", "Projects"], ["services", "Services"], ["planner", "Project planner"], ["studio", "Studio"], ["journal", "Journal"], ["faq", "Questions"]],
    parts: [["before-after", "In the hero"]],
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

/** Stable, intentionally mixed editorial order for browsing (not a per-load shuffle).
 *  Lead with landing pages, Game, AI and Dashboard; let Experimental appear
 *  farther down at varied intervals. The source catalog/MCP order stays intact.
 *  New entries still appear at the end until they receive an editorial slot. */
const galleryOrder = [
  "scalar", "bot-companion", "slant-panels", "activity-heatmap", "loot-chest",
  "voice-orb", "metric-grid", "tricrest", "festive-button", "card-hand", "model-switcher", "thinking-steps", "live-pulse",
  "inventory-grid", "booster-pack", "cited-answer", "norte", "agent-timeline", "health-bar",
  "compare-bars", "image-reveal", "reward-track", "date-range", "dot-buddy",
  "data-table", "ability-bar", "approval-card", "gauge", "grove-hris",
  "edit-review", "dev-terminal", "receipt-list", "hourglass-loader", "filter-tokens", "command-menu",
  "scramble-text", "source-trace", "price-alert", "reorder-list", "copy-button",
  "hoop-upload", "expand-gallery", "mira", "funnel", "word-odds",
  "dock", "photo-zine", "hero-select", "context-meter", "level-bar", "upload-list", "order-book",
  "combo-counter", "coin-flip", "card-carousel", "code-diff", "candle-chart", "sorrel",
  "plan-picker", "prize-wheel", "chat-launcher", "prompt-box", "elastic-slider", "before-after",
  "save-bar", "paper-shredder", "api-key", "allocation-ring", "rolling-number",
  "amount-keypad", "elastic-tabs", "tunas", "workspace-switcher", "hold-to-confirm",
  "like-button", "vinyl-scrubber", "usage-meter", "swipe-deck", "stream-text",
  "tilt-card", "swap-card", "sticker-peel", "file-explorer", "invite-field", "setup-list", "card-freeze",
  "maren", "accordion", "ranking", "slide-to-send", "pin-input",
  "joystick", "patch-bay", "spark-line", "side-nav", "growth-planner",
  "theme-switch", "toast-stack", "seat-stepper", "toilet-delete", "status-pill",
];
const galleryRank = new Map(galleryOrder.map((slug, index) => [slug, index]));
export const galleryItems = [...items].sort((a, b) =>
  (galleryRank.get(a.slug) ?? galleryOrder.length) - (galleryRank.get(b.slug) ?? galleryOrder.length)
);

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
