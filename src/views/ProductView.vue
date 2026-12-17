<script setup lang="ts">
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleDotDashed } from "lucide-vue-next";
import { computed } from "vue";
import { useRoute } from "vue-router";
import ProductVisual from "../components/ProductVisual.vue";
import { findProduct, products } from "../data/products";

const route = useRoute();
const product = computed(() => findProduct(String(route.params.slug)) ?? products[0]);
const currentIndex = computed(() => products.findIndex((item) => item.slug === product.value.slug));
const nextProduct = computed(() => products[(currentIndex.value + 1) % products.length]);

const inviteUrl = import.meta.env.VITE_INVITE_URL || "/join";
const invitesEnabled = __CHATINSIGHT_INVITES_ENABLED__;

const toneVars: Record<string, string> = {
  orange: "--tone: #ed8200; --tone-soft: rgba(255,146,0,.13)",
  blue: "--tone: #4876ff; --tone-soft: rgba(72,118,255,.13)",
  green: "--tone: #36a65b; --tone-soft: rgba(85,190,111,.14)",
  violet: "--tone: #7764c8; --tone-soft: rgba(119,100,200,.14)",
};

const productLink = computed(() => {
  if (product.value.slug === "quicklook-fast") {
    return { href: "https://github.com/Chaoleme-Studio/quick_look_fast/releases", label: "下载 QuickLook Fast" };
  }
  if (product.value.slug === "chatinsight") {
    return invitesEnabled
      ? { href: inviteUrl, label: "申请体验" }
      : { href: "mailto:chaoleme@qq.com?subject=预约体验%20ChatInsight", label: "邮件预约" };
  }
  return { href: "mailto:chaoleme@qq.com?subject=咨询产品", label: "申请体验" };
});

const specCell = "grid min-h-[84px] content-between gap-3 border-r border-b border-line-strong p-[13px]";
const specLabel = "font-mono text-[7px] tracking-[.08em] text-muted";
const specValue = "overflow-hidden text-[11px] text-ellipsis whitespace-nowrap";
</script>

