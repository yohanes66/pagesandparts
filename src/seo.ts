// Shared metadata for the static routes and the gallery's client-side tabs.
import type { Item } from "./content";

export const origin = "https://pagesandparts.web.id";
export const brand = "Pages & Parts";
export const cover = {
  path: "/social/pages-and-parts-v2.jpg",
  width: 1200,
  height: 630,
  alt: "Pages & Parts — free, open-source interactive UI components and templates, with layered landing-page and HR dashboard previews, an AI reasoning control, and playful character artwork.",
};
export const galleryMeta = {
  all: {
    path: "/",
    title: "Free React UI Components & Website Templates",
    heading: "Free React UI components and website templates",
    description: "Explore free, open-source interactive React UI components and website templates for AI, games, dashboards and more. Preview, customize, copy code or connect via MCP.",
  },
  component: {
    path: "/components",
    title: "Free Interactive React UI Components",
    heading: "Free interactive React UI components",
    description: "Browse free React and CSS components for AI interfaces, game UI, dashboards, forms and more. Try the animations, tune the interaction and install with shadcn.",
  },
  template: {
    path: "/templates",
    title: "Free Website & App Templates",
    heading: "Free website and app templates",
    description: "Explore free open-source React website and app templates, including SaaS landing pages, portfolios, storefronts, a working HR dashboard, a playful LMS and a card game.",
  },
} as const;

export const pagePaths = ["/", "/components", "/templates", "/about", "/mcp-guide"] as const;
export const absolute = (path: string) => new URL(path, origin).href;
const publisher = {
  "@type": "Person",
  name: "Yohanes Nico Kristiawan",
  url: "https://yohanesnick.site/",
};
const website = {
  "@type": "WebSite",
  "@id": absolute("/#website"),
  url: absolute("/"),
  name: brand,
  description: galleryMeta.all.description,
  inLanguage: "en",
  publisher,
};
export const itemTitle = (item: Item) =>
  item.kind === "component" ? `${item.name} – React UI Component` : `${item.name} – ${item.topic} ${item.app ? "App" : "Website"} Template`;

export function pageSchema(path: string, title: string, description: string, item?: Item) {
  const url = absolute(path);
  const isGallery = Object.values(galleryMeta).some((entry) => entry.path === path);
  const main: Record<string, unknown> = {
    "@type": isGallery ? "CollectionPage" : path === "/about" ? "AboutPage" : "WebPage",
    "@id": url + "#webpage",
    url, name: title, description, inLanguage: "en",
    isPartOf: { "@id": website["@id"] },
  };
  const graph: Record<string, unknown>[] = [website, main];
  if (item) {
    const id = url + "#source";
    main.mainEntity = { "@id": id };
    graph.push({
      "@type": "SoftwareSourceCode",
      "@id": id,
      name: item.name,
      description: item.description,
      url,
      codeRepository: item.kind === "component"
        ? "https://github.com/yohanes66/pagesandparts"
        : `https://github.com/yohanes66/templatevibecode/tree/main/apps/${item.folder}`,
      programmingLanguage: ["TypeScript", "CSS"],
      runtimePlatform: item.kind === "component" ? "React" : item.stack,
      license: item.kind === "component"
        ? "https://github.com/yohanes66/pagesandparts/blob/main/LICENSE"
        : "https://github.com/yohanes66/templatevibecode/blob/main/LICENSE",
      author: publisher,
    });
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absolute("/") },
        { "@type": "ListItem", position: 2, name: item.kind === "component" ? "Components" : "Templates", item: absolute(`/${item.kind}s`) },
        { "@type": "ListItem", position: 3, name: item.name, item: absolute(`/${item.kind}s/${item.slug}`) },
      ],
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
