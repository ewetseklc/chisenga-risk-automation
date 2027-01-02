import { BOOKING_URL, CTA, SITE } from "./config.mjs";
import { bookingBtn, crumbs, ctaBand, faqBlock, faqSchema, helpRow } from "./layout.mjs";

const HOME_FAQ = [
  {
    q: "Do you work with my industry?",
    a: "Yes. We work across industries. We start with your processes and recommend changes based on what we find.",
  },
  {
    q: "Do we have to change our systems?",
    a: "No. We start with what you already use. If something different would help, we explain why before changing anything.",
  },
  {
    q: "What does it cost?",
    a: "The first call is free. We discuss the price of the assessment and later work on that call.",
  },
];

const SCALE =
  "We start small, with one process, one department, or one team at a time, and build from there. Each step stands on its own, so you and your team get the most out of every engagement and can stop after any one of them.";

function breadcrumb(path, items) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE.url}${path}#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.item,
    })),
  };
}

function webpage(path, name, description, extra = {}) {
  const node = {
    "@type": extra.type || "WebPage",
    "@id": `${SITE.url}${path}#webpage`,
    url: `${SITE.url}${path}`,
    name,
    description,
    isPartOf: { "@id": `${SITE.url}/#website` },
    about: { "@id": `${SITE.url}/#organization` },
    inLanguage: "en-US",
  };
  if (path !== "/") node.breadcrumb = { "@id": `${SITE.url}${path}#breadcrumb` };
  if (extra.mainEntity) node.mainEntity = extra.mainEntity;
  return node;
}

function serviceSchema(path, name, serviceType, description) {
  return {
    "@type": "Service",
    "@id": `${SITE.url}${path}#service`,
    name,
    serviceType,
    description,
    url: `${SITE.url}${path}`,
    provider: { "@id": `${SITE.url}/#organization` },
    areaServed: "United States",
  };
}

function walkthrough(today, setup) {
  const pills = (n, label) =>
    `<div class="step-pills" role="group" aria-label="${label}">${Array.from({ length: n }, (_, i) => `<button type="button" data-step-pill${i === 0 ? ' aria-current="step"' : ""}>${i + 1}</button>`).join("")}</div>`;
  const steps = (list) =>
    list
      .map(
        (step, i) =>
          `<article class="step-card" data-step${i ? " hidden" : ""}><h3>${step.h}</h3><p>${step.p}</p></article>`
      )
      .join("");
  return `<div class="walk-shell" data-walkthrough>
    <div class="mode-toggle" role="group" aria-label="Workflow view">
      <button type="button" data-mode="today" aria-pressed="true">How it usually runs today</button>
      <button type="button" data-mode="setup" aria-pressed="false">How it runs once set up</button>
    </div>
    <div data-view="today">
      ${pills(today.length, "Today steps")}
      <p class="stepper-status" data-step-status>Step 1 of ${today.length}</p>
      ${steps(today)}
      <div class="step-nav">
        <button class="btn btn-glass" type="button" data-prev>Previous</button>
        <button class="btn" type="button" data-next>Next</button>
      </div>
    </div>
    <div data-view="setup" hidden>
      ${pills(setup.length, "Set up steps")}
      <p class="stepper-status" data-step-status>Step 1 of ${setup.length}</p>
      ${steps(setup)}
      <div class="step-nav">
        <button class="btn btn-glass" type="button" data-prev>Previous</button>
        <button class="btn" type="button" data-next>Next</button>
      </div>
    </div>
  </div>`;
}

function estimator() {
  const tasks = [
    ["documents", "Processing documents"],
    ["comms", "Client communication and follow-up"],
    ["data", "Moving data between systems"],
    ["knowledge", "Finding information"],
  ];
  return `<form class="estimator" id="estimator-form" action="#estimator">
    <fieldset class="task-list">
      <legend class="visually-hidden">Common repetitive tasks</legend>
      ${tasks
        .map(
          ([id, label]) => `<div class="task" id="task-wrap-${id}">
        <div class="task-head">
          <input type="checkbox" id="task-${id}" name="${id}">
          <label for="task-${id}">${label}</label>
        </div>
        <div class="task-fields">
          <label for="hours-${id}">Hours per week</label>
          <input type="number" id="hours-${id}" min="0" max="40" step="0.5" value="2" inputmode="decimal">
          <input type="range" id="range-${id}" min="0" max="20" step="0.5" value="2" aria-label="Hours per week for ${label}">
        </div>
      </div>`
        )
        .join("")}
      <div class="rate-field">
        <label for="hourly-rate">Optional hourly value of your time</label>
        <input type="number" id="hourly-rate" min="0" step="1" inputmode="decimal" placeholder="75">
      </div>
    </fieldset>
    <div class="result-panel" aria-live="polite">
      <h3>Your estimate</h3>
      <p id="estimator-empty">Select at least one task to see weekly, monthly, and yearly hours.</p>
      <div id="estimator-results" hidden>
        <div class="stat"><div class="stat-label"><span>This week</span><strong><span id="hours-week">0</span> hours</strong></div><div class="bar"><span id="bar-week"></span></div></div>
        <div class="stat"><div class="stat-label"><span>This month, using 4 weeks</span><strong><span id="hours-month">0</span> hours</strong></div><div class="bar bar-month"><span id="bar-month"></span></div></div>
        <div class="stat"><div class="stat-label"><span>This year, using 52 weeks</span><strong><span id="hours-year">0</span> hours</strong></div><div class="bar bar-year"><span id="bar-year"></span></div></div>
        <p id="year-money-wrap" hidden>Rough yearly value of that time: <strong id="year-money"></strong></p>
        <p class="sink" id="biggest-sink"></p>
      </div>
      <div id="estimator-live" class="visually-hidden" aria-live="polite"></div>
      <p class="micro">Estimate based on the numbers you entered. Not a promise of results.</p>
      <div class="btn-row">
        <button class="btn btn-glass" type="button" id="copy-share">Copy share link</button>
        ${bookingBtn()}
      </div>
    </div>
  </form>`;
}

export const pages = [];

