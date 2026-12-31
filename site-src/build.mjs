import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { statisticsPage, statisticsRoute } from "./doomscrolling-statistics.mjs";

const sourceDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(sourceDir, "..");
const distDir = path.join(projectDir, "dist");
const siteUrl = (process.env.SITE_URL || "https://twilock.com").replace(/\/$/, "");
const assetVersion = createHash("sha256")
  .update(await readFile(path.join(sourceDir, "styles.css")))
  .update(await readFile(path.join(sourceDir, "site.js")))
  .digest("hex")
  .slice(0, 10);
const iconVersion = createHash("sha256")
  .update(await readFile(path.join(projectDir, "assets/twilock-icon-2026.png")))
  .digest("hex")
  .slice(0, 10);
const appIconUrl = `/assets/twilock-icon-2026.png?v=${iconVersion}`;
// The same icon at 228 px (76 px at 3x), for the logo pages draw. The 512 px PNG is for link previews and home screens.
const logoVersion = createHash("sha256")
  .update(await readFile(path.join(projectDir, "assets/twilock-logo-228.webp")))
  .digest("hex")
  .slice(0, 10);
const logoUrl = `/assets/twilock-logo-228.webp?v=${logoVersion}`;
const faviconUrl = `/assets/twilock-favicon.png?v=${iconVersion}`;
// The plain listing URL, for structured data only. Every visible App Store link uses a campaign link.
const listingUrl = "https://apps.apple.com/us/app/twilock-stop-doomscrolling/id6786474238";
// One pooled App Store campaign link for every page except the two bedtime guides. Apple shows a
// campaign only after 5 first-time downloads, so the pages share one token. Visitors who arrive from
// an AI answer are retagged ct=ai-answer by site.js.
const appStoreUrl = "https://apps.apple.com/app/apple-store/id6786474238?pt=129066947&amp;ct=site-pages&amp;mt=8";
// One pooled App Store campaign link for the two bedtime guides, so App Analytics can count them together.
const guideStoreUrl = "https://apps.apple.com/app/apple-store/id6786474238?pt=129066947&amp;ct=rg26guide&amp;mt=8";
const defaultSmartBanner = "app-id=6786474238, affiliate-data=pt=129066947&amp;ct=site-pages";
const guideSmartBanner = "app-id=6786474238, affiliate-data=pt=129066947&amp;ct=rg26guide";
// IndexNow key: public by design. The same value must sit at /<key>.txt; site-src/indexnow.mjs uses it.
const indexNowKey = "bb7363b66586b6e38f9f55a6654ba62b";
const guideReviewDate = "December 13, 2026";
const guideReviewIsoDate = "2026-12-13";
const checkedDate = "December 31, 2026";
const productCheckedDate = "December 11, 2026";
const productIsoDate = "2026-12-11";
const isoDate = "2026-08-31";
const newGuideDate = "September 1, 2026";
const newGuideIsoDate = "2026-09-01";
const seoGuideDate = "September 2, 2026";
const seoGuideIsoDate = "2026-09-02";
const semrushGuideDate = "September 3, 2026";
const semrushGuideIsoDate = "2026-09-03";
const visibleDashPattern = /[-‐‑‒–—]/g;

const cleanUserCopy = (value) => value.replace(visibleDashPattern, " ").replace(/ {2,}/g, " ");

const cleanVisibleMarkup = (markup) => markup
  .replace(/>([^<]+)</g, (_, text) => `>${cleanUserCopy(text)}<`)
  .replace(/\b(aria-label|alt|title)="([^"]*)"/g, (_, attribute, value) => `${attribute}="${cleanUserCopy(value)}"`)
  .replace(/(<a\b[^>]*href="mailto:[^"]+"[^>]*>[\s\S]*?<\/a>)/g, "<!--email_off-->$1<!--/email_off-->");

const cleanSchemaCopy = (value) => {
  if (Array.isArray(value)) return value.map(cleanSchemaCopy);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanSchemaCopy(item)]));
  }
  if (typeof value !== "string" || /^https?:\/\//.test(value) || /^\d{4}-\d{2}-\d{2}(\/\d{4}-\d{2}-\d{2})?$/.test(value)) return value;
  return cleanUserCopy(value);
};

const minifyCss = (value) => value
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{}:;,>+~])\s*/g, "$1")
  .replace(/;}/g, "}")
  .trim();

const minifyJavaScript = (value) => value.replace(/\s+/g, " ").trim();

const routes = [
  "",
  "how-to-block-apps-on-iphone",
  "how-to-limit-screen-time-on-iphone",
  "app-limits-not-working-iphone",
  "twilock-vs-opal",
  "block-social-media-at-night-iphone",
  "stop-doomscrolling-at-night-iphone",
  "make-iphone-screen-time-harder-to-bypass",
  "stop-checking-phone-first-thing-morning",
  "best-nighttime-app-blockers",
  "best-strict-app-blockers-iphone",
  "best-screen-time-apps-iphone",
  "doomscrolling-statistics",
  "help",
  "help/strict-mode",
  "help/twilock-vs-screen-time",
  "help/block-apps-every-night",
  "help/morning-block",
  "help/is-twilock-free",
  "help/what-twilock-does-not-do",
  "about",
  "support",
  "privacy",
  "terms",
];

const skyHills = `<svg class="hero-hills" viewBox="0 0 1000 170" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path class="hill-far" d="M0 80 C 200 20, 380 30, 560 70 S 880 40, 1000 60 L1000 170 L0 170Z"/>
        <path class="hill-near" d="M0 120 C 220 70, 420 60, 520 78 C 640 100, 820 80, 1000 105 L1000 170 L0 170Z"/>
        <path class="hill-ground" d="M0 150 C 300 128, 700 128, 1000 150 L1000 170 L0 170Z"/>
      </svg>`;

const pageSky = `<div class="page-sky" aria-hidden="true"><div class="hero-stars"></div>${skyHills}</div>`;

const appStoreButton = (compact = false, storeUrl = appStoreUrl) => compact
  ? `<a class="nav-get" href="${storeUrl}" aria-label="Get Twilock on the App Store">Get the app</a>`
  : `
  <a class="app-store-button" href="${storeUrl}"><img src="/assets/app-store-badge.svg" width="162" height="54" alt="Download on the App Store"></a>`;

const canonicalFor = (route) => `${siteUrl}/${route ? `${route}/` : ""}`;

const breadcrumbSchema = (route, label) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Twilock", item: `${siteUrl}/` },
    { "@type": "ListItem", position: 2, name: label, item: canonicalFor(route) },
  ],
});

const articleSchema = (route, headline, description, date = isoDate, modified = productIsoDate) => ({
  "@type": "Article",
  headline,
  description,
  datePublished: date,
  dateModified: modified,
  mainEntityOfPage: canonicalFor(route),
  author: { "@type": "Person", name: "Hussain Taheri", url: `${siteUrl}/about/` },
  publisher: { "@type": "Organization", name: "Twilock", url: `${siteUrl}/` },
});

const breadcrumbs = (label) => `
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="/">Twilock</a><span aria-hidden="true">/</span><span aria-current="page">${label}</span>
  </nav>`;

const disclosure = () => `
  <aside class="disclosure" aria-label="Publisher disclosure">
    <p><strong>Publisher disclosure:</strong> Twilock publishes this page. We compare products against their official pages and help documentation, include drawbacks, and link the sources so you can verify the details yourself.</p>
    <p>Twilock product details updated ${productCheckedDate}. Competitor details were last reviewed ${checkedDate}; check each linked source for changes.</p>
  </aside>`;

const articleAside = (copy = "Twilock focuses on the hours around sleep, with Strict Mode in every Night and Morning block.", storeUrl = appStoreUrl) => `
  <aside class="article-aside" aria-label="About Twilock">
    <img class="aside-luno" src="/assets/luno/holdinglock.webp" width="508" height="640" alt="" loading="lazy">
    <div>
      <h2>Block tonight’s scroll.</h2>
      <p>${copy}</p>
    </div>
    ${appStoreButton(false, storeUrl)}
  </aside>`;

const nav = (route, storeUrl = appStoreUrl) => {
  const link = (href, label, activeRoutes = []) => `<a class="nav-link" href="${href}"${activeRoutes.includes(route) ? ' aria-current="page"' : ""}>${label}</a>`;
  return `
    <header class="site-header">
      <div class="shell nav-row">
        <a class="brand" href="/" aria-label="Twilock home"><img src="${logoUrl}" width="34" height="34" alt=""><span>Twilock</span></a>
        <nav class="desktop-nav" aria-label="Primary navigation">
          ${link("/#how-it-works", "How it works")}
          ${link("/twilock-vs-opal/", "Compare", ["twilock-vs-opal"])}
          ${link("/best-nighttime-app-blockers/", "Guides", ["how-to-block-apps-on-iphone", "how-to-limit-screen-time-on-iphone", "app-limits-not-working-iphone", "block-social-media-at-night-iphone", "stop-doomscrolling-at-night-iphone", "make-iphone-screen-time-harder-to-bypass", "stop-checking-phone-first-thing-morning", "best-nighttime-app-blockers", "best-strict-app-blockers-iphone", "best-screen-time-apps-iphone", "doomscrolling-statistics"])}
          ${link("/about/", "About", ["about"])}
          ${appStoreButton(true, storeUrl)}
        </nav>
        <details class="mobile-nav">
          <summary>Menu</summary>
          <nav class="mobile-panel" aria-label="Mobile navigation">
            <a href="/#how-it-works">How it works</a>
            <a href="/twilock-vs-opal/">Twilock vs Opal</a>
            <a href="/how-to-block-apps-on-iphone/">Block apps on iPhone</a>
            <a href="/how-to-limit-screen-time-on-iphone/">Limit screen time on iPhone</a>
            <a href="/app-limits-not-working-iphone/">Fix App Limits</a>
            <a href="/best-nighttime-app-blockers/">Nighttime blocker guide</a>
            <a href="/block-social-media-at-night-iphone/">Block social media at night</a>
            <a href="/stop-doomscrolling-at-night-iphone/">Stop doomscrolling at night</a>
            <a href="/make-iphone-screen-time-harder-to-bypass/">Make Screen Time harder to bypass</a>
            <a href="/stop-checking-phone-first-thing-morning/">Start the morning offline</a>
            <a href="/best-strict-app-blockers-iphone/">Strict blocker guide</a>
            <a href="/best-screen-time-apps-iphone/">Screen time app guide</a>
            <a href="/about/">About</a>
            <a href="/support/">Support</a>
            ${appStoreButton(false, storeUrl)}
          </nav>
        </details>
      </div>
    </header>`;
};

const footer = (storeUrl = appStoreUrl) => `
  <footer class="site-footer">
    <div class="shell">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="/"><img src="${logoUrl}" width="34" height="34" alt=""><span>Twilock</span></a>
          <p>A focused app blocker for iPhone and iPad, for the hours before sleep and after waking.</p>
        </div>
        <div class="footer-column"><h2>Product</h2><a href="/#how-it-works">How it works</a><a href="/#strict-mode">Strict Mode</a><a href="/#pricing">Pricing</a><a href="${storeUrl}">App Store</a></div>
        <div class="footer-column"><h2>Learn</h2><a href="/how-to-block-apps-on-iphone/">Block apps on iPhone</a><a href="/how-to-limit-screen-time-on-iphone/">Limit screen time on iPhone</a><a href="/app-limits-not-working-iphone/">Fix App Limits</a><a href="/block-social-media-at-night-iphone/">Block social media at night</a><a href="/stop-doomscrolling-at-night-iphone/">Stop doomscrolling at night</a><a href="/make-iphone-screen-time-harder-to-bypass/">Strengthen Screen Time</a><a href="/stop-checking-phone-first-thing-morning/">Start the morning offline</a><a href="/best-nighttime-app-blockers/">Nighttime app blockers</a><a href="/best-screen-time-apps-iphone/">Screen time apps</a><a href="/doomscrolling-statistics/">Doomscrolling statistics</a></div>
        <div class="footer-column"><h2>Company</h2><a href="/about/">About</a><a href="/support/">Support</a><a href="/help/">Help</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div>
      </div>
      <div class="footer-bottom"><span>© <span data-current-year>2026</span> Twilock. Built by Hussain Taheri.</span><span>Twilock is not affiliated with Apple or the products compared on this site.</span></div>
      <p class="footer-legal">Apple, the Apple logo, iPhone, and iPad are trademarks of Apple Inc., registered in the U.S. and other countries and regions. App Store is a service mark of Apple Inc. Other product names are trademarks of their respective owners.</p>
    </div>
  </footer>`;

const renderPage = ({ route, title, description, body, type = "website", schema = [], bodyClass = "", storeUrl = appStoreUrl, smartBanner = defaultSmartBanner }) => {
  const canonical = canonicalFor(route);
  const cleanTitle = cleanUserCopy(title);
  const cleanDescription = cleanUserCopy(description);
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: "Twilock",
      description: "A focused app blocker for iPhone and iPad, for the hours before sleep and after waking.",
    },
    ...schema,
  ];
  const visiblePage = cleanVisibleMarkup(`
  <a class="skip-link" href="#main-content">Skip to content</a>
  ${nav(route, storeUrl)}
  <main id="main-content">${body}</main>
  ${footer(storeUrl)}`);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${cleanTitle}</title>
  <meta name="description" content="${cleanDescription}">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <meta name="apple-itunes-app" content="${smartBanner}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="${faviconUrl}" type="image/png">
  <link rel="apple-touch-icon" href="${appIconUrl}">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/space-grotesk-700.woff2" as="font" type="font/woff2" crossorigin>
  <script>(function(){var d=document.documentElement;d.classList.add("js");setTimeout(function(){if(!window.__twMotion)d.classList.remove("js")},3000);window.__twWords=function(h){h=h||document.querySelector(".hero h1");if(!h)return;var p=function(){var b=h.getBoundingClientRect();h.querySelectorAll(".word").forEach(function(s){var r=s.getBoundingClientRect();s.style.backgroundSize=b.width+"px 100%";s.style.backgroundPosition=(b.left-r.left)+"px 0"})};p();window.addEventListener("resize",p);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(p)}})()</script>
  <link rel="stylesheet" href="/assets/site.css?v=${assetVersion}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Twilock">
  <meta property="og:title" content="${cleanTitle}">
  <meta property="og:description" content="${cleanDescription}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${siteUrl}${appIconUrl}">
  <meta property="og:image:width" content="512">
  <meta property="og:image:height" content="512">
  <meta property="og:image:alt" content="Twilock app icon: Luno the moon asleep">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${cleanTitle}">
  <meta name="twitter:description" content="${cleanDescription}">
  <meta name="twitter:image" content="${siteUrl}${appIconUrl}">
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": cleanSchemaCopy(graph) })}</script>
  <script defer src="/assets/site.js?v=${assetVersion}"></script>
</head>
<body class="${bodyClass}">
  ${visiblePage}
