<script setup lang="ts">
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Github } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import ProductVisual from "../components/ProductVisual.vue";
import { findProduct, products } from "../data/products";

const route = useRoute();
const product = computed(() => findProduct(String(route.params.slug)) ?? products[0]!);
const currentIndex = computed(() => products.findIndex((item) => item.slug === product.value.slug));
const nextProduct = computed(() => products[(currentIndex.value + 1) % products.length]!);

const inviteUrl = import.meta.env.VITE_INVITE_URL || "/join";
const invitesEnabled = __CHATINSIGHT_INVITES_ENABLED__;

const showSecondary = ref(false);
watch(
  () => product.value.slug,
  () => {
    showSecondary.value = false;
  },
);

const primaryAction = computed(() => {
  const p = product.value;
  if (p.slug === "chatinsight") {
    return invitesEnabled
      ? { href: inviteUrl, label: "申请内测体验", external: inviteUrl.startsWith("http") }
      : { href: "mailto:chaoleme@qq.com?subject=预约体验%20ChatInsight", label: "邮件预约体验", external: false };
  }
  if (p.liveUrl) {
    return { href: p.liveUrl, label: `访问 ${p.name} 官网`, external: true };
  }
  if (p.releaseUrl) {
    return { href: p.releaseUrl, label: `下载 ${p.name} ${p.version}`, external: true };
  }
  return { href: "mailto:chaoleme@qq.com?subject=咨询产品", label: "联系了解", external: false };
});

const activeImage = computed(() => {
  if (showSecondary.value && product.value.secondaryImage) return product.value.secondaryImage;
  return product.value.previewImage;
});
</script>

<template>
  <div>
    <!-- PRODUCT HERO -->
    <section class="border-b border-line bg-bg py-10 sm:py-16">
      <div class="page-container">
        <RouterLink
          class="pressable inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-surface-soft hover:text-ink"
          to="/#products"
        >
          <ArrowLeft :size="14" /> 返回全部产品
        </RouterLink>

        <div class="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="kicker">{{ product.index }} / {{ product.englishName }}</span>
              <span class="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-accent">
                {{ product.version }}
              </span>
            </div>

            <div class="mt-5 flex items-center gap-3.5">
              <img
                v-if="product.iconImage"
                :src="product.iconImage"
                alt=""
                class="h-14 w-14 rounded-2xl border border-line object-cover shadow-sm-app"
              />
              <span
                v-else
                class="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent"
              >
                <component :is="product.icon" :size="26" />
              </span>
              <div>
                <h1 class="text-[clamp(32px,4.2vw,48px)] font-bold tracking-[-0.03em] leading-tight text-ink">
                  {{ product.name }}
                </h1>
                <p class="mt-0.5 text-sm text-muted">{{ product.platform }}</p>
              </div>
            </div>

            <p class="mt-6 text-lg font-semibold leading-snug text-accent">
              {{ product.tagline }}
            </p>
            <p class="mt-3 text-sm leading-[1.85] text-ink-secondary">
              {{ product.longDescription }}
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <a
                :href="primaryAction.href"
                :target="primaryAction.external ? '_blank' : undefined"
                :rel="primaryAction.external ? 'noopener noreferrer' : undefined"
                class="pressable inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white shadow-sm-app hover:bg-accent-hover"
              >
                {{ primaryAction.label }}
                <ArrowUpRight :size="15" />
              </a>

              <a
                v-if="product.githubUrl"
                :href="product.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="pressable inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:border-accent-border hover:text-accent"
              >
                <Github :size="16" />
                GitHub 仓库
              </a>
            </div>

            <div class="mt-7 flex flex-wrap gap-2">
              <span
                v-for="tag in product.tags"
                :key="tag"
                class="rounded-lg border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-secondary"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="flex flex-col gap-3">
            <div class="aspect-[16/10] w-full">
              <ProductVisual :type="product.slug" :image-src="activeImage" />
            </div>
            <div
              v-if="product.secondaryImage"
              class="flex items-center justify-center gap-1.5 self-end rounded-xl border border-line bg-surface p-1"
            >
              <button
                type="button"
                class="pressable cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold"
                :class="!showSecondary ? 'bg-accent text-white' : 'text-muted hover:text-ink'"
                @click="showSecondary = false"
              >
                主视图
              </button>
              <button
                type="button"
                class="pressable cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold"
                :class="showSecondary ? 'bg-accent text-white' : 'text-muted hover:text-ink'"
                @click="showSecondary = true"
              >
                更多界面
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- WORKFLOW & SPECS -->
    <section class="bg-surface py-16 sm:py-20">
      <div class="page-container">
        <header class="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span class="kicker">Workflow</span>
            <h2 class="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              从打开到完成，一条清晰路径
            </h2>
          </div>
          <p class="max-w-[420px] text-sm text-muted">{{ product.description }}</p>
        </header>

        <div class="grid gap-5 md:grid-cols-3">
          <article
            v-for="(point, index) in product.points"
            :key="point.label"
            class="rounded-2xl border border-line bg-bg p-6"
          >
            <div class="flex items-center justify-between">
              <span class="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent">
                <Check :size="16" />
              </span>
              <span class="font-mono text-xs font-semibold text-muted tabular-nums">0{{ index + 1 }}</span>
            </div>
            <h3 class="mt-5 text-lg font-bold text-ink">{{ point.label }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">{{ point.value }}</p>
          </article>
        </div>

        <dl class="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-line bg-bg p-5 sm:grid-cols-4">
          <div>
            <dt class="text-xs font-medium text-muted">版本号</dt>
            <dd class="mt-1 font-mono text-sm font-semibold text-ink">{{ product.version }}</dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-muted">运行环境</dt>
            <dd class="mt-1 text-sm font-semibold text-ink">{{ product.platform }}</dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-muted">数据策略</dt>
            <dd class="mt-1 text-sm font-semibold text-ink">Local-first 本地优先</dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-muted">核心技术栈</dt>
            <dd class="mt-1 font-mono text-xs font-semibold text-accent">{{ product.stack.join(" · ") }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- NEXT PRODUCT -->
    <section class="border-t border-line bg-bg">
      <div class="page-container">
        <RouterLink
          class="pressable group flex items-center justify-between gap-6 py-12"
          :to="`/products/${nextProduct.slug}`"
        >
          <div>
            <span class="kicker">Next Product · {{ nextProduct.index }}</span>
            <h2 class="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-4xl">
              {{ nextProduct.name }}
            </h2>
            <p class="mt-1.5 text-sm text-muted">{{ nextProduct.tagline }}</p>
          </div>
          <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line-strong bg-surface text-ink-secondary transition-transform duration-150 group-hover:translate-x-1 group-hover:border-accent-border group-hover:text-accent">
            <ArrowRight :size="20" />
          </span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