pages.push({
  path: "/",
  file: "index.html",
  title: "Periwynk | AI Consulting and Implementation for Businesses",
  description:
    "Periwynk is an AI implementation partner and learning resource for business owners nationwide, starting with one process at a time.",
  lastmod: "2026-12-29",
  schema: [
    webpage("/", "Periwynk | AI Consulting and Implementation for Businesses", "Periwynk is an AI implementation partner and learning resource for business owners nationwide, starting with one process at a time."),
    faqSchema(HOME_FAQ, `${SITE.url}/#faq`),
  ],
  body: `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">AI implementation partner</p>
          <h1>AI consulting and implementation for your business</h1>
          <p class="lede">Periwynk is an AI implementation partner and learning resource for business owners. At Periwynk, we find where AI and automation fit your business, implement the changes with you, and teach your team to use them.</p>
          <div class="btn-row">
            ${bookingBtn()}
            <a class="btn btn-glass" href="#services">See how we work</a>
          </div>
          <p class="micro">${CTA.micro}</p>
        </div>
        <div class="hero-mark" aria-hidden="true">
          <span class="hero-orbit"></span>
          <img class="hero-flower" src="/assets/brand/periwynk-mark-a.svg" alt="" width="380" height="380" fetchpriority="high">
        </div>
      </div>
    </section>

    <section class="section" id="help">
      <div class="wrap reveal">
        <div class="section-head">
          <p class="eyebrow">Where we help</p>
          <h2>The work that takes up your team's week</h2>
        </div>
        <div class="help-list">
          ${helpRow("01", "/help/document-work/", "Document-heavy work", "Intake, applications, and reports.")}
          ${helpRow("02", "/help/client-communication/", "Client communication", "Inquiries, updates, and follow-ups.")}
          ${helpRow("03", "/help/data-between-systems/", "Data between systems", "Information copied from one place to another.")}
          ${helpRow("04", "/help/internal-knowledge/", "Internal knowledge", "Finding answers in your documents and procedures.")}
        </div>
        <a class="industry-link" href="/industries/">We work across industries and are not tied to any one solution.</a>
      </div>
    </section>

    <section class="section band-graphite" id="services">
      <div class="wrap reveal">
        <p class="eyebrow">How we work</p>
        <h2>From assessment to everyday use</h2>
        <p class="scale-line">${SCALE}</p>
        <ol class="timeline" data-timeline>
          <li class="tl-item is-open">
            <button class="tl-toggle" type="button" aria-expanded="true">
              <span class="tl-num">01</span>
              <span class="tl-title">AI opportunity assessment</span>
              <span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
            </button>
            <div class="tl-panel"><div>
              <p>A focused session and a written report. You get a short list of where AI and automation would pay off, what to leave alone, and where to start.</p>
            </div></div>
            <a class="tl-link" href="/ai-assessment/">Learn about the assessment</a>
          </li>
          <li class="tl-item">
            <button class="tl-toggle" type="button" aria-expanded="false">
              <span class="tl-num">02</span>
              <span class="tl-title">Implementation</span>
              <span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
            </button>
            <div class="tl-panel"><div>
              <p>You choose what to change. We build and roll it out with your team, starting with the systems you already use.</p>
            </div></div>
            <a class="tl-link" href="/approach/">See how implementation works</a>
          </li>
          <li class="tl-item">
            <button class="tl-toggle" type="button" aria-expanded="false">
              <span class="tl-num">03</span>
              <span class="tl-title">Ongoing partnership and team enablement</span>
              <span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
            </button>
            <div class="tl-panel"><div>
              <p>An optional monthly partnership. We keep things running and teach your staff to use AI well.</p>
            </div></div>
            <a class="tl-link" href="/approach/#partnership">See the ongoing partnership</a>
          </li>
        </ol>
      </div>
    </section>

    <section class="section">
      <div class="wrap reveal">
        <p class="eyebrow">Examples</p>
        <h2>See an example workflow</h2>
        <p class="lede">Short walkthroughs of the kind of systems we set up. These are examples, not client case studies.</p>
        <div class="btn-row"><a class="btn btn-glass" href="/examples/">View examples</a></div>
      </div>
    </section>

    <section class="section band-card" id="faq">
      <div class="wrap reveal">
        <p class="eyebrow">FAQ</p>
        <h2>Questions owners ask first</h2>
        ${faqBlock(HOME_FAQ)}
      </div>
    </section>
    ${ctaBand()}
  `,
});

const assessmentFaq = [
  { q: "What do we get from the assessment?", a: "You get a focused session, a written report, and a short list of where to start." },
  { q: "Does the assessment include implementation?", a: "No. Implementation is a separate project. You decide whether to go ahead." },
  { q: "How long is the first call?", a: "The first call is free and lasts 30 minutes. We learn how your business runs and what takes up your week." },
  { q: "How should I prepare for an AI opportunity assessment?", a: "Bring a short description of how the work runs today and where the week gets stuck. That is enough to start." },
  { q: "Which tasks should stay manual?", a: "Tasks that need judgment, a personal conversation, or a decision you want to keep yourself should stay manual." },
  { q: "Can I implement the report myself?", a: "Yes. The report is yours to use. Implementation with us is a separate project." },
];

pages.push({
  path: "/ai-assessment/",
  file: "ai-assessment/index.html",
  title: "AI Opportunity Assessment for Businesses | Periwynk",
  description: "An AI opportunity assessment that gives you a short list of where AI and automation would pay off, what to leave alone, and where to start.",
  lastmod: "2026-12-29",
  schema: [
    webpage("/ai-assessment/", "AI Opportunity Assessment for Businesses | Periwynk", "An AI opportunity assessment that gives you a short list of where AI and automation would pay off, what to leave alone, and where to start."),
    breadcrumb("/ai-assessment/", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "AI assessment", item: `${SITE.url}/ai-assessment/` },
    ]),
    faqSchema(assessmentFaq, `${SITE.url}/ai-assessment/#faq`),
    {
      "@type": "Service",
      name: "AI opportunity assessment",
      "@id": `${SITE.url}/ai-assessment/#service`,
      url: `${SITE.url}/ai-assessment/`,
      serviceType: "AI opportunity assessment",
      provider: { "@id": `${SITE.url}/#organization` },
      areaServed: "United States",
      description: "An AI opportunity assessment with a written report on where AI and automation would pay off, what to leave alone, and where to start.",
    },
  ],
  body: `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "AI assessment" }])}
        <p class="eyebrow">Front door</p>
        <h1>AI opportunity assessment</h1>
        <p class="lede">An AI opportunity assessment is a review of one process, department, or team to identify where AI and automation would pay off and where to leave things as they are. It includes a focused session and ends with a written report and a short, prioritized list.</p>
        <div class="btn-row">${bookingBtn()}</div>
        <p class="micro">${CTA.micro}</p>
      </div>
    </section>
    <section class="section">
      <div class="wrap split reveal">
        <div>
          <p class="eyebrow">What you get</p>
          <h2>A short list, and a place to start</h2>
        </div>
        <ul class="plain-list">
          <li>A conversation about how your business works</li>
          <li>A written report grouping opportunities by revenue, time saved, and quality</li>
          <li>A short, prioritized list, with one suggested place to start</li>
          <li>A clear test for when each change is done</li>
        </ul>
      </div>
    </section>
    <section class="section band-card">
      <div class="wrap reveal">
        <p class="eyebrow">What happens next</p>
        <h2>Implementation is a separate project</h2>
        <p class="lede">You decide whether to go ahead. Knowing where not to use AI matters as much as knowing where to use it. Even if you go no further with us, you will know what deserves your attention.</p>
        <p class="lede">The assessment can look at processes such as <a class="text-link" href="/help/document-work/">document work</a>, <a class="text-link" href="/help/client-communication/">client communication and follow-up</a>, <a class="text-link" href="/help/data-between-systems/">data between systems</a>, and <a class="text-link" href="/help/internal-knowledge/">internal knowledge</a>.</p>
      </div>
    </section>
    <section class="section" id="faq">
      <div class="wrap reveal">
        <p class="eyebrow">FAQ</p>
        <h2>Questions about the assessment</h2>
        ${faqBlock(assessmentFaq)}
      </div>
    </section>
    ${ctaBand()}
  `,
});

