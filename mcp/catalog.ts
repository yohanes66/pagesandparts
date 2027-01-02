import { command, components, href, site, templates, topicOf } from "../src/content.ts";
import type { Component, Item, Template } from "../src/content.ts";

const normalize = (value: string) => value.toLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const aliases: ReadonlyMap<string, readonly string[]> = new Map(Object.entries({
  crypto: ["finance", "token", "trading", "swap", "candle chart", "order book"], trading: ["finance", "order book", "candle chart"],
  fintech: ["finance", "payment", "balance"], stock: ["finance", "candle chart", "price"],
  dashboard: ["charts numbers", "metric", "chart", "order book", "data table", "balance"],
  chart: ["charts numbers", "graph", "metric"], graph: ["charts numbers", "chart"],
  hud: ["game", "health bar", "ability bar", "combo"], gaming: ["game"],
  chatbot: ["ai", "chat", "prompt"], assistant: ["ai", "bot", "chat"],
  form: ["inputs", "input"], menu: ["navigation", "nav"],
  ecommerce: ["store", "shop"], shopping: ["store", "shop"],
  landing: ["template", "landing page"], website: ["template", "landing page"], developer: ["developer tools", "terminal", "code diff", "file explorer"], code: ["developer tools", "terminal", "code diff", "file explorer"], model: ["model switcher", "model selection"],
  // Indonesian synonyms; no external translation or inference service.
  komponen: [], kartu: ["card", "cards", "deck"], permainan: ["game"], gim: ["game"], pemain: ["game", "hero", "character"],
  inventaris: ["inventory"], tas: ["inventory"], senjata: ["ability", "inventory"], jurus: ["ability", "spell", "combo"],
  nyawa: ["health", "health bar"], darah: ["health", "health bar"], kesehatan: ["health"], hadiah: ["reward", "chest", "prize"],
  peti: ["chest"], kombo: ["combo"], progres: ["progress", "level", "track"], kemajuan: ["progress", "level", "track"],
  belajar: ["education", "learning", "lesson", "level", "xp"], pembelajaran: ["education", "learning", "lesson", "xp"],
  pendidikan: ["education", "learning"], sekolah: ["school", "education"], pelajaran: ["lesson", "education"],
  unggah: ["upload"], mengunggah: ["upload"], unggahan: ["upload"], berkas: ["file", "document"], dokumen: ["document", "file"],
  hapus: ["delete", "remove", "shredder", "flush"], unduh: ["download"], grafik: ["chart", "graph", "metric"], bagan: ["chart"],
  dasbor: ["dashboard", "metric"], keuangan: ["finance"], kripto: ["crypto", "finance", "token"], perdagangan: ["trading", "finance"],
  saham: ["stock", "finance", "price"], harga: ["price"], tabel: ["table"], tombol: ["button"], masukan: ["input"],
  percakapan: ["chat", "prompt"], obrolan: ["chat"], asisten: ["assistant", "ai", "bot"], kecerdasan: ["ai"],
  pencarian: ["search", "command menu"], tema: ["theme"], gelap: ["dark"], kalender: ["calendar", "date", "heatmap"],
  sertifikat: ["badge", "reward"], peringkat: ["ranking"], memilih: ["select", "picker"], karakter: ["character", "hero"],
  sobek: ["tear"], bungkus: ["pack"], stiker: ["sticker"], tempel: ["stick", "place"], kelupas: ["peel"], foto: ["photo", "image"], gambar: ["image", "photo"], buku: ["book", "zine"], toko: ["store", "shop"],
  templat: ["template"], situs: ["website", "landing page"], lms: ["learning", "education"],
}));
const stopWords = new Set(["a", "an", "the", "for", "to", "with", "and", "of", "ui", "component", "components", "template", "templates", "build", "make", "create", "i", "want", "need", "find", "show", "please", "me", "my", "komponen", "untuk", "dan", "yang", "dari", "dengan", "di", "ke", "buat", "bikin", "cari", "carikan", "saya", "aku", "butuh", "mau", "tolong", "sebuah", "ini", "itu", "pake", "pakai", "bisa", "seperti"]);

