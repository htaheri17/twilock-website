// Every number on /doomscrolling-statistics/ lives in this file, so the monthly refresh edits one place.
// Visible copy has no hyphens or dashes: the build turns them into spaces.
export const statisticsRoute = "doomscrolling-statistics";
export const statisticsPublished = "2026-12-30";
export const statisticsUpdated = "2026-12-30";
const updatedDate = "December 30, 2026";
const ownPeriod = "2026-10-14/2026-12-29";

const sources = {
  own: { name: "Twilock setup answers", href: "#our-numbers" },
  hopelab: { name: "Hopelab and Data for Progress", href: "https://assets.hopelab.org/wp-content/uploads/2026/09/FINAL-HL-DFP-Poll-Doomscrolling.pdf", when: "June and July 2026" },
  morningConsult: { name: "Morning Consult", href: "https://pro.morningconsult.com/analysis/doomscrolling-impact-users-mood-2024", when: "February 2024", sample: "2,200 US adults" },
  aasmDoom: { name: "American Academy of Sleep Medicine", href: "https://aasm.org/wp-content/uploads/2026/02/sleep-prioritization-survey-2025-doomscrolling-impacting-sleep.pdf", when: "June 2025", sample: "2,007 US adults" },
  aasmScreens: { name: "American Academy of Sleep Medicine", href: "https://aasm.org/wp-content/uploads/2026/02/sleep-prioritization-survey-2025-screen-usage-during-the-week.pdf", when: "June 2025", sample: "2,007 US adults" },
  yougov: { name: "YouGov", href: "https://yougov.com/en-us/articles/53735-for-many-americans-their-smartphone-is-the-last-thing-they-see-at-night-and-the-first-thing-they-see-in-the-morning", when: "May and July 2025", sample: "about 1,100 US adults in each survey" },
  pewOnline: { name: "Pew Research Center", href: "https://www.pewresearch.org/short-reads/2026/01/08/internet-use-smartphone-ownership-digital-divides-in-u-s/", when: "February to June 2025", sample: "5,022 US adults" },
  pewPhone: { name: "Pew Research Center", href: "https://www.pewresearch.org/short-reads/2026/09/01/about-half-of-americans-say-they-spend-too-much-time-on-their-smartphone/", when: "May 2026", sample: "9,750 US adults" },
  pewTeens: { name: "Pew Research Center", href: "https://www.pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/", when: "September and October 2024", sample: "1,391 US teens aged 13 to 17" },
  reviews: { name: "Reviews.org", href: "https://www.reviews.org/mobile/cell-phone-addiction/", when: "late 2025", sample: "about 1,000 US adults" },
  norway: { name: "Norwegian student health survey, Frontiers in Psychiatry", href: "https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2025.1548273/full", when: "2022, published 2025", sample: "45,202 students aged 18 to 28" },
  cancerSociety: { name: "American Cancer Society study, JAMA Network Open", href: "https://pubmed.ncbi.nlm.nih.gov/40146105/", when: "2018, published 2025", sample: "122,058 US adults" },
  oregon: { name: "Oregon State University, Journal of Prevention", href: "https://pubmed.ncbi.nlm.nih.gov/42518083/", when: "2023, published 2026", sample: "1,512 US adults aged 30 to 70" },
  nber: { name: "National Bureau of Economic Research, paper 28936", href: "https://www.nber.org/papers/w28936", when: "2021", sample: "model estimate" },
  nexus: { name: "PNAS Nexus", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11834938/", when: "2025", sample: "randomized trial, 467 people joined and 313 finished" },
  detox: { name: "JAMA Network Open", href: "https://pubmed.ncbi.nlm.nih.gov/41284297/", when: "2025", sample: "295 people aged 18 to 24" },
  pause: { name: "PNAS", href: "https://pubmed.ncbi.nlm.nih.gov/36795756/", when: "2023", sample: "280 people" },
  commonSense: { name: "Common Sense Media", href: "https://www.commonsensemedia.org/sites/default/files/research/report/2023-cs-smartphone-research-report_final-for-web.pdf", when: "2023", sample: "203 people aged 11 to 17" },
  cdc: { name: "CDC, National Center for Health Statistics", href: "https://pubmed.ncbi.nlm.nih.gov/39729081/", when: "July 2021 to December 2023", sample: "US teens aged 12 to 17" },
};

// check: what the source's own text must still say. The source check in the refresh notes reads it.
export const chapters = [
  {
    id: "when-and-how-long",
    question: "When do people doomscroll, and for how long?",
    short: "When and how long",
    note: "The groups behind our own numbers differ in size. The 71% and 23% count only people who could also pick work or study, an answer we added later. The 63% counts everyone since October 14 who named the time before sleep.",
    chart: true,
    stats: [
      { figure: "71%", text: "of people in our data said the time before sleep is when they scroll most. That includes 37% who named both before sleep and after waking.", source: "own", when: "October to December 2026", sample: "1,052 people", measures: "Named before sleep as a time they scroll most (744 of 1,052)" },
      { figure: "63%", text: "of the people who scroll most before sleep said they do it for an hour or more. 31% said more than two hours.", source: "own", when: "October to December 2026", sample: "1,243 people", measures: "Scroll an hour or more before sleep (783 of 1,243)" },
      { figure: "23%", text: "of people in our data said they scroll most during work or study. Of that group, 54% said they scroll for more than two hours.", source: "own", when: "October to December 2026", sample: "1,052 people, 246 in the work or study group", measures: "Named work or study as when they scroll most (247 of 1,052)" },
      { figure: "84%", text: "of young people who doomscroll do it in bed, after they planned to go to sleep, at least once a week. 28% do it every day.", source: "hopelab", sample: "1,298 people aged 13 to 24 who doomscroll", measures: "Doomscroll in bed after planning to sleep, at least weekly", check: "Eighty-four percent say they doomscroll at least once per week after planning to go to sleep, while 28%" },
      { figure: "50%", text: "of US adults use a screen in bed every day. Among ages 18 to 24 it is 57%, and only 9% of all adults never do.", source: "aasmScreens", measures: "Use a screen in bed every day", check: "Half of adults \\(50%\\) use a .screen. while in bed every day" },
      { figure: "43%", text: "of US adults always or often use their phone within 10 minutes of falling asleep. Under age 30 it is 61%.", source: "yougov", measures: "Always or often use phone within 10 minutes of falling asleep", check: "43% of Americans . including 61% of adults under 30 . say they always or often" },
    ],
  },
  {
    id: "how-many-people",
    question: "How many people doomscroll?",
    short: "How many people",
    note: "Surveys define doomscrolling in different ways, so these shares are not one trend. Hopelab asked about upsetting content only. Morning Consult asked only people who use social media.",
    stats: [
      { figure: "88%", text: "of people aged 13 to 24 in the US doomscroll, meaning they keep scrolling upsetting content long after they meant to stop. 32% do it at least once a day.", source: "hopelab", sample: "1,473 people aged 13 to 24", measures: "Ever doomscroll negative content", check: "88% of young people aged 13 to 24 report doing so" },
      { figure: "31%", text: "of US adults who use social media say they doomscroll a lot or some. Among Gen Z adults it is 53%, and among millennials 46%.", source: "morningConsult", measures: "Doomscroll a lot or some, adults who use social media", check: "\\(31%\\) U\\.S\\. adults who use social media" },
      { figure: "53%", text: "of US adults say they spend too much time on their smartphone. Among ages 18 to 29 it is 70%.", source: "pewPhone", measures: "Say they spend too much time on their smartphone", check: "U\\.S\\. adults 53 36 3 All Ages 18-29 70 20 2" },
      { figure: "41%", text: "of US adults say they are online almost constantly. Among ages 18 to 29 it is 63%.", source: "pewOnline", measures: "Online almost constantly", check: "including 41% who say they're online almost constantly" },
      { figure: "186", text: "phone checks a day is the average for US adults.", source: "reviews", measures: "Average phone checks a day", check: "186 times per day" },
    ],
  },
  {
    id: "sleep",
    question: "What does doomscrolling do to sleep?",
    short: "Sleep",
    note: "The 59% and 33% studies below counted any screen use in bed or before bed, not only doomscrolling. They found a link, not a cause. People who can’t sleep also pick up their phone.",
    stats: [
      { figure: "38%", text: "of US adults say doomscrolling before bed makes them sleep worse. Among ages 18 to 24 it is 46%. Only 14% of adults say they never doomscroll before bed.", source: "aasmDoom", measures: "Say doomscrolling before bed makes sleep slightly or significantly worse", check: "\\(38%\\) of adults say using their phone or tablet before bed" },
      { figure: "46%", text: "of young people who doomscroll say they lose more than an hour of sleep on the nights they do it. Another 25% say they lose 30 to 60 minutes.", source: "hopelab", sample: "1,298 people aged 13 to 24 who doomscroll", measures: "Say they lose more than an hour of sleep on nights they doomscroll", check: "More than 1 hour 46%" },
      { figure: "62%", text: "of US adults aged 18 to 29 say their smartphone hurts how much sleep they get. At age 65 and over it is 14%.", source: "pewPhone", measures: "Say using their smartphone hurts how much sleep they get, a lot or a little", check: "Ages 65\\+ 50-64 30-49 18-29 How much sleep they get 14 36 52 62" },
      { figure: "59%", text: "higher odds of insomnia symptoms came with each extra hour of screen time in bed, along with 24 minutes less sleep.", source: "norway", measures: "Rise in odds of insomnia symptoms per extra hour of screen time in bed", check: "59% higher odds of having symptoms of insomnia and a reduction in sleep duration of 24 minutes" },
      { figure: "33%", text: "higher rate of poor sleep among adults who use a screen before bed every day, compared with adults who don’t. They also slept about 50 minutes less a week.", source: "cancerSociety", measures: "Higher prevalence of poor sleep quality with daily screen use before bed", check: "33% higher prevalence of poor sleep quality" },
    ],
  },
  {
    id: "how-it-feels",
    question: "How do people feel after doomscrolling?",
    short: "How it feels",
    stats: [
      { figure: "45%", text: "of people in our data said the main cost the next day is feeling tired. 19% said they can’t focus, and 17% said they feel behind.", source: "own", when: "December 2026", sample: "195 people", measures: "Named feeling tired as what scrolling costs them the next day (87 of 195)" },
      { figure: "66%", text: "of young people who doomscroll say they often or sometimes feel anxious or worried afterward. 76% say they feel informed.", source: "hopelab", sample: "1,298 people aged 13 to 24 who doomscroll", measures: "Often or sometimes feel anxious or worried after doomscrolling (29% + 37%)", check: "Anxious or worried 29% 37%" },
      { figure: "34%", text: "of US adults say their smartphone mostly hurts their attention span. 16% say it mostly helps.", source: "yougov", measures: "Say phone has a mostly negative effect on attention span", check: "attention span \\(34% vs\\. 16%\\)" },
    ],
  },
  {
    id: "mornings",
    question: "How many people scroll first thing in the morning?",
    short: "Mornings",
    note: "Reviews.org and YouGov asked different things. Reviews.org counts any phone check within 10 minutes of waking. YouGov counts only people who do it always or often.",
    stats: [
      { figure: "43%", text: "of people in our data named the time after waking as when they scroll most. Most of them named the time before sleep too.", source: "own", when: "October to December 2026", sample: "1,052 people", measures: "Named after waking as a time they scroll most (453 of 1,052)" },
      { figure: "84.6%", text: "of US adults check their phone within 10 minutes of waking up.", source: "reviews", measures: "Check phone within 10 minutes of waking", check: "84\\.6% check their phone within 10 minutes of waking" },
      { figure: "44%", text: "of US adults always or often use their phone within 10 minutes of waking up. Under age 30 it is 60%.", source: "yougov", measures: "Always or often use phone within 10 minutes of waking", check: "44% of Americans . including 60% of adults under 30 . always or often" },
      { figure: "2.05x", text: "the odds of depression among adults who often use social media soon after waking, compared with almost no use. The study can’t say which one comes first.", source: "oregon", measures: "Adjusted odds ratio of depression, frequent social media use soon after waking", check: "Adjusted Odds Ratio = 2\\.05" },
    ],
  },
  {
    id: "stopping",
    question: "Can people stop on their own?",
    short: "Stopping",
    stats: [
      { figure: "62%", text: "of people in our data said they had set time limits before and ignored them.", source: "own", when: "December 2026", sample: "659 people", measures: "Chose ignoring my own time limits as what stopped them before (410 of 659)" },
      { figure: "45%", text: "of US adults tried to cut back on their smartphone in the past year. About a quarter of them say they were extremely or very successful.", source: "pewPhone", measures: "Tried to cut back on smartphone time in the past 12 months", check: "45% of Americans have tried to cut back on smartphone use; a quarter of them" },
      { figure: "31%", text: "of social media use comes from self control problems, by the estimate of a team of economists.", source: "nber", measures: "Share of social media use caused by self control problems", check: "self-control problems cause 31 percent of social media use" },
    ],
  },
  {
    id: "cutting-back",
    question: "What happens when people scroll less?",
    short: "Cutting back",
    stats: [
      { figure: "43%", text: "of people in our data would rather spend the time on sleep. 23% would do their own thing, and 22% would read.", source: "own", when: "December 2026", sample: "179 people", measures: "Would rather use the scrolling time to sleep (77 of 179)" },
      { figure: "91%", text: "of people in a trial improved in at least one of three areas after two weeks of blocking mobile internet on their phone: mental health, well being, or attention. Some people improve anyway. Well being rose for 75% of the people blocking, and for 47% of those still waiting for their turn.", source: "nexus", measures: "Improved on at least one of mental health, well being, or attention (90.7%), counting people who did not keep the block on", check: "90\\.7% of participants experienced an improvement in at least one of these three outcomes.{0,200}SWB: 75 vs\\. 47%" },
      { figure: "161 min", text: "a day was the average phone time in the group blocking mobile internet, down from 314 minutes before. The block was hard to keep up. Only 119 of the 467 people had it on for at least 10 of the 14 days.", source: "nexus", measures: "Average daily phone screen time with mobile internet blocked", check: "from 314 min at T1 to 161 min at T2" },
      { figure: "24.8%", text: "drop in depression symptoms after one week of using less social media. Anxiety symptoms fell 16.1% and insomnia symptoms 14.5%. People chose to take part, so there was no random comparison group.", source: "detox", measures: "Fall in depression symptoms after a one week social media detox", check: "anxiety by 16\\.1%.{0,80}depression by 24\\.8%.{0,90}insomnia by 14\\.5%" },
      { figure: "57%", text: "fewer openings of chosen apps after six weeks of a short pause before each one opened. One of the authors made the app that adds the pause.", source: "pause", measures: "Fall in actual openings of target apps after six weeks", check: "actual opening of target apps by 57% after six consecutive weeks" },
    ],
  },
  {
    id: "teens",
    question: "How much do teens use screens, day and night?",
    short: "Teens",
    stats: [
      { figure: "59%", text: "of young people aged 11 to 17 used their phone between midnight and 5 a.m. on school nights, for a median of about 20 minutes.", source: "commonSense", measures: "Used phone between midnight and 5 a.m. on school nights", check: "\\(59%\\) used their phones on school nights, with a median of about 20 minutes" },
      { figure: "45%", text: "of US teens say social media hurts the amount of sleep they get. Among girls it is 50%, and among boys 40%.", source: "pewTeens", measures: "Say social media hurts the amount of sleep they get", check: "hurt the amount of sleep they get \\(45%\\)" },
      { figure: "50.4%", text: "of US teens have four or more hours of screen time a day.", source: "cdc", measures: "Four or more hours of daily screen time", check: "\\(50\\.4%\\)" },
    ],
  },
];

export const statisticsSources = sources;

// The six most useful numbers. Each links to the row that carries its source.
const topNumbers = [
  ["when-and-how-long", 1, "of people who scroll most before sleep say they do it for an hour or more"],
  ["how-many-people", 0, "of people aged 13 to 24 in the US keep scrolling upsetting content after they meant to stop"],
  ["sleep", 0, "of US adults say doomscrolling before bed makes them sleep worse"],
  ["sleep", 1, "of doomscrollers aged 13 to 24 say it costs them more than an hour of sleep that night"],
  ["stopping", 0, "had set themselves time limits before and ignored them"],
  ["cutting-back", 1, "of people in a trial improved in mental health, well being, or attention after two weeks of blocking mobile internet"],
];

// How long people scroll before sleep: label, share, people.
const bedtimeAnswers = [
  ["Under 30 minutes", 9, 113],
  ["30 to 60 minutes", 28, 347],
  ["1 to 2 hours", 32, 400],
  ["More than 2 hours", 31, 383],
];

const rowId = (chapter, index) => `${chapter.id}-${index + 1}`;

const statRow = (chapter, stat, index) => {
  const source = sources[stat.source];
  const details = [stat.when || source.when, stat.sample || source.sample].filter(Boolean).join(", ");
  return `<li id="${rowId(chapter, index)}"><strong class="stat-figure">${stat.figure}</strong><div><p>${stat.text}</p><p class="stat-source"><a href="${source.href}">${source.name}</a>, ${details}</p></div></li>`;
};

// own: only our numbers, or only the others. Left out, the whole chapter.
const statList = (chapter, own) => `<ul class="stat-list">${chapter.stats.map((stat, index) => own === undefined || (stat.source === "own") === own ? statRow(chapter, stat, index) : "").join("")}</ul>`;

const bedtimeChart = `
  <figure class="stat-chart">
    <table>
      <caption>How long people scroll before sleep</caption>
      <thead class="visually-hidden"><tr><th scope="col">Time</th><th scope="col">Share</th><th scope="col">People</th></tr></thead>
      <tbody>${bedtimeAnswers.map(([label, share, people]) => `<tr><th scope="row">${label}</th><td class="stat-bar"><span style="--share:${share}"></span><strong>${share}%</strong></td><td class="stat-people">${people} people</td></tr>`).join("")}</tbody>
    </table>
    <figcaption>Twilock setup answers, October 14 to December 29, 2026. 1,243 people who scroll most before sleep.</figcaption>
  </figure>`;

const chapterSection = (chapter) => `
  <h2 id="${chapter.id}">${chapter.question}</h2>
  ${chapter.note ? `<p>${chapter.note}</p>` : ""}
  ${chapter.chart ? `${statList(chapter, true)}${bedtimeChart}${statList(chapter, false)}` : statList(chapter)}`;

export const statisticsPage = ({ pageSky, breadcrumbs, articleAside, articleSchema, breadcrumbSchema, canonicalFor, siteUrl }) => {
  const description = "How many people doomscroll, how long they scroll in bed, and what it does to their sleep. Every number links to the page that measured it.";
  const outsideCount = chapters.flatMap((chapter) => chapter.stats).filter((stat) => stat.source !== "own").length;
  const top = topNumbers.map(([id, index, text]) => {
    const chapter = chapters.find((item) => item.id === id);
    const stat = chapter.stats[index];
    return `<li><a href="#${rowId(chapter, index)}"><strong>${stat.figure}</strong><span>${text}</span><small>${stat.source === "own" ? "Twilock app users" : sources[stat.source].name}</small></a></li>`;
  }).join("");

  return {
    route: statisticsRoute,
    title: "Doomscrolling Statistics: Bedtime, Sleep, Mornings, and Teens",
    description,
    type: "article",
    lastmod: statisticsUpdated,
    body: `
    <header class="page-hero">
      ${pageSky}
      <div class="reading-shell">
        ${breadcrumbs("Doomscrolling statistics")}
        <span class="eyebrow">Research</span>
        <h1>Doomscrolling statistics</h1>
        <p class="page-deck">${description}</p>
        <div class="page-meta"><span>By <a href="/about/">Hussain Taheri</a></span><span>Updated ${updatedDate}</span></div>
      </div>
    </header>
    <div class="shell article-layout">
      <article class="article-body">
        <ul class="stat-top" aria-label="Six key numbers">${top}</ul>
        <nav class="stat-jump" aria-label="On this page"><ul>${chapters.map((chapter) => `<li><a href="#${chapter.id}">${chapter.short}</a></li>`).join("")}<li><a href="#our-numbers">Our numbers</a></li></ul></nav>
        ${chapters.map(chapterSection).join("")}

        <h2 id="our-numbers">Where do our own numbers come from?</h2>
        <p>People who set up Twilock, an app that blocks distracting apps, answer a few questions about their scrolling first. We counted those answers from October 14 to December 29, 2026.</p>
        <ul>
          <li><strong>1,589 people</strong> told us how long they scroll. 38% of them are in the US.</li>
          <li><strong>These are not average phone users.</strong> They downloaded an app to scroll less, so expect higher numbers than in the general public.</li>
          <li><strong>The answers are people’s own estimates.</strong> We did not measure their screens.</li>
          <li><strong>Each question has its own count.</strong> Some questions and answers were added later, so fewer people have seen them. We left our test phones out.</li>
          <li><strong>Our questions say scrolling.</strong> They don’t ask if the content was upsetting.</li>
        </ul>

        <h2 id="how-we-checked">How did we check the other numbers?</h2>
        <p>We opened the original page, report, or paper abstract behind each of the ${outsideCount} outside numbers and compared the figure, its meaning, the date, and the number of people. If we could not open the original, we left the number out, even when news stories repeat it.</p>
        <p>Found a mistake or a newer study? Write to <a href="mailto:support@twilock.com">support@twilock.com</a>.</p>

        <h2 id="cite">How do I cite this page?</h2>
        <p>For a number from Twilock setup answers, link to this page. For any other number, please link to the source next to it.</p>
        <div class="callout"><p>Hussain Taheri, “Doomscrolling statistics,” Twilock, updated ${updatedDate}.</p></div>
        <p>If this is about your own nights, start with <a href="/stop-doomscrolling-at-night-iphone/">how to stop doomscrolling at night</a> or <a href="/stop-checking-phone-first-thing-morning/">how to stop checking your phone in the morning</a>.</p>
      </article>
      ${articleAside()}
    </div>`,
    schema: [
      articleSchema(statisticsRoute, "Doomscrolling statistics", description, statisticsPublished, statisticsUpdated),
      breadcrumbSchema(statisticsRoute, "Doomscrolling statistics"),
      {
        "@type": "Dataset",
        name: "Twilock setup answers about scrolling before sleep and after waking",
        description: "Answers from 1,589 people who set up the Twilock app: when they scroll most, how long they scroll before sleep, what stopped them before, and what it costs them the next day. Self reported, from people who downloaded an app to scroll less.",
        url: `${canonicalFor(statisticsRoute)}#our-numbers`,
        creator: { "@type": "Organization", name: "Twilock", url: `${siteUrl}/` },
        temporalCoverage: ownPeriod,
        dateModified: statisticsUpdated,
        isAccessibleForFree: true,
        measurementTechnique: "Questions answered during app setup",
        variableMeasured: ["Time of day people scroll most", "Time spent scrolling before sleep", "What stopped people from scrolling less before", "What scrolling costs the next day"],
      },
    ],
  };
};
