import { BOOKING_URL, CTA, SITE } from "./config.mjs";

const NAV = [
  { href: "/#services", label: "Services" },
  { href: "/ai-assessment/", label: "AI assessment" },
  { href: "/examples/", label: "Examples" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Blog" },
];

const CHEVRON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function navCurrent(href, path) {
  if (href === "/blog/" && path.startsWith("/blog")) return ' aria-current="page"';
  if (href !== "/#services" && path === href) return ' aria-current="page"';
  return "";
}

export function bookingBtn(extra = "") {
  return `<a class="btn ${extra}" href="${BOOKING_URL}" target="_blank" rel="noopener noreferrer">${CTA.label}</a>`;
}

export function faqBlock(items) {
  return `<div class="faq">${items
    .map(
      (item) => `<details>
      <summary>${item.q}</summary>
      <p>${item.a}</p>
    </details>`
    )
    .join("\n")}</div>`;
}

export function faqSchema(items, id) {
  return {
    "@type": "FAQPage",
    "@id": id,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a.replace(/<[^>]+>/g, "") },
    })),
  };
}

export function crumbs(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb">${items
    .map((item, i) =>
      item.href
        ? `<a href="${item.href}">${item.label}</a>${i < items.length - 1 ? "<span aria-hidden=\"true\">/</span>" : ""}`
        : `<span aria-current="page">${item.label}</span>`
    )
    .join(" ")}</nav>`;
}

export function helpRow(index, href, title, blurb) {
  return `<a class="help-row" href="${href}">
    <span class="help-index">${index}</span>
    <span class="help-copy"><strong>${title}</strong><span>${blurb}</span></span>
    <span class="help-go">${CHEVRON}</span>
  </a>`;
}

export function ctaBand() {
  return `<section class="cta-band band-peri" id="book">
    <div class="wrap reveal">
      <p class="eyebrow">Next step</p>
      <h2>Tell us about your business</h2>
      <p class="lede">${CTA.line}</p>
      <div class="btn-row">${bookingBtn()}</div>
      <p class="care">${CTA.care}</p>
    </div>
  </section>`;
}

function orgGraph() {
  return [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      legalName: SITE.legalName,
      url: `${SITE.url}/`,
      logo: `${SITE.url}/icon-512.png`,
      image: SITE.ogImage,
      description: SITE.description,
      founder: { "@id": `${SITE.url}/#ewetse` },
      sameAs: [
        SITE.linkedin,
        "https://techbehemoths.com/company/periwynk",
        "https://clutch.co/profile/periwynk",
        "https://www.crunchbase.com/organization/periwynk",
        "https://www.goodfirms.co/company/periwynk",
        "https://www.sortlist.com/agency/periwynk",
      ],
      areaServed: "United States",
      knowsAbout: ["AI implementation", "AI opportunity assessment", "workflow automation"],
      address: {
        "@type": "PostalAddress",
        addressLocality: "St. Louis",
        addressRegion: "MO",
        addressCountry: "US",
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE.url}/#ewetse`,
      name: SITE.founder,
      url: `${SITE.url}/about/`,
      jobTitle: "Founder",
      worksFor: { "@id": `${SITE.url}/#organization` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.name,
      url: `${SITE.url}/`,
      inLanguage: "en-US",
      publisher: { "@id": `${SITE.url}/#organization` },
      description: SITE.description,
    },
  ];
}

export function renderPage(page) {
  const path = page.path;
  const canonical = page.canonical === null ? null : page.canonical || `${SITE.url}${path === "/index.html" ? "/" : path}`;
  const robots = page.robots || "index, follow";
  const ogImage = page.ogImage || SITE.ogImage;
  const ogWidth = page.ogImageWidth || SITE.ogImageWidth;
  const ogHeight = page.ogImageHeight || SITE.ogImageHeight;
  const graph = [...orgGraph(), ...(page.schema || [])];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);

  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script>document.documentElement.classList.add("js");</script>
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="author" content="${SITE.founder}">
  <meta name="robots" content="${robots}">
  ${canonical ? `<link rel="canonical" href="${canonical}">` : ""}
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="/favicon-16.png" type="image/png" sizes="16x16">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#ece7de">
  <link rel="alternate" type="application/rss+xml" title="Periwynk blog" href="/blog/rss.xml">
  <meta property="og:type" content="${page.ogType || "website"}">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="${ogWidth}">
  <meta property="og:image:height" content="${ogHeight}">
  <meta property="og:image:alt" content="The Periwynk flower mark and wordmark">
  <meta property="og:locale" content="${SITE.locale}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="twitter:image:alt" content="The Periwynk flower mark and wordmark">
  <link rel="preload" href="/Fonts/Basique.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/Fonts/Basique_2.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/brand/periwynk-mark-a.svg" as="image" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${SITE.ga}');
    function loadAnalytics() {
      var script = document.createElement('script');
      script.src = 'https://www.googletagmanager.com/gtag/js?id=${SITE.ga}';
      script.async = true;
      document.head.appendChild(script);
    }
    if ('requestIdleCallback' in window) requestIdleCallback(loadAnalytics, { timeout: 2500 });
    else window.addEventListener('load', loadAnalytics);
  </script>
  <script type="application/ld+json">
${json}
  </script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <nav class="nav-shell wrap" aria-label="Primary">
      <a href="/" class="logo" aria-label="Periwynk home">
        <img class="logo-mark" src="/assets/brand/periwynk-mark-a.svg" alt="" width="28" height="28">
        <img class="logo-word" src="/assets/brand/periwynk-wordmark.svg" alt="Periwynk" width="92" height="18">
      </a>
      <ul class="nav-links">
        ${NAV.map((item) => `<li><a href="${item.href}"${navCurrent(item.href, path)}>${item.label}</a></li>`).join("\n        ")}
      </ul>
      ${bookingBtn("btn-nav nav-cta")}
      <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navDrawer" aria-label="Open menu"><span></span></button>
    </nav>
    <div class="nav-drawer wrap" id="navDrawer">
      ${NAV.map((item) => `<a href="${item.href}"${navCurrent(item.href, path)}>${item.label}</a>`).join("\n      ")}
      <a href="${BOOKING_URL}" target="_blank" rel="noopener noreferrer">${CTA.label}</a>
    </div>
  </header>
  <main id="main">
${page.body}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div>
        <p><strong>${SITE.legalName}</strong></p>
        <p>Based in St. Louis, working with business owners nationwide.</p>
      </div>
      <p class="footer-links">
        <a href="/ai-assessment/">AI assessment</a>
        <a href="/help/document-work/">Documents</a>
        <a href="/help/client-communication/">Follow-up</a>
        <a href="/help/data-between-systems/">Data handoff</a>
        <a href="/help/internal-knowledge/">Internal answers</a>
        <a href="/examples/">Examples</a>
        <a href="/industries/">Industries</a>
        <a href="/about/">About</a>
        <a href="/approach/">Approach</a>
        <a href="/blog/">Blog</a>
        <a href="/privacy.html">Privacy</a>
        <a href="/terms.html">Terms</a>
        <a href="${SITE.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </p>
    </div>
  </footer>
  <div class="sticky-cta" id="stickyCta" hidden>${bookingBtn("btn-block")}</div>
  <div class="toast" id="toast" role="status" aria-live="polite" hidden>Link copied</div>
  <script src="/assets/site.js"></script>
</body>
</html>
`;
}
