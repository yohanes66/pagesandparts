import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { site } from "../src/content.ts";
import { getComponent, getTemplate, listTemplates, searchComponents } from "./catalog.ts";

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const result = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });
const failure = (message: string) => ({ isError: true as const, content: [{ type: "text" as const, text: message }] });
const query = z.string().trim().max(200).optional().describe("Search terms, such as crypto dashboard, health bar, or AI chat.");
const topic = z.string().trim().max(80).optional().describe("Exact catalogue topic, e.g. Finance, Game, AI, SaaS.");
const limit = z.number().int().min(1).max(30).default(12).describe("Maximum results in this page.");
const offset = z.number().int().min(0).max(200).default(0).describe("Pagination offset; use next_offset from the previous result.");
const slug = z.string().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).describe("Exact slug from a search result.");

function serverFor(env: Env, origin: string) {
  const server = new McpServer({ name: "pages-and-parts", title: "Pages & Parts", version: "1.0.0", websiteUrl: site.url }, {
    instructions: "Discover free React/CSS components and website and application templates. Search first, then get an exact slug to retrieve the public source or install command. The tools are read-only; they do not install, write files, or execute code.",
  });
  server.registerTool("search_components", {
    description: "Find relevant reusable React/CSS components by query, component type or topic. Returns matching previews, slugs and install commands; use get_component for exact source.",
    inputSchema: z.object({ query, type: z.string().trim().max(80).optional().describe("Exact type, e.g. Charts & numbers, Inputs, Cards, Navigation, Feedback, Experimental."), topic, limit, offset }),
    annotations: readOnly,
  }, (args) => result(searchComponents(args)));

  server.registerTool("get_component", {
    description: "Retrieve a component's public React TSX and CSS source, interaction notes, prompt, installation command, and license. Use an exact slug returned by search_components.",
    inputSchema: z.object({ slug, include_source: z.boolean().default(true).describe("Return both complete code files. Set false for metadata only.") }),
    annotations: readOnly,
  }, async ({ slug, include_source }) => {
    const component = getComponent(slug);
    if (!component) return failure("Component not found. Call search_components to find a valid slug.");
    if (!include_source) return result(component);
    // The slug is verified against the catalogue before fetching a same-origin static asset.
    const file = await env.ASSETS.fetch(new Request(new URL(`/mcp-code/${slug}.json`, origin)));
    if (!file.ok) return failure("Component source is unavailable. Use the install command or try again later.");
    const source = await file.json() as { files: { path: string; target: string; content: string }[]; license: string };
    return result({ ...component, files: source.files, license_text: source.license });
  });

  server.registerTool("list_templates", {
    description: "List or search full website and application templates by use case, technology or topic. Returns preview links, slugs, and download commands; use get_template for setup and sections.",
    inputSchema: z.object({ query, topic, limit, offset }),
    annotations: readOnly,
  }, (args) => result(listTemplates(args)));

  server.registerTool("get_template", {
    description: "Get a full template's live demo, source repository, page sections, related components, and exact setup commands. Use a slug returned by list_templates.",
    inputSchema: z.object({ slug }),
    annotations: readOnly,
  }, ({ slug }) => {
    const template = getTemplate(slug);
    return template ? result(template) : failure("Template not found. Call list_templates to find a valid slug.");
  });
  return server;
}

// The SDK supplies protocol negotiation, schemas, and Streamable HTTP. Limit input
// and browser origins; non-browser clients do not need an Origin header.
const trustedHosts = new Set([site.url, ...site.mcpLegacyUrls].map((value) => new URL(value).hostname));
const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
const allowedHost = (host: string) => trustedHosts.has(host) || localHosts.has(host);
const allowedOrigin = (origin: string) => {
  try {
    const url = new URL(origin);
    return url.origin === origin && (trustedHosts.has(url.hostname) && url.protocol === "https:" ||
      localHosts.has(url.hostname) && ["http:", "https:"].includes(url.protocol));
  } catch { return false; }
};

export async function handleMcp(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  if (!allowedHost(url.hostname) || (origin !== null && !allowedOrigin(origin))) {
    return new Response("Forbidden origin or host.", { status: 403 });
  }
  const cors = new Headers({ "Vary": "Origin", "Cache-Control": "no-store" });
  if (origin) {
    cors.set("Access-Control-Allow-Origin", origin);
    cors.set("Access-Control-Allow-Methods", "POST, GET, DELETE, OPTIONS");
    cors.set("Access-Control-Allow-Headers", "Content-Type, Accept, MCP-Protocol-Version, MCP-Session-Id, MCP-Client-Info, MCP-Client-Capabilities, MCP-Method, MCP-Name, Last-Event-ID");
    cors.set("Access-Control-Expose-Headers", "MCP-Protocol-Version, MCP-Session-Id");
  }
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  // No persistent sessions, external fetches, database, or model inference.
  const handler = createMcpHandler(() => serverFor(env, url.origin), {
    legacy: "stateless", maxRequestBodySize: 24 * 1024, maxSubscriptions: 1, keepAliveMs: 0,
  });
  const response = await handler.fetch(request);
  const headers = new Headers(response.headers);
  for (const [key, value] of cors) headers.set(key, value);
  return new Response(response.body, { status: response.status, headers });
}
