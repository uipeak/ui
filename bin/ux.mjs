#!/usr/bin/env node
// Copies components from this library into your project. No dependencies, no config.
//
//   npx github:uipeak/ui list
//   npx github:uipeak/ui add action-button carousel
//   npx github:uipeak/ui add action-button --dir app/ui --plain
//
//   --dir <folder>  Where to put the files. Default: components/ux (or src/components/ux).
//   --plain         Skip the React files. For plain HTML, Vue, Svelte, Astro and so on.
//   --force         Replace files that are already there.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const source = join(dirname(fileURLToPath(import.meta.url)), "..", "components");
const [command, ...rest] = process.argv.slice(2);
const flag = (name) => rest.includes(name);
const dirAt = rest.indexOf("--dir");
const names = rest.filter((arg, i) => !arg.startsWith("--") && i !== dirAt + 1 || (dirAt < 0 && !arg.startsWith("--")));

const all = readdirSync(source)
  .filter((name) => existsSync(join(source, name, "meta.json")))
  .map((name) => JSON.parse(readFileSync(join(source, name, "meta.json"), "utf8")));

if (command === "list") {
  for (const item of all) console.log(`${item.name.padEnd(18)} ${item.description}`);
  process.exit(0);
}
if (command !== "add" || !names.length) {
  console.log("Use:  add <name> [more names] [--dir folder] [--plain] [--force]\n      list");
  process.exit(command ? 1 : 0);
}

const target = dirAt >= 0 ? rest[dirAt + 1] : existsSync("src") && !existsSync("components") ? "src/components/ux" : "components/ux";
const alias = existsSync("tsconfig.json") && readFileSync("tsconfig.json", "utf8").includes('"@/*"');
const wrote = [], kept = [];
function copy(from, to) {
  if (existsSync(to) && !flag("--force")) return kept.push(to);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
  wrote.push(to);
}

for (const name of names) {
  const item = all.find((entry) => entry.name === name);
  if (!item) {
    console.error(`There is no component called "${name}". Run "list" to see them all.`);
    process.exit(1);
  }
  if (!existsSync(join(target, "tokens.css"))) copy(join(source, "tokens.css"), join(target, "tokens.css"));
  if (item.needs?.includes("liquid")) for (const file of ["liquid.js", "liquid.d.ts", "ascii-surface.js"]) {
    if (!(flag("--plain") && file.endsWith(".d.ts"))) copy(join(source, file), join(target, file));
  }
  for (const file of item.files) {
    if (flag("--plain") && /\.(tsx|d\.ts)$/.test(file)) continue;
    copy(join(source, name, file), join(target, name, file));
  }
  const at = "./" + relative(".", join(target, name)).replaceAll("\\", "/");
  console.log(`\n${item.title} is in ${at}`);
  console.log(flag("--plain")
    ? `  Link tokens.css and ${name}.css, then import ${at}/${name}.js`
    : `  import { ${item.react} } from "${alias ? at.replace(/^\.\/(src\/)?/, "@/") : at}/${item.react}";`);
}
console.log(`\n${wrote.length} file${wrote.length === 1 ? "" : "s"} added.` + (kept.length ? ` ${kept.length} already there and left alone (use --force to replace).` : ""));