</body>
</html>`;
};

const homeBody = `
  <section class="hero">
    <div class="hero-sky">
      <div class="hero-stars" aria-hidden="true"></div>
      <div class="hero-luno"><img src="/assets/luno/sitting.webp" width="525" height="640" alt="Luno, the Twilock moon, sitting on a hill under the night sky" fetchpriority="high"></div>
      ${skyHills}
    </div>
    <div class="shell hero-grid">
      <div>
        <span class="eyebrow">App blocker for iPhone and iPad</span>
        <h1>${"Block the apps that steal your night and morning".split(" ").map((word, index) => `<span class="word" style="--i:${index}">${word}</span>`).join(" ")}</h1><script>window.__twWords&&__twWords()</script>
        <p class="hero-copy">Twilock blocks distracting apps such as TikTok and Instagram before sleep and after waking. Pick your apps, set your Night and Morning blocks, and Strict Mode keeps them in place until the time is up.</p>
        <div class="hero-actions">
          ${appStoreButton()}
        </div>
      </div>
    </div>
  </section>

  <div class="shell trust-row" aria-label="Product summary">
    <span><strong>Focused scope</strong> · Night and Morning blocks, each up to two hours</span>
    <span><strong>Private core</strong> · Screen Time and app-usage data stay on your device</span>
    <span><strong>Built for commitment</strong> · Every Night and Morning block uses Strict Mode</span>
  </div>

  <section class="section" aria-labelledby="problem-title">
    <div class="shell problem-statement">
      <div>
        <span class="kicker">The actual problem</span>
        <p class="large-copy" id="problem-title">You rarely plan to scroll in bed. The decision happens after your guard is already down.</p>
      </div>
      <div class="problem-points">
        <div class="problem-point"><span class="time">11:04</span><p>You open one app for a minute. The stopping point keeps moving.</p></div>
        <div class="problem-point"><span class="time">12:17</span><p>The rule you set earlier suddenly feels negotiable.</p></div>
        <div class="problem-point"><span class="time">7:06</span><p>The same loop gets first claim on your morning.</p></div>
      </div>
    </div>
  </section>

  <section class="section" id="how-it-works" aria-labelledby="how-title">
    <div class="shell">
      <div class="section-heading centered"><span class="kicker">How it works</span><h2 id="how-title">Three decisions, made before temptation.</h2><p>Twilock is deliberately smaller than an all-day productivity system. Set the blocks you actually need, then get on with your life.</p></div>
      <div class="steps">
        <article class="step"><span class="step-number">01</span><h3>Choose the apps</h3><p>Use Apple’s Screen Time picker to select the apps, such as TikTok, Instagram or YouTube, or categories that tend to steal your night.</p></article>
        <article class="step"><span class="step-number">02</span><h3>Choose your schedule</h3><p>Set Night and Morning blocks of 15 to 120 minutes. Repeat every day, set different weekday and weekend times, or choose custom days. Add an optional Focus block for work or study.</p></article>
        <article class="step"><span class="step-number">03</span><h3>Let Twilock keep them</h3><p>When a block starts, your chosen apps are blocked. Every Night and Morning block uses Strict Mode, so its settings stay locked until it ends.</p></article>
      </div>
    </div>
  </section>

  <section class="section-tight privacy-section" aria-labelledby="privacy-summary-title">
    <div class="shell privacy-summary">
      <div class="privacy-summary-copy">
        <span class="kicker">Privacy at a glance</span>
        <h2 id="privacy-summary-title">What Twilock can and cannot see.</h2>
        <p>Twilock needs Apple’s Screen Time permission to block the apps you schedule. Apple keeps your selections private, and Twilock keeps the core data on your device.</p>
        <div class="privacy-summary-links">
          <a class="text-link" href="https://developer.apple.com/documentation/FamilyControls/FamilyActivitySelection">Read Apple’s Screen Time documentation</a>
          <a class="text-link" href="/privacy/">Read Twilock’s privacy policy</a>
        </div>
      </div>
      <div class="privacy-points">
        <article class="privacy-point"><span class="privacy-point-number">01</span><h3>You approve access</h3><p>Twilock asks for Screen Time permission before it can block anything. You can turn that access off in Settings, which stops your blocks.</p></article>
        <article class="privacy-point"><span class="privacy-point-number">02</span><h3>Your choices are opaque</h3><p>Apple represents the apps and categories you choose with opaque values. Twilock can block them without receiving readable app identities.</p></article>
        <article class="privacy-point"><span class="privacy-point-number">03</span><h3>Core data stays on your device</h3><p>Your selected apps, raw Screen Time activity, and block settings stay on your device. Optional account and social data is covered separately in the privacy policy.</p></article>
      </div>
    </div>
  </section>

  <section class="section" id="strict-mode" aria-labelledby="strict-title">
    <div class="shell strict-layout">
      <div class="strict-copy">
        <span class="kicker">Strict Mode</span>
        <h2 id="strict-title">A promise that is harder to renegotiate at midnight.</h2>
        <p>Every Night and Morning block uses Strict Mode. Your apps stay blocked and the block’s settings stay locked while it is on, so you can keep the decision you made earlier.</p>
        <ul class="check-list"><li>Strict Mode in every Night and Morning block</li><li>No impulsive edits while a block is on</li><li>Twilock cannot be deleted while a block is on</li><li>Ends at your scheduled time, with an optional timed early unlock</li></ul>
        <p>Before a block starts, choose a 10 or 30 minute early unlock timer, or None to turn that option off. A timer only helps when it finishes before the scheduled end. Ending one block early leaves your future blocks Strict.</p>
        <p>Plans change. In the 90 minutes before a block starts, Home lets you start it 30 or 60 minutes later, up to twice a week.</p>
        <p class="price-fineprint">Turning off Screen Time access in Settings can end a block.</p>
        <p class="price-fineprint">Strict Mode is a commitment tool, not parental-control software or an emergency service. Leave essential apps outside your blocked set.</p>
      </div>
      <div class="commitment-panel">
        <img class="panel-luno" src="/assets/luno/firm.webp" width="510" height="640" alt="" loading="lazy">
        <blockquote>“I made this rule while I was thinking clearly. Keep it.”</blockquote>
        <p>That is the whole idea: your earlier decision gets more weight than the impulse that arrives later.</p>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="timeline-title">
    <div class="shell">
      <div class="section-heading centered"><span class="kicker">Night to morning</span><h2 id="timeline-title">Blocks at the edges of sleep.</h2><p>A sample schedule, not a prescription. You choose the times that fit your life, with each Night and Morning block capped at two hours.</p></div>
      <div class="timeline" role="list" aria-label="Example Twilock schedule from night to morning">
        <div class="timeline-point" role="listitem"><span class="timeline-dot"></span><span class="timeline-time">9:30 PM</span><span class="timeline-label">Wind-down begins</span></div>
        <div class="timeline-point" role="listitem"><span class="timeline-dot"></span><span class="timeline-time">10:00 PM</span><span class="timeline-label">Night block starts</span></div>
        <div class="timeline-point" role="listitem"><span class="timeline-dot"></span><span class="timeline-time">12:00 AM</span><span class="timeline-label">Night block ends</span></div>
        <div class="timeline-point" role="listitem"><span class="timeline-dot"></span><span class="timeline-time">7:00 AM</span><span class="timeline-label">Morning block starts</span></div>
        <div class="timeline-point" role="listitem"><span class="timeline-dot"></span><span class="timeline-time">8:00 AM</span><span class="timeline-label">Start the day on purpose</span></div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="different-title">
    <div class="shell">
      <div class="section-heading"><span class="kicker">Why Twilock is different</span><h2 id="different-title">A focused blocker, not a productivity universe.</h2><p>Twilock does not try to manage every minute of your day. It concentrates on the two recurring moments when scrolling is most likely to take more than you intended, with an optional Focus block for work or study.</p></div>
      <div class="difference-grid">
        <article class="difference-item"><span class="difference-index">01</span><div><h3>Two named blocks</h3><p>Night and Morning make the job obvious. No elaborate rule system is needed to keep the hours around sleep.</p></div></article>
        <article class="difference-item"><span class="difference-index">02</span><div><h3>Commitment without shame</h3><p>The product adds friction to a choice you already made; it does not pretend that distraction is a character flaw.</p></div></article>
        <article class="difference-item"><span class="difference-index">03</span><div><h3>One complete app</h3><p>Night, Morning and Focus blocks, Strict Mode, Insights, Streak Repair, streaks, badges, and optional Friends are all included with access. There are no separate feature upgrades.</p></div></article>
        <article class="difference-item"><span class="difference-index">04</span><div><h3>Private Screen Time data</h3><p>The app cannot see which apps you picked or how long you use them; that Screen Time data stays on your device.</p></div></article>
      </div>
    </div>
  </section>

  <section class="section" id="pricing" aria-labelledby="pricing-title">
    <div class="shell">
      <div class="section-heading"><span class="kicker">Pricing</span><h2 id="pricing-title">Twilock subscriptions</h2><p>Twilock is free to download. New users need a subscription for full access.</p></div>
      <div class="pricing-grid">
        <article class="pricing-card"><h3>What’s included</h3><ul class="check-list"><li>Night and Morning blocks with Strict Mode</li><li>An optional Focus block for work or study</li><li>Progress and streaks in Insights</li><li>Works on iPhone and iPad</li></ul></article>
        <article class="pricing-card pro"><h3>Plans and pricing</h3><p>Available plans, prices, and any trial you qualify for appear before purchase. Check the billing period and renewal price in the app.</p>${appStoreButton()}</article>
        <p class="price-fineprint">Manage or cancel your subscription in your App Store account. Eligible legacy users keep their existing access, including prior Lifetime purchases. Use Restore Purchases in the app to recover a purchase.</p>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="guides-title">
    <div class="shell">
      <div class="section-heading"><span class="kicker">Practical guides</span><h2 id="guides-title">Choose a blocker with your real failure mode in mind.</h2><p>These guides compare scope, strictness, price, and platform fit using current official sources.</p></div>
      <div class="editorial-cards">
        <a class="editorial-card" href="/how-to-block-apps-on-iphone/"><div><span class="card-type">iPhone setup</span><h3>How to block apps on iPhone</h3><p>Choose between App Limits, Downtime, and a focused blocker based on when and why you need access to stop.</p></div><span class="read-link">See the methods →</span></a>
        <a class="editorial-card" href="/how-to-limit-screen-time-on-iphone/"><div><span class="card-type">Practical plan</span><h3>How to limit screen time on iPhone</h3><p>Use your activity report to build smaller daily limits that keep useful apps open and are easier to stick to.</p></div><span class="read-link">Build your plan →</span></a>
        <a class="editorial-card" href="/app-limits-not-working-iphone/"><div><span class="card-type">Troubleshooting</span><h3>App Limits not working on iPhone</h3><p>Check the settings that commonly make a limit behave like a reminder or apply to the wrong apps.</p></div><span class="read-link">Check the settings →</span></a>
        <a class="editorial-card" href="/block-social-media-at-night-iphone/"><div><span class="card-type">Practical guide</span><h3>How to block social media at night on iPhone</h3><p>A setup that keeps essential apps available and avoids an overly ambitious first schedule.</p></div><span class="read-link">Read the guide →</span></a>
        <a class="editorial-card" href="/twilock-vs-opal/"><div><span class="card-type">Honest comparison</span><h3>Twilock vs Opal</h3><p>Focused Night and Morning blocks versus a broader, cross platform attention system.</p></div><span class="read-link">Compare the apps →</span></a>
        <a class="editorial-card" href="/best-strict-app-blockers-iphone/"><div><span class="card-type">Category guide</span><h3>Strict app blockers for iPhone</h3><p>What “strict” actually means across Twilock, Opal, Jomo, one sec, ScreenZen, and Freedom.</p></div><span class="read-link">See the comparison →</span></a>
        <a class="editorial-card" href="/stop-doomscrolling-at-night-iphone/"><div><span class="card-type">Night guide</span><h3>How to stop doomscrolling at night</h3><p>A practical plan that reduces triggers, keeps essential apps open, and adds friction before the scroll begins.</p></div><span class="read-link">Build the routine →</span></a>
        <a class="editorial-card" href="/make-iphone-screen-time-harder-to-bypass/"><div><span class="card-type">iPhone setup</span><h3>Make Screen Time harder to bypass</h3><p>Use Apple’s strongest settings honestly, then decide whether a stricter commitment layer would help.</p></div><span class="read-link">Strengthen Screen Time →</span></a>
        <a class="editorial-card" href="/stop-checking-phone-first-thing-morning/"><div><span class="card-type">Morning guide</span><h3>Stop checking your phone first thing</h3><p>Design the first part of your morning before notifications and feeds get a chance to decide it for you.</p></div><span class="read-link">Plan your morning →</span></a>
      </div>
    </div>
  </section>

  <section class="section-tight" aria-labelledby="founder-title">
    <div class="shell founder-band">
      <div><span class="kicker">Independent product</span><h2 id="founder-title">Built by the person who needed it.</h2></div>
      <div class="founder-copy"><p>Twilock is built by Hussain Taheri, a University of Florida computer science student. It started with a narrow problem: knowing exactly what a screen-time blocker should do at night, then turning it off anyway.</p><a class="text-link" href="/about/">Read the founder story</a></div>
    </div>
  </section>

  <section class="section" aria-labelledby="faq-title">
    <div class="reading-shell">
      <div class="section-heading"><span class="kicker">FAQ</span><h2 id="faq-title">Before you set your first block.</h2></div>
      <div class="faq-list">
        <details><summary>What does Twilock block?</summary><div>Twilock uses Apple’s Screen Time framework to block the apps you choose, such as TikTok, Instagram and YouTube, or whole app categories, during your scheduled Night, Morning or Focus block.</div></details>
        <details><summary>Is Twilock free?</summary><div>Twilock is free to download. New users need a subscription for full access. You can see your available plans, prices and trial eligibility before purchase. Eligible legacy users keep their existing access.</div></details>
        <details><summary>Can I block apps all day?</summary><div>Twilock is intentionally not an all-day blocker. Night and Morning blocks last up to two hours each. An optional Focus block for work or study lasts up to four hours on the days you choose. If you need usage budgets or blocking on a computer, a broader tool may fit better.</div></details>
        <details><summary>Does every block use Strict Mode?</summary><div>Every Night and Morning block uses Strict Mode. You can change or pause a block before it starts, but not while it is on. The optional Focus block for work or study does not use Strict Mode.</div></details>
        <details><summary>Can I end a block early?</summary><div>Before a block starts, choose a 10 or 30 minute early unlock timer, or None to turn timed early unlock off. The block always ends at its scheduled time, so a timer that would finish later does not give an earlier exit. Ending one block early does not cancel future blocks. In the 90 minutes before a block starts, you can also start it 30 or 60 minutes later, up to twice a week. Turning off Screen Time access in Settings can end a block.</div></details>
        <details><summary>Can weekday and weekend schedules differ?</summary><div>Yes. Night and Morning blocks can repeat every day, use separate weekday and weekend times, or run on custom days. Each block lasts 15 to 120 minutes.</div></details>
        <details><summary>Does Twilock upload my Screen Time data?</summary><div>No. Your chosen apps and raw Screen Time or app-usage data stay on your device. Optional account and social features use limited server-side data as described in the <a href="/privacy/">privacy policy</a>.</div></details>
        <details><summary>Which devices does Twilock work on?</summary><div>Twilock works on iPhone and iPad with iOS 16.0 or iPadOS 16.0 or later.</div></details>
      </div>
    </div>
  </section>

  <section class="section-tight">
    <div class="shell final-cta"><img class="final-luno" src="/assets/luno/sleeping.webp" width="511" height="640" alt="" loading="lazy"><span class="kicker">Tonight is enough</span><h2>Set one block before the scroll begins.</h2><p>Choose the apps, choose the time, and give your earlier decision a fair chance to win.</p>${appStoreButton()}</div>
  </section>`;

const softwareSchema = {
  "@type": "SoftwareApplication",
  name: "Twilock: Stop Doomscrolling",
  operatingSystem: "iOS 16.0 or later, iPadOS 16.0 or later",
  applicationCategory: "UtilitiesApplication",
  description: "An app blocker for iPhone and iPad focused on the hours before sleep and after waking, with Strict Mode in every Night and Morning block.",
  url: `${siteUrl}/`,
  installUrl: listingUrl,
  image: `${siteUrl}${appIconUrl}`,
  softwareVersion: "1.4.0",
  author: { "@type": "Person", name: "Hussain Taheri" },
  offers: [
    { "@type": "Offer", name: "Twilock download", price: 0, priceCurrency: "USD", description: "Free to download. New users need a subscription for full access. Available plans and prices appear in the app before purchase." },
  ],
};

const pages = [
  {
    route: "",
    title: "Twilock App Blocker for iPhone | Night and Morning Focus",
    description: "Twilock is an app blocker for iPhone and iPad that blocks apps you choose, such as TikTok and Instagram, before sleep and after waking, with Strict Mode.",
    lastmod: semrushGuideIsoDate,
    body: homeBody,
    schema: [softwareSchema],
  },
];

const blockAppsGuideRoute = "how-to-block-apps-on-iphone";
pages.push({
  route: blockAppsGuideRoute,
  title: "Apps That Block Apps on iPhone: 3 Practical Methods",
  description: "Learn how to block apps such as TikTok and Instagram on iPhone with App Limits, Downtime, or a focused app blocker while keeping essential apps available.",
  type: "article",
  lastmod: semrushGuideIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Block apps on iPhone")}
        <span class="eyebrow">Practical iPhone guide</span>
        <h1>Apps that block apps on iPhone: three practical methods</h1>
        <p class="page-deck">The right method depends on whether you want a daily allowance, a scheduled break, or a boundary that is harder to reverse when temptation arrives.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Published ${seoGuideDate}</span><span>9 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> Open Settings, choose Screen Time, and turn on App and Website Activity. Use App Limits when you want a daily allowance for selected apps. Use Downtime when you want most apps unavailable during a schedule. Use a focused blocker when you need a clearer schedule or stronger commitment. Always review essential access before making a block strict.</p></div>
        <p>Apps that block apps on iPhone generally use one of these three approaches. Apple provides daily limits and blocking schedules. Dedicated tools can restrict access during a narrower schedule and add more friction when you want to stay focused. Twilock blocks selected apps during Night and Morning blocks, but it does not block websites.</p>

        <h2>Choose the method that matches your goal</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Ways to block apps on iPhone">
          <table class="comparison-table">
            <caption>Three useful ways to control app access</caption>
            <thead><tr><th scope="col">Your goal</th><th scope="col">Best starting method</th><th scope="col">What it does</th></tr></thead>
            <tbody>
              <tr><th scope="row">Limit time in one app</th><td>App Limits</td><td>Sets a daily allowance for selected apps or categories</td></tr>
              <tr><th scope="row">Make most apps unavailable at set times</th><td>Downtime</td><td>Uses a recurring schedule with chosen apps always available</td></tr>
              <tr><th scope="row">Block a specific time of day</th><td>A focused blocker</td><td>Creates a purpose built block around the apps and times you choose</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Method 1: block selected apps with App Limits</h2>
        <p>App Limits is the simplest Apple setting when you want to control a few apps without changing the rest of your iPhone.</p>
        <ol>
          <li>Open <strong>Settings</strong> and choose <strong>Screen Time</strong>.</li>
          <li>Choose <strong>App and Website Activity</strong> and turn it on if needed.</li>
          <li>Choose <strong>App Limits</strong>, then choose <strong>Add Limit</strong>.</li>
          <li>Open a category to select individual apps, or select a whole category.</li>
          <li>Choose <strong>Next</strong> and set the daily allowance.</li>
          <li>Use <strong>Customize Days</strong> if weekends need a different allowance.</li>
          <li>Save the limit and test what happens when the allowance ends.</li>
        </ol>
        <p>If several apps share one combined allowance, remember that time used in any selected app can reduce the time remaining for the group. Separate limits are easier to understand when the apps serve different purposes.</p>

        <h2>Method 2: schedule a broader block with Downtime</h2>
        <p>Downtime is better when the issue happens during a predictable period such as bedtime, class, or a morning routine.</p>
        <ol>
          <li>Open <strong>Settings</strong>, choose <strong>Screen Time</strong>, then choose <strong>Downtime</strong>.</li>
          <li>Choose <strong>Scheduled</strong>.</li>
          <li>Select <strong>Every Day</strong> or customize each day.</li>
          <li>Set the start and end times.</li>
          <li>Turn on blocking during Downtime if you do not want the schedule to behave like an optional reminder.</li>
          <li>Open <strong>Always Allowed</strong> and confirm that calls, messages, maps, health tools, transportation, and authentication remain available when needed.</li>
        </ol>
        <div class="callout"><p>Test a new Downtime schedule while you are awake and calm. Open every app you may genuinely need before relying on the schedule overnight or away from home.</p></div>

        <h2>Method 3: use a focused app blocker</h2>
        <p>A dedicated blocker can make the boundary easier to understand. Different apps solve different problems, so choose the smallest system that matches yours.</p>
        <p>Twilock is designed for unwanted scrolling near sleep. Its Night block blocks the apps or categories you choose for up to two hours. A Morning block, an optional Focus block for work or study, and unlimited Strict Mode are included. Subscriptions apply to new users; eligible legacy users keep their existing access. It is not an all day blocker, website blocker, parental control service, or emergency tool.</p>
        <ol>
          <li>Choose only the apps that begin the unwanted loop.</li>
          <li>Set a short block before the time you usually open them.</li>
          <li>Run the schedule normally for several days.</li>
          <li>Confirm that every essential app is outside the blocked selection.</li>
          <li>Add stronger commitment only if changing the rule is the loophole that remains.</li>
        </ol>
        <p>If you need work sessions, website blocking, broad schedules, or several devices, read the <a href="/best-screen-time-apps-iphone/">screen time app comparison</a> before choosing a tool.</p>

        <h2>Why an app may still open after you set a limit</h2>
        <h3>The setting is acting as a reminder</h3>
        <p>Apple notes that Screen Time limits can be ignored by default. Review the blocking setting for Downtime and consider locking Screen Time settings if an easy override defeats the purpose.</p>
        <h3>The wrong app or category was selected</h3>
        <p>Categories can contain more or fewer apps than expected. Open the category and verify the individual apps instead of assuming the group matches your intention.</p>
        <h3>The schedule starts after the habit begins</h3>
        <p>A block that begins at midnight cannot interrupt a scroll that usually starts at ten thirty. Start the boundary before the first automatic check.</p>
        <h3>The rule is too broad to trust</h3>
        <p>If one necessary app is blocked, removing the entire rule becomes reasonable. Narrow the selection before increasing strictness.</p>
        <p>If the limit still does not behave as expected, work through the <a href="/app-limits-not-working-iphone/">App Limits troubleshooting checklist</a>.</p>

        <h2>A safe first setup</h2>
        <ol>
          <li>Select one or two distracting apps, such as TikTok and Instagram.</li>
          <li>Choose a thirty minute allowance or schedule.</li>
          <li>Keep essential communication and safety tools available.</li>
          <li>Test the rule before making it difficult to change.</li>
          <li>Review the result after three days and change only one weak point.</li>
        </ol>
        <p>This smaller setup gives you useful evidence. You will learn whether the issue is total time, a specific part of the day, an easy override, or simply seeing the app icon.</p>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Can I completely block an app on iPhone?</summary><div>Downtime can make apps unavailable during a schedule, while App Limits control daily use. The exact strength depends on your Screen Time settings and whether you can change them. Test the setup before relying on it.</div></details>
          <details><summary>Can I block only one app?</summary><div>Yes. In App Limits, open the relevant category and select the individual app, for example just TikTok. Dedicated blockers can also let you choose individual apps through Apple Screen Time controls.</div></details>
          <details><summary>Can I block apps at certain times?</summary><div>Yes. Downtime supports a recurring schedule. Dedicated blockers can also provide scheduled blocks with different levels of commitment.</div></details>
          <details><summary>Can I keep Phone and Messages available?</summary><div>Yes. Review Always Allowed in Screen Time, or leave essential apps outside the selection in a dedicated blocker. Always test urgent access before making a rule strict.</div></details>
          <details><summary>Does Twilock block apps all day?</summary><div>No. Twilock focuses on Night and Morning blocks, each capped at two hours, plus an optional Focus block of up to four hours for work or study. Choose a broader tool if you need all day schedules.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-with-screen-time-iphb0c7313c9/ios">Apple guide to Screen Time schedules</a> for Downtime, App Limits, and Always Allowed.</li>
          <li><a href="https://support.apple.com/guide/iphone/get-started-with-screen-time-iphbfa595995/ios">Apple introduction to Screen Time</a> for activity reports and setup.</li>
          <li><a href="${appStoreUrl}">Twilock on the App Store</a> for current features, compatibility, and purchases.</li>
        </ul>
      </article>
      ${articleAside("Twilock includes Night and Morning blocks and unlimited Strict Mode. New users need a subscription or eligible trial; eligible legacy users keep their existing access.")}
    </div>`,
  schema: [articleSchema(blockAppsGuideRoute, "How to Block Apps on iPhone", "A practical guide to blocking selected iPhone apps with App Limits, Downtime, or a focused blocker while preserving essential access.", seoGuideIsoDate), breadcrumbSchema(blockAppsGuideRoute, "Block apps on iPhone")],
});

const limitScreenTimeGuideRoute = "how-to-limit-screen-time-on-iphone";
pages.push({
  route: limitScreenTimeGuideRoute,
  title: "How to Limit Screen Time on iPhone Without Overdoing It",
  description: "Use iPhone Screen Time reports, App Limits, Downtime, Focus, and a realistic seven day plan to reduce distracting use without blocking essentials.",
  type: "article",
  lastmod: semrushGuideIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Limit screen time on iPhone")}
        <span class="eyebrow">Practical screen time plan</span>
        <h1>How to limit screen time on iPhone with a plan you can keep</h1>
        <p class="page-deck">Start with the apps and moments that create the most unwanted time. A smaller limit that survives the week is more useful than a perfect system you remove tomorrow.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Published ${seoGuideDate}</span><span>10 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> Turn on App and Website Activity in Settings, then use the Screen Time report to find the apps, pickups, and hours you want to change. Set one realistic App Limit, create Downtime only for a predictable problem period, reduce the notifications that start automatic checks, and review the result after seven days.</p></div>
        <p>For your own device usage, start with one behavior and set a Screen Time limit you can evaluate. If you are managing a child’s iPhone, Apple’s parental controls and Family Sharing provide a separate set of controls that should be configured by the family organizer.</p>

        <h2>Measure the part you actually want to change</h2>
        <p>Total screen time mixes together navigation, music, school, work, communication, and scrolling. Reducing the total number without understanding it can punish useful activity while leaving the habit that bothers you untouched.</p>
        <ol>
          <li>Open <strong>Settings</strong> and choose <strong>Screen Time</strong>.</li>
          <li>Turn on <strong>App and Website Activity</strong> if it is not already active.</li>
          <li>Open the activity summary and review the last seven days.</li>
          <li>Note the top distracting apps, the busiest hours, pickup patterns, and notification sources.</li>
          <li>Choose one behavior to change, such as scrolling TikTok and Instagram after ten or watching YouTube during study time.</li>
        </ol>
        <div class="callout"><p>A clear target sounds like “less TikTok and Instagram after ten” rather than “be on my phone less.” The clearer target tells you which setting to use.</p></div>

        <h2>Use App Limits for daily allowances</h2>
        <p>App Limits work best when the problem is how long you spend in an app across the day.</p>
        <ol>
          <li>Go to <strong>Settings</strong>, then <strong>Screen Time</strong>.</li>
          <li>Choose <strong>App Limits</strong> and <strong>Add Limit</strong>.</li>
          <li>Select an app or category.</li>
          <li>Set a limit that is lower than current use but still realistic.</li>
          <li>Customize days when your weekday and weekend needs differ.</li>
        </ol>
        <p>Do not cut a three hour pattern to ten minutes on the first day. A sudden limit can make the setting feel unreasonable, which makes ignoring or removing it easier to justify.</p>

        <h2>Use Downtime for predictable periods</h2>
        <p>Downtime is useful when distracting use clusters around bedtime, meals, class, or a morning routine. During Downtime, only calls, messages, and the apps you choose to allow remain available.</p>
        <ol>
          <li>Open <strong>Screen Time</strong> and choose <strong>Downtime</strong>.</li>
          <li>Choose a daily schedule or customize each day.</li>
          <li>Start the schedule before the unwanted behavior usually begins.</li>
          <li>Review <strong>Always Allowed</strong> carefully.</li>
          <li>Turn on blocking during Downtime if you want more than a reminder.</li>
        </ol>
        <p>For detailed instructions about selected apps, see <a href="/how-to-block-apps-on-iphone/">how to block apps on iPhone</a>. If nighttime social feeds are the specific problem, use the <a href="/block-social-media-at-night-iphone/">nighttime social media guide</a>.</p>

        <h2>Use Focus to reduce invitations to check</h2>
        <p>Focus manages interruptions and presentation. It can silence notifications, limit which people and apps can interrupt you, and show a simpler Home Screen or Lock Screen. It does not by itself stop an app from opening.</p>
        <p>Pair Focus with an App Limit or Downtime when notifications begin the loop but access keeps it going. Remove distracting widgets and move feed apps away from the first Home Screen page so the phone asks less often.</p>

        <h2>Add a focused blocker only when it fits the moment</h2>
        <p>A dedicated blocker can be useful when Apple Screen Time feels too broad, too easy to change, or disconnected from the part of the day you want to change.</p>
        <p>Twilock is built for unwanted scrolling around sleep. Everyone with access gets Night and Morning blocks and unlimited Strict Mode. Eligible legacy users keep their existing access; subscriptions apply to new users. Night and Morning blocks last up to two hours, and the optional Focus block up to four, so Twilock is not designed to control an entire day. That narrow scope is useful when night and morning are the real problem, and limiting when they are not.</p>

        <h2>A seven day screen time plan</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Seven day iPhone screen time plan">
          <table class="comparison-table">
            <caption>Change one layer at a time</caption>
            <thead><tr><th scope="col">Day</th><th scope="col">Action</th><th scope="col">What to learn</th></tr></thead>
            <tbody>
              <tr><th scope="row">Day 1</th><td>Review the activity report and choose one target.</td><td>Which app and time create the unwanted use?</td></tr>
              <tr><th scope="row">Day 2</th><td>Silence nonessential notifications from the target apps.</td><td>How often did a notification begin the check?</td></tr>
              <tr><th scope="row">Day 3</th><td>Create one realistic App Limit.</td><td>Was the allowance useful or arbitrary?</td></tr>
              <tr><th scope="row">Day 4</th><td>Add Downtime only if the problem happens at a predictable time.</td><td>Did the schedule begin early enough?</td></tr>
              <tr><th scope="row">Day 5</th><td>Review Always Allowed and test essential access.</td><td>Can you trust the rule when you need your phone?</td></tr>
              <tr><th scope="row">Day 6</th><td>Keep every setting unchanged.</td><td>Which loophole remains after the novelty fades?</td></tr>
              <tr><th scope="row">Day 7</th><td>Review the report and adjust one setting.</td><td>What is the smallest change that would help next week?</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Common mistakes</h2>
        <h3>Using total screen time as the only goal</h3>
        <p>The total may stay high because you used Maps, read, called family, or worked. Judge the behavior you chose, not only the headline number.</p>
        <h3>Blocking tools you genuinely need</h3>
        <p>A rule that blocks transportation, authentication, health, or urgent communication is difficult to trust. Keep essential access explicit.</p>
        <h3>Changing every setting at once</h3>
        <p>If notifications, limits, Downtime, app placement, and strict controls all change together, you will not know which part helped or failed.</p>
        <h3>Moving the same habit to another screen</h3>
        <p>If the behavior moves to an iPad, computer, or browser, decide whether you need device wide support instead of adding more iPhone rules.</p>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>What is a healthy amount of screen time?</summary><div>There is no single useful number for every adult because work, navigation, reading, communication, and entertainment differ. Focus on whether specific use is displacing sleep, responsibilities, relationships, or activities you value. Seek qualified help if use feels unmanageable or causes serious distress.</div></details>
          <details><summary>Can iPhone limit one app each day?</summary><div>Yes. App Limits can set a daily allowance for an individual app. Open the category to select the exact app, then customize days if needed.</div></details>
          <details><summary>Can I use different limits on weekends?</summary><div>Yes. App Limits and Downtime support customized days, so weekends can have different amounts or schedules.</div></details>
          <details><summary>Does Focus reduce screen time?</summary><div>Focus can reduce notifications and visual cues, but it does not block an app from opening. Pair it with Screen Time or a dedicated blocker when access is the main problem.</div></details>
          <details><summary>Should I use a strict blocker immediately?</summary><div>No. First test the apps, times, and emergency access. Add strictness only after the basic rule fits your life and easy overrides are the remaining problem.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/get-started-with-screen-time-iphbfa595995/ios">Apple introduction to Screen Time</a> for setup, activity reports, pickups, and notifications.</li>
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-with-screen-time-iphb0c7313c9/ios">Apple guide to Screen Time schedules</a> for Downtime, App Limits, and Always Allowed.</li>
          <li><a href="https://support.apple.com/guide/iphone/set-up-a-focus-iphd6288a67f/ios">Apple guide to Focus</a> for notification controls and schedules.</li>
          <li><a href="${appStoreUrl}">Twilock on the App Store</a> for current features, compatibility, and purchases.</li>
        </ul>
      </article>
      ${articleAside("Twilock includes Night and Morning blocks and unlimited Strict Mode for everyone with access.")}
    </div>`,
  schema: [articleSchema(limitScreenTimeGuideRoute, "How to Limit Screen Time on iPhone", "A practical guide to using Screen Time reports, App Limits, Downtime, Focus, and a realistic seven day plan.", seoGuideIsoDate), breadcrumbSchema(limitScreenTimeGuideRoute, "Limit screen time on iPhone")],
});

const appLimitsTroubleshootingRoute = "app-limits-not-working-iphone";
pages.push({
  route: appLimitsTroubleshootingRoute,
  title: "App Limits Not Working on iPhone? 9 Settings to Check",
  description: "If iPhone App Limits are not working, check App and Website Activity, selected apps, schedules, Always Allowed, passcodes, and device sharing.",
  type: "article",
  lastmod: semrushGuideIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Fix App Limits on iPhone")}
        <span class="eyebrow">Screen Time troubleshooting</span>
        <h1>App Limits not working on iPhone? Check these settings</h1>
        <p class="page-deck">A limit can fail for several different reasons. Work through the settings in order so you can fix the actual problem without rebuilding your entire Screen Time setup.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Published ${semrushGuideDate}</span><span>8 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> Confirm that App and Website Activity is on, open App Limits and verify the selected apps, amount, and customized days, then review Always Allowed. If the limit is still behaving like a reminder, protect the Screen Time settings with a passcode or recreate the limit. Test with a short allowance before relying on it.</p></div>

        <h2>Identify what is actually failing</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="App Limits troubleshooting table">
          <table class="comparison-table">
            <caption>Match the symptom to the first setting to inspect</caption>
            <thead><tr><th scope="col">What you see</th><th scope="col">Check first</th><th scope="col">Why it matters</th></tr></thead>
            <tbody>
              <tr><th scope="row">No usage report or limits</th><td>App and Website Activity</td><td>Turning it off also turns off App Limits and Screen Time reporting</td></tr>
              <tr><th scope="row">The wrong app is limited</th><td>Selected apps and categories</td><td>A category may include a different set of apps than you expected</td></tr>
              <tr><th scope="row">The limit works on some days</th><td>Customize Days</td><td>Each day can have a different allowance</td></tr>
              <tr><th scope="row">An app stays available</th><td>Always Allowed</td><td>Allowed apps remain accessible during restricted periods</td></tr>
              <tr><th scope="row">The settings are easy to change</th><td>Screen Time passcode</td><td>A separate passcode can protect the configuration</td></tr>
            </tbody>
          </table>
        </div>

        <h2>1. Confirm App and Website Activity is turned on</h2>
        <p>Open <strong>Settings</strong>, choose <strong>Screen Time</strong>, then open <strong>App and Website Activity</strong>. Apple says that turning off App and Website Activity also turns off reporting, Downtime, App Limits, and Always Allowed.</p>
        <p>If you recently disabled this setting, turn it back on and open App Limits again. Confirm that the limit you expect is still listed before testing it.</p>

        <h2>2. Verify the selected apps</h2>
        <p>Open <strong>Settings</strong>, choose <strong>Screen Time</strong>, then choose <strong>App Limits</strong>. Select the limit and inspect the apps or categories attached to it.</p>
        <p>For an individual app such as TikTok or Instagram, open its category and select the exact app. When multiple apps or categories share one limit, the allowance applies to the selected group. A separate limit is easier to understand when each app serves a different purpose.</p>

        <h2>3. Check the amount and customized days</h2>
        <p>Open the limit and check both the daily allowance and <strong>Customize Days</strong>. A limit that appears correct for Monday may have a different amount on Saturday.</p>
        <p>For testing, temporarily choose a short allowance on the current day. Use the selected app until the allowance ends, then confirm whether the limit appears. Restore your intended amount after the test.</p>

        <h2>4. Review Always Allowed</h2>
        <p>Open <strong>Screen Time</strong>, then choose <strong>Always Allowed</strong>. Apple describes this list as the apps and contacts that remain available during restricted periods and after limits are reached.</p>
        <p>Keep genuine safety, communication, navigation, health, and authentication needs available. Remove a distracting app from Always Allowed only when you are confident it is not essential.</p>

        <h2>5. Make sure you chose the right Screen Time tool</h2>
        <p>App Limits control how long selected apps can be used during a day. Downtime controls when most apps become unavailable on a schedule. If the problem happens at a predictable hour rather than after a fixed amount of use, Downtime may match the goal better.</p>
        <p>Apple notes that Screen Time restrictions may behave like reminders unless the relevant blocking setting is enabled. Review the options shown in your version of iOS, then test the result before depending on it.</p>

        <h2>6. Protect the settings with a Screen Time passcode</h2>
        <p>If the limit appears correctly but is too easy to change, open <strong>Screen Time</strong> and choose <strong>Lock Screen Time Settings</strong>. Create a passcode and add Apple Account recovery so you can reset it if necessary.</p>
        <div class="callout"><p>A passcode should add deliberate friction, not create a dangerous lockout. Preserve access to essential apps and keep the recovery account accurate.</p></div>

        <h2>7. Check Share Across Devices</h2>
        <p>Screen Time can synchronize settings and reports across Apple devices signed in to the same Apple Account. Open Screen Time and review <strong>Share Across Devices</strong> so you know whether the report and settings are intended for one device or several.</p>

        <h2>8. Delete and recreate only the affected limit</h2>
        <p>If the settings look correct but the problem continues, remove only that limit and create it again. Apple’s current instructions say you can delete a limit by opening App Limits, swiping left on the limit, and choosing Delete.</p>
        <p>Recreate it with one app and a short allowance first. Once that works, add other apps or a longer schedule. Changing one layer at a time makes the source of the problem easier to identify.</p>

        <h2>9. Check who controls a family limit</h2>
        <p>If the limit belongs to a child in Family Sharing, the family organizer should review it from the organizer’s device. A setting on your own Screen Time page is not necessarily the setting applied to the child’s account.</p>

        <h2>When a focused blocker may fit better</h2>
        <p>Screen Time is useful for broad daily limits and family controls. A dedicated blocker can be clearer when the problem happens at a specific time of day.</p>
        <p>Twilock includes Night and Morning blocks and unlimited Strict Mode for everyone with access. Night and Morning blocks are capped at two hours, so Twilock is designed for unwanted scrolling around sleep rather than all day limits, website blocking, or parental control.</p>
        <p>For setup instructions, read <a href="/how-to-block-apps-on-iphone/">how to block apps on iPhone</a>. For a broader plan, read <a href="/how-to-limit-screen-time-on-iphone/">how to limit screen time on iPhone</a>.</p>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Why is my Screen Time limit not working?</summary><div>First confirm that App and Website Activity is on. Then verify the selected app, allowance, customized days, and Always Allowed list. Recreate only the affected limit if those settings are correct.</div></details>
          <details><summary>Why can I continue after the limit appears?</summary><div>Some Screen Time configurations behave like reminders. Review the blocking options available in your iOS version and consider protecting the settings with a separate Screen Time passcode.</div></details>
          <details><summary>Why does an App Limit affect several apps?</summary><div>The selected apps or categories may share one allowance. Open the limit and inspect the selection. Create separate limits when you want each app to have its own amount.</div></details>
          <details><summary>Will turning off App and Website Activity remove App Limits?</summary><div>Apple says turning off App and Website Activity also turns off reporting, Downtime, App Limits, and Always Allowed.</div></details>
          <details><summary>Does Twilock replace every Screen Time feature?</summary><div>No. Twilock focuses on Night and Morning blocks. Apple Screen Time remains better suited to broad daily allowances, family controls, and content restrictions.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/get-started-with-screen-time-iphbfa595995/ios">Apple introduction to Screen Time</a> for activity reporting, Share Across Devices, and turning Screen Time features off.</li>
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-with-screen-time-iphb0c7313c9/ios">Apple guide to Screen Time schedules</a> for App Limits, Downtime, blocking, and Always Allowed.</li>
          <li><a href="https://support.apple.com/en-gb/126533">Apple Screen Time passcode guide</a> for protecting settings and configuring recovery.</li>
          <li><a href="${appStoreUrl}">Twilock on the App Store</a> for current features, compatibility, and purchases.</li>
        </ul>
      </article>
      ${articleAside("Twilock offers a focused alternative when the limit you need is specifically tied to Night or Morning.")}
    </div>`,
  schema: [articleSchema(appLimitsTroubleshootingRoute, "App Limits Not Working on iPhone", "A practical checklist for fixing iPhone App Limits by reviewing Screen Time activity, app selection, schedules, allowed apps, passcodes, and device sharing.", semrushGuideIsoDate), breadcrumbSchema(appLimitsTroubleshootingRoute, "Fix App Limits on iPhone")],
});

