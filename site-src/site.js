(() => {
  const menu = document.querySelector(".mobile-nav");
  if (menu) {
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => menu.removeAttribute("open"));
    });

    document.addEventListener("click", (event) => {
      if (menu.open && !menu.contains(event.target)) menu.removeAttribute("open");
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* Visitors who arrive from an AI answer get their own App Store campaign token, so App Analytics
     can count their downloads. Nothing leaves the page: the flag lives in this tab's sessionStorage.
     The two bedtime guides keep their own pooled token (ct=rg26guide) and are left alone. */
  try {
    const aiHosts = /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|bard\.google\.com|copilot\.microsoft\.com|claude\.ai|meta\.ai|grok\.com|you\.com|phind\.com|kagi\.com)$/;
    const source = (new URLSearchParams(window.location.search).get("utm_source") || "").toLowerCase();
    let referrerHost = "";
    try { referrerHost = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch (error) { referrerHost = ""; }
    const fromAi = aiHosts.test(source) || /^(chatgpt|openai|perplexity|gemini|copilot|claude)/.test(source) || aiHosts.test(referrerHost);
    if (fromAi) window.sessionStorage.setItem("twilockFromAi", "1");
    if (window.sessionStorage.getItem("twilockFromAi") === "1") {
      document.querySelectorAll('a[href*="apps.apple.com"][href*="ct=site-pages"]').forEach((link) => {
        link.href = link.href.replace("ct=site-pages", "ct=ai-answer");
      });
    }
  } catch (error) {
    /* Storage can be blocked; the plain site-pages link still works. */
  }

  window.__twMotion = true;
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    root.classList.remove("js");
    window.addEventListener("scroll", () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    }, { passive: true });
    return;
  }

  const splitWords = (element) => {
    const words = element.textContent.trim().split(/\s+/);
    element.textContent = "";
    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "word";
      span.style.setProperty("--i", String(index));
      span.textContent = word;
      element.appendChild(span);
      if (index < words.length - 1) element.appendChild(document.createTextNode(" "));
    });
    return element.querySelectorAll(".word");
  };

  document.querySelectorAll(".section-heading h2, .final-cta h2").forEach((heading) => {
    if (heading.children.length) return;
    splitWords(heading);
    heading.classList.add("split", "split-grad");
    if (window.__twWords) window.__twWords(heading);
  });

  document.querySelectorAll(".strict-copy h2, .founder-band h2, .privacy-summary-copy h2, .article-body > h2").forEach((heading) => {
    if (heading.children.length) return;
    splitWords(heading);
    heading.classList.add("split");
  });

  const fills = [];
  document.querySelectorAll(".problem-statement .large-copy, .commitment-panel blockquote").forEach((block) => {
    if (block.children.length) return;
    block.classList.add("fill");
    fills.push({ block, words: splitWords(block) });
  });

  const tickClock = (node) => {
    if (!node) return;
    const target = node.textContent.trim();
    const match = target.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return;
    const total = Number(match[1]) * 60 + Number(match[2]);
    const start = performance.now();
    const duration = 1200;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(total * eased);
      node.textContent = `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
      if (t < 1) requestAnimationFrame(step);
      else node.textContent = target;
    };
    requestAnimationFrame(step);
  };

  const mark = (selector, type) => {
    document.querySelectorAll(selector).forEach((element) => {
      if (!element.dataset.reveal) element.dataset.reveal = type;
    });
  };

  const staggered = [
    ".steps > .step",
    ".privacy-points > .privacy-point",
    ".difference-grid > .difference-item",
    ".pricing-grid > .pricing-card",
    ".editorial-cards > .editorial-card",
    ".problem-points > .problem-point",
    ".faq-list > details",
    ".verdict-grid > *",
    ".pros-cons-grid > *",
    ".support-grid > *",
    ".trust-row > span",
    ".timeline > .timeline-point",
    ".footer-grid > *",
    ".strict-copy .check-list > li",
    ".source-list > li",
  ].join(",");
  document.querySelectorAll(staggered).forEach((element) => {
    element.dataset.reveal = element.matches(".timeline-point") ? "dot" : "card";
    const index = Array.prototype.indexOf.call(element.parentElement.children, element);
    element.style.setProperty("--i", String(index % 8));
  });

  mark(".section-heading, .problem-statement > div:first-child, .strict-copy, .privacy-summary-copy, .founder-band > div, .article-body > h2, .product-review-header", "lift");
  mark(".commitment-panel, .final-cta, .timeline, .comparison-table-wrap, .direct-answer, .callout, .methodology, .disclosure", "panel");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const element = entry.target;
      if (entry.isIntersecting) {
        if (element.classList.contains("is-in")) return;
        element.classList.add("is-in");
        if (element.matches(".problem-point")) tickClock(element.querySelector(".time"));
      } else if (entry.boundingClientRect.top > 0) {
        element.classList.remove("is-in");
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });

  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));

  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);

  const stepsList = document.querySelector(".steps");
  let beam = null;
  if (stepsList) {
    beam = document.createElement("div");
    beam.className = "steps-beam";
    beam.setAttribute("aria-hidden", "true");
    stepsList.appendChild(beam);
  }

  document.querySelectorAll(".faq-list details").forEach((item) => {
    const summary = item.querySelector("summary");
    const body = item.querySelector("summary + *");
    if (!summary || !body) return;
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      if (item.dataset.animating) return;
      item.dataset.animating = "1";
      if (!item.open) {
        item.open = true;
        const height = body.scrollHeight;
        body.animate([{ height: "0px", opacity: 0 }, { height: `${height}px`, opacity: 1 }], { duration: 480, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }).onfinish = () => {
          delete item.dataset.animating;
        };
      } else {
        item.classList.add("is-closing");
        const height = body.scrollHeight;
        body.animate([{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }).onfinish = () => {
          item.open = false;
          item.classList.remove("is-closing");
          delete item.dataset.animating;
        };
      }
    });
  });

  const ambient = document.createElement("div");
  ambient.className = "ambient";
  ambient.setAttribute("aria-hidden", "true");
  ambient.innerHTML = "<span></span><span></span><span></span>";
  document.body.prepend(ambient);
  const orbs = ambient.querySelectorAll("span");

  const layers = [
    [".panel-luno, .final-luno", 0.1],
    [".step-number, .difference-index, .privacy-point-number, .problem-point .time", 0.07],
    [".section-heading .kicker, .section-heading p, .strict-copy > p, .founder-copy", 0.035],
    [".section-heading h2, .strict-copy h2, .privacy-summary-copy h2, .founder-band h2, .final-cta h2", 0.055],
    [".timeline-dot", 0.04],
    [".hero-copy, .hero-actions", -0.06],
  ];
  const drifters = [];
  layers.forEach(([selector, depth]) => {
    document.querySelectorAll(selector).forEach((element) => drifters.push({ element, depth }));
  });

  let lastY = window.scrollY;
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = window.scrollY;
    const viewport = window.innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - viewport);
    progressBar.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;

    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
      if (y > lastY + 6 && y > 480 && !(menu && menu.open)) header.classList.add("is-hidden");
      if (y < lastY - 6 || y < 480) header.classList.remove("is-hidden");
    }
    lastY = y;

    if (hero) {
      const progress = Math.min(1, y / (hero.offsetHeight || 1));
      hero.style.setProperty("--p", progress.toFixed(3));
    }

    fills.forEach(({ block, words }) => {
      const rect = block.getBoundingClientRect();
      const start = viewport * 0.9;
      const end = viewport * 0.42;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const lit = Math.round(progress * words.length);
      words.forEach((word, index) => word.classList.toggle("lit", index < lit));
    });

    const offsets = drifters.map(({ element }) => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom < -300 || rect.top > viewport + 300) return null;
      return rect.top + rect.height / 2 - viewport / 2;
    });
    drifters.forEach(({ element, depth }, index) => {
      if (offsets[index] === null) return;
      element.style.translate = `0 ${(offsets[index] * -depth).toFixed(1)}px`;
    });

    if (stepsList && beam) {
      const rect = stepsList.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (viewport * 0.6 - rect.top) / rect.height));
      beam.style.transform = `scaleY(${progress.toFixed(4)})`;
      const reach = progress * rect.height;
      stepsList.querySelectorAll(".step").forEach((step) => {
        step.classList.toggle("is-lit", step.offsetTop + 100 <= reach);
      });
    }

    if (orbs.length === 3) {
      orbs[0].style.translate = `${(Math.sin(y / 900) * 140).toFixed(1)}px ${(y * -0.12 % 900).toFixed(1)}px`;
      orbs[1].style.translate = `${(Math.cos(y / 700) * -160).toFixed(1)}px ${(Math.sin(y / 1100) * 180).toFixed(1)}px`;
      orbs[2].style.translate = `${(Math.sin(y / 1300) * 220).toFixed(1)}px ${(Math.cos(y / 800) * 120).toFixed(1)}px`;
      orbs[2].style.scale = (1 + Math.sin(y / 1000) * 0.18).toFixed(3);
    }
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  if (canHover) {
    document.querySelectorAll(".editorial-card, .pricing-card, .difference-item").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        card.style.setProperty("--ry", `${((x / rect.width) - 0.5) * 5}deg`);
        card.style.setProperty("--rx", `${(0.5 - (y / rect.height)) * 5}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    document.querySelectorAll(".app-store-button").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        button.style.translate = `${(dx * 0.18).toFixed(1)}px ${(dy * 0.28).toFixed(1)}px`;
      });
      button.addEventListener("pointerleave", () => {
        button.style.translate = "0 0";
      });
    });
  }
})();