const helpPages = [
  {
    slug: "document-work",
    title: "AI Document Processing and Intake Automation",
    h1: "Help with document-heavy work",
    description: "Use AI to check intake forms, flag missing documents, and draft reports from records your business already keeps, with a person reviewing the work.",
    intro: "AI document processing uses AI to read incoming forms and files, check for missing information, and draft documents from existing records. We set this up for one document process at a time, such as intake packets, applications, or recurring reports.",
    related: `<p>Related work: <a class="text-link" href="/help/data-between-systems/">moving data between systems</a> and <a class="text-link" href="/help/internal-knowledge/">finding answers in internal documents</a>.</p>`,
    problems: [
      ["Packets arrive incomplete", "Staff chase missing fields, signatures, or attachments before the real work can start."],
      ["The same details are typed twice", "Information from a form is copied into another system, then into a report."],
      ["Reports wait on leftover time", "The weekly or monthly write-up depends on someone assembling it after hours."],
    ],
    builds: [
      "A clearer intake path that asks for the details you actually need",
      "Checks that flag missing items before a file moves forward",
      "Draft reports built from records your team already keeps",
    ],
    steps: [
      ["Assessment", "We look at one document flow, such as intake or reporting, and note where time is lost."],
      ["Implementation", "We set up the chosen change with the people who handle those documents today."],
      ["Partnership", "If you want it, we keep the flow running and teach staff how to use it."],
    ],
    faq: [
      { q: "Do we have to replace our current forms?", a: "We start with the forms and files you already use. If a change would help, we explain why first." },
      { q: "Will this write documents without a person reviewing them?", a: "No. A person reviews documents that need judgment before they go out. The aim is less chasing and retyping." },
      { q: "Where should we start?", a: "Start with one packet, one application type, or one recurring report." },
      { q: "How do I check whether AI extracted the right information from a document?", a: "Compare the extracted details with the original document, and have a person confirm anything that will be used for a decision." },
    ],
  },
  {
    slug: "client-communication",
    title: "Automate Client Communication and Follow-Up",
    h1: "Help with client communication and follow-up",
    description: "Set up faster replies to new inquiries and timely follow-ups, while your team handles the conversations that need a person.",
    intro: "Client communication automation sends timely replies and follow-ups based on rules you set, and hands the conversation to a person when needed. We help your team apply it to new inquiries, client updates, and follow-ups.",
    problems: [
      ["The first reply waits", "A missed call or new inquiry sits until someone has a spare minute."],
      ["Follow-up depends on memory", "Quotes, reminders, and check-ins happen when someone remembers."],
      ["Updates scatter across channels", "The client asked in one place, and the answer lives in another."],
    ],
    builds: [
      "A faster first reply, in your voice, when a call or inquiry arrives",
      "Timed follow-ups for quotes, rebooking, or unpaid invoices",
      "A clean handoff back to you when the conversation needs a person",
    ],
    steps: [
      ["Assessment", "We look at one communication path and where replies or follow-ups stall."],
      ["Implementation", "We set up the change with your team, using the wording and timing you choose."],
      ["Partnership", "Optional ongoing help keeps the rhythm steady and teaches staff how to use it."],
    ],
    faq: [
      { q: "Will messages go out without us seeing them?", a: "You decide. We set the wording, the timing, and when a person should step in before messages go out." },
      { q: "Can this cover more than phone calls?", a: "Yes. The same idea applies to inquiries, updates, and follow-ups that arrive in other ways." },
      { q: "Where can we see an example?", a: "The example workflows show quote follow-up, missed-call replies, rebooking, and invoice reminders." },
      { q: "Which customer messages should always be answered by a person?", a: "Any message that needs judgment, or that the customer expects a person to handle, should go to a person." },
    ],
    extra: `<div class="chip-row">
      <a class="chip" href="/quote-follow-up-automation/">Quote follow-up</a>
      <a class="chip" href="/missed-call-text-back/">Missed-call replies</a>
      <a class="chip" href="/past-customer-rebooking/">Past-customer rebooking</a>
      <a class="chip" href="/invoice-payment-follow-up/">Invoice follow-up</a>
    </div>`,
  },
  {
    slug: "data-between-systems",
    title: "Stop Duplicate Data Entry Between Systems",
    h1: "Help moving data between systems",
    description: "Automate moving customer and business data between the systems you already use, with clear rules and a person reviewing exceptions.",
    intro: "Automating data transfer between systems means entering information once and passing it to every system that needs it. We trace one handoff, agree on how the fields match, and connect the systems you already use.",
    related: `<p>Related work: <a class="text-link" href="/help/document-work/">document processing and intake</a> and <a class="text-link" href="/help/internal-knowledge/">finding answers in internal documents</a>.</p>`,
    problems: [
      ["Copy and paste is the integration", "Staff move details from email, notes, or a spreadsheet into the system of record."],
      ["Records drift apart", "One place is updated, and the other still shows yesterday's information."],
      ["Handoffs lose context", "The next person starts from a blank page because the details did not travel with the work."],
    ],
    builds: [
      "A single capture of the details, then a path into the systems that need them",
      "Fewer duplicate fields for staff to keep in sync",
      "A clear point where a person reviews anything unusual",
    ],
    steps: [
      ["Assessment", "We trace one handoff and list where the same details are entered more than once."],
      ["Implementation", "We connect that one path with your team, starting from the systems you already use."],
      ["Partnership", "If you want it, we keep the connection healthy as the work changes."],
    ],
    faq: [
      { q: "Do we have to change systems?", a: "We start with what you already use. If something different would help, we explain why before changing anything." },
      { q: "Is this a large integration project?", a: "We start with one process, one department, or one team, and build from there." },
      { q: "What if a field does not match?", a: "We agree the rules with you, and a person reviews the exceptions." },
      { q: "How do I decide which system holds the correct record?", a: "Use the system your team already treats as the source of truth for that record, and send updates from there." },
    ],
  },
  {
    slug: "internal-knowledge",
    title: "AI Search for Internal Documents",
    h1: "Help finding answers in internal knowledge",
    description: "Help your team find answers in company documents and procedures, starting with one set of files and the questions staff ask most often.",
    intro: "AI search for internal documents lets staff ask a question in plain language and find the relevant passage in company files and procedures. We start with one set of documents and name the person responsible for keeping them current.",
    related: `<p>Related work: <a class="text-link" href="/help/document-work/">document processing and intake</a> and <a class="text-link" href="/help/data-between-systems/">moving data between systems</a>.</p>`,
    problems: [
      ["The answer lives in someone's head", "New questions wait until the person who knows is free."],
      ["Folders multiply", "The current procedure is hard to tell from last year's copy."],
      ["The same question comes back", "Staff ask again because the written answer is hard to find."],
    ],
    builds: [
      "A clearer home for the documents and procedures the team already uses",
      "A way to search those materials and get to the relevant passage",
      "A habit of keeping the source current, with a person owning the answer",
    ],
    steps: [
      ["Assessment", "We look at one set of documents or procedures and how staff search today."],
      ["Implementation", "We set up the chosen change with the team that uses those materials."],
      ["Partnership", "Optional ongoing help keeps the knowledge current and teaches staff how to use it."],
    ],
    faq: [
      { q: "Do we need a new knowledge base first?", a: "We start with the documents and procedures you already have." },
      { q: "Will staff still check the source?", a: "Yes. The aim is to find the right passage faster, then let a person confirm it." },
      { q: "Where should we start?", a: "Start with one team and the questions they answer most often." },
      { q: "How do I prepare company documents before using AI to search them?", a: "Start with the current version of each procedure, set aside outdated copies, and name the person who keeps the files current." },
      { q: "How can I keep confidential documents out of AI search?", a: "Leave confidential documents out of the first set. Start with materials staff are already allowed to read." },
    ],
  },
];

