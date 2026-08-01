<script setup lang="ts">
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Fingerprint,
  Globe,
  Layers3,
  Mail,
  MousePointer2,
  MoveRight,
  Play,
  RefreshCw,
  Scissors,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref } from "vue";

const heroRef = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | undefined;

function updateHeroSpotlight(event: PointerEvent) {
  if (!heroRef.value) return;
  const rect = heroRef.value.getBoundingClientRect();
  heroRef.value.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
  heroRef.value.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
    { threshold: 0.12, rootMargin: "0px 0px -60px" },
  );
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => observer?.observe(element));
});

onBeforeUnmount(() => observer?.disconnect());

/* —— 复用的 utility 组合 —— */
const buttonBase = "pressable inline-flex min-h-[46px] items-center justify-center gap-[9px] border px-[18px] text-[13px] font-[720] max-[520px]:w-full";
const buttonPrimary = `${buttonBase} border-primary bg-primary text-primary-contrast hover:bg-[color-mix(in_srgb,var(--app-primary)_88%,var(--app-text))]`;
const buttonGhost = `${buttonBase} border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_62%,transparent)] text-ink hover:border-primary hover:text-primary`;

const sectionHeading = "mb-[50px] grid grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] items-end gap-20 max-[800px]:mb-[46px] max-[800px]:grid-cols-1 max-[800px]:gap-7";
const sectionH2 = "mt-[18px] text-[clamp(36px,5vw,68px)] font-[680] tracking-[-.055em] leading-[1.07] max-[800px]:text-[clamp(34px,10vw,54px)]";
const sectionP = "mb-1.5 text-[15px] leading-[1.9] text-muted";

const monoTiny = "font-mono text-[7px] tracking-[.08em] text-muted";

/* pcard 公共 */
const pcardIndex = "font-mono text-[10px] font-[750] tracking-[.14em] text-(--tone)";
const pcardStatus = "inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[9px] tracking-[.06em] text-muted";
const pcardStatusDot = "h-1.5 w-1.5 rounded-full bg-(--tone) shadow-[0_0_0_4px_color-mix(in_srgb,var(--tone)_18%,transparent)]";
const pcardTitle = "mt-[22px] text-[clamp(34px,4.4vw,58px)] font-[720] tracking-[-.05em] leading-[1.02]";
const pcardTagline = "mt-3 text-[clamp(17px,1.6vw,21px)] font-[620] tracking-[-.01em] text-(--tone)";
const pcardDesc = "mt-3.5 max-w-[440px] text-sm leading-[1.8] text-muted";
const pcardLink = "group mt-[26px] inline-flex items-center gap-2 text-[13px] font-[750] text-(--tone)";
const pcardLinkIcon = "transition-transform duration-200 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]";
const pcardGrid = "grid items-center p-[46px] max-[1000px]:grid-cols-1 max-[1000px]:gap-[30px] max-[1000px]:p-8 max-[560px]:gap-[26px] max-[560px]:p-6";

/* 首页 hero console 公共 */
const consoleMono = "font-mono text-[7px] tracking-[.08em] text-muted";

/* hero meta 单元格 */
const heroMetaCell = "grid min-h-[68px] content-center border-r border-line px-5 py-[13px] max-[800px]:border-b max-[800px]:pl-3 max-[520px]:border-r-0";
</script>

