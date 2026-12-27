<script setup lang="ts">
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  ChevronsDown,
  Copy,
  Github,
  Globe,
  HardDrive,
  Laptop,
  Layers,
  Mail,
  ShieldCheck,
  Terminal,
} from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref } from "vue";
import FeaturedCarousel from "../components/FeaturedCarousel.vue";
import ProductVisual from "../components/ProductVisual.vue";
import { ecosystemProducts, featuredProducts, products } from "../data/products";
import { startStarFlight } from "../lib/starFlight";

const skyRef = ref<HTMLElement | null>(null);
const flightCanvasRef = ref<HTMLCanvasElement | null>(null);
const introRef = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const prismRef = ref<HTMLElement | null>(null);

const platformScroll = ref(0);
const copiedCmd = ref(false);

const isDev = import.meta.env.DEV;
const chaoFontOptions = [
  { id: "heiti", label: "重工黑体", src: "/images/chao-prism.webp?v=5" },
  { id: "songti", label: "艺术宋体", src: "/images/chao-prism-songti.webp" },
  { id: "kinetic", label: "疾风斜体", src: "/images/chao-prism-kinetic.webp" },
  { id: "xingkai", label: "现代行楷", src: "/images/chao-prism-xingkai.webp" },
] as const;

type ChaoFontId = (typeof chaoFontOptions)[number]["id"];

function resolveInitialChaoFont(): ChaoFontId {
  if (!isDev || typeof window === "undefined") return "heiti";
  const fromQuery = new URLSearchParams(window.location.search).get("chao");
  if (chaoFontOptions.some((o) => o.id === fromQuery)) return fromQuery as ChaoFontId;
  const saved = window.localStorage.getItem("chaoleme:dev-chao-font");
  if (chaoFontOptions.some((o) => o.id === saved)) return saved as ChaoFontId;
  return "heiti";
}

const activeChaoFont = ref<ChaoFontId>(resolveInitialChaoFont());
const activeChaoSrc = () =>
  chaoFontOptions.find((o) => o.id === activeChaoFont.value)?.src ?? chaoFontOptions[0].src;

function selectChaoFont(id: ChaoFontId) {
  activeChaoFont.value = id;
  try {
    window.localStorage.setItem("chaoleme:dev-chao-font", id);
  } catch {
    // ignore storage errors
  }
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function handleHeroPointerMove(event: PointerEvent) {
  const el = prismRef.value;
  if (!el || event.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const c = (event.clientX - rect.left) / rect.width - 0.5;
  const d = (event.clientY - rect.top) / rect.height - 0.5;
  // Exact AwAUI mouse-tilt physics
  el.style.transform = `translate(${18 * c}px, ${14 * d}px) rotate(${5 * c}deg)`;
}

function handleHeroPointerLeave() {
  prismRef.value?.style.removeProperty("transform");
}

async function copyOrgCommand() {
  try {
    await navigator.clipboard.writeText("https://github.com/Chaoleme-Studio");
    copiedCmd.value = true;
    window.setTimeout(() => {
      copiedCmd.value = false;
    }, 1500);
  } catch {
    // ignore clipboard block
  }
}

let revealObserver: IntersectionObserver | undefined;
let cleanupCosmic: (() => void) | undefined;

onMounted(() => {
  // 1. Scroll-driven reveal for lower sections
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver?.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px" },
  );
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => revealObserver?.observe(el));

  // 2. Exact AwAUI-style RAF scroll driver (--hero-scroll & --platform-scroll) + 3D StarFlight canvas
  const sky = skyRef.value;
  const canvas = flightCanvasRef.value;
  const intro = introRef.value;
  const track = trackRef.value;
  const panel = panelRef.value;
  if (!sky || !canvas || !intro || !track || !panel) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let rafId = 0;
  let lastHero = -1;
  let lastPlat = -1;
  let stopFlight: (() => void) | undefined;

  const updateScrollVars = () => {
    rafId = 0;
    const trackRect = track.getBoundingClientRect();
    if (trackRect.bottom < 0 && lastPlat === 1) return;

    const headerOffset = parseFloat(getComputedStyle(track).scrollMarginTop) || 60;
    const travel = track.offsetHeight - panel.offsetHeight;
    const vh = window.innerHeight;

    const rawPlat =
      travel > 1 ? (headerOffset - trackRect.top) / travel : (0.6 * vh - trackRect.top) / (0.65 * trackRect.height);
    const snapped = Math.round(rawPlat * 2) / 2;
    const nextPlat = clamp01(Math.abs(rawPlat - snapped) < 0.002 ? snapped : rawPlat);

    const heroDenom = Math.max(1, intro.offsetHeight - headerOffset);
    const nextHero = clamp01(window.scrollY / heroDenom);

    if (nextHero !== lastHero) {
      intro.style.setProperty("--hero-scroll", String(nextHero));
      sky.style.setProperty("--hero-scroll", String(nextHero));
      lastHero = nextHero;
    }
    if (nextPlat !== lastPlat) {
      sky.style.setProperty("--platform-scroll", String(nextPlat));
      platformScroll.value = nextPlat;
      lastPlat = nextPlat;
    }
  };

  const scheduleUpdate = () => {
    if (!rafId) rafId = requestAnimationFrame(updateScrollVars);
  };

  const ro = new ResizeObserver(scheduleUpdate);

  const teardown = () => {
    stopFlight?.();
    stopFlight = undefined;
    cancelAnimationFrame(rafId);
    rafId = 0;
    ro.disconnect();
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
  };

  const setup = () => {
    teardown();
    lastHero = -1;
    lastPlat = -1;
    if (reduced.matches) {
      intro.style.removeProperty("--hero-scroll");
      sky.style.removeProperty("--hero-scroll");
      sky.style.removeProperty("--platform-scroll");
      return;
    }
    ro.observe(intro);
    ro.observe(panel);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    updateScrollVars();
    stopFlight = startStarFlight(canvas, () => 0.21 * Math.max(0, lastHero) + 0.14 * Math.max(0, lastPlat));
  };

  setup();
  reduced.addEventListener("change", setup);
  cleanupCosmic = () => {
    teardown();
    reduced.removeEventListener("change", setup);
  };
});