for (const help of helpPages) {
  const path = `/help/${help.slug}/`;
  pages.push({
    path,
    file: `help/${help.slug}/index.html`,
    title: `${help.title} | Periwynk`,
    description: help.description,
    lastmod: "2026-12-29",
    faq: help.faq,
    intro: help.intro,
    schema: [
      webpage(path, `${help.title} | Periwynk`, help.description),
      breadcrumb(path, [
        { name: "Home", item: `${SITE.url}/` },
        { name: help.title, item: `${SITE.url}${path}` },
      ]),
      faqSchema(help.faq, `${SITE.url}${path}#faq`),
      serviceSchema(path, help.title, help.title, help.description),
    ],
    body: `
      <section class="page-hero">
        <div class="wrap">
          ${crumbs([{ href: "/", label: "Home" }, { href: "/#help", label: "Where we help" }, { label: help.title }])}
          <p class="eyebrow">Where we help</p>
          <h1>${help.h1}</h1>
          <p class="lede">${help.intro}</p>
        </div>
      </section>
      <section class="section">
        <div class="wrap reveal">
          <p class="eyebrow">Common problems</p>
          <h2>Where the week gets stuck</h2>
          <div class="problem-list">
            ${help.problems.map(([h, p]) => `<article class="problem-item"><h3>${h}</h3><p>${p}</p></article>`).join("")}
          </div>
        </div>
      </section>
      <section class="section band-card">
        <div class="wrap reveal">
          <p class="eyebrow">What we build</p>
          <h2>What we put in place</h2>
          <ul class="plain-list">${help.builds.map((item) => `<li>${item}</li>`).join("")}</ul>
          <p>To start, we look at the current process and the files or messages it already uses. A person reviews exceptions and anything that needs judgment.</p>
          <p>Not sure which process to start with? See what's included in an <a class="text-link" href="/ai-assessment/">AI opportunity assessment</a>.</p>
          ${help.related || ""}
          ${help.extra || ""}
        </div>
      </section>
      <section class="section band-graphite">
        <div class="wrap reveal">
          <p class="eyebrow">How the three steps apply</p>
          <h2>Start with one process</h2>
          <p class="scale-line">${SCALE}</p>
          <ol class="timeline" data-timeline>
            ${help.steps
              .map(
                ([title, text], i) => `<li class="tl-item${i === 0 ? " is-open" : ""}">
              <button class="tl-toggle" type="button" aria-expanded="${i === 0 ? "true" : "false"}">
                <span class="tl-num">0${i + 1}</span>
                <span class="tl-title">${title}</span>
                <span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span>
              </button>
              <div class="tl-panel"><div><p>${text}</p></div></div>
            </li>`
              )
              .join("")}
          </ol>
        </div>
      </section>
      <section class="section" id="faq">
        <div class="wrap reveal">
          <p class="eyebrow">FAQ</p>
          <h2>Questions about this work</h2>
          ${faqBlock(help.faq)}
        </div>
      </section>
      ${ctaBand()}
    `,
  });
}

