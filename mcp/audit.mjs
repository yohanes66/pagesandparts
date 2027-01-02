// Offline contract / security / integration audit. No model API, live requests, or user files.
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import worker from "../worker.js";
import { components, templates, site } from "../src/content.ts";

const root = new URL("../", import.meta.url);
const origin = "http://localhost:8787";
const hdr = { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18" };
let serial = 0, assetReads = 0, rateCalls = 0;
const env = {
  MCP_RATE_LIMITER: { async limit() { rateCalls++; return { success: true }; } },
  ASSETS: { async fetch(req) {
    assetReads++;
    const path = new URL(req.url).pathname;
    assert(/^\/mcp-code\/[a-z0-9-]+\.json$/.test(path), `Unexpected source fetch: ${path}`);
    return new Response(await readFile(new URL("dist" + path, root)), { headers: { "Content-Type": "application/json" } });
  }},
};
function request(method, params, opts = {}) {
  return new Request((opts.host ?? origin) + (opts.path ?? "/mcp"), {
    method: "POST", headers: { ...hdr, ...opts.headers },
    body: opts.body ?? JSON.stringify({ jsonrpc: "2.0", id: ++serial, method, params }),
  });
}
async function rpc(method, params, opts = {}) {
  const res = await worker.fetch(request(method, params, opts), opts.env ?? env);
  const text = await res.text();
  assert.equal(res.status, 200, text.slice(0, 180));
  return JSON.parse(text.startsWith("{") ? text : text.split("\n").find(line => line.startsWith("data: ")).slice(6));
}
async function tool(name,args,opts) {
  const { result, error } = await rpc("tools/call", {name, arguments: args}, opts);
  assert(!error && !result.isError, JSON.stringify(error ?? result));
  return JSON.parse(result.content[0].text);
}
async function rejected(name,args,opts) {
  const { result, error } = await rpc("tools/call",{name,arguments:args},opts);
  assert(result?.isError || error, `${name} accepted invalid arguments`);
}

// Test relevance against a frozen English + Indonesian benchmark, not just nonempty results.
const componentQueries = [
  ["progress belajar", "level-bar"], ["komponen kartu untuk game", "card-hand"], ["AI chat", "chat-launcher"],
  ["crypto dashboard", "candle-chart"], ["health bar", "health-bar"], ["file upload", "hoop-upload"],
  ["unggah berkas", "hoop-upload"], ["bar nyawa permainan", "health-bar"], ["model switcher", "model-switcher"],
  ["karakter game", "hero-select"], ["game inventory", "inventory-grid"], ["photo zine", "photo-zine"], ["sticker peel", "sticker-peel"], ["stiker kelupas", "sticker-peel"], ["booster pack", "booster-pack"], ["sobek bungkus kartu", "booster-pack"],
  ["komponen hapus berkas", "toilet-delete"], ["code diff", "code-diff"], ["grafik harga saham", "candle-chart"],
];
for (const [query, expected] of componentQueries) {
  const {results} = await tool("search_components", {query, limit:5});
  assert.equal(results[0]?.slug, expected, query + ": " + results.map(x => x.slug).join(", "));
}
for (const [query, slug] of [["LMS","tunas"],["template belajar anak","tunas"],["game kartu","tricrest"],["HRIS dashboard","grove-hris"],["website toko kecantikan","maren"]]) {
  assert.equal((await tool("list_templates",{query})).results[0]?.slug,slug,query);
}
for(const query of ["constructor","toString","__proto__","zznonexistent9","你好","!!!"]) {
  assert.equal((await tool("search_components",{query})).total,0,query);
  assert.equal((await tool("list_templates",{query})).total,0,query);
}
console.log("Search: 24 relevance fixtures and 12 no-match queries passed.");

// Pagination, exact topic/type filters, all metadata and generated payloads.
async function listAll(name) {
  const items=[]; let offset=0;
  while(true){const page=await tool(name,{limit:30,offset}); items.push(...page.results); if(page.next_offset===null){assert.equal(items.length,page.total);break;} offset=page.next_offset;}
  assert.equal(new Set(items.map(i=>i.slug)).size,items.length);
  return items;
}
const catalogue=await listAll("search_components"), templateCatalogue=await listAll("list_templates");
assert.equal(catalogue.length,components.length); assert.equal(templateCatalogue.length,templates.length);
const game=await tool("search_components",{topic:"Game",type:"Cards",limit:30});
assert(game.total>0&&game.results.every(x=>x.topic==="Game"&&x.type==="Cards"));
assert.equal((await tool("search_components",{offset:200})).count,0);
const registry=JSON.parse(await readFile(new URL("registry.json",root),"utf8"));
const fixture=await mkdtemp(join(tmpdir(),"pnp-mcp-consumer-"));
try {
  await mkdir(join(fixture,"components"));
  await symlink(fileURLToPath(new URL("node_modules",root)),join(fixture,"node_modules"),"dir");
  const emitted = new Set();
  for(const item of catalogue){
    const reads=assetReads;
    const metadata=await tool("get_component",{slug:item.slug,include_source:false});
    assert.equal(assetReads,reads,"Metadata must not fetch source: "+item.slug);
    assert.equal(metadata.files,undefined);
    const part=await tool("get_component",{slug:item.slug});
    assert.equal(assetReads,reads+1);
    for(const key of Object.keys(item))assert.deepEqual(part[key],item[key],item.slug+":"+key);
    const manifest=registry.items.find(x=>x.name===item.slug);assert(manifest);
    const payload=JSON.parse(await readFile(new URL("dist/mcp-code/"+item.slug+".json",root),"utf8"));
    assert.deepEqual(part.files,payload.files);
    assert.equal(part.license_text,payload.license);
    assert.equal(part.license_text,await readFile(new URL("LICENSE",root),"utf8"));
    assert.equal(part.files.length,2);
    for(const source of part.files){
      const entry=manifest.files.find(f=>f.path===source.path);
      assert(entry);assert.equal(entry.target,"~/"+source.target);
      assert.equal(source.content,await readFile(new URL(source.path,root),"utf8"));
      assert(!/(?:-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|\b(?:sk-proj-|ghp_|AKIA)[A-Za-z0-9_-]{12,})/.test(source.content), "Possible embedded credential: "+source.path);
      assert(!/\b(?:eval|Function)\s*\(|\bfetch\s*\(|\bXMLHttpRequest\b|\bnew\s+WebSocket\s*\(/.test(source.content),"Unexpected network/eval primitive: "+source.path);
      await writeFile(join(fixture,source.target),source.content);
      emitted.add(source.target);
    }
  }
  // A consumer receives exactly the files returned by MCP, outside the gallery's source tree.
  // Type-check every component together using only React + CSS, not gallery internals.
  await writeFile(join(fixture,"styles.d.ts"),'declare module "*.css";\n');
  await writeFile(join(fixture,"tsconfig.json"), JSON.stringify({compilerOptions:{target:"ES2023",module:"ESNext",moduleResolution:"Bundler",jsx:"react-jsx",lib:["ES2023","DOM","DOM.Iterable"],types:["react","react-dom"],noEmit:true,strict:true,skipLibCheck:true},include:["components/**/*","styles.d.ts"]}));
  const run=spawnSync(process.execPath,[fileURLToPath(new URL("node_modules/typescript/bin/tsc",root)),"-p",join(fixture,"tsconfig.json")],{encoding:"utf8",cwd:fixture});
  assert.equal(run.status,0,run.stdout+run.stderr);
  console.log(`All ${catalogue.length} source payloads match repository, registry and generated files; ${emitted.size} installed files compile in an isolated React consumer.`);
} finally {await rm(fixture,{recursive:true,force:true});}
for(const item of templateCatalogue){
  const result=await tool("get_template",{slug:item.slug});
  for(const key of Object.keys(item)) assert.deepEqual(result[key],item[key],item.slug+":"+key);
  const model=templates.find(t=>t.slug===item.slug);assert(model);
  assert.equal(result.repository_url,`https://github.com/${site.templates}/tree/main/apps/${model.folder}`);
  assert.equal(result.setup_commands[0],item.install_command);
  assert.deepEqual(result.setup_commands.slice(1),[`cd ${item.slug}`,"npm ci","npm run dev"]);
  for(const ref of result.components)assert(catalogue.some(c=>c.slug===ref.slug));
}
console.log(`All ${templateCatalogue.length} templates and related component references verified.`);

// Protocol contracts and bounds; malformed input is never used for an asset lookup.
const tools=(await rpc("tools/list",{})).result.tools;
assert.equal(tools.length,4);assert(tools.every(t=>t.annotations.readOnlyHint&&!t.annotations.destructiveHint));
const before=assetReads;
for(const [name,args] of [["get_component",{slug:"../LICENSE"}],["get_component",{slug:"unknown-component"}],["get_template",{slug:"unknown-template"}],
  ["get_component",{slug:"swap-card",include_source:"true"}],["search_components",{limit:31}],["search_components",{limit:0}],["search_components",{offset:-1}],["search_components",{query:"x".repeat(201)}],["search_components",{query:42}],["not_a_tool",{}]])await rejected(name,args);
assert.equal(assetReads,before);
const malformed=await worker.fetch(request("tools/list",{},{body:"{"}),env);assert.equal(malformed.status,400);
const huge=await worker.fetch(request("tools/list",{},{body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/list",params:{}})+" ".repeat(25000)}),env);assert.equal(huge.status,413);
const untrusted=await worker.fetch(request("tools/list",{},{headers:{Origin:"https://untrusted.example"}}),env);assert.equal(untrusted.status,403);
const wrongHost=await worker.fetch(request("tools/list",{},{host:"https://untrusted.example"}),env);assert.equal(wrongHost.status,403);
const nullOrigin=await worker.fetch(request("tools/list",{},{headers:{Origin:"null"}}),env);assert.equal(nullOrigin.status,403);
const trusted=await worker.fetch(new Request(origin+"/mcp",{method:"OPTIONS",headers:{Origin:origin}}),env);assert.equal(trusted.status,204);
assert.equal(trusted.headers.get("Access-Control-Allow-Origin"),origin);
const wrongOrigin=await worker.fetch(new Request(origin+"/mcp",{method:"OPTIONS",headers:{Origin:"https://untrusted.example"}}),env);assert.equal(wrongOrigin.status,403);

// Verify a corrupt / mismatched source asset cannot escape the catalogue path contract.
const good=JSON.parse(await readFile(new URL("dist/mcp-code/swap-card.json",root),"utf8"));
for(const bad of [{...good,slug:"wrong"}, {...good,files:[good.files[0],good.files[0]]},
  {...good,files:[{...good.files[0],target:"../../outside.tsx"},good.files[1]]}, {...good,license:"unknown"},
  {...good,files:[{...good.files[0],content:" "},good.files[1]]}]){
  await rejected("get_component",{slug:"swap-card"},{env:{...env,ASSETS:{fetch:async()=>new Response(JSON.stringify(bad))}}});
}
await rejected("get_component",{slug:"swap-card"},{env:{...env,ASSETS:{fetch:async()=>new Response("invalid json")}}});

// A limiter failure/denial never accesses assets. The gallery bypasses it completely.
let key;
const restricted={...env,MCP_RATE_LIMITER:{limit:async (arg)=>{key=arg.key;return {success:false}}}};
const limited=await worker.fetch(request("tools/call",{name:"get_component",arguments:{slug:"swap-card"}},{headers:{"CF-Connecting-IP":"192.0.2.7","X-Forwarded-For":"198.51.100.9",Origin:origin}}),restricted);
assert.equal(limited.status,429);assert.equal(limited.headers.get("Retry-After"),"60");assert.equal(limited.headers.get("Cache-Control"),"no-store");assert.equal(key,"mcp:192.0.2.7");
const unavailable=await worker.fetch(request("tools/list",{}),{...env,MCP_RATE_LIMITER:{limit:async()=>{throw Error("unavailable")}}});assert.equal(unavailable.status,503);
assert.equal((await worker.fetch(new Request(origin+"/"),restricted)).status,200);
assert.equal((await worker.fetch(new Request(origin+"/components"),restricted)).status,200);
assert.equal((await worker.fetch(new Request(origin+"/templates"),restricted)).status,200);
// Local counter exercises the threshold and the same key across canonical/legacy paths.
const rateConfig=JSON.parse((await readFile(new URL("wrangler.jsonc",root),"utf8")).replace(/^\s*\/\/.*$/gm,"")).ratelimits;
assert.deepEqual(rateConfig[0].simple,{limit:120,period:60});
const counts=new Map();
const threshold={...env,MCP_RATE_LIMITER:{async limit({key}) {const count=(counts.get(key)??0)+1;counts.set(key,count);return {success:count<=120};}}};
for(let i=0;i<120;i++){
  const res=await worker.fetch(request("tools/list",{},{path:i%2?"/mcp/":"/mcp",host:i%2?site.mcpLegacyUrls[0]:site.url,headers:{"CF-Connecting-IP":"192.0.2.8"}}),threshold);
  assert.equal(res.status,200);await res.text();
}
const blocked=await worker.fetch(request("tools/list",{},{headers:{"CF-Connecting-IP":"192.0.2.8"}}),threshold);
assert.equal(blocked.status,429);
assert.equal((await worker.fetch(request("tools/list",{},{headers:{"CF-Connecting-IP":"192.0.2.9"}}),threshold)).status,200);
assert.equal(counts.get("mcp:192.0.2.8"),121);
console.log("Security: rate-limit 429, fail-safe 503, trusted/untrusted CORS, size and schema bounds, invalid path/source payload, and unaffected gallery routes passed.");
console.log("All MCP audit checks passed.");