// Small, curated semantic tags for reusable parts whose gallery copy is deliberately short.
const semanticTags = new Map<string, string>([
  ["level-bar", "learning progress xp education level"], ["reward-track", "learning progress xp education rewards"],
  ["activity-heatmap", "education learning progress calendar streak"], ["setup-list", "progress checklist tasks mission"],
  ["rolling-number", "learning education streak counter"], ["inventory-grid", "game items bag equipment inventory"],
  ["card-hand", "game card deck hand battle"], ["health-bar", "game hp health damage"], ["ability-bar", "game skill spells cooldown"],
  ["combo-counter", "game combo streak"], ["loot-chest", "game reward chest"], ["model-switcher", "ai chat model selector"],
  ["prompt-box", "ai chat message assistant"], ["chat-launcher", "ai chat assistant"], ["bot-companion", "ai chat robot assistant"],
  ["hoop-upload", "upload file attachment"], ["upload-list", "upload file attachment"], ["file-explorer", "files folder code directory"],
  ["booster-pack", "booster pack collectible card tear foil epic holographic pack opening"], ["sticker-peel", "sticker peel stick image upload notebook die cut"], ["photo-zine", "photo book page turn"], ["toilet-delete", "delete file flush remove"], ["paper-shredder", "delete document file shred"],
  ["tunas", "learning education progress lms school"], ["tricrest", "game card battle deck"], ["grove-hris", "dashboard hr human resources"],
]);
const field = (value: string) => {
  const normalized = normalize(value);
  return { phrase: " " + normalized + " ", words: new Set(normalized.split(" ")) };
};
const indexItem = (item: Item) => ({
  item,
  exactName: normalize(item.name),
  exactSlug: normalize(item.slug),
  name: field(item.name + " " + item.slug),
  tags: field([topicOf(item), item.kind, item.kind === "component" ? item.type : item.stack, semanticTags.get(item.slug)].filter(Boolean).join(" ")),
  text: field([item.description, item.kind === "component" ? [item.motion, item.input].join(" ") : item.sections.map(([, label]) => label).join(" ")].join(" ")),
});
const componentIndex = components.map(indexItem);
const templateIndex = templates.map(indexItem);
type Indexed = ReturnType<typeof indexItem>;

type Search = { query?: string; topic?: string; type?: string; limit?: number; offset?: number };
// Full-token matching avoids accidental matches like "ai" inside "paid".
const hasTerm = (indexed: ReturnType<typeof field>, term: string) =>
  term.includes(" ") ? indexed.phrase.includes(" " + term + " ") :
    indexed.words.has(term) || (term.length > 2 && indexed.words.has(term + "s"));

function queryTerms(query: string) {
  return [...new Set(query.split(" ").filter((token) => token && !stopWords.has(token)))].map(token => {
    const variants = new Set([token, ...(aliases.get(token) ?? [])]);
    if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) variants.add(token.slice(0, -1));
    return [...variants].map((term, index) => ({ term: normalize(term), weight: index === 0 ? 1 : 0.82 }));
  });
}
function score(entry: Indexed, query: string, terms: ReturnType<typeof queryTerms>) {
  if (!terms.length) return { value: 1, coverage: 0 };
  const exact = entry.exactSlug === query || entry.exactName === query;
  let value = exact ? 48 : hasTerm(entry.name, query) ? 24 : 0;
  let coverage = 0;
  for (const variants of terms) {
    let best = 0;
    for (const {term, weight} of variants) {
      const matches = hasTerm(entry.name, term) ? 12 : hasTerm(entry.tags, term) ? 7 : hasTerm(entry.text, term) ? 3 : 0;
      best = Math.max(best, weight * matches);
    }
    if (best) coverage++;
    value += best;
  }
  return { value: value + coverage * 8, coverage };
}

