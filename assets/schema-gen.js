(function () {
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";

  const TXT = {
    en: {
      ok: "Valid JSON-LD · All recommended Google fields filled",
      warnPrefix: "Missing recommended Google field(s): ",
      copied: "Copied to clipboard!",
      item: "Item",
      question: "Question",
      answer: "Answer",
      nameLabel: "Page Name",
      urlLabel: "Page URL (absolute)",
      remove: "Remove",
      qPlaceholder: "Enter the question exactly as shown on the page",
      aPlaceholder: "Enter a concise, accurate answer"
    },
    ru: {
      ok: "Валидный JSON-LD · Все рекомендуемые поля Google заполнены",
      warnPrefix: "Не заполнены рекомендуемые поля Google: ",
      copied: "Код скопирован!",
      item: "Элемент",
      question: "Вопрос",
      answer: "Ответ",
      nameLabel: "Название пункта",
      urlLabel: "URL (абсолютный)",
      remove: "Удалить",
      qPlaceholder: "Введите вопрос точно как на странице",
      aPlaceholder: "Введите точный и лаконичный ответ"
    }
  }[lang];

  let activeType = "Product";
  let breadcrumbs = [
    { name: lang === "ru" ? "Главная" : "Home", url: "https://example.com/" },
    { name: lang === "ru" ? "Каталог" : "Catalog", url: "https://example.com/catalog/" },
    { name: lang === "ru" ? "Товар" : "Product", url: "" }
  ];
  let faqs = [
    {
      q: lang === "ru" ? "Сколько времени занимает доставка?" : "How long does shipping take?",
      a: lang === "ru" ? "Стандартная доставка занимает 1–3 рабочих дня." : "Standard delivery takes 1–3 business days."
    },
    {
      q: lang === "ru" ? "Есть ли гарантия на товар?" : "Is there a warranty included?",
      a: lang === "ru" ? "Да, официальная гарантия 12 месяцев." : "Yes, a 12-month manufacturer warranty is included."
    }
  ];

  const tabs = document.querySelectorAll("[data-schema]");
  const panels = document.querySelectorAll("[data-panel]");
  const codeEl = document.getElementById("json-output");
  const valEl = document.getElementById("val-banner");
  const wrapScriptEl = document.getElementById("opt-wrap");
  const minifyEl = document.getElementById("opt-minify");
  const copyBtn = document.getElementById("btn-copy-schema");
  const dlBtn = document.getElementById("btn-dl-schema");
  const statusEl = document.getElementById("schema-status");

  const v = id => {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  };

  function renderRepeaters() {
    const bcList = document.getElementById("bc-list");
    bcList.innerHTML = "";
    breadcrumbs.forEach((b, idx) => {
      const div = document.createElement("div");
      div.className = "repeater-item";
      div.innerHTML = `
        <div class="repeater-head">
          <span>#${idx + 1}</span>
          ${breadcrumbs.length > 1 ? `<button type="button" class="btn-xs" data-del-bc="${idx}">${TXT.remove}</button>` : ""}
        </div>
        <div class="field-row">
          <div class="field" style="margin:0;">
            <label>${TXT.nameLabel}</label>
            <input type="text" data-bc-name="${idx}" value="${escAttr(b.name)}" />
          </div>
          <div class="field" style="margin:0;">
            <label>${TXT.urlLabel}</label>
            <input type="url" data-bc-url="${idx}" value="${escAttr(b.url)}" placeholder="https://example.com/..." />
          </div>
        </div>`;
      bcList.appendChild(div);
    });

    const faqList = document.getElementById("faq-list");
    faqList.innerHTML = "";
    faqs.forEach((f, idx) => {
      const div = document.createElement("div");
      div.className = "repeater-item";
      div.innerHTML = `
        <div class="repeater-head">
          <span>${TXT.question} #${idx + 1}</span>
          ${faqs.length > 1 ? `<button type="button" class="btn-xs" data-del-faq="${idx}">${TXT.remove}</button>` : ""}
        </div>
        <div class="field" style="margin-bottom:8px;">
          <input type="text" data-faq-q="${idx}" value="${escAttr(f.q)}" placeholder="${TXT.qPlaceholder}" />
        </div>
        <div class="field" style="margin:0;">
          <textarea data-faq-a="${idx}" placeholder="${TXT.aPlaceholder}">${escHtml(f.a)}</textarea>
        </div>`;
      faqList.appendChild(div);
    });
  }

  function escAttr(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }
  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function buildSchema() {
    const warnings = [];
    let obj = {};

    if (activeType === "Product") {
      const name = v("p-name");
      const image = v("p-image");
      const price = v("p-price");
      const rating = v("p-rating");
      const reviews = v("p-reviews");
      if (!name) warnings.push("name");
      if (!image) warnings.push("image");
      if (!price) warnings.push("offers.price");

      obj = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": name || "Product Name",
        "image": image ? [image] : undefined,
        "description": v("p-desc") || undefined,
        "sku": v("p-sku") || undefined,
        "brand": v("p-brand") ? { "@type": "Brand", "name": v("p-brand") } : undefined,
        "offers": {
          "@type": "Offer",
          "url": v("p-url") || undefined,
          "priceCurrency": v("p-curr") || "USD",
          "price": price || "0.00",
          "priceValidUntil": v("p-valid") || undefined,
          "availability": v("p-avail") || "https://schema.org/InStock",
          "itemCondition": "https://schema.org/NewCondition"
        }
      };

      if (v("p-shipping") === "yes") {
        obj.offers.shippingDetails = {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": v("p-ship-cost") || "0",
            "currency": v("p-curr") || "USD"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": v("p-country") || "US"
          }
        };
        obj.offers.hasMerchantReturnPolicy = {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": v("p-country") || "US",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": Number(v("p-ret-days")) || 14,
          "returnMethod": "https://schema.org/ReturnByMail"
        };
      }

      if (rating && reviews) {
        obj.aggregateRating = {
          "@type": "AggregateRating",
          "ratingValue": rating,
          "reviewCount": reviews
        };
      }
    }

    else if (activeType === "LocalBusiness") {
      const name = v("lb-name");
      const street = v("lb-street");
      const city = v("lb-city");
      if (!name) warnings.push("name");
      if (!street) warnings.push("address.streetAddress");
      if (!city) warnings.push("address.addressLocality");

      const sameAs = v("lb-sameas").split("\n").map(s => s.trim()).filter(Boolean);
      obj = {
        "@context": "https://schema.org",
        "@type": v("lb-subtype") || "LocalBusiness",
        "name": name || "Business Name",
        "image": v("lb-image") || undefined,
        "url": v("lb-url") || undefined,
        "telephone": v("lb-phone") || undefined,
        "priceRange": v("lb-price") || undefined,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": street || "",
          "addressLocality": city || "",
          "postalCode": v("lb-zip") || undefined,
          "addressCountry": v("lb-country") || "US"
        },
        "openingHours": v("lb-hours") || undefined,
        "sameAs": sameAs.length ? sameAs : undefined
      };
      if (v("lb-lat") && v("lb-lng")) {
        obj.geo = { "@type": "GeoCoordinates", "latitude": Number(v("lb-lat")), "longitude": Number(v("lb-lng")) };
      }
    }

    else if (activeType === "Article") {
      const headline = v("a-title");
      const author = v("a-author");
      const pub = v("a-pub");
      if (!headline) warnings.push("headline");
      if (!v("a-image")) warnings.push("image");
      if (!author) warnings.push("author.name");
      if (!v("a-date")) warnings.push("datePublished");

      obj = {
        "@context": "https://schema.org",
        "@type": v("a-type") || "Article",
        "headline": headline || "Article Headline",
        "image": v("a-image") ? [v("a-image")] : undefined,
        "datePublished": v("a-date") || undefined,
        "dateModified": v("a-mod") || v("a-date") || undefined,
        "author": {
          "@type": "Person",
          "name": author || "Author Name",
          "url": v("a-author-url") || undefined
        },
        "publisher": pub ? {
          "@type": "Organization",
          "name": pub,
          "logo": v("a-pub-logo") ? { "@type": "ImageObject", "url": v("a-pub-logo") } : undefined
        } : undefined,
        "mainEntityOfPage": v("a-url") ? { "@type": "WebPage", "@id": v("a-url") } : undefined
      };
    }

    else if (activeType === "Organization") {
      if (!v("o-name")) warnings.push("name");
      if (!v("o-url")) warnings.push("url");
      const sameAs = v("o-sameas").split("\n").map(s => s.trim()).filter(Boolean);
      obj = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": v("o-url") ? `${v("o-url").replace(/\/$/, "")}/#organization` : undefined,
        "name": v("o-name") || "Organization Name",
        "url": v("o-url") || "https://example.com/",
        "logo": v("o-logo") || undefined,
        "email": v("o-email") || undefined,
        "telephone": v("o-phone") || undefined,
        "sameAs": sameAs.length ? sameAs : undefined
      };
    }

    else if (activeType === "SoftwareApplication") {
      if (!v("sw-name")) warnings.push("name");
      if (!v("sw-price")) warnings.push("offers.price");
      obj = {
        "@context": "https://schema.org",
        "@type": v("sw-type") || "SoftwareApplication",
        "name": v("sw-name") || "App Name",
        "operatingSystem": v("sw-os") || "Web, iOS, Android",
        "applicationCategory": v("sw-cat") || "BusinessApplication",
        "url": v("sw-url") || undefined,
        "offers": {
          "@type": "Offer",
          "price": v("sw-price") || "0",
          "priceCurrency": v("sw-curr") || "USD"
        }
      };
      if (v("sw-rating") && v("sw-reviews")) {
        obj.aggregateRating = {
          "@type": "AggregateRating",
          "ratingValue": v("sw-rating"),
          "ratingCount": v("sw-reviews")
        };
      }
    }

    else if (activeType === "Person") {
      if (!v("pe-name")) warnings.push("name");
      if (!v("pe-url")) warnings.push("url");
      const sameAs = v("pe-sameas").split("\n").map(s => s.trim()).filter(Boolean);
      const knows = v("pe-knows").split(",").map(s => s.trim()).filter(Boolean);
      obj = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": v("pe-name") || "Full Name",
        "jobTitle": v("pe-job") || undefined,
        "url": v("pe-url") || undefined,
        "image": v("pe-image") || undefined,
        "worksFor": v("pe-org") ? { "@type": "Organization", "name": v("pe-org") } : undefined,
        "knowsAbout": knows.length ? knows : undefined,
        "sameAs": sameAs.length ? sameAs : undefined
      };
    }

    else if (activeType === "BreadcrumbList") {
      const items = breadcrumbs.map((b, i) => {
        if (!b.name) warnings.push(`item[${i + 1}].name`);
        const entry = {
          "@type": "ListItem",
          "position": i + 1,
          "name": b.name || `${TXT.item} ${i + 1}`
        };
        if (b.url) entry.item = b.url;
        return entry;
      });
      obj = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": items
      };
    }

    else if (activeType === "FAQPage") {
      const entities = faqs.map((f, i) => {
        if (!f.q || !f.a) warnings.push(`Q&A #${i + 1}`);
        return {
          "@type": "Question",
          "name": f.q || `${TXT.question} ${i + 1}`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.a || "..."
          }
        };
      });
      obj = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": entities
      };
    }

    const cleanJson = JSON.stringify(obj, null, minifyEl.checked ? 0 : 2).replace(/</g, "\\u003c");
    const output = wrapScriptEl.checked
      ? `<script type="application/ld+json">\n${cleanJson}\n</script>`
      : cleanJson;

    codeEl.textContent = output;

    if (warnings.length === 0) {
      valEl.className = "val-banner val-ok";
      valEl.textContent = TXT.ok;
    } else {
      valEl.className = "val-banner val-warn";
      valEl.textContent = TXT.warnPrefix + warnings.join(", ");
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      activeType = tab.dataset.schema;
      tabs.forEach(t => t.classList.toggle("active", t.dataset.schema === activeType));
      panels.forEach(p => { p.style.display = p.dataset.panel === activeType ? "block" : "none"; });
      buildSchema();
    });
  });

  document.getElementById("btn-add-bc").addEventListener("click", () => {
    breadcrumbs.push({ name: "", url: "" });
    renderRepeaters();
    buildSchema();
  });

  document.getElementById("btn-add-faq").addEventListener("click", () => {
    faqs.push({ q: "", a: "" });
    renderRepeaters();
    buildSchema();
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.bcName !== undefined) breadcrumbs[t.dataset.bcName].name = t.value;
    else if (t.dataset.bcUrl !== undefined) breadcrumbs[t.dataset.bcUrl].url = t.value;
    else if (t.dataset.faqQ !== undefined) faqs[t.dataset.faqQ].q = t.value;
    else if (t.dataset.faqA !== undefined) faqs[t.dataset.faqA].a = t.value;
    buildSchema();
  });

  document.addEventListener("click", e => {
    const t = e.target;
    if (t.dataset.delBc !== undefined) {
      breadcrumbs.splice(Number(t.dataset.delBc), 1);
      renderRepeaters();
      buildSchema();
    } else if (t.dataset.delFaq !== undefined) {
      faqs.splice(Number(t.dataset.delFaq), 1);
      renderRepeaters();
      buildSchema();
    }
  });

  [wrapScriptEl, minifyEl].forEach(el => el.addEventListener("change", buildSchema));

  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(codeEl.textContent).then(() => {
      statusEl.textContent = TXT.copied;
      setTimeout(() => { statusEl.textContent = ""; }, 2400);
    });
  });

  dlBtn.addEventListener("click", () => {
    const blob = new Blob([codeEl.textContent], { type: "application/ld+json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${activeType.toLowerCase()}-schema.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  renderRepeaters();
  buildSchema();
})();