const twilockVsOpalRoute = "twilock-vs-opal";
pages.push({
  route: twilockVsOpalRoute,
  title: "Twilock vs Opal: Which iPhone App Blocker Fits You?",
  description: "An honest Twilock vs Opal comparison covering nighttime focus, strict blocking, schedules, platforms, pricing, drawbacks, and who each app suits.",
  type: "article",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="shell">
        ${breadcrumbs("Twilock vs Opal")}
        <span class="eyebrow">Honest comparison</span>
        <h1>Twilock vs Opal: narrow nighttime focus or an all-day system?</h1>
        <p class="page-deck">Both apps can block distracting iPhone apps such as TikTok and Instagram. The real difference is scope: Twilock is built around Night and Morning blocks, while Opal is a broader attention platform with flexible rules, timers, and cross-platform support.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Updated ${productCheckedDate}</span><span>8 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        ${disclosure()}
        <div class="direct-answer"><p><strong>Short answer:</strong> Choose Twilock if your main problem is scrolling before sleep or immediately after waking and you want a smaller, lower-priced system built around those two moments. Choose Opal if you want flexible rules across the whole day, more blocking modes, and support for iPhone, Mac, and Android.</p></div>

        <h2>Twilock and Opal at a glance</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Twilock and Opal comparison table">
          <table class="comparison-table">
            <caption>Twilock checked ${productCheckedDate}; Opal last reviewed ${checkedDate}</caption>
            <thead><tr><th scope="col">Category</th><th scope="col">Twilock</th><th scope="col">Opal</th></tr></thead>
            <tbody>
              <tr><th scope="row">Primary job</th><td>Block apps at night and in the morning</td><td>Manage focus and app access across the day</td></tr>
              <tr><th scope="row">Platforms</th><td>iPhone and iPad</td><td>iPhone, Mac, and Android</td></tr>
              <tr><th scope="row">Access</th><td>New users need a subscription or eligible trial; eligible legacy users keep their existing access</td><td>Free plan with limited rules and basic blocking</td></tr>
              <tr><th scope="row">Recurring schedules</th><td class="yes">Night and Morning: daily, weekdays and weekends, or custom days</td><td class="yes">Yes — flexible Rules and Schedules</td></tr>
              <tr><th scope="row">Strict option</th><td>Strict Mode in every Night and Morning block; locks active settings and prevents deleting Twilock while a block is on</td><td>Hard Mode / No Unblocks on Pro; one Emergency Pass per week</td></tr>
              <tr><th scope="row">Allow-only mode</th><td>No</td><td class="yes">Yes on Pro</td></tr>
              <tr><th scope="row">Block length</th><td>Up to two hours per Night or Morning block; optional Focus block up to four hours</td><td>Flexible schedules, sessions, limits, and timers</td></tr>
              <tr><th scope="row">Progress</th><td>Streaks, badges, reclaimed time, and optional check-ins</td><td>Opal Score, history, and Focus Gems</td></tr>
              <tr><th scope="row">U.S. annual price</th><td>Check your local offer in the app</td><td>$99.99 on Opal’s website</td></tr>
              <tr><th scope="row">U.S. lifetime price</th><td>Existing lifetime access honored; no new-user lifetime offer</td><td>$399.99 on Opal’s website</td></tr>
            </tbody>
          </table>
        </div>
        <p class="quiet">Prices can vary by storefront, tax region, promotion, and purchase channel. Confirm the amount shown before purchase.</p>

        <h2>The biggest difference is not strictness. It is scope.</h2>
        <p>Opal is designed to cover many kinds of attention problems: scheduled Rules, immediate Sessions, Timers, Time Limits, Open Limits, Allow Only, and cross-platform blocking. That range is useful if your phone, computer, and workday all need one system.</p>
        <p>Twilock starts with a narrower question: <strong>which apps take more than you intended at night and in the morning?</strong> Its schedule model makes those periods the product rather than one possible configuration among many.</p>
        <div class="callout"><p>Neither approach is universally better. A smaller system can be easier to keep using; a broader system can replace several tools when your distraction is not limited to bedtime.</p></div>

        <h2>How strict blocking compares</h2>
        <h3>Twilock Strict Mode</h3>
        <p>Every Twilock Night and Morning block uses Strict Mode, locking its settings and preventing deletion of Twilock while it is on. Choose a timed early unlock before a block starts, or None to turn that option off. A block ends at its scheduled time; turning off Screen Time access in iOS can also end it. There is no separate feature tier or three-night allowance.</p>
        <h3>Opal Hard Mode</h3>
        <p>Opal’s official schedule guide describes Hard Mode as “No Unblocks”: you cannot unblock or leave early during the Rule. Opal also provides one Emergency Pass per week, which cancels current rules for one hour. Hard Mode and unlimited Rules are Pro features.</p>
        <p>If you want a strict bedtime boundary with a very small setup surface, Twilock is the clearer fit. If you need strict sessions, schedules, time limits, open limits, or an allow-only “brick phone” configuration, Opal has substantially more range.</p>

        <h2>Free plans and pricing</h2>
        <p>Twilock provides every feature to everyone with access. New users need a subscription or eligible trial; supported existing purchases are honored. Eligible legacy users keep their existing access.</p>
        <p>Opal offers a free tier with limits on rules and history. Its current website lists Pro at $19.99 monthly, $99.99 billed annually, or $399.99 as a one-time purchase. Twilock shows the available subscription plans, billing periods, local prices and eligible trials in the app before purchase.</p>

        <h2>Advantages and drawbacks</h2>
        <div class="pros-cons-grid">
          <section class="pros-cons"><h3>Twilock</h3><ul><li><strong>Advantage:</strong> a faster mental model for bedtime and morning blocking.</li><li><strong>Advantage:</strong> Eligible legacy users keep their existing access.</li><li><strong>Drawback:</strong> iPhone and iPad only.</li><li><strong>Drawback:</strong> two hour cap on Night and Morning blocks and no general rule engine.</li><li><strong>Drawback:</strong> New users need a subscription or eligible trial.</li></ul></section>
          <section class="pros-cons"><h3>Opal</h3><ul><li><strong>Advantage:</strong> much broader rule types and flexible schedules.</li><li><strong>Advantage:</strong> iPhone, Mac, and Android support.</li><li><strong>Advantage:</strong> Allow Only, time limits, open limits, and longer-term history.</li><li><strong>Drawback:</strong> more configuration than a bedtime-only use case needs.</li><li><strong>Drawback:</strong> strict controls and unlimited rules require Pro.</li></ul></section>
        </div>

        <h2>Which should you choose?</h2>
        <div class="verdict-grid">
          <section class="verdict"><h3>Choose Twilock if…</h3><ul><li>Your problem is concentrated before sleep or after waking.</li><li>You want two obvious blocks instead of a full rule system.</li><li>You want every feature included in one subscription.</li><li>You only need iPhone and iPad support.</li></ul></section>
          <section class="verdict"><h3>Choose Opal if…</h3><ul><li>You need blocks throughout work, study, and leisure time.</li><li>You want iPhone, Mac, and Android support.</li><li>You need Allow Only, Time Limits, Open Limits, or many Rules.</li><li>You prefer one broader system even at a higher price.</li></ul></section>
        </div>

        <h2>Methodology</h2>
        <div class="methodology"><p>We compared each product’s public feature set, current official pricing, schedule model, strict-mode behavior, platform support, and free-tier limits. Twilock details were checked against the released app on ${productCheckedDate}. Opal facts were checked against Opal’s pricing page and current help center. We did not use review averages or vendor-reported outcome statistics to decide the recommendation.</p></div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="${appStoreUrl}">Twilock’s live U.S. App Store listing</a> — features, compatibility, privacy language, and in-app purchase prices.</li>
          <li><a href="https://opalapp.com/pricing">Opal official pricing</a> — free and Pro plan details.</li>
          <li><a href="https://help.opalapp.com/article/how-to-use-schedules">Opal official schedule guide</a> — Hard Mode, No Unblocks, and Emergency Pass behavior.</li>
          <li><a href="https://help.opalapp.com/article/how-to-use-allow-only">Opal official Allow Only guide</a> — allow-list behavior and limitations.</li>
        </ul>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Is Twilock better than Opal?</summary><div>Not overall. Twilock is the more focused choice for a narrow night-and-morning use case. Opal is the more capable choice when you need broad rules, multiple platforms, or many blocking modes.</div></details>
          <details><summary>How can I compare subscription prices?</summary><div>Check the billing period and renewal price in Twilock before purchase and compare them with the offer shown by Opal for the same period. The Opal prices above were reviewed ${checkedDate}.</div></details>
          <details><summary>Can both apps block social media at night?</summary><div>Yes. Both can block TikTok, Instagram and the other apps you choose. Twilock makes Night a first class block. Opal can create a scheduled Rule for the same period.</div></details>
          <details><summary>Which has stronger emergency access?</summary><div>They take different approaches. Opal documents one Emergency Pass per week for Hard Mode. Twilock offers a timed early unlock configured before a block starts, and None turns that option off. The scheduled end still applies. Turning off Screen Time access in iOS can end a Twilock block. Review the exact settings before committing. See <a href="/help/strict-mode/">how Twilock Strict Mode works</a>.</div></details>
        </div>
      </article>
      ${articleAside()}
    </div>`,
  schema: [articleSchema(twilockVsOpalRoute, "Twilock vs Opal: Which iPhone App Blocker Fits You?", "An honest comparison of Twilock and Opal for nighttime blocking, strictness, scope, platforms, and price."), breadcrumbSchema(twilockVsOpalRoute, "Twilock vs Opal")],
});

const nightGuideRoute = "block-social-media-at-night-iphone";
pages.push({
  route: nightGuideRoute,
  title: "How to Block Social Media at Night on iPhone",
  description: "A step-by-step guide to blocking TikTok, Instagram and other social media at night on iPhone while keeping essential apps open.",
  type: "article",
  lastmod: guideReviewIsoDate,
  storeUrl: guideStoreUrl,
  smartBanner: guideSmartBanner,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Block social media at night")}
        <span class="eyebrow">Practical iPhone guide</span>
        <h1>How to block social media at night on iPhone without losing essential access</h1>
        <p class="page-deck">Start with the smallest schedule you will keep. Block the apps that actually pull you in, leave essential tools available, and decide your escape rule before the block begins.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Updated ${guideReviewDate}</span><span>7 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Quick setup:</strong> On iPhone, you can use Settings → Screen Time → Downtime for a broad nightly schedule, or App Limits for selected apps such as TikTok and Instagram. A dedicated blocker such as Twilock is useful when you want a named Night block and stronger commitment controls. Whichever method you choose, keep Phone, Messages, Maps, authentication, and other essential apps available.</p></div>
        <p>Start with the social media apps that create the unwanted loop. A daily time limit can reduce total use, while a scheduled block is better when the problem consistently begins at night.</p>

        <h2>First, define the problem precisely</h2>
        <p>“Use my phone less” is too vague to configure. A useful nighttime rule has three concrete parts:</p>
        <ol><li><strong>The apps:</strong> the two or three apps you open without a clear intention, such as TikTok, Instagram or YouTube.</li><li><strong>The time:</strong> a specific start and end time that matches when scrolling usually begins.</li><li><strong>The exception:</strong> what counts as a real reason to regain access.</li></ol>
        <p>If your first rule blocks everything from dinner until morning, you are more likely to dismantle it the first time you need a boarding pass, a two-factor code, or directions. Start narrower.</p>

        <h2>Option 1: use Apple Screen Time</h2>
        <p>The steps below are for iOS 26. On iOS 27, Apple’s guide uses <strong>Screen Time Schedule</strong> and <strong>Time Allowances</strong> instead, and every Apple device you use needs version 27 or later. If your settings look different, check which version you have.</p>
        <h3>Use Downtime for a broad nightly schedule</h3>
        <ol><li>Open <strong>Settings</strong> and choose <strong>Screen Time</strong>.</li><li>Turn on App &amp; Website Activity if it is not already enabled.</li><li>Choose <strong>Downtime</strong>, then set a schedule for the period you want blocked.</li><li>Review <strong>Always Allowed</strong> and keep essential communication, navigation, health, and authentication tools available.</li><li>Use <strong>Block at Downtime</strong> if you want the limit enforced rather than shown as a reminder.</li></ol>
        <h3>Use App Limits for selected categories or apps</h3>
        <ol><li>In <strong>Settings → Screen Time</strong>, open <strong>App Limits</strong>.</li><li>Choose <strong>Add Limit</strong>, then select the distracting apps or categories.</li><li>Set the time allowance and customize days if needed.</li><li>Turn on <strong>Block at End of Limit</strong>.</li></ol>
        <div class="callout"><p>Apple’s built-in tools are free and already on your phone. Their main drawback for self-control is also obvious: because you own the settings, you can often change the rule when the urge arrives.</p></div>

        <h2>Option 2: use a dedicated nighttime blocker</h2>
        <p>A dedicated blocker can make the schedule easier to understand or harder to reverse. Twilock is built specifically around a Night block, with a Morning block and unlimited Strict Mode included.</p>
        <ol><li>Download Twilock from the App Store and grant Screen Time access.</li><li>Choose the apps or categories that are actually part of the nighttime loop, such as TikTok and Instagram.</li><li>Set a Night block of up to two hours.</li><li>Run the schedule normally for several nights to make sure essential apps are excluded.</li><li>Before the first night, choose your early unlock wait. Every Twilock block uses Strict Mode, so once a block starts it stays on until it ends.</li></ol>
        <h3>What if you want the feed back one minute in?</h3>
        <p>Decide that before the night starts, not in bed. Try your iPhone’s free schedule first. On iOS 27, check Screen Time Schedule and which Time Allowance categories are available during your reading time. On iOS 26, turn on Block at Downtime and keep your reading app in Always Allowed. Then open both apps and see what happens.</p>
        <p>If you still tap through, choose in advance how long you would have to wait to change your mind. In Twilock, select the feeds, leave your reading app and its category unselected, and set a 15 minute Night block with a 10 minute early unlock wait. One minute in, start the unlock timer and confirm it. Ten minutes later, open Twilock to unblock your apps. At most you get four minutes back. Start it five minutes in and the wait can no longer finish before the block ends, so Twilock doesn’t offer it and the block runs to its end. <a href="/make-iphone-screen-time-harder-to-bypass/#timing">Try the timing with your own block</a>. You still control Screen Time permission in iPhone Settings, and full access needs a subscription.</p>
        <p>Other apps can also do this with general-purpose schedules. See our <a href="/best-nighttime-app-blockers/">nighttime app blocker comparison</a> if you need cross-platform support, more schedules, or a free strict option.</p>

        <h2>Close the common loopholes</h2>
        <h3>Keep essentials outside the block</h3>
        <p>Do not include apps you might need for safety, travel, medication, work authentication, or urgent communication. A targeted block is easier to trust.</p>
        <h3>Choose strictness after testing the schedule</h3>
        <p>Strict modes can make an active rule difficult or impossible to leave early. Test your app selection and timing first. A strict mistake at 11:00 PM is still a mistake.</p>
        <h3>Move the phone, too</h3>
        <p>Software removes access; distance removes the cue. Charging your phone outside arm’s reach can help the schedule feel less like an argument you revisit every few minutes.</p>
        <h3>Do not turn one slip into a redesign</h3>
        <p>If you bypass a rule once, adjust the specific weak point. Do not add more apps, longer hours, and harsher settings all at once.</p>

        <h2>A seven-night starter plan</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Seven-night starter plan table">
          <table class="comparison-table">
            <caption>A small rollout that tests the schedule before adding strictness</caption>
            <thead><tr><th scope="col">Night</th><th scope="col">What to do</th><th scope="col">What to notice</th></tr></thead>
            <tbody>
              <tr><th scope="row">Nights 1 and 2</th><td>Block only your top two distracting apps, for example TikTok and Instagram, for 45 to 60 minutes.</td><td>Did you need an app you blocked?</td></tr>
              <tr><th scope="row">Nights 3 and 4</th><td>Adjust the start time to match when scrolling really begins.</td><td>Was the rule early, late, or about right?</td></tr>
              <tr><th scope="row">Nights 5 and 6</th><td>Keep the schedule stable. Avoid adding new rules.</td><td>Are you editing or bypassing it impulsively?</td></tr>
              <tr><th scope="row">Night 7</th><td>Decide whether normal blocking is enough or stricter commitment would help.</td><td>Which loophole actually remained?</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Which method should you use?</h2>
        <div class="verdict-grid">
          <section class="verdict"><h3>Use Apple Screen Time if…</h3><ul><li>You want a free built-in option.</li><li>A reminder is usually enough.</li><li>You are setting limits for a child through Family Sharing.</li><li>You do not want another app.</li></ul></section>
          <section class="verdict"><h3>Use a dedicated blocker if…</h3><ul><li>You repeatedly change your own Screen Time settings.</li><li>You want a clearer nightly schedule.</li><li>You want interventions, streaks, or stricter commitment.</li><li>You need more flexible rules or cross-device support.</li></ul></section>
        </div>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Can iPhone automatically block social media at bedtime?</summary><div>Yes. Screen Time Downtime can run on a schedule, and third party blockers can create scheduled blocks using Apple’s Screen Time APIs.</div></details>
          <details><summary>Can I block social media but keep messages and maps?</summary><div>Yes. Select only the distracting apps, or add essentials to Always Allowed. Review the list before enabling any strict mode.</div></details>
          <details><summary>Can I block only TikTok and Instagram at night?</summary><div>Yes. In Twilock, select only TikTok and Instagram for a Night block of up to two hours, and every other app stays open. New users need a subscription or an eligible trial. With Screen Time on iOS 26, schedule Downtime and add every app you want to keep to Always Allowed.</div></details>
          <details><summary>Why can I still tap “Ignore Limit”?</summary><div>Some Screen Time configurations act more like reminders unless Block at End of Limit or a Screen Time passcode is used. A dedicated blocker may offer additional friction.</div></details>
          <details><summary>Should I block my phone for the entire night?</summary><div>Not necessarily. Start with the period when the unwanted behavior actually happens. A shorter rule you keep is more useful than an ambitious one you immediately disable.</div></details>
          <details><summary>Does blocking social media improve sleep?</summary><div>This guide does not make a medical claim. It is a practical way to make late-night access less automatic. If sleep problems persist, discuss them with a qualified clinician.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list"><li><a href="https://support.apple.com/en-us/108806">Apple: Use Screen Time on iPhone and iPad</a> — current Downtime, App Limits, and Always Allowed guidance.</li><li><a href="${guideStoreUrl}">Twilock on the App Store</a> — current feature scope, compatibility, and pricing.</li></ul>
      </article>
      ${articleAside("Twilock gives nighttime blocking a simple home: one Night block, the apps you choose, and Strict Mode while it is on.", guideStoreUrl)}
    </div>`,
  schema: [articleSchema(nightGuideRoute, "How to Block Social Media at Night on iPhone", "A practical guide to scheduling nighttime social-media blocks on iPhone while keeping essential apps available.", isoDate, guideReviewIsoDate), breadcrumbSchema(nightGuideRoute, "Block social media at night")],
});

