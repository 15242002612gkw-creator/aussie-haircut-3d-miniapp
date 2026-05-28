import {
  emergencyPhrases,
  generalPhrases,
  getStyleById,
  hairstyles,
  labelForTag,
  shopTerms,
  tagGroups,
  text,
  vocabulary,
} from "./data.js";

const pages = [
  { id: "home", en: "Home", zh: "首页" },
  { id: "styles", en: "Find Styles", zh: "找发型" },
  { id: "phrases", en: "English Script", zh: "英文表达" },
];

const ui = {
  brand: { en: "Perm Name Finder & Barber English", zh: "烫发名称查找 + 理发英文" },
  tagline: {
    en: "Start from the curl effect you want. Find similar references online, then copy natural English for a foreign barber or hairdresser.",
    zh: "先从你想要的卷度效果开始选，直接找同类型参考图，再复制能跟外国理发师讲清楚的地道英文。",
  },
  language: { en: "中文", zh: "English" },
  start: { en: "Find a perm look", zh: "开始找烫发" },
  script: { en: "Copy English script", zh: "复制英文话术" },
  stylesTitle: { en: "Find the name of the perm look", zh: "找到这类烫发叫什么" },
  stylesSubtitle: {
    en: "Most Chinese salon names do not translate word-for-word overseas. Use the visual reference plus the effect-based English below.",
    zh: "很多中文烫发名在国外没有一一对应叫法。用同款参考图 + 下面的效果型英文表达，沟通最稳。",
  },
  selected: { en: "Selected style", zh: "当前选择" },
  xhs: { en: "Find refs", zh: "找参考图" },
  google: { en: "Image search", zh: "图片搜索" },
  copy: { en: "Copy English", zh: "复制英文" },
  copied: { en: "Copied", zh: "已复制" },
  use: { en: "Use", zh: "选用" },
  phraseTitle: { en: "Barber-ready English", zh: "可直接给理发师看的英文" },
  phraseSubtitle: {
    en: "The selected hairstyle stays here with an accurate English description, useful phrases, and key haircut vocabulary.",
    zh: "当前发型会自动生成英文描述、实用句子和必要剪发词汇。",
  },
  xhsHelp: {
    en: "Reference search opens Xiaohongshu with Chinese salon keywords for similar looks.",
    zh: "参考图会跳转小红书，用中文沙龙关键词找同类型效果。",
  },
  terms: { en: "Small shop-name guide", zh: "店名小词典" },
  vocab: { en: "Useful haircut words", zh: "常用剪发词" },
  emergency: { en: "Quick rescue phrases", zh: "现场救急句" },
  phraseGroups: { en: "More wording", zh: "更多表达" },
  permLooks: { en: "Start here if you only know the curl effect", zh: "只知道想要什么卷？从这里开始" },
  allStyles: { en: "Full hairstyle library", zh: "完整发型库" },
};

const state = {
  lang: "en",
  filters: new Set(),
  selectedKind: "perm",
  selectedStyleId: "mens-textured-perm",
  selectedPermId: "loose-digital-perm",
};

