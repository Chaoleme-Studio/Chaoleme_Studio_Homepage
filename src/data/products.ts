import { Activity, ClipboardList, Eye, FolderKanban, MessagesSquare, Send } from "lucide-vue-next";

export type ProductSlug =
  | "pm-book"
  | "quicklook-fast"
  | "eyes-on-me"
  | "pubflow"
  | "chatinsight"
  | "clipcascade"
  | "qin";

export interface Product {
  slug: ProductSlug;
  index: string;
  name: string;
  englishName: string;
  category: string;
  tagline: string;
  description: string;
  longDescription: string;
  version: string;
  platform: string;
  statusLabel: string;
  featured: boolean;
  icon: typeof Send;
  iconImage?: string;
  previewImage?: string;
  secondaryImage?: string;
  githubUrl?: string;
  releaseUrl?: string;
  liveUrl?: string;
  tags: string[];
  stack: string[];
  highlights: string[];
  points: Array<{ label: string; value: string }>;
}

export const products: Product[] = [
  {
    slug: "pm-book",
    index: "01",
    name: "PM-Book",
    englishName: "PROJECT WORKBENCH",
    category: "项目管理",
    tagline: "多项目合同、需求、会议与工时，收进同一个本地工作台。",
    description:
      "面向项目经理与执行负责人的本地优先工作台，把多项目台账、合同节点、会议纪要与工时统计整理得清清楚楚。",
    longDescription:
      "PM-Book 解决的是多项目并行时信息散落各处的痛点：合同扫描件在文件夹、需求待办在聊天记录、会议遗留和工时在表格里。它基于 SQLite 关系型本地存储与 Electron 桌面端构建，让你在一个指挥中心里看清每个项目的健康度、里程碑与待跟进事项，数据完全留在自己电脑上。",
    version: "v1.1.0",
    platform: "macOS / Windows · 本地桌面",
    statusLabel: "开源发布",
    featured: true,
    icon: FolderKanban,
    iconImage: "/images/pmbook-icon.png",
    previewImage: "/images/pmbook-preview.png",
    secondaryImage: "/images/pmbook-contracts.png",
    githubUrl: "https://github.com/Chaoleme-Studio/PM-Book",
    releaseUrl: "https://github.com/Chaoleme-Studio/PM-Book/releases",
    tags: ["多项目指挥中心", "合同与里程碑", "工时分析", "SQLite 本地库"],
    stack: ["Electron", "Vue 3", "TypeScript", "SQLite"],
    highlights: ["多项目全局健康度与延期提醒", "合同、需求、会议与工时关系联动", "纯本地存储，支持命令行与备份迁移"],
    points: [
      { label: "全局指挥中心", value: "一屏掌握所有项目进度、风险与会议遗留" },
      { label: "结构化台账", value: "合同、里程碑、需求任务与共享人员池统一关联" },
      { label: "工时与复盘", value: "按日历与维度统计投入，随时导出汇报视图" },
    ],
  },
  {
    slug: "quicklook-fast",
    index: "02",
    name: "QuickLook Fast",
    englishName: "QUICK FILE PREVIEW",
    category: "效率工具",
    tagline: "按下空格，文件一眼看见。",
    description:
      "跨平台离线优先文件快速预览工具。选中文档、图片、表格、压缩包或 3D 模型，按空格即刻查看，再按收起。",
    longDescription:
      "为了看一眼 PDF、Excel、Word 或多层压缩包里的内容，没必要每次都等重型办公软件冷启动。QuickLook Fast 接入系统文件管理器，支持 Windows、macOS 与 Linux，所有解析与渲染默认在本机完成，让查找和核对文件重新变得轻快顺手。",
    version: "v1.3.1",
    platform: "Windows / macOS / Linux",
    statusLabel: "开源发布",
    featured: true,
    icon: Eye,
    iconImage: "/images/quicklook-icon.png",
    previewImage: "/images/quicklook-preview.png",
    githubUrl: "https://github.com/Chaoleme-Studio/quick_look_fast",
    releaseUrl: "https://github.com/Chaoleme-Studio/quick_look_fast/releases",
    tags: ["空格即看", "多格式支持", "离线优先", "跨平台"],
    stack: ["Electron", "TypeScript", "Swift", "Win32"],
    highlights: ["文档、表格、PDF、压缩包与代码统一预览", "支持 Finder / Explorer / Directory Opus", "完全离线运行，不上传任何本地文件"],
    points: [
      { label: "选中即预览", value: "系统文件管理器直接按空格，也支持窗口拖放" },
      { label: "格式覆盖广", value: "Office、PDF、音视频、嵌套压缩包与文本代码" },
      { label: "零打断体验", value: "极速呼出、键盘翻页，再按一次干净收起" },
    ],
  },
  {
    slug: "eyes-on-me",
    index: "03",
    name: "Eyes-on-me",
    englishName: "DESKTOP TELEMETRY",
    category: "专注与复盘",
    tagline: "以为一直在工作，一抬头三小时不知花哪了。",
    description:
      "轻量级桌面活动记录、实时监控墙与专注度复盘控制台，帮你把每天真实的时间流向变成清晰的报表。",
    longDescription:
      "Eyes-on-me 由 Rust 轻量采集端与白蓝极简 Web 控制台组成，支持个人专注复盘与多设备团队集群概览。它内置清晰的隐私过滤规则（自动跳过隐私窗口与敏感域名），让你在不牺牲边界的前提下，看清应用切换频率、活跃时段与真实投入。",
    version: "v2.1.1",
    platform: "macOS / Windows / Web 控制台",
    statusLabel: "开源发布",
    featured: true,
    icon: Activity,
    previewImage: "/images/eyesonme-preview.png?v=2",
    secondaryImage: "/images/eyesonme-live.png?v=2",
    githubUrl: "https://github.com/Chaoleme-Studio/Eyes-on-me",
    releaseUrl: "https://github.com/Chaoleme-Studio/Eyes-on-me/releases",
    tags: ["Rust 轻量采集", "实时监控墙", "隐私过滤", "时间复盘"],
    stack: ["Rust", "Vue 3", "TypeScript", "SQLite"],
    highlights: ["低占用桌面采集与本地断网缓存队列", "应用分类、专注度评分与小时级趋势", "内置隐私窗口跳过与域名过滤规则"],
    points: [
      { label: "静默采集", value: "Rust 原生守护进程，低内存与低 CPU 占用" },
      { label: "隐私可控", value: "支持自动跳过无痕窗口与自定义屏蔽规则" },
      { label: "清晰复盘", value: "多维度应用占比与日报总结，一眼看清时间去向" },
    ],
  },
  {
    slug: "pubflow",
    index: "04",
    name: "PubFlow Pro",
    englishName: "CONTENT DISTRIBUTION",
    category: "内容发布",
    tagline: "一次创作，顺畅抵达每个内容平台。",
    description:
      "面向创作者与运营团队的多平台自动发布流水线，统一管理素材、文案与平台选择器，省去重复上传与填表。",
    longDescription:
      "PubFlow Pro 把原本繁琐的「逐个平台打开网页、上传视频、填标题、加标签、盯进度」收进一条可复用的自动化流水线。配合浏览器扩展与桌面原生引擎，支持动态选择器热更新、发布状态追踪与多设备授权管理。",
    version: "v3.0.1",
    platform: "浏览器扩展 · 原生端 · 官网服务",
    statusLabel: "在线服务",
    featured: false,
    icon: Send,
    iconImage: "/images/pubflow-icon.svg",
    previewImage: "/images/pubflow-preview.png",
    liveUrl: "https://www.pubflow.chaoleme.cn",
    tags: ["多平台分发", "自动填充", "原生引擎", "状态追溯"],
    stack: ["TypeScript", "Vue 3", "Rust", "Axum"],
    highlights: ["主流视频与图文平台统一编排分发", "动态选择器更新，减少平台改版折腾", "完整发布日志与失败定位回流"],
    points: [
      { label: "素材归档", value: "视频、封面与多平台文案一次准备好" },
      { label: "自动填充", value: "按平台规则自动填写标题、话题与发布项" },
      { label: "结果回流", value: "实时查看各平台发布进度与异常提示" },
    ],
  },
  {
    slug: "chatinsight",
    index: "05",
    name: "ChatInsight",
    englishName: "GROUP CHAT REPORT",
    category: "聊天洞察",
    tagline: "在本地把热闹群聊，整理成一份好看的日报。",
    description:
      "纯本地解密聊天记录，结合 LLM 提取话题、金句与活跃时段，套上可安装皮肤一键导出 HTML 与长图。",
    longDescription:
      "ChatInsight 坚持隐私优先：聊天数据库的解密与解析全部发生在你的本机。你可以在不上传原始数据库的前提下，按日或按周生成结构化群聊报告，并自由切换不同风格的报告皮肤，轻松沉淀社群精华。",
    version: "v4",
    platform: "macOS / Windows · 桌面端 & CLI",
    statusLabel: "内测体验",
    featured: false,
    icon: MessagesSquare,
    iconImage: "/images/chatinsight-icon.png",
    previewImage: "/images/chatinsight-preview.png?v=3",
    secondaryImage: "/images/chatinsight-skins.png?v=3",
    liveUrl: "https://www.chatinsight.chaoleme.cn",
    tags: ["本地解密", "AI 群聊日报", "可安装皮肤", "一键出图"],
    stack: ["Rust", "Vue 3", "TypeScript", "LLM"],
    highlights: ["本地解析聊天记录，原始库不离机", "自动提炼话题脉络、活跃曲线与群友称号", "支持插件化皮肤，导出高清 HTML / 图片"],
    points: [
      { label: "本地读取", value: "在本机完成解密与索引，严守数据边界" },
      { label: "智能整理", value: "自动聚类核心话题、金句与发言分布" },
      { label: "换肤导出", value: "多种排版主题随心切换，一键生成分享图" },
    ],
  },
  {
    slug: "clipcascade",
    index: "06",
    name: "ClipCascade_go",
    englishName: "E2EE CLIPBOARD SYNC",
    category: "跨端同步",
    tagline: "电脑手机传文字、截图与文件，不必再找中转。",
    description:
      "支持端到端加密与自托管的跨设备剪贴板同步工具，覆盖 macOS、Windows、Linux、Android 与网页端。",
    longDescription:
      "ClipCascade_go 用 Go 重构了服务端与轻量化桌面端，配合 Android 客户端与网页剪贴板面板，提供局域网与公网无缝同步体验。全程支持端到端加密（E2EE）与 Docker 一键自部署，复制即同步，告别文件传输助手。",
    version: "v2.10",
    platform: "macOS / Windows / Linux / Android / Web",
    statusLabel: "开源自部署",
    featured: false,
    icon: ClipboardList,
    iconImage: "/images/clipcascade-icon.png",
    previewImage: "/images/clipcascade-preview.png?v=2",
    secondaryImage: "/images/clipcascade-architecture.png",
    githubUrl: "https://github.com/Chaoleme-Studio/ClipCascade_go",
    releaseUrl: "https://github.com/Chaoleme-Studio/ClipCascade_go/releases",
    tags: ["端到端加密", "文字图片文件", "Docker 自托管", "全平台"],
    stack: ["Go", "Kotlin", "Docker", "WebSocket"],
    highlights: ["支持文字、截图与大文件分层同步", "端到端加密保护，服务端不可见明文", "单二进制 / Docker 极速私有部署"],
    points: [
      { label: "复制即达", value: "桌面与手机剪贴板实时双向同步" },
      { label: "端到端加密", value: "本地加密传输，确保剪贴板隐私安全" },
      { label: "轻量自托管", value: "Go 单文件服务端 + 网页控制台，随手部署" },
    ],
  },
  {
    slug: "qin",
    index: "07",
    name: "秦王扫六合",
    englishName: "PERSONAL KNOWLEDGE VAULT",
    category: "知识库",
    tagline: "把散落各平台的收藏、文档与网页，统一收进一座私人知识库。",
    description:
      "一体化多端个人知识与采集工作台，整合浏览器扩展、移动端分享与 API，并行支持混合检索、树推理与知识图谱。",
    longDescription:
      "秦王扫六合（秦简）仍在持续打磨中，目标是把微信、网页、视频与本地文档的碎片收藏汇集到统一底座。新版后端基于 .NET 11 + SQLite，配合 Vue 3 工作台与浏览器扩展，支持混合检索（BM25 / 向量 / PageIndex / 图谱），原始资料完全掌握在自己手里。",
    version: "v2 dev",
    platform: "Web · 浏览器扩展 · 移动端 · 自托管",
    statusLabel: "开发中",
    featured: false,
    icon: ClipboardList,
    iconImage: "/images/qin-icon.svg",
    previewImage: "/images/qin-preview.png",
    secondaryImage: "/images/qin-search.png",
    tags: ["多端采集", "Hybrid 检索", "知识图谱", "私有自托管"],
    stack: [".NET 11", "Vue 3", "SQLite", "MCP"],
    highlights: ["统一收纳网页、文档、音视频与多平台收藏", "支持 Hybrid / PageIndex / BM25 / 图数据库并行检索", "私有部署 + API Key + MCP 接入"],
    points: [
      { label: "统一采集入口", value: "浏览器扩展、分享入口、API 与手动导入全打通" },
      { label: "多引擎检索", value: "关键词、语义向量、树推理与知识图谱并行召回" },
      { label: "长期私有掌控", value: "原始快照与元数据全部落库自有服务器" },
    ],
  },
];

export const featuredProducts = products.filter((p) => p.featured);
export const ecosystemProducts = products.filter((p) => !p.featured);

export function findProduct(slug: string): Product | undefined {
  // Backward compatibility for legacy links
  if (slug === "chaoleme") return products[0];
  return products.find((product) => product.slug === slug);
}
