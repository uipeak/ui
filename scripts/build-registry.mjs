// Builds the files the shadcn CLI reads: r/registry.json and one r/<name>.json per component.
// Run:  node scripts/build-registry.mjs            (uses "homepage" from package.json)
//       UX_BASE=http://localhost:8765 node scripts/build-registry.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const base = (process.env.UX_BASE || pkg.homepage).replace(/\/$/, "");
const out = join(root, "r");
mkdirSync(out, { recursive: true });
const file = (path, target) => ({ path, type: "registry:file", target, content: readFileSync(join(root, path), "utf8") });
const write = (name, item) => writeFileSync(join(out, name + ".json"), JSON.stringify(item, null, 2) + "\n");

const tokens = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "tokens",
  type: "registry:file",
  title: "Tokens",
  description: "Colours, sizes, shape and timing shared by every component.",
  files: [file("components/tokens.css", "components/ux/tokens.css")],
};
write("tokens", tokens);

const liquid = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "liquid",
  type: "registry:file",
  title: "Liquid surface",
  description: "The shared GPU drawing engines: the liquid surface and the ASCII character surface.",
  files: [file("components/liquid.js", "components/ux/liquid.js"), file("components/liquid.d.ts", "components/ux/liquid.d.ts"), file("components/ascii-surface.js", "components/ux/ascii-surface.js")],
};
write("liquid", liquid);

const items = [tokens, liquid];
for (const name of readdirSync(join(root, "components")).sort()) {
  const metaPath = join(root, "components", name, "meta.json");
  if (!existsSync(metaPath)) continue;
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:component",
    title: meta.title,
    description: meta.description,
    dependencies: meta.dependencies,
    registryDependencies: meta.needs.map((need) => `${base}/r/${need}.json`),
    files: meta.files.map((f) => file(`components/${name}/${f}`, `components/ux/${name}/${f}`)),
  };
  write(name, item);
  items.push(item);
}
write("registry", {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: pkg.name,
  homepage: base,
  items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })),
});
console.log(`Built ${items.length} registry items for ${base}`);

// The tokens for blocks pasted into other websites (Copy code on free components).
// Same colours as tokens.css, but nothing is set on the page itself: each block carries its own data-theme.
const tokensCss = readFileSync(join(root, "components/tokens.css"), "utf8");
const embedTokens = tokensCss
  .replace(':root, [data-theme="light"] {', '[data-theme="light"] {')
  .replace(/@media \(prefers-color-scheme: dark\) \{\n  :root:not\(\[data-theme="light"\]\) \{[\s\S]*?\n  \}\n\}\n/, "");
if (embedTokens.includes(":root") || embedTokens.includes("prefers-color-scheme")) throw new Error("tokens.css changed shape: update the embed tokens step");
writeFileSync(join(root, "components/tokens.embed.css"),
  "/* UI Peak tokens for pasted blocks (made from tokens.css). Nothing here touches the rest of the page:\n" +
  "   every block carries data-theme=\"light\" or data-theme=\"dark\", and the colours live on that block. */\n" + embedTokens);
console.log("Built components/tokens.embed.css");
