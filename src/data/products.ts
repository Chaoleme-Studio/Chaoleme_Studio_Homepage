import { Clapperboard, Eye, MessagesSquare, Send } from "lucide-vue-next";

export interface Product {
  slug: string;
  index: string;
  name: string;
  englishName: string;
  tagline: string;
  description: string;
  longDescription: string;
  tone: "orange" | "blue" | "green" | "violet";
  status: string;
  icon: typeof Send;
  tags: string[];
  signals: Array<{ value: string; label: string }>;
  points: Array<{ label: string; value: string }>;
}

export const products: Product[] = [
  {
    slug: "chaoleme",
    index: "01",
    name: "抄了么工作台",
    englishName: "CREATION WORKBENCH",
    tagline: "把素材，做成作品的地方。",
    description:
      "一体化的内容创作工作台，视频剪辑与图像编辑收进同一个工作区，网页、桌面、插件三端同源。",
    longDescription:
      "抄了么工作台把「剪视频」和「修图」这两件常常来回切换软件的事，收进同一个顺手的工作区。它整合了完整的视频剪辑与图像编辑能力，在网页、桌面与浏览器插件之间共享同一套页面，让创作从素材到成片保持在一条流程里。",
    tone: "orange",
    status: "BETA / WEB + DESKTOP",
    icon: Clapperboard,
    tags: ["视频剪辑", "图像编辑", "三端同源"],
    signals: [
      { value: "EDIT", label: "VIDEO" },
      { value: "PAINT", label: "IMAGE" },
      { value: "3-END", label: "RUNTIME" },
    ],
    points: [
      { label: "汇入素材", value: "视频与图片统一管理" },
      { label: "就地创作", value: "剪辑与图像编辑同屏" },
      { label: "导出复用", value: "成片一次导出多处用" },
    ],
  },
  {
    slug: "pubflow",
    index: "02",
    name: "PubFlow",
    englishName: "CONTENT DISTRIBUTION",
    tagline: "一次创作，顺畅抵达每个平台。",
    description:
      "为短视频创作者设计的多平台自动发布工具，把素材、文案与发布状态收进同一条流水线。",
    longDescription:
      "PubFlow 是一款跨平台短视频自动发布工具。它把重复的「逐个平台上传、填标题、贴话题」变成一条可编排的流水线：内置各平台选择器自动填充发布，配合订阅授权与设备绑定守住边界，每一次发布都能被追踪、被复用。",
    tone: "blue",
    status: "BETA / EXTENSION",
    icon: Send,
    tags: ["多平台发布", "自动填充", "订阅授权"],
    signals: [
      { value: "MULTI", label: "CHANNEL" },
      { value: "AUTO", label: "FILL" },
      { value: "LEASE", label: "SECURED" },
    ],
    points: [
      { label: "内容准备", value: "素材与文案归档" },
      { label: "一键分发", value: "多平台自动填充发布" },
      { label: "结果回流", value: "进度与异常可追溯" },
    ],
  },
  {
    slug: "quicklook-fast",
    index: "03",
    name: "QuickLook Fast",
    englishName: "QUICK FILE PREVIEW",
    tagline: "按下空格，文件一眼看见。",
    description:
      "选中文件或文件夹，快速查看文档、图片、压缩包等内容，预览优先在本机完成。",
    longDescription:
      "QuickLook Fast 是一款本地优先的跨平台文件预览工具。完成系统接入后，选中文件按空格即可预览；文档、图片、音视频、压缩包和更多格式都能在一个窗口中查看。也可以直接选择或拖入文件，减少来回打开应用的等待。",
    tone: "violet",
    status: "LOCAL FIRST / DESKTOP",
    icon: Eye,
    tags: ["空格预览", "多格式", "本地优先"],
    signals: [
      { value: "SPACE", label: "QUICK LOOK" },
      { value: "MULTI", label: "FORMATS" },
      { value: "LOCAL", label: "PREVIEW" },
    ],
    points: [
      { label: "选中文件", value: "文件管理器、窗口选择或拖放" },
      { label: "按键预览", value: "空格打开，再按一次收起" },
      { label: "查看更多", value: "文档、图片、压缩包与更多格式" },
    ],
  },
  {
    slug: "chatinsight",
    index: "04",
    name: "ChatInsight",
    englishName: "GROUP CHAT REPORT",
    tagline: "把群聊，读成一份好看的日报。",
    description:
      "在本地解密聊天记录，用 LLM 生成群聊日报与周报，套上可安装的报告皮肤导出 HTML 与图片。",
    longDescription:
      "ChatInsight 在你自己的电脑上解密并读取聊天库，把一整天的群聊整理成结构化的日报——话题、活跃时段、金句与头衔一目了然。再换上不同的报告皮肤，一键导出成好看的 HTML 或图片。数据默认留在本地，隐私是它的出厂设置。",
    tone: "green",
    status: "LOCAL FIRST / DESKTOP",
    icon: MessagesSquare,
    tags: ["本地解析", "群聊日报", "报告皮肤"],
    signals: [
      { value: "LOCAL", label: "DECRYPT" },
      { value: "DAILY", label: "REPORT" },
      { value: "SKIN", label: "EXPORT" },
    ],
    points: [
      { label: "读本地库", value: "微信 / QQ / 钉钉 / 企微 / 飞书" },
      { label: "生成日报", value: "话题、活跃与金句" },
      { label: "套皮导出", value: "HTML / 图片一键出图" },
    ],
  },
];

export function findProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}
