(function () {
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";

  const TXT = {
    en: {
      riskLow: "Low Risk · Rich data uniqueness and safe rollout scale for your domain tier.",
      riskMod: "Moderate Risk · Add dynamic comparison tables, unique metrics, and roll out in monthly batches.",
      riskHigh: "High Scaled-Content Risk! Uniqueness is too low or total URLs exceed safe crawl budget for this DR.",
      mo: "mo",
      sitemaps: "XML sitemap shard(s)",
      copiedLink: "Share link copied!",
      copiedSpec: "pSEO Architecture Spec (Markdown) copied!",
      titleTpl: "{E} in {M} — 2026 Comparison, Pricing & Verified Guide",
      h1Tpl: "Best {E} Options in {M}",
      hubTpl: "Parent Hub: {path} → Category: {path}{eSlug}/ → Leaf: {path}{eSlug}-{mSlug}/"
    },
    ru: {
      riskLow: "Низкий риск · Высокая уникальность данных и безопасный масштаб для вашего траста домена.",
      riskMod: "Умеренный риск · Добавьте динамические таблицы/графики и выкатывайте страницы батчами.",
      riskHigh: "Высокий риск фильтра (Scaled Content Abuse)! Мало уникальных данных или слишком много URL для текущего DR.",
      mo: "мес.",
      sitemaps: "файл(а) sitemap.xml",
      copiedLink: "Ссылка скопирована!",
      copiedSpec: "ТЗ архитектуры pSEO (Markdown) скопировано!",
      titleTpl: "{E} ({M}) — цены, сравнение и характеристики в 2026",
      h1Tpl: "{E} для {M}: обзор и подбор",
      hubTpl: "Хаб: {path} → Ветка: {path}{eSlug}/ → Лист: {path}{eSlug}-{mSlug}/"
    }
  }[lang];

  const PRESETS = {
    saas:  { ent: 50, m1: 40, m2: 1, vol: 35, uniq: 55, dr: "growing", ctr: 7, cr: 2.2, exE: "Slack", exM: "HubSpot", path: "/integrations/" },
    local: { ent: 25, m1: 120, m2: 1, vol: 45, uniq: 45, dr: "growing", ctr: 8, cr: 4.0, exE: lang === "ru" ? "Имплантация зубов" : "Emergency Dentist", exM: lang === "ru" ? "Киев Подол" : "Austin TX", path: "/services/" },
    ecom:  { ent: 120, m1: 65, m2: 1, vol: 25, uniq: 60, dr: "est", ctr: 6, cr: 2.0, exE: lang === "ru" ? "Тормозные колодки" : "Brake Pads", exM: "Toyota Camry 2024", path: "/parts/" },
    vs:    { ent: 60, m1: 59, m2: 1, vol: 50, uniq: 65, dr: "growing", ctr: 9, cr: 2.5, exE: "Notion", exM: "Obsidian", path: "/compare/" },
    tpl:   { ent: 40, m1: 30, m2: 1, vol: 60, uniq: 50, dr: "new", ctr: 7, cr: 3.0, exE: lang === "ru" ? "Договор аренды" : "NDA Template", exM: lang === "ru" ? "IT-компаний" : "SaaS Startups", path: "/templates/" }
  };

  const els = {
    presets: document.querySelectorAll("[data-ppreset]"),
    ent: document.getElementById("p-ent"),
    m1: document.getElementById("p-m1"),
    m2: document.getElementById("p-m2"),
    vol: document.getElementById("p-vol"),
    uniq: document.getElementById("p-uniq"),
    dr: document.getElementById("p-dr"),
    ctr: document.getElementById("p-ctr"),
    cr: document.getElementById("p-cr"),
    exE: document.getElementById("ex-ent"),
    exM: document.getElementById("ex-mod"),
    exPath: document.getElementById("ex-path"),
    outPages: document.getElementById("out-pages"),
    outIndexed: document.getElementById("out-indexed"),
    outBatch: document.getElementById("out-batch"),
    outRollout: document.getElementById("out-rollout"),
    outTraffic: document.getElementById("out-traffic"),
    outLeads: document.getElementById("out-leads"),
    outSitemap: document.getElementById("out-sitemap"),
    riskBanner: document.getElementById("pseo-risk"),
    prevUrl: document.getElementById("prev-url"),
    prevTitle: document.getElementById("prev-title"),
    prevH1: document.getElementById("prev-h1"),
    prevHub: document.getElementById("prev-hub"),
    copySpecBtn: document.getElementById("btn-copy-spec"),
    copyLinkBtn: document.getElementById("btn-copy-link"),
    status: document.getElementById("copy-status")
  };

  function slugify(str) {
    const map = {
      а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"kh",ц:"ts",ч:"ch",ш:"sh",щ:"shch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya",і:"i",ї:"yi",є:"ye",ґ:"g"
    };
    return String(str || "item")
      .toLowerCase()
      .split("")
      .map(c => map[c] !== undefined ? map[c] : c)
      .join("")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item";
  }

  function fmt(n) {
    return Math.round(n).toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
  }

  function calculate() {
    const ent = Math.max(1, parseInt(els.ent.value, 10) || 1);
    const m1 = Math.max(1, parseInt(els.m1.value, 10) || 1);
    const m2 = Math.max(1, parseInt(els.m2.value, 10) || 1);
    const vol = Math.max(0, parseFloat(els.vol.value) || 0);
    const uniq = Math.max(5, Math.min(100, parseFloat(els.uniq.value) || 40));
    const dr = els.dr.value;
    const ctr = Math.max(0.1, Math.min(100, parseFloat(els.ctr.value) || 6));
    const cr = Math.max(0, Math.min(100, parseFloat(els.cr.value) || 0));

    const totalPages = ent * m1 * m2;

    // Batch cap & expected indexation rate by DR + uniqueness
    let batchCap = 800;
    let baseIdx = 0.72;
    let safeMax = 5000;
    if (dr === "new") { batchCap = 250; baseIdx = 0.55; safeMax = 1500; }
    else if (dr === "growing") { batchCap = 1000; baseIdx = 0.76; safeMax = 12000; }
    else { batchCap = 4000; baseIdx = 0.88; safeMax = 100000; }

    const uniqFactor = Math.min(1.08, Math.max(0.35, uniq / 55));
    const estIndexRate = Math.min(0.95, baseIdx * uniqFactor);
    const estIndexed = Math.round(totalPages * estIndexRate);

    const rolloutMonths = Math.max(1, Math.ceil(totalPages / batchCap));
    const shards = Math.max(1, Math.ceil(totalPages / 10000));

    const monthlyTraffic = estIndexed * vol * (ctr / 100);
    const monthlyLeads = monthlyTraffic * (cr / 100);

    els.outPages.textContent = fmt(totalPages);
    els.outIndexed.textContent = `${fmt(estIndexed)} (${Math.round(estIndexRate * 100)}%)`;
    els.outBatch.textContent = fmt(Math.min(totalPages, batchCap));
    els.outRollout.textContent = `${rolloutMonths} ${TXT.mo}`;
    els.outTraffic.textContent = fmt(monthlyTraffic);
    els.outLeads.textContent = fmt(monthlyLeads);
    els.outSitemap.textContent = `${shards} ${TXT.sitemaps}`;

    els.riskBanner.className = "val-banner";
    if (uniq >= 45 && totalPages <= safeMax) {
      els.riskBanner.classList.add("val-ok");
      els.riskBanner.textContent = TXT.riskLow;
    } else if (uniq >= 30 && totalPages <= safeMax * 2.5) {
      els.riskBanner.classList.add("val-warn");
      els.riskBanner.textContent = TXT.riskMod;
    } else {
      els.riskBanner.classList.add("val-danger");
      els.riskBanner.textContent = TXT.riskHigh;
    }

    // Live template preview
    const E = els.exE.value.trim() || "Tool";
    const M = els.exM.value.trim() || "Target";
    let path = els.exPath.value.trim() || "/hub/";
    if (!path.startsWith("/")) path = "/" + path;
    if (!path.endsWith("/")) path = path + "/";
    const eSlug = slugify(E);
    const mSlug = slugify(M);

    els.prevUrl.textContent = `https://yourdomain.com${path}${eSlug}-${mSlug}/`;
    els.prevTitle.textContent = TXT.titleTpl.replace("{E}", E).replace("{M}", M);
    els.prevH1.textContent = TXT.h1Tpl.replace("{E}", E).replace("{M}", M);
    els.prevHub.textContent = TXT.hubTpl.replace(/\{path\}/g, path).replace(/\{eSlug\}/g, eSlug).replace(/\{mSlug\}/g, mSlug);
  }

  function getShareUrl() {
    const p = new URLSearchParams({
      e: els.ent.value,
      m1: els.m1.value,
      m2: els.m2.value,
      v: els.vol.value,
      u: els.uniq.value,
      dr: els.dr.value,
      ctr: els.ctr.value,
      cr: els.cr.value,
      ee: els.exE.value,
      em: els.exM.value,
      ep: els.exPath.value
    });
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }

  function applyQuery() {
    const p = new URLSearchParams(window.location.search);
    if (!p.toString()) return;
    const map = { e: "ent", m1: "m1", m2: "m2", v: "vol", u: "uniq", dr: "dr", ctr: "ctr", cr: "cr", ee: "exE", em: "exM", ep: "exPath" };
    Object.entries(map).forEach(([k, prop]) => {
      if (p.has(k) && els[prop]) els[prop].value = p.get(k);
    });
  }

  function flash(msg) {
    els.status.textContent = msg;
    setTimeout(() => { els.status.textContent = ""; }, 2600);
  }

  els.presets.forEach(btn => {
    btn.addEventListener("click", () => {
      els.presets.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const d = PRESETS[btn.dataset.ppreset];
      if (!d) return;
      els.ent.value = d.ent;
      els.m1.value = d.m1;
      els.m2.value = d.m2;
      els.vol.value = d.vol;
      els.uniq.value = d.uniq;
      els.dr.value = d.dr;
      els.ctr.value = d.ctr;
      els.cr.value = d.cr;
      els.exE.value = d.exE;
      els.exM.value = d.exM;
      els.exPath.value = d.path;
      calculate();
    });
  });

  [els.ent, els.m1, els.m2, els.vol, els.uniq, els.dr, els.ctr, els.cr, els.exE, els.exM, els.exPath]
    .forEach(el => el.addEventListener("input", calculate));

  els.copyLinkBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(getShareUrl()).then(() => flash(TXT.copiedLink));
  });

  els.copySpecBtn.addEventListener("click", () => {
    const spec = [
      `# Programmatic SEO Rollout Specification`,
      `- Total Permutations: ${els.outPages.textContent} URLs`,
      `- Est. Indexed Pages: ${els.outIndexed.textContent}`,
      `- Batch Rollout Pace: ${els.outBatch.textContent} URLs/mo over ${els.outRollout.textContent}`,
      `- XML Sitemap Shards: ${els.outSitemap.textContent}`,
      `- Forecasted Monthly Traffic: ${els.outTraffic.textContent} visits (${els.outLeads.textContent} conversions/mo)`,
      ``,
      `## Sample Template Structure`,
      `- URL: ${els.prevUrl.textContent}`,
      `- Title: ${els.prevTitle.textContent}`,
      `- H1: ${els.prevH1.textContent}`,
      `- Hierarchy: ${els.prevHub.textContent}`,
      ``,
      `Planned via DataScienceWorkshops.org & Anton Cherevashko (https://cherevashko.com/)`
    ].join("\n");
    navigator.clipboard.writeText(spec).then(() => flash(TXT.copiedSpec));
  });

  applyQuery();
  calculate();
})();