const permLooks = [
  {
    id: "loose-digital-perm",
    zh: "松弛大卷 / 韩系大波浪",
    en: "Loose digital perm / soft S-shaped waves",
    category: { en: "Soft big waves", zh: "大波浪类" },
    description: {
      en: "Large, relaxed S-shaped waves from the mid-lengths to the ends, with a natural top and soft movement.",
      zh: "中段到发尾是松弛大 S 卷，头顶自然，整体柔和有空气感。",
    },
    query: "松弛大卷 韩系大波浪 数码烫 烫发",
    google: "loose digital perm soft S waves hairstyle",
    scripts: [
      {
        en: "I'd like a loose digital perm with soft, large S-shaped waves through the mid-lengths and ends.",
        zh: "我想要松弛一点的数码烫，中段到发尾是大的 S 型波浪。",
      },
      {
        en: "Please keep the top natural and avoid tight curls or too much volume.",
        zh: "头顶保持自然，不要小卷，也不要太蓬。",
      },
    ],
  },
  {
    id: "root-lift-perm",
    zh: "摩根烫 / 发根烫",
    en: "Root lift perm / subtle root volume",
    category: { en: "Root volume", zh: "发根蓬松类" },
    description: {
      en: "A subtle lift at the roots, especially around the crown and part line, without making the lengths curly.",
      zh: "重点让发根、头顶和分缝附近蓬起来，不是把发尾烫卷。",
    },
    query: "摩根烫 发根烫 头顶蓬松 烫发",
    google: "root lift perm subtle root volume hair",
    scripts: [
      {
        en: "I'm after a subtle root lift perm, mainly around the crown and part line.",
        zh: "我想做轻微发根烫，主要是头顶和分缝附近蓬松。",
      },
      {
        en: "I don't want the ends curled; I just want the roots to sit less flat.",
        zh: "发尾不想卷，只想让发根不要太贴头皮。",
      },
    ],
  },
  {
    id: "mens-textured-perm",
    zh: "男士纹理烫",
    en: "Men's textured perm",
    category: { en: "Men's texture", zh: "男士纹理类" },
    description: {
      en: "Loose texture on top for movement and volume, with tidy sides and no tight ringlets.",
      zh: "头顶有松散纹理和蓬松度，两侧清爽，不是小羊毛卷。",
    },
    query: "男士纹理烫 摩根碎盖 纹理烫 男生",
    google: "men's textured perm loose top hairstyle",
    scripts: [
      {
        en: "I'd like a men's textured perm, loose and natural on top, not tight curls.",
        zh: "我想做男士纹理烫，头顶自然松散，不要小卷。",
      },
      {
        en: "Please keep the sides tidy and blend the texture softly into the top.",
        zh: "两侧请修干净，头顶纹理自然衔接。",
      },
    ],
  },
  {
    id: "french-soft-curls",
    zh: "法式卷 / 法式烫",
    en: "Soft French curls / loose romantic curls",
    category: { en: "Airy curls", zh: "法式空气感" },
    description: {
      en: "Soft, airy curls with face-framing movement, more romantic and relaxed than a set curl.",
      zh: "柔和蓬松的空气感卷，脸周自然修饰，比固定卷更慵懒。",
    },
    query: "法式卷 法式烫 慵懒卷 烫发",
    google: "soft French curls loose romantic perm",
    scripts: [
      {
        en: "I'd like soft French-style curls with airy volume and natural face-framing movement.",
        zh: "我想要法式感觉的柔和卷，轻盈蓬松，脸周自然修饰。",
      },
      {
        en: "Please make it relaxed rather than too polished or set.",
        zh: "希望慵懒自然一点，不要太固定或太精致。",
      },
    ],
  },
  {
    id: "egg-roll-waves",
    zh: "蛋卷头 / 水波纹",
    en: "S-wave perm / egg roll waves",
    category: { en: "Even S-waves", zh: "均匀波纹类" },
    description: {
      en: "Even, repeated S-shaped waves with a playful full texture, usually from near the ears down.",
      zh: "规律重复的 S 型波纹，纹理明显，通常从耳朵附近往下开始。",
    },
    query: "蛋卷头 水波纹 S卷 烫发",
    google: "S wave perm egg roll waves hairstyle",
    scripts: [
      {
        en: "I'd like an S-wave perm with even, soft waves, similar to egg roll waves.",
        zh: "我想要 S 型波纹烫，波纹均匀柔和，类似蛋卷头。",
      },
      {
        en: "Please keep the waves full but not frizzy or overly puffy.",
        zh: "希望波纹饱满，但不要毛躁或太炸。",
      },
    ],
  },
  {
    id: "tight-wool-curls",
    zh: "小羊毛卷 / 泰迪卷",
    en: "Tight small curls / spiral perm",
    category: { en: "Small curls", zh: "小卷类" },
    description: {
      en: "Small, defined curls with visible texture and volume control, closer to a spiral perm than loose waves.",
      zh: "细密、清晰的小卷，纹理很明显，需要控制蓬松度。",
    },
    query: "小羊毛卷 泰迪卷 小卷 烫发",
    google: "tight small curls spiral perm hairstyle",
    scripts: [
      {
        en: "I'd like tight, small curls with clear definition, but please keep the volume controlled.",
        zh: "我想要清晰的小卷，但蓬松度要控制住。",
      },
      {
        en: "Please avoid making the fringe too short because the curls will bounce up.",
        zh: "刘海不要剪太短，因为卷起来会变短。",
      },
    ],
  },
  {
    id: "c-curl-ends",
    zh: "C 字卷 / 内扣发尾",
    en: "Soft C-curl ends",
    category: { en: "Ends only", zh: "发尾弧度类" },
    description: {
      en: "A gentle inward C-shape at the ends, clean and low-maintenance rather than a full-head curl.",
      zh: "主要是发尾向内的 C 字弧度，干净好打理，不是全头卷。",
    },
    query: "C字卷 内扣发尾 锁骨发 烫发",
    google: "soft C curl ends haircut perm",
    scripts: [
      {
        en: "I'd like soft C-curl ends, just a gentle inward bend at the bottom.",
        zh: "我想要发尾 C 字卷，只在底部有轻微内扣弧度。",
      },
      {
        en: "Please keep the top smooth and natural, with the curve mainly at the ends.",
        zh: "头顶保持顺滑自然，弧度主要在发尾。",
      },
    ],
  },
  {
    id: "outward-flip-perm",
    zh: "外翻卷 / 翻翘发尾",
    en: "Soft outward flip at the ends",
    category: { en: "Flipped ends", zh: "外翻发尾类" },
    description: {
      en: "Light outward bends at the ends for a fresh, layered shape, without turning it into a full curl.",
      zh: "发尾轻微向外翻，显得轻盈有层次，不是全头卷。",
    },
    query: "外翻卷 翻翘发尾 锁骨发 烫发",
    google: "soft outward flip ends hairstyle perm",
    scripts: [
      {
        en: "I'd like a soft outward flip at the ends, with light movement rather than full curls.",
        zh: "我想要发尾自然外翻，有轻盈动感，不要全头卷。",
      },
      {
        en: "Please keep it easy to blow-dry and not too high-maintenance.",
        zh: "希望日常容易吹出来，不要太难打理。",
      },
    ],
  },
];

