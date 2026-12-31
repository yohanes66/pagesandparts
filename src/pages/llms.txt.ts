import type { APIRoute } from "astro";
import { components, templates, site, href, topicOf } from "../content";
import { absolute, galleryMeta } from "../seo";

export const GET: APIRoute = () => {
  // Derived from the same catalog as the gallery, avoiding stale counts and URLs.
  const groups = new Map<string, typeof components>();
  for (const item of components) {
    const topic = topicOf(item) ?? item.type;
    if (!groups.has(topic)) groups.set(topic, []);
    groups.get(topic)!.push(item);
  }
  const lines = [
    "# Pages & Parts",
    "",
    `> ${galleryMeta.all.description}`,
    "",
    "An independent library by Yohanes Nico Kristiawan for product designers, design engineers and developers. Components use React and plain CSS; each detail page explains its motion and input and includes source code and an installation command. Templates are complete website or app starting points, not hosted production services.",
    "",
    "## Start here",
    "",
    `- [Gallery](${site.url}/): Browse ${components.length} components and ${templates.length} templates.`,
    `- [Components](${absolute("/components")}): Interactive previews, adjustable behavior and original React/CSS code.`,
    `- [Templates](${absolute("/templates")}): Complete projects, screen previews and setup commands.`,
    `- [About and usage](${absolute("/about")}): What the library includes, license and how to use it.`,
    `- [MCP setup](${absolute("/mcp-guide")}): Connect Codex, Claude Code and other compatible coding agents; no API key, read-only.`,
    `- [GitHub source](https://github.com/${site.components}): Component registry and project documentation.`,
    `- [Template source](https://github.com/${site.templates}): Full template repositories.`,
    `- [MIT license](https://github.com/${site.components}/blob/main/LICENSE): Source-code license; third-party logos and demo assets may have separate terms.`,
    "",
    "## Templates",
    "",
    ...templates.map((item) => `- [${item.name}](${absolute(href(item))}): ${item.description} Built with ${item.stack}.`),
    "",
    ...[...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).flatMap(([topic, list]) => [
      `## Components: ${topic}`, "",
      ...list.map((item) => `- [${item.name}](${absolute(href(item))}): ${item.description} ${item.motion}`),
      "",
    ]),
    "## Integration",
    "",
    `MCP endpoint: ${absolute("/mcp")} (Streamable HTTP, read-only). Use the setup guide for client-specific commands. Components can also be installed from the shadcn registry or copied manually. Demo interactions use sample or simulated data; integrate application callbacks and a real backend where needed.`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
