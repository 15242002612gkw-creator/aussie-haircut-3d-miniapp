import {
  emergencyPhrases,
  generalPhrases,
  getStyleById,
  hairstyles,
  labelForTag,
  pageOrder,
  serviceOptions,
  shopTerms,
  shopTypes,
  tagGroups,
  text,
  uiText,
  vocabulary,
} from "./data.js";
import { HairPreview3D } from "./model.js";

const state = {
  lang: "en",
  filters: new Set(),
  selectedStyleId: "crew-cut",
  params: { ...getStyleById("crew-cut").controls },
  services: new Set(["haircut"]),
  shopType: "barbershop",
  referenceDataUrl: "",
  bookingSummary: "",
};

let preview3d;
let toastTimer;

const els = {
  brandTitle: document.getElementById("brandTitle"),
  nav: document.getElementById("mainNav"),
  languageToggle: document.getElementById("languageToggle"),
  home: document.getElementById("homeContent"),
  stylesHeader: document.getElementById("stylesHeader"),
  filterPanel: document.getElementById("filterPanel"),
  styleGrid: document.getElementById("styleGrid"),
  previewHeader: document.getElementById("previewHeader"),
  modelViewer: document.getElementById("modelViewer"),
  modelOverlay: document.getElementById("modelOverlay"),
  controlPanel: document.getElementById("controlPanel"),
  assistant: document.getElementById("assistantContent"),
  terms: document.getElementById("termsContent"),
  booking: document.getElementById("bookingContent"),
  toast: document.getElementById("toast"),
};

function T(value) {
  return text(value, state.lang);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function selectedStyle() {
  return getStyleById(state.selectedStyleId);
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 1800);
}

function renderAll() {
  renderChrome();
  renderHome();
  renderStylesHeader();
  renderFilterPanel();
  renderStyleGrid();
  renderPreviewHeader();
  renderModelOverlay();
  renderControlPanel();
  renderAssistant();
  renderTerms();
  renderBooking();
}

function renderChrome() {
  els.brandTitle.textContent = T({ en: "AU Bilingual Haircut", zh: "澳洲双语理发" });
  els.languageToggle.textContent = T(uiText.language);
  els.nav.innerHTML = pageOrder
    .map((page) => `<a class="nav-link" href="#${page.id}">${escapeHtml(T(page))}</a>`)
    .join("");
}

function sectionHeading(title, subtitle, level = 2) {
  const tag = level === 1 ? "h1" : "h2";
  return `
    <div class="section-heading">
      <${tag}>${escapeHtml(T(title))}</${tag}>
      <p>${escapeHtml(T(subtitle))}</p>
    </div>
  `;
}