const doomscrollingGuideRoute = "stop-doomscrolling-at-night-iphone";
pages.push({
  route: doomscrollingGuideRoute,
  title: "How to Stop Doomscrolling at Night on iPhone",
  description: "Stop doomscrolling TikTok, Instagram and other feeds at night with a practical iPhone routine, Apple Screen Time settings, and a nighttime app blocker.",
  type: "article",
  lastmod: semrushGuideIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Stop doomscrolling at night")}
        <span class="eyebrow">Practical iPhone guide</span>
        <h1>Stop doomscrolling at night before one minute becomes an hour</h1>
        <p class="page-deck">The useful goal is not to make your phone unpleasant all day. It is to interrupt the specific feeds, time, and location that turn one quick check into another lost hour.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Published ${newGuideDate}</span><span>8 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> Choose the two or three apps, such as TikTok or Instagram, that begin your nighttime loop, set a fixed stop time before you get into bed, silence their notifications, and make them unavailable during that period. Apple Screen Time can schedule Downtime. A focused nighttime app blocker can add more friction if you routinely override your own limit.</p></div>

        <h2>Start with the loop, not your total Screen Time</h2>
        <p>Doomscrolling at night usually has a recognizable beginning. You check one message, open a feed from habit, or pick up the phone after the lights are already off. The feed keeps supplying another item, so there is no natural moment that tells you to stop. If that sounds familiar, you have company: our <a href="/doomscrolling-statistics/">doomscrolling statistics</a> show how many people scroll in bed and for how long.</p>
        <p>Bad news can make the loop feel urgent even when reading one more post will not help. A deliberate boundary creates more room for real life without pretending that an app setting is mental health treatment.</p>
        <p>Write down three details for a few nights: the first app you open, the time the scroll begins, and what prompted you to pick up the phone. That gives you a rule you can actually configure. A broad promise to use your phone less does not.</p>
        <div class="callout"><p>Keep the first rule narrow. Protect the period when the unwanted behavior happens and leave communication, navigation, health, authentication, and emergency tools available.</p></div>

        <h2>A setup you can use tonight</h2>
        <ol>
          <li><strong>Choose the trigger apps.</strong> Start with the smallest set that repeatedly begins the scroll. This might be a social feed, video app, news app, forum, or browser.</li>
          <li><strong>Choose a stop time.</strong> Pick a time that arrives before you normally lose track, not after the scrolling is already established.</li>
          <li><strong>Remove the invitation.</strong> Silence notifications from those apps and remove their widgets from the Lock Screen and Home Screen.</li>
          <li><strong>Schedule the boundary.</strong> Use Screen Time Downtime or a nighttime app blocker so the decision happens automatically.</li>
          <li><strong>Protect essential access.</strong> Confirm that Phone, Messages, Maps, health tools, authentication apps, and anything needed for safety remain available.</li>
          <li><strong>Move the phone.</strong> Charge it outside arm’s reach. Software removes access while distance removes the cue.</li>
        </ol>
        <p>The CDC includes turning off electronic devices at least thirty minutes before bedtime among its general sleep habit recommendations. Treat that as a useful starting point, not a universal prescription. If sleep problems continue, discuss them with a qualified clinician.</p>

        <h2>Use Apple Focus to reduce the cues</h2>
        <p>Focus can silence selected notifications, darken the Lock Screen, and switch to a simpler Home Screen page on a schedule. That makes it useful for removing prompts that start an unwanted check.</p>
        <ol>
          <li>Open <strong>Settings</strong> and choose <strong>Focus</strong>.</li>
          <li>Choose Sleep or create a custom nighttime Focus.</li>
          <li>Allow only the people and apps that may need to reach you.</li>
          <li>Choose a quiet Lock Screen and a Home Screen page without feed apps.</li>
          <li>Add a schedule that begins before your usual scrolling time.</li>
        </ol>
        <p>Focus manages interruptions and presentation. It does not by itself stop you from opening an app. Use it as the first layer, then add Screen Time or a blocker when access is the problem.</p>

        <h2>Use Screen Time for a scheduled block</h2>
        <p>Apple says Downtime can make most apps unavailable during a schedule while allowing chosen apps and contacts to remain available. The important setting is <strong>Block at Downtime</strong>. Without it, the schedule can act more like a reminder that you may continue past.</p>
        <ol>
          <li>Open <strong>Settings</strong>, choose <strong>Screen Time</strong>, and turn on App and Website Activity.</li>
          <li>Open <strong>Downtime</strong>, choose Scheduled, and set the start and end times.</li>
          <li>Turn on <strong>Block at Downtime</strong>.</li>
          <li>Review <strong>Always Allowed</strong> and keep essential tools accessible.</li>
          <li>Use <strong>Lock Screen Time Settings</strong> if you want changes to require a passcode.</li>
        </ol>
        <p>For a more detailed setup focused on specific social apps, read our <a href="/block-social-media-at-night-iphone/">guide to blocking social media at night</a>. If your main problem is overriding the settings, see <a href="/make-iphone-screen-time-harder-to-bypass/">how to make Screen Time harder to bypass</a>.</p>

        <h2>When a nighttime app blocker makes sense</h2>
        <p>A dedicated blocker can make the schedule easier to understand or harder to reverse. Twilock is built around a Night block of up to two hours. You choose apps or categories with Apple’s private Screen Time picker, then Twilock blocks them during the scheduled time.</p>
        <p>Night and Morning blocks are included with access to the complete app. Every Night and Morning block uses Strict Mode to lock its settings and prevent deleting Twilock while it is on. Configure a timed early unlock before the block starts, or choose None to turn it off. The scheduled end always applies; turning off Screen Time access in iOS can end a block. Twilock is not an emergency service or parental control system, and it should not be described as impossible to bypass.</p>

        <h2>A seven night rollout</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Seven night doomscrolling plan">
          <table class="comparison-table">
            <caption>Test the schedule before adding more strictness</caption>
            <thead><tr><th scope="col">Period</th><th scope="col">Action</th><th scope="col">Question</th></tr></thead>
            <tbody>
              <tr><th scope="row">Nights 1 and 2</th><td>Block only the top two trigger apps, for example TikTok and Instagram, for thirty minutes.</td><td>Did you block anything essential?</td></tr>
              <tr><th scope="row">Nights 3 and 4</th><td>Adjust the start time to match when the loop actually begins.</td><td>Was the boundary early enough?</td></tr>
              <tr><th scope="row">Nights 5 and 6</th><td>Keep the rule stable and charge the phone farther away.</td><td>Which cue still starts the check?</td></tr>
              <tr><th scope="row">Night 7</th><td>Review what you bypassed and change only that weak point.</td><td>Would stronger commitment help?</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Common mistakes</h2>
        <h3>Blocking the entire phone</h3>
        <p>An overly broad rule is easy to distrust. When one essential app is unavailable, you may dismantle the entire setup. Target the feeds that begin the problem.</p>
        <h3>Starting after the usual scroll</h3>
        <p>A midnight limit does little when the loop begins at ten thirty. Place the boundary before the decision becomes difficult.</p>
        <h3>Adding maximum strictness immediately</h3>
        <p>Test app selection, timing, and emergency access first. Stronger commitment should protect a rule that already fits your life.</p>
        <h3>Treating one difficult night as failure</h3>
        <p>Use the miss as information. Adjust the trigger, timing, or physical location instead of redesigning everything at once.</p>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>What is the fastest way to stop doomscrolling before bed?</summary><div>Silence the trigger apps, schedule a thirty minute block before your usual scroll begins, and charge the phone outside arm’s reach. Keep essential apps available.</div></details>
          <details><summary>Does Sleep Focus block apps?</summary><div>No. Focus can silence notifications and simplify the Lock Screen or Home Screen, but it does not stop an app from opening. Pair it with Screen Time or a blocker if access is the issue.</div></details>
          <details><summary>Is Apple Screen Time enough?</summary><div>It can be. Turn on Block at Downtime and consider a Screen Time passcode. If you repeatedly override your own settings, a more focused commitment tool may suit you better.</div></details>
          <details><summary>Should I block every social app?</summary><div>Start with the apps that actually begin your loop, maybe just TikTok and Instagram. A smaller rule is easier to trust and less likely to interfere with communication or safety.</div></details>
          <details><summary>Will blocking apps fix a sleep disorder?</summary><div>No. This is a practical habit tool, not medical treatment. Speak with a qualified clinician if you have ongoing sleep concerns.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-with-screen-time-iphb0c7313c9/ios">Apple guide to Screen Time schedules</a> for Downtime, Block at Downtime, App Limits, and Always Allowed.</li>
          <li><a href="https://support.apple.com/guide/iphone/set-up-a-focus-iphd6288a67f/ios">Apple guide to Focus</a> for notification controls, custom screens, and schedules.</li>
          <li><a href="https://www.cdc.gov/sleep/about/">CDC sleep guidance</a> for general sleep habits and electronic device use before bedtime.</li>
          <li><a href="${appStoreUrl}">Twilock on the App Store</a> for current features, compatibility, and purchases.</li>
        </ul>
      </article>
      ${articleAside("Twilock gives your nighttime boundary a clear home with Night and Morning blocks and Strict Mode in every one.")}
    </div>`,
  schema: [articleSchema(doomscrollingGuideRoute, "How to Stop Doomscrolling at Night on iPhone", "A practical guide to reducing nighttime scrolling with fewer cues, a focused schedule, Apple Screen Time, and Twilock.", newGuideIsoDate), breadcrumbSchema(doomscrollingGuideRoute, "Stop doomscrolling at night")],
});

const harderScreenTimeRoute = "make-iphone-screen-time-harder-to-bypass";
pages.push({
  route: harderScreenTimeRoute,
  title: "Keep Ignoring Screen Time? Make It Harder to Bypass on iPhone",
  description: "Try Apple’s free Screen Time settings first on iOS 27 or iOS 26, then test how soon you could get a feed back if you change your mind during a Twilock block.",
  type: "article",
  lastmod: guideReviewIsoDate,
  storeUrl: guideStoreUrl,
  smartBanner: guideSmartBanner,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Make Screen Time harder to bypass")}
        <span class="eyebrow">Honest iPhone setup</span>
        <h1>Keep ignoring Screen Time at bedtime? Make it harder to bypass</h1>
        <p class="page-deck">Pick one feed you want to put away, such as TikTok or Instagram, and one app you want to keep. At bedtime, try opening both. If the feed stays closed and your book still opens, the setup works.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Published ${newGuideDate}</span><span>Reviewed ${guideReviewDate}</span><span>8 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> On iOS 27, use Screen Time Schedule with Time Allowances. On iOS 26, schedule Downtime and turn on Block at Downtime. On either, keep essential apps in Always Allowed and lock the settings with a separate Screen Time passcode. These steps remove common one tap overrides, but if you control the iPhone and its account, no consumer setup is impossible to bypass.</p></div>

        <h2>Start with the free iPhone settings</h2>
        <p>Apple limits can be ignored unless the blocking option is on. Set up the version that matches your iPhone, then test it on a real evening. If it works, you do not need another app.</p>
        <div class="verdict-grid settings-cards">
          <section class="verdict"><h3>iOS 27: Screen Time Schedule</h3><p>Open Settings, tap Screen Time, tap Screen Time Schedule, then turn on Schedule. Add the days you want, open a time window, and choose which Time Allowance categories are available in it. Check Always Allowed for the apps and contacts you need.</p><p>Apple requires version 27 or later on all your Apple devices for these controls. If your settings look different, check which version you have.</p><p><a href="https://support.apple.com/guide/iphone/set-schedules-and-time-allowances-iphb0c7313c9/ios">Apple’s iOS 27 schedule guide</a></p></section>
          <section class="verdict"><h3>iOS 26: Downtime</h3><p>Open Settings, tap Screen Time, and turn on App and Website Activity. Schedule Downtime, then turn on Block at Downtime so restricted apps are blocked instead of showing a reminder. Keep the apps you need in Always Allowed.</p><p>A reminder on its own is easy to dismiss. Block at Downtime is the setting that changes that.</p><p><a href="https://support.apple.com/en-gu/guide/iphone/iphb0c7313c9/26/ios/26">Apple’s iOS 26 Downtime guide</a></p></section>
        </div>
        <h3>Then lock the settings</h3>
        <p>In Settings, tap Screen Time, tap Passcode &amp; Management, then tap Lock Screen Time Settings. Use a four digit passcode that is not an obvious reuse of your device code. Apple also offers Screen Time Passcode Recovery through your Apple Account, so decide whether you want that before you rely on the lock.</p>
        <div class="callout"><p>If another trusted adult will hold the Screen Time passcode, agree on emergency access and recovery before starting. Do not create a setup that can lock you away from safety, travel, work authentication, medication, or urgent communication.</p></div>

        <section class="planner" id="timing" aria-labelledby="planner-title">
          <span class="planner-eyebrow">Optional: try Twilock’s timing</span>
          <h2 id="planner-title">How soon could you get the feed back?</h2>
          <p>Imagine a Night block starts at 10:30 PM. In Twilock, you choose before the block starts how long you would have to wait to end it early. Change the numbers to see when the feed could come back. This example changes nothing on your phone.</p>
          <div class="planner-fields">
            <label class="planner-field">Block length<select id="planner-length"><option value="15" selected>15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option><option value="90">1 hour 30 minutes</option><option value="120">2 hours</option></select></label>
            <fieldset class="planner-field"><legend>Early unlock wait</legend><div class="planner-choices"><label class="planner-opt"><input type="radio" name="planner-wait" value="10" checked><span>10 minutes</span></label><label class="planner-opt"><input type="radio" name="planner-wait" value="30"><span>30 minutes</span></label><label class="planner-opt"><input type="radio" name="planner-wait" value="none"><span>No early unlock</span></label></div></fieldset>
            <label class="planner-field">You start the unlock timer<select id="planner-ask"><option value="1" selected>1 minute in (10:31 PM)</option><option value="5">5 minutes in (10:35 PM)</option><option value="10">10 minutes in (10:40 PM)</option></select></label>
          </div>
          <div class="planner-plot" aria-hidden="true">
            <div class="planner-ticks"><span>Starts 10:30 PM</span><span>Ends <b data-planner="end">10:45 PM</b></span></div>
            <div class="planner-track"><span class="planner-blocked" data-planner="blocked" style="width:73.333%"></span><span class="planner-askmark" data-planner="askmark" style="left:6.667%"></span></div>
            <div class="planner-keys"><span><i class="planner-key planner-key-blocked"></i>Blocked for at least <b data-planner="blockedfor">11 minutes</b></span><span data-planner="earlykey"><i class="planner-key planner-key-free"></i>Up to <b data-planner="early">4 minutes</b> back early</span></div>
          </div>
          <div class="planner-result" role="status" aria-live="polite" aria-atomic="true">
            <p class="planner-label" data-planner="label">Earliest early unlock</p>
            <p class="planner-time" data-planner="time">10:41 PM</p>
            <p data-planner="explain">You start the unlock timer at 10:31 PM and confirm it. The 10 minute wait ends at 10:41 PM. Then open Twilock to unblock your apps. Until you do, the feed stays blocked. That is up to 4 minutes before the scheduled end at 10:45 PM.</p>
          </div>
          <p class="planner-fine">A timing example only. Twilock’s default wait is 30 minutes. Twilock offers early unlock only when the wait can finish before the block ends. It ends that one block, and later blocks stay Strict. If you choose Lock it in during a block, early unlock is off for that block. If you open Twilock later than the earliest time, your apps unblock when you return.</p>
        </section>

        <div class="planner-cta">
          <div>
            <h2>Give your book the first 15 minutes</h2>
            <p>Pick your Night hours and select the feeds. Leave your reading app and its category off the blocked list. When the block starts, open each app and see what happens. A separate Morning block is optional.</p>
          </div>
          <div class="planner-cta-action">
            <a class="planner-button" href="${guideStoreUrl}">See Twilock on the App Store</a>
            <p>Free download. New users need a subscription for full access. Check the price and trial eligibility on the App Store before you start.</p>
          </div>
        </div>

        <h2>What a Twilock block can and can’t do</h2>
        <p>Every Twilock Night and Morning block uses Strict Mode. Once a block starts, it stays on until it ends: the apps you selected stay closed, and deleting apps and changing the clock are locked too. Each block lasts 15 to 120 minutes. Before it starts, you can skip it or push it back from Home, and you choose the early unlock wait: 10 minutes, 30 minutes, or No early unlock.</p>
        <p>You still control Screen Time permission in iPhone Settings, and turning it off can end a block. Twilock does not claim to be impossible to bypass, and it is not parental control software or an emergency service.</p>

        <h2>Choose the right Apple tool</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Apple Screen Time tools and their purpose">
          <table class="comparison-table">
            <caption>Different settings solve different access problems</caption>
            <thead><tr><th scope="col">Tool</th><th scope="col">Best use</th><th scope="col">Important limit</th></tr></thead>
            <tbody>
              <tr><th scope="row">Screen Time Schedule (iOS 27)</th><td>Time windows that decide which Time Allowance categories are available</td><td>Needs version 27 or later on all your Apple devices</td></tr>
              <tr><th scope="row">Downtime (iOS 26)</th><td>A recurring period when most apps should be unavailable</td><td>Use Block at Downtime when you need more than a reminder</td></tr>
              <tr><th scope="row">App Limits</th><td>A daily allowance for selected apps or categories</td><td>The allowance may not match a specific bedtime or morning time</td></tr>
              <tr><th scope="row">Always Allowed</th><td>Keeping essential apps and contacts accessible</td><td>Too many exceptions can reopen the original loop</td></tr>
              <tr><th scope="row">Screen Time passcode</th><td>Requiring a separate code before settings change</td><td>Recovery and account control still matter</td></tr>
              <tr><th scope="row">Focus</th><td>Silencing notifications and simplifying screens</td><td>Focus does not block an app from opening</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Make the rule easier to keep</h2>
        <h3>Use a schedule that matches the real problem</h3>
        <p>If unwanted scrolling happens from eleven until midnight, a block beginning at nine may create unnecessary conflict. A precise rule has fewer reasons to be disabled.</p>
        <h3>Keep the passcode separate</h3>
        <p>A Screen Time passcode should add a meaningful pause. Reusing an obvious code turns the extra step into muscle memory.</p>
        <h3>Remove browser and notification fallbacks</h3>
        <p>If you block a feed app such as Instagram but continue through its website or notifications, the rule has not covered the actual loop. Review the paths you use in practice.</p>
        <h3>Make changes outside the active period</h3>
        <p>Review the schedule during the day, when the immediate urge is absent. Avoid redesigning the rule from bed because one blocked app suddenly feels urgent.</p>

        <h2>What Screen Time cannot promise</h2>
        <p>A person using their own iPhone may control the device passcode, Apple Account, Screen Time recovery, installed apps, and system settings. Software behavior can also change across iOS releases. For those reasons, describe a setup as harder to bypass, not impossible to bypass.</p>
        <p>Family controls are a different trust model. A parent or guardian managing a child through Family Sharing can retain the passcode and receive certain passcode use information on supported system versions. That is not the same as an adult trying to create friction for their own future decision.</p>
        <p>For a broader product comparison, see our <a href="/best-strict-app-blockers-iphone/">guide to strict app blockers for iPhone</a>. If the problem happens mainly in bed, use the <a href="/stop-doomscrolling-at-night-iphone/">nighttime doomscrolling guide</a> or the <a href="/block-social-media-at-night-iphone/">guide to blocking social media at night</a>.</p>

        <h2>A safe test before you rely on the rule</h2>
        <ol>
          <li>Start the schedule while you are awake and not under time pressure.</li>
          <li>Confirm calls and messages from important contacts can reach you.</li>
          <li>Open Maps, authentication, health, transportation, and payment tools you may need.</li>
          <li>Know the scheduled end and any early unlock or recovery option before relying on a block.</li>
          <li>Review the timing, app selection, and recovery settings after several days.</li>
        </ol>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Why can I ignore an iPhone Screen Time limit?</summary><div>Some limits act as reminders unless the blocking option is on. On iOS 26, turn on Block at Downtime. On iOS 27, check which Time Allowance categories each Screen Time Schedule window allows. Then consider locking Screen Time settings with a passcode.</div></details>
          <details><summary>Can I use a different passcode for Screen Time?</summary><div>Yes. Apple lets you create a four digit Screen Time passcode that must be entered before changing the selected settings.</div></details>
          <details><summary>Can someone else hold my Screen Time passcode?</summary><div>A trusted person can retain the code if you choose that accountability model. Agree on recovery and emergency access first, and never block tools needed for safety.</div></details>
          <details><summary>How soon can I end a Twilock block early?</summary><div>It depends on the wait you chose before the block started. With a 10 or 30 minute wait, start the unlock timer, wait it out, then open Twilock to unblock your apps. Twilock offers this only when the wait can finish before the block ends. With No early unlock, the block runs to its end.</div></details>
          <details><summary>Is any iPhone app blocker impossible to bypass?</summary><div>Do not rely on that claim. Device ownership, account recovery, permissions, system settings, and iOS changes all affect what a user can ultimately change.</div></details>
          <details><summary>Does Twilock replace Apple Screen Time?</summary><div>No. Twilock uses Apple’s Screen Time frameworks to block apps during its focused Night and Morning blocks.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-and-time-allowances-iphb0c7313c9/ios">Apple guide to Screen Time Schedules and Time Allowances</a> for iOS 27, including Always Allowed.</li>
          <li><a href="https://support.apple.com/en-gu/guide/iphone/iphb0c7313c9/26/ios/26">Apple guide to Downtime on iOS 26</a> for Downtime, Block at Downtime, and App Limits.</li>
          <li><a href="https://support.apple.com/guide/iphone/create-manage-track-a-screen-time-passcode-iph272b4c4bd/ios">Apple guide to Screen Time passcodes</a> for locking, changing, recovery, and family management.</li>
          <li><a href="https://support.apple.com/guide/iphone/set-up-a-focus-iphd6288a67f/ios">Apple guide to Focus</a> for the distinction between notification controls and app access.</li>
          <li><a href="${guideStoreUrl}">Twilock on the App Store</a> for current features, compatibility, and purchases.</li>
        </ul>
      </article>
      ${articleAside("Twilock adds focused Night and Morning blocks when a general Screen Time limit is not the mental model you need.", guideStoreUrl)}
    </div>`,
  schema: [articleSchema(harderScreenTimeRoute, "Keep Ignoring Screen Time? Make It Harder to Bypass on iPhone", "An honest guide to Apple Screen Time on iOS 27 and iOS 26, a separate passcode, careful exceptions, and how Twilock’s early unlock wait works.", newGuideIsoDate, guideReviewIsoDate), breadcrumbSchema(harderScreenTimeRoute, "Make Screen Time harder to bypass")],
});

