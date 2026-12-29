import { mkdir, writeFile, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FLOWER =
  "M 50.00,50.00 C 46.17,38.24 30.37,27.31 29.46,14.35 C 28.70,3.37 46.30,-2.87 59.69,2.21 C 70.01,6.50 56.01,35.55 50.00,50.00 Z M 50.00,50.00 C 60.00,42.72 65.51,24.32 77.56,19.45 C 87.76,15.33 99.14,30.15 98.45,44.45 C 97.56,55.59 65.60,51.25 50.00,50.00 Z M 50.00,50.00 C 60.01,57.26 79.22,56.81 87.57,66.77 C 94.64,75.20 84.07,90.60 70.25,94.36 C 59.38,96.96 53.64,65.22 50.00,50.00 Z M 50.00,50.00 C 46.19,61.77 52.55,79.89 45.66,90.92 C 39.83,100.24 21.91,94.95 14.07,82.97 C 8.24,73.43 36.64,58.16 50.00,50.00 Z M 50.00,50.00 C 37.63,50.01 22.36,61.66 9.74,58.51 C -0.93,55.85 -1.43,37.18 7.54,26.02 C 14.81,17.52 38.11,39.82 50.00,50.00 Z";

const mark = (fill) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100.00 100.00" width="100.00" height="100.00"><path fill="${fill}" fill-rule="nonzero" transform="translate(0.816 1.605) scale(0.98664)" d="${FLOWER}"/></svg>`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>.m{fill:#5c4fd4}@media (prefers-color-scheme: dark){.m{fill:#c8cfff}}</style><g transform="translate(0.00 0.00) scale(1.0)"><path class="m" fill-rule="nonzero" d="${FLOWER}"/></g></svg>`;

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
  });
}

await mkdir(join(root, "assets/brand"), { recursive: true });
await mkdir(join(root, "assets/og"), { recursive: true });
await writeFile(join(root, "assets/brand/periwynk-mark.svg"), mark("#5c4fd4"));
await writeFile(join(root, "assets/brand/periwynk-mark-on-dark.svg"), mark("#c8cfff"));
await writeFile(join(root, "favicon.svg"), favicon);

const wordmark = await readFile(join(root, "assets/brand/periwynk-wordmark-blue-on-cream.svg"), "utf8");
await writeFile(join(root, "assets/brand/periwynk-wordmark.svg"), wordmark.replaceAll("#7692e4", "#5c4fd4"));

await run("python3", [
  "-c",
  `
import cairosvg
from PIL import Image
from io import BytesIO

cream = (236, 231, 222, 255)
mark = open("assets/brand/periwynk-mark.svg", "rb").read()
word = open("assets/brand/periwynk-wordmark.svg", "rb").read()

def icon(path, size, scale):
    canvas = Image.new("RGBA", (size, size), cream)
    flower_size = int(size * scale)
    png = cairosvg.svg2png(bytestring=mark, output_width=flower_size, output_height=flower_size)
    flower = Image.open(BytesIO(png)).convert("RGBA")
    offset = ((size - flower_size) // 2, (size - flower_size) // 2)
    canvas.paste(flower, offset, flower)
    canvas.save(path)

icon("favicon-16.png", 16, 0.86)
icon("favicon-32.png", 32, 0.82)
icon("favicon.png", 48, 0.80)
icon("apple-touch-icon.png", 180, 0.62)
icon("icon-192.png", 192, 0.62)
icon("icon-512.png", 512, 0.62)
icon("icon-maskable-512.png", 512, 0.48)

imgs = [Image.open(p).convert("RGBA") for p in ["favicon-16.png", "favicon-32.png", "favicon.png"]]
imgs[-1].save("favicon.ico", sizes=[(16,16),(32,32),(48,48)])

og = Image.new("RGBA", (1200, 1200), cream)
flower = Image.open(BytesIO(cairosvg.svg2png(bytestring=mark, output_width=420, output_height=420))).convert("RGBA")
og.paste(flower, ((1200-420)//2, 250), flower)
word_png = Image.open(BytesIO(cairosvg.svg2png(bytestring=word, output_width=520))).convert("RGBA")
og.paste(word_png, ((1200-word_png.width)//2, 740), word_png)
og.convert("RGB").save("assets/og/periwynk-launch-violet-1200.png", quality=92)
print("Brand assets written.")
`,
]);
