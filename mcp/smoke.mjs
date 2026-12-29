// Local-only smoke test against the actual Worker handler, using built static assets.
// No Cloudflare account, network requests or AI API are involved.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker.js";

const origin = "http://localhost:8787";
const env = {
  ASSETS: {
    async fetch(request) {
      const path = new URL(request.url).pathname;
      try {
        const body = await readFile(new URL(`../dist${path}`, import.meta.url));
        return new Response(body, { headers: { "Content-Type": path.endsWith(".json") ? "application/json" : "application/octet-stream" } });
      } catch { return new Response("Not found", { status: 404 }); }
    },
  },
};
let id = 0;
async function rpc(method, params) {
  const res = await worker.fetch(new Request(origin + "/mcp", {
    method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  }), env);
  const body = await res.text();
  assert.equal(res.status, 200, body.slice(0, 200));
  const message = body.startsWith("{") ? JSON.parse(body) : JSON.parse(body.split("\n").find((line) => line.startsWith("data: ")).slice(6));
  assert(!message.error, JSON.stringify(message.error));
  return message.result;
}
async function tool(name, args) {
  const ret = await rpc("tools/call", { name, arguments: args });
  assert(!ret.isError, ret.content[0].text);
  return JSON.parse(ret.content[0].text);
}
const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "local-smoke", version: "1" } });
assert.equal(init.serverInfo.name, "pages-and-parts");
const { tools } = await rpc("tools/list", {});
assert.deepEqual(tools.map((tool) => tool.name).sort(), ["get_component", "get_template", "list_templates", "search_components"]);
assert(tools.every((tool) => tool.annotations.readOnlyHint));
const search = await tool("search_components", { query: "crypto dashboard", limit: 6 });
assert(search.results.length > 0 && search.results.length <= 6);
console.log("Search:", search.results.map((c) => c.slug).join(", "));
const component = await tool("get_component", { slug: "swap-card" });
assert.equal(component.files.length, 2);
assert(component.files[0].content.includes("SwapCard"));
assert(component.license_text.includes("MIT License"));
console.log("Source:", component.files.map((f) => f.path).join(", "));
const templates = await tool("list_templates", {});
assert(templates.total > 0);
const t = await tool("get_template", { slug: "scalar" });
assert(t.setup_commands[0].includes("degit") && t.sections.length > 0);
console.log("Template:", t.name, t.setup_commands[0]);
const missing = await rpc("tools/call", { name: "get_component", arguments: { slug: "unknown-component" } });
assert(missing.isError);
const denied = await worker.fetch(new Request(origin + "/mcp", { method: "POST", headers: { Origin: "https://untrusted.example" } }), env);
assert.equal(denied.status, 403);
const home = await worker.fetch(new Request(origin + "/mcp-guide/index.html"), env);
assert.equal(home.status, 200);
assert((await home.text()).replaceAll("&amp;", "&").includes("Connect to Pages & Parts"));
const film = await worker.fetch(new Request(origin + "/films/scalar.mp4", { headers: { Range: "bytes=0-19" } }), env);
assert.equal(film.status, 206);
assert.equal((await film.arrayBuffer()).byteLength, 20);
console.log("All four tools, source files, origin guard, missing slug, setup page, and video range route passed.");