function renderHome() {
  const statItems = [
    { value: hairstyles.length, label: { en: "bilingual styles", zh: "款双语发型" } },
    { value: vocabulary.length, label: { en: "head-part terms", zh: "个头部词汇" } },
    { value: serviceOptions.length, label: { en: "local services", zh: "项澳洲服务" } },
    { value: "3D", label: { en: "adjustable preview", zh: "可调节预览" } },
  ];

  els.home.innerHTML = `
    <div class="home-grid">
      <div>
        ${sectionHeading(uiText.appName, uiText.subtitle, 1)}
        <div class="home-actions">
          <a class="button button-primary" href="#styles">${escapeHtml(T(uiText.browseCta))}</a>
          <a class="button button-coral" href="#preview">${escapeHtml(T(uiText.previewCta))}</a>
        </div>
      </div>
      <div class="flow-grid" aria-label="${escapeHtml(T(uiText.flowTitle))}">
        ${uiText.flow
          .map(
            (item, index) => `
              <div class="flow-item">
                <strong>${index + 1}</strong>
                <span>${escapeHtml(T(item))}</span>
              </div>
            `,
          )
          .join("")}
      </div>
    </div>
    <div class="stat-row" style="margin-top: 18px;">
      ${statItems
        .map(
          (item) => `
            <div class="stat-item">
              <strong>${escapeHtml(item.value)}</strong>
              <span>${escapeHtml(T(item.label))}</span>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderStylesHeader() {
  els.stylesHeader.innerHTML = sectionHeading(uiText.stylesTitle, uiText.stylesSubtitle);
}

function renderFilterPanel() {
  els.filterPanel.innerHTML = tagGroups
    .map(
      (group) => `
        <div class="filter-group">
          <div class="filter-group-label">${escapeHtml(T(group.label))}</div>
          <div class="tag-row">
            ${group.tags
              .map((tag) => {
                const active = state.filters.has(tag.id) ? " active" : "";
                return `<button class="tag-button${active}" type="button" data-filter="${tag.id}">${escapeHtml(T(tag))}</button>`;
              })
              .join("")}
          </div>
        </div>
      `,
    )
    .join("");
}

function filteredStyles() {
  if (!state.filters.size) return hairstyles;
  return hairstyles.filter((style) => [...state.filters].every((tag) => style.tags.includes(tag)));
}

function renderStyleGrid() {
  const visible = filteredStyles();
  els.styleGrid.innerHTML = visible
    .map((style) => {
      const isSelected = style.id === state.selectedStyleId;
      const phrases = style.scripts.slice(0, 2).map((script) => T(script));
      return `
        <article class="style-card${isSelected ? " selected" : ""}">
          <div class="style-meta">
            <span class="pill teal">${escapeHtml(T(style.group))}</span>
            <span class="pill gold">${escapeHtml(T(style.category))}</span>
          </div>
          <div>
            <h3>${escapeHtml(T(style.name))}</h3>
            <p>${escapeHtml(style.name.en)}</p>
          </div>
          <p>${escapeHtml(T(style.description))}</p>
          <div class="style-meta">
            ${style.tags
              .slice(0, 5)
              .map((tag) => `<span class="pill">${escapeHtml(labelForTag(tag, state.lang))}</span>`)
              .join("")}
          </div>
          <p>${escapeHtml(phrases[0] || "")}</p>
          <div class="style-card-actions">
            <button class="button button-primary button-small" type="button" data-select-style="${style.id}" data-jump="preview">
              ${escapeHtml(T(uiText.previewIn3d))}
            </button>
            <button class="button button-small" type="button" data-copy-style="${style.id}">
              ${escapeHtml(T(uiText.copyScripts))}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPreviewHeader() {
  const style = selectedStyle();
  els.previewHeader.innerHTML = `
    <div class="section-heading">
      <h2>${escapeHtml(T({ en: "3D interactive hairstyle preview", zh: "3D 交互式发型预览" }))}</h2>
      <p>${escapeHtml(T(style.name))} / ${escapeHtml(style.name.en)} · ${escapeHtml(T(style.description))}</p>
    </div>
  `;
}

function renderModelOverlay() {
  const style = selectedStyle();
  els.modelOverlay.innerHTML = `
    <div class="style-meta">
      <span class="pill teal">${escapeHtml(T(uiText.selected))}</span>
      <span class="pill">${escapeHtml(T(style.group))}</span>
    </div>
    <h3>${escapeHtml(T(style.name))} / ${escapeHtml(style.name.en)}</h3>
    <ul>
      ${style.scripts.map((script) => `<li>${escapeHtml(T(script))}</li>`).join("")}
    </ul>
    <div class="button-row">
      <button class="button button-small button-primary" type="button" data-copy-current>${escapeHtml(T(uiText.copyScripts))}</button>
      <button class="button button-small" type="button" data-scroll-target="booking">${escapeHtml(T({ en: "Book this style", zh: "预约这个发型" }))}</button>
    </div>
  `;
}

function controlDefinitions(style) {
  const base = [
    {
      id: "overallLength",
      label: { en: "Overall length", zh: "整体长度" },
      minLabel: { en: "Very short", zh: "极短" },
      maxLabel: { en: "Longer", zh: "偏长" },
      valueText: (value) => `${value}%`,
    },
    {
      id: "sideLength",
      label: { en: "Sides / taper height", zh: "两侧长度 / 渐变高度" },
      minLabel: { en: "Low taper", zh: "低渐变" },
      maxLabel: { en: "High taper", zh: "高渐变" },
      valueText: (value) => taperLabel(value),
    },
    {
      id: "topVolume",
      label: { en: "Top length & volume", zh: "头顶长度 & 蓬松度" },
      minLabel: { en: "Sleek", zh: "服帖" },
      maxLabel: { en: "Voluminous", zh: "蓬松" },
      valueText: (value) => `${value}%`,
    },
    {
      id: "layers",
      label: { en: "Ends / layers", zh: "发尾层次 / 打薄" },
      minLabel: { en: "Solid", zh: "厚重" },
      maxLabel: { en: "Textured", zh: "层次多" },
      valueText: (value) => `${value}%`,
    },
  ];

  if (style.flags.curl) {
    base.push({
      id: "curl",
      label: { en: "Curl size", zh: "卷度" },
      minLabel: { en: "Big waves", zh: "大波浪" },
      maxLabel: { en: "Tight curls", zh: "细密小卷" },
      valueText: (value) => curlLabel(value),
    });
  }

  if (style.flags.fringe) {
    base.push({
      id: "fringe",
      label: { en: "Fringe length & weight", zh: "刘海长短 / 厚薄" },
      minLabel: { en: "Light", zh: "轻薄" },
      maxLabel: { en: "Full", zh: "厚实" },
      valueText: (value) => `${value}%`,
    });
  }

  return base;
}

function taperLabel(value) {
  if (value < 34) return T({ en: "Low taper", zh: "低渐变" });
  if (value < 67) return T({ en: "Mid taper", zh: "中渐变" });
  return T({ en: "High taper", zh: "高渐变" });
}

function curlLabel(value) {
  if (value < 34) return T({ en: "Loose waves", zh: "大波浪" });
  if (value < 67) return T({ en: "Soft curls", zh: "自然卷" });
  return T({ en: "Tight curls", zh: "细密小卷" });
}

function renderControlPanel() {
  const style = selectedStyle();
  const controls = controlDefinitions(style);
  els.controlPanel.innerHTML = `
    <div class="control-block selected-style-box">
      <div class="style-meta">
        <span class="pill teal">${escapeHtml(T(style.category))}</span>
        <span class="pill">${escapeHtml(T(style.group))}</span>
      </div>
      <h3>${escapeHtml(T(style.name))}</h3>
      <p>${escapeHtml(T(style.description))}</p>
      <div class="button-row">
        <button class="button button-primary button-small" type="button" data-save-look>${escapeHtml(T(uiText.saveLook))}</button>
        <button class="button button-small" type="button" data-save-card>${escapeHtml(T(uiText.saveCard))}</button>
        <button class="button button-small" type="button" data-reset-style>${escapeHtml(T(uiText.reset))}</button>
      </div>
    </div>

    <div class="control-block">
      <div class="slider-list">
        ${controls
          .map((control) => {
            const value = Number(state.params[control.id] ?? style.controls[control.id] ?? 0);
            return `
              <label class="slider-row">
                <span class="slider-label-row">
                  <span>${escapeHtml(T(control.label))}</span>
                  <span class="slider-value" id="value-${control.id}">${escapeHtml(control.valueText(value))}</span>
                </span>
                <input type="range" min="0" max="100" value="${value}" data-control="${control.id}" />
                <span class="slider-help">
                  <span>${escapeHtml(T(control.minLabel))}</span>
                  <span>${escapeHtml(T(control.maxLabel))}</span>
                </span>
              </label>
            `;
          })
          .join("")}
      </div>
    </div>

    <div class="control-block reference-box">
      <strong>${escapeHtml(T(uiText.uploadReference))}</strong>
      <input class="file-input" id="referenceInput" type="file" accept="image/*" />
      <label class="button button-small" for="referenceInput">${escapeHtml(T(uiText.choosePhoto))}</label>
      <div id="referencePreview" class="reference-preview">${referenceMarkup()}</div>
    </div>
  `;
}

function referenceMarkup() {
  if (state.referenceDataUrl) {
    return `<img src="${state.referenceDataUrl}" alt="${escapeHtml(T(uiText.uploadReference))}" />`;
  }
  return `<span>${escapeHtml(T(uiText.noPhoto))}</span>`;
}

function renderAssistant() {
  const style = selectedStyle();
  els.assistant.innerHTML = `
    ${sectionHeading(uiText.assistantTitle, uiText.assistantSubtitle)}
    <div class="assistant-grid">
      <div class="phrase-section">
        <h3>${escapeHtml(T(uiText.currentStyleScripts))}</h3>
        <div class="phrase-grid">
          ${style.scripts.map((phrase) => phraseCard(phrase)).join("")}
        </div>
      </div>
      <div class="phrase-section">
        <h3>${escapeHtml(T(uiText.vocabulary))}</h3>
        <div class="vocab-grid">
          ${vocabulary
            .map(
              (item) => `
                <div class="vocab-item">
                  <span>${escapeHtml(item.en)}</span>
                  <small>${escapeHtml(item.zh)}</small>
                </div>
              `,
            )
            .join("")}
        </div>
      </div>
    </div>

    <div class="phrase-section" style="margin-top: 18px;">
      <h3>${escapeHtml(T(uiText.generalPhrases))}</h3>
      ${generalPhrases
        .map(
          (group) => `
            <div class="phrase-section">
              <div class="filter-group-label">${escapeHtml(T(group.group))}</div>
              <div class="phrase-grid">${group.phrases.map((phrase) => phraseCard(phrase)).join("")}</div>
            </div>
          `,
        )
        .join("")}
    </div>

    <div class="phrase-section" style="margin-top: 18px;">
      <h3>${escapeHtml(T(uiText.emergencyPhrases))}</h3>
      <div class="phrase-grid">
        ${emergencyPhrases.map((phrase) => phraseCard(phrase)).join("")}
      </div>
    </div>
  `;
}

function phraseCard(phrase) {
  const phraseText = T(phrase);
  return `
    <article class="phrase-card">
      <p>${escapeHtml(phraseText)}</p>
      <p>${escapeHtml(phrase.en === phraseText ? phrase.zh : phrase.en)}</p>
      <button class="button button-small" type="button" data-copy-text="${encodeURIComponent(phrase.en)}">${escapeHtml(T(uiText.copy))}</button>
    </article>
  `;
}

function renderTerms() {
  els.terms.innerHTML = `
    ${sectionHeading(uiText.termsTitle, uiText.termsSubtitle)}
    <div class="terms-grid">
      ${shopTerms
        .map(
          (region) => `
            <div class="term-region">
              <h3>${escapeHtml(T(region.region))}</h3>
              <div class="phrase-grid">
                ${region.terms
                  .map(
                    (term) => `
                      <article class="term-card">
                        <div class="style-meta">
                          <span class="pill teal">${escapeHtml(term.term)}</span>
                          <span class="pill">${escapeHtml(term.zh)}</span>
                        </div>
                        <p>${escapeHtml(T(term.detail))}</p>
                      </article>
                    `,
                  )
                  .join("")}
              </div>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderBooking() {
  const style = selectedStyle();
  const selectedServices = [...state.services]
    .map((id) => serviceOptions.find((service) => service.id === id))
    .filter(Boolean);
  const shopType = shopTypes.find((shop) => shop.id === state.shopType) || shopTypes[0];
  els.booking.innerHTML = `
    ${sectionHeading(uiText.bookingTitle, uiText.bookingSubtitle)}
    <div class="booking-grid">
      <form class="booking-form" id="bookingForm">
        <div class="control-block">
          <div class="filter-group-label">${escapeHtml(T(uiText.serviceType))}</div>
          <div class="segment-row">
            ${shopTypes
              .map(
                (shop) => `
                  <button class="segment-button${shop.id === state.shopType ? " active" : ""}" type="button" data-shop-type="${shop.id}">
                    ${escapeHtml(T(shop))}
                  </button>
                `,
              )
              .join("")}
          </div>
        </div>

        <div class="control-block">
          <div class="filter-group-label">${escapeHtml(T(uiText.serviceOptions))}</div>
          <div class="service-grid">
            ${serviceOptions
              .map(
                (service) => `
                  <label class="service-option">
                    <input type="checkbox" data-service="${service.id}" ${state.services.has(service.id) ? "checked" : ""} />
                    ${escapeHtml(T(service))}
                  </label>
                `,
              )
              .join("")}
          </div>
        </div>

        <div class="control-block">
          <div class="filter-group-label">${escapeHtml(T(uiText.customerDetails))}</div>
          <div class="field-grid">
            <div class="field">
              <label for="suburb">${escapeHtml(T(uiText.suburb))}</label>
              <input id="suburb" name="suburb" autocomplete="address-level2" placeholder="Brisbane CBD" />
            </div>
            <div class="field">
              <label for="date">${escapeHtml(T(uiText.date))}</label>
              <input id="date" name="date" type="date" />
            </div>
            <div class="field">
              <label for="time">${escapeHtml(T(uiText.time))}</label>
              <input id="time" name="time" type="time" />
            </div>
          </div>
          <div class="field">
            <label for="note">${escapeHtml(T(uiText.note))}</label>
            <textarea id="note" name="note">${escapeHtml(T(uiText.defaultNote))}</textarea>
          </div>
          <button class="button button-primary" type="submit">${escapeHtml(T(uiText.requestBooking))}</button>
        </div>
      </form>

      <aside class="summary-panel">
        <div class="style-meta">
          <span class="pill teal">${escapeHtml(T(shopType))}</span>
          <span class="pill">${escapeHtml(T(style.name))}</span>
        </div>
        <h3>${escapeHtml(T({ en: "Barber-ready summary", zh: "给理发师看的摘要" }))}</h3>
        <ul class="summary-list">
          <li><strong>${escapeHtml(T(uiText.serviceOptions))}:</strong> ${escapeHtml(selectedServices.map((service) => T(service)).join(", ") || "-")}</li>
          <li><strong>${escapeHtml(T(uiText.selected))}:</strong> ${escapeHtml(T(style.name))} / ${escapeHtml(style.name.en)}</li>
          <li><strong>${escapeHtml(T(uiText.copyScripts))}:</strong> ${escapeHtml(style.scripts[0] ? T(style.scripts[0]) : "")}</li>
        </ul>
        ${state.bookingSummary ? `<p>${escapeHtml(state.bookingSummary)}</p>` : ""}
        <button class="button button-small" type="button" data-copy-current>${escapeHtml(T(uiText.copyScripts))}</button>
      </aside>
    </div>
  `;
}

function selectStyle(id, shouldJump = false) {
  const style = getStyleById(id);
  state.selectedStyleId = style.id;
  state.params = { ...style.controls };
  state.shopType = defaultShopTypeForStyle(style);
  state.services = new Set(defaultServicesForStyle(style));
  if (preview3d) preview3d.setStyle(style, state.params);
  renderStylesHeader();
  renderStyleGrid();
  renderPreviewHeader();
  renderModelOverlay();
  renderControlPanel();
  renderAssistant();
  renderBooking();
  if (shouldJump) scrollToSection("preview");
}

function defaultShopTypeForStyle(style) {
  if (style.gender === "women") return "hair-salon";
  return "barbershop";
}

function defaultServicesForStyle(style) {
  if (style.id === "beard-trim") return ["beard"];
  if (style.id === "hot-towel-shave") return ["hot-towel"];
  if (style.id === "edge-trim") return ["edge-trim"];
  if (style.tags.includes("curly") || style.tags.includes("wavy")) return ["haircut", "perm"];
  if (style.tags.includes("tied")) return ["haircut", "blow-dry"];
  return ["haircut"];
}

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  if (window.location.hash !== `#${id}`) {
    history.replaceState(null, "", `#${id}`);
  }
}

function currentScriptText(style = selectedStyle()) {
  return style.scripts.map((script) => script.en).join("\n");
}

async function copyText(value) {
  window.__lastCopied = value;
  try {
    await navigator.clipboard.writeText(value);
    showToast(T(uiText.copied));
    return;
  } catch {
    try {
      const input = document.createElement("textarea");
      input.value = value;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      const didCopy = document.execCommand("copy");
      input.remove();
      if (!didCopy) throw new Error("execCommand copy failed");
      showToast(T(uiText.copied));
      return;
    } catch {
      showToast(T({ en: "Copy did not complete", zh: "复制未完成" }));
    }
  }
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });
}

function wrapText(ctx, textValue, x, y, maxWidth, lineHeight, maxLines = 10) {
  const words = String(textValue).split(/\s+/);
  let line = "";
  let lines = 0;
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = word;
      lines += 1;
      if (lines >= maxLines) return y;
    } else {
      line = testLine;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

async function saveBarberCard() {
  if (!preview3d) return;
  const style = selectedStyle();
  const image = await loadImage(preview3d.capture());
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f7f5ef";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#1e2426";
  ctx.font = "700 46px system-ui, sans-serif";
  ctx.fillText("AU Barber Card", 80, 82);
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillText(`${style.name.en} / ${style.name.zh}`, 80, 134);

  ctx.drawImage(image, 90, 170, 1020, 860);

  ctx.fillStyle = "#186c68";
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillText("Scripts to show the barber", 80, 1096);

  ctx.fillStyle = "#1e2426";
  ctx.font = "28px system-ui, sans-serif";
  let y = 1148;
  style.scripts.forEach((script, index) => {
    ctx.font = "700 28px system-ui, sans-serif";
    ctx.fillText(`${index + 1}.`, 80, y);
    ctx.font = "28px system-ui, sans-serif";
    y = wrapText(ctx, `${script.en} / ${script.zh}`, 125, y, 960, 42, 3) + 12;
  });

  ctx.fillStyle = "#5f696d";
  ctx.font = "24px system-ui, sans-serif";
  wrapText(ctx, `Controls: length ${state.params.overallLength}%, sides ${taperLabel(Number(state.params.sideLength))}, top ${state.params.topVolume}%, layers ${state.params.layers}%`, 80, 1508, 1040, 34, 2);

  downloadDataUrl(canvas.toDataURL("image/png"), `${style.id}-barber-card.png`);
}

function updateSliderValue(controlId, value) {
  const style = selectedStyle();
  const def = controlDefinitions(style).find((control) => control.id === controlId);
  const output = document.getElementById(`value-${controlId}`);
  if (output && def) output.textContent = def.valueText(Number(value));
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a");
  if (!target) return;

  if (target.id === "languageToggle") {
    state.lang = state.lang === "en" ? "zh" : "en";
    renderAll();
    if (preview3d) preview3d.updateParams(state.params);
    return;
  }

  const filter = target.dataset.filter;
  if (filter) {
    if (state.filters.has(filter)) state.filters.delete(filter);
    else state.filters.add(filter);
    renderFilterPanel();
    renderStyleGrid();
    return;
  }

  const selectId = target.dataset.selectStyle;
  if (selectId) {
    selectStyle(selectId, target.dataset.jump === "preview");
    return;
  }

  const copyStyle = target.dataset.copyStyle;
  if (copyStyle) {
    copyText(currentScriptText(getStyleById(copyStyle)));
    return;
  }

  if (target.dataset.copyCurrent !== undefined) {
    copyText(currentScriptText());
    return;
  }

  const copyTextValue = target.dataset.copyText;
  if (copyTextValue) {
    copyText(decodeURIComponent(copyTextValue));
    return;
  }

  if (target.dataset.resetStyle !== undefined) {
    const style = selectedStyle();
    state.params = { ...style.controls };
    if (preview3d) preview3d.setStyle(style, state.params);
    renderControlPanel();
    renderModelOverlay();
    return;
  }

  if (target.dataset.saveLook !== undefined) {
    if (preview3d) downloadDataUrl(preview3d.capture(), `${selectedStyle().id}-3d-look.png`);
    return;
  }

  if (target.dataset.saveCard !== undefined) {
    saveBarberCard();
    return;
  }

  const scrollTarget = target.dataset.scrollTarget;
  if (scrollTarget) {
    scrollToSection(scrollTarget);
    return;
  }

  const shopType = target.dataset.shopType;
  if (shopType) {
    state.shopType = shopType;
    renderBooking();
  }
});

document.addEventListener("input", (event) => {
  const controlId = event.target.dataset.control;
  if (controlId) {
    const value = Number(event.target.value);
    state.params[controlId] = value;
    updateSliderValue(controlId, value);
    if (preview3d) preview3d.updateParams(state.params);
  }
});

document.addEventListener("change", (event) => {
  const serviceId = event.target.dataset.service;
  if (serviceId) {
    if (event.target.checked) state.services.add(serviceId);
    else state.services.delete(serviceId);
    renderBooking();
    return;
  }

  if (event.target.id === "referenceInput" && event.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      state.referenceDataUrl = reader.result;
      renderControlPanel();
    };
    reader.readAsDataURL(event.target.files[0]);
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "bookingForm") return;
  event.preventDefault();
  const form = new FormData(event.target);
  const suburb = form.get("suburb") || "your local suburb";
  const date = form.get("date") || "preferred date";
  const time = form.get("time") || "preferred time";
  const shopType = shopTypes.find((shop) => shop.id === state.shopType) || shopTypes[0];
  const services = [...state.services]
    .map((id) => serviceOptions.find((service) => service.id === id))
    .filter(Boolean)
    .map((service) => service.en)
    .join(", ");
  state.bookingSummary = `${T(uiText.bookingReady)}: ${T(shopType)} · ${services || "Haircut"} · ${suburb} · ${date} ${time}.`;
  renderBooking();
  showToast(T(uiText.bookingReady));
});

renderAll();
preview3d = new HairPreview3D(els.modelViewer);
preview3d.setStyle(selectedStyle(), state.params);
