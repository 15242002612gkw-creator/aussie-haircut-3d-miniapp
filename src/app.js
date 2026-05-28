import { emergencyPhrases, generalPhrases, text, vocabulary } from "./data.js";

const pages = [
  { id: "home", en: "Home", zh: "首页" },
  { id: "styles", en: "Perm Finder", zh: "烫发查名" },
  { id: "phrases", en: "English Script", zh: "英文话术" },
];

const ui = {
  brand: { en: "Perm Name Finder", zh: "烫发名称查找器" },
  tagline: {
    en: "Pick men's or women's perms, open Xiaohongshu references, then copy clear English for a foreign barber or hairdresser.",
    zh: "先分男士/女士烫发，打开小红书同类型参考图，再复制能讲给外国理发师听懂的英文。",
  },
  language: { en: "中文", zh: "English" },
  startMen: { en: "Men's perms", zh: "男士烫发" },
  startWomen: { en: "Women's perms", zh: "女士烫发" },
  copyCurrent: { en: "Copy English", zh: "复制英文" },
  stylesTitle: { en: "Find what this perm is called", zh: "这类烫发叫什么" },
  stylesSubtitle: {
    en: "Chinese salon names often do not translate directly overseas. Use the Xiaohongshu reference and the effect-based English wording together.",
    zh: "很多中文烫发名在国外没有直译。最稳的方式是：小红书参考图 + 效果型英文描述一起给理发师看。",
  },
  selected: { en: "Selected", zh: "当前选择" },
  commonName: { en: "Chinese search name", zh: "小红书常用名" },
  englishName: { en: "English description", zh: "英文效果描述" },
  xhs: { en: "Open Xiaohongshu", zh: "找小红书参考图" },
  copied: { en: "Copied", zh: "已复制" },
  use: { en: "Use this look", zh: "选这个" },
  men: { en: "Men", zh: "男士" },
  women: { en: "Women", zh: "女士" },
  namesNote: {
    en: "Tip: overseas salons may not know the Chinese name. Show the images and describe the shape, curl size, volume, and where the curl starts.",
    zh: "提示：国外理发师不一定认识中文名。给他们看图时，重点说卷度大小、蓬松程度、卷从哪里开始。",
  },
  phraseTitle: { en: "Barber-ready English", zh: "直接给理发师看的英文" },
  phraseSubtitle: {
    en: "The selected perm generates one concise script, plus useful words for adjusting length, volume, sides, fringe, and curl size.",
    zh: "当前烫发会自动生成一段完整英文，再配上长度、蓬松、两侧、刘海和卷度的常用表达。",
  },
  quickWords: { en: "Useful words", zh: "常用词" },
  morePhrases: { en: "More phrases", zh: "更多可复制句子" },
  emergency: { en: "Rescue phrases", zh: "现场救急句" },
};

const genderOptions = [
  { id: "men", label: ui.men, defaultId: "mens-textured-perm" },
  { id: "women", label: ui.women, defaultId: "french-perm" },
];