let toastTimer;

const els = {
  brandTitle: document.getElementById("brandTitle"),
  nav: document.getElementById("mainNav"),
  languageToggle: document.getElementById("languageToggle"),
  home: document.getElementById("homeContent"),
  stylesHeader: document.getElementById("stylesHeader"),
  selectedPanel: document.getElementById("selectedPanel"),
  filterPanel: document.getElementById("filterPanel"),
  styleGrid: document.getElementById("styleGrid"),
  assistant: document.getElementById("assistantContent"),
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

function selectedPerm() {
  return permLooks.find((look) => look.id === state.selectedPermId) || permLooks[0];
}

function selectedItem() {
  return state.selectedKind === "perm" ? selectedPerm() : normaliseStyle(selectedStyle());
}

function normaliseStyle(style) {
  return {
    id: style.id,
    zh: style.name.zh,
    en: style.name.en,
    category: style.category,
    description: style.description,
    query: `${style.name.zh} ${style.name.en} 发型`,
    google: `${style.name.en} hairstyle reference`,
    scripts: style.scripts,
    tags: style.tags,
    sourceStyle: style,
  };
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 1600);
}

function renderAll() {
  renderChrome();
  renderHome();
  renderStyles();
  renderPhrases();
}

function renderChrome() {
  els.brandTitle.textContent = T({ en: "Perm Name Finder", zh: "澳洲烫发查找器" });
  els.languageToggle.textContent = T(ui.language);
  els.nav.innerHTML = pages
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
  const flow = [
    { en: "Pick the curl effect", zh: "先选卷度效果" },
    { en: "Open similar refs", zh: "找同类型参考图" },
    { en: "Say it in English", zh: "复制地道英文" },
  ];
  els.home.innerHTML = `
    <div class="home-grid compact-home">
      <div>
        ${sectionHeading(ui.brand, ui.tagline, 1)}
        <div class="home-actions">
          <a class="button button-primary" href="#styles">${escapeHtml(T(ui.start))}</a>
          <button class="button" type="button" data-copy-current>${escapeHtml(T(ui.script))}</button>
        </div>
      </div>
      <div class="flow-grid step-flow">
        ${flow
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
  `;
}

function renderStyles() {
  els.stylesHeader.innerHTML = sectionHeading(ui.stylesTitle, ui.stylesSubtitle);
  renderSelectedPanel();
  renderPermFinder();
  renderFilterPanel();
  renderStyleGrid();
}