pages.push({
  path: "/examples/",
  file: "examples/index.html",
  title: "AI and Workflow Automation Examples | Periwynk",
  description: "Walkthroughs of AI and workflow automation examples from Periwynk. These show how the systems work and are not client case studies.",
  schema: [
    webpage("/examples/", "AI and Workflow Automation Examples | Periwynk", "Walkthroughs of AI and workflow automation examples from Periwynk. These show how the systems work and are not client case studies."),
    breadcrumb("/examples/", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "Examples", item: `${SITE.url}/examples/` },
    ]),
  ],
  body: `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Examples" }])}
        <p class="eyebrow">Examples</p>
        <h1>Example workflows</h1>
        <p class="lede">Walkthroughs of the kind of systems we set up. These are examples, not client case studies.</p>
      </div>
    </section>
    <section class="section" id="workflows">
      <div class="wrap reveal">
        <div class="example-list">
          <a class="example-row" href="/quote-follow-up-automation/"><strong>Quote follow-up</strong><span>A polite check-in after a quote goes out.</span></a>
          <a class="example-row" href="/missed-call-text-back/"><strong>Missed-call replies</strong><span>A faster first reply when a call or inquiry arrives.</span></a>
          <a class="example-row" href="/past-customer-rebooking/"><strong>Past-customer rebooking</strong><span>A well-timed reminder when repeat work comes due.</span></a>
          <a class="example-row" href="/invoice-payment-follow-up/"><strong>Invoice follow-up</strong><span>A courteous reminder when payment is due.</span></a>
        </div>
      </div>
    </section>
    <section class="section band-card" id="estimator">
      <div class="wrap reveal">
        <p class="eyebrow">Busywork estimator</p>
        <h2>Where does your week go?</h2>
        <p class="lede">Check the kinds of work that keep coming back, add rough hours, and see the week, month, and year add up.</p>
        ${estimator()}
      </div>
    </section>
    ${ctaBand()}
  `,
});

pages.push({
  path: "/industries/",
  file: "industries/index.html",
  title: "AI Automation for Different Industries | Periwynk",
  description: "Common AI and automation opportunities for insurance agencies, professional service firms, and service businesses, from client intake to follow-up.",
  lastmod: "2026-12-29",
  schema: [
    webpage("/industries/", "AI Automation for Different Industries | Periwynk", "Common AI and automation opportunities for insurance agencies, professional service firms, and service businesses, from client intake to follow-up."),
    breadcrumb("/industries/", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "Industries", item: `${SITE.url}/industries/` },
    ]),
  ],
  body: `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Industries" }])}
        <p class="eyebrow">Across industries</p>
        <h1>Common problems, different businesses</h1>
        <p class="lede">Insurance agencies, professional service firms, and service businesses often spend time on the same kinds of work: collecting information, answering clients, moving data, and finding the right procedure.</p>
        <p class="lede">We work across industries and are not tied to any one solution. The work usually starts with a familiar problem, then with how your team already handles it.</p>
      </div>
    </section>
    <section class="section">
      <div class="wrap reveal">
        <div class="problem-list">
          <article class="problem-item">
            <h2>Insurance agencies</h2>
            <p>Applications, certificates, and client follow-up often move through several hands before anyone has a complete picture.</p>
            <div class="chip-row">
              <a class="chip" href="/help/document-work/">Document-heavy work</a>
              <a class="chip" href="/help/client-communication/">Client communication</a>
            </div>
          </article>
          <article class="problem-item">
            <h2>Banks and professional service firms</h2>
            <p>Intake, file assembly, and finding the current procedure can take longer than the advice or decision that follows.</p>
            <div class="chip-row">
              <a class="chip" href="/help/document-work/">Document-heavy work</a>
              <a class="chip" href="/help/internal-knowledge/">Internal knowledge</a>
            </div>
          </article>
          <article class="problem-item">
            <h2>Service businesses</h2>
            <p>Quotes go quiet, calls are missed, and invoices wait for a reminder that depends on leftover time.</p>
            <div class="chip-row">
              <a class="chip" href="/quote-follow-up-automation/">Quote follow-up</a>
              <a class="chip" href="/missed-call-text-back/">Missed-call replies</a>
              <a class="chip" href="/past-customer-rebooking/">Past-customer rebooking</a>
              <a class="chip" href="/invoice-payment-follow-up/">Invoice follow-up</a>
            </div>
          </article>
          <article class="problem-item">
            <h2>Any team copying the same details</h2>
            <p>When information is retyped from one system into another, errors and delays follow the work around.</p>
            <div class="chip-row">
              <a class="chip" href="/help/data-between-systems/">Data between systems</a>
            </div>
          </article>
        </div>
      </div>
    </section>
    ${ctaBand()}
  `,
});

pages.push({
  path: "/about/",
  file: "about/index.html",
  title: "About Periwynk | Ewetse Chisenga",
  description: "Periwynk is an AI implementation partner and learning resource for business owners. Meet Ewetse Chisenga and start with a free 30-minute call.",
  lastmod: "2026-12-29",
  schema: [
    webpage("/about/", "About Periwynk | Ewetse Chisenga", "Periwynk is an AI implementation partner and learning resource for business owners.", {
      type: "AboutPage",
      mainEntity: { "@id": `${SITE.url}/#organization` },
    }),
    breadcrumb("/about/", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "About", item: `${SITE.url}/about/` },
    ]),
  ],
  body: `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "About" }])}
        <p class="eyebrow">About</p>
        <h1>Built for business owners and their teams</h1>
      </div>
    </section>
    <section class="section">
      <div class="wrap reveal">
        <div class="prose">
          <p>We care about three things as business owners: saving time, saving money, and making money. Periwynk was started to help other business owners and their teams do the same with AI.</p>
          <p>Periwynk was founded by Ewetse Chisenga, who works directly with each business.</p>
          <p>Periwynk is an AI implementation partner and learning resource for business owners. We work across industries, giving owners and their teams the tools to compete and grow while simplifying their workday. We help with document-heavy work like intake, applications, and reports, client communication and follow-up, moving data between systems, and finding answers in internal knowledge.</p>
          <p>Most of us spend hours each week on work we don't need to be doing ourselves. The technology is already out there, and we bridge the gap between what it can do and what your business actually needs.</p>
          <p>${SCALE}</p>
          <p>${CTA.care}</p>
        </div>
      </div>
    </section>
    <section class="section band-card" id="contact">
      <div class="wrap reveal">
        <p class="eyebrow">Contact</p>
        <h2>Start with a conversation</h2>
        <p class="lede">${CTA.line}</p>
        <div class="btn-row">
          ${bookingBtn()}
          <a class="btn btn-glass" href="${SITE.linkedin}" target="_blank" rel="noopener noreferrer">Message Periwynk on LinkedIn</a>
        </div>
      </div>
    </section>
    ${ctaBand()}
  `,
});

