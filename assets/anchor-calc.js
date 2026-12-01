(function () {
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";

  const TXT = {
    en: {
      safe: "Low Risk · Natural link velocity for domain age",
      mod: "Moderate Risk · Maintain strict anchor diversity and tiering",
      high: "High Velocity Risk! Extend timeline to at least {m} months or build authority first",
      linksMo: "links / mo",
      totalNew: "new RDs needed",
      copiedLink: "Share link copied!",
      copiedMd: "Anchor plan (Markdown) copied!",
      copiedCsv: "Anchor plan (CSV) copied!",
      cats: {
        branded: { name: "Branded", desc: "Brand name variations" },
        naked: { name: "Naked URL", desc: "Raw domain or page URL" },
        generic: { name: "Generic / Action", desc: "Natural non-keyword anchors" },
        hybrid: { name: "Brand + Keyword", desc: "Safest relevance booster" },
        partial: { name: "Partial / LSI", desc: "Long-tail & phrase variants" },
        exact: { name: "Exact Match", desc: "Target commercial keyword" }
      },
      generics: ["click here", "this guide", "learn more", "visit website", "source"],
      partialTpl: ["best {kw} guide", "how {kw} works", "{kw} comparison"]
    },
    ru: {
      safe: "Низкий риск · Безопасный темп прироста для возраста домена",
      mod: "Умеренный риск · Строго соблюдайте разнообразие анкоров и доноров",
      high: "Высокий риск фильтра! Увеличьте горизонт минимум до {m} мес. или усильте бренд",
      linksMo: "ссылок / мес.",
      totalNew: "новых доменов нужно",
      copiedLink: "Ссылка скопирована!",
      copiedMd: "План анкоров (Markdown) скопирован!",
      copiedCsv: "CSV для таблицы скопирован!",
      cats: {
        branded: { name: "Брендовые", desc: "Название бренда и домена" },
        naked: { name: "Безанкорные (URL)", desc: "Чистая ссылка на сайт/страницу" },
        generic: { name: "Общие (Тут / Источник)", desc: "Естественные слова-указатели" },
        hybrid: { name: "Бренд + Ключ", desc: "Безопасное усиление релевантности" },
        partial: { name: "Разбавленные (LSI)", desc: "Хвостовые и синонимичные фразы" },
        exact: { name: "Точное вхождение", desc: "Прямой коммерческий ключ" }
      },
      generics: ["подробнее тут", "источник", "на сайте", "читать обзор", "смотреть здесь"],
      partialTpl: ["расчёт {kw}", "инструмент {kw}", "примеры и {kw}"]
    }
  }[lang];

  const COLORS = {
    branded: "#2563eb",
    naked: "#0ea5e9",
    generic: "#64748b",
    hybrid: "#8b5cf6",
    partial: "#10b981",
    exact: "#f59e0b"
  };

  // Ratios [branded, naked, generic, hybrid, partial, exact] summing to 100
  const MATRIX = {
    home: {
      safe: [50, 25, 15, 6, 3, 1],
      bal:  [45, 20, 15, 10, 7, 3],
      agg:  [40, 18, 12, 12, 12, 6]
    },
    commercial: {
      safe: [35, 20, 20, 10, 11, 4],
      bal:  [30, 15, 15, 12, 18, 10],
      agg:  [22, 12, 12, 14, 22, 18]
    },
    blog: {
      safe: [25, 30, 25, 5, 13, 2],
      bal:  [22, 25, 23, 7, 18, 5],
      agg:  [18, 20, 20, 10, 22, 10]
    }
  };

  const els = {
    curRd: document.getElementById("curRd"),
    tgtRd: document.getElementById("tgtRd"),
    months: document.getElementById("months"),
    age: document.getElementById("domainAge"),
    cost: document.getElementById("linkCost"),
    currency: document.getElementById("currency"),
    pageType: document.getElementById("pageType"),
    riskTier: document.getElementById("riskTier"),
    brand: document.getElementById("brandName"),
    kw: document.getElementById("targetKw"),
    url: document.getElementById("targetUrl"),
    outGap: document.getElementById("out-gap"),
    outVel: document.getElementById("out-vel"),
    outMoBudget: document.getElementById("out-mobudget"),
    outTotBudget: document.getElementById("out-totbudget"),
    riskBanner: document.getElementById("risk-banner"),
    stackedBar: document.getElementById("stacked-bar"),
    anchorRows: document.getElementById("anchor-rows"),
    copyLinkBtn: document.getElementById("btn-copy-link"),
    copyMdBtn: document.getElementById("btn-copy-md"),
    copyCsvBtn: document.getElementById("btn-copy-csv"),
    status: document.getElementById("copy-status")
  };

  let latestPlan = [];

  function fmtMoney(n) {
    const c = els.currency.value || "$";
    const s = Math.round(n).toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
    return c === "$" || c === "€" ? `${c}${s}` : `${s} ${c}`;
  }

  function cleanUrl(u) {
    return (u || "https://example.com/").trim();
  }

  function buildExamples(key) {
    const brand = (els.brand.value || "Brand").trim();
    const kw = (els.kw.value || "seo tools").trim();
    const url = cleanUrl(els.url.value);
    const bare = url.replace(/^https?:\/\//, "").replace(/\/$/, "");

    switch (key) {
      case "branded": return `${brand}, ${bare.split("/")[0]}`;
      case "naked": return `${url}, ${bare}`;
      case "generic": return `${TXT.generics[0]}, ${TXT.generics[1]}, ${TXT.generics[2]}`;
      case "hybrid": return `${brand} ${kw}, ${kw} (${brand})`;
      case "partial": return TXT.partialTpl.map(t => t.replace("{kw}", kw)).join(", ");
      case "exact": return `${kw}`;
      default: return "";
    }
  }

  function calculate() {
    const curRd = Math.max(0, parseInt(els.curRd.value, 10) || 0);
    const tgtRd = Math.max(0, parseInt(els.tgtRd.value, 10) || 0);
    const months = Math.max(1, parseInt(els.months.value, 10) || 1);
    const cost = Math.max(0, parseFloat(els.cost.value) || 0);
    const age = els.age.value;
    const pageType = els.pageType.value;
    const riskTier = els.riskTier.value;

    const gap = Math.max(0, tgtRd - curRd);
    const velocity = gap / months;
    const moBudget = velocity * cost;
    const totBudget = gap * cost;

    // Velocity safety threshold
    let safeCap = 18;
    if (age === "new") safeCap = 8;
    else if (age === "growing") safeCap = 20;
    else safeCap = Math.max(40, Math.round(curRd * 0.25));

    els.outGap.textContent = gap.toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
    els.outVel.textContent = velocity.toFixed(1).replace(/\.0$/, "");
    els.outMoBudget.textContent = fmtMoney(moBudget);
    els.outTotBudget.textContent = fmtMoney(totBudget);

    els.riskBanner.className = "val-banner";
    if (velocity <= safeCap * 0.85 || gap === 0) {
      els.riskBanner.classList.add("val-ok");
      els.riskBanner.textContent = TXT.safe;
    } else if (velocity <= safeCap * 1.35) {
      els.riskBanner.classList.add("val-warn");
      els.riskBanner.textContent = TXT.mod;
    } else {
      els.riskBanner.classList.add("val-danger");
      const recMonths = Math.max(months + 1, Math.ceil(gap / safeCap));
      els.riskBanner.textContent = TXT.high.replace("{m}", recMonths);
    }

    const keys = ["branded", "naked", "generic", "hybrid", "partial", "exact"];
    const pcts = MATRIX[pageType][riskTier];
    let counts = pcts.map(p => Math.round((gap * p) / 100));

    // Reconcile rounding difference on the largest bucket (index 0)
    const sum = counts.reduce((a, b) => a + b, 0);
    if (gap > 0 && sum !== gap) {
      counts[0] = Math.max(0, counts[0] + (gap - sum));
    }

    // Render stacked bar
    els.stackedBar.innerHTML = keys.map((k, i) =>
      `<div style="width:${pcts[i]}%;background:${COLORS[k]};" title="${TXT.cats[k].name}: ${pcts[i]}%"></div>`
    ).join("");

    // Render breakdown rows & store plan
    latestPlan = [];
    els.anchorRows.innerHTML = keys.map((k, i) => {
      const ex = buildExamples(k);
      latestPlan.push({
        category: TXT.cats[k].name,
        pct: pcts[i],
        count: counts[i],
        examples: ex
      });
      return `
        <tr>
          <td><span class="dot" style="background:${COLORS[k]};"></span><strong>${TXT.cats[k].name}</strong><div class="hint">${TXT.cats[k].desc}</div></td>
          <td><strong>${pcts[i]}%</strong></td>
          <td><strong>${counts[i]}</strong></td>
          <td style="font-size:0.83rem;color:var(--text-muted);">${escHtml(ex)}</td>
        </tr>`;
    }).join("");
  }

  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function getShareUrl() {
    const p = new URLSearchParams({
      cr: els.curRd.value,
      tr: els.tgtRd.value,
      m: els.months.value,
      a: els.age.value,
      c: els.cost.value,
      cur: els.currency.value,
      pt: els.pageType.value,
      rt: els.riskTier.value,
      b: els.brand.value,
      kw: els.kw.value,
      u: els.url.value
    });
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }

  function applyQuery() {
    const p = new URLSearchParams(window.location.search);
    if (!p.toString()) return;
    const map = { cr: "curRd", tr: "tgtRd", m: "months", a: "age", c: "cost", cur: "currency", pt: "pageType", rt: "riskTier", b: "brand", kw: "kw", u: "url" };
    Object.entries(map).forEach(([k, prop]) => {
      if (p.has(k) && els[prop]) els[prop].value = p.get(k);
    });
  }

  function flash(msg) {
    els.status.textContent = msg;
    setTimeout(() => { els.status.textContent = ""; }, 2600);
  }

  [els.curRd, els.tgtRd, els.months, els.age, els.cost, els.currency, els.pageType, els.riskTier, els.brand, els.kw, els.url]
    .forEach(el => el.addEventListener("input", calculate));

  els.copyLinkBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(getShareUrl()).then(() => flash(TXT.copiedLink));
  });

  els.copyMdBtn.addEventListener("click", () => {
    const rows = latestPlan.map(r => `| ${r.category} | ${r.pct}% | ${r.count} | ${r.examples} |`).join("\n");
    const md = [
      `## Anchor & Velocity Plan (${els.outGap.textContent} RDs @ ${els.outVel.textContent}/mo)`,
      `- Monthly Budget: ${els.outMoBudget.textContent} | Total: ${els.outTotBudget.textContent}`,
      ``,
      `| Anchor Type | Share | Links | Example Texts |`,
      `|---|---|---|---|`,
      rows,
      ``,
      `Generated via DataScienceWorkshops.org & Anton Cherevashko (https://cherevashko.com/)`
    ].join("\n");
    navigator.clipboard.writeText(md).then(() => flash(TXT.copiedMd));
  });

  els.copyCsvBtn.addEventListener("click", () => {
    const header = "Anchor Type,Share %,Link Count,Example Anchor Texts";
    const lines = latestPlan.map(r => `"${r.category}",${r.pct}%,${r.count},"${r.examples.replace(/"/g, '""')}"`);
    navigator.clipboard.writeText([header, ...lines].join("\n")).then(() => flash(TXT.copiedCsv));
  });

  applyQuery();
  calculate();
})();