const morningPhoneGuideRoute = "stop-checking-phone-first-thing-morning";
pages.push({
  route: morningPhoneGuideRoute,
  title: "How to Stop Checking Your Phone First Thing in the Morning",
  description: "Stop checking your phone first thing in the morning: a simple iPhone setup, fewer cues, and a Morning block for apps like TikTok and Instagram.",
  type: "article",
  lastmod: newGuideIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Stop checking your phone first thing")}
        <span class="eyebrow">Practical morning guide</span>
        <h1>Stop checking your phone before your morning has even started</h1>
        <p class="page-deck">You do not need a perfect morning routine. You need a small first action that happens before notifications, messages, and feeds decide what deserves your attention.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Published ${newGuideDate}</span><span>8 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> Protect the first thirty minutes after waking, keep the phone outside immediate reach, decide what is allowed before the morning begins, and replace the first check with one physical action. Use Focus to silence prompts and a scheduled block if opening TikTok or Instagram is automatic.</p></div>

        <h2>Decide what counts as checking</h2>
        <p>Using an alarm, checking an urgent message, or opening a transportation app is different from entering an open ended feed. A useful morning rule names the apps and actions you want to delay instead of treating every phone use as failure.</p>
        <p>For three mornings, notice the first app you open and what happens next. If the clock leads to Messages, then a notification leads to a social feed, the notification is the cue. If the feed is opened without any prompt, app placement and access are the stronger targets. Our <a href="/doomscrolling-statistics/#mornings">morning phone statistics</a> show how common the first check is.</p>

        <h2>Choose a short phone free stretch</h2>
        <p>Start with thirty minutes or the time between waking and one dependable milestone such as getting dressed, finishing breakfast, or leaving home. A clear endpoint makes the rule easier to understand.</p>
        <div class="callout"><p>Your morning boundary should delay optional feeds, not urgent communication or essential tools. Keep calls, messages from important people, health, weather, maps, authentication, and transportation available when your life requires them.</p></div>

        <h2>Prepare the night before</h2>
        <ol>
          <li><strong>Move the phone.</strong> Charge it far enough away that waking does not automatically place it in your hand.</li>
          <li><strong>Choose the first physical action.</strong> Open the curtains, drink water, wash your face, stretch, or step outside the bedroom.</li>
          <li><strong>Write down the first task.</strong> Use paper or place one simple reminder where you will see it.</li>
          <li><strong>Silence feed notifications.</strong> A morning rule is easier when nothing invites you into the app.</li>
          <li><strong>Schedule the boundary.</strong> Configure it before bed so no decision is required while you are waking up.</li>
        </ol>

        <h2>Use Focus to create a quieter first screen</h2>
        <p>Apple Focus can silence notifications from selected people and apps, use a simpler Lock Screen, switch to a chosen Home Screen page, and turn on automatically at a scheduled time. Create a morning Focus that shows only tools you genuinely want available.</p>
        <ol>
          <li>Open <strong>Settings</strong> and choose <strong>Focus</strong>.</li>
          <li>Create a custom Focus named Morning or use a suitable existing Focus.</li>
          <li>Allow important people and essential apps.</li>
          <li>Choose a Home Screen page without social, news, video, or shopping feeds.</li>
          <li>Schedule it to cover the period after you usually wake.</li>
        </ol>
        <p>Focus lowers interruption and visual temptation, but it does not prevent an app from opening. Add an access boundary if the habit continues without notifications.</p>

        <h2>Use Screen Time or a morning app blocker</h2>
        <p>Apple Downtime can make most apps unavailable on a schedule while leaving apps and contacts in Always Allowed accessible. Turn on Block at Downtime when you want the schedule to block rather than merely remind.</p>
        <p>Twilock includes Night and Morning blocks with every subscription or supported existing access. Choose the apps or categories that pull you into the morning loop, such as TikTok and Instagram, and set a 15 to 120 minute Morning block. Repeat daily, use separate weekday and weekend times, or choose custom days. Every Night and Morning block uses Strict Mode. Before a block starts, configure its early unlock timer or choose None to disable that option.</p>
        <p>If you tend to change your own limits, read <a href="/make-iphone-screen-time-harder-to-bypass/">how to make Screen Time harder to bypass</a>. If the same loop happens at bedtime, use the <a href="/stop-doomscrolling-at-night-iphone/">nighttime doomscrolling guide</a>.</p>

        <h2>Give the first action somewhere to go</h2>
        <p>Removing a feed leaves an empty moment. Decide what fills it before the alarm goes off. The replacement should be easier than the habit you are trying to interrupt.</p>
        <div class="verdict-grid">
          <section class="verdict"><h3>If you need information</h3><ul><li>Show weather on a widget.</li><li>Write the schedule on paper.</li><li>Allow a calendar without allowing email.</li><li>Keep urgent contacts available.</li></ul></section>
          <section class="verdict"><h3>If you need activation</h3><ul><li>Put water beside the alarm.</li><li>Open the curtains immediately.</li><li>Place clothing outside the bedroom.</li><li>Start a short audio routine.</li></ul></section>
        </div>

        <h2>A seven morning experiment</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Seven morning phone plan">
          <table class="comparison-table">
            <caption>A small test that reveals the cue and the useful boundary</caption>
            <thead><tr><th scope="col">Period</th><th scope="col">Action</th><th scope="col">What to notice</th></tr></thead>
            <tbody>
              <tr><th scope="row">Mornings 1 and 2</th><td>Delay only social and video feeds, such as TikTok, Instagram and YouTube, for thirty minutes.</td><td>Which app do you reach for first?</td></tr>
              <tr><th scope="row">Mornings 3 and 4</th><td>Move the phone and perform one physical action before touching it.</td><td>Does distance break the automatic reach?</td></tr>
              <tr><th scope="row">Mornings 5 and 6</th><td>Keep a quiet Focus and the same replacement action.</td><td>Which notifications still pull you in?</td></tr>
              <tr><th scope="row">Morning 7</th><td>Choose the shortest boundary that consistently works.</td><td>Do you need blocking or only fewer cues?</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Common mistakes</h2>
        <h3>Using the phone as both alarm and entertainment</h3>
        <p>You do not need to buy another alarm immediately. First move the phone away and simplify what appears after you silence it. If that still fails, a separate alarm can remove the device from the first moment entirely.</p>
        <h3>Blocking messages you genuinely need</h3>
        <p>A rule that creates anxiety about family or work will not last. Allow essential contacts and delay only the feeds that create the unwanted loop.</p>
        <h3>Making the first goal too long</h3>
        <p>Two phone free hours may sound ideal and fail on the first weekday. Begin with thirty minutes, learn what breaks the rule, then extend it only if the smaller boundary is stable.</p>
        <h3>Replacing scrolling with email</h3>
        <p>Email can place you inside someone else’s priorities just as quickly as a social feed. Decide whether it belongs inside or outside your Morning block.</p>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>How long should I avoid my phone after waking?</summary><div>Start with thirty minutes or one clear morning milestone. The smallest boundary you keep is more useful than a long rule you immediately remove.</div></details>
          <details><summary>Can I keep using my iPhone as an alarm?</summary><div>Yes. Place it outside arm’s reach, simplify the screen that appears after the alarm, and block only the feed apps. Try a separate alarm only if the phone still starts the loop.</div></details>
          <details><summary>Does Focus stop apps from opening?</summary><div>No. Focus silences selected notifications and can simplify your screens. Use Screen Time or a blocker when you need an access boundary.</div></details>
          <details><summary>Can Twilock block apps in the morning?</summary><div>Yes. The Morning block is included with Twilock and can block selected apps, such as TikTok and Instagram, or whole categories, for up to two hours.</div></details>
          <details><summary>What if I need my phone for work?</summary><div>Allow the exact communication, calendar, authentication, transportation, and work tools you need. Delay optional feeds rather than treating every app the same.</div></details>
        </div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/set-up-a-focus-iphd6288a67f/ios">Apple guide to Focus</a> for notification controls, custom screens, schedules, and filters.</li>
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-with-screen-time-iphb0c7313c9/ios">Apple guide to Screen Time schedules</a> for Downtime, Block at Downtime, and Always Allowed.</li>
          <li><a href="${appStoreUrl}">Twilock on the App Store</a> for current features, compatibility, and purchases.</li>
        </ul>
      </article>
      ${articleAside("Twilock includes a Morning block for the apps you want to delay while the day is still yours.")}
    </div>`,
  schema: [articleSchema(morningPhoneGuideRoute, "How to Stop Checking Your Phone First Thing in the Morning", "A practical iPhone guide to delaying morning feeds with fewer cues, a replacement routine, Focus, Screen Time, and Twilock.", newGuideIsoDate), breadcrumbSchema(morningPhoneGuideRoute, "Stop checking your phone first thing")],
});

const productReview = ({ name, bestFor, summary, advantages, drawbacks, choose }) => `
  <section class="product-review">
    <div class="product-review-header"><h3>${name}</h3><span class="best-for">Best for: ${bestFor}</span></div>
    <p>${summary}</p>
    <p><strong>Advantages:</strong> ${advantages}</p>
    <p><strong>Drawbacks:</strong> ${drawbacks}</p>
    <p><strong>Choose it if:</strong> ${choose}</p>
  </section>`;

const nighttimeBlockersRoute = "best-nighttime-app-blockers";
pages.push({
  route: nighttimeBlockersRoute,
  title: "Best Nighttime App Blockers for iPhone in 2026",
  description: "Compare the best nighttime app blockers for iPhone, for TikTok, Instagram and other feeds: schedule fit, strictness, free plan, price, and drawbacks.",
  type: "article",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="shell">
        ${breadcrumbs("Best nighttime app blockers")}
        <span class="eyebrow">2026 category comparison</span>
        <h1>The best nighttime app blockers for iPhone</h1>
        <p class="page-deck">There is no best blocker for everyone. The useful question is whether you need a simple bedtime schedule, free customization, stronger commitment, or one system across every device.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Twilock updated ${productCheckedDate}</span><span>11 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        ${disclosure()}
        <div class="direct-answer"><p><strong>Direct answer:</strong> Twilock is the strongest fit if you want TikTok, Instagram and other apps you choose blocked in Night and Morning blocks of up to two hours, with Strict Mode. ScreenZen suits people who want a free, donation supported app and do not mind more setup. Opal and Jomo suit people who want a broader rule system. one sec is best when you want a pause before opening apps, and Apple Screen Time is the sensible built-in starting point.</p></div>

        <h2>Our picks by use case</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Nighttime app blockers comparison table">
          <table class="comparison-table">
            <caption>Twilock checked ${productCheckedDate}; competitors last reviewed ${checkedDate}</caption>
            <thead><tr><th scope="col">App</th><th scope="col">Best for</th><th scope="col">Night schedule</th><th scope="col">Strict option</th><th scope="col">Current price signal</th></tr></thead>
            <tbody>
              <tr><th scope="row">Twilock</th><td>Focused Night and Morning blocks</td><td class="yes">Dedicated Night block</td><td>Strict Mode in every Night and Morning block</td><td>Subscription for new users. Available plans and prices appear in the app.</td></tr>
              <tr><th scope="row">ScreenZen</th><td>A free, highly configurable blocker</td><td class="yes">Scheduled blocks</td><td>Lock mode / strict block</td><td>Free, donation-supported; paid items in the App Store</td></tr>
              <tr><th scope="row">Opal</th><td>Broad automation and multiple platforms</td><td class="yes">Flexible Schedules</td><td>Hard Mode / No Unblocks on Pro</td><td>Free; Pro $99.99/year on web</td></tr>
              <tr><th scope="row">Jomo</th><td>Deep customization and varied unlock rules</td><td class="yes">Scheduled Sessions</td><td>Strict Mode on Plus</td><td>Free; Plus $29.99/year</td></tr>
              <tr><th scope="row">one sec</th><td>Interrupting automatic app opens</td><td class="yes">Recurring Blocks on Pro</td><td>Strict Block on Pro</td><td>Free for one app; Pro pricing varies</td></tr>
              <tr><th scope="row">Apple Screen Time</th><td>A built-in first step</td><td class="yes">Downtime; Screen Time Schedule on iOS 27</td><td>Screen Time passcode</td><td>Included with iPhone</td></tr>
            </tbody>
          </table>
        </div>

        <h2>How to choose a bedtime app blocker</h2>
        <p>Choose by the hours you need to block and the way you usually get around your own rule. A bedtime schedule, a longer overnight block, and a pause before opening an app solve different problems.</p>

        <h3>Does the block cover the hours you need?</h3>
        <p>If scrolling starts before bed, schedule the block before your first habitual check. Twilock’s Night block covers up to two hours. If you need blocking throughout the night, choose a tool whose schedule covers that full period.</p>

        <h3>What happens when you try to override it?</h3>
        <p>If you routinely edit the schedule or delete the blocker, compare those exact behaviors before paying for a strict mode. Check the recovery path too. Our <a href="/best-strict-app-blockers-iphone/">strict app blocker guide</a> explains the differences; no consumer setup should be described as impossible to bypass.</p>

        <h3>Can you keep essential apps available?</h3>
        <p>Leave the apps you genuinely need outside your blocked selection. With Apple Screen Time, review Always Allowed. Test a short schedule while you are awake before relying on it overnight. See our <a href="/block-social-media-at-night-iphone/">nighttime social media setup guide</a> for the steps.</p>

        <h3>How can you try a bedtime block?</h3>
        <p>Twilock includes Night, Morning, and unlimited Strict Mode for everyone with access. Subscriptions apply to new users; eligible legacy users keep their existing access. If a focused bedtime block fits your problem, <a href="${appStoreUrl}">explore Twilock’s Night and Morning blocks</a>: choose the distracting apps, set a short block, and review Strict Mode and early unlock before it starts. New users can try the app with an eligible annual subscription trial; eligibility is shown before purchase.</p>

        <h2>1. Twilock: best for focused Night and Morning blocks</h2>
        ${productReview({name:"Twilock",bestFor:"people whose scrolling clusters around sleep",summary:"Twilock makes Night and Morning the core schedule instead of treating bedtime as one possible rule. You pick the apps, such as TikTok, Instagram and YouTube, and Twilock blocks them for up to two hours at a time. Everyone with access gets Night, Morning, unlimited Strict Mode, Streak Repair, and deeper Insights.",advantages:"Fast setup, clear two block model, and Screen Time/app-usage data that stay on device.",drawbacks:"iPhone and iPad only, Night and Morning blocks are capped at two hours, and new users need a subscription or eligible trial.",choose:"you want a small system that is obvious every evening rather than a general productivity suite."})}

        <h2>2. ScreenZen — best free option</h2>
        ${productReview({name:"ScreenZen",bestFor:"free customization",summary:"ScreenZen combines scheduled blocks, limits, open delays, interventions, strict blocking, streaks, and multi-platform availability. Its official site describes the software as completely free and donation-supported. Its App Store listing now also shows tips and paid Practice purchases.",advantages:"Free according to its own site, many configuration options, app and website blocking, and support for iOS, macOS, Windows, and Android.",drawbacks:"The setup surface is more complex than a two block schedule, and its breadth can take time to tune.",choose:"cost is the deciding factor and you are willing to configure the behavior you want."})}

        <h2>3. Opal — best for broad automation</h2>
        ${productReview({name:"Opal",bestFor:"many rules across phone and computer",summary:"Opal offers Schedules, Sessions, Timers, Time Limits, Open Limits, Allow Only, scoring, and cross-platform apps. It can reproduce a bedtime block and also manage workday focus.",advantages:"Flexible rule types, iPhone/Mac/Android support, polished progress features, and a documented weekly Emergency Pass for Hard Mode.",drawbacks:"Pro is substantially more expensive than Twilock or Jomo at current web prices, and the system is larger than a bedtime-only use case needs.",choose:"you want one mature, broad attention system across multiple contexts and devices."})}

        <h2>4. Jomo — best for customization</h2>
        ${productReview({name:"Jomo",bestFor:"custom rules and unlock conditions",summary:"Jomo supports scheduled Sessions, app groups, Screen Time budgets, Strict Mode, and a wide set of unlock actions. Its pricing page lists a free tier, $29.99 annual Plus plan, and $99.99 single purchase.",advantages:"Strong feature-to-price ratio, iPhone and Mac support, many session types, and unusually varied unlock controls.",drawbacks:"More setup and choice than a simple bedtime blocker, and several strict/custom capabilities require Plus.",choose:"you enjoy tuning rules and want more flexibility than Twilock without Opal’s current price."})}

        <h2>5. one sec — best for interrupting the reflex</h2>
        ${productReview({name:"one sec",bestFor:"adding a pause before an automatic open",summary:"one sec is known for an intervention before selected apps open, and its Pro plan also includes scheduled and strict Block Sessions. The free version covers one app.",advantages:"A distinctive intervention-first approach, free trial on one app, scheduled blocks, and broad platform availability for its core intervention system.",drawbacks:"Unlimited apps, recurring blocks, and strict block sessions require Pro; not every feature is available on every platform.",choose:"your main issue is opening an app without thinking, not only staying in it too long."})}

        <h2>6. Apple Screen Time — best built-in starting point</h2>
        ${productReview({name:"Apple Screen Time",bestFor:"trying a scheduled block without another app",summary:"Downtime can schedule a broad low-access period, App Limits can cap selected apps or categories, and Always Allowed protects essentials. On iOS 27, Apple’s guide sets the times with Screen Time Schedules and the daily amounts with Time Allowances.",advantages:"Free, built into iOS, works with Family Sharing, and needs no extra account.",drawbacks:"Self-managed limits can be easy to change or ignore, and the interface is not centered on a nightly commitment ritual.",choose:"you want to test the habit first or you are configuring a child’s device through Apple’s family controls."})}

        <h2>How to choose</h2>
        <div class="verdict-grid">
          <section class="verdict"><h3>Choose Twilock if…</h3><ul><li>Your scrolling on TikTok, Instagram or YouTube clusters around sleep.</li><li>You want two named blocks and minimal setup.</li><li>You want a focused app with every feature included.</li></ul></section>
          <section class="verdict"><h3>Choose an alternative if…</h3><ul><li>Choose ScreenZen for a free configurable system.</li><li>Choose Opal or Jomo for many rule types.</li><li>Choose one sec for opening interventions.</li><li>Choose Screen Time for a built-in first test.</li></ul></section>
        </div>

        <h2>Methodology</h2>
        <div class="methodology"><p>This is a source-tested editorial comparison, not a claim that we ran every app in a controlled lab. We checked current official sites, help centers, and App Store information for five factors: nighttime scheduling, strength/escape behavior, free-tier usefulness, current price, and platform scope. We do not use vendor outcome claims, review counts, or affiliate commissions to rank the products.</p></div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="${appStoreUrl}">Twilock on the App Store</a></li>
          <li><a href="https://screenzen.co/">ScreenZen official site</a></li>
          <li><a href="https://opalapp.com/pricing">Opal official pricing</a> and <a href="https://help.opalapp.com/article/how-to-use-schedules">schedule guide</a></li>
          <li><a href="https://jomo.so/pricing">Jomo official pricing</a> and <a href="https://jomo.so/features">features</a></li>
          <li><a href="https://tutorials.one-sec.app/en/articles/3035522">one sec recurring blocks guide</a> and <a href="https://tutorials.one-sec.app/en/articles/3036418">Pro comparison</a></li>
          <li><a href="https://support.apple.com/en-us/108806">Apple Screen Time guide</a></li>
        </ul>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Which app blocks TikTok and Instagram at night on iPhone?</summary><div>All six apps here can, some only on a paid plan. Twilock, ScreenZen, Opal, Jomo and one sec block the apps you select on a schedule, and Apple Screen Time does it with Downtime. They differ in how strict the block is, how long it can run and what it costs, as the table above shows.</div></details>
          <details><summary>What is the best free nighttime app blocker?</summary><div>ScreenZen offers the broadest free third-party feature set in this comparison. Apple Screen Time is the best built-in option. Twilock is not free: new users need a subscription or an eligible trial, and eligible legacy users keep their existing access.</div></details>
          <details><summary>Which blocker is hardest to bypass?</summary><div>“Strict” means different things across apps and iOS versions. Review the exact exit, emergency, uninstall, and Screen Time permission behavior before committing. Our <a href="/best-strict-app-blockers-iphone/">strict blocker guide</a> compares those differences.</div></details>
          <details><summary>Can these apps block websites as well as apps?</summary><div>Opal, Jomo, ScreenZen, one sec, Freedom, and Apple Screen Time offer website controls in at least some configurations. Twilock is positioned around the apps or categories selected with Apple’s Screen Time picker.</div></details>
          <details><summary>Do I need to pay for a bedtime schedule?</summary><div>No. Apple Screen Time and ScreenZen provide free ways to schedule nighttime blocking. Twilock subscriptions apply to new users; eligible legacy users keep their existing access.</div></details>
        </div>
      </article>
      ${articleAside()}
    </div>`,
  schema: [articleSchema(nighttimeBlockersRoute, "The Best Nighttime App Blockers for iPhone", "A source-checked comparison of nighttime iPhone app blockers by schedule fit, strictness, pricing, and platform support."), breadcrumbSchema(nighttimeBlockersRoute, "Best nighttime app blockers")],
});