pages.push({
  path: "/approach/",
  file: "approach/index.html",
  title: "How AI Implementation Works at Periwynk",
  description: "We start small, with one process, one department, or one team at a time. Assessment, implementation, and an optional ongoing partnership.",
  lastmod: "2026-12-29",
  schema: [
    webpage("/approach/", "How AI Implementation Works at Periwynk", "We start small, with one process, one department, or one team at a time. Assessment, implementation, and an optional ongoing partnership."),
    breadcrumb("/approach/", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "Approach", item: `${SITE.url}/approach/` },
    ]),
    faqSchema([
      { q: "What do we need to provide?", a: "You need to show us how the work runs today and where the week gets stuck. We start from the process, department, or team you choose." },
      { q: "How is a change tested before daily use?", a: "We agree a clear test for when the change is done, and your team tries it on the real work before it becomes the daily habit." },
    ], `${SITE.url}/approach/#faq`),
  ],
  body: `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Approach" }])}
        <p class="eyebrow">How we work</p>
        <h1>How we implement AI in your business</h1>
        <p class="lede">AI implementation is the process of putting AI and automation into the daily work of a business. We do it in three steps, and you can stop after any of them.</p>
        <p class="lede">${SCALE}</p>
      </div>
    </section>
    <section class="section band-graphite">
      <div class="wrap reveal">
        <ol class="timeline" data-timeline>
          <li class="tl-item is-open">
            <h2 class="tl-title"><button class="tl-toggle" type="button" aria-expanded="true"><span class="tl-num">01</span><span>AI opportunity assessment</span><span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button></h2>
            <div class="tl-panel"><div><p>A session and a written report with a short list of where AI and automation would pay off, and where they wouldn't. Knowing where not to use AI matters as much as knowing where to use it.</p></div></div>
            <a class="tl-link" href="/ai-assessment/">Learn about the assessment</a>
          </li>
          <li class="tl-item">
            <h2 class="tl-title"><button class="tl-toggle" type="button" aria-expanded="false"><span class="tl-num">02</span><span>Implementation</span><span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button></h2>
            <div class="tl-panel"><div><p>We build and roll out the changes you choose with your team, starting with the systems you already use.</p></div></div>
            <a class="tl-link" href="/examples/">View examples</a>
          </li>
          <li class="tl-item" id="partnership">
            <h2 class="tl-title"><button class="tl-toggle" type="button" aria-expanded="false"><span class="tl-num">03</span><span>Ongoing partnership and team enablement</span><span class="tl-chevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button></h2>
            <div class="tl-panel"><div><p>An optional monthly partnership to keep things running and teach your staff to use AI well.</p></div></div>
            <a class="tl-link" href="/about/">About Periwynk</a>
          </li>
        </ol>
      </div>
    </section>
    <section class="section" id="faq">
      <div class="wrap reveal">
        <p class="eyebrow">FAQ</p>
        <h2>Questions about how we work</h2>
        ${faqBlock([
          { q: "What do we need to provide?", a: "You need to show us how the work runs today and where the week gets stuck. We start from the process, department, or team you choose." },
          { q: "How is a change tested before daily use?", a: "We agree a clear test for when the change is done, and your team tries it on the real work before it becomes the daily habit." },
        ])}
      </div>
    </section>
    ${ctaBand()}
  `,
});