(() => {
  const planner = document.getElementById("timing");
  const lengthSelect = document.getElementById("planner-length");
  const askSelect = document.getElementById("planner-ask");
  if (!planner || !lengthSelect || !askSelect) return;
  const part = (name) => planner.querySelector(`[data-planner="${name}"]`);
  const startMinutes = 22 * 60 + 30;
  const askOffsets = [1, 5, 10, 20, 30, 60, 90];
  const clock = (offset) => {
    const total = (startMinutes + offset) % 1440;
    const hour = Math.floor(total / 60) % 12 || 12;
    return `${hour}:${String(total % 60).padStart(2, "0")} ${total >= 720 ? "PM" : "AM"}`;
  };
  const span = (minutes) => {
    if (minutes < 60) return minutes === 1 ? "1 minute" : `${minutes} minutes`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    const hourText = hours === 1 ? "1 hour" : `${hours} hours`;
    return rest ? `${hourText} ${rest} minutes` : hourText;
  };
  const askLabel = (offset) => `${span(offset)} in (${clock(offset)})`;
  const fillAskOptions = (length) => {
    const previous = Number(askSelect.value);
    const valid = askOffsets.filter((offset) => offset < length);
    askSelect.textContent = "";
    valid.forEach((offset) => {
      const option = document.createElement("option");
      option.value = String(offset);
      option.textContent = askLabel(offset);
      askSelect.appendChild(option);
    });
    askSelect.value = String(valid.includes(previous) ? previous : valid[valid.length - 1]);
  };
  const render = () => {
    const length = Number(lengthSelect.value);
    const choice = planner.querySelector('input[name="planner-wait"]:checked').value;
    const wait = choice === "none" ? null : Number(choice);
    const ask = Number(askSelect.value);
    const fires = wait !== null && ask + wait < length;
    const access = fires ? ask + wait : length;
    const early = length - access;
    part("end").textContent = clock(length);
    part("blocked").style.width = `${(100 * access) / length}%`;
    part("askmark").style.left = `${(100 * ask) / length}%`;
    part("askmark").hidden = wait === null;
    askSelect.disabled = wait === null;
    part("blockedfor").textContent = span(access);
    part("early").textContent = span(early);
    part("earlykey").hidden = !fires;
    part("time").textContent = fires ? clock(access) : clock(length);
    if (fires) {
      part("label").textContent = "Earliest early unlock";
      part("explain").textContent = `You start the unlock timer at ${clock(ask)} and confirm it. The ${wait} minute wait ends at ${clock(access)}. Then open Twilock to unblock your apps. Until you do, the feed stays blocked. That is up to ${span(early)} before the scheduled end at ${clock(length)}.`;
    } else if (wait === null) {
      part("label").textContent = "Block ends";
      part("explain").textContent = `Early unlock is off for this block, so it runs to its scheduled end at ${clock(length)}. Before a block starts, you can still skip it or push it back from Home.`;
    } else {
      part("label").textContent = "Block ends";
      part("explain").textContent = `A ${wait} minute wait started at ${clock(ask)} can’t finish before the block ends at ${clock(length)}, so Twilock doesn’t offer early unlock here. The block runs to its end.`;
    }
  };
  lengthSelect.addEventListener("change", () => {
    fillAskOptions(Number(lengthSelect.value));
    render();
  });
  askSelect.addEventListener("change", render);
  planner.querySelectorAll('input[name="planner-wait"]').forEach((input) => input.addEventListener("change", render));
  fillAskOptions(Number(lengthSelect.value));
  render();
})();