const strictBlockersRoute = "best-strict-app-blockers-iphone";
pages.push({
  route: strictBlockersRoute,
  title: "Best Strict App Blockers for iPhone in 2026",
  description: "Compare strict iPhone app blockers by edit protection, early exit, emergency access, uninstall protection, schedules, pricing, advantages, and drawbacks.",
  type: "article",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="shell">
        ${breadcrumbs("Best strict app blockers")}
        <span class="eyebrow">Strict blocking, explained</span>
        <h1>The best strict app blockers for iPhone</h1>
        <p class="page-deck">A strict label is not enough. Compare what happens when you try to edit the rule, leave early, delete the app, disable Screen Time access, or handle a genuine exception.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Twilock updated ${productCheckedDate}</span><span>12 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        ${disclosure()}
        <div class="direct-answer"><p><strong>Direct answer:</strong> Choose Twilock for strict Night and Morning blocks, Opal for a polished multi-rule system with a documented weekly Emergency Pass, Jomo for highly configurable strict sessions, one sec for strict blocks plus interventions, ScreenZen for free strict controls, and Freedom when cross-device locked sessions matter most.</p></div>

        <h2>What “strict” should mean</h2>
        <p>Strictness has several layers. A product can prevent an early exit but still let you edit a future schedule. It can protect a rule inside the app while leaving the Screen Time permission exposed in Settings. It can prevent uninstalling itself while still offering an emergency path.</p>
        <p>Before enabling any strict mode, check five things:</p>
        <ol><li>Can the active rule be edited or deleted?</li><li>Can the session end early?</li><li>What happens if you try to delete the blocker?</li><li>Can Screen Time permission be disabled?</li><li>What is the emergency or recovery path?</li></ol>

        <h2>Strict-mode comparison</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Strict iPhone app blockers comparison table">
          <table class="comparison-table">
            <caption>Behavior described by each product’s current official sources</caption>
            <thead><tr><th scope="col">App</th><th scope="col">Active-rule protection</th><th scope="col">Emergency path</th><th scope="col">Uninstall / permission protection</th><th scope="col">Plan</th></tr></thead>
            <tbody>
              <tr><th scope="row">Twilock</th><td>Strict Mode locks an active Night or Morning block</td><td>Timed early unlock chosen beforehand, or None; scheduled end still applies</td><td>Prevents deleting Twilock while a block is on; Screen Time access can be turned off in iOS</td><td>Included with access to the complete app</td></tr>
              <tr><th scope="row">Opal</th><td>Hard Mode can allow no unblocks or early exit</td><td>One Emergency Pass per week</td><td>Additional uninstall/Screen Time protections documented</td><td>Pro for No Unblocks</td></tr>
              <tr><th scope="row">Jomo</th><td>Strict Mode keeps you from disabling or editing rules</td><td>Emergency Mode, two uses per week</td><td>Screen Time passcode on iOS 26.4 or later; Shortcuts setup on iOS 18 or earlier</td><td>Plus</td></tr>
              <tr><th scope="row">one sec</th><td>Strict Blocks cannot be paused or left early</td><td>Review each block before starting</td><td>Official iOS 26.4 guide documents Screen Time permission lock</td><td>Pro</td></tr>
              <tr><th scope="row">ScreenZen</th><td>Strict blocks and lock mode protect common loopholes</td><td>Configurable lock/reset behavior</td><td>Official site says uninstall can be prevented</td><td>Free; paid items in the App Store</td></tr>
              <tr><th scope="row">Freedom</th><td>Locked Mode prevents quitting a session</td><td>Depends on session configuration and platform</td><td>Focused on session quitting rather than iOS-only uninstall claims</td><td>Premium</td></tr>
            </tbody>
          </table>
        </div>
        <p class="quiet">iOS capabilities and exact settings can change. Test a short block with essential apps excluded before committing to a long strict session.</p>

        <h2>1. Twilock: strict blocks around sleep</h2>
        ${productReview({name:"Twilock",bestFor:"strict Night and Morning blocks",summary:"Every Twilock Night and Morning block uses Strict Mode. Active settings are locked and Twilock cannot be deleted while the block is on. A timed early unlock can be configured beforehand, or turned off with None. A block ends at its scheduled time; turning off Screen Time access in iOS can end it. <a href=\"/help/strict-mode/\">How Twilock Strict Mode works</a>.",advantages:"Very clear use case, minimal schedule complexity, and active uninstall protection.",drawbacks:"Strict Mode covers only Night and Morning blocks, each capped at two hours, iPhone and iPad only, and new users need a subscription or eligible trial.",choose:"your main bypass happens at bedtime or on waking and you do not want a general-purpose rule engine."})}

        <h2>2. Opal — strictness inside a broad system</h2>
        ${productReview({name:"Opal",bestFor:"many strict rule types",summary:"Opal’s Pro Hard Mode can run with No Unblocks, preventing an early exit or edit. Its official help center documents one Emergency Pass each week, plus additional steps for uninstall and Screen Time protection.",advantages:"Clear emergency policy, flexible Schedules and Sessions, multiple rule types, Allow Only, and cross-platform support.",drawbacks:"Higher current web price, more setup, and some foolproof configurations require additional iOS settings.",choose:"you need strict rules for work, study, bedtime, app opens, and usage limits in one product."})}

        <h2>3. Jomo — strict rules with the most knobs</h2>
        ${productReview({name:"Jomo",bestFor:"custom strict sessions and unlocks",summary:"Jomo’s official features page says Strict Mode keeps you from disabling or editing your rules. Its help center documents an Emergency Mode limited to two uses per week and, for iOS 26.4 or later, a Screen Time passcode that keeps the Screen Time permission from being disabled.",advantages:"Many rule types and unlock actions, solid current annual price, iPhone and Mac support, and rich customization.",drawbacks:"The number of options takes more learning, and the strongest Settings protection may require extra setup outside Jomo.",choose:"you want to design your own strict system and care more about flexibility than minimalism."})}

        <h2>4. one sec — strict blocks plus opening interventions</h2>
        ${productReview({name:"one sec",bestFor:"strict sessions and app-opening friction",summary:"one sec Pro offers Strict Block Sessions and recurring blocks. Its current guide says a strict block cannot be paused or left before the time ends, and its iOS 26.4 documentation describes locking Screen Time permission with a code.",advantages:"Combines strict blocking with the app-opening intervention that made one sec distinctive; supports scheduled blocks and multiple platforms.",drawbacks:"Strict sessions and unlimited apps require Pro, and features differ by platform.",choose:"you want both hard blocks and a daily pause that interrupts automatic app opens."})}

        <h2>5. ScreenZen — best free strict option</h2>
        ${productReview({name:"ScreenZen",bestFor:"strict controls in a free app",summary:"ScreenZen’s site describes a lock mode that protects common loopholes and can prevent uninstalling, while the App Store listing documents strict blocks for time ranges, open counts, or Screen Time. The listing now also shows tips and paid Practice purchases.",advantages:"Free and donation-supported, highly configurable, and broad platform support.",drawbacks:"More configuration than a focused schedule and less concise public documentation about one universal emergency model.",choose:"you want the strongest free feature set and are comfortable tuning it yourself."})}

        <h2>6. Freedom — best for locked sessions across devices</h2>
        ${productReview({name:"Freedom",bestFor:"cross-device sessions",summary:"Freedom Premium adds scheduling, recurring sessions, longer sessions, and Locked Mode. One account can include iPhone, Android, Mac, Windows, and Chromebook in the same blocking system.",advantages:"Excellent platform coverage, cross-device sync, website and app blocking, and a lifetime plan.",drawbacks:"Its strict story is centered on not quitting a session, not a narrow iPhone bedtime commitment, and Premium is required for Locked Mode and recurring schedules.",choose:"the loophole is switching from your phone to a computer when a block starts."})}

        <h2>Choose by the loophole you actually use</h2>
        <div class="verdict-grid">
          <section class="verdict"><h3>Choose Twilock if…</h3><ul><li>You delete or edit the blocker during a bedtime block to get TikTok or Instagram back.</li><li>You only need Night and Morning.</li><li>You want a clear recovery path rather than a sprawling settings system.</li></ul></section>
          <section class="verdict"><h3>Choose an alternative if…</h3><ul><li>Opal: many strict rule types and a documented weekly pass.</li><li>Jomo: deep custom rules and unlocks.</li><li>one sec: strict blocks plus interventions.</li><li>ScreenZen: free strict controls.</li><li>Freedom: cross-device locked sessions.</li></ul></section>
        </div>

        <h2>Methodology</h2>
        <div class="methodology"><p>We reviewed official product pages and help documentation for active-rule editing, early exit, emergency access, uninstall or permission protection, schedule flexibility, platform support, and current pricing. We did not assign a universal “hardest to bypass” winner because iOS version, Screen Time configuration, Family Sharing, and each user’s chosen escape path materially change the result.</p></div>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="${appStoreUrl}">Twilock App Store listing</a></li>
          <li><a href="https://help.opalapp.com/article/how-to-use-schedules">Opal Schedules and Hard Mode</a> and <a href="https://help.opalapp.com/article/how-do-i-make-opal-foolproof">foolproof setup</a></li>
          <li><a href="https://jomo.so/features">Jomo features</a> and <a href="https://help.jomo.so/en/article/how-to-block-iphone-settings-while-in-strict-mode-crydu3">Jomo Settings protection guide</a></li>
          <li><a href="https://tutorials.one-sec.app/en/articles/3035522">one sec recurring blocks</a> and <a href="https://one-sec.app/ko/blog/lock-screen-time-permission/">Screen Time permission lock</a></li>
          <li><a href="https://screenzen.co/">ScreenZen official site</a></li>
          <li><a href="https://freedom.to/premium">Freedom Premium and Locked Mode</a></li>
        </ul>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Can an iPhone app blocker be impossible to bypass?</summary><div>No honest comparison should promise that in every setup. iOS permissions, device version, passcodes, Family Sharing, emergency paths, and physical access all matter. Aim for enough friction to interrupt your own common bypass.</div></details>
          <details><summary>What is the best free strict app blocker?</summary><div>ScreenZen offers the clearest free strict-blocking feature set in this group. Apple Screen Time with a passcode can also be effective, especially when another trusted person controls the code.</div></details>
          <details><summary>Should strict mode have an emergency exit?</summary><div>That is a personal trade-off. A recovery path reduces the risk of being locked out of something genuinely needed; a faster exit also becomes a loophole. Read the exact behavior and test a short block first.</div></details>
          <details><summary>Can a strict blocker stop me deleting it?</summary><div>Some products document uninstall protection in certain modes or iOS configurations. Twilock specifically says Strict Mode stops deletion mid-session. ScreenZen, Opal, Jomo, and one sec document additional protection paths with varying setup.</div></details>
        </div>
      </article>
      ${articleAside()}
    </div>`,
  schema: [articleSchema(strictBlockersRoute, "The Best Strict App Blockers for iPhone", "A source-checked comparison of strict iPhone app blockers by early exit, emergency access, uninstall protection, and price."), breadcrumbSchema(strictBlockersRoute, "Best strict app blockers")],
});

const screenTimeAppsRoute = "best-screen-time-apps-iphone";
pages.push({
  route: screenTimeAppsRoute,
  title: "Best Screen Time Apps for iPhone in 2026",
  description: "Compare the best iPhone screen-time apps for bedtime blocking, free limits, strict mode, app-opening friction, cross-device focus, and family controls.",
  type: "article",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="shell">
        ${breadcrumbs("Best screen time apps")}
        <span class="eyebrow">Broader iPhone roundup</span>
        <h1>The best screen-time apps for iPhone depend on what breaks your plan</h1>
        <p class="page-deck">Some people need a bedtime boundary. Others need a pause before opening an app, a hard work session, a free flexible limit, or parental controls. Match the tool to the failure mode.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Twilock updated ${productCheckedDate}</span><span>13 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        ${disclosure()}
        <div class="direct-answer"><p><strong>Direct answer:</strong> Start with Apple Screen Time if your needs are basic. Choose ScreenZen for a free third-party system, Twilock for the hours around sleep, one sec for app-opening friction, Opal for polished all-day automation, Jomo for customization, and Freedom for cross-device blocking.</p></div>

        <h2>Best iPhone screen-time apps by job</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Best iPhone screen time apps table">
          <table class="comparison-table">
            <caption>Twilock checked ${productCheckedDate}; competitors last reviewed ${checkedDate}</caption>
            <thead><tr><th scope="col">App</th><th scope="col">Best use</th><th scope="col">Free option</th><th scope="col">Strict control</th><th scope="col">Platforms</th></tr></thead>
            <tbody>
              <tr><th scope="row">Apple Screen Time</th><td>Built-in limits and family controls</td><td class="yes">Included</td><td>Passcode / family organizer</td><td>Apple devices</td></tr>
              <tr><th scope="row">ScreenZen</th><td>Free customization</td><td class="yes">Free according to its site; paid items in the App Store</td><td>Strict blocks and lock mode</td><td>iOS, macOS, Windows, Android</td></tr>
              <tr><th scope="row">Twilock</th><td>Night and Morning blocks</td><td>Existing access for eligible legacy users</td><td>Strict Mode in every Night and Morning block</td><td>iPhone, iPad</td></tr>
              <tr><th scope="row">one sec</th><td>Pause before opening apps</td><td>One app</td><td>Strict Block on Pro</td><td>iOS, Android, browser, Mac</td></tr>
              <tr><th scope="row">Opal</th><td>All-day rules and polish</td><td>Limited free plan</td><td>Hard Mode on Pro</td><td>iPhone, Mac, Android</td></tr>
              <tr><th scope="row">Jomo</th><td>Flexible rule and unlock design</td><td>Limited free plan</td><td>Strict Mode on Plus</td><td>iPhone, iPad, Mac</td></tr>
              <tr><th scope="row">Freedom</th><td>Cross-device focus sessions</td><td>Start Now sessions</td><td>Locked Mode on Premium</td><td>iOS, Android, Mac, Windows, Chromebook</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Apple Screen Time — best built-in choice</h2>
        ${productReview({name:"Apple Screen Time",bestFor:"basic limits and family management",summary:"Screen Time includes Downtime, App Limits, Always Allowed, reports, Communication Limits, and Family Sharing controls. On iOS 27, Apple’s guide sets the times with Screen Time Schedules and the daily amounts with Time Allowances.",advantages:"Already installed, free, integrated with iOS, and well suited to a parent or family organizer managing a child’s limits.",drawbacks:"A self-managed adult can often override or change the settings, and the experience is a system settings panel rather than a motivating routine.",choose:"you need straightforward limits, want to test the idea, or are using Family Sharing."})}

        <h2>ScreenZen — best free third-party app</h2>
        ${productReview({name:"ScreenZen",bestFor:"people who want many controls in a free app",summary:"ScreenZen provides delays, limits, scheduled blocks, strict blocks, website blocking, streaks, and tracking while remaining donation-supported. Its App Store listing now also shows tips and paid Practice purchases.",advantages:"Very broad free feature set, good platform coverage, and many ways to tune friction.",drawbacks:"The many options require more setup, and the product is less opinionated about one specific routine.",choose:"price matters and you are willing to experiment with settings."})}

        <h2>Twilock — best for night and morning</h2>
        ${productReview({name:"Twilock",bestFor:"bedtime and wake-up scrolling",summary:"Twilock blocks the apps you choose, such as TikTok and Instagram, in its included Night and Morning blocks. Strict Mode, also included, gives the earlier schedule more weight when an active session begins.",advantages:"Focused scope, fast setup, strong privacy for Screen Time data, and included streak and social features.",drawbacks:"iPhone and iPad only, two hour caps on Night and Morning blocks, and not intended for all day schedules.",choose:"your screen-time problem is concentrated around sleep and you want the smallest system that addresses it."})}

        <h2>one sec — best for automatic app opens</h2>
        ${productReview({name:"one sec",bestFor:"interrupting the tap-open-scroll loop",summary:"one sec places an intervention before selected apps open. Pro expands beyond one app and adds scheduling, block sessions, strict blocks, tracking, and more intervention types.",advantages:"Distinct behavior-change mechanism, usable free test on one app, and a growing set of blockers and platform integrations.",drawbacks:"The free plan is narrow, and feature availability differs by platform.",choose:"you often notice the problem at the moment of opening an app rather than at a predictable time."})}

        <h2>Opal — best polished all-day system</h2>
        ${productReview({name:"Opal",bestFor:"a comprehensive attention system",summary:"Opal offers multiple rule types, flexible schedules, focus timers, Allow Only, scores, history, and cross-platform support.",advantages:"Polished product, many rule types, strong progress layer, and support across phone and computer.",drawbacks:"Higher current Pro pricing and more system than a narrow limit or bedtime routine needs.",choose:"you want one broad product for work sessions, app limits, scheduled rules, and progress."})}

        <h2>Jomo — best for designing your own rules</h2>
        ${productReview({name:"Jomo",bestFor:"highly customized blocking",summary:"Jomo combines sessions, actions, limits, Screen Time budgets, reports, app groups, Strict Mode, and many unlock conditions.",advantages:"Excellent flexibility, comparatively low annual Plus price, and support across Apple devices.",drawbacks:"More concepts to learn and tune; several advanced capabilities are paid.",choose:"you want the blocker to adapt to many situations and enjoy configuring the details."})}

        <h2>Freedom — best cross-device blocker</h2>
        ${productReview({name:"Freedom",bestFor:"blocking across phone, computer, and browser",summary:"Freedom can sync a session across multiple device types. Premium adds schedules, recurring sessions, Locked Mode, and longer sessions.",advantages:"Widest platform coverage in this group, cross-device sessions, app and website blocking, and a one-time purchase option.",drawbacks:"Less focused on iPhone-specific habit design; recurring schedules and Locked Mode require Premium.",choose:"moving to another screen is your usual escape from a phone block."})}

        <h2>How to make the choice in two minutes</h2>
        <ol><li><strong>Name the moment:</strong> bedtime, opening an app, work, all day, or across devices.</li><li><strong>Name the loophole:</strong> ignore, edit, delete, disable permission, or switch devices.</li><li><strong>Choose the smallest tool that closes that loophole.</strong></li><li><strong>Run a short test before turning on the strictest mode.</strong></li></ol>
        <div class="callout"><p>A long feature list is not automatically better. Every extra control is another decision to configure and maintain. The best screen-time app is the one you will still understand when you are tired.</p></div>

        <h2>Methodology</h2>
        <div class="methodology"><p>We reviewed current official product pages, pricing, App Store information, and help documentation. We compared the job each app is designed to do, free-tier usefulness, schedule types, strict controls, platform coverage, and current price. We did not use vendor-reported time-saved statistics, testimonials, or raw rating counts to select these use-case winners.</p></div>

        <h2>Sources</h2>
        <ul class="source-list"><li><a href="https://support.apple.com/en-us/108806">Apple Screen Time</a></li><li><a href="https://screenzen.co/">ScreenZen</a></li><li><a href="${appStoreUrl}">Twilock App Store listing</a></li><li><a href="https://tutorials.one-sec.app/en/articles/3036418">one sec Pro comparison</a></li><li><a href="https://opalapp.com/pricing">Opal pricing</a> and <a href="https://help.opalapp.com/">help center</a></li><li><a href="https://jomo.so/pricing">Jomo pricing</a> and <a href="https://jomo.so/features">features</a></li><li><a href="https://freedom.to/premium">Freedom Premium</a></li></ul>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>What is the best screen-time app for iPhone?</summary><div>For basic limits, start with Apple Screen Time. For a focused bedtime use case, choose Twilock. For free customization, ScreenZen. For broad premium automation, Opal or Jomo. For opening friction, one sec. For multiple devices, Freedom.</div></details>
          <details><summary>Are third-party screen-time apps safe?</summary><div>Review the developer, privacy policy, App Store privacy label, and requested permissions. iOS screen-time blockers use Apple’s frameworks, but their account, analytics, and support data practices can differ.</div></details>
          <details><summary>Can these apps see which apps I use?</summary><div>Apple’s Screen Time frameworks use privacy-preserving selection and activity APIs, but each product’s broader data practices differ. Twilock states that selected apps and raw app-usage data stay on device.</div></details>
          <details><summary>Is a paid screen-time app worth it?</summary><div>Pay when a specific paid feature closes your real loophole: strict mode, more schedules, cross-device sync, unlimited apps, or deeper controls. A free tool is enough if it reliably changes the behavior you care about.</div></details>
        </div>
      </article>
      ${articleAside()}
    </div>`,
  schema: [articleSchema(screenTimeAppsRoute, "The Best Screen Time Apps for iPhone", "A source-checked roundup of iPhone screen-time apps by job, free tier, strictness, platforms, and price."), breadcrumbSchema(screenTimeAppsRoute, "Best screen time apps")],
});

const helpDate = "December 20, 2026";
const helpIsoDate = "2026-12-20";
const strictHelpRoute = "help/strict-mode";
pages.push({
  route: strictHelpRoute,
  title: "Can You Turn Off a Twilock Block Early? How Strict Mode Works",
  description: "Every Twilock Night and Morning block uses Strict Mode. What it locks, the three early unlock settings, and what can still end a block.",
  type: "article",
  lastmod: helpIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Strict Mode help")}
        <span class="eyebrow">Twilock help</span>
        <h1>Can you turn off a Twilock block early?</h1>
        <p class="page-deck">Not on impulse. Every Night and Morning block uses Strict Mode, so it stays on until its scheduled end unless you chose an early unlock before it started.</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Updated ${helpDate}</span><span>3 minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> No, not in the moment. Once a Night or Morning block starts, Strict Mode keeps the apps you chose closed until the block ends. While it is on you cannot change the block, delete apps (Twilock included), or change the iPhone clock. The only early exit is the early unlock you set beforehand: a 10 minute wait, a 30 minute wait, or No early unlock, which makes the block run to its end. Turning off Screen Time access for Twilock in iPhone Settings can also end a block.</p></div>

        <h2>What Strict Mode locks while a block is on</h2>
        <ul>
          <li>The apps and categories you chose stay closed.</li>
          <li>The block’s start time, length, and app list cannot be changed.</li>
          <li>Deleting apps is locked, so deleting Twilock is not a way out of the block.</li>
          <li>Changing the iPhone clock is locked, so moving the time forward does not end the block.</li>
          <li>Deleting your Twilock account waits until the block ends.</li>
        </ul>

        <h2>The three early unlock settings</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Twilock early unlock settings">
          <table class="comparison-table">
            <caption>Choose one before a block starts</caption>
            <thead><tr><th scope="col">Setting</th><th scope="col">What happens if you try to end a block early</th></tr></thead>
            <tbody>
              <tr><th scope="row">10 minutes</th><td>You wait 10 minutes, then that one block ends. Later blocks stay Strict.</td></tr>
              <tr><th scope="row">30 minutes</th><td>You wait 30 minutes, then that one block ends. If the block is shorter than the wait, it simply runs to its end.</td></tr>
              <tr><th scope="row">No early unlock</th><td>The block runs to its end.</td></tr>
            </tbody>
          </table>
        </div>
        <p>The early unlock setting can only be changed when no Strict block is on, so it cannot be loosened in the middle of a late night scroll.</p>

        <h2>How to change plans without breaking the rule</h2>
        <p>Plans change. Skip a block or push it back from Home before it starts. Twilock keeps a block on at least five days in every seven, so up to two days a week can be off.</p>

        <h2>What can still end a block</h2>
        <p>iOS lets you turn off Screen Time access for any app in Settings, and doing that can end a Twilock block. Twilock does not claim to be impossible to bypass. If that is your weak point, ask someone you trust to set a Screen Time passcode, as described in our guide to <a href="/make-iphone-screen-time-harder-to-bypass/">making Screen Time harder to bypass</a>.</p>
        <div class="callout"><p>Leave calls, messages, maps, and anything you may need for safety off the block list. Twilock is not an emergency tool.</p></div>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Does Strict Mode cost extra?</summary><div>No. Every Night and Morning block uses Strict Mode, and it is included with access to the app.</div></details>
          <details><summary>Can I make a block impossible to end early?</summary><div>Choose No early unlock before the block starts. The block then runs to its scheduled end. Turning off Screen Time access in iPhone Settings can still end it.</div></details>
          <details><summary>Does ending one block early turn off the rest?</summary><div>No. Early unlock ends that one block. Later blocks stay Strict.</div></details>
          <details><summary>How long can a block last?</summary><div>Night and Morning blocks last up to two hours each. An optional Focus block for work or study lasts up to four hours.</div></details>
        </div>
        <p class="help-more"><a href="/help/">All Twilock help</a></p>
      </article>
      ${articleAside("Every Night and Morning block uses Strict Mode, so it stays on until the time is up.")}
    </div>`,
  schema: [articleSchema(strictHelpRoute, "Can You Turn Off a Twilock Block Early?", "How Twilock Strict Mode works: what it locks, the three early unlock settings, and what can still end a block.", helpIsoDate, helpIsoDate), breadcrumbSchema(strictHelpRoute, "Strict Mode help")],
});

const helpArticle = ({ route, title, description, label, h1, deck, minutes, answer, body, aside, schemaHeadline, schemaDescription }) => ({
  route,
  title,
  description,
  type: "article",
  lastmod: helpIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs(label)}
        <span class="eyebrow">Twilock help</span>
        <h1>${h1}</h1>
        <p class="page-deck">${deck}</p>
        <div class="page-meta"><span>By Hussain Taheri</span><span>Updated ${helpDate}</span><span>${minutes} minute read</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Direct answer:</strong> ${answer}</p></div>
        ${body}
        <p class="help-more"><a href="/help/">All Twilock help</a></p>
      </article>
      ${articleAside(aside)}
    </div>`,
  schema: [articleSchema(route, schemaHeadline, schemaDescription, helpIsoDate, helpIsoDate), breadcrumbSchema(route, label)],
});