const permLooks = [
  {
    id: "mens-textured-perm",
    gender: "men",
    zh: "男士纹理烫",
    en: "Men's textured perm",
    category: { en: "Natural texture", zh: "自然纹理" },
    aliases: ["纹理烫", "男生纹理烫"],
    description: {
      en: "Loose movement and volume on top, with a natural messy texture rather than tight curls.",
      zh: "头顶有松散纹理和自然蓬松感，不是小卷，也不是爆炸卷。",
    },
    query: "男士纹理烫 男生纹理烫 发型",
    scripts: [
      {
        en: "I found this reference as 男士纹理烫. I'd describe it as a men's textured perm: loose natural movement on top, not tight curls.",
        zh: "我找到的中文名是男士纹理烫。英文可以说：头顶自然松散、有纹理，不要小卷。",
      },
      {
        en: "Please keep the sides tidy and blend the top texture softly so it still looks easy to style day to day.",
        zh: "两侧请保持清爽，头顶纹理自然衔接，日常好打理。",
      },
    ],
  },
  {
    id: "root-lift-perm",
    gender: "men",
    zh: "摩根烫 / 发根烫",
    en: "Root lift perm",
    category: { en: "Root volume", zh: "发根蓬松" },
    aliases: ["摩根烫", "发根烫", "摩根碎盖"],
    description: {
      en: "A subtle lift at the roots, especially around the crown, to stop the hair sitting flat.",
      zh: "重点让发根和头顶蓬起来，解决贴头皮，不是把全头烫卷。",
    },
    query: "男士摩根烫 发根烫 摩根碎盖",
    scripts: [
      {
        en: "I want a subtle root lift perm, mainly around the crown, so the top does not sit flat.",
        zh: "我想做轻微发根烫，主要让头顶不要贴头皮。",
      },
      {
        en: "Please do not curl the ends too much; I only want soft root volume.",
        zh: "发尾不要太卷，只想要发根蓬松。",
      },
    ],
  },
  {
    id: "down-perm",
    gender: "men",
    zh: "服帖烫 / 侧边服帖烫",
    en: "Down perm for the sides",
    category: { en: "Tidy sides", zh: "两侧服帖" },
    aliases: ["服帖烫", "韩式服帖烫"],
    description: {
      en: "A perm technique used to calm bulky sides so the hair sits flatter and cleaner around the temples.",
      zh: "让两侧炸开的头发更服帖，太阳穴和鬓角附近看起来更干净。",
    },
    query: "男士服帖烫 侧边服帖烫 韩式服帖烫",
    scripts: [
      {
        en: "I'd like a down perm on the sides so the hair sits flatter around the temples.",
        zh: "我想在两侧做服帖烫，让太阳穴附近不要炸开。",
      },
      {
        en: "Please keep the top natural; the main goal is to control the bulky sides.",
        zh: "头顶保持自然，主要是控制两侧蓬出来的部分。",
      },
    ],
  },
  {
    id: "foil-perm",
    gender: "men",
    zh: "锡纸烫",
    en: "Foil perm / piecey textured perm",
    category: { en: "Piecey texture", zh: "束状纹理" },
    aliases: ["锡纸烫", "锡纸前刺"],
    description: {
      en: "A stronger, piecey texture with separated strands, more obvious and edgy than a soft textured perm.",
      zh: "束状感更明显，纹理更强，比普通纹理烫更有个性。",
    },
    query: "男生锡纸烫 锡纸前刺 发型",
    scripts: [
      {
        en: "This is called 锡纸烫 in Chinese. In English, I'd describe it as a piecey foil perm with separated texture.",
        zh: "中文叫锡纸烫。英文可以说：束状分明、有分离感的纹理烫。",
      },
      {
        en: "Please keep it textured but not too frizzy, and do not make the sides bulky.",
        zh: "希望有纹理但不要毛躁，两侧不要太炸。",
      },
    ],
  },
  {
    id: "clip-perm",
    gender: "men",
    zh: "钢夹烫",
    en: "Clip perm / pin-curl texture perm",
    category: { en: "Separated bends", zh: "硬朗纹理" },
    aliases: ["钢夹烫", "钢夹前刺"],
    description: {
      en: "Defined bends and lifted strands, usually sharper and more structured than a loose textured perm.",
      zh: "发束弯折感和支撑感更明显，比自然纹理烫更硬朗。",
    },
    query: "男生钢夹烫 钢夹前刺 发型",
    scripts: [
      {
        en: "I found this as 钢夹烫. I'd describe it as a clip perm with defined bends and lifted texture.",
        zh: "中文名是钢夹烫。英文可以说：有弯折感、支撑感强的纹理烫。",
      },
      {
        en: "Please keep the texture clean and separated, not fluffy all over.",
        zh: "希望纹理干净分明，不要整头蓬乱。",
      },
    ],
  },
  {
    id: "directional-perm",
    gender: "men",
    zh: "定位烫",
    en: "Directional perm / shape-control perm",
    category: { en: "Shape control", zh: "方向定型" },
    aliases: ["定位烫", "发根定位"],
    description: {
      en: "A light perm used to help the fringe or top sit in a chosen direction without looking very curly.",
      zh: "帮助刘海或头顶按指定方向走，不追求明显卷度。",
    },
    query: "男生定位烫 发根定位 烫发",
    scripts: [
      {
        en: "I'd like a light directional perm so the fringe and top naturally sit this way.",
        zh: "我想做轻微定位烫，让刘海和头顶自然按这个方向走。",
      },
      {
        en: "Please keep the curl very subtle; I mainly want shape and hold.",
        zh: "卷度要很轻，主要想要方向和支撑。",
      },
    ],
  },
  {
    id: "korean-parted-texture",
    gender: "men",
    zh: "微分纹理烫 / 微分碎盖烫",
    en: "Korean-style parted textured perm",
    category: { en: "Korean fringe", zh: "韩系微分" },
    aliases: ["微分纹理烫", "微分碎盖", "韩式微分"],
    description: {
      en: "Soft texture with a slight centre or off-centre part, often used for a Korean-style fringe shape.",
      zh: "带轻微中分或偏分的韩系刘海纹理，整体自然柔和。",
    },
    query: "微分纹理烫 微分碎盖烫 韩式微分 男生",
    scripts: [
      {
        en: "I'd like a Korean-style parted textured perm with a soft fringe split, not a hard middle part.",
        zh: "我想要韩式微分纹理烫，刘海自然分开，不要很死板的中分。",
      },
      {
        en: "Please keep the top airy and the fringe soft around the forehead.",
        zh: "头顶要轻盈，刘海在额头附近自然柔和。",
      },
    ],
  },
  {
    id: "spiky-texture-perm",
    gender: "men",
    zh: "烟花烫 / 束状纹理烫",
    en: "Spiky textured perm",
    category: { en: "High texture", zh: "强纹理" },
    aliases: ["烟花烫", "束状纹理烫"],
    description: {
      en: "A bolder texture with lifted, separated strands and more visible volume.",
      zh: "发束更炸、更立体，纹理和蓬松度都更强。",
    },
    query: "男生烟花烫 束状纹理烫 发型",
    scripts: [
      {
        en: "I want a spiky textured perm with lifted, separated strands, similar to this 烟花烫 reference.",
        zh: "我想要烟花烫这种束状纹理，发束有支撑感和分离感。",
      },
      {
        en: "Please control the volume at the sides so it does not get too wide.",
        zh: "两侧蓬松度请控制住，不要横向变宽。",
      },
    ],
  },
  {
    id: "french-perm",
    gender: "women",
    zh: "法式烫 / 法式卷",
    en: "Soft French-style curls",
    category: { en: "Airy loose curls", zh: "慵懒空气卷" },
    aliases: ["法式烫", "法式卷", "慵懒卷"],
    description: {
      en: "Soft airy waves with a relaxed, face-framing shape; not overly polished or tight.",
      zh: "柔和空气感卷，脸周自然修饰，慵懒但不凌乱。",
    },
    query: "法式烫 法式卷 女生 烫发",
    scripts: [
      {
        en: "I found this as 法式烫. I'd like soft French-style curls with airy volume and natural face-framing movement.",
        zh: "中文名是法式烫。英文可以说：柔和、空气感、脸周自然修饰的卷。",
      },
      {
        en: "Please make it relaxed rather than too neat, tight, or salon-set.",
        zh: "希望慵懒自然，不要太整齐、太小卷或太固定。",
      },
    ],
  },
  {
    id: "muma-waves",
    gender: "women",
    zh: "木马卷 / 木马烫",
    en: "Loose vertical wave perm",
    category: { en: "Soft vertical waves", zh: "柔和波浪" },
    aliases: ["木马卷", "木马烫"],
    description: {
      en: "Loose vertical waves with a gentle, slightly retro shape; softer than uniform egg-roll waves.",
      zh: "纵向大波纹，温柔带一点复古感，比蛋卷头更松弛。",
    },
    query: "木马卷 木马烫 女生 烫发",
    scripts: [
      {
        en: "This reference is called 木马卷 in Chinese. I'd describe it as loose vertical waves with a soft, natural finish.",
        zh: "中文叫木马卷。英文可以说：松弛的纵向波浪，整体自然柔和。",
      },
      {
        en: "Please keep the waves loose and avoid making them too uniform or tight.",
        zh: "波纹要松一点，不要太规律或太小卷。",
      },
    ],
  },
  {
    id: "cloud-perm",
    gender: "women",
    zh: "云朵烫",
    en: "Airy cloud perm",
    category: { en: "Airy volume", zh: "轻盈蓬松" },
    aliases: ["云朵烫", "云朵卷"],
    description: {
      en: "Soft, fluffy volume with gentle curves, usually more about airy shape than obvious curls.",
      zh: "像云朵一样轻盈蓬松，重点是柔和弧度和空气感，不是明显小卷。",
    },
    query: "云朵烫 云朵卷 女生 烫发",
    scripts: [
      {
        en: "I'd like an airy cloud perm: soft volume and gentle curves, not obvious tight curls.",
        zh: "我想要云朵烫：轻盈蓬松、有柔和弧度，不要明显小卷。",
      },
      {
        en: "Please keep the top natural and the ends soft, with an easy everyday shape.",
        zh: "头顶自然，发尾柔和，日常容易打理。",
      },
    ],
  },
  {
    id: "cushion-perm",
    gender: "women",
    zh: "气垫烫",
    en: "Soft volume perm",
    category: { en: "Soft fullness", zh: "蓬松显发量" },
    aliases: ["气垫烫", "空气感烫"],
    description: {
      en: "Soft fullness and bounce for flat hair, usually with a light bend rather than a strong curl pattern.",
      zh: "增加发量感和弹性，卷度轻，更像自然蓬起来。",
    },
    query: "气垫烫 女生 烫发 空气感",
    scripts: [
      {
        en: "I'd like a soft volume perm, similar to 气垫烫, to make my hair look fuller without strong curls.",
        zh: "我想要气垫烫这种柔和蓬松感，让头发显多，但不要强烈卷度。",
      },
      {
        en: "Please focus on natural bounce and keep it easy to blow-dry.",
        zh: "重点是自然弹性，日常容易吹出来。",
      },
    ],
  },
  {
    id: "fishtail-perm",
    gender: "women",
    zh: "鱼尾烫",
    en: "Fishtail ends / flipped layered waves",
    category: { en: "Flipped ends", zh: "发尾外翻" },
    aliases: ["鱼尾烫", "鱼尾卷"],
    description: {
      en: "Layered waves with the ends flicking outward, creating a light fishtail-like movement.",
      zh: "层次波浪加发尾外翻，发尾像鱼尾一样轻盈摆动。",
    },
    query: "鱼尾烫 鱼尾卷 女生 发尾外翻",
    scripts: [
      {
        en: "I'd like fishtail-style ends with soft layered waves and an outward flick at the bottom.",
        zh: "我想要鱼尾烫这种层次波浪，发尾轻微向外翻。",
      },
      {
        en: "Please keep the top smooth and put the movement mainly through the lower half.",
        zh: "头顶保持顺，动感主要在下半段和发尾。",
      },
    ],
  },
  {
    id: "egg-roll-perm",
    gender: "women",
    zh: "蛋卷头 / 蛋卷烫",
    en: "Egg roll waves / even S-wave perm",
    category: { en: "Even S-waves", zh: "规律 S 波纹" },
    aliases: ["蛋卷头", "蛋卷烫", "蛋蛋卷"],
    description: {
      en: "Repeated, even S-shaped waves with a fuller, cute-retro texture.",
      zh: "规律重复的 S 型波纹，蓬松、有复古甜感。",
    },
    query: "蛋卷头 蛋卷烫 蛋蛋卷 女生",
    scripts: [
      {
        en: "I want egg roll waves: even soft S-waves with fullness, but not frizzy.",
        zh: "我想要蛋卷头：均匀 S 波纹，有蓬松感但不要毛躁。",
      },
      {
        en: "Please keep the wave size medium, not tiny curls.",
        zh: "卷度保持中等，不要细小卷。",
      },
    ],
  },
  {
    id: "water-wave-perm",
    gender: "women",
    zh: "水波纹烫",
    en: "Water wave perm",
    category: { en: "Ripple waves", zh: "水波纹" },
    aliases: ["水波纹", "水波纹烫"],
    description: {
      en: "Soft ripple-like waves, smoother and more flowing than small curls.",
      zh: "像水波一样连续起伏，比小卷更顺、更流动。",
    },
    query: "水波纹烫 水波纹 女生 烫发",
    scripts: [
      {
        en: "I'd like a water wave perm with smooth ripple-like waves, not tight curls.",
        zh: "我想要水波纹烫：连续柔和的波纹，不要小卷。",
      },
      {
        en: "Please make the waves soft and glossy rather than fluffy.",
        zh: "希望波纹柔和有光泽，不要炸毛。",
      },
    ],
  },
  {
    id: "wool-curls",
    gender: "women",
    zh: "羊毛卷 / 小羊毛卷",
    en: "Tight small curls / spiral perm",
    category: { en: "Small curls", zh: "细密小卷" },
    aliases: ["羊毛卷", "小羊毛卷", "泰迪卷"],
    description: {
      en: "Small defined curls with visible texture. It creates volume, so the shape needs careful control.",
      zh: "细密清晰的小卷，纹理明显，会显蓬松，所以需要控制轮廓。",
    },
    query: "羊毛卷 小羊毛卷 泰迪卷 女生",
    scripts: [
      {
        en: "I'd like tight small curls, similar to 羊毛卷, but please keep the overall shape controlled.",
        zh: "我想要羊毛卷这种小卷，但整体轮廓请控制住。",
      },
      {
        en: "Please do not cut the fringe too short because the curls will bounce up.",
        zh: "刘海不要剪太短，因为卷起来会弹上去。",
      },
    ],
  },
  {
    id: "c-curl-perm",
    gender: "women",
    zh: "C 字卷 / 内扣烫",
    en: "C-curl ends / inward bend perm",
    category: { en: "Ends only", zh: "发尾弧度" },
    aliases: ["C 字卷", "C字卷", "内扣烫"],
    description: {
      en: "A clean inward C-shaped bend at the ends, low-key and easy to maintain.",
      zh: "发尾向内形成 C 字弧度，干净自然、好打理。",
    },
    query: "C字卷 内扣烫 女生 发尾",
    scripts: [
      {
        en: "I'd like soft C-curl ends, just an inward bend at the bottom, not a full-head curl.",
        zh: "我想要 C 字卷，只在发尾内扣，不要全头卷。",
      },
      {
        en: "Please keep the top smooth and natural.",
        zh: "头顶请保持顺滑自然。",
      },
    ],
  },
  {
    id: "curtain-fringe-perm",
    gender: "women",
    zh: "八字刘海烫 / 刘海纹理烫",
    en: "Curtain fringe perm",
    category: { en: "Fringe shape", zh: "刘海修饰" },
    aliases: ["八字刘海烫", "刘海烫", "刘海纹理烫"],
    description: {
      en: "A soft bend in the fringe so it opens naturally and frames the cheekbones.",
      zh: "让刘海自然向两边打开，修饰颧骨和脸型。",
    },
    query: "八字刘海烫 刘海纹理烫 女生",
    scripts: [
      {
        en: "I'd like a soft curtain fringe perm so the fringe opens naturally and frames my face.",
        zh: "我想做八字刘海烫，让刘海自然向两边打开修饰脸型。",
      },
      {
        en: "Please keep the bend soft, not too curled or too short.",
        zh: "弧度要柔和，不要太卷，也不要太短。",
      },
    ],
  },
];