function renderSelectedPanel() {
  const item = selectedItem();
  els.selectedPanel.innerHTML = `
    <article class="selected-card">
      <div>
        <div class="style-meta">
          <span class="pill teal">${escapeHtml(T(ui.selected))}</span>
          <span class="pill">${escapeHtml(T(item.category))}</span>
        </div>
        <h3>${escapeHtml(item.zh)} / ${escapeHtml(item.en)}</h3>
        <p>${escapeHtml(item.description.en)}</p>
        <p>${escapeHtml(T(ui.xhsHelp))}</p>
      </div>
      <div class="button-row selected-actions">
        <a class="button button-primary" href="${xhsUrl(item)}" target="_blank" rel="noopener">${escapeHtml(T(ui.xhs))}</a>
        <a class="button" href="${imageSearchUrl(item)}" target="_blank" rel="noopener">${escapeHtml(T(ui.google))}</a>
        <button class="button button-coral" type="button" data-copy-current>${escapeHtml(T(ui.copy))}</button>
      </div>
    </article>
  `;
}

function renderPermFinder() {
  const existing = document.getElementById("permFinder");
  if (existing) existing.remove();
  const panel = document.createElement("div");
  panel.id = "permFinder";
  panel.className = "phrase-section perm-finder";
  panel.innerHTML = `
    <h3>${escapeHtml(T(ui.permLooks))}</h3>
    <div class="perm-grid">
      ${permLooks
        .map(
          (look) => `
            <article class="perm-card${state.selectedKind === "perm" && state.selectedPermId === look.id ? " selected" : ""}">
              <div class="style-meta">
                <span class="pill teal">${escapeHtml(T(look.category))}</span>
              </div>
              <button class="style-title-button" type="button" data-select-perm="${look.id}">
                <span>${escapeHtml(look.zh)}</span>
                <small>${escapeHtml(look.en)}</small>
              </button>
              <p>${escapeHtml(T(look.description))}</p>
              <div class="style-card-actions minimal-actions">
                <a class="button button-primary button-small" href="${xhsUrl(look)}" target="_blank" rel="noopener">${escapeHtml(T(ui.xhs))}</a>
                <button class="button button-small" type="button" data-copy-perm="${look.id}">${escapeHtml(T(ui.copy))}</button>
              </div>
            </article>
          `,
        )
        .join("")}
    </div>
    <h3 style="margin-top: 20px;">${escapeHtml(T(ui.allStyles))}</h3>
  `;
  els.filterPanel.before(panel);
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
  els.styleGrid.innerHTML = filteredStyles()
    .map((style) => {
      const isSelected = style.id === state.selectedStyleId;
      return `
        <article class="style-card${isSelected ? " selected" : ""}">
          <div class="style-meta">
            <span class="pill teal">${escapeHtml(T(style.category))}</span>
            <span class="pill">${escapeHtml(T(style.group))}</span>
          </div>
          <button class="style-title-button" type="button" data-select-style="${style.id}">
            <span>${escapeHtml(T(style.name))}</span>
            <small>${escapeHtml(style.name.en)}</small>
          </button>
          <p>${escapeHtml(T(style.description))}</p>
          <div class="style-meta">
            ${style.tags
              .slice(0, 4)
              .map((tag) => `<span class="pill">${escapeHtml(labelForTag(tag, state.lang))}</span>`)
              .join("")}
          </div>
          <div class="style-card-actions minimal-actions">
            <a class="button button-primary button-small" href="${xhsUrl(normaliseStyle(style))}" target="_blank" rel="noopener" data-search-style="${style.id}">
              ${escapeHtml(T(ui.xhs))}
            </a>
            <button class="button button-small" type="button" data-copy-style="${style.id}">
              ${escapeHtml(T(ui.copy))}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPhrases() {
  const item = selectedItem();
  els.assistant.innerHTML = `
    ${sectionHeading(ui.phraseTitle, ui.phraseSubtitle)}
    <div class="assistant-grid simplified-grid">
      <article class="phrase-card feature-card">
        <div class="style-meta">
          <span class="pill teal">${escapeHtml(item.zh)}</span>
          <span class="pill">${escapeHtml(item.en)}</span>
        </div>
        <h3>${escapeHtml(item.en)}</h3>
        <p>${escapeHtml(englishSummary(item))}</p>
        <div class="button-row">
          <button class="button button-coral" type="button" data-copy-current>${escapeHtml(T(ui.copy))}</button>
          <a class="button button-primary" href="${xhsUrl(item)}" target="_blank" rel="noopener">${escapeHtml(T(ui.xhs))}</a>
        </div>
      </article>
      <div class="phrase-section">
        <h3>${escapeHtml(T(ui.vocab))}</h3>
        <div class="vocab-grid">
          ${vocabulary
            .slice(0, 12)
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
      <h3>${escapeHtml(T(ui.phraseGroups))}</h3>
      <div class="phrase-grid">
        ${item.scripts.map((phrase) => phraseCard(phrase)).join("")}
        ${generalPhrases
          .flatMap((group) => group.phrases.slice(0, 1))
          .map((phrase) => phraseCard(phrase))
          .join("")}
      </div>
    </div>
    <div class="assistant-grid simplified-grid" style="margin-top: 18px;">
      <div class="phrase-section">
        <h3>${escapeHtml(T(ui.emergency))}</h3>
        <div class="phrase-grid compact-phrases">
          ${emergencyPhrases.slice(0, 4).map((phrase) => phraseCard(phrase)).join("")}
        </div>
      </div>
      <div class="phrase-section">
        <h3>${escapeHtml(T(ui.terms))}</h3>
        <div class="phrase-grid compact-phrases">
          ${shopTerms[0].terms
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
    </div>
  `;
}

function phraseCard(phrase) {
  return `
    <article class="phrase-card">
      <p>${escapeHtml(phrase.en)}</p>
      <p>${escapeHtml(phrase.zh)}</p>
      <button class="button button-small" type="button" data-copy-text="${encodeURIComponent(phrase.en)}">${escapeHtml(T(ui.copy))}</button>
    </article>
  `;
}

function searchQuery(item) {
  if (item.query) return item.query;
  return `${item.zh} ${item.en} 发型`;
}

function xhsUrl(item) {
  return `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(searchQuery(item))}`;
}

function imageSearchUrl(item) {
  const query = item.google || `${item.en} hairstyle reference`;
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
}

function englishSummary(item) {
  const scripts = item.scripts.map((script) => script.en).join(" ");
  return `${item.en}. ${item.description.en} ${scripts}`;
}

function selectStyle(id, shouldScroll = false) {
  state.selectedKind = "style";
  state.selectedStyleId = id;
  renderSelectedPanel();
  renderPermFinder();
  renderStyleGrid();
  renderPhrases();
  if (shouldScroll) {
    document.getElementById("phrases")?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", "#phrases");
  }
}

function selectPerm(id, shouldScroll = false) {
  state.selectedKind = "perm";
  state.selectedPermId = id;
  renderSelectedPanel();
  renderPermFinder();
  renderStyleGrid();
  renderPhrases();
  if (shouldScroll) {
    document.getElementById("phrases")?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", "#phrases");
  }
}

async function copyText(value) {
  window.__lastCopied = value;
  try {
    await navigator.clipboard.writeText(value);
    showToast(T(ui.copied));
    return;
  } catch {
    const input = document.createElement("textarea");
    input.value = value;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.append(input);
    input.select();
    document.execCommand("copy");
    input.remove();
    showToast(T(ui.copied));
  }
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a");
  if (!target) return;

  if (target.id === "languageToggle") {
    state.lang = state.lang === "en" ? "zh" : "en";
    renderAll();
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

  const styleId = target.dataset.selectStyle;
  if (styleId) {
    selectStyle(styleId, true);
    return;
  }

  const permId = target.dataset.selectPerm;
  if (permId) {
    selectPerm(permId, true);
    return;
  }

  const copyStyleId = target.dataset.copyStyle;
  if (copyStyleId) {
    selectStyle(copyStyleId);
    copyText(englishSummary(normaliseStyle(getStyleById(copyStyleId))));
    return;
  }

  const copyPermId = target.dataset.copyPerm;
  if (copyPermId) {
    selectPerm(copyPermId);
    copyText(englishSummary(selectedPerm()));
    return;
  }

  if (target.dataset.copyCurrent !== undefined) {
    copyText(englishSummary(selectedItem()));
    return;
  }

  if (target.dataset.copyText) {
    copyText(decodeURIComponent(target.dataset.copyText));
  }
});

renderAll();
