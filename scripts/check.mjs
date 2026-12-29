import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skip = new Set([".git", "node_modules", "src", "scripts", "Fonts"]);
const banned = [
  "—",
  "not a sales pitch",
  "not a pitch",
  "no pressure",
  "no hard sell",
  "paid conversation",
  "paid session",
  "paid AI assessment",
  "A paid ",
  "Less busywork",
  "Evan",
  "#3454b2",
  "#6a86dc",
  "#4d6bc4",
  "#9eabd8",
  "#b7c0f0",
  "Each area has its own page",
  "linkedin.com/in/ewetsechisenga",
];

async function walk(dir, files = []) {
  for (const name of await readdir(dir)) {
    if (skip.has(name) || name.startsWith(".")) continue;
    const path = join(dir, name);
    const info = await stat(path);
    if (info.isDirectory()) await walk(path, files);
    else files.push(path);
  }
  return files;
}

const files = await walk(root);
const htmlFiles = files.filter((file) => file.endsWith(".html") && !file.endsWith("_template.html"));
const errors = [];

for (const file of files) {
  if (!/\.(html|css|js|txt|xml|svg|md)$/.test(file)) continue;
  if (file.includes("CHANGES.md") || file.includes("@V4-Homepage-Spec.md")) continue;
  const text = await readFile(file, "utf8");
  for (const item of banned) {
    if (text.includes(item)) errors.push(`${relative(root, file)} contains banned text: ${item}`);
  }
}

const hrefs = new Set();
for (const file of htmlFiles) {
  const text = await readFile(file, "utf8");
  const scripts = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const match of scripts) {
    try {
      JSON.parse(match[1]);
    } catch (error) {
      errors.push(`${relative(root, file)} has invalid JSON-LD: ${error.message}`);
    }
  }
  for (const match of text.matchAll(/href="(\/[^"]*)"/g)) {
    hrefs.add(match[1].split("#")[0].split("?")[0]);
  }
}

for (const href of hrefs) {
  if (!href || href === "/") continue;
  const candidates = [
    join(root, href),
    join(root, href, "index.html"),
    join(root, href.replace(/\/$/, "") + ".html"),
  ];
  let found = false;
  for (const candidate of candidates) {
    try {
      await stat(candidate);
      found = true;
      break;
    } catch {}
  }
  if (!found) errors.push(`Broken internal link: ${href}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Checked ${htmlFiles.length} HTML files and ${hrefs.size} internal links.`);
