import { command, components, href, site, templates, topicOf } from "../src/content.ts";
import type { Component, Item, Template } from "../src/content.ts";

const normalize = (value: string) => value.toLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const aliases: Record<string, string[]> = {
  crypto: ["finance", "token", "trading", "swap", "candle chart", "order book"], trading: ["finance", "order book", "candle chart"],
  fintech: ["finance", "payment", "balance"], stock: ["finance", "candle chart", "price"],
  dashboard: ["charts numbers", "metric", "chart", "order book", "data table", "balance"],
  chart: ["charts numbers", "graph", "metric"], graph: ["charts numbers", "chart"],
  hud: ["game", "health bar", "ability bar", "combo"], gaming: ["game"],
  chatbot: ["ai", "chat", "prompt"], assistant: ["ai", "bot", "chat"],
  form: ["inputs", "input"], menu: ["navigation", "nav"],
  ecommerce: ["store", "shop"], shopping: ["store", "shop"],
  landing: ["template", "landing page"], website: ["template", "landing page"], developer: ["developer tools", "terminal", "code diff", "file explorer"], code: ["developer tools", "terminal", "code diff", "file explorer"], model: ["model switcher", "model selection"],
};
const stopWords = new Set(["a", "an", "the", "for", "to", "with", "and", "of", "ui", "component", "components", "template", "templates", "build", "make", "create"]);

const indexItem = (item: Item) => ({
  item,
  name: normalize(item.name + " " + item.slug),
  tags: normalize([topicOf(item), item.kind, item.kind === "component" ? item.type : item.stack].filter(Boolean).join(" ")),
  text: normalize([item.description, item.kind === "component" ? [item.motion, item.input].join(" ") : item.sections.map(([, label]) => label).join(" ")].join(" ")),
});
const componentIndex = components.map(indexItem);
const templateIndex = templates.map(indexItem);
type Indexed = ReturnType<typeof indexItem>;

type Search = { query?: string; topic?: string; type?: string; limit?: number; offset?: number };
function score(entry: Indexed, query: string) {
  if (!query) return 1;
  const tokens = [...new Set(query.split(" ").filter((token) => !stopWords.has(token)))];
  if (!tokens.length) return 1;
  let result = entry.name.includes(query) ? 24 : 0;
  for (const token of tokens) {
    const variants = [token, ...(aliases[token] ?? [])];
    let best = 0;
    for (const [i, variant] of variants.entries()) {
      const term = normalize(variant);
      const weight = i === 0 ? 1 : 0.88;
      // Prefer exact slug/title, then category/topic, then description.
      const matches = entry.name.includes(term) ? 9 : entry.tags.includes(term) ? 6 : entry.text.includes(term) ? 2 : 0;
      best = Math.max(best, weight * matches);
    }
    result += best;
  }
  return result;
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
  const ranked = index.filter((entry) => matchesFilter(entry, input))
    .map((entry, order) => ({ entry, order, score: score(entry, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order);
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
    integration: "React + plain CSS. Place the TSX and CSS files together, inspect the exported props, and supply any required images or data yourself. Preserve the MIT license notice. Demo illustrations and third-party logos are not included.",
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
