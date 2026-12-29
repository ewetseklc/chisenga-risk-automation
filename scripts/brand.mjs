import { mkdir, writeFile, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
  });
}

function recolorLogoA(svg, fill) {
  if (!svg.includes('d="M 50.00,50.00 C 46.17,38.24')) {
    throw new Error("Logo A path missing from assets/brand/periwynk-mark-a-blue.svg");
  }
  return svg.replaceAll("#7692e4", fill);
}

await mkdir(join(root, "assets/brand"), { recursive: true });
await mkdir(join(root, "assets/og"), { recursive: true });

const logoA = await readFile(join(root, "assets/brand/periwynk-mark-a-blue.svg"), "utf8");
const violetMark = recolorLogoA(logoA, "#5c4fd4");
const periMark = recolorLogoA(logoA, "#c8cfff");

await writeFile(join(root, "assets/brand/periwynk-mark-a.svg"), violetMark);
await writeFile(join(root, "assets/brand/periwynk-mark.svg"), violetMark);
await writeFile(join(root, "assets/brand/periwynk-mark-on-dark.svg"), periMark);

const favicon = violetMark.replace(
  "<path ",
  `<style>.m{fill:#5c4fd4}@media (prefers-color-scheme: dark){.m{fill:#c8cfff}}</style><path class="m" `
).replace(' fill="#5c4fd4"', "");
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
mark = open("assets/brand/periwynk-mark-a.svg", "rb").read()
word = open("assets/brand/periwynk-wordmark.svg", "rb").read()

def flower(size):
    png = cairosvg.svg2png(bytestring=mark, output_width=size, output_height=size)
    return Image.open(BytesIO(png)).convert("RGBA")

def icon(path, size, scale, background):
    canvas = Image.new("RGBA", (size, size), background)
    flower_size = max(1, int(round(size * scale)))
    glyph = flower(flower_size)
    offset = ((size - flower_size) // 2, (size - flower_size) // 2)
    canvas.paste(glyph, offset, glyph)
    canvas.save(path)

# Tight crop, matching the original Logo A favicons so petal edges stay visible.
icon("favicon-16.png", 16, 1.0, (0, 0, 0, 0))
icon("favicon-32.png", 32, 1.0, (0, 0, 0, 0))
icon("favicon.png", 48, 1.0, (0, 0, 0, 0))
icon("apple-touch-icon.png", 180, 0.78, cream)
icon("icon-192.png", 192, 0.88, (0, 0, 0, 0))
icon("icon-512.png", 512, 0.88, (0, 0, 0, 0))
icon("icon-maskable-512.png", 512, 0.62, cream)

imgs = [Image.open(p).convert("RGBA") for p in ["favicon-16.png", "favicon-32.png", "favicon.png"]]
imgs[-1].save("favicon.ico", sizes=[(16,16),(32,32),(48,48)])

og = Image.new("RGBA", (1200, 1200), cream)
glyph = flower(420)
og.paste(glyph, ((1200-420)//2, 250), glyph)
word_png = Image.open(BytesIO(cairosvg.svg2png(bytestring=word, output_width=520))).convert("RGBA")
og.paste(word_png, ((1200-word_png.width)//2, 740), word_png)
og.convert("RGB").save("assets/og/periwynk-launch-violet-1200.png", quality=92)
print("Brand assets written from Logo A.")
`,
]);