function matchesFilter(entry: Indexed, input: Search) {
  const topic = normalize(input.topic ?? "");
  const type = normalize(input.type ?? "");
  return (!topic || normalize(topicOf(entry.item) ?? "") === topic) &&
    (!type || (entry.item.kind === "component" && normalize(entry.item.type) === type));
}

const publicUrl = (item: Item) => new URL(href(item), site.url).href;
const licenseUrl = `https://github.com/${site.components}/blob/main/LICENSE`;
const componentSummary = (item: Component) => ({
  slug: item.slug, name: item.name, type: item.type, topic: topicOf(item) ?? null,
  description: item.description, motion: item.motion, preview_url: publicUrl(item),
  install_command: command(item),
});
const templateSummary = (item: Template) => ({
  slug: item.slug, name: item.name, topic: item.topic, description: item.description,
  stack: item.stack, preview_kind: item.app ? "application" : "website", preview_url: publicUrl(item), live_demo_url: item.demo,
  install_command: command(item),
});

function search(index: Indexed[], input: Search, summarize: (item: Item) => object) {
  const query = normalize(input.query ?? "");
  if (input.query?.trim() && !query) return { total: 0, count: 0, next_offset: null, results: [] };
  const terms = queryTerms(query);
  const candidates = index.filter((entry) => matchesFilter(entry, input))
    .map((entry, order) => ({ entry, order, ...score(entry, query, terms) }))
    .filter((entry) => entry.coverage > 0 || !terms.length);
  // Prefer candidates covering the request, not merely an incidental word.
  // If no candidate matches all terms, keep the best coverage tier.
  const maxCoverage = candidates.reduce((max, entry) => Math.max(max, entry.coverage), 0);
  const ranked = candidates.filter(entry => entry.coverage === maxCoverage)
    .sort((a, b) => b.value - a.value || a.order - b.order);
  const offset = input.offset ?? 0, limit = input.limit ?? 12;
  const results = ranked.slice(offset, offset + limit).map(({entry}) => summarize(entry.item));
  return { total: ranked.length, count: results.length, next_offset: offset + results.length < ranked.length ? offset + results.length : null, results };
}

export function searchComponents(input: Search) {
  return { ...search(componentIndex, input, (item) => componentSummary(item as Component)),
    types: [...new Set(components.map((item) => item.type))], topics: [...new Set(components.map(topicOf).filter(Boolean))] };
}
export function listTemplates(input: Search) {
  return { ...search(templateIndex, input, (item) => templateSummary(item as Template)),
    topics: [...new Set(templates.map((item) => item.topic))] };
}
export function getComponent(slug: string) {
  const item = components.find((item) => item.slug === slug);
  if (!item) return null;
  return {
    ...componentSummary(item), input: item.input, prompt: item.prompt,
    source_url: `https://github.com/${site.components}/tree/main/src/parts`,
    files_url: `${site.url}/mcp-code/${item.slug}.json`, license: "MIT", license_url: licenseUrl,
    integration: "React + plain CSS in a modern browser (ES2023 APIs). Place the TSX and CSS files together, inspect the exported props, and supply any required images or data yourself. Preserve the MIT license notice. Demo illustrations and third-party logos are not included.",
  };
}
export function getTemplate(slug: string) {
  const item = templates.find((item) => item.slug === slug);
  if (!item) return null;
  return {
    ...templateSummary(item),
    repository_url: `https://github.com/${site.templates}/tree/main/apps/${item.folder}`,
    sections: item.sections.map(([slug, label]) => ({ slug, label })),
    components: (item.parts ?? []).map(([slug, where]) => ({ slug, where })),
    setup_commands: [command(item), `cd ${item.slug}`, "npm ci", "npm run dev"],
    license: "MIT (code); consult the template repository for asset-specific terms.",
    integration: item.app ? `Read the app README. ${item.appGuidance ?? "Replace the fictional demo data with your own and connect a secure backend if real data is required."} This is a separate standalone app, not code automatically copied into an existing project.` : "Read the template README, replace demo branding, copy, and imagery with your own, and preserve copyright/license notices. The template is a separate project, not code copied into an existing project automatically.",
  };
}