onBeforeUnmount(() => {
  revealObserver?.disconnect();
  cleanupCosmic?.();
});

const principles = [
  {
    index: "01",
    title: "默认本地优先，数据边界清清楚楚",
    desc: "能在本机完成解析、预览和存储的事，绝不强制上云。SQLite 与本地文件直读，隐私是出厂默认设置。",
    tag: "Private by default",
  },
  {
    index: "02",
    title: "整理真实流程，而不是堆砌功能按钮",
    desc: "每一款工具都来自反复卡住人的具体麻烦：让你在当前步骤只看到真正需要的动作，过程全程可追溯。",
    tag: "Workflow over bloat",
  },
  {
    index: "03",
    title: "把功夫花在看不见的细节与响应速度里",
    desc: "键盘操作零延迟直达、断网缓存兜底、原生低占用采集与清晰的字号对比度，细节合唱决定顺手感。",
    tag: "Craft in details",
  },
  {
    index: "04",
    title: "开源透明，小步持续打磨",
    desc: "主力桌面工具持续在 GitHub 公开演进，从真实反馈里长出下一个版本，坚持做长期可信赖的软件。",
    tag: "Built in public",
  },
];

const contacts = [
  {
    title: "加我微信",
    desc: "产品建议、合作或反馈 Bug，直接找作者",
    image: "/contact/wechat.webp",
    alt: "作者微信二维码",
  },
  {
    title: "微信交流群",
    desc: "下班来坐坐，聊效率工具与新版本内测",
    image: "/contact/wechat-group.webp",
    alt: "微信交流群二维码",
  },
  {
    title: "QQ 交流群",
    desc: "扫码进群一起折腾，问题响应更快",
    image: "/contact/qq-group.webp",
    alt: "QQ 交流群二维码",
  },
];
</script>