<template>
  <div :style="toneVars[product.tone]">
    <section
      class="relative min-h-[calc(100svh-var(--header-height))] border-b border-line bg-bg pt-8 pb-[70px] before:pointer-events-none before:absolute before:top-[7%] before:right-[2%] before:font-mono before:leading-none before:font-extrabold before:tracking-[-.12em] before:text-[color-mix(in_srgb,var(--tone)_6%,transparent)] before:content-[attr(data-product-index)] before:[font-size:min(34vw,520px)] max-[800px]:pt-[22px]"
      :data-product-index="product.index"
    >
      <div class="page-container">
        <RouterLink class="pressable inline-flex items-center gap-2 text-[11px] text-muted hover:text-ink" to="/#products">
          <ArrowLeft :size="15" /> 返回所有产品
        </RouterLink>
        <div class="grid min-h-[calc(100svh-174px)] grid-cols-[minmax(360px,.75fr)_minmax(0,1.25fr)] items-center gap-[6vw] max-[1100px]:grid-cols-1 max-[1100px]:pt-[60px] max-[800px]:pt-10">
          <div>
            <div class="flex items-center gap-2 font-mono text-[10px] font-[750] tracking-[.14em] text-(--tone)">
              <span class="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--tone) shadow-[0_0_0_4px_var(--tone-soft)]" />
              {{ product.index }} / {{ product.englishName }}
            </div>
            <div class="mt-[55px] grid h-[50px] w-[50px] place-items-center bg-(--tone-soft) text-(--tone) max-[800px]:mt-[38px]">
              <img v-if="product.slug === 'quicklook-fast'" class="h-full w-full rounded-lg object-cover" src="/images/quicklook-icon.png" alt="" width="512" height="512" />
              <component :is="product.icon" v-else :size="26" />
            </div>
            <h1 class="mt-6 text-[clamp(54px,7vw,102px)] font-[690] tracking-[-.075em] leading-[.95] max-[520px]:text-[51px]">{{ product.name }}</h1>
            <h2 class="mt-[22px] text-[clamp(20px,2.3vw,32px)] font-[620] tracking-[-.03em] leading-[1.35] text-(--tone)">{{ product.tagline }}</h2>
            <p class="mt-[26px] max-w-[650px] text-[15px] leading-[1.95] text-muted">{{ product.longDescription }}</p>
            <div class="mt-[35px] flex flex-wrap items-center gap-[22px]">
              <a
                class="pressable inline-flex min-h-[46px] items-center justify-center gap-[9px] border border-(--tone) bg-(--tone) px-[18px] text-[13px] font-[720] text-white"
                :href="productLink.href"
              >{{ productLink.label }} <ArrowUpRight :size="15" /></a>
              <span class="flex items-center gap-[7px] font-mono text-[8px] text-muted"><CircleDotDashed :size="14" /> {{ product.status }}</span>
            </div>
            <div class="mt-7 grid max-w-[560px] grid-cols-3 border-t border-l border-line-strong">
              <div v-for="signal in product.signals" :key="signal.label" class="grid min-h-[62px] content-center gap-[5px] border-r border-b border-line-strong p-2.5">
                <strong class="font-mono text-[10px] text-(--tone)">{{ signal.value }}</strong>
                <span class="font-mono text-[7px] tracking-[.08em] text-muted">{{ signal.label }}</span>
              </div>
            </div>
          </div>
          <div
            class="relative px-[34px] py-[62px] [background:radial-gradient(circle_at_75%_22%,var(--tone-soft),transparent_32%),linear-gradient(135deg,transparent_47%,color-mix(in_srgb,var(--tone)_7%,transparent)_47%_53%,transparent_53%)] [background-size:auto,310px_310px] max-[1100px]:mt-[15px] max-[800px]:px-[15px] max-[800px]:py-[42px]"
          >
            <ProductVisual :type="product.slug as 'chaoleme' | 'pubflow' | 'quicklook-fast' | 'chatinsight'" />
            <span class="absolute right-3 bottom-4 font-mono text-[7px] text-muted">N 34°38'19" / W 118°12'04"</span>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-panel py-[88px] max-[800px]:py-16">
      <div class="page-container">
        <header class="mb-[50px] grid grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] items-end gap-20 max-[800px]:mb-[46px] max-[800px]:grid-cols-1 max-[800px]:gap-7">
          <div>
            <span class="mono-label">THE WORKFLOW</span>
            <h2 class="mt-[18px] text-[clamp(36px,5vw,68px)] font-[680] tracking-[-.055em] leading-[1.07] max-[800px]:text-[clamp(34px,10vw,54px)]">不只是一个功能，<br />而是一条完整的路径。</h2>
          </div>
          <p class="mb-1.5 text-[15px] leading-[1.9] text-muted">{{ product.description }}</p>
        </header>
        <div class="grid grid-cols-3 border-t border-l border-line-strong max-[800px]:grid-cols-1">
          <article
            v-for="(point, index) in product.points"
            :key="point.label"
            class="relative min-h-[290px] overflow-hidden border-r border-b border-line-strong p-[30px]"
          >
            <span class="font-mono text-[10px] text-(--tone)">0{{ index + 1 }}</span>
            <div class="mt-12 grid h-[42px] w-[42px] place-items-center bg-(--tone-soft) text-(--tone)"><Check :size="16" /></div>
            <h3 class="mt-5 text-2xl tracking-[-.03em]">{{ point.label }}</h3>
            <p class="mt-[9px] text-[13px] text-muted">{{ point.value }}</p>
            <i class="absolute right-[-38px] bottom-[-38px] h-[140px] w-[140px] rounded-full border border-(--tone) opacity-[.12]" />
          </article>
        </div>

        <div class="mt-5 grid grid-cols-4 border-t border-l border-line-strong max-[800px]:grid-cols-2">
          <div :class="specCell"><span :class="specLabel">PRODUCT ID</span><strong :class="specValue">CLM—{{ product.index }}</strong></div>
          <div :class="specCell"><span :class="specLabel">RUNTIME</span><strong :class="specValue">{{ product.status.split(' / ')[1] }}</strong></div>
          <div :class="specCell"><span :class="specLabel">DATA POLICY</span><strong :class="specValue">LOCAL BY DEFAULT</strong></div>
          <div :class="specCell"><span :class="specLabel">DESIGN MODE</span><strong :class="specValue">FOCUS + TRACE</strong></div>
          <div v-for="tag in product.tags" :key="tag" :class="specCell"><span :class="specLabel">CAPABILITY</span><strong :class="specValue">{{ tag }}</strong></div>
        </div>
      </div>
    </section>

    <section class="border-t border-line bg-bg">
      <div class="page-container">
        <RouterLink class="pressable group block py-[75px]" :to="`/products/${nextProduct.slug}`">
          <span class="font-mono text-[9px] tracking-[.1em] text-primary">NEXT PRODUCT / {{ nextProduct.index }}</span>
          <div class="mt-3.5 flex items-center justify-between gap-[30px]">
            <h2 class="m-0 text-[clamp(42px,7vw,92px)] font-[680] tracking-[-.06em] leading-none">{{ nextProduct.name }}</h2>
            <ArrowRight :size="38" class="transition-transform duration-200 group-hover:translate-x-2.5" />
          </div>
          <small class="mt-[18px] block text-[13px] text-muted">{{ nextProduct.tagline }}</small>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
