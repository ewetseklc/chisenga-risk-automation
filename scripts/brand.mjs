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
const periMark = recolorLogoA(logoA, "#c8cfff");

await writeFile(join(root, "assets/brand/periwynk-mark-a.svg"), periMark);
await writeFile(join(root, "assets/brand/periwynk-mark.svg"), periMark);
await writeFile(join(root, "assets/brand/periwynk-mark-on-dark.svg"), periMark);

// Favicon keeps the periwinkle fill and adds a thin graphite outline so the
// mark stays visible on a light browser tab. The Logo A path is unchanged.
const favicon = periMark
  .replace(
    "<path ",
    `<style>.m{fill:#c8cfff;stroke:#1a1a1a;stroke-width:3.2;stroke-linejoin:round;paint-order:stroke fill}@media (prefers-color-scheme: dark){.m{fill:#c8cfff;stroke:#c8cfff}}</style><path class="m" `
  )
  .replace(' fill="#c8cfff"', "");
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
favicon = open("favicon.svg", "rb").read()
word = open("assets/brand/periwynk-wordmark.svg", "rb").read()

def render(svg, size):
    png = cairosvg.svg2png(bytestring=svg, output_width=size, output_height=size)
    return Image.open(BytesIO(png)).convert("RGBA")

def icon(path, size, scale, background, svg):
    canvas = Image.new("RGBA", (size, size), background)
    flower_size = max(1, int(round(size * scale)))
    glyph = render(svg, flower_size)
    offset = ((size - flower_size) // 2, (size - flower_size) // 2)
    canvas.paste(glyph, offset, glyph)
    canvas.save(path)

# Favicons use the outlined periwinkle mark. Other icons keep fill-only Logo A.
icon("favicon-16.png", 16, 1.0, (0, 0, 0, 0), favicon)
icon("favicon-32.png", 32, 1.0, (0, 0, 0, 0), favicon)
icon("favicon.png", 48, 1.0, (0, 0, 0, 0), favicon)
icon("apple-touch-icon.png", 180, 0.78, cream, mark)
icon("icon-192.png", 192, 0.88, (0, 0, 0, 0), mark)
icon("icon-512.png", 512, 0.88, (0, 0, 0, 0), mark)
icon("icon-maskable-512.png", 512, 0.62, cream, mark)

imgs = [Image.open(p).convert("RGBA") for p in ["favicon-16.png", "favicon-32.png", "favicon.png"]]
imgs[-1].save("favicon.ico", sizes=[(16,16),(32,32),(48,48)])

og = Image.new("RGBA", (1200, 1200), cream)
glyph = render(mark, 420)
og.paste(glyph, ((1200-420)//2, 250), glyph)
word_png = Image.open(BytesIO(cairosvg.svg2png(bytestring=word, output_width=520))).convert("RGBA")
og.paste(word_png, ((1200-word_png.width)//2, 740), word_png)
rgb = og.convert("RGB")
rgb.save("assets/og/periwynk-launch-periwinkle-1200.png", quality=92)
rgb.save("assets/og/periwynk-launch-violet-1200.png", quality=92)

wide = Image.new("RGBA", (1200, 630), cream)
wide_glyph = render(mark, 280)
wide.paste(wide_glyph, (120, 175), wide_glyph)
wide_word = Image.open(BytesIO(cairosvg.svg2png(bytestring=word, output_width=520))).convert("RGBA")
wide.paste(wide_word, (460, 270), wide_word)
wide.convert("RGB").save("assets/og/periwynk-launch-periwinkle-1200x630.png", quality=92)
print("Brand assets written from Logo A in periwinkle.")
`,
]);