const state = {
  lang: "zh",
  gender: "men",
  selectedPermId: "mens-textured-perm",
};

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

let toastTimer;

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

function visibleLooks() {
  return permLooks.filter((look) => look.gender === state.gender);
}

function defaultLookId(gender) {
  return genderOptions.find((option) => option.id === gender)?.defaultId || permLooks[0].id;
}

function selectedLook() {
  const current = permLooks.find((look) => look.id === state.selectedPermId);
  if (current?.gender === state.gender) return current;
  return permLooks.find((look) => look.id === defaultLookId(state.gender)) || visibleLooks()[0] || permLooks[0];
}

function commonNames(look) {
  return [
    ...new Set(
      [look.zh, ...look.aliases]
        .flatMap((name) => name.split(/\s*\/\s*/))
        .map((name) => name.trim())
        .filter(Boolean),
    ),
  ];
}

function setGender(gender) {
  state.gender = gender;
  if (selectedLook().gender !== gender) {
    state.selectedPermId = defaultLookId(gender);
  }
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 1500);
}

function renderAll() {
  renderChrome();
  renderHome();
  renderStyles();
  renderPhrases();
}

function renderChrome() {
  document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : "en";
  els.brandTitle.textContent = T(ui.brand);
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
    { en: "Choose men or women", zh: "先分男士/女士" },
    { en: "Open Xiaohongshu refs", zh: "找小红书同款图" },
    { en: "Copy clear English", zh: "复制英文给理发师" },
  ];

  els.home.innerHTML = `
    <div class="home-grid compact-home">
      <div>
        ${sectionHeading(ui.brand, ui.tagline, 1)}
        <div class="home-actions">
          <button class="button button-primary" type="button" data-start-gender="men">${escapeHtml(T(ui.startMen))}</button>
          <button class="button" type="button" data-start-gender="women">${escapeHtml(T(ui.startWomen))}</button>
          <button class="button button-quiet" type="button" data-copy-current>${escapeHtml(T(ui.copyCurrent))}</button>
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
  const look = selectedLook();
  state.selectedPermId = look.id;
  els.stylesHeader.innerHTML = sectionHeading(ui.stylesTitle, ui.stylesSubtitle);
  renderSelectedPanel();
  renderGenderPanel();
  renderLookGrid();
}

function renderSelectedPanel() {
  const look = selectedLook();
  els.selectedPanel.innerHTML = `
    <article class="selected-card">
      <div class="selected-copy">
        <div class="style-meta">
          <span class="pill teal">${escapeHtml(T(ui.selected))}</span>
          <span class="pill">${escapeHtml(T(look.category))}</span>
        </div>
        <h3>${escapeHtml(look.zh)}</h3>
        <dl class="name-list">
          <div>
            <dt>${escapeHtml(T(ui.commonName))}</dt>
            <dd>${escapeHtml(commonNames(look).join(" / "))}</dd>
          </div>
          <div>
            <dt>${escapeHtml(T(ui.englishName))}</dt>
            <dd>${escapeHtml(look.en)}</dd>
          </div>
        </dl>
        <p>${escapeHtml(T(look.description))}</p>
        <p class="note">${escapeHtml(T(ui.namesNote))}</p>
      </div>
      <div class="selected-actions">
        <a class="button button-primary" href="${xhsUrl(look)}" target="_blank" rel="noopener">${escapeHtml(T(ui.xhs))}</a>
        <button class="button button-coral" type="button" data-copy-current>${escapeHtml(T(ui.copyCurrent))}</button>
      </div>
    </article>
  `;
}

function renderGenderPanel() {
  els.filterPanel.innerHTML = `
    <div class="gender-switch" role="tablist" aria-label="Perm gender">
      ${genderOptions
        .map((option) => {
          const active = option.id === state.gender ? " active" : "";
          return `
            <button class="segment-button${active}" type="button" data-gender="${option.id}" aria-pressed="${option.id === state.gender}">
              ${escapeHtml(T(option.label))}
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderLookGrid() {
  els.styleGrid.innerHTML = visibleLooks()
    .map((look) => {
      const selected = look.id === state.selectedPermId ? " selected" : "";
      return `
        <article class="look-card${selected}">
          <button class="look-button" type="button" data-select-perm="${look.id}">
            <span class="look-title">${escapeHtml(look.zh)}</span>
            <span class="look-english">${escapeHtml(look.en)}</span>
            <span class="look-desc">${escapeHtml(T(look.description))}</span>
            <span class="alias-row">
              ${look.aliases.slice(0, 3).map((alias) => `<span class="pill">${escapeHtml(alias)}</span>`).join("")}
            </span>
            <span class="look-use">${escapeHtml(T(ui.use))}</span>
          </button>
        </article>
      `;
    })
    .join("");
}

function renderPhrases() {
  const look = selectedLook();
  els.assistant.innerHTML = `
    ${sectionHeading(ui.phraseTitle, ui.phraseSubtitle)}
    <div class="assistant-grid">
      <article class="phrase-card feature-card">
        <div class="style-meta">
          <span class="pill teal">${escapeHtml(look.zh)}</span>
          <span class="pill">${escapeHtml(look.en)}</span>
        </div>
        <h3>${escapeHtml(T(ui.copyCurrent))}</h3>
        <p class="script-preview">${escapeHtml(englishSummary(look))}</p>
        <div class="button-row">
          <button class="button button-coral" type="button" data-copy-current>${escapeHtml(T(ui.copyCurrent))}</button>
          <a class="button button-primary" href="${xhsUrl(look)}" target="_blank" rel="noopener">${escapeHtml(T(ui.xhs))}</a>
        </div>
      </article>
      <div class="phrase-section">
        <h3>${escapeHtml(T(ui.quickWords))}</h3>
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
    <div class="phrase-section spaced-section">
      <h3>${escapeHtml(T(ui.morePhrases))}</h3>
      <div class="phrase-grid">
        ${look.scripts.map((phrase) => phraseCard(phrase)).join("")}
        ${generalPhrases.flatMap((group) => group.phrases).map((phrase) => phraseCard(phrase)).join("")}
      </div>
    </div>
    <div class="phrase-section spaced-section">
      <h3>${escapeHtml(T(ui.emergency))}</h3>
      <div class="phrase-grid compact-phrases">
        ${emergencyPhrases.map((phrase) => phraseCard(phrase)).join("")}
      </div>
    </div>
  `;
}

function phraseCard(phrase) {
  return `
    <article class="phrase-card">
      <p>${escapeHtml(phrase.en)}</p>
      <p>${escapeHtml(phrase.zh)}</p>
      <button class="button button-small" type="button" data-copy-text="${encodeURIComponent(phrase.en)}">${escapeHtml(T(ui.copyCurrent))}</button>
    </article>
  `;
}

function xhsUrl(look) {
  return `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(look.query)}`;
}

function englishSummary(look) {
  return [
    `Hi, I found this reference under the Chinese salon name "${look.zh}".`,
    `In English, I would describe it as: ${look.en}. ${look.description.en}`,
    ...look.scripts.slice(1).map((script) => script.en),
    "Please use the reference photos for the exact shape, because the Chinese name may not translate directly.",
  ].join("\n");
}

function selectPerm(id, shouldScroll = false) {
  const look = permLooks.find((item) => item.id === id);
  if (!look) return;
  state.gender = look.gender;
  state.selectedPermId = id;
  renderStyles();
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

  const startGender = target.dataset.startGender;
  if (startGender) {
    setGender(startGender);
    state.selectedPermId = defaultLookId(startGender);
    renderStyles();
    renderPhrases();
    document.getElementById("styles")?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", "#styles");
    return;
  }

  const gender = target.dataset.gender;
  if (gender) {
    setGender(gender);
    state.selectedPermId = defaultLookId(gender);
    renderStyles();
    renderPhrases();
    return;
  }

  const permId = target.dataset.selectPerm;
  if (permId) {
    selectPerm(permId);
    return;
  }

  if (target.dataset.copyCurrent !== undefined) {
    copyText(englishSummary(selectedLook()));
    return;
  }

  if (target.dataset.copyText) {
    copyText(decodeURIComponent(target.dataset.copyText));
  }
});

renderAll();
