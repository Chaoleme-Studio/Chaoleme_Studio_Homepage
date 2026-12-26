<script setup lang="ts">
import { ArrowUpRight, Github, Menu, X } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import BrandMark from "./components/BrandMark.vue";
import PrivateLauncher from "./components/PrivateLauncher.vue";
import ThemeControl from "./components/ThemeControl.vue";
import { initializeTheme } from "./composables/useTheme";

initializeTheme();

const route = useRoute();
const mobileMenuOpen = ref(false);
const scrolled = ref(false);
const launcherRef = ref<InstanceType<typeof PrivateLauncher> | null>(null);

// Silent 5-click trigger on the header BrandMark within 2 seconds (no visible UI hint)
let brandClickCount = 0;
let brandClickResetTimer: number | undefined;

function handleBrandClick(event: MouseEvent) {
  brandClickCount += 1;
  window.clearTimeout(brandClickResetTimer);
  if (brandClickCount >= 5) {
    event.preventDefault();
    brandClickCount = 0;
    launcherRef.value?.open();
    return;
  }
  brandClickResetTimer = window.setTimeout(() => {
    brandClickCount = 0;
  }, 2000);
}

function updateScroll() {
  scrolled.value = window.scrollY > 12;
}

onMounted(() => {
  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", updateScroll);
});

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  },
);

const navLinkClass =
  "pressable rounded-lg px-3 py-1.5 text-sm font-medium text-ink-secondary hover:bg-ink/5 hover:text-ink";
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-ink">
    <header
      class="fixed top-0 right-0 left-0 z-50 h-(--header-height) border-b transition-[background-color,border-color] duration-200"
      :class="
        scrolled || mobileMenuOpen
          ? 'border-line bg-surface/88 backdrop-blur-xl backdrop-saturate-150'
          : 'border-transparent bg-[color-mix(in_srgb,var(--stage-bg)_58%,transparent)] backdrop-blur-md'
      "
    >
      <div class="page-container flex h-full items-center justify-between gap-4">
        <div class="flex items-center gap-7">
          <RouterLink
            class="pressable inline-flex items-center gap-2.5 select-none"
            to="/"
            aria-label="抄了么首页"
            @click="handleBrandClick"
          >
            <BrandMark :size="30" />
            <span class="flex items-baseline gap-2">
              <strong class="text-[15px] font-bold tracking-tight text-ink">抄了么</strong>
              <span class="hidden font-mono text-xs text-muted sm:inline">Chaoleme</span>
            </span>
          </RouterLink>

          <nav class="hidden items-center gap-0.5 md:flex" aria-label="主导航">
            <RouterLink :class="navLinkClass" to="/#showcase">产品预览</RouterLink>
            <RouterLink :class="navLinkClass" to="/#products">产品矩阵</RouterLink>
            <RouterLink :class="navLinkClass" to="/#principles">理念</RouterLink>
            <RouterLink :class="navLinkClass" to="/#about">联系我们</RouterLink>
          </nav>
        </div>

        <div class="flex items-center gap-2">
          <ThemeControl />
          <a
            class="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-xs font-semibold text-surface hover:opacity-90"
            href="https://github.com/Chaoleme-Studio"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github :size="15" />
            <span class="hidden sm:inline">GitHub</span>
            <ArrowUpRight :size="13" class="opacity-70" />
          </a>
          <button
            type="button"
            class="pressable inline-grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-secondary md:hidden"
            :aria-expanded="mobileMenuOpen"
            aria-label="打开导航"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" :size="18" />
            <Menu v-else :size="18" />
          </button>
        </div>
      </div>

      <Transition name="mobile-nav">
        <nav
          v-if="mobileMenuOpen"
          class="absolute top-full right-0 left-0 border-b border-line bg-surface p-3 shadow-md-app md:hidden"
          aria-label="移动端导航"
        >
          <div class="page-container grid gap-1">
            <RouterLink class="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft" to="/#showcase">
              产品预览
            </RouterLink>
            <RouterLink class="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft" to="/#products">
              产品矩阵
            </RouterLink>
            <RouterLink class="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft" to="/#principles">
              工程理念
            </RouterLink>
            <RouterLink class="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft" to="/#about">
              联系我们
            </RouterLink>
          </div>
        </nav>
      </Transition>
    </header>

    <!-- Non-home routes need top offset for the fixed header; Home handles it seamlessly inside .cosmic-intro -->
    <main class="flex-1" :class="route.name === 'home' ? '' : 'pt-(--header-height)'">
      <RouterView />
    </main>

    <footer class="border-t border-line bg-surface">
      <div class="page-container flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
        <div class="flex items-center gap-3">
          <BrandMark :size="36" />
          <div>
            <strong class="block text-sm font-semibold text-ink">抄了么工作室 · Chaoleme Studio</strong>
            <p class="mt-0.5 text-xs text-muted">把真实工作流里的麻烦，做成克制、顺手、可信赖的本地软件。</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <a
            class="font-medium text-ink-secondary hover:text-accent"
            href="https://www.chaoleme.cn"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.chaoleme.cn
          </a>
          <a
            class="font-medium text-ink-secondary hover:text-accent"
            href="https://github.com/Chaoleme-Studio"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a class="font-medium text-ink-secondary hover:text-accent" href="mailto:chaoleme@qq.com">
            chaoleme@qq.com
          </a>
          <span>© {{ new Date().getFullYear() }} 抄了么</span>
        </div>
      </div>
    </footer>

    <!-- Zero-leak private launcher (opened via Cmd/Ctrl+Shift+K or 5x BrandMark click) -->
    <PrivateLauncher ref="launcherRef" />
  </div>
</template>
