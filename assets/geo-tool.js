(function () {
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";

  const CHECKLIST = {
    en: [
      // Pillar 0: Access
      { id: "c1", p: 0, impact: "High", title: "Search AI bots allowed (OAI-SearchBot, Claude-SearchBot, PerplexityBot)", fix: "Allow search retrieval user-agents in robots.txt and verify WAF/CDN does not block their IPs." },
      { id: "c2", p: 0, impact: "High", title: "Core content & tables rendered in initial HTML (SSR / Static)", fix: "Ensure main copy, pricing, and HTML tables load server-side without requiring client JS execution." },
      { id: "c3", p: 0, impact: "High", title: "No aggressive bot challenges (HTTP 200 & fast TTFB < 500ms)", fix: "Whitelist verified AI search crawlers from Cloudflare/WAF JS challenges." },
      { id: "c4", p: 0, impact: "Med",  title: "XML Sitemap with accurate <lastmod> timestamps", fix: "Keep sitemap.xml updated with real content modification dates so retrieval bots re-crawl fresh pages." },
      { id: "c5", p: 0, impact: "Med",  title: "Curated /llms.txt published at domain root", fix: "Deploy a concise Markdown /llms.txt pointing AI agents to flagship guides, docs, and pricing." },
      // Pillar 1: Citability
      { id: "c6", p: 1, impact: "High", title: "Answer-first 40–60 word summaries below key headings", fix: "Place a direct, factual definition or takeaway immediately under H2/H3 headings before expanding." },
      { id: "c7", p: 1, impact: "High", title: "Original data, benchmarks, case studies, or proprietary metrics", fix: "Publish unique statistics, pricing ranges, or test results that LLMs must cite as a primary source." },
      { id: "c8", p: 1, impact: "Med",  title: "Structured HTML comparison tables (<table>) & clear lists", fix: "Convert dense paragraphs comparing options into semantic <table> markup and numbered steps." },
      { id: "c9", p: 1, impact: "Med",  title: "Concrete entities, dates, and units instead of vague claims", fix: "Replace generic claims ('fast', 'affordable') with verifiable specs, years, and clear thresholds." },
      { id: "c10", p: 1, impact: "Med", title: "Conversational & comparison subheadings matching user prompts", fix: "Structure H2/H3 around real buyer questions ('X vs Y', 'Cost of...', 'How to choose...')." },
      // Pillar 2: Entities & Schema
      { id: "c11", p: 2, impact: "High", title: "Organization & Person JSON-LD with verified sameAs links", fix: "Add Organization and Author Person schema linking LinkedIn, GitHub, Wikidata, and official profiles." },
      { id: "c12", p: 2, impact: "Med",  title: "Connected @id / @graph entity architecture across pages", fix: "Connect Article/Product schema to permanent Organization and Author @id anchors." },
      { id: "c13", p: 2, impact: "High", title: "Transparent author bios with real credentials (E-E-A-T)", fix: "Display verifiable years of experience, awards, and real profile links on every expert page." },
      { id: "c14", p: 2, impact: "Med",  title: "Consistent brand positioning & facts across About/Homepage", fix: "Align brand description, founding year, services, and NAP consistently on-site." },
      { id: "c15", p: 2, impact: "Med",  title: "Descriptive image alt text & text summaries near charts", fix: "Include concise text takeaways next to infographics/charts since retrieval pipelines parse text first." },
      // Pillar 3: Off-Site Authority
      { id: "c16", p: 3, impact: "High", title: "Brand citations on authoritative industry media & blogs", fix: "Earn editorial mentions and expert quotes on trusted niche publications (not just bare links)." },
      { id: "c17", p: 3, impact: "High", title: "Presence in independent 'Best of' comparisons & review platforms", fix: "Build verified profiles and reviews on G2, Capterra, Trustpilot, Clutch, or local directories." },
      { id: "c18", p: 3, impact: "Med",  title: "Authentic mentions in Reddit, forums & Q&A communities", fix: "Participate genuinely in relevant Reddit/forum threads where LLMs source consensus sentiment." },
      { id: "c19", p: 3, impact: "Med",  title: "Strong brand-to-category association across external web", fix: "Ensure third-party bios repeat your core category phrase alongside your brand name." },
      { id: "c20", p: 3, impact: "Med",  title: "Quarterly freshness updates on commercial & flagship pages", fix: "Update benchmarks, pricing, and 'dateModified' regularly on money and pillar pages." }
    ],
    ru: [
      // Pillar 0: Доступ
      { id: "c1", p: 0, impact: "High", title: "Открыт доступ поисковым AI-ботам (OAI-SearchBot, Claude-SearchBot, PerplexityBot)", fix: "Разрешите поисковых ИИ-краулеров в robots.txt и убедитесь, что WAF/CDN не режет их запросы." },
      { id: "c2", p: 0, impact: "High", title: "Контент и таблицы отдаются в исходном HTML (SSR / статика)", fix: "Убедитесь, что основной текст, цены и таблицы видны в исходном коде без выполнения тяжёлого JS." },
      { id: "c3", p: 0, impact: "High", title: "Нет блокировок WAF/Cloudflare и быстрый ответ сервера (HTTP 200)", fix: "Исключите верифицированных AI-ботов из JS-капчи и агрессивного rate-limit на сервере." },
      { id: "c4", p: 0, impact: "Med",  title: "Актуальный sitemap.xml с честными датами <lastmod>", fix: "Обновляйте тег <lastmod> только при реальном изменении контента для быстрой переиндексации." },
      { id: "c5", p: 0, impact: "Med",  title: "Размещён структурированный файл /llms.txt в корне домена", fix: "Добавьте /llms.txt с картой ключевых разделов, документации, услуг и цен в Markdown." },
      // Pillar 1: Цитируемость
      { id: "c6", p: 1, impact: "High", title: "Прямой ответ (40–60 слов) сразу под ключевыми заголовками H2/H3", fix: "Давайте чёткое определение или вывод в первом абзаце раздела до перехода к деталям." },
      { id: "c7", p: 1, impact: "High", title: "Есть уникальные данные, исследования, кейсы или бенчмарки", fix: "Публикуйте авторские замеры, цифры и статистику, на которые ИИ вынужден ссылаться как на первоисточник." },
      { id: "c8", p: 1, impact: "Med",  title: "Сравнительные HTML-таблицы (<table>) и чёткие списки", fix: "Оформляйте сравнения, тарифы и характеристики в семантические теги <table>, а не в картинки." },
      { id: "c9", p: 1, impact: "Med",  title: "Конкретные факты, даты и единицы измерения вместо «воды»", fix: "Заменяйте общие фразы («быстро», «недорого») на проверяемые цифры, сроки и границы." },
      { id: "c10", p: 1, impact: "Med", title: "Подзаголовки сформулированы под реальные промпты и сравнения", fix: "Используйте формулировки вроде «X против Y», «Сколько стоит...», «Как выбрать...»." },
      // Pillar 2: Сущности и разметка
      { id: "c11", p: 2, impact: "High", title: "Микроразметка Organization и Person с подтверждёнными sameAs", fix: "Свяжите сущности компании и автора со страницами в LinkedIn, GitHub, медиа и справочниках." },
      { id: "c12", p: 2, impact: "Med",  title: "Связанный граф разметки через @id и @graph", fix: "Ссылайтесь в статьях и товарах на единый @id издателя и автора." },
      { id: "c13", p: 2, impact: "High", title: "Прозрачное авторство и подтверждённый опыт (E-E-A-T)", fix: "Указывайте реальный стаж, кейсы, регалии и ссылки на верифицируемые профили эксперта." },
      { id: "c14", p: 2, impact: "Med",  title: "Единые факты о бренде на главной, «О компании» и в Schema", fix: "Синхронизируйте название, год основания, услуги, контакты и позиционирование на всём сайте." },
      { id: "c15", p: 2, impact: "Med",  title: "Текстовые выводы рядом с графиками и понятные alt-атрибуты", fix: "Дублируйте ключевые выводы инфографики текстом — RAG-системы в первую очередь парсят текст." },
      // Pillar 3: Внешний авторитет
      { id: "c16", p: 3, impact: "High", title: "Упоминания бренда в авторитетных профильных СМИ и блогах", fix: "Добывайте редакционные цитаты и публикации (безанкорные упоминания бренда тоже влияют на LLM)." },
      { id: "c17", p: 3, impact: "High", title: "Присутствие в независимых рейтингах, подборках и отзовиках", fix: "Прокачивайте карточки и отзывы на G2, Clutch, Trustpilot, Google Картах и отраслевых каталогах." },
      { id: "c18", p: 3, impact: "Med",  title: "Естественные обсуждения на форумах, Reddit, Habr, Q&A", fix: "Участвуйте в профильных ветках обсуждений, откуда нейросети берут социальный консенсус." },
      { id: "c19", p: 3, impact: "Med",  title: "Чёткая связка «Бренд + Категория» на внешних площадках", fix: "Следите, чтобы во всех внешних описаниях рядом с брендом стояла ваша основная ниша." },
      { id: "c20", p: 3, impact: "Med",  title: "Регулярная актуализация флагманских гайдов и цен (Freshness)", fix: "Обновляйте цифры, год, прайсы и dateModified минимум раз в квартал." }
    ]
  }[lang];

  const PILLARS = lang === "ru"
    ? ["Доступ ботов и HTML", "Цитируемость контента", "Сущности и E-E-A-T", "Внешние сигналы бренда"]
    : ["AI Access & Rendering", "Content Citability", "Entities & E-E-A-T", "Off-Site Brand Signals"];

  const TXT = {
    en: {
      tierLow: "Low AI Visibility — High risk of being skipped by ChatGPT, Perplexity & AI Overviews.",
      tierMid: "Developing GEO Foundation — Close high-impact gaps to win consistent citations.",
      tierHigh: "Strong AI Search Readiness — Well-positioned for LLM retrieval and citations.",
      allDone: "All 20 GEO checks completed! Your site meets 2026 AI search readiness standards.",
      copied: "Copied to clipboard!",
      titlePh: "Page Title",
      urlPh: "https://example.com/page",
      descPh: "Concise description of what this page covers",
      remove: "Remove"
    },
    ru: {
      tierLow: "Низкая готовность к AI-поиску — нейросети с высокой вероятностью проигнорируют сайт.",
      tierMid: "Базовый уровень GEO — закройте приоритетные пункты High Impact для стабильного цитирования.",
      tierHigh: "Высокая готовность к AI-поиску — сайт отлично подготовлен для индексации и цитат в LLM.",
      allDone: "Все 20 критериев выполнены! Сайт полностью соответствует стандартам GEO 2026 года.",
      copied: "Скопировано в буфер!",
      titlePh: "Название страницы",
      urlPh: "https://example.com/page",
      descPh: "Краткое описание сути страницы",
      remove: "Удалить"
    }
  }[lang];

  const BOTS = [
    { id: "OAI-SearchBot", role: "search", label: "OAI-SearchBot (ChatGPT Search)" },
    { id: "ChatGPT-User", role: "search", label: "ChatGPT-User (User Fetch)" },
    { id: "Claude-SearchBot", role: "search", label: "Claude-SearchBot (Claude Search)" },
    { id: "Claude-User", role: "search", label: "Claude-User (User Fetch)" },
    { id: "PerplexityBot", role: "search", label: "PerplexityBot (Perplexity Search)" },
    { id: "Perplexity-User", role: "search", label: "Perplexity-User (User Fetch)" },
    { id: "Applebot", role: "search", label: "Applebot (Siri / Spotlight)" },
    { id: "GPTBot", role: "train", label: "GPTBot (OpenAI Training)" },
    { id: "ClaudeBot", role: "train", label: "ClaudeBot (Anthropic Training)" },
    { id: "Google-Extended", role: "train", label: "Google-Extended (Gemini Training Token)" },
    { id: "Applebot-Extended", role: "train", label: "Applebot-Extended (Apple Training Token)" },
    { id: "CCBot", role: "train", label: "CCBot (Common Crawl)" },
    { id: "meta-externalagent", role: "train", label: "meta-externalagent (Meta AI Training)" },
    { id: "Bytespider", role: "train", label: "Bytespider (ByteDance)" }
  ];

  // State
  const checked = new Set(["c1", "c2", "c3", "c4", "c8", "c13"]);
  const botPolicy = {};
  BOTS.forEach(b => { botPolicy[b.id] = b.role === "search" ? "allow" : "disallow"; });

  let llmsLinks = [
    {
      title: lang === "ru" ? "О компании и методологии" : "About & Methodology",
      url: "https://example.com/about",
      desc: lang === "ru" ? "Профиль компании, ключевая экспертиза и контакты." : "Company overview, credentials, and verified contact info."
    },
    {
      title: lang === "ru" ? "Услуги и тарифы" : "Core Services & Pricing",
      url: "https://example.com/pricing",
      desc: lang === "ru" ? "Актуальные условия, стоимость и форматы работы." : "Transparent service scopes, plans, and deliverables."
    },
    {
      title: lang === "ru" ? "База знаний и исследования" : "Research & Documentation",
      url: "https://example.com/guides",
      desc: lang === "ru" ? "Флагманские руководства, бенчмарки и ответы на частые вопросы." : "Flagship guides, industry benchmarks, and technical docs."
    }
  ];

  // Tab switching
  const tabBtns = document.querySelectorAll("[data-tooltab]");
  const tabPanels = document.querySelectorAll("[data-toolpanel]");
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tooltab;
      tabBtns.forEach(b => b.classList.toggle("active", b.dataset.tooltab === target));
      tabPanels.forEach(p => { p.style.display = p.dataset.toolpanel === target ? "grid" : "none"; });
    });
  });

  // --- TOOL 1: SCORER ---
  const checklistRoot = document.getElementById("geo-checklist");
  const scoreValEl = document.getElementById("geo-score-val");
  const scoreFillEl = document.getElementById("geo-score-fill");
  const scoreBannerEl = document.getElementById("geo-score-banner");
  const pillarBarsEl = document.getElementById("pillar-bars");
  const actionPlanEl = document.getElementById("action-plan");
  const copyScoreBtn = document.getElementById("btn-copy-geo");
  const geoStatusEl = document.getElementById("geo-status");

  function renderChecklist() {
    checklistRoot.innerHTML = PILLARS.map((pName, pIdx) => {
      const items = CHECKLIST.filter(i => i.p === pIdx);
      return `
        <div class="pillar-group">
          <div class="pillar-head">${pIdx + 1}. ${pName}</div>
          ${items.map(it => `
            <label class="chk-row">
              <input type="checkbox" data-chk="${it.id}" ${checked.has(it.id) ? "checked" : ""} />
              <span>${it.title}</span>
              <span class="impact-tag ${it.impact === "High" ? "imp-high" : "imp-med"}">${it.impact}</span>
            </label>
          `).join("")}
        </div>`;
    }).join("");
  }

  function updateScore() {
    const score = checked.size * 5;
    scoreValEl.textContent = `${score} / 100`;
    scoreFillEl.style.width = `${score}%`;

    scoreBannerEl.className = "val-banner";
    if (score < 45) {
      scoreBannerEl.classList.add("val-danger");
      scoreBannerEl.textContent = TXT.tierLow;
      scoreFillEl.style.background = "#dc2626";
    } else if (score < 80) {
      scoreBannerEl.classList.add("val-warn");
      scoreBannerEl.textContent = TXT.tierMid;
      scoreFillEl.style.background = "#f59e0b";
    } else {
      scoreBannerEl.classList.add("val-ok");
      scoreBannerEl.textContent = TXT.tierHigh;
      scoreFillEl.style.background = "#059669";
    }

    pillarBarsEl.innerHTML = PILLARS.map((pName, idx) => {
      const items = CHECKLIST.filter(i => i.p === idx);
      const done = items.filter(i => checked.has(i.id)).length;
      const pct = Math.round((done / items.length) * 100);
      return `
        <div class="pbar-row">
          <div class="pbar-meta"><span>${pName}</span><strong>${done * 5} / 25</strong></div>
          <div class="pbar-track"><div class="pbar-fill" style="width:${pct}%"></div></div>
        </div>`;
    }).join("");

    const missing = CHECKLIST.filter(i => !checked.has(i.id))
      .sort((a, b) => (a.impact === "High" && b.impact !== "High" ? -1 : a.impact !== "High" && b.impact === "High" ? 1 : 0));

    if (missing.length === 0) {
      actionPlanEl.innerHTML = `<div class="val-banner val-ok" style="margin:0;">${TXT.allDone}</div>`;
    } else {
      actionPlanEl.innerHTML = missing.map(m => `
        <div class="fix-item">
          <span class="impact-tag ${m.impact === "High" ? "imp-high" : "imp-med"}">${m.impact}</span>
          <div>
            <div style="font-weight:700;font-size:0.86rem;">${m.title}</div>
            <div class="hint" style="margin-top:2px;">${m.fix}</div>
          </div>
        </div>`).join("");
    }
  }

  checklistRoot.addEventListener("change", e => {
    const id = e.target.dataset.chk;
    if (!id) return;
    if (e.target.checked) checked.add(id);
    else checked.delete(id);
    updateScore();
  });

  document.getElementById("btn-geo-all").addEventListener("click", () => {
    CHECKLIST.forEach(i => checked.add(i.id));
    renderChecklist();
    updateScore();
  });
  document.getElementById("btn-geo-none").addEventListener("click", () => {
    checked.clear();
    renderChecklist();
    updateScore();
  });

  copyScoreBtn.addEventListener("click", () => {
    const missing = CHECKLIST.filter(i => !checked.has(i.id));
    const lines = [
      `# GEO / AI Search Readiness Audit: ${checked.size * 5}/100`,
      `## Priority Fixes (${missing.length})`,
      ...missing.map(m => `- [${m.impact}] ${m.title} — ${m.fix}`),
      ``,
      `Audited with DataScienceWorkshops.org & Anton Cherevashko (https://cherevashko.com/)`
    ];
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      geoStatusEl.textContent = TXT.copied;
      setTimeout(() => { geoStatusEl.textContent = ""; }, 2400);
    });
  });

  // --- TOOL 2: ROBOTS.TXT ---
  const botListEl = document.getElementById("bot-list");
  const robotsOutEl = document.getElementById("robots-output");
  const sitemapInput = document.getElementById("r-sitemap");
  const robotsStatusEl = document.getElementById("robots-status");

  function renderBotToggles() {
    botListEl.innerHTML = BOTS.map(b => `
      <div class="bot-row">
        <div>
          <strong style="font-size:0.85rem;">${b.label}</strong>
          <span class="impact-tag ${b.role === "search" ? "imp-search" : "imp-train"}">${b.role === "search" ? "Search" : "Training"}</span>
        </div>
        <select data-bot="${b.id}" style="width:auto;padding:5px 9px;font-size:0.82rem;">
          <option value="allow" ${botPolicy[b.id] === "allow" ? "selected" : ""}>Allow: /</option>
          <option value="disallow" ${botPolicy[b.id] === "disallow" ? "selected" : ""}>Disallow: /</option>
        </select>
      </div>`).join("");
  }

  function buildRobots() {
    const lines = [
      "# Standard Search Crawlers",
      "User-agent: *",
      "Allow: /",
      ""
    ];
    const allowed = BOTS.filter(b => botPolicy[b.id] === "allow");
    const blocked = BOTS.filter(b => botPolicy[b.id] === "disallow");

    if (allowed.length) {
      lines.push("# Allowed AI Search & Citation Crawlers");
      allowed.forEach(b => {
        lines.push(`User-agent: ${b.id}`);
        lines.push("Allow: /");
        lines.push("");
      });
    }
    if (blocked.length) {
      lines.push("# Opt-Out AI Training Crawlers & Tokens");
      blocked.forEach(b => {
        lines.push(`User-agent: ${b.id}`);
        lines.push("Disallow: /");
        lines.push("");
      });
    }
    const sm = sitemapInput.value.trim();
    if (sm) lines.push(`Sitemap: ${sm}`);
    robotsOutEl.textContent = lines.join("\n");
  }

  document.querySelectorAll("[data-rpreset]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-rpreset]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.rpreset;
      BOTS.forEach(b => {
        if (mode === "all") botPolicy[b.id] = "allow";
        else if (mode === "block") botPolicy[b.id] = "disallow";
        else botPolicy[b.id] = b.role === "search" ? "allow" : "disallow";
      });
      renderBotToggles();
      buildRobots();
    });
  });

  botListEl.addEventListener("change", e => {
    if (!e.target.dataset.bot) return;
    botPolicy[e.target.dataset.bot] = e.target.value;
    buildRobots();
  });
  sitemapInput.addEventListener("input", buildRobots);

  document.getElementById("btn-copy-robots").addEventListener("click", () => {
    navigator.clipboard.writeText(robotsOutEl.textContent).then(() => {
      robotsStatusEl.textContent = TXT.copied;
      setTimeout(() => { robotsStatusEl.textContent = ""; }, 2400);
    });
  });
  document.getElementById("btn-dl-robots").addEventListener("click", () => {
    const blob = new Blob([robotsOutEl.textContent], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "robots.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // --- TOOL 3: LLMS.TXT ---
  const llmsListEl = document.getElementById("llms-links-list");
  const llmsOutEl = document.getElementById("llms-output");
  const llmsStatusEl = document.getElementById("llms-status");

  function escAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  function renderLlmsInputs() {
    llmsListEl.innerHTML = llmsLinks.map((item, idx) => `
      <div class="repeater-item">
        <div class="repeater-head">
          <span>#${idx + 1}</span>
          ${llmsLinks.length > 1 ? `<button type="button" class="btn-xs" data-del-llms="${idx}">${TXT.remove}</button>` : ""}
        </div>
        <div class="field-row">
          <div class="field" style="margin-bottom:8px;"><input type="text" data-lt="${idx}" value="${escAttr(item.title)}" placeholder="${TXT.titlePh}" /></div>
          <div class="field" style="margin-bottom:8px;"><input type="url" data-lu="${idx}" value="${escAttr(item.url)}" placeholder="${TXT.urlPh}" /></div>
        </div>
        <input type="text" data-ld="${idx}" value="${escAttr(item.desc)}" placeholder="${TXT.descPh}" />
      </div>`).join("");
  }

  function buildLlms() {
    const name = document.getElementById("l-brand").value.trim() || "Brand Name";
    const summary = document.getElementById("l-summary").value.trim() || "Concise summary of your site.";
    const section = document.getElementById("l-section").value.trim() || "Core Resources";
    const optUrl = document.getElementById("l-opt-url").value.trim();
    const optTitle = document.getElementById("l-opt-title").value.trim();

    const lines = [
      `# ${name}`,
      ``,
      `> ${summary}`,
      ``,
      `## ${section}`,
      ...llmsLinks.filter(l => l.title || l.url).map(l => `- [${l.title || "Page"}](${l.url || "https://example.com/"})${l.desc ? `: ${l.desc}` : ""}`)
    ];
    if (optUrl && optTitle) {
      lines.push("", "## Optional", `- [${optTitle}](${optUrl})`);
    }
    llmsOutEl.textContent = lines.join("\n");
  }

  document.getElementById("btn-add-llms").addEventListener("click", () => {
    llmsLinks.push({ title: "", url: "", desc: "" });
    renderLlmsInputs();
    buildLlms();
  });

  llmsListEl.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.lt !== undefined) llmsLinks[t.dataset.lt].title = t.value;
    else if (t.dataset.lu !== undefined) llmsLinks[t.dataset.lu].url = t.value;
    else if (t.dataset.ld !== undefined) llmsLinks[t.dataset.ld].desc = t.value;
    buildLlms();
  });

  llmsListEl.addEventListener("click", e => {
    if (e.target.dataset.delLlms !== undefined) {
      llmsLinks.splice(Number(e.target.dataset.delLlms), 1);
      renderLlmsInputs();
      buildLlms();
    }
  });

  ["l-brand", "l-summary", "l-section", "l-opt-title", "l-opt-url"].forEach(id => {
    document.getElementById(id).addEventListener("input", buildLlms);
  });

  document.getElementById("btn-copy-llms").addEventListener("click", () => {
    navigator.clipboard.writeText(llmsOutEl.textContent).then(() => {
      llmsStatusEl.textContent = TXT.copied;
      setTimeout(() => { llmsStatusEl.textContent = ""; }, 2400);
    });
  });
  document.getElementById("btn-dl-llms").addEventListener("click", () => {
    const blob = new Blob([llmsOutEl.textContent], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "llms.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Init
  renderChecklist();
  updateScore();
  renderBotToggles();
  buildRobots();
  renderLlmsInputs();
  buildLlms();
})();