import { cp, mkdir, readdir, readFile, rm, writeFile, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../src/pages.mjs";
import { posts } from "../src/posts.mjs";
import { renderPage, escapeHtml, faqSchema } from "../src/layout.mjs";
import { SITE } from "../src/config.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

async function write(file, contents) {
  const dest = join(dist, file);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, contents);
}

function usDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function redirectStub(to, label) {
  const absolute = to.startsWith("http") ? to : `${SITE.url}${to}`;
  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8">
  <title>Redirecting to ${escapeHtml(label)}</title>
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="${absolute}">
  <meta http-equiv="refresh" content="0; url=${to}">
  <script>window.location.replace(${JSON.stringify(to)});</script>
</head>
<body>
  <p>This page has moved. <a href="${to}">Go to ${escapeHtml(label)}</a>.</p>
</body>
</html>
`;
}

function documentTitle(post) {
  const base = post.seoTitle || post.title;
  const withSuffix = `${base} | Periwynk`;
  return withSuffix.length > 60 ? base : withSuffix;
}

function postPage(post) {
  const path = `/blog/${post.slug}/`;
  const published = post.datePublished;
  const modified = post.dateModified || published;
  const image = post.image || SITE.ogImage;
  const schema = [
    {
      "@type": "BlogPosting",
      "@id": `${SITE.url}${path}#post`,
      headline: post.title,
      description: post.description,
      image,
      datePublished: published,
      dateModified: modified,
      author: {
        "@type": "Person",
        name: SITE.founder,
        url: `${SITE.url}/about/`,
      },
      publisher: { "@id": `${SITE.url}/#organization` },
      mainEntityOfPage: `${SITE.url}${path}`,
      inLanguage: "en-US",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE.url}${path}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE.url}/blog/` },
        { "@type": "ListItem", position: 3, name: post.title, item: `${SITE.url}${path}` },
      ],
    },
  ];
  if (post.faq && post.faq.length) {
    schema.push(faqSchema(post.faq, `${SITE.url}${path}#faq`));
  }
  return {
    path,
    file: `blog/${post.slug}/index.html`,
    title: documentTitle(post),
    description: post.description,
    lastmod: modified,
    ogType: "article",
    ogImage: image,
    ogImageWidth: post.image ? 1200 : SITE.ogImageWidth,
    ogImageHeight: post.image ? 900 : SITE.ogImageHeight,
    schema,
    body: `
    <article class="page-hero post">
      <div class="wrap narrow">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/blog/">Blog</a> <span aria-hidden="true">/</span> <span aria-current="page">${escapeHtml(post.title)}</span></nav>
        <p class="eyebrow">Blog</p>
        <h1>${escapeHtml(post.title)}</h1>
        <p class="byline">${escapeHtml(SITE.founder)} · <time datetime="${published}">${usDate(published)}</time></p>
        <div class="prose">
          ${post.body}
        </div>
        ${post.related ? `<p><a class="text-link" href="${post.related.href}">${escapeHtml(post.related.label)}</a></p>` : ""}
      </div>
    </article>
  `,
  };
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const css = await readFile(join(root, "src/css/site.css"), "utf8");
const js = await readFile(join(root, "src/js/site.js"), "utf8");
await write("styles.css", css);
await write("assets/site.js", js);

const publishedPosts = posts.map(postPage);
const blogIndex = pages.find((page) => page.path === "/blog/");
if (blogIndex && publishedPosts.length) {
  blogIndex.robots = "index, follow";
  blogIndex.body = blogIndex.body.replace(
    "<p>No notes are published yet. The first one will appear here.</p>",
    `<ul class="post-list">${publishedPosts
      .map(
        (post, i) => `<li class="post-row"><a href="${post.path}"><strong>${escapeHtml(posts[i].title)}</strong></a><span>${usDate(posts[i].datePublished)}</span></li>`
      )
      .join("")}</ul>`
  );
}

for (const page of [...pages, ...publishedPosts]) {
  await write(page.file, renderPage(page));
}

