export function text(value, lang = "en") {
  if (typeof value === "string") return value;
  if (!value) return "";
  return value[lang] || value.en || value.zh || "";
}

export const vocabulary = [
  { en: "roots", zh: "发根" },
  { en: "crown", zh: "头顶/头旋" },
  { en: "sides", zh: "两侧" },
  { en: "temples", zh: "太阳穴附近" },
  { en: "fringe", zh: "刘海" },
  { en: "ends", zh: "发尾" },
  { en: "layers", zh: "层次" },
  { en: "curl size", zh: "卷度大小" },
  { en: "loose waves", zh: "松弛波浪" },
  { en: "tight curls", zh: "细密小卷" },
  { en: "root volume", zh: "发根蓬松" },
  { en: "piecey texture", zh: "束状纹理" },
  { en: "face-framing", zh: "修饰脸型" },
  { en: "not too frizzy", zh: "不要毛躁" },
  { en: "easy to style", zh: "好打理" },
];

export const generalPhrases = [
  {
    title: { en: "Shape", zh: "形状" },
    phrases: [
      {
        en: "Please keep the curl loose and natural, not tight or old-fashioned.",
        zh: "卷度请松弛自然一点，不要太小卷或显老。",
      },
      {
        en: "I want the volume controlled at the sides, with more lift on top.",
        zh: "两侧蓬松度请控制住，头顶可以更蓬一点。",
      },
      {
        en: "Can you start the curl lower down, around the mid-lengths and ends?",
        zh: "卷能不能从中段和发尾开始，不要从发根就卷？",
      },
    ],
  },
  {
    title: { en: "Consultation", zh: "咨询" },
    phrases: [
      {
        en: "Does this suit my hair length and hair texture?",
        zh: "这个适合我的长度和发质吗？",
      },
      {
        en: "What would you adjust so it works better on my hair?",
        zh: "你建议怎么调整，才更适合我的头发？",
      },
      {
        en: "Please tell me if this needs daily styling before we start.",
        zh: "开始前请告诉我这个日常是不是需要经常打理。",
      },
    ],
  },
];

export const emergencyPhrases = [
  {
    en: "Could we make it softer and less curly?",
    zh: "可以让它更柔和、卷度小一点吗？",
  },
  {
    en: "Please do not take off too much length.",
    zh: "请不要剪掉太多长度。",
  },
  {
    en: "Can we keep the fringe longer? It will bounce up after the perm.",
    zh: "刘海可以留长一点吗？烫完会弹上去。",
  },
  {
    en: "I prefer natural volume, not a very puffy shape.",
    zh: "我想要自然蓬松，不要特别炸的形状。",
  },
  {
    en: "Could you show me how to dry and style this at home?",
    zh: "可以教我回家怎么吹、怎么打理吗？",
  },
];
