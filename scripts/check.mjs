import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const banned = [
  "—",
  "&mdash;",
  "&#8212;",
  "&#x2014;",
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
  "A real portrait will go here",
  "Photo of Ewetse Chisenga",
  "CRA",
  "chisenga-risk",
];

async function walk(dir, files = []) {
  for (const name of await readdir(dir)) {
    const path = join(dir, name);
    const info = await stat(path);
    if (info.isDirectory()) await walk(path, files);
    else files.push(path);
  }
  return files;
}

const files = await walk(dist);
const htmlFiles = files.filter((file) => file.endsWith(".html") && !file.endsWith("_template.html"));
const errors = [];

const forbidden = [
  "CHANGES.md",
  "@V4-Homepage-Spec.md",
  "README.md",
  "A.png",
  "CRA Favicon.png",
  ".DS_Store",
  "blog/_template.html",
];
for (const name of forbidden) {
  try {
    await stat(join(dist, name));
    errors.push(`Published output contains ${name}`);
  } catch {}
}
for (const dir of ["src", "scripts"]) {
  try {
    await stat(join(dist, dir));
    errors.push(`Published output contains ${dir}/`);
  } catch {}
}

for (const file of files) {
  if (!/\.(html|css|js|txt|xml|svg|md)$/.test(file)) continue;
  const text = await readFile(file, "utf8");
  const lower = text.toLowerCase();
  for (const item of banned) {
    const haystack = item === "Evan" || item === "CRA" ? text : lower;
    const needle = item === "Evan" || item === "CRA" ? item : item.toLowerCase();
    if (item === "CRA") {
      if (/\bCRA\b/.test(text)) errors.push(`${relative(dist, file)} contains banned text: CRA`);
      continue;
    }
    if (haystack.includes(needle)) errors.push(`${relative(dist, file)} contains banned text: ${item}`);
  }
}

const hrefs = new Set();
const imageSrcs = new Set();
for (const file of htmlFiles) {
  const text = await readFile(file, "utf8");
  const scripts = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const match of scripts) {
    try {
      JSON.parse(match[1]);
    } catch (error) {
      errors.push(`${relative(dist, file)} has invalid JSON-LD: ${error.message}`);
    }
  }
  for (const match of text.matchAll(/href="(\/[^"]*)"/g)) {
    hrefs.add(match[1].split("#")[0].split("?")[0]);
  }
  for (const match of text.matchAll(/\s(?:src|srcset)="([^"]+)"/g)) {
    for (const part of match[1].split(",")) {
      const src = part.trim().split(/\s+/)[0];
      if (src) imageSrcs.add(src);
    }
  }
}

for (const href of hrefs) {
  if (!href || href === "/") continue;
  const candidates = [
    join(dist, href),
    join(dist, href, "index.html"),
    join(dist, href.replace(/\/$/, "") + ".html"),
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

for (const src of imageSrcs) {
  let path = src;
  if (path.startsWith("https://periwynk.com/")) path = path.slice("https://periwynk.com".length);
  if (!path.startsWith("/")) continue;
  const file = join(dist, path.split("#")[0].split("?")[0]);
  try {
    await stat(file);
  } catch {
    errors.push(`Missing image: ${src}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Checked ${htmlFiles.length} HTML files, ${hrefs.size} internal links and ${imageSrcs.size} images.`);