const indexable = [...pages, ...publishedPosts].filter((page) => {
  if (page.robots && page.robots.startsWith("noindex")) return false;
  if (page.path === "/404.html") return false;
  if (page.path === "/blog/" && publishedPosts.length === 0) return false;
  return true;
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable
  .map((page) => `  <url><loc>${SITE.url}${page.path === "/" ? "/" : page.path}</loc><lastmod>${page.lastmod || "2026-12-29"}</lastmod></url>`)
  .join("\n")}
</urlset>
`;
await write("sitemap.xml", sitemap);

const pageLines = indexable
  .filter((page) => page.path !== "/privacy.html" && page.path !== "/terms.html")
  .map((page) => `- [${page.title}](${SITE.url}${page.path === "/" ? "/" : page.path}): ${page.description}`)
  .join("\n");

const postLines = publishedPosts
  .map((post, i) => `- [${posts[i].title}](${SITE.url}${post.path}): ${posts[i].description}`)
  .join("\n");

await write(
  "llms.txt",
  `# Periwynk

> ${SITE.description}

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

${pageLines}
- [Privacy](${SITE.url}/privacy.html): How Periwynk LLC handles the information you share.
- [Terms](${SITE.url}/terms.html): Terms for working with Periwynk LLC.
- [Book a free 30-minute call](https://cal.com/ewetse/intro)
- [Periwynk on LinkedIn](${SITE.linkedin})
${postLines ? `\n## Blog posts\n\n${postLines}\n` : ""}
## Contact

There is no public email address on the website. Contact is the free 30-minute call or a message on LinkedIn.

See [llms-full.txt](${SITE.url}/llms-full.txt) for a fuller plain-language version of the public site copy.
`
);

function faqText(page) {
  if (!page.faq || !page.faq.length) return "";
  return `\nQuestions and answers:\n${page.faq.map((item) => `- ${item.q} ${item.a}`).join("\n")}\n`;
}

const fullPages = [...pages, ...publishedPosts]
  .filter((page) => page.path !== "/404.html")
  .map((page) => {
    const url = `${SITE.url}${page.path === "/" ? "/" : page.path}`;
    return `## ${page.title}\n\nURL: ${url}\n\n${page.intro || page.description}\n${faqText(page)}`;
  })
  .join("\n");

await write(
  "llms-full.txt",
  `# Periwynk (full public summary)

This file restates the public website in plain language. It does not add facts that are not already on ${SITE.url}/. There are no published prices, client names, reviews, or case-study results.

## Who

${SITE.description}

Periwynk LLC is run by Ewetse Chisenga. The business is based in St. Louis, Missouri, and works with business owners across the United States. LinkedIn: ${SITE.linkedin}

## Pages

${fullPages}

## Contact

There is no public email address on the website. Contact is through a free 30-minute call or LinkedIn: ${SITE.linkedin}
`
);

const rssItems = publishedPosts
  .map(
    (post, i) => `    <item>
      <title>${escapeHtml(posts[i].title)}</title>
      <link>${SITE.url}${post.path}</link>
      <guid>${SITE.url}${post.path}</guid>
      <description>${escapeHtml(posts[i].description)}</description>
      <pubDate>${new Date(`${posts[i].datePublished}T12:00:00-06:00`).toUTCString()}</pubDate>
    </item>`
  )
  .join("\n");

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
${rssItems}
  </channel>
</rss>
`
);

const redirects = [
  ["how-it-works.html", "/approach/", "how we work"],
  ["call-summaries.html", "/help/client-communication/", "client communication"],
  ["lead-prioritization.html", "/help/client-communication/", "client communication"],
  ["certificates.html", "/help/document-work/", "document work"],
  ["claims-intake.html", "/help/document-work/", "document work"],
  ["client-intake.html", "/help/document-work/", "document work"],
  ["renewals.html", "/help/client-communication/", "client communication"],
  ["help/index.html", "/#help", "where we help"],
  ["blog/why-cra-is-now-periwynk/index.html", "/blog/", "the blog"],
];
for (const [file, to, label] of redirects) {
  await write(file, redirectStub(to, label));
}

const staticFiles = [
  "CNAME",
  "robots.txt",
  "022bfe9b3aefbc409b4186663eaa04d4.txt",
  "site.webmanifest",
  ".nojekyll",
  "favicon.ico",
  "favicon.svg",
  "favicon.png",
  "favicon-16.png",
  "favicon-32.png",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
];
for (const file of staticFiles) {
  await copyFile(join(root, file), join(dist, file));
}
await cp(join(root, "Fonts"), join(dist, "Fonts"), { recursive: true });
await cp(join(root, "assets/brand"), join(dist, "assets/brand"), { recursive: true });
await cp(join(root, "assets/og"), join(dist, "assets/og"), { recursive: true });
await cp(join(root, "assets/blog"), join(dist, "assets/blog"), { recursive: true });
await cp(join(root, "assets/downloads"), join(dist, "assets/downloads"), { recursive: true });

// Keep the repository root previewable while Pages still publishes from main.
// The Actions workflow deploys dist/ only.
async function mirror(from, to) {
  const entries = await readdir(from, { withFileTypes: true });
  for (const entry of entries) {
    const src = join(from, entry.name);
    const dest = join(to, entry.name);
    if (entry.isDirectory()) {
      await mkdir(dest, { recursive: true });
      await mirror(src, dest);
    } else {
      await mkdir(dirname(dest), { recursive: true });
      await copyFile(src, dest);
    }
  }
}
await mirror(dist, root);

console.log(`Built ${pages.length + publishedPosts.length} pages into dist/.`);