const vsScreenTimeHelpRoute = "help/twilock-vs-screen-time";
pages.push(helpArticle({
  route: vsScreenTimeHelpRoute,
  title: "Twilock vs iPhone Screen Time: What Is Different",
  description: "Apple Screen Time is free and broad. Twilock adds Night and Morning blocks with Strict Mode that stay on until they end. A side by side comparison.",
  label: "Twilock vs Screen Time",
  h1: "How is Twilock different from iPhone Screen Time?",
  deck: "Screen Time is a free, broad toolkit. Twilock is one narrow job done strictly: blocking the apps you choose before sleep and after waking.",
  minutes: 3,
  answer: "Apple Screen Time is free and built into iOS. It sets daily limits and schedules for apps and websites, but limits are easy to extend in the moment unless someone else holds a Screen Time passcode. Twilock uses Apple’s Screen Time controls and adds Night and Morning blocks with Strict Mode: once a block starts it stays on until it ends, deleting apps and changing the clock are locked, and the only early exit is a wait you chose beforehand. Use Screen Time for all day limits and websites. Use Twilock for the hours around sleep.",
  body: `
        <h2>Side by side</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Apple Screen Time compared with Twilock">
          <table class="comparison-table">
            <caption>Apple Screen Time and Twilock</caption>
            <thead><tr><th scope="col"></th><th scope="col">Apple Screen Time</th><th scope="col">Twilock</th></tr></thead>
            <tbody>
              <tr><th scope="row">Price</th><td>Free, built into iOS</td><td>Free to download; new users need a subscription or eligible trial</td></tr>
              <tr><th scope="row">Main job</th><td>Daily limits, schedules, reports, family controls</td><td>Night and Morning blocks for the apps you choose</td></tr>
              <tr><th scope="row">Going past a limit</th><td>Easy to extend unless a passcode someone else holds is set</td><td>Strict Mode keeps the block on until it ends</td></tr>
              <tr><th scope="row">Early exit</th><td>Your passcode, if you set it yourself</td><td>A 10 or 30 minute wait you choose beforehand, or no early unlock</td></tr>
              <tr><th scope="row">Deleting apps during a block</th><td>Allowed unless restricted in Content and Privacy Restrictions</td><td>Locked while a block is on</td></tr>
              <tr><th scope="row">Websites</th><td>Yes</td><td>No</td></tr>
              <tr><th scope="row">Block length</th><td>All day if you want</td><td>Night and Morning up to two hours each; optional Focus up to four</td></tr>
              <tr><th scope="row">Devices</th><td>iPhone, iPad, Mac</td><td>iPhone and iPad</td></tr>
            </tbody>
          </table>
        </div>

        <h2>When Screen Time is enough</h2>
        <p>If you mostly need a daily allowance, website limits, or controls for a child’s device, start with Screen Time. On iOS 27 that means Screen Time Schedule with Time Allowances; on iOS 26 it means App Limits and Downtime with Block at Downtime turned on. Ask someone you trust to set the Screen Time passcode so you cannot change it yourself.</p>

        <h2>When Twilock helps</h2>
        <p>If the problem is the scroll in bed or the first hour after waking, and you keep tapping past your own limits, Twilock gives that time one strict rule. Read <a href="/help/strict-mode/">how Strict Mode works</a> to see exactly what it locks and what can still end a block.</p>

        <h2>Sources</h2>
        <ul class="source-list">
          <li><a href="https://support.apple.com/guide/iphone/set-schedules-and-time-allowances-iphb0c7313c9/ios">Apple guide to Screen Time schedules and time allowances</a>.</li>
          <li><a href="https://support.apple.com/guide/iphone/create-manage-track-a-screen-time-passcode-iph272b4c4bd/ios">Apple guide to the Screen Time passcode</a>.</li>
        </ul>`,
  aside: "Twilock uses Apple’s Screen Time controls and adds strict Night and Morning blocks on top.",
  schemaHeadline: "How Is Twilock Different From iPhone Screen Time?",
  schemaDescription: "A side by side comparison of Apple Screen Time and Twilock: price, limits, early exit, deleting apps, websites, block length, and devices.",
}));

const nightBlockHelpRoute = "help/block-apps-every-night";
pages.push(helpArticle({
  route: nightBlockHelpRoute,
  title: "How to Block Apps at the Same Time Every Night With Twilock",
  description: "Set a Twilock Night block to lock TikTok, Instagram, or any app you choose at the same time every night, for 15 minutes to two hours.",
  label: "Block apps every night",
  h1: "How do I block apps at the same time every night?",
  deck: "Set one Night block. Twilock then locks the apps you choose at that time on the days you pick, with Strict Mode, until the block ends.",
  minutes: 3,
  answer: "In Twilock, open Settings, go to Your blocks, and set the Night block: choose a start time, a length from 15 minutes to two hours, and the days. Then choose the apps to block, for example TikTok and Instagram. Make sure Screen Time access for Twilock is on, because no apps are blocked until it is. From then on the block starts by itself at that time and stays on until it ends.",
  body: `
        <h2>Set it up</h2>
        <ol>
          <li>Open <strong>Twilock</strong> and choose the <strong>Settings</strong> tab.</li>
          <li>Under <strong>Your blocks</strong>, open the <strong>Night block</strong> and choose <strong>Set schedule</strong> or <strong>Edit schedule</strong>.</li>
          <li>Set <strong>Starts</strong>, then <strong>Length</strong>: anything from 15 minutes to two hours.</li>
          <li>Set <strong>Days</strong>: every day, weekdays, weekends, custom days, or different times by day.</li>
          <li>Choose <strong>Choose apps</strong> and pick the apps or whole categories to block, such as TikTok, Instagram, YouTube, or Social.</li>
          <li>If Twilock shows <strong>Screen Time access is off</strong>, choose <strong>Open Settings</strong> and turn it on. No apps are blocked until it is on.</li>
        </ol>
        <div class="callout"><p>Leave calls, messages, maps, alarms, and anything you may need for safety off the list.</p></div>

        <h2>What happens at night</h2>
        <p>You get a reminder 15 minutes before the block starts if reminders are on. When the block starts, the apps you chose show a block screen instead of the feed. Every Night block uses Strict Mode, so it stays on until it ends unless you chose an early unlock before it started. See <a href="/help/strict-mode/">how Strict Mode works</a>.</p>

        <h2>Changing plans</h2>
        <p>Skip a block or push it back from Home before it starts. Twilock keeps a block on at least five days in every seven. The Night and Morning blocks cannot overlap.</p>

        <h2>Frequently asked questions</h2>
        <div class="faq-list">
          <details><summary>Can I block only TikTok and Instagram?</summary><div>Yes. Choose just those two apps. Everything else stays open.</div></details>
          <details><summary>Can weekends have a later time?</summary><div>Yes. Choose different times by day, or set weekdays and weekends separately.</div></details>
          <details><summary>Can a Night block last all night?</summary><div>No. A Night block lasts up to two hours, which covers the time most bedtime scrolling happens.</div></details>
        </div>`,
  aside: "Pick your apps and a time once. The Night block starts by itself every night.",
  schemaHeadline: "How to Block Apps at the Same Time Every Night With Twilock",
  schemaDescription: "Step by step setup for a Twilock Night block: start time, length, days, apps, and Screen Time access.",
}));

const morningBlockHelpRoute = "help/morning-block";
pages.push(helpArticle({
  route: morningBlockHelpRoute,
  title: "How the Twilock Morning Block Stops First Thing Phone Checking",
  description: "The Twilock Morning block locks the apps you choose for 15 minutes to two hours after you wake, with Strict Mode, so the feed waits.",
  label: "Morning block",
  h1: "How does the Morning block stop phone checking after waking?",
  deck: "The Morning block keeps the apps that pull you in closed for the first part of your day, so the feed waits until you are ready.",
  minutes: 2,
  answer: "The Twilock Morning block locks the apps you choose at a time you set each morning, for 15 minutes to two hours. Like every Night block it uses Strict Mode, so it stays on until it ends unless you chose an early unlock beforehand. Set it in Settings under Your blocks, pick the apps, and leave your alarm, calls, and messages open.",
  body: `
        <h2>Set it up</h2>
        <ol>
          <li>Open <strong>Twilock</strong>, choose <strong>Settings</strong>, and open the <strong>Morning block</strong> under <strong>Your blocks</strong>.</li>
          <li>Set the start time to when you usually wake, and a length from 15 minutes to two hours.</li>
          <li>Choose the days, then <strong>Choose apps</strong>: the feeds, news, or email you tend to open in bed.</li>
          <li>Keep your alarm, calls, messages, and anything you need for safety off the list.</li>
        </ol>

        <h2>Good to know</h2>
        <ul>
          <li>The Morning block cannot overlap the Night block. If it does, move one or make it shorter.</li>
          <li>Skip it or push it back from Home before it starts, for example on a travel day.</li>
          <li>Early unlock works the same way as at night: a 10 or 30 minute wait, or none. See <a href="/help/strict-mode/">how Strict Mode works</a>.</li>
        </ul>
        <p>For the habits around it, such as charging the phone away from the bed, read our guide to <a href="/stop-checking-phone-first-thing-morning/">stop checking your phone first thing in the morning</a>.</p>`,
  aside: "The Morning block keeps the feed closed until your day has started.",
  schemaHeadline: "How the Twilock Morning Block Works",
  schemaDescription: "What the Twilock Morning block locks, how long it lasts, and how to set it up.",
}));

const priceHelpRoute = "help/is-twilock-free";
pages.push(helpArticle({
  route: priceHelpRoute,
  title: "Is Twilock Free? Plans, Trials, and What Is Included",
  description: "Twilock is free to download. New users need a subscription or an eligible trial for full access. What is included and how to manage it.",
  label: "Is Twilock free",
  h1: "Is Twilock free?",
  deck: "Twilock is free to download. Full access needs a subscription, and some new users can start with a trial.",
  minutes: 2,
  answer: "Twilock is free to download from the App Store, but new users need a subscription for full access. Some new users qualify for a trial on the annual plan; whether you do is shown before you buy. Plans and prices appear in the app in your own currency, along with the billing period and renewal price. Strict Mode is included, not an extra. Eligible legacy users keep their existing access.",
  body: `
        <h2>What a subscription includes</h2>
        <ul>
          <li>Night and Morning blocks, each with Strict Mode.</li>
          <li>An optional Focus block for work or study, up to four hours.</li>
          <li>Progress and streaks in Insights.</li>
          <li>Use on iPhone and iPad.</li>
        </ul>

        <h2>Managing a subscription</h2>
        <ul>
          <li>Apple manages billing. To change or cancel, open iPhone Settings, tap your name, then <strong>Subscriptions</strong>, and choose Twilock.</li>
          <li>To recover a purchase on a new device, open the Twilock paywall with the same Apple Account and choose <strong>Restore Purchases</strong>.</li>
          <li>Deleting your Twilock account does not cancel an Apple subscription.</li>
        </ul>
        <p>More answers are on the <a href="/support/">support page</a>.</p>`,
  aside: "Free to download, with plans, prices, and any trial you qualify for shown in the app before you buy.",
  schemaHeadline: "Is Twilock Free?",
  schemaDescription: "Twilock pricing basics: free download, subscription for full access, eligible trials, what is included, and how to manage a subscription.",
}));

const limitsHelpRoute = "help/what-twilock-does-not-do";
pages.push(helpArticle({
  route: limitsHelpRoute,
  title: "What Twilock Does Not Do: Limits Worth Knowing First",
  description: "Twilock blocks apps around sleep. It does not block websites, run all day, work on Android or Mac, or act as parental control.",
  label: "What Twilock does not do",
  h1: "What Twilock does not do",
  deck: "Twilock does one job. Here is what it leaves out, so you can choose the right tool before you start.",
  minutes: 2,
  answer: "Twilock blocks the apps you choose before sleep and after waking. It does not block websites, it does not run all day (Night and Morning blocks last up to two hours each and the optional Focus block up to four), it works only on iPhone and iPad, and it is not parental control or an emergency tool. Turning off Screen Time access in iPhone Settings can end a block, so Twilock does not claim to be impossible to bypass.",
  body: `
        <h2>The limits</h2>
        <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="What Twilock does not do">
          <table class="comparison-table">
            <caption>What to use instead</caption>
            <thead><tr><th scope="col">Twilock does not</th><th scope="col">What to use instead</th></tr></thead>
            <tbody>
              <tr><th scope="row">Block websites</th><td>Apple Screen Time website limits</td></tr>
              <tr><th scope="row">Block apps all day</th><td>Screen Time limits or a general blocker</td></tr>
              <tr><th scope="row">Run on Android or Mac</th><td>A cross platform blocker</td></tr>
              <tr><th scope="row">Control a child’s device</th><td>Apple Family Sharing and Screen Time</td></tr>
              <tr><th scope="row">Stop you turning off Screen Time access</th><td>A Screen Time passcode held by someone you trust</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Before relying on a block</h2>
        <ul>
          <li>Screen Time access for Twilock must be on. No apps are blocked until it is.</li>
          <li>Leave calls, messages, maps, alarms, and safety tools off the block list.</li>
          <li>Try one short block while you are awake to see exactly how it behaves.</li>
        </ul>
        <p>If those limits fit, see <a href="/help/block-apps-every-night/">how to block apps every night</a>. If they do not, our comparison of <a href="/best-strict-app-blockers-iphone/">strict app blockers for iPhone</a> covers broader tools.</p>`,
  aside: "Built for one job: the apps that keep you up at night and pull you in at dawn.",
  schemaHeadline: "What Twilock Does Not Do",
  schemaDescription: "Twilock's limits: no website blocking, no all day blocks, iPhone and iPad only, not parental control, and what can end a block.",
}));

const helpHubLinks = [
  ["/help/strict-mode/", "Can you turn off a Twilock block early?", "What Strict Mode locks, the early unlock settings, and what can still end a block."],
  ["/help/twilock-vs-screen-time/", "How is Twilock different from iPhone Screen Time?", "A side by side comparison of price, limits, early exit, and devices."],
  ["/help/block-apps-every-night/", "How do I block apps at the same time every night?", "Set up a Night block for TikTok, Instagram, or any app you choose."],
  ["/help/morning-block/", "How does the Morning block stop phone checking after waking?", "Keep the feed closed for the first part of your day."],
  ["/help/is-twilock-free/", "Is Twilock free?", "Downloads, subscriptions, trials, and managing a plan."],
  ["/help/what-twilock-does-not-do/", "What Twilock does not do", "Limits worth knowing before you start."],
];
pages.push({
  route: "help",
  title: "Twilock Help: Strict Mode, Night and Morning Blocks, Pricing",
  description: "Short answers about how Twilock works: Strict Mode, early unlock, Night and Morning blocks, pricing, and what Twilock does not do.",
  lastmod: helpIsoDate,
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Help")}
        <span class="eyebrow">Twilock help</span>
        <h1>Twilock help</h1>
        <p class="page-deck">Short, exact answers about how Twilock works. For purchases, account deletion, or a bug, see <a href="/support/">Support</a>.</p>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <ul class="help-list">
          ${helpHubLinks.map(([href, label, summary]) => `<li><a href="${href}"><strong>${label}</strong></a><br>${summary}</li>`).join("\n          ")}
        </ul>
      </article>
      ${articleAside()}
    </div>`,
  schema: [breadcrumbSchema("help", "Help")],
});

pages.push({
  route: "about",
  title: "About Twilock and Founder Hussain Taheri",
  description: "Why Hussain Taheri built Twilock as a focused iPhone blocker for nighttime and morning scrolling instead of another oversized productivity platform.",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("About")}
        <span class="eyebrow">Founder story</span>
        <h1>A smaller answer to a very specific problem.</h1>
        <p class="page-deck">Twilock exists because the hours around sleep do not need another dashboard. They need one clear boundary that still makes sense when you are tired.</p>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <div class="direct-answer"><p><strong>Twilock is built by Hussain Taheri</strong>, a University of Florida computer science student who wanted a screen-time blocker focused on the moments when his own rules were easiest to renegotiate.</p></div>
        <h2>Why night and morning?</h2>
        <p>General productivity apps tend to grow toward more rules, more modes, and more analytics. Those tools can be useful, but they also ask you to design a whole system.</p>
        <p>Twilock begins with a narrower observation: for many people, unwanted scrolling is not evenly distributed across the day. It clusters before sleep, when “one minute” expands, and after waking, when the first app sets the tone for the next hour.</p>
        <p>That led to two named blocks, each capped at two hours, and a product that gets out of the way outside them.</p>

        <h2>Why Strict Mode?</h2>
        <p>A block is not very useful if the same tired version of you who wants to scroll can remove it in seconds. Every Night and Morning block uses Strict Mode to give more weight to the decision made earlier. Choose a timed early unlock before a block starts, or None to turn that option off; every block still has a scheduled end.</p>
        <p>The goal is not punishment. It is commitment: a little distance between impulse and action, applied only where you asked for it.</p>

        <h2>What Twilock values</h2>
        <div class="difference-grid">
          <article class="difference-item"><span class="difference-index">01</span><div><h3>Focus over feature count</h3><p>Twilock is not trying to become a task manager, calendar, timer, and wellness platform at once.</p></div></article>
          <article class="difference-item"><span class="difference-index">02</span><div><h3>Privacy in the core loop</h3><p>Your selected apps and raw Screen Time usage stay on your device.</p></div></article>
          <article class="difference-item"><span class="difference-index">03</span><div><h3>Honest trade-offs</h3><p>A two-hour cap and iPhone-only scope are constraints, not hidden weaknesses. Broader blockers fit broader needs.</p></div></article>
          <article class="difference-item"><span class="difference-index">04</span><div><h3>Calm commitment</h3><p>The product should hold a choice in place without shaming the person who needed help keeping it.</p></div></article>
        </div>

        <h2>Built in Gainesville, used wherever the night scroll begins</h2>
        <p>Hussain studies computer science at the University of Florida and builds Twilock independently. Product questions, bug reports, and honest feedback are welcome at <a href="mailto:support@twilock.com">support@twilock.com</a>.</p>
        <div class="callout"><p>If Twilock is too narrow for your needs, our comparison guides say so. The point is to help you choose a boundary you can live with—not to turn every screen-time problem into a Twilock-shaped one.</p></div>
      </article>
      ${articleAside("Twilock is an independent app for iPhone and iPad built around one clear job: blocking distracting apps before sleep and after waking.")}
    </div>`,
  schema: [breadcrumbSchema("about", "About"), { "@type": "AboutPage", name: "About Twilock", url: `${siteUrl}/about/`, mainEntity: { "@type": "Person", name: "Hussain Taheri", affiliation: { "@type": "CollegeOrUniversity", name: "University of Florida" } } }],
});

