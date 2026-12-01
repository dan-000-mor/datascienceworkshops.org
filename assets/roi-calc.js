(function () {
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";

  const I18N = {
    en: {
      mo: "Mo",
      monthWord: "Month",
      notInYear: "12+ mo",
      copiedLink: "Share link copied!",
      copiedReport: "Report copied!",
      spend: "Cumulative SEO Cost",
      profit: "Cumulative Gross Profit",
      summaryTitle: "SEO ROI Forecast Summary",
      modeUplift: "Traffic Uplift",
      modeVolume: "Search Demand",
      extraVisits: "Added Monthly Traffic (at target)",
      estLeads: "Est. Conversions / mo",
      grossRev: "Est. Revenue / mo",
      grossProf: "Gross Profit / mo",
      ppcEquiv: "Google Ads Equivalent / mo",
      breakEvenMo: "Break-Even Timeline",
      roi12: "12-Month Net ROI",
      runRateRoi: "Run-Rate Monthly ROI"
    },
    ru: {
      mo: "Мес",
      monthWord: "Месяц",
      notInYear: "12+ мес.",
      copiedLink: "Ссылка скопирована!",
      copiedReport: "Отчёт скопирован!",
      spend: "Накопленные затраты на SEO",
      profit: "Накопленная валовая прибыль",
      summaryTitle: "Сводка расчёта SEO ROI",
      modeUplift: "Рост трафика (%)",
      modeVolume: "Спрос по семантике",
      extraVisits: "Доп. трафик в мес. (на цели)",
      estLeads: "Новых конверсий / мес.",
      grossRev: "Доп. выручка / мес.",
      grossProf: "Валовая прибыль / мес.",
      ppcEquiv: "Эквивалент в Google Ads / мес.",
      breakEvenMo: "Срок окупаемости",
      roi12: "Чистый ROI за 12 мес.",
      runRateRoi: "ROI после выхода на цель"
    }
  }[lang];

  const PRESETS = {
    ecom: { visits: 8000, uplift: 60, volume: 45000, ctr: 8, conv: 1.8, aov: 95, margin: 42, cpc: 1.1, budget: 1800, speed: "std" },
    local: { visits: 1500, uplift: 110, volume: 12000, ctr: 10, conv: 4.5, aov: 220, margin: 65, cpc: 2.8, budget: 1100, speed: "fast" },
    saas: { visits: 5000, uplift: 80, volume: 30000, ctr: 7, conv: 2.2, aov: 480, margin: 80, cpc: 5.5, budget: 3000, speed: "comp" },
    med: { visits: 3000, uplift: 90, volume: 22000, ctr: 9, conv: 3.8, aov: 260, margin: 60, cpc: 3.4, budget: 1900, speed: "std" },
    b2b: { visits: 2000, uplift: 75, volume: 14000, ctr: 7, conv: 1.5, aov: 1800, margin: 55, cpc: 6.2, budget: 2400, speed: "comp" }
  };

  // Realistic S-curve realization weights for Months 1..12
  const RAMP_CURVES = {
    fast: [0.15, 0.35, 0.60, 0.85, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00],
    std:  [0.05, 0.12, 0.25, 0.42, 0.60, 0.78, 0.90, 0.96, 1.00, 1.00, 1.00, 1.00],
    comp: [0.02, 0.05, 0.10, 0.18, 0.28, 0.42, 0.58, 0.72, 0.85, 0.94, 1.00, 1.00]
  };

  const els = {
    modeBtns: document.querySelectorAll("[data-mode]"),
    presets: document.querySelectorAll("[data-preset]"),
    upliftFields: document.getElementById("mode-uplift-fields"),
    volumeFields: document.getElementById("mode-volume-fields"),
    currency: document.getElementById("currency"),
    visits: document.getElementById("currentVisits"),
    uplift: document.getElementById("upliftPct"),
    volume: document.getElementById("searchVolume"),
    ctr: document.getElementById("targetCtr"),
    conv: document.getElementById("convRate"),
    aov: document.getElementById("avgOrder"),
    margin: document.getElementById("grossMargin"),
    cpc: document.getElementById("avgCpc"),
    budget: document.getElementById("seoBudget"),
    speed: document.getElementById("rampSpeed"),
    outTraffic: document.getElementById("out-traffic"),
    outLeads: document.getElementById("out-leads"),
    outProfit: document.getElementById("out-profit"),
    outRoi12: document.getElementById("out-roi12"),
    outRoi12Box: document.getElementById("box-roi12"),
    outRunRate: document.getElementById("out-runrate"),
    outBreakeven: document.getElementById("out-breakeven"),
    outPpc: document.getElementById("out-ppc"),
    outBreakevenTraffic: document.getElementById("out-be-traffic"),
    chartSvg: document.getElementById("roi-chart"),
    copyLinkBtn: document.getElementById("btn-copy-link"),
    copyReportBtn: document.getElementById("btn-copy-report"),
    statusMsg: document.getElementById("copy-status")
  };

  let currentMode = "uplift";

  function fmtMoney(num) {
    const cur = els.currency.value || "$";
    const rounded = Math.round(num);
    const formatted = rounded.toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
    return cur === "$" || cur === "€" ? `${cur}${formatted}` : `${formatted} ${cur}`;
  }

  function fmtNum(num) {
    return Math.round(num).toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
  }

  function setMode(mode) {
    currentMode = mode === "volume" ? "volume" : "uplift";
    els.modeBtns.forEach(b => b.classList.toggle("active", b.dataset.mode === currentMode));
    els.upliftFields.style.display = currentMode === "uplift" ? "block" : "none";
    els.volumeFields.style.display = currentMode === "volume" ? "block" : "none";
    calculate();
  }

  function calculate() {
    const visits = Math.max(0, parseFloat(els.visits.value) || 0);
    const uplift = Math.max(0, parseFloat(els.uplift.value) || 0);
    const volume = Math.max(0, parseFloat(els.volume.value) || 0);
    const ctr = Math.max(0, Math.min(100, parseFloat(els.ctr.value) || 0));
    const conv = Math.max(0, Math.min(100, parseFloat(els.conv.value) || 0));
    const aov = Math.max(0, parseFloat(els.aov.value) || 0);
    const margin = Math.max(1, Math.min(100, parseFloat(els.margin.value) || 100));
    const cpc = Math.max(0, parseFloat(els.cpc.value) || 0);
    const budget = Math.max(1, parseFloat(els.budget.value) || 1);
    const curve = RAMP_CURVES[els.speed.value] || RAMP_CURVES.std;

    const addedVisits = currentMode === "uplift"
      ? visits * (uplift / 100)
      : volume * (ctr / 100);

    const monthlyLeads = addedVisits * (conv / 100);
    const monthlyRev = monthlyLeads * aov;
    const monthlyProfit = monthlyRev * (margin / 100);
    const monthlyPpcValue = addedVisits * cpc;

    const profitPerVisit = (conv / 100) * aov * (margin / 100);
    const breakEvenVisits = profitPerVisit > 0 ? Math.ceil(budget / profitPerVisit) : 0;

    let cumSpend = 0;
    let cumProfit = 0;
    let breakEvenMonth = null;
    const pointsSpend = [];
    const pointsProfit = [];

    for (let i = 0; i < 12; i++) {
      cumSpend += budget;
      cumProfit += monthlyProfit * curve[i];
      pointsSpend.push(cumSpend);
      pointsProfit.push(cumProfit);
      if (breakEvenMonth === null && cumProfit >= cumSpend) {
        breakEvenMonth = i + 1;
      }
    }

    const roi12 = ((cumProfit - cumSpend) / cumSpend) * 100;
    const runRateRoi = ((monthlyProfit - budget) / budget) * 100;

    els.outTraffic.textContent = `+${fmtNum(addedVisits)}`;
    els.outLeads.textContent = fmtNum(monthlyLeads);
    els.outProfit.textContent = fmtMoney(monthlyProfit);
    els.outRoi12.textContent = `${Math.round(roi12)}%`;
    els.outRunRate.textContent = `${I18N.runRateRoi}: ${Math.round(runRateRoi)}%`;
    els.outBreakeven.textContent = breakEvenMonth ? `${I18N.monthWord} ${breakEvenMonth}` : I18N.notInYear;
    els.outPpc.textContent = fmtMoney(monthlyPpcValue);
    els.outBreakevenTraffic.textContent = fmtNum(breakEvenVisits);

    els.outRoi12Box.classList.remove("highlight-pos", "highlight-neg");
    els.outRoi12Box.classList.add(roi12 >= 0 ? "highlight-pos" : "highlight-neg");

    drawChart(pointsSpend, pointsProfit, breakEvenMonth);
  }

  function drawChart(spendArr, profitArr, beMonth) {
    const W = 600, H = 220;
    const padL = 56, padR = 16, padT = 18, padB = 28;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxVal = Math.max(100, ...spendArr, ...profitArr) * 1.08;

    const x = i => padL + (i / 11) * innerW;
    const y = v => padT + innerH - (v / maxVal) * innerH;

    let grid = "";
    for (let g = 0; g <= 4; g++) {
      const val = (maxVal / 4) * g;
      const gy = y(val);
      grid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#e2e8f0" stroke-dasharray="3 3"/>`;
      grid += `<text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="10" fill="#64748b">${fmtMoney(val)}</text>`;
    }

    let xLabels = "";
    for (let i = 0; i < 12; i++) {
      xLabels += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#64748b">${I18N.mo} ${i + 1}</text>`;
    }

    const spendPts = spendArr.map((v, i) => `${x(i)},${y(v)}`).join(" ");
    const profitPts = profitArr.map((v, i) => `${x(i)},${y(v)}`).join(" ");
    const areaPts = `${padL},${padT + innerH} ${profitPts} ${x(11)},${padT + innerH}`;

    let beMarker = "";
    if (beMonth) {
      const idx = beMonth - 1;
      beMarker = `<circle cx="${x(idx)}" cy="${y(profitArr[idx])}" r="5" fill="#059669" stroke="#fff" stroke-width="2"/>`;
    }

    els.chartSvg.innerHTML = `
      ${grid}
      ${xLabels}
      <polygon points="${areaPts}" fill="rgba(5, 150, 105, 0.10)" />
      <polyline fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="5 4" points="${spendPts}" />
      <polyline fill="none" stroke="#059669" stroke-width="3" points="${profitPts}" />
      ${beMarker}
    `;
  }

  function applyQueryParams() {
    const p = new URLSearchParams(window.location.search);
    if (!p.toString()) return;
    if (p.has("m")) setMode(p.get("m"));
    const map = { cur: "currency", v: "visits", u: "uplift", sv: "volume", ctr: "ctr", cr: "conv", aov: "aov", mg: "margin", cpc: "cpc", b: "budget", sp: "speed" };
    Object.entries(map).forEach(([k, prop]) => {
      if (p.has(k) && els[prop]) els[prop].value = p.get(k);
    });
  }

  function getShareUrl() {
    const p = new URLSearchParams({
      m: currentMode,
      cur: els.currency.value,
      v: els.visits.value,
      u: els.uplift.value,
      sv: els.volume.value,
      ctr: els.ctr.value,
      cr: els.conv.value,
      aov: els.aov.value,
      mg: els.margin.value,
      cpc: els.cpc.value,
      b: els.budget.value,
      sp: els.speed.value
    });
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }

  function flashMsg(msg) {
    els.statusMsg.textContent = msg;
    setTimeout(() => { els.statusMsg.textContent = ""; }, 2600);
  }

  els.modeBtns.forEach(btn => btn.addEventListener("click", () => setMode(btn.dataset.mode)));

  els.presets.forEach(btn => {
    btn.addEventListener("click", () => {
      els.presets.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const d = PRESETS[btn.dataset.preset];
      if (!d) return;
      els.visits.value = d.visits;
      els.uplift.value = d.uplift;
      els.volume.value = d.volume;
      els.ctr.value = d.ctr;
      els.conv.value = d.conv;
      els.aov.value = d.aov;
      els.margin.value = d.margin;
      els.cpc.value = d.cpc;
      els.budget.value = d.budget;
      els.speed.value = d.speed;
      calculate();
    });
  });

  [els.currency, els.visits, els.uplift, els.volume, els.ctr, els.conv, els.aov, els.margin, els.cpc, els.budget, els.speed]
    .forEach(el => el.addEventListener("input", calculate));

  els.copyLinkBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(getShareUrl()).then(() => flashMsg(I18N.copiedLink));
  });

  els.copyReportBtn.addEventListener("click", () => {
    const text = [
      `## ${I18N.summaryTitle}`,
      `- ${I18N.extraVisits}: ${els.outTraffic.textContent}`,
      `- ${I18N.estLeads}: ${els.outLeads.textContent}`,
      `- ${I18N.grossProf}: ${els.outProfit.textContent}`,
      `- ${I18N.ppcEquiv}: ${els.outPpc.textContent}`,
      `- ${I18N.breakEvenMo}: ${els.outBreakeven.textContent}`,
      `- ${I18N.roi12}: ${els.outRoi12.textContent} (${els.outRunRate.textContent})`,
      `URL: ${getShareUrl()}`,
      `Tool by Anton Cherevashko (https://cherevashko.com/)`
    ].join("\n");
    navigator.clipboard.writeText(text).then(() => flashMsg(I18N.copiedReport));
  });

  applyQueryParams();
  calculate();
})();