const workflows = [
  {
    slug: "quote-follow-up-automation",
    crumb: "Quote follow-up",
    title: "Quote Follow-Up Automation, Set Up With You | Periwynk",
    description: "Every quote gets a polite check-in, and you can see which ones still need a call. We set this up with you.",
    h1: "Quote follow-up automation, set up with you",
    lead: "Quote follow-up automation means every quote gets a polite check-in, and you can see which ones still need a call. We set this up with you, starting from the way you already send quotes.",
    fit: "This is useful if you send quotes, estimates, or proposals and then lose track of who still needs a nudge.",
    setup: "We decide the wording, the wait, and the point where a person should step in. You stay in charge of the conversations that need you.",
    today: [
      { h: "The quote goes out", p: "You send the quote and hope it stays near the top of the pile." },
      { h: "Days pass", p: "Other jobs take over. The quote goes quiet, and it is easy to lose track of who still needs a nudge." },
      { h: "You try to remember", p: "Follow-up depends on memory, a sticky note, or a spare evening." },
      { h: "Some quotes slip", p: "A few people never hear back, even when they were still deciding." },
    ],
    after: [
      { h: "The quote is logged", p: "When a quote goes out, it is noted so it does not depend on memory." },
      { h: "A polite check-in goes out", p: "After the wait you choose, the customer gets a short, courteous follow-up." },
      { h: "Replies come back to you", p: "If they answer, you see it and can pick up the conversation." },
      { h: "You call the ones that need you", p: "You spend your time on the quotes that still need a person, not on remembering who went quiet." },
    ],
    faq: [
      { q: "What does quote follow-up automation do?", a: "It sends a polite check-in after a quote goes out, and it shows you which quotes still need a call from you." },
      { q: "Will messages go out without me seeing them?", a: "We set it up together. You decide the wording, the timing, and when a person should step in." },
      { q: "Do I need to change how I write quotes?", a: "No. We start with how you send quotes today." },
      { q: "Is this a client case study?", a: "No. This page describes the kind of system we set up. It is not a client case study." },
    ],
  },
  {
    slug: "missed-call-text-back",
    crumb: "Missed-call replies",
    title: "Missed-Call Text Back for Small Businesses | Periwynk",
    description: "A person hears from you quickly after a missed call or a new inquiry. We set this up with you.",
    h1: "Missed-call text back and faster replies to new inquiries",
    lead: "Missed-call text back means a person hears from you quickly after a missed call or a new inquiry. We set this up with you, so the conversation keeps going even when you are already with a customer.",
    fit: "This is useful if calls and inquiries arrive while you are on a job, driving, or with someone else.",
    setup: "We write the first reply in your voice. You choose what gets asked, what gets saved, and when you want to take over.",
    today: [
      { h: "A call or inquiry arrives", p: "You are with a customer, driving, or already on another job." },
      { h: "The moment passes", p: "By the time you see it, they may already have tried someone else." },
      { h: "You reply when you can", p: "The reply is often rushed, late, or missing a detail you still need to ask for." },
      { h: "The thread goes quiet", p: "A promising inquiry can fade because the first reply took too long." },
    ],
    after: [
      { h: "The missed call is noticed", p: "A missed call or new inquiry is picked up instead of sitting unseen." },
      { h: "A quick reply goes out", p: "They get a short message that you saw them and will follow up." },
      { h: "The details are saved", p: "Name, need, and timing are captured so you are not starting from a blank page." },
      { h: "You take the conversation", p: "When it needs a person, you step in with the context already in front of you." },
    ],
    faq: [
      { q: "What happens when I miss a call?", a: "A short reply can go out to say you saw the call and will follow up, so the person is not left waiting in silence." },
      { q: "What about new inquiries that are not phone calls?", a: "The same idea applies. A new inquiry can get a prompt first reply, and the details can be saved for you." },
      { q: "Will this replace me answering people?", a: "No. It covers the first reply and the details. You take the conversation when it needs a person." },
      { q: "Is this a client case study?", a: "No. This page describes the kind of system we set up. It is not a client case study." },
    ],
  },
  {
    slug: "past-customer-rebooking",
    crumb: "Past-customer rebooking",
    title: "Past Customer Rebooking for Small Businesses | Periwynk",
    description: "Previous customers hear from you when it is time for repeat work. We set up gentle, on-time reminders with you.",
    h1: "Past-customer rebooking, set up with you",
    lead: "Past-customer rebooking means previous customers hear from you when it is time for repeat work. We set up gentle, on-time reminders with you, so that follow-up does not depend on a spare hour.",
    fit: "This is useful if customers come back on a rhythm: a service interval, a seasonal visit, or a follow-up appointment.",
    setup: "We choose the timing and the wording together. The reminder stays short and respectful.",
    today: [
      { h: "The job is finished", p: "The customer is happy, and everyone moves on to the next piece of work." },
      { h: "Time passes", p: "Weeks or months go by. The next visit lives in someone's head, if it lives anywhere." },
      { h: "You mean to follow up", p: "Rebooking happens when there is a quiet hour, which is not always when the customer is ready." },
      { h: "The reminder never goes", p: "A past customer who would have booked again simply does not hear from you." },
    ],
    after: [
      { h: "The visit is recorded", p: "When the work is done, the next likely date is noted." },
      { h: "The reminder waits for the right time", p: "The follow-up is timed for when repeat work usually comes due." },
      { h: "A gentle note goes out", p: "The customer gets a short reminder, with an easy way to book if they want to." },
      { h: "You handle the replies", p: "If they want to talk, or the timing is wrong, you take it from there." },
    ],
    faq: [
      { q: "What does past-customer rebooking do?", a: "It reminds past customers when it is time for repeat work, using wording and timing you choose." },
      { q: "Will customers get messages too often?", a: "We set the interval together. The aim is one well-timed reminder, not a stream of notes." },
      { q: "What if someone replies?", a: "Replies come back to you. You can book them, change the timing, or stop the reminder." },
      { q: "Is this a client case study?", a: "No. This page describes the kind of system we set up. It is not a client case study." },
    ],
  },
  {
    slug: "invoice-payment-follow-up",
    crumb: "Invoice follow-up",
    title: "Invoice Payment Follow-Up for Small Businesses | Periwynk",
    description: "Unpaid invoices get a polite reminder on time. We set this up with you, and you stay in charge of any conversation that needs a person.",
    h1: "Invoice follow-up automation, set up with you",
    lead: "Invoice follow-up automation means unpaid invoices get a polite reminder on time, without you spending the evening chasing them. We set this up with you, and you stay in charge of any conversation that needs a person.",
    fit: "This is useful if invoices go out, due dates pass, and reminders depend on leftover time.",
    setup: "We agree the timing and the wording before anything goes out. Reminders stay polite.",
    today: [
      { h: "The invoice goes out", p: "The work is done, the invoice is sent, and you hope it will be paid on time." },
      { h: "The due date passes", p: "Other work fills the day. The unpaid invoice sits until you notice it again." },
      { h: "You write the reminder yourself", p: "The follow-up happens late, and it can feel uncomfortable to send." },
      { h: "Payment waits longer", p: "Cash sits outstanding because the reminder depended on leftover time." },
    ],
    after: [
      { h: "The invoice is tracked", p: "Once it is sent, the due date is noted so it does not disappear into the week." },
      { h: "A reminder is timed", p: "If payment has not arrived, a polite reminder goes out on the schedule you chose." },
      { h: "The tone stays courteous", p: "The wording is yours: clear, polite, and free of the evening scramble." },
      { h: "You step in when needed", p: "If there is a question or a delay, you handle the conversation yourself." },
    ],
    faq: [
      { q: "What does invoice follow-up automation do?", a: "It sends polite payment reminders on a schedule you choose, so overdue invoices do not wait for a spare evening." },
      { q: "Will the reminders sound harsh?", a: "No. We write them together. The tone stays clear and courteous." },
      { q: "What if a customer has a question about the invoice?", a: "You handle that conversation. The reminder is only the first, polite nudge." },
      { q: "Is this a client case study?", a: "No. This page describes the kind of system we set up. It is not a client case study." },
    ],
  },
];

for (const flow of workflows) {
  const path = `/${flow.slug}/`;
  pages.push({
    path,
    file: `${flow.slug}/index.html`,
    title: flow.title,
    description: flow.description,
    lastmod: "2026-12-29",
    faq: flow.faq,
    intro: flow.lead,
    schema: [
      webpage(path, flow.title, flow.description),
      breadcrumb(path, [
        { name: "Home", item: `${SITE.url}/` },
        { name: "Examples", item: `${SITE.url}/examples/` },
        { name: flow.crumb, item: `${SITE.url}${path}` },
      ]),
      faqSchema(flow.faq, `${SITE.url}${path}#faq`),
      serviceSchema(path, flow.crumb, flow.crumb, `${flow.lead} This page describes an example workflow, not a client case study.`),
    ],
    body: `
      <section class="page-hero">
        <div class="wrap">
          ${crumbs([{ href: "/", label: "Home" }, { href: "/examples/", label: "Examples" }, { label: flow.crumb }])}
          <p class="eyebrow">Example workflow</p>
          <h1>${flow.h1}</h1>
          <p class="lede">${flow.lead}</p>
          <p class="notice">This page describes the kind of system we set up. It is not a client case study.</p>
          <div class="btn-row">
            ${bookingBtn()}
            <a class="btn btn-glass" href="/examples/#estimator">Try the busywork estimator</a>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap measure reveal">
          <p class="eyebrow">Who this is for</p>
          <h2>A practical fit if this work keeps coming back</h2>
          <p>${flow.fit}</p>
        </div>
      </section>
      <section class="section band-card" id="walkthrough">
        <div class="wrap reveal">
          <p class="eyebrow">Walkthrough</p>
          <h2>How this usually runs, and how it can run once set up</h2>
          ${walkthrough(flow.today, flow.after)}
        </div>
      </section>
      <section class="section">
        <div class="wrap measure reveal">
          <p class="eyebrow">How we set it up</p>
          <h2>Done with you, in your voice</h2>
          <p>${flow.setup}</p>
          <p>We start with the way you already work. If something different would help, we explain why and talk it through with you before changing anything.</p>
          <p>This example sits under <a class="text-link" href="/help/client-communication/">client communication and follow-up automation</a>.</p>
          ${flow.slug === "quote-follow-up-automation" || flow.slug === "invoice-payment-follow-up" ? `<p>If the same customer details are typed into more than one place, see <a class="text-link" href="/help/data-between-systems/">moving data between systems</a>.</p>` : ""}
          <p><a class="text-link" href="/ai-assessment/">Want to know which process to start with? See the AI opportunity assessment.</a></p>
        </div>
      </section>
      <section class="section" id="faq">
        <div class="wrap reveal">
          <p class="eyebrow">FAQ</p>
          <h2>Questions about this workflow</h2>
          ${faqBlock(flow.faq)}
        </div>
      </section>
      ${ctaBand()}
    `,
  });
}

