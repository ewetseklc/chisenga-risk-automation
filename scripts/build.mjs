import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../src/pages.mjs";
import { renderPage } from "../src/layout.mjs";
import { SITE } from "../src/config.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function write(file, contents) {
  const dest = join(root, file);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, contents);
}

const css = await readFile(join(root, "src/css/site.css"), "utf8");
const js = await readFile(join(root, "src/js/site.js"), "utf8");
await write("styles.css", css);
await write("assets/site.js", js);

for (const page of pages) {
  await write(page.file, renderPage(page));
}

const urls = pages
  .filter((page) => page.robots !== "noindex, follow" && page.path !== "/404.html")
  .map((page) => page.path);
const extra = [];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls, ...extra]
  .map((path) => `  <url><loc>${SITE.url}${path === "/" ? "/" : path}</loc><lastmod>2026-12-29</lastmod></url>`)
  .join("\n")}
</urlset>
`;
await write("sitemap.xml", sitemap);

await write(
  "llms.txt",
  `# Periwynk

> Periwynk LLC is an AI implementation partner and learning resource for business owners. We find where AI and automation fit, implement the changes with the team, and teach staff to use them well.

Periwynk is run by Ewetse Chisenga. The business is based in St. Louis, Missouri, and works with business owners across the United States. Work starts small, with one process, one department, or one team at a time.

## What we help with

- Document-heavy work such as intake, applications, and reports
- Client communication and follow-up
- Moving data between systems
- Finding answers in internal knowledge

We work across industries and are not tied to any one solution.

## How we work

1. AI opportunity assessment: a focused session and a written report with a short list of where AI and automation would pay off, what to leave alone, and where to start.
2. Implementation: we build and roll out the changes the owner chooses, with the team.
3. Ongoing partnership and team enablement: an optional monthly partnership to keep things running and teach staff to use AI well.

Each step stands on its own. The first call is free and lasts 30 minutes.

## Pages

- [Home](${SITE.url}/)
- [AI opportunity assessment](${SITE.url}/ai-assessment/)
- [Examples](${SITE.url}/examples/)
- [Document-heavy work](${SITE.url}/help/document-work/)
- [Client communication](${SITE.url}/help/client-communication/)
- [Data between systems](${SITE.url}/help/data-between-systems/)
- [Internal knowledge](${SITE.url}/help/internal-knowledge/)
- [Industries](${SITE.url}/industries/)
- [About](${SITE.url}/about/)
- [Approach](${SITE.url}/approach/)
- [Quote follow-up automation](${SITE.url}/quote-follow-up-automation/)
- [Missed-call text back](${SITE.url}/missed-call-text-back/)
- [Past-customer rebooking](${SITE.url}/past-customer-rebooking/)
- [Invoice payment follow-up](${SITE.url}/invoice-payment-follow-up/)
- [Blog](${SITE.url}/blog/)
- [Privacy](${SITE.url}/privacy.html)
- [Terms](${SITE.url}/terms.html)
- [Book a free 30-minute call](https://cal.com/ewetse/intro)
- [Ewetse Chisenga on LinkedIn](${SITE.linkedin})

## Contact

There is no public email address on the website. Contact is the free 30-minute call or a message on LinkedIn.

See [llms-full.txt](${SITE.url}/llms-full.txt) for a fuller plain-language version of the public site copy.
`
);

await write(
  "llms-full.txt",
  `# Periwynk (full public summary)

This file restates the public website in plain language. It does not add facts that are not already on ${SITE.url}/. There are no published prices, client names, reviews, or case-study results.

## Who

Periwynk LLC is run by Ewetse Chisenga. The business is based in St. Louis, Missouri, and works with business owners across the United States. LinkedIn: ${SITE.linkedin}

Periwynk is an AI implementation partner and learning resource for business owners. We work across industries and are not tied to any one solution.

## What the work is

We find where AI and automation fit the way a team works, implement the changes with the owner, and teach staff to use them. We help with document-heavy work such as intake, applications, and reports, client communication and follow-up, moving data between systems, and finding answers in internal knowledge.

We start small, with one process, one department, or one team at a time, and build from there. Each step stands on its own, so the owner and the team can stop after any one of them.

## How we work

1. AI opportunity assessment. A focused session and a written report with a short list of where AI and automation would pay off, what to leave alone, and where to start. Implementation is a separate project.
2. Implementation. The owner chooses what to change. We build and roll it out with the team, starting with the systems already in use.
3. Ongoing partnership and team enablement. An optional monthly partnership. We keep things running and teach staff to use AI well.

The first call is free and lasts 30 minutes. We learn how the business runs and what takes up the week. Prices for later work are discussed on that call. They are not published on the website.

## Example workflows (not client case studies)

- Quote follow-up automation: ${SITE.url}/quote-follow-up-automation/
- Missed-call text back and inquiry replies: ${SITE.url}/missed-call-text-back/
- Past-customer rebooking: ${SITE.url}/past-customer-rebooking/
- Invoice payment follow-up: ${SITE.url}/invoice-payment-follow-up/

The examples hub is ${SITE.url}/examples/. It also holds a busywork estimator. Estimates are based on the numbers entered and are not a promise of results.

## Contact and pages

There is no public email address on the website. Contact is through a free 30-minute call or LinkedIn.

- Home: ${SITE.url}/
- AI assessment: ${SITE.url}/ai-assessment/
- Examples: ${SITE.url}/examples/
- Document-heavy work: ${SITE.url}/help/document-work/
- Client communication: ${SITE.url}/help/client-communication/
- Data between systems: ${SITE.url}/help/data-between-systems/
- Internal knowledge: ${SITE.url}/help/internal-knowledge/
- Industries: ${SITE.url}/industries/
- About: ${SITE.url}/about/
- Approach: ${SITE.url}/approach/
- Blog: ${SITE.url}/blog/
- Privacy: ${SITE.url}/privacy.html
- Terms: ${SITE.url}/terms.html
- Book a free 30-minute call: https://cal.com/ewetse/intro
- LinkedIn: ${SITE.linkedin}
`
);

await write(
  "blog/rss.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Periwynk blog</title>
    <link>${SITE.url}/blog/</link>
    <atom:link href="${SITE.url}/blog/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Notes from Periwynk on where the time goes in a business, and what helps.</description>
    <language>en-us</language>
    <lastBuildDate>Tue, 29 Dec 2026 00:00:00 +0000</lastBuildDate>
  </channel>
</rss>
`
);

await write(
  "blog/_template.html",
  await readFile(join(root, "src/blog-template.html"), "utf8").catch(() => "<!-- template generated after first build -->\n")
);

console.log(`Built ${pages.length} pages.`);