<template>
  <div>
    <!-- HERO -->
    <section
      ref="heroRef"
      class="grid-surface relative min-h-[calc(100svh-var(--header-height))] overflow-hidden border-b border-line bg-bg [background-size:84px_84px] [--pointer-x:72%] [--pointer-y:38%] before:absolute before:top-0 before:bottom-0 before:left-[max(24px,calc((100vw-1420px)/2))] before:w-px before:bg-line before:content-[''] after:absolute after:top-0 after:right-[max(24px,calc((100vw-1420px)/2))] after:bottom-0 after:w-px after:bg-line after:content-[''] max-[800px]:[background-size:64px_64px]"
      @pointermove="updateHeroSpotlight"
    >
      <div
        class="pointer-events-none absolute top-0 left-0 z-0 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,var(--app-glow-a),transparent_68%)] opacity-80 [transform:translate(calc(var(--pointer-x)-50%),calc(var(--pointer-y)-50%))] motion-reduce:hidden"
        aria-hidden="true"
      />
      <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          class="absolute top-1/2 right-[-6%] -translate-y-1/2 leading-none font-black tracking-[-0.06em] text-[color-mix(in_srgb,var(--app-primary)_10%,transparent)] select-none [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--app-primary)_17%,transparent)] [font-size:min(88vh,62vw)] [text-shadow:0_40px_130px_var(--app-glow-a)] max-[800px]:right-[-30%] max-[800px]:[font-size:110vw]"
        >抄</div>
      </div>

      <div
        class="page-container relative z-[2] grid min-h-[calc(100svh-var(--header-height))] grid-cols-[minmax(0,1.05fr)_minmax(410px,.95fr)] grid-rows-[1fr_auto] items-center gap-x-[7vw] gap-y-[50px] pt-[9vh] pb-6 max-[1100px]:grid-cols-1 max-[1100px]:pt-16 max-[800px]:gap-10 max-[800px]:pt-[55px] max-[520px]:pt-[42px]"
      >
        <div class="max-w-[780px] max-[1100px]:max-w-[850px]">
          <div class="mono-label hero-entrance" style="--delay: 20ms">
            <span class="signal-dot" />
            INDEPENDENT SOFTWARE STUDIO / 2026
          </div>
          <h1
            class="hero-entrance mt-[26px] mb-[25px] text-[clamp(58px,7.8vw,112px)] font-[690] tracking-[-0.075em] leading-[.94] max-[800px]:text-[clamp(50px,15vw,82px)] max-[520px]:text-[clamp(46px,15vw,68px)]"
            style="--delay: 70ms"
          >
            把复杂，做成<br />
            <span class="text-primary">顺手的工具。</span>
          </h1>
          <p class="hero-entrance max-w-[650px] text-[clamp(15px,1.3vw,18px)] leading-[1.85] text-muted max-[800px]:text-[15px]" style="--delay: 120ms">
            抄了么是一家独立软件公司。我们从真实的工作流里寻找麻烦，把它们做成克制、好用、信得过的数字产品。
          </p>
          <div class="hero-entrance mt-8 flex flex-wrap gap-2.5" style="--delay: 170ms">
            <a :class="buttonPrimary" href="#products">探索产品 <ArrowDown :size="16" /></a>
            <a :class="buttonGhost" href="#about">认识我们 <MoveRight :size="16" /></a>
          </div>
        </div>

        <!-- PubFlow 调度控制台 -->
        <div
          class="hero-entrance relative mb-[18px] min-h-[420px] self-end overflow-hidden rounded-[20px] border border-line-strong bg-[linear-gradient(180deg,color-mix(in_srgb,var(--app-primary)_6%,transparent),transparent_26%),color-mix(in_srgb,var(--app-panel)_88%,transparent)] shadow-[0_44px_90px_color-mix(in_srgb,var(--app-primary)_11%,rgba(18,20,30,.2)),inset_0_1px_0_color-mix(in_srgb,#fff_55%,transparent)] backdrop-blur-[16px] backdrop-saturate-[1.25] before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(128deg,var(--app-sheen),transparent_36%)] before:content-[''] max-[1100px]:w-[min(100%,720px)] max-[800px]:mb-0 max-[800px]:min-h-0"
          style="--delay: 150ms"
        >
          <div class="relative z-[1] flex h-[46px] items-center justify-between rounded-t-[20px] border-b border-line px-4 font-mono text-[9px] font-bold tracking-[.12em]">
            <span>PUBFLOW / DISPATCH MONITOR</span>
            <small class="flex items-center gap-1.5 text-[8px] text-[#e74b61]"><i class="h-[5px] w-[5px] rounded-full bg-[#e74b61] shadow-[0_0_0_4px_rgba(231,75,97,.12)]" /> 01 EXCEPTION</small>
          </div>

          <div class="relative z-[1] grid min-h-[98px] grid-cols-[1.15fr_.55fr_1fr] border-b border-line max-[800px]:grid-cols-[1fr_.65fr]">
            <div class="flex items-center gap-3 border-r border-line px-4 py-[15px] max-[520px]:p-3">
              <div class="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[10px] bg-[#161823] text-white"><Play :size="17" fill="currentColor" /></div>
              <div class="grid content-center gap-1">
                <span :class="consoleMono">CHANNEL / DY</span>
                <strong class="text-sm">抖音</strong>
              </div>
            </div>
            <div class="grid content-center gap-1 border-r border-line px-4 py-[15px] max-[800px]:border-r-0 max-[520px]:p-3">
              <span :class="consoleMono">RESULT</span>
              <strong class="text-lg leading-none text-[#e74b61]">失败</strong>
              <small class="font-mono text-[7px] tracking-[.08em] text-[#e74b61]">FAILED</small>
            </div>
            <div class="grid content-center gap-1 px-4 py-[15px] max-[800px]:col-span-full max-[800px]:border-t max-[800px]:border-line max-[520px]:p-3">
              <span :class="consoleMono">RUN / PF—260713—042</span>
              <div class="relative mx-0.5 mt-[7px] mb-[3px] flex justify-between before:absolute before:top-1 before:right-1 before:left-1 before:h-px before:bg-line-strong before:content-['']">
                <i class="relative z-[1] h-[9px] w-[9px] rounded-full border-2 border-panel bg-[#55be6f] shadow-[0_0_0_1px_#55be6f]" />
                <i class="relative z-[1] h-[9px] w-[9px] rounded-full border-2 border-panel bg-[#55be6f] shadow-[0_0_0_1px_#55be6f]" />
                <i class="relative z-[1] h-[9px] w-[9px] rounded-full border-2 border-panel bg-[#e74b61] shadow-[0_0_0_1px_#e74b61,0_0_0_5px_rgba(231,75,97,.1)]" />
                <i class="relative z-[1] h-[9px] w-[9px] rounded-full border-2 border-panel bg-line-strong shadow-[0_0_0_1px_var(--app-border-strong)]" />
              </div>
              <small :class="consoleMono">2 / 4 STEPS</small>
            </div>
          </div>

          <div class="relative z-[1] grid min-h-[42px] grid-cols-[20px_1fr_auto] items-center gap-2 border-b border-line bg-[color-mix(in_srgb,var(--app-primary)_5%,transparent)] px-4 max-[520px]:px-3">
            <Terminal :size="14" class="text-primary" />
            <span class="text-[10px] font-[680]">已发送填充指令</span>
            <small class="font-mono text-[7px] tracking-[.06em] text-muted max-[800px]:hidden">AUTOFILL COMMAND SENT · 20:42:16</small>
          </div>

          <div class="relative z-[1] grid min-h-[174px] grid-cols-[38px_minmax(0,1fr)_auto] items-start gap-[13px] px-[17px] py-5 max-[800px]:min-h-[190px] max-[800px]:grid-cols-[38px_minmax(0,1fr)] max-[520px]:gap-2.5 max-[520px]:px-3 max-[520px]:py-4">
            <div class="grid h-[38px] w-[38px] place-items-center rounded-[10px] bg-[rgba(231,75,97,.12)] text-[#e74b61]"><AlertTriangle :size="18" /></div>
            <div class="grid min-w-0 gap-2">
              <span class="font-mono text-[7px] font-[750] tracking-[.1em] text-[#e74b61]">AUTOMATION EXCEPTION / ACCOUNT POLICY</span>
              <strong class="max-w-[400px] text-sm leading-[1.55] max-[800px]:text-xs">未检测到「企业号」发布权限，请先在账号设置中开通</strong>
              <code class="w-max max-w-full overflow-hidden rounded-r-lg border-l-2 border-[#e74b61] bg-[rgba(231,75,97,.08)] px-[9px] py-[7px] font-mono text-[8px] text-ellipsis whitespace-nowrap text-muted">ENTERPRISE_ACCOUNT_REQUIRED</code>
            </div>
            <button
              type="button"
              class="grid min-h-[54px] min-w-[54px] cursor-pointer place-items-center rounded-[10px] border border-line-strong bg-panel text-muted max-[800px]:col-start-2 max-[800px]:flex max-[800px]:min-h-8 max-[800px]:items-center max-[800px]:justify-center max-[800px]:gap-[7px]"
              aria-label="重试这个任务"
              disabled
            >
              <RefreshCw :size="14" />
              <span class="font-mono text-[6px] tracking-[.08em]">RETRY</span>
            </button>
          </div>

          <div class="flex min-h-[42px] items-center justify-around px-2.5 font-mono text-[7px] tracking-[.08em] text-muted">
            <span>PF—260713—042</span><span class="max-[520px]:hidden">SHORTS / PUBLISH</span><span>NEEDS ATTENTION</span>
          </div>
        </div>

        <div class="hero-entrance col-span-full grid grid-cols-[repeat(3,minmax(0,1fr))_auto] border-t border-line max-[800px]:mt-2.5 max-[800px]:grid-cols-2 max-[520px]:grid-cols-1" style="--delay: 220ms">
          <div :class="[heroMetaCell, 'pl-0']">
            <span class="font-mono text-[8px] tracking-[.1em] text-muted">FOCUS</span>
            <strong class="mt-[5px] flex items-center gap-2 text-[11px] font-[650]">创作 · 发布 · 洞察</strong>
          </div>
          <div :class="[heroMetaCell, 'max-[800px]:border-r-0']">
            <span class="font-mono text-[8px] tracking-[.1em] text-muted">APPROACH</span>
            <strong class="mt-[5px] flex items-center gap-2 text-[11px] font-[650]">Local-first / Privacy-aware</strong>
          </div>
          <div :class="heroMetaCell">
            <span class="font-mono text-[8px] tracking-[.1em] text-muted">STATUS</span>
            <strong class="mt-[5px] flex items-center gap-2 text-[11px] font-[650]"><i class="signal-dot" /> Building in public</strong>
          </div>
          <a
            class="flex min-w-[180px] items-center justify-end gap-2 border-line px-5 py-[13px] font-mono text-[8px] tracking-[.08em] text-muted max-[800px]:justify-start max-[800px]:pl-3 max-[520px]:hidden"
            href="#products"
            aria-label="向下滚动"
          ><MousePointer2 :size="15" /> SCROLL TO EXPLORE</a>
        </div>
      </div>
    </section>

    <!-- PRODUCTS -->
    <section id="products" class="bg-panel py-[88px] max-[800px]:py-16">
      <div class="page-container">
        <header :class="sectionHeading" data-reveal>
          <div>
            <span class="mono-label">01 / PRODUCTS</span>
            <h2 :class="sectionH2">三款产品，<br />来自三个真实问题。</h2>
          </div>
          <p :class="sectionP">
            我们不从功能列表开始，而是从一个反复出现的麻烦开始。<br />
            每一个产品，都在回答一个具体问题。
          </p>
        </header>

        <div class="mb-[22px] grid grid-cols-4 border-t border-l border-line-strong max-[1100px]:grid-cols-2" data-reveal>
          <div class="grid min-h-[118px] content-between border-r border-b border-line-strong p-[17px] max-[520px]:min-h-[108px] max-[520px]:p-[13px]">
            <span :class="monoTiny">PRODUCTS IN MOTION</span>
            <strong class="mt-[13px] mb-2.5 text-lg tracking-[-.02em] max-[520px]:text-sm">03</strong>
            <small :class="monoTiny">持续演进的产品组合</small>
          </div>
          <div class="grid min-h-[118px] content-between border-r border-b border-line-strong p-[17px] max-[520px]:min-h-[108px] max-[520px]:p-[13px]">
            <span :class="monoTiny">PRIMARY RUNTIME</span>
            <strong class="mt-[13px] mb-2.5 text-lg tracking-[-.02em] max-[520px]:text-sm">WEB + DESKTOP</strong>
            <small :class="monoTiny">按真实能力选择载体</small>
          </div>
          <div class="grid min-h-[118px] content-between border-r border-b border-line-strong p-[17px] max-[520px]:min-h-[108px] max-[520px]:p-[13px]">
            <span :class="monoTiny">DATA APPROACH</span>
            <strong class="mt-[13px] mb-2.5 text-lg tracking-[-.02em] max-[520px]:text-sm">LOCAL FIRST</strong>
            <small :class="monoTiny">尽可能把数据留在本地</small>
          </div>
          <div class="grid min-h-[118px] content-between border-r border-b border-line-strong p-[17px] max-[520px]:min-h-[108px] max-[520px]:p-[13px]">
            <span :class="monoTiny">DESIGN SYSTEM</span>
            <strong class="mt-[13px] mb-2.5 text-lg tracking-[-.02em] max-[520px]:text-sm">06 THEMES</strong>
            <small :class="monoTiny">明暗与色彩都有一致规则</small>
          </div>
        </div>

        <div class="grid gap-[30px] max-[560px]:gap-[22px]">
          <!-- 01 · 工作台 — 创作拼贴台 -->
          <article
            class="relative isolate overflow-hidden border border-line-strong bg-[radial-gradient(120%_130%_at_90%_6%,rgba(255,138,0,.16),transparent_46%),radial-gradient(90%_120%_at_6%_100%,rgba(124,58,237,.12),transparent_52%),var(--app-bg)]"
            style="--tone: #ef7d00; --tone-soft: rgba(239, 125, 0, .13)"
            data-reveal
          >
            <div :class="[pcardGrid, 'grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)] gap-9']">
              <div>
                <div class="flex items-center justify-between gap-3.5">
                  <span :class="pcardIndex">01 / CREATION WORKBENCH</span>
                  <small :class="pcardStatus"><i :class="pcardStatusDot" /> BETA · 三端同源</small>
                </div>
                <div class="mt-[26px] flex gap-2">
                  <i class="h-[22px] w-[22px] rounded-full bg-[#ff8a00] shadow-[0_5px_14px_rgba(0,0,0,.14)]" />
                  <i class="h-[22px] w-[22px] rounded-full bg-[#f0417e] shadow-[0_5px_14px_rgba(0,0,0,.14)]" />
                  <i class="h-[22px] w-[22px] rounded-full bg-[#7c3aed] shadow-[0_5px_14px_rgba(0,0,0,.14)]" />
                  <i class="h-[22px] w-[22px] rounded-full bg-[#12b3a8] shadow-[0_5px_14px_rgba(0,0,0,.14)]" />
                  <i class="h-[22px] w-[22px] rounded-full bg-[#ffc53d] shadow-[0_5px_14px_rgba(0,0,0,.14)]" />
                </div>
                <h3 :class="pcardTitle">抄了么<em class="text-(--tone) not-italic">工作台</em></h3>
                <p :class="pcardTagline">把素材，做成作品的地方。</p>
                <p :class="pcardDesc">
                  视频剪辑与图像编辑收进同一个工作区，网页、桌面、插件三端同源，创作从素材到成片都在一条流程里。
                </p>
                <div class="mt-6 flex flex-wrap gap-2">
                  <span class="rounded-full bg-(--tone-soft) px-3.5 py-[7px] text-xs font-semibold">视频剪辑</span>
                  <span class="rounded-full bg-(--tone-soft) px-3.5 py-[7px] text-xs font-semibold">图像编辑</span>
                  <span class="rounded-full bg-(--tone-soft) px-3.5 py-[7px] text-xs font-semibold">三端同源</span>
                </div>
                <RouterLink :class="[pcardLink, 'pressable']" to="/products/chaoleme">
                  进入工作台 <ArrowUpRight :size="15" :class="pcardLinkIcon" />
                </RouterLink>
              </div>
              <div class="relative min-h-[360px] max-[1000px]:min-h-[300px] max-[560px]:min-h-[270px]" aria-hidden="true">
                <div class="absolute top-[8%] left-[3%] grid aspect-[4/3] w-[52%] -rotate-6 place-items-center rounded-2xl bg-[linear-gradient(135deg,#ffb35c,#f0417e_58%,#7c3aed)] shadow-[0_26px_54px_rgba(18,18,30,.18)] max-[560px]:w-[58%]">
                  <span class="font-mono text-[10px] tracking-[.22em] text-white/90">IMAGE</span>
                </div>
                <div class="absolute top-[24%] right-[5%] grid aspect-[9/16] w-[37%] rotate-6 place-items-center rounded-2xl bg-[radial-gradient(120%_90%_at_50%_30%,#232734,#0e1017)] text-white shadow-[0_26px_54px_rgba(18,18,30,.18)] max-[560px]:w-[44%]">
                  <b class="grid h-[42px] w-[42px] place-items-center rounded-full bg-white/20"><Play :size="17" fill="currentColor" /></b>
                  <span class="absolute bottom-2.5 left-3 font-mono text-[9px] text-white/70">9:16</span>
                </div>
                <div class="absolute bottom-[10%] left-[20%] -rotate-3 rounded-2xl border border-line bg-panel px-[15px] py-[11px] text-sm font-[750] shadow-[0_26px_54px_rgba(18,18,30,.18)]">Aa 标题层</div>
                <div class="absolute top-[3%] right-[30%] grid h-[46px] w-[46px] place-items-center rounded-full bg-(--tone) text-white shadow-[0_14px_28px_color-mix(in_srgb,var(--tone)_42%,transparent)]"><Scissors :size="17" /></div>
              </div>
            </div>
          </article>

          <!-- 02 · PubFlow — 亮色调度控制台 -->
          <article
            class="relative isolate overflow-hidden rounded-[20px] border border-[color-mix(in_srgb,var(--tone)_22%,var(--app-border))] bg-[radial-gradient(100%_130%_at_100%_0,rgba(72,118,255,.10),transparent_46%),radial-gradient(80%_110%_at_0_100%,rgba(18,179,168,.07),transparent_50%),var(--app-bg)]"
            style="--tone: #3f6ae0; --tone-soft: rgba(72, 118, 255, .12)"
            data-reveal
          >
            <div :class="[pcardGrid, 'grid-cols-[minmax(0,.84fr)_minmax(0,1.16fr)] gap-[34px]']">
              <div>
                <div class="flex items-center justify-between gap-3.5">
                  <span :class="pcardIndex">02 / CONTENT DISTRIBUTION</span>
                  <small :class="pcardStatus"><i :class="pcardStatusDot" /> LIVE · 自动发布</small>
                </div>
                <h3 :class="pcardTitle">PubFlow</h3>
                <p :class="pcardTagline">一次创作，顺畅抵达每个平台。</p>
                <p :class="pcardDesc">
                  把「逐个平台上传、填标题、贴话题」变成一条可编排的流水线，内置各平台选择器自动填充发布。
                </p>
                <div class="mt-6 flex flex-wrap gap-2">
                  <span class="rounded-full border border-[color-mix(in_srgb,var(--tone)_26%,var(--app-border))] bg-(--tone-soft) px-[13px] py-[7px] text-xs font-[550]">多平台发布</span>
                  <span class="rounded-full border border-[color-mix(in_srgb,var(--tone)_26%,var(--app-border))] bg-(--tone-soft) px-[13px] py-[7px] text-xs font-[550]">自动填充</span>
                  <span class="rounded-full border border-[color-mix(in_srgb,var(--tone)_26%,var(--app-border))] bg-(--tone-soft) px-[13px] py-[7px] text-xs font-[550]">订阅授权</span>
                </div>
                <RouterLink :class="[pcardLink, 'pressable']" to="/products/pubflow">
                  了解发布流水线 <ArrowUpRight :size="15" :class="pcardLinkIcon" />
                </RouterLink>
              </div>
              <div
                class="relative min-h-[300px] overflow-hidden rounded-[14px] border border-line bg-panel bg-[linear-gradient(rgba(72,118,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(72,118,255,.07)_1px,transparent_1px)] shadow-[0_22px_50px_rgba(63,106,224,.10)] [background-size:26px_26px]"
                aria-hidden="true"
              >
                <div>
                  <i class="absolute top-[26%] left-[-20%] h-px w-[140%] animate-[flow-streak_3.6s_linear_infinite] bg-[linear-gradient(90deg,transparent,var(--tone),transparent)] opacity-[.16]" />
                  <i class="absolute top-[52%] left-[-20%] h-px w-[140%] animate-[flow-streak_3.6s_linear_1.1s_infinite] bg-[linear-gradient(90deg,transparent,var(--tone),transparent)] opacity-[.16]" />
                  <i class="absolute top-[74%] left-[-20%] h-px w-[140%] animate-[flow-streak_3.6s_linear_2.2s_infinite] bg-[linear-gradient(90deg,transparent,var(--tone),transparent)] opacity-[.16]" />
                </div>
                <div class="absolute top-1/2 left-5 z-[2] grid h-[62px] w-[62px] -translate-y-1/2 place-items-center gap-[3px] rounded-[15px] bg-[linear-gradient(160deg,#6f9bff,#3f6ae0)] text-white shadow-[0_12px_30px_rgba(91,140,255,.4)]">
                  <Send :size="18" /><span class="font-mono text-[6px] tracking-[.1em]">DISPATCH</span>
                </div>
                <svg class="absolute inset-0 h-full w-full" viewBox="0 0 260 300" preserveAspectRatio="none">
                  <path class="animate-[flow-wire_1s_linear_infinite] fill-none stroke-[color-mix(in_srgb,var(--tone)_65%,transparent)] stroke-[1.5] [stroke-dasharray:5_6]" d="M22 150 C120 150 150 52 238 52" />
                  <path class="animate-[flow-wire_1s_linear_infinite] fill-none stroke-[color-mix(in_srgb,var(--tone)_65%,transparent)] stroke-[1.5] [stroke-dasharray:5_6]" d="M22 150 C120 150 150 150 238 150" />
                  <path class="animate-[flow-wire_1s_linear_infinite] fill-none stroke-[color-mix(in_srgb,var(--tone)_65%,transparent)] stroke-[1.5] [stroke-dasharray:5_6]" d="M22 150 C120 150 150 248 238 248" />
                </svg>
                <div class="absolute top-[15%] right-4 z-[2] flex items-center gap-2 rounded-[10px] border border-line-strong bg-panel px-[11px] py-2 shadow-[0_10px_24px_rgba(40,62,130,.12)]">
                  <b class="grid h-[26px] w-[26px] place-items-center rounded-[7px] bg-[rgba(255,144,0,.14)] text-xs text-[#d97400]">抖</b>
                  <span class="text-[10px] text-muted">已送达</span><Check :size="13" class="ml-0.5 text-[#2f9e6b]" />
                </div>
                <div class="absolute top-[47%] right-4 z-[2] flex items-center gap-2 rounded-[10px] border border-line-strong bg-panel px-[11px] py-2 shadow-[0_10px_24px_rgba(40,62,130,.12)]">
                  <b class="grid h-[26px] w-[26px] place-items-center rounded-[7px] bg-[rgba(241,70,104,.12)] text-xs text-[#e0355c]">红</b>
                  <span class="text-[10px] text-muted">已送达</span><Check :size="13" class="ml-0.5 text-[#2f9e6b]" />
                </div>
                <div class="absolute top-[79%] right-4 z-[2] flex items-center gap-2 rounded-[10px] border border-line-strong bg-panel px-[11px] py-2 shadow-[0_10px_24px_rgba(40,62,130,.12)]">
                  <b class="grid h-[26px] w-[26px] place-items-center rounded-[7px] bg-(--tone-soft) text-xs text-(--tone)">视</b>
                  <span class="text-[10px] text-muted">发送中</span>
                  <i class="h-3 w-3 animate-spin rounded-full border-2 border-[color-mix(in_srgb,var(--tone)_20%,transparent)] border-t-(--tone) [animation-duration:.8s]" />
                </div>
              </div>
            </div>
          </article>

          <!-- 03 · ChatInsight — 暖色手账日报 -->
          <article
            class="relative isolate overflow-hidden rounded-[28px] border border-[color-mix(in_srgb,var(--tone)_20%,var(--app-border))] bg-[radial-gradient(90%_130%_at_0_0,color-mix(in_srgb,var(--tone)_12%,transparent),transparent_50%),color-mix(in_srgb,#ff9e2c_6%,var(--app-panel))] max-[560px]:rounded-[22px]"
            style="--tone: #2f9e6b; --tone-soft: rgba(47, 158, 107, .13)"
            data-reveal
          >
            <div :class="[pcardGrid, 'grid-cols-2 gap-10']">
              <div>
                <div class="flex items-center justify-between gap-3.5">
                  <span :class="pcardIndex">03 / GROUP CHAT REPORT</span>
                  <small :class="pcardStatus"><i :class="pcardStatusDot" /> LOCAL · 隐私优先</small>
                </div>
                <h3 :class="pcardTitle">ChatInsight</h3>
                <p :class="pcardTagline">把群聊，读成一份好看的日报。</p>
                <p :class="pcardDesc">
                  在本地解密聊天记录，用 LLM 生成群聊日报与周报，套上可安装的报告皮肤，一键导出成图。
                </p>
                <div class="mt-6 flex flex-wrap gap-[9px]">
                  <span class="-rotate-2 rounded-[13px] bg-[linear-gradient(135deg,#ff8fb1,#a78bfa)] px-3.5 py-2 text-xs font-[650] text-white shadow-[0_8px_18px_rgba(0,0,0,.12)]">二次元</span>
                  <span class="rotate-[1.5deg] rounded-[13px] bg-[linear-gradient(135deg,#ffcf6e,#ff9e6d)] px-3.5 py-2 text-xs font-[650] text-white shadow-[0_8px_18px_rgba(0,0,0,.12)]">手账</span>
                  <span class="-rotate-1 rounded-[13px] bg-[linear-gradient(135deg,#8ad1a0,#4bb0d8)] px-3.5 py-2 text-xs font-[650] text-white shadow-[0_8px_18px_rgba(0,0,0,.12)]">梗图</span>
                  <span class="rotate-2 rounded-[13px] bg-[linear-gradient(135deg,#3a465f,#5b6b86)] px-3.5 py-2 text-xs font-[650] text-white shadow-[0_8px_18px_rgba(0,0,0,.12)]">K 线</span>
                </div>
                <RouterLink :class="[pcardLink, 'pressable']" to="/products/chatinsight">
                  看看日报长什么样 <ArrowUpRight :size="15" :class="pcardLinkIcon" />
                </RouterLink>
              </div>
              <div class="rounded-[22px] border border-line bg-panel p-5 shadow-[0_26px_60px_color-mix(in_srgb,var(--tone)_18%,rgba(20,20,20,.12))]" aria-hidden="true">
                <div class="flex items-center gap-[9px] border-b border-dashed border-line-strong pb-3.5">
                  <span class="h-[22px] w-[22px] rounded-full bg-[linear-gradient(135deg,var(--tone),#7fd6a8)]" />
                  <strong class="text-[13px]">产品交流群 · 今日日报</strong>
                  <small class="ml-auto text-[11px] text-muted">07 / 26</small>
                </div>
                <div class="grid gap-[9px] py-4">
                  <p class="m-0 max-w-[80%] rounded-[16px_16px_16px_5px] bg-elevated px-3.5 py-2.5 text-[13px] leading-normal">新版本导出快多了 🎉</p>
                  <p class="m-0 ml-auto max-w-[80%] rounded-[16px_16px_5px_16px] bg-[color-mix(in_srgb,var(--tone)_16%,var(--app-panel))] px-3.5 py-2.5 text-[13px] leading-normal text-[color-mix(in_srgb,var(--tone)_55%,var(--app-text))]">选题模板求分享～</p>
                  <p class="m-0 max-w-[80%] rounded-[16px_16px_16px_5px] bg-elevated px-3.5 py-2.5 text-[13px] leading-normal">晚上八点开个会？</p>
                </div>
                <div class="flex items-center justify-between gap-3 border-t border-dashed border-line-strong pt-3.5">
                  <div class="grid gap-0.5"><strong class="text-lg">😄 86</strong><small class="text-[10px] text-muted">群氛围</small></div>
                  <div class="flex flex-wrap gap-1.5">
                    <i class="rounded-full bg-(--tone-soft) px-[11px] py-[5px] text-[11px] font-semibold not-italic text-[color-mix(in_srgb,var(--tone)_60%,var(--app-text))]">发布</i>
                    <i class="rounded-full bg-(--tone-soft) px-[11px] py-[5px] text-[11px] font-semibold not-italic text-[color-mix(in_srgb,var(--tone)_60%,var(--app-text))]">剪辑</i>
                    <i class="rounded-full bg-(--tone-soft) px-[11px] py-[5px] text-[11px] font-semibold not-italic text-[color-mix(in_srgb,var(--tone)_60%,var(--app-text))]">选题</i>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- PRINCIPLES -->
    <section
      id="principles"
      class="border-t border-b border-line bg-[linear-gradient(180deg,color-mix(in_srgb,var(--app-primary)_4%,transparent),transparent_28%),color-mix(in_srgb,var(--app-elevated)_66%,var(--app-bg))] py-[88px] max-[800px]:py-16"
    >
      <div class="page-container">
        <header :class="sectionHeading" data-reveal>
          <div>
            <span class="mono-label">02 / PRINCIPLES</span>
            <h2 :class="sectionH2">炫酷，应该发生在<br />你没有注意到的地方。</h2>
          </div>
          <p :class="sectionP">不追求喧宾夺主的奇观，而是让每一次点击、每一个反馈、每一次等待都符合直觉。</p>
        </header>

        <div class="grid grid-cols-3 border-t border-l border-line-strong max-[800px]:grid-cols-1">
          <article class="flex min-h-[472px] flex-col border-r border-b border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_86%,transparent)] p-8 max-[800px]:min-h-[450px] max-[520px]:p-6" data-reveal>
            <div class="grid h-12 w-12 place-items-center bg-accent-soft text-primary"><Fingerprint :size="23" /></div>
            <span class="mt-10 font-mono text-[8px] font-[750] tracking-[.1em] text-primary">01 / PRIVATE BY DEFAULT</span>
            <h3 class="mt-[15px] text-[25px] font-[660] tracking-[-.035em] leading-[1.35]">隐私，不该是一个选项。</h3>
            <p class="mt-[15px] text-[13px] leading-[1.8] text-muted">在可能的情况下，数据优先停留在你的设备上。边界清楚，心里才踏实。</p>
            <div class="mt-[18px] grid gap-[7px]">
              <span class="flex items-center gap-2 text-[10px] text-muted before:h-px before:w-3 before:bg-primary before:content-['']">默认本地存储</span>
              <span class="flex items-center gap-2 text-[10px] text-muted before:h-px before:w-3 before:bg-primary before:content-['']">明确导入与导出</span>
            </div>
            <div class="relative mt-auto flex min-h-[105px] items-center justify-center gap-[15px] overflow-hidden border border-line bg-bg text-primary">
              <ShieldCheck :size="25" />
              <div class="flex gap-1">
                <i class="h-[23px] w-[5px] bg-primary opacity-20" />
                <i class="h-[35px] w-[5px] bg-primary opacity-40" />
                <i class="h-4 w-[5px] bg-primary opacity-70" />
                <i class="h-[23px] w-[5px] bg-primary opacity-20" />
              </div>
              <small class="font-mono text-[7px] text-muted">LOCAL ENCRYPTED</small>
            </div>
          </article>
          <article class="flex min-h-[472px] flex-col border-r border-b border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_86%,transparent)] p-8 [transition-delay:70ms] max-[800px]:min-h-[450px] max-[800px]:[transition-delay:0ms] max-[520px]:p-6" data-reveal>
            <div class="grid h-12 w-12 place-items-center bg-accent-soft text-primary"><Layers3 :size="23" /></div>
            <span class="mt-10 font-mono text-[8px] font-[750] tracking-[.1em] text-primary">02 / SYSTEM OVER FEATURES</span>
            <h3 class="mt-[15px] text-[25px] font-[660] tracking-[-.035em] leading-[1.35]">不堆功能，而是整理流程。</h3>
            <p class="mt-[15px] text-[13px] leading-[1.8] text-muted">好的产品并不让你看见更多，而是让你在正确的时候只看见正确的东西。</p>
            <div class="mt-[18px] grid gap-[7px]">
              <span class="flex items-center gap-2 text-[10px] text-muted before:h-px before:w-3 before:bg-primary before:content-['']">单一主任务</span>
              <span class="flex items-center gap-2 text-[10px] text-muted before:h-px before:w-3 before:bg-primary before:content-['']">过程随时可追溯</span>
            </div>
            <div class="relative mt-auto flex min-h-[105px] items-center justify-center gap-[15px] overflow-hidden border border-line bg-bg text-muted">
              <i class="h-8 w-8 border border-line-strong bg-panel" /><ArrowRight :size="14" /><i class="h-8 w-8 border border-line-strong bg-panel" /><ArrowRight :size="14" /><i class="h-8 w-8 bg-primary shadow-[0_0_0_6px_var(--app-accent-soft)]" />
            </div>
          </article>
          <article class="flex min-h-[472px] flex-col border-r border-b border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_86%,transparent)] p-8 [transition-delay:140ms] max-[800px]:min-h-[450px] max-[800px]:[transition-delay:0ms] max-[520px]:p-6" data-reveal>
            <div class="grid h-12 w-12 place-items-center bg-accent-soft text-primary"><Sparkles :size="23" /></div>
            <span class="mt-10 font-mono text-[8px] font-[750] tracking-[.1em] text-primary">03 / CRAFT IN DETAILS</span>
            <h3 class="mt-[15px] text-[25px] font-[660] tracking-[-.035em] leading-[1.35]">真正的质感，是细节的合唱。</h3>
            <p class="mt-[15px] text-[13px] leading-[1.8] text-muted">响应速度、动效节奏、字号间距和错误提示，共同决定了软件是否真的顺手。</p>
            <div class="mt-[18px] grid gap-[7px]">
              <span class="flex items-center gap-2 text-[10px] text-muted before:h-px before:w-3 before:bg-primary before:content-['']">反馈尽量即时</span>
              <span class="flex items-center gap-2 text-[10px] text-muted before:h-px before:w-3 before:bg-primary before:content-['']">动画服务于理解</span>
            </div>
            <div class="relative mt-auto flex min-h-[105px] items-center justify-start gap-1.5 overflow-hidden border border-line bg-bg p-[17px]">
              <div class="mr-auto">
                <span class="block font-mono text-[7px] text-muted">FEEDBACK</span>
                <b class="mt-[5px] block text-[31px] leading-none">128<small class="text-[9px] text-muted">ms</small></b>
              </div>
              <i class="h-[42px] w-1 bg-primary opacity-20" /><i class="h-[42px] w-1 bg-primary opacity-50" /><i class="h-[42px] w-1 bg-primary opacity-100" />
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ABOUT -->
    <section id="about" class="bg-panel py-[88px] max-[800px]:py-16">
      <div class="page-container">
        <div class="grid grid-cols-[minmax(380px,.85fr)_minmax(0,1.15fr)] items-center gap-[9vw] max-[1100px]:grid-cols-1">
          <div
            class="relative min-h-[550px] overflow-hidden border border-line-strong bg-bg bg-[radial-gradient(circle_at_1px_1px,color-mix(in_srgb,var(--app-border-strong)_80%,transparent)_1px,transparent_0)] [background-size:18px_18px] max-[1100px]:w-[min(100%,680px)] max-[800px]:min-h-[480px] max-[520px]:min-h-[400px]"
            data-reveal
          >
            <span class="absolute top-[22px] left-[22px] font-mono text-[8px] tracking-[.1em] text-muted">CHAOLEME / SOFTWARE LAB</span>
            <div class="absolute right-[-25px] bottom-[-70px] leading-none font-black tracking-[-.16em] text-[color-mix(in_srgb,var(--app-primary)_8%,transparent)] [font-size:430px] max-[800px]:[font-size:310px]">么</div>
            <div
              class="absolute top-1/2 left-1/2 grid h-60 w-60 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_88%,transparent)] shadow-[0_35px_80px_var(--app-glow-a)] before:absolute before:h-[330px] before:w-[330px] before:animate-[orbit-spin_26s_linear_infinite] before:rounded-full before:border before:border-dashed before:border-[color-mix(in_srgb,var(--app-primary)_32%,transparent)] before:content-[''] after:absolute after:h-[420px] after:w-[420px] after:animate-[orbit-spin_38s_linear_infinite_reverse] after:rounded-full after:border after:border-dashed after:border-[color-mix(in_srgb,var(--app-primary)_32%,transparent)] after:content-[''] max-[800px]:h-[180px] max-[800px]:w-[180px] max-[800px]:before:h-[250px] max-[800px]:before:w-[250px] max-[800px]:after:h-[320px] max-[800px]:after:w-[320px] max-[520px]:after:hidden"
            >
              <Cpu :size="28" class="text-primary" />
              <span class="absolute top-[45px] font-mono text-[8px] tracking-[.1em]">IDEA</span>
              <i class="absolute font-mono text-[8px] tracking-[.1em] not-italic text-muted">TO</i>
              <strong class="absolute bottom-[45px] font-mono text-[8px] tracking-[.1em] text-primary">PRODUCT</strong>
            </div>
            <div class="absolute right-5 bottom-[18px] left-5 text-center font-mono text-[7px] tracking-[.35em] text-muted">01——02——03——04——05</div>
          </div>
          <div data-reveal>
            <span class="mono-label">03 / ABOUT US</span>
            <h2 class="mt-[18px] text-[clamp(36px,4.6vw,66px)] font-[670] tracking-[-.055em] leading-[1.1] max-[520px]:text-[35px]">我们是一家小公司，<br />也是一间长期主义的产品实验室。</h2>
            <p class="mt-[30px] text-[15px] leading-[2] text-muted">
              “抄了么”关心个人与小团队在真实工作中遇到的小麻烦。我们用设计和工程把这些麻烦一点点磨平，做不庞大、但足够有用的产品。
            </p>
            <div class="mt-[38px] border-t border-line-strong">
              <div class="grid min-h-[66px] grid-cols-[38px_1fr_auto] items-center gap-[15px] border-b border-line max-[800px]:grid-cols-[30px_1fr]">
                <span class="font-mono text-[9px] text-primary">01</span><strong class="text-[13px]">从真问题出发</strong><small class="font-mono text-[8px] text-muted max-[800px]:hidden">Real problems first</small>
              </div>
              <div class="grid min-h-[66px] grid-cols-[38px_1fr_auto] items-center gap-[15px] border-b border-line max-[800px]:grid-cols-[30px_1fr]">
                <span class="font-mono text-[9px] text-primary">02</span><strong class="text-[13px]">默认做好细节</strong><small class="font-mono text-[8px] text-muted max-[800px]:hidden">Care is the default</small>
              </div>
              <div class="grid min-h-[66px] grid-cols-[38px_1fr_auto] items-center gap-[15px] border-b border-line max-[800px]:grid-cols-[30px_1fr]">
                <span class="font-mono text-[9px] text-primary">03</span><strong class="text-[13px]">尊重用户的边界</strong><small class="font-mono text-[8px] text-muted max-[800px]:hidden">Respect the boundary</small>
              </div>
            </div>
            <div class="mt-7 grid grid-cols-2 border-t border-l border-line-strong">
              <div class="grid min-h-[68px] content-between border-r border-b border-line-strong px-[13px] py-[11px]">
                <span class="font-mono text-[7px] tracking-[.08em] text-primary">TYPE</span><strong class="text-[11px]">独立软件工作室</strong>
              </div>
              <div class="grid min-h-[68px] content-between border-r border-b border-line-strong px-[13px] py-[11px]">
                <span class="font-mono text-[7px] tracking-[.08em] text-primary">METHOD</span><strong class="text-[11px]">设计 × 工程一体</strong>
              </div>
              <div class="grid min-h-[68px] content-between border-r border-b border-line-strong px-[13px] py-[11px]">
                <span class="font-mono text-[7px] tracking-[.08em] text-primary">HORIZON</span><strong class="text-[11px]">长期维护与小步演进</strong>
              </div>
              <div class="grid min-h-[68px] content-between border-r border-b border-line-strong px-[13px] py-[11px]">
                <span class="font-mono text-[7px] tracking-[.08em] text-primary">BASE</span><strong class="text-[11px]">China / Remote</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- JOIN / 来坐坐 -->
        <div
          class="mt-24 grid grid-cols-[minmax(0,.95fr)_minmax(0,1.15fr)] items-center gap-[6vw] overflow-hidden rounded-[26px] border border-line-strong bg-[radial-gradient(90%_120%_at_100%_0,var(--app-accent-soft),transparent_50%),color-mix(in_srgb,var(--app-elevated)_60%,var(--app-bg))] p-[52px] max-[1000px]:grid-cols-1 max-[1000px]:gap-[34px] max-[1000px]:p-[34px] max-[560px]:mt-[70px] max-[560px]:rounded-[20px] max-[560px]:p-6"
          data-reveal
        >
          <div>
            <span class="mono-label">JOIN US / 来坐坐</span>
            <h2 class="mt-4 text-[clamp(28px,3.6vw,46px)] font-bold tracking-[-.045em] leading-[1.12]">下班想来抄了么坐坐？<br />扫码就行。</h2>
            <p class="mt-[18px] max-w-[410px] text-[15px] leading-[1.85] text-muted">不管是想聊聊产品、反馈个 bug，还是单纯来玩——群里随时欢迎你。有事没事，都可以来。</p>
            <div class="mt-[26px] flex flex-wrap gap-2.5">
              <a
                class="pressable inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line-strong bg-panel px-4 text-[13px] font-[650] hover:border-primary hover:text-primary"
                href="https://www.chaoleme.cn"
                target="_blank"
                rel="noopener"
              ><Globe :size="15" class="text-primary" /> www.chaoleme.cn</a>
              <a
                class="pressable inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line-strong bg-panel px-4 text-[13px] font-[650] hover:border-primary hover:text-primary"
                href="mailto:hello@chaoleme.com"
              ><Mail :size="15" class="text-primary" /> hello@chaoleme.com</a>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4 max-[560px]:grid-cols-1 max-[560px]:gap-3">
            <figure class="m-0 grid gap-3 rounded-[18px] border border-line bg-panel p-4 text-center shadow-[0_18px_40px_rgba(20,20,30,.08)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_26px_54px_rgba(20,20,30,.13)] max-[560px]:grid-cols-[84px_1fr] max-[560px]:items-center max-[560px]:text-left">
              <div class="relative aspect-square overflow-hidden rounded-xl bg-white after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)] after:content-['']">
                <img class="block h-full w-full object-contain" src="/contact/wechat.webp" alt="微信二维码" width="200" height="200" />
              </div>
              <figcaption class="grid gap-[3px] max-[560px]:content-center">
                <strong class="text-sm text-[#2f9e6b]">加我微信</strong><small class="text-[11px] text-muted">产品有问题，直接找我</small>
              </figcaption>
            </figure>
            <figure class="m-0 grid gap-3 rounded-[18px] border border-line bg-panel p-4 text-center shadow-[0_18px_40px_rgba(20,20,30,.08)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_26px_54px_rgba(20,20,30,.13)] max-[560px]:grid-cols-[84px_1fr] max-[560px]:items-center max-[560px]:text-left">
              <div class="relative aspect-square overflow-hidden rounded-xl bg-white after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)] after:content-['']">
                <img class="block h-full w-full object-contain" src="/contact/wechat-group.svg" alt="微信群二维码" width="200" height="200" />
              </div>
              <figcaption class="grid gap-[3px] max-[560px]:content-center">
                <strong class="text-sm text-[#12b3a8]">微信群</strong><small class="text-[11px] text-muted">下班想来都可以来</small>
              </figcaption>
            </figure>
            <figure class="m-0 grid gap-3 rounded-[18px] border border-line bg-panel p-4 text-center shadow-[0_18px_40px_rgba(20,20,30,.08)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_26px_54px_rgba(20,20,30,.13)] max-[560px]:grid-cols-[84px_1fr] max-[560px]:items-center max-[560px]:text-left">
              <div class="relative aspect-square overflow-hidden rounded-xl bg-white after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)] after:content-['']">
                <img class="block h-full w-full object-contain" src="/contact/qq-group.webp" alt="QQ 群二维码" width="200" height="200" />
              </div>
              <figcaption class="grid gap-[3px] max-[560px]:content-center">
                <strong class="text-sm text-[#4876ff]">QQ 群</strong><small class="text-[11px] text-muted">扫码加入一起唠</small>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