<template>
  <div>
    <!-- ================================================================
         COSMIC STAGE — Sticky 3D StarFlight Sky + Scroll-Driven Hero + Track
         (Direct AwAUI-grade motion architecture)
         ================================================================ -->
    <div class="cosmic-stage">
      <!-- Sticky Full-Viewport 4-Layer Cosmic Sky (Nebula + 3D StarFlight Canvas + Parallax Stars + Shooting Meteors) -->
      <div ref="skyRef" class="cosmic-sky" aria-hidden="true">
        <div class="cosmic-dust" />
        <canvas ref="flightCanvasRef" class="cosmic-flight" />
        <div class="cosmic-stars" />
        <div class="cosmic-meteor" />
        <div class="cosmic-meteor-2" />
      </div>

      <!-- Hero Intro Wrapper (receives --hero-scroll 0..1) -->
      <div ref="introRef" class="cosmic-intro">
        <section
          class="cosmic-hero"
          aria-labelledby="studio-brand-title"
          @pointermove="handleHeroPointerMove"
          @pointerleave="handleHeroPointerLeave"
        >
          <!-- Scroll-expanding curved planetary horizon limb -->
          <div class="cosmic-horizon" aria-hidden="true" />

          <!-- Sculptural 3D「抄」with Dual Front/Back 3D Clipped Orbit Rings + Specular Glint + Mouse Tilt + Scroll Flight -->
          <div class="cosmic-art" aria-hidden="true">
            <div ref="prismRef" class="cosmic-prism">
              <!-- Back half of 3D orbit ring (passes BEHIND「抄」) -->
              <span class="cosmic-orbit" />
              <img
                :src="activeChaoSrc()"
                alt=""
                width="1200"
                height="1200"
                decoding="async"
                fetchpriority="high"
              />
              <!-- Front half of 3D orbit ring (passes IN FRONT OF「抄」) -->
              <span class="cosmic-orbit" />
              <!-- Pulsing 4-point specular star glint -->
              <span class="cosmic-glint" />
            </div>
          </div>

          <!-- Left Editorial Copy -->
          <div class="relative z-10 min-w-0 max-w-[600px]">
            <a
              href="#showcase"
              class="pressable inline-flex min-h-[34px] items-center gap-2.5 rounded-full border border-[var(--stage-line)] bg-[var(--stage-glass)] pr-2.5 pl-3.5 text-[13px] text-[var(--stage-ink-2)] backdrop-blur-md hover:border-[var(--stage-ink-3)] hover:bg-[var(--stage-surface-tint)] hover:text-[var(--stage-ink-1)]"
            >
              <span class="inline-flex items-center gap-2 border-r border-[var(--stage-line-2)] pr-2.5 font-mono text-[13px] font-medium text-[var(--stage-sky-accent)]">
                <i class="inline-block h-1.5 w-1.5 rounded-full bg-[var(--stage-signal)] shadow-[0_0_9px_rgba(255,146,0,0.8)]" />
                2026
              </span>
              <span>{{ products.length }} 款本地优先工具持续演进</span>
              <ChevronRight :size="14" />
            </a>

            <h1
              id="studio-brand-title"
              class="mt-5 mb-4 text-[clamp(62px,8vw,118px)] font-bold tracking-[-0.04em] leading-none text-[var(--stage-ink-1)]"
            >
              抄了么
            </h1>

            <p class="max-w-[19em] text-[clamp(21px,2.4vw,30px)] font-semibold tracking-[-0.02em] leading-[1.35] text-[var(--stage-ink-1)]">
              把复杂工作流，做成顺手可信赖的工具。
            </p>

            <p class="mt-4 mb-7 max-w-[500px] text-[16px] leading-[1.8] text-[var(--stage-ink-2)]">
              独立软件工作室 Chaoleme Studio。<br />
              从真实工作里的卡点出发，用克制的设计与原生工程打磨开箱顺手的本地工具。
            </p>

            <div class="flex flex-wrap items-center gap-3.5 max-md:justify-center">
              <a
                href="#showcase"
                class="pressable inline-flex h-12 items-center gap-2.5 rounded-lg bg-[var(--stage-ink-1)] px-5 text-[15px] font-semibold text-[var(--stage-bg)] shadow-[0_0_24px_rgba(146,194,255,0.2)] hover:-translate-y-0.5 hover:bg-[var(--stage-sky-accent)]"
              >
                探索产品
                <ArrowRight :size="17" />
              </a>
              <a
                href="https://github.com/Chaoleme-Studio"
                target="_blank"
                rel="noopener noreferrer"
                class="pressable inline-flex h-12 items-center gap-2 rounded-lg border border-[var(--stage-line-2)] bg-[var(--stage-glass)] px-5 text-[15px] font-semibold text-[var(--stage-ink-1)] backdrop-blur-md hover:-translate-y-0.5 hover:border-[var(--stage-ink-3)] hover:bg-[var(--stage-surface-tint)]"
              >
                <Github :size="17" />
                开源仓库
              </a>
            </div>

            <!-- Subtle mono quick-copy line (AwAUI Hero signature detail) -->
            <div class="mt-4 inline-flex items-center gap-2 text-xs text-[var(--stage-ink-3)] max-md:justify-center">
              <Terminal :size="14" class="shrink-0" />
              <code class="font-mono text-[13px]">github.com/Chaoleme-Studio</code>
              <button
                type="button"
                class="pressable inline-grid h-7 w-7 cursor-pointer place-items-center rounded-md hover:bg-[var(--stage-glass)] hover:text-[var(--stage-ink-1)]"
                :title="copiedCmd ? '已复制' : '复制组织主页地址'"
                aria-label="复制组织主页地址"
                @click="copyOrgCommand"
              >
                <Check v-if="copiedCmd" :size="14" class="text-success" />
                <Copy v-else :size="14" />
              </button>
            </div>

            <!-- Dev-only 3D「抄」font preview picker (stripped from production builds) -->
            <div
              v-if="isDev"
              class="mt-4 flex flex-wrap items-center gap-1.5 max-md:justify-center"
              aria-label="本地预览切换 3D 字体"
            >
              <span class="mr-1 font-mono text-[11px] text-[var(--stage-ink-3)]">字体试看</span>
              <button
                v-for="opt in chaoFontOptions"
                :key="opt.id"
                type="button"
                class="pressable cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-medium backdrop-blur-md transition-[background-color,border-color,color] duration-150"
                :class="
                  activeChaoFont === opt.id
                    ? 'border-[var(--stage-ink-1)] bg-[var(--stage-ink-1)] text-[var(--stage-bg)]'
                    : 'border-[var(--stage-line-2)] bg-[var(--stage-glass)] text-[var(--stage-ink-2)] hover:border-[var(--stage-ink-3)] hover:text-[var(--stage-ink-1)]'
                "
                @click="selectChaoFont(opt.id)"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </section>

        <!-- Bottom Horizon Jump Strip (descending chevron + platforms) -->
        <a href="#showcase" class="cosmic-jump" aria-label="向下滚动浏览产品">
          <span class="inline-flex items-center gap-2 font-semibold text-[var(--stage-sky-accent)]">
            <ChevronsDown :size="18" class="cosmic-descend" />
            向下浏览产品
          </span>
          <span class="inline-flex items-center gap-2">
            <Laptop :size="16" class="opacity-75" />
            Windows · macOS · Linux
          </span>
          <span class="inline-flex items-center gap-2">
            <HardDrive :size="16" class="opacity-75" />
            Local-first 本地优先
          </span>
          <span class="hidden items-center gap-2 sm:inline-flex">
            <ShieldCheck :size="16" class="opacity-75" />
            隐私可控 · 端到端加密
          </span>
          <span class="hidden items-center gap-2 lg:inline-flex">
            <Layers :size="16" class="opacity-75" />
            桌面 · 网页 · 扩展 · 移动
          </span>
        </a>
      </div>

      <!-- Sticky Scroll-Driven Showcase Track (glides smoothly over the live 3D starfield sky) -->
      <section id="showcase" ref="trackRef" class="cosmic-track" aria-labelledby="showcase-title">
        <div ref="panelRef" class="cosmic-panel">
          <header class="text-center">
            <h2
              id="showcase-title"
              class="text-[clamp(28px,3.6vw,42px)] font-bold tracking-[-0.03em] leading-[1.22] text-[var(--stage-ink-1)]"
            >
              一套克制设计，七款趁手工具
            </h2>
            <p class="mt-2 text-sm text-[var(--stage-ink-2)] sm:text-[15px]">
              涵盖桌面实拍、主题皮肤渲染与跨端架构预览，点击上方标签自由切换查看每一款工具。
            </p>
          </header>

          <FeaturedCarousel />
        </div>
      </section>
    </div>

    <!-- ================================================================
         PRODUCT MATRIX (Solid Clean Surface Below the Cosmic Stage)
         ================================================================ -->
    <section id="products" class="border-t border-line bg-bg py-20 sm:py-24">
      <div class="page-container">
        <header class="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end" data-reveal>
          <div>
            <span class="kicker">01 / Products</span>
            <h2 class="mt-3 text-[clamp(28px,3.6vw,42px)] font-bold tracking-[-0.025em] leading-[1.15] text-ink">
              产品矩阵与开源项目
            </h2>
          </div>
          <p class="max-w-[420px] text-sm leading-relaxed text-muted">
            核心桌面工具已在 GitHub 开源，在线服务产品支持直接访问体验。
          </p>
        </header>

        <!-- Top 3 Flagship Real-Screenshot Cards -->
        <div class="grid gap-6">
          <article
            v-for="item in featuredProducts"
            :key="item.slug"
            class="hover-lift grid overflow-hidden rounded-2xl border border-line bg-surface shadow-sm-app lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]"
            data-reveal
          >
            <div class="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="item.iconImage"
                      :src="item.iconImage"
                      alt=""
                      class="h-10 w-10 rounded-xl border border-line object-cover"
                    />
                    <span
                      v-else
                      class="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent"
                    >
                      <component :is="item.icon" :size="20" />
                    </span>
                    <div>
                      <span class="font-mono text-xs font-semibold text-accent tabular-nums">
                        {{ item.index }} · {{ item.category }}
                      </span>
                      <div class="flex items-center gap-2">
                        <h3 class="text-xl font-bold tracking-tight text-ink sm:text-2xl">{{ item.name }}</h3>
                        <span class="rounded-md bg-surface-soft px-2 py-0.5 font-mono text-xs font-medium text-muted">
                          {{ item.version }}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span class="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                    {{ item.statusLabel }}
                  </span>
                </div>

                <p class="mt-5 text-base font-semibold leading-snug text-ink">
                  {{ item.tagline }}
                </p>
                <p class="mt-2.5 text-sm leading-relaxed text-muted">
                  {{ item.description }}
                </p>

                <ul class="mt-5 grid gap-2 text-sm text-ink-secondary">
                  <li v-for="hl in item.highlights" :key="hl" class="flex items-start gap-2">
                    <Check :size="15" class="mt-0.5 shrink-0 text-accent" />
                    <span>{{ hl }}</span>
                  </li>
                </ul>
              </div>

              <div class="mt-7 flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
                <RouterLink
                  :to="`/products/${item.slug}`"
                  class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-4 text-xs font-semibold text-surface hover:opacity-90"
                >
                  查看详情
                  <ArrowUpRight :size="14" />
                </RouterLink>
                <a
                  v-if="item.releaseUrl"
                  :href="item.releaseUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink-secondary hover:border-accent-border hover:text-accent"
                >
                  下载发行版
                  <ArrowUpRight :size="14" />
                </a>
                <a
                  v-if="item.githubUrl"
                  :href="item.githubUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-muted hover:border-line-strong hover:text-ink"
                >
                  <Github :size="14" />
                  源码
                </a>
              </div>
            </div>

            <div class="flex items-center border-t border-line bg-surface-soft/60 p-4 sm:p-6 lg:border-t-0 lg:border-l">
              <div class="aspect-[16/10] w-full">
                <ProductVisual :type="item.slug" />
              </div>
            </div>
          </article>
        </div>

        <!-- Ecosystem 4 Products (3-column compact grid; 4th wraps cleanly below) -->
        <div class="mt-6 grid gap-6 md:grid-cols-3">
          <article
            v-for="item in ecosystemProducts"
            :key="item.slug"
            class="hover-lift flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface shadow-sm-app"
            data-reveal
          >
            <RouterLink
              :to="`/products/${item.slug}`"
              class="block border-b border-line bg-surface-soft/60 p-3"
            >
              <div class="aspect-[16/10] w-full overflow-hidden rounded-lg border border-line bg-surface">
                <img
                  v-if="item.previewImage"
                  :src="item.previewImage"
                  :alt="`${item.name} 真实界面预览`"
                  class="block h-full w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
            </RouterLink>

            <div class="flex flex-1 flex-col justify-between p-6">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="item.iconImage"
                      :src="item.iconImage"
                      alt=""
                      class="h-10 w-10 rounded-xl border border-line object-cover"
                    />
                    <span
                      v-else
                      class="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent"
                    >
                      <component :is="item.icon" :size="20" />
                    </span>
                    <div>
                      <h3 class="text-lg font-bold tracking-tight text-ink">{{ item.name }}</h3>
                      <span class="font-mono text-xs text-muted">{{ item.category }} · {{ item.version }}</span>
                    </div>
                  </div>
                  <span class="rounded-full border border-line bg-surface-soft px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                    {{ item.statusLabel }}
                  </span>
                </div>

                <p class="mt-4 text-sm font-semibold text-ink">{{ item.tagline }}</p>
                <p class="mt-2 text-sm leading-relaxed text-muted">{{ item.description }}</p>

                <div class="mt-4 flex flex-wrap gap-1.5">
                  <span
                    v-for="tag in item.tags"
                    :key="tag"
                    class="rounded-md bg-surface-soft px-2 py-1 text-xs font-medium text-ink-secondary"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>

              <div class="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <RouterLink
                  :to="`/products/${item.slug}`"
                  class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink hover:border-accent-border hover:bg-accent-soft hover:text-accent"
                >
                  了解详情
                  <ArrowUpRight :size="14" />
                </RouterLink>
                <a
                  v-if="item.liveUrl && item.slug !== 'chatinsight'"
                  :href="item.liveUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-xs font-semibold text-surface hover:opacity-90"
                >
                  访问站点
                  <ArrowUpRight :size="14" />
                </a>
                <a
                  v-else-if="item.githubUrl"
                  :href="item.githubUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-xs font-semibold text-surface hover:opacity-90"
                >
                  <Github :size="14" />
                  GitHub
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- PRINCIPLES — AwAUI-style numbered guide list -->
    <section id="principles" class="border-y border-line bg-surface py-20 sm:py-24">
      <div class="page-container">
        <div class="grid gap-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
          <div data-reveal>
            <span class="kicker">02 / Principles</span>
            <h2 class="mt-3 text-[clamp(28px,3.4vw,40px)] font-bold tracking-[-0.025em] leading-[1.16] text-ink">
              我们在意什么
            </h2>
            <p class="mt-4 text-sm leading-[1.85] text-ink-secondary">
              不追求喧宾夺主的奇观，而是把每一次点击、每一次等待、每一份本地数据边界都打磨到符合直觉。
            </p>
          </div>

          <div class="divide-y divide-line border-t border-b border-line" data-reveal>
            <article
              v-for="p in principles"
              :key="p.index"
              class="group grid gap-2 py-6 sm:grid-cols-[46px_minmax(0,1fr)_auto] sm:items-start sm:gap-6"
            >
              <span class="font-mono text-xs font-semibold text-muted tabular-nums sm:pt-1">
                {{ p.index }}
              </span>
              <div>
                <h3 class="text-base font-bold text-ink transition-colors duration-150 group-hover:text-accent sm:text-lg">
                  {{ p.title }}
                </h3>
                <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ p.desc }}</p>
              </div>
              <span class="hidden self-center font-mono text-xs text-muted sm:inline">
                {{ p.tag }}
              </span>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- ABOUT & CONTACT -->
    <section id="about" class="bg-bg py-20 sm:py-24">
      <div class="page-container">
        <div
          class="grid items-center gap-10 rounded-2xl border border-line bg-surface p-7 shadow-sm-app sm:p-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 lg:p-12"
          data-reveal
        >
          <div>
            <span class="kicker">03 / Studio & Contact</span>
            <h2 class="mt-3 text-[clamp(26px,3.2vw,38px)] font-bold tracking-[-0.025em] leading-[1.18] text-ink">
              下班想来抄了么坐坐？<br />扫码就行。
            </h2>
            <p class="mt-4 text-sm leading-[1.85] text-ink-secondary">
              不管是想聊聊产品、提个 Bug、交流本地工具开发，还是单纯来玩——群里随时欢迎你。
            </p>

            <div class="mt-6 flex flex-wrap gap-2.5">
              <a
                class="pressable inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-bg px-4 text-xs font-semibold text-ink hover:border-accent-border hover:text-accent"
                href="https://www.chaoleme.cn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe :size="15" class="text-accent" />
                www.chaoleme.cn
              </a>
              <a
                class="pressable inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-bg px-4 text-xs font-semibold text-ink hover:border-accent-border hover:text-accent"
                href="mailto:chaoleme@qq.com"
              >
                <Mail :size="15" class="text-accent" />
                chaoleme@qq.com
              </a>
              <a
                class="pressable inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-bg px-4 text-xs font-semibold text-ink hover:border-accent-border hover:text-accent"
                href="https://github.com/Chaoleme-Studio"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github :size="15" class="text-accent" />
                Chaoleme-Studio
              </a>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-3">
            <figure
              v-for="c in contacts"
              :key="c.title"
              class="hover-lift m-0 flex flex-row items-center gap-4 rounded-2xl border border-line bg-bg p-4 sm:flex-col sm:text-center"
            >
              <div class="aspect-square w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-white p-1.5 sm:w-full">
                <img :src="c.image" :alt="c.alt" class="block h-full w-full object-contain" width="200" height="200" loading="lazy" />
              </div>
              <figcaption class="min-w-0">
                <strong class="block text-sm font-semibold text-ink">{{ c.title }}</strong>
                <span class="mt-1 block text-xs leading-relaxed text-muted">{{ c.desc }}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