pages.push({
  path: "/blog/",
  file: "blog/index.html",
  title: "AI Guides for Business Owners | Periwynk Blog",
  description: "Free, practical guides on using AI in a business, including how Periwynk uses it and step-by-step write-ups of systems built by its founder.",
  lastmod: "2026-12-29",
  robots: "noindex, follow",
  schema: [
    breadcrumb("/blog/", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "Blog", item: `${SITE.url}/blog/` },
    ]),
    {
      "@type": "Blog",
      "@id": `${SITE.url}/blog/#blog`,
      url: `${SITE.url}/blog/`,
      name: "AI Guides for Business Owners",
      description: "Free, practical guides on using AI in a business, including how Periwynk uses it and step-by-step write-ups of systems built by its founder.",
      inLanguage: "en-US",
      publisher: { "@id": `${SITE.url}/#organization` },
      author: { "@id": `${SITE.url}/#ewetse` },
    },
  ],
  body: `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Blog" }])}
        <p class="eyebrow">Blog</p>
        <h1>Notes from Periwynk</h1>
        <p class="lede">Short, plain posts about where the time goes in a business, and what helps. Written by Ewetse Chisenga.</p>
      </div>
    </section>
    <section class="section">
      <div class="wrap reveal">
        <h2>Notes</h2>
        <p>No notes are published yet. The first one will appear here.</p>
        <h2 style="margin-top:2rem">System teardowns</h2>
        <p>These will be practical write-ups of example workflows. They are not published yet, and they will not be presented as client results.</p>
        <div class="example-list" style="margin-top:1rem">
          <a class="example-row" href="/quote-follow-up-automation/"><strong>Quote follow-up, step by step</strong><span>Until a teardown is published, the example workflow is on the quote follow-up page.</span></a>
          <a class="example-row" href="/missed-call-text-back/"><strong>Missed-call replies, step by step</strong><span>The current example is on the missed-call page.</span></a>
        </div>
      </div>
    </section>
  `,
});

pages.push({
  path: "/privacy.html",
  file: "privacy.html",
  title: "Privacy Policy | Periwynk",
  description: "How Periwynk LLC handles the information you share.",
  schema: [
    webpage("/privacy.html", "Privacy", "How Periwynk LLC handles the information you share."),
    breadcrumb("/privacy.html", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "Privacy", item: `${SITE.url}/privacy.html` },
    ]),
  ],
  body: `
    <section class="page-hero">
      <div class="wrap narrow legal">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Privacy" }])}
        <p class="eyebrow">Legal</p>
        <h1>Privacy Policy</h1>
        <p>Periwynk LLC collects only the information you choose to share with us, for example when you book a call or message us directly. We use that information to reply to you and to run the work you asked for.</p>
        <p>We do not sell personal information. Analytics on this site may record anonymous usage data. If you want a record deleted or have a question about how we handle data, contact us through the <a class="text-link" href="${BOOKING_URL}" target="_blank" rel="noopener noreferrer">booking page</a> or on LinkedIn.</p>
        <p>Contact: message Periwynk on <a class="text-link" href="${SITE.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
      </div>
    </section>
  `,
});

pages.push({
  path: "/terms.html",
  file: "terms.html",
  title: "Terms of Service | Periwynk",
  description: "Terms for working with Periwynk LLC.",
  schema: [
    webpage("/terms.html", "Terms", "Terms for working with Periwynk LLC."),
    breadcrumb("/terms.html", [
      { name: "Home", item: `${SITE.url}/` },
      { name: "Terms", item: `${SITE.url}/terms.html` },
    ]),
  ],
  body: `
    <section class="page-hero">
      <div class="wrap narrow legal">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Terms" }])}
        <p class="eyebrow">Legal</p>
        <h1>Terms of Service</h1>
        <p>Work with Periwynk LLC is scoped in writing for each engagement. Engagements operate month-to-month unless a different term is agreed in writing. Results depend on the process, data, and systems you provide.</p>
        <p>The website copy describes our approach and is not a guarantee of a specific financial outcome. If you have questions about a proposed engagement, raise them on the <a class="text-link" href="${BOOKING_URL}" target="_blank" rel="noopener noreferrer">free 30-minute call</a> before any work begins.</p>
        <p>Contact: message Periwynk on <a class="text-link" href="${SITE.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
      </div>
    </section>
  `,
});

pages.push({
  path: "/404.html",
  file: "404.html",
  title: "Page not found | Periwynk",
  description: "This page could not be found. Go back to the Periwynk homepage.",
  robots: "noindex, follow",
  canonical: null,
  schema: [],
  body: `
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">Page not found</p>
        <h1>This page could not be found.</h1>
        <p class="lede">The link may be old, or the page may have moved. You can go back to the <a class="text-link" href="/">homepage</a>, read about the <a class="text-link" href="/ai-assessment/">AI opportunity assessment</a>, or look at <a class="text-link" href="/examples/">example workflows</a>.</p>
        <div class="btn-row">${bookingBtn()}</div>
      </div>
    </section>
  `,
});