pages.push({
  route: "support",
  title: "Twilock Support — Help, Purchases, and Account Deletion",
  description: "Get accurate Twilock support for Screen Time access, app blocks, subscriptions, purchase restoration, account deletion, privacy, and bug reports.",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Support")}
        <span class="eyebrow">Twilock support</span>
        <h1>Help when a block or schedule does not behave as expected.</h1>
        <p class="page-deck">Email <a href="mailto:support@twilock.com">support@twilock.com</a> for help, bug reports, or feedback. We aim to reply within a few days.</p>
      </div>
    </header>
    <div class="reading-shell">
      <div class="support-grid">
        <section class="support-card"><h2>How Twilock works</h2><p>Short answers about Strict Mode, early unlock, Night and Morning blocks, and pricing are in <a href="/help/">Twilock help</a>.</p></section>
        <section class="support-card"><h2>Screen Time access</h2><p>Open iPhone Settings → Screen Time and confirm Twilock has access. Then check that your chosen apps are still selected and that the current time is inside a scheduled block.</p></section>
        <section class="support-card"><h2>Cancel or change your subscription</h2><p>Apple manages subscriptions. Open iPhone Settings → your name → Subscriptions, choose Twilock, and update or cancel the plan there.</p></section>
        <section class="support-card"><h2>Restore a purchase</h2><p>Open Twilock’s paywall on the device using the same Apple Account and choose Restore Purchases.</p></section>
        <section class="support-card"><h2>Delete your account</h2><p>Open Twilock → Settings → Delete Account. This permanently removes your profile, synced progress, and friend connections from Twilock’s servers.</p></section>
      </div>
      <section class="section-tight">
        <div class="article-body">
          <h2>Before emailing support</h2>
          <p>Include what you were doing, what you expected, and what happened instead. If safe to share, attach a screenshot. Twilock’s in-app support email can include non-sensitive diagnostics that help identify the app version and schedule state.</p>
          <h3>The block screen is not appearing</h3>
          <ul><li>Confirm the block is on right now.</li><li>Confirm the affected app is still selected.</li><li>Check Screen Time access in iPhone Settings.</li><li>Open Twilock once after an iOS update or device restart.</li></ul>
          <h3>I need access during Strict Mode</h3>
          <p>If you configured an early unlock timer before the block started, use the early unlock option shown inside Twilock and wait for the timer. Choosing None turns timed early unlock off. The block still ends at its scheduled time. Turning off Screen Time access in iOS can end a block. Support cannot remotely end an active block.</p>
          <h3>Privacy questions</h3>
          <p>Read the <a href="/privacy/">Twilock Privacy Policy</a>. Questions about privacy or your data can also be sent to <a href="mailto:support@twilock.com">support@twilock.com</a>, the address in the published policy.</p>
          <h3>Billing and refunds</h3>
          <p>Apple processes Twilock purchases. Use <a href="https://reportaproblem.apple.com/">Apple’s Report a Problem service</a> for refund requests.</p>
          <div class="final-cta"><span class="kicker">Still stuck?</span><h2>Email Twilock support.</h2><p>Tell us what happened and we will help you work through it.</p><a class="pill-button" href="mailto:support@twilock.com">Email support@twilock.com</a></div>
        </div>
      </section>
    </div>`,
  schema: [breadcrumbSchema("support", "Support"), { "@type": "ContactPage", name: "Twilock Support", url: `${siteUrl}/support/`, mainEntity: { "@type": "Organization", name: "Twilock", email: "support@twilock.com" } }],
});

pages.push({
  route: "privacy",
  title: "Twilock Privacy Policy",
  description: "Twilock’s privacy policy explains on-device Screen Time data, optional accounts and social features, analytics, purchases, retention, deletion, and contact details.",
  bodyClass: "legal-page",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Privacy Policy")}
        <span class="eyebrow">Legal</span>
        <h1>How Twilock protects your privacy</h1>
        <p class="page-deck">Last updated: December 25, 2026</p>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <p>Twilock ("we," "us," or "the app") helps you stop doomscrolling during your chosen night and morning windows. We built Twilock to protect your attention, and we take the same care with your privacy. This policy explains what data the app handles, why, and the choices you have.</p>
        <div class="direct-answer"><p><strong>Our core principle:</strong> your Screen Time and app usage data never leaves your device. We do not sell your data, use your Screen Time data for advertising, or share it with data brokers.</p></div>

        <section><h2>Data that stays only on your device</h2><ul>
          <li><strong>Screen Time &amp; app usage data.</strong> Twilock uses Apple's Family Controls / Screen Time framework to shield the apps you select during your no scroll windows. This usage data is processed entirely on your device and is <strong>never uploaded to us or anyone else</strong>. We cannot see which apps you use or how long you use them.</li>
          <li><strong>Your app selection.</strong> The apps you choose to shield stay on your device. Your routine times are not part of this. They are stored on your device, and they are also sent to our servers if you sign in, to our notification service, and in part to our analytics, as described below.</li>
          <li><strong>Self reported check ins.</strong> Any sleep, energy, or mood ratings you enter are stored on your device only and are not uploaded.</li>
        </ul></section>

        <section><h2>Data stored to power accounts &amp; the social features</h2><p>These features are optional. Onboarding offers sign in, but includes a "Skip" option, creating an account is only actually required if you want to use the Friends tab. If you do sign in, we store the minimum needed, via our backend provider, Supabase:</p><ul>
          <li><strong>Account.</strong> You can sign in with Apple or Google. Depending on the method and your choices, we receive an email address (including an Apple private relay address), a unique account identifier, and a name that you can edit for your profile. Supabase stores this information to keep your account and social features working. We do not receive your Apple or Google password.</li>
          <li><strong>Profile &amp; progress.</strong> To show you on your friends' leaderboard, we store your display name, invite code, current streak, and longest streak. We also sync a day by day record of your no scroll windows, the date, which window (night or morning), the outcome (clean, frozen, or violated), and your device's time zone, so your streak and history stay consistent across devices. Your schedule is synced with it. For each day from your first saved plan to 14 days ahead, we store the exact start and end time of each block, whether it is a night or morning block, whether Strict is on, planned days off, rest days, pauses, when the day was planned, the time zone, and the installation identifier of the device. Only you can read your synced schedule through the app; friends cannot. We do <strong>not</strong> store which apps you shield, your raw app usage data, your check ins, or your earned badges on our servers, those stay on your device only.</li>
          <li><strong>Friends.</strong> Friend connections and pending friend requests you create (via invite codes) are stored so the social and leaderboard features work. If you turn on “Share when a block is on”, your friends can see whether one of your blocks is on right now. This is off by default.</li>
          <li><strong>Referrals.</strong> When the referral program is available and you use a friend's referral code, that friend can see that someone joined with the code, whether that person is on a free trial or has paid, the day they paid, and the day the payment counts. We do not show the friend your name. We store your RevenueCat app user identifier with the code you used.</li>
        </ul></section>

        <section><h2>Product analytics and reliability</h2><p>We use PostHog to understand product use and investigate problems, including app opens, onboarding progress, screen visits, purchases, routine outcomes, technical crash reports, and performance measurements. These records use a persistent installation identifier rather than a name or email address as their analytics identity. The identifier is stored in the device's Keychain and is also used with RevenueCat and in signed-in history records. These records are pseudonymous, rather than anonymous, and can be associated with an optional account. Crash reports may be sent on a later launch. Performance measurements are gathered by iOS on your device and sent about once a day. They cover how quickly the app opens, when it stops responding, how smoothly it animates, how much memory and processing it uses, and how its sessions ended, along with your device model. When the app freezes or opens slowly, they also include where in the app's own code that happened.</p><p>These records also include the answers you give during setup, such as your main goal, when you usually scroll, the scrolling habit you recognize, your estimate of your scrolling time, how it affects your next day, and how you heard about Twilock. They include the night and morning start times you choose in setup, how many apps, categories, and websites you chose, your App Store country, and your device language. They also include your device model, region setting, time zone, and the hour you first opened Twilock. If you tell us why you cancelled or did not finish a purchase, that answer is included too. RevenueCat also receives your reason for cancelling and how you heard about Twilock.</p><p>Your selected app identities, raw Screen Time usage, and local check-in answers are not included in these analytics records.</p></section>

        <section><h2>Internet address and approximate location</h2><p>When the app connects to the services that run Twilock, they receive your device's internet (IP) address. PostHog stores it with analytics records, and Supabase stores it with your sign in. AppsFlyer, RevenueCat, and Google can use it to estimate your approximate location, such as your country or city. This happens whether you allow or decline tracking. If you turn on “Match the sky to your location”, that place stays on your device and is never sent to us.</p></section>

        <section><h2>Setup recordings</h2><p>During onboarding, on its purchase screen, and for up to 10 minutes after you buy, we may use PostHog session replay to understand where setup fails or becomes confusing. After you buy, this covers only the screens that confirm your plan, Home, and Insights. The app masks text inputs, images, app icons, and system hosted views, including Apple's app picker, and disables network telemetry in these recordings. Friends, Settings, and the rest of the app are not recorded. Other visible interface text and interactions can appear in a recording.</p></section>

        <section><h2>Advertising measurement and your tracking choice</h2><p>Twilock does not display third-party ads. We use Meta, TikTok, AppsFlyer, and RevenueCat to measure whether our own advertising leads to installs, trials, or purchases. The measurement integrations available depend on your app version; AppsFlyer is included starting with version 1.2.2.</p><p>Apple may ask for permission to track your activity across other companies' apps and websites. Declining does not prevent purchasing or remove Twilock features. You can change your tracking permission in iPhone Settings → Privacy &amp; Security → Tracking.</p><p>When tracking is allowed, measurement can use advertising and app identifiers, including IDFA when available, IDFV, the RevenueCat app user identifier, an AppsFlyer identifier, and a Meta matching identifier. It can also use technical context such as IP address, app and operating system versions, locale, install and app activity, and transaction information such as product, amount, currency, and purchase time. RevenueCat supplies configured purchase events to AppsFlyer, which forwards permitted acquisition events to TikTok. Meta activation and eligible subscription events use our separate Meta integration.</p><p>When tracking is declined, version 1.2.2 disables AppsFlyer's IDFA and IDFV collection, clears its customer identifier and personal information fields, and blocks individual event sharing with advertising partners. An app-scoped AppsFlyer identifier remains connected to RevenueCat for purchase processing and measurement. AppsFlyer still processes app-linked information and technical context; this processing is not anonymous. Apple's SKAdNetwork can provide limited aggregate advertising measurement without tracking permission, subject to Apple's privacy thresholds and reporting windows.</p><p>Whether you allow or decline tracking, the app tells AppsFlyer when you view a purchase screen, when you give Screen Time access, whether you signed in with Apple or Google, and when you start a trial or make a purchase. A trial or purchase report includes the product, price, currency, and Apple transaction identifier.</p><p>The Meta SDK can send app activation and registration events with advertiser tracking disabled when permission is absent. Our Meta subscription delivery service checks consent before forwarding eligible transaction events. There is one exception, which the app sends itself. If you have declined tracking and you start a free trial, the app reports that trial to Meta through the Meta SDK, with advertiser tracking disabled and without an advertising identifier. The report includes the product, a value of zero, a currency code, and a one way code made from the Apple transaction identifier so that the trial is counted once. Meta also receives the SDK's own app specific identifier and technical context. Your selected app identities, raw Screen Time usage, routine settings, and check-in answers are not sent for advertising measurement.</p><p>Separately, Apple Ads attribution uses Apple's AdServices service to report campaign information. RevenueCat and PostHog use that information to understand campaign performance. AdServices collection does not depend on allowing the tracking prompt.</p></section>

        <section><h2>Trial and subscription measurement</h2><p>We also use Supabase to receive and verify signed Apple transaction proofs and to match verified transaction details with purchase events from RevenueCat. We record transaction and product identifiers, purchase times, purchase classifications, and your tracking consent status. This processing can occur without creating a Twilock social account.</p><p>When tracking is allowed, this service may also hold a Meta matching identifier and limited technical context, such as app version, operating system version, and locale, to send eligible trial and subscription events to Meta. Our advertising delivery service uses your tracking choice when deciding whether to forward those events. The free trial report described above is sent by the app, not by this service. Declining tracking does not prevent purchasing or remove Twilock features. Your selected app identities and raw Screen Time usage are not sent for advertising measurement.</p></section>

        <section><h2>Optional setup help and offers</h2><p>Twilock includes an optional “Setup help and occasional offers” choice, off by default and separate from reminders, morning recaps, and tracking permission. Marketing push notifications require both this choice and iOS notification permission. You can change the choice in Twilock Settings without disabling your reminders. When available, these messages are limited to two in seven days and avoid your reported protected windows.</p><p>Our notification service, hosted by Supabase, processes an installation identifier, Apple push token, app-integrity evidence from App Attest, notification and consent settings, language, time zone, protection-window days and times, recent app activity, setup/paywall status, experiment assignment, and verified subscription status. It can process registration and preference updates even when marketing is off, to record your choice and suppress messages. This does not include your selected app identities or raw Screen Time usage, and does not require a social account or a marketing email address.</p><p>Apple delivers push notifications through APNs. We record send attempts, Apple's acceptance or rejection, notification opens, and offer history. Apple's acceptance does not prove that a notification was delivered or read. Verified Apple and RevenueCat purchase evidence helps prevent duplicate recovery messages and determine offer eligibility. Subscription and refund verification also supports accurate financial reporting independently of marketing consent.</p><p>Turning marketing off stops local marketing display immediately and cancels queued marketing after the server acknowledges the change. If you are offline or the service is unavailable, the app shows the change as pending until synchronization succeeds. Deleting your Twilock account also requests revocation of the installation's marketing registration. Consent and offer history, and financial verification records, may remain where needed to honor your choice, prevent abuse, or maintain transaction records. Contact <a href="mailto:support@twilock.com">support@twilock.com</a> for a data request.</p></section>

        <section><h2>Purchases</h2><p>Apple processes purchases and subscriptions. We use RevenueCat to verify transaction history, manage access, restore eligible purchases, and understand subscription performance. RevenueCat also receives the persistent installation identifier and the permitted attribution information described above. Existing lifetime purchases remain supported. We do not receive payment card details.</p><p>If you ask Apple for a refund, Apple may ask us about that purchase. We may answer through RevenueCat with facts such as when you subscribed, whether the subscription was used, and whether we think the request should be granted. This never includes your selected apps or your Screen Time data. By buying a subscription you agree to this.</p></section>

        <section><h2>What we do not do</h2><ul><li>We do not sell or rent your personal data.</li><li>We do not use your selected app identities or raw Screen Time usage for advertising or share them with data brokers.</li><li>We do not display third-party ads.</li><li>We do not require tracking permission to purchase or use Twilock.</li></ul></section>

        <section><h2>Third-party services</h2><ul>
          <li><strong>Apple:</strong> Sign in with Apple, Screen Time / Family Controls, purchases, Apple Ads attribution, App Attest integrity checks, and APNs push delivery.</li>
          <li><strong>Google:</strong> authenticates you if you choose Sign in with Google.</li>
          <li><strong>Supabase:</strong> stores optional account, profile, synced schedule and routine outcomes, friend connections, and referral records; also processes verified transaction details and tracking consent records for trial and subscription measurement, including permitted matching information when tracking is allowed. The notification service also processes installation, consent, delivery, protection-window, offer, and verified subscription records as described above.</li>
          <li><strong>RevenueCat:</strong> processes purchase history and identifiers for access, analytics, and permitted advertising measurement.</li>
          <li><strong>PostHog:</strong> processes product events, setup answers, crash reports, performance measurements, campaign analytics, and masked setup recordings associated with the installation identifier.</li>
          <li><strong>AppsFlyer:</strong> processes app-scoped identifiers, attribution and technical information, the app events described above, and RevenueCat transaction events for measurement. Your tracking choice controls advertising identifiers and individual advertising-partner sharing; internal processing and Apple's aggregate SKAdNetwork measurement can continue after tracking is declined.</li>
          <li><strong>TikTok:</strong> receives configured advertising measurement and acquisition events when individual partner sharing is permitted, plus applicable aggregate Apple advertising reports. Earlier app versions may use their previously configured direct SDK integration.</li>
          <li><strong>Meta:</strong> receives app activation and registration events and configured advertising-attribution and transaction events, with tracking consent communicated by the app and purchase service. This includes the free trial report described above when tracking is declined.</li>
        </ul></section>

        <section><h2>Data retention and deletion</h2><p>You can delete your account from <strong>Settings → Delete Account</strong> inside Twilock. This removes the associated account, profile, synced progress, and friend connections from our account backend. Deleting an account does not cancel an Apple subscription; manage subscriptions through your App Store account.</p><p>Deleting the app removes its ordinary local storage, but Keychain-backed identifiers and Apple purchase records can remain after deletion or reinstallation. Account deletion does not automatically erase records held separately by purchase, analytics, or advertising services. Contact <a href="mailto:support@twilock.com">support@twilock.com</a> for help with a data request. Some purchase records may need to be retained for transaction, fraud-prevention, or legal purposes.</p></section>

        <section><h2>Age rating and children</h2><p>For Twilock's current age rating in your region, see the <a href="${appStoreUrl}">App Store listing</a>.</p><p>Twilock is not directed to children under 13. We do not knowingly collect personal information from children under 13.</p></section>

        <section><h2>Changes to this policy</h2><p>We may update this policy from time to time. Material changes will be reflected here with an updated date.</p></section>

        <section><h2>Contact</h2><p>Questions about this policy or your data? Contact us at <a href="mailto:support@twilock.com">support@twilock.com</a>.</p></section>

        <p class="quiet">Twilock is operated by Prism Studios Limited Liability Company. This policy describes the app’s data practices as of the date above.</p>
      </article>
      <aside class="article-aside"><div><h2>Need help?</h2><p>For product support, bug reports, or account-deletion help, visit Twilock Support.</p></div><a class="text-link" href="/support/">Open support</a></aside>
    </div>`,
  schema: [breadcrumbSchema("privacy", "Privacy Policy"), { "@type": "WebPage", name: "Twilock Privacy Policy", url: `${siteUrl}/privacy/`, dateModified: "2026-10-26" }],
});

pages.push({
  route: "terms",
  title: "Twilock Terms of Use",
  description: "Twilock uses Apple’s Standard End User License Agreement. Read the official agreement and learn how App Store subscriptions and purchases are managed.",
  bodyClass: "legal-page",
  body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Terms of Use")}
        <span class="eyebrow">Legal</span>
        <h1>Twilock terms and purchase information</h1>
        <p class="page-deck">Twilock uses Apple’s Standard End User License Agreement (EULA) for the software license. This page adds the purchase information for a Twilock subscription.</p>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <section><h2>What this page means</h2><p>The Apple agreement is the license for the Twilock software. This page is the purchase information for a Twilock subscription: who you buy from, what you get, what it costs, how it renews, how to cancel and your right to change your mind.</p></section>
        <section><h2>Who you buy from</h2><p>Twilock is operated by Prism Studios Limited Liability Company. Address: 4140 Pine Glades Rd, West Palm Beach, Florida 33406, United States. Email: <a href="mailto:support@twilock.com">support@twilock.com</a>. Apple takes the payment for Twilock through your Apple Account.</p></section>
        <section><h2>What you get</h2><p>Twilock locks the apps you choose on your iPhone or iPad during the times you set, such as a night block, a morning block or a focus block. A subscription gives full access for as long as it runs. Twilock needs iOS 16 or later and Apple’s Screen Time permission on the device. The App Store listing shows the devices and versions supported.</p></section>
        <section><h2>License and availability</h2><p>Downloading Twilock gives you a license to use the app under Apple’s EULA; it does not transfer ownership of the software. Availability, compatibility, and features may change as Twilock and iOS are updated. The current App Store listing is the best place to confirm device requirements and the version offered in your storefront.</p></section>
        <section><h2>Plans and prices in the United Kingdom</h2><p>Annual: £34.99 a year (about £2.92 a month). New subscribers may be offered the first 7 days free. Monthly: £5.99 a month. Weekly: £7.99 a week (about £34.62 a month). Some people are offered a weekly plan at £5.99 a week (about £25.96 a month) with the first 3 days free. The plans, the price and any free period you are offered are shown in the app before you buy, and again by Apple before you confirm. Prices include VAT. Prices in other countries are shown in the app and on the App Store. Eligible legacy users keep their existing access. Prior Lifetime purchases and eligible promotional entitlements remain supported.</p></section>
        <section><h2>How a subscription renews</h2><p>A subscription renews by itself at the end of each period (week, month or year) until you cancel. There is no minimum term. A free period turns into the paid plan on the date shown in the app unless you cancel before then. The least you pay is the price of one week, month or year. If you cancel at least 24 hours before a free period ends, you pay nothing.</p></section>
        <section><h2>How to cancel</h2><p>Cancel in iPhone Settings → your name → Subscriptions → Twilock, or in Twilock under Settings → Your plan → Manage subscription, which opens Apple’s subscription screen. Cancel at least 24 hours before the next charge to avoid it. Canceling stops future renewal but does not normally reverse the current billing period. Your 14 day right to cancel, described below, still applies. If you need help, write to <a href="mailto:support@twilock.com">support@twilock.com</a>.</p></section>
        <section><h2>Reminders and notices</h2><p>If you start a free period and allow notifications, Twilock sends a notification to your phone 2 days before the free period ends.</p></section>
        <section><h2>If the price changes</h2><p>If the price of your plan ever changes, you are told beforehand and can cancel before the new price applies.</p></section>
        <section><h2>Your 14 day right to cancel (United Kingdom)</h2><p>You can cancel a subscription within 14 days of buying it, without giving a reason. You have the same 14 days after the first charge that follows a free period, and after each yearly renewal.</p><p>How to use this right:</p><ul><li>Tell us clearly that you are canceling, for example by email to <a href="mailto:support@twilock.com">support@twilock.com</a>, within the 14 days. Your email is enough to use this right. We reply to confirm it and the date.</li><li>Your email does not stop Apple’s billing, because Twilock cannot switch off a subscription bought through Apple. So also turn it off in iPhone Settings → your name → Subscriptions → Twilock.</li><li>For the refund, ask Apple at <a href="https://reportaproblem.apple.com/">reportaproblem.apple.com</a>.</li><li>If you canceled within the 14 days and Apple refuses the refund, write to <a href="mailto:support@twilock.com">support@twilock.com</a>. We pay it back ourselves within 14 days of hearing from you, by a method you agree to, such as PayPal.</li></ul><p>You get the whole of that payment back.</p></section>
        <section><h2>Complaints</h2><p>Write to <a href="mailto:support@twilock.com">support@twilock.com</a>. We answer within 5 working days.</p></section>
        <section><h2>Your legal rights</h2><p>If you live in the United Kingdom you also have rights under the Consumer Rights Act 2015, for example if digital content is faulty. Nothing on this page limits them.</p></section>
        <section><h2>Restoring access</h2><p>If a prior purchase is not recognized, use Restore Purchases inside Twilock while signed in to the Apple Account that made the purchase. For billing, refund, or account history questions, use Apple’s support tools. Your 14 day right to cancel, described above, still applies. For a Twilock feature or entitlement that still does not appear after restoration, contact Twilock support.</p></section>
        <section><h2>Privacy</h2><p>The <a href="/privacy/">Twilock Privacy Policy</a> describes the data the app handles, what stays on device, optional account and social data, analytics, purchases, retention, and deletion.</p></section>
        <section><h2>Contact</h2><p>Questions about Twilock can be sent to <a href="mailto:support@twilock.com">support@twilock.com</a>.</p></section>
      </article>
      <aside class="article-aside"><div><h2>Read the exact EULA</h2><p>The license agreement is hosted and maintained by Apple.</p></div><a class="text-link" href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Open Apple’s EULA</a></aside>
    </div>`,
  schema: [breadcrumbSchema("terms", "Terms of Use"), { "@type": "WebPage", name: "Twilock Terms of Use", url: `${siteUrl}/terms/` }],
});

pages.push(statisticsPage({ pageSky, breadcrumbs, articleAside, articleSchema, breadcrumbSchema, canonicalFor, siteUrl }));

for (const page of pages) {
  if (page.route !== "privacy" && page.route !== statisticsRoute && page.lastmod !== guideReviewIsoDate && !page.route.startsWith("help")) page.lastmod = productIsoDate;
}

const routeSet = new Set(pages.map((page) => page.route));
if (routeSet.size !== pages.length || routes.some((route) => !routeSet.has(route))) {
  throw new Error("The generated page list does not match the required route list.");
}

const writeDeploymentFile = async (relativePath, content) => {
  const rootPath = path.join(projectDir, relativePath);
  const distPath = path.join(distDir, relativePath);
  await mkdir(path.dirname(rootPath), { recursive: true });
  await mkdir(path.dirname(distPath), { recursive: true });
  await Promise.all([writeFile(rootPath, content), writeFile(distPath, content)]);
};

const build = async () => {
  // Other workflows maintain slideshow media, inbox pages, and verification files here.
  // Update the generated site in place so a rebuild preserves those deployments.
  await mkdir(distDir, { recursive: true });

  for (const file of ["i/index.html", "r/index.html", ".well-known/apple-app-site-association"]) {
    const destination = path.join(distDir, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(path.join(projectDir, file), destination);
  }

  for (const page of pages) {
    const outputPath = page.route ? `${page.route}/index.html` : "index.html";
    await writeDeploymentFile(outputPath, renderPage(page));
  }

  const css = minifyCss(await readFile(path.join(sourceDir, "styles.css"), "utf8"));
  const js = minifyJavaScript(await readFile(path.join(sourceDir, "site.js"), "utf8"));
  await writeDeploymentFile("assets/site.css", `${css}\n`);
  await writeDeploymentFile("assets/site.js", `${js}\n`);
  await mkdir(path.join(distDir, "assets"), { recursive: true });
  await copyFile(path.join(projectDir, "assets/twilock-icon-2026.png"), path.join(distDir, "assets/twilock-icon-2026.png"));
  await copyFile(path.join(projectDir, "assets/twilock-favicon.png"), path.join(distDir, "assets/twilock-favicon.png"));
  await copyFile(path.join(projectDir, "assets/twilock-logo-228.webp"), path.join(distDir, "assets/twilock-logo-228.webp"));
  await copyFile(path.join(projectDir, "assets/app-store-badge.svg"), path.join(distDir, "assets/app-store-badge.svg"));
  await copyFile(path.join(projectDir, "assets/twilock-invite-preview-blue-20261105.png"), path.join(distDir, "assets/twilock-invite-preview-blue-20261105.png"));
  for (const folder of ["luno", "fonts"]) {
    await mkdir(path.join(distDir, "assets", folder), { recursive: true });
    for (const file of await readdir(path.join(projectDir, "assets", folder))) {
      await copyFile(path.join(projectDir, "assets", folder, file), path.join(distDir, "assets", folder, file));
    }
  }

  const manifest = {
    name: "Twilock: Stop Doomscrolling",
    short_name: "Twilock",
    description: "Block distracting apps before sleep and after waking.",
    start_url: "/",
    display: "browser",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [{ src: appIconUrl, sizes: "512x512", type: "image/png", purpose: "any" }],
  };
  await writeDeploymentFile("site.webmanifest", `${JSON.stringify(manifest, null, 2)}\n`);
  await writeDeploymentFile(`${indexNowKey}.txt`, `${indexNowKey}\n`);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${canonicalFor(page.route)}</loc><lastmod>${page.lastmod || isoDate}</lastmod></url>`).join("\n")}
</urlset>\n`;
  await writeDeploymentFile("sitemap.xml", sitemap);
  // The round favicon used the unversioned URL. Keep the current favicon crawlable.
  await writeDeploymentFile("robots.txt", `User-agent: *
Allow: /

User-agent: Googlebot-Image
Disallow: /assets/twilock-favicon.png$
Disallow: /assets/luno/holdinglock.webp

Sitemap: ${siteUrl}/sitemap.xml
`);
  await writeDeploymentFile("llms.txt", `# Twilock\n\n> Twilock is an iPhone app blocker for the hours before sleep and after waking. You choose the apps, such as TikTok, Instagram and YouTube. Night and Morning blocks of up to two hours use Strict Mode.\n\n## Product\n\n- [Twilock homepage](${siteUrl}/): Product scope, privacy summary, pricing, and App Store access.\n- [Twilock versus Opal](${siteUrl}/twilock-vs-opal/): Source checked comparison of product scope, strictness, platforms, and price.\n- [About Twilock](${siteUrl}/about/): Founder, purpose, and product principles.\n- [Support](${siteUrl}/support/): Product help, purchases, account deletion, and contact options.\n\n## Help\n\n- [Twilock help](${siteUrl}/help/): Short answers about how Twilock works.\n- [Can you turn off a Twilock block early?](${siteUrl}/help/strict-mode/): What Strict Mode locks, the early unlock settings, and what can still end a block.\n- [How is Twilock different from iPhone Screen Time?](${siteUrl}/help/twilock-vs-screen-time/): Side by side comparison.\n- [How do I block apps at the same time every night?](${siteUrl}/help/block-apps-every-night/): Night block setup.\n- [How does the Morning block work?](${siteUrl}/help/morning-block/): Morning block setup.\n- [Is Twilock free?](${siteUrl}/help/is-twilock-free/): Download, subscription, trial, and managing a plan.\n- [What Twilock does not do](${siteUrl}/help/what-twilock-does-not-do/): Limits worth knowing first.\n\n## Practical guides\n\n- [Block apps on iPhone](${siteUrl}/how-to-block-apps-on-iphone/)\n- [Limit screen time on iPhone](${siteUrl}/how-to-limit-screen-time-on-iphone/)\n- [Fix App Limits on iPhone](${siteUrl}/app-limits-not-working-iphone/)\n- [Block social media at night on iPhone](${siteUrl}/block-social-media-at-night-iphone/): How to block TikTok, Instagram and other social apps at night while keeping essential apps open.\n- [Stop doomscrolling at night on iPhone](${siteUrl}/stop-doomscrolling-at-night-iphone/)\n- [Make iPhone Screen Time harder to bypass](${siteUrl}/make-iphone-screen-time-harder-to-bypass/)\n- [Stop checking your phone first thing in the morning](${siteUrl}/stop-checking-phone-first-thing-morning/)\n\n## Research\n\n- [Doomscrolling statistics](${siteUrl}/doomscrolling-statistics/): How many people doomscroll, for how long, and what it does to sleep. Every number links to its original source.\n\n## Comparisons\n\n- [Best nighttime app blockers for iPhone](${siteUrl}/best-nighttime-app-blockers/): Six options for blocking TikTok and Instagram at night, compared by schedule, strictness, free plan and price.\n- [Best strict app blockers for iPhone](${siteUrl}/best-strict-app-blockers-iphone/)\n- [Best screen time apps for iPhone](${siteUrl}/best-screen-time-apps-iphone/)\n\n## Policies\n\n- [Privacy policy](${siteUrl}/privacy/)\n- [Terms of use](${siteUrl}/terms/)\n\nAll product and comparison claims should be checked against the linked page and its dated sources.\n`);
  await writeDeploymentFile("humans.txt", "Twilock is designed and built by Hussain Taheri.\nTwilock product details updated: October 21, 2026. Competitor sources last reviewed: December 31, 2026.\n");

  const notFound = renderPage({
    route: "404",
    title: "Page Not Found — Twilock",
    description: "The requested Twilock page could not be found.",
    body: `<section class="page-hero">${pageSky}<div class="reading-shell"><img class="notfound-luno" src="/assets/luno/thinking.webp" width="528" height="640" alt="" loading="lazy"><span class="eyebrow">404</span><h1>This page drifted off.</h1><p class="page-deck">The link may be old or mistyped. Head back to Twilock or browse the current guides.</p><div class="hero-actions"><a class="pill-button" href="/">Back to Twilock home</a><a class="text-link" href="/best-nighttime-app-blockers/">Browse guides</a></div></div></section>`,
    schema: [],
  }).replace('content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"', 'content="noindex,follow"');
  await writeDeploymentFile("404.html", notFound);

  console.log(`Built ${pages.length} crawlable pages for ${siteUrl}`);
};

await build();
