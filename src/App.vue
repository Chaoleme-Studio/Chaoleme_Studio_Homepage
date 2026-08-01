<script setup lang="ts">
import { ArrowUpRight, Menu, X } from "lucide-vue-next";
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import BrandMark from "./components/BrandMark.vue";
import ThemeControl from "./components/ThemeControl.vue";
import { initializeTheme } from "./composables/useTheme";

initializeTheme();

const route = useRoute();
const mobileMenuOpen = ref(false);

watch(() => route.fullPath, () => {
  mobileMenuOpen.value = false;
});

const navLinkClass =
  "relative px-3.5 py-2 text-[13px] font-[620] text-muted transition-colors duration-150 hover:text-ink " +
  "after:absolute after:right-3.5 after:bottom-[3px] after:left-3.5 after:h-px after:origin-right after:scale-x-0 " +
  "after:bg-primary after:transition-transform after:duration-200 after:content-[''] hover:after:origin-left hover:after:scale-x-100";

const mobileLinkClass =
  "flex items-center gap-[18px] border-b border-line px-6 py-4 text-sm font-bold last:border-b-0";
</script>

<template>
  <div class="min-h-screen bg-bg">
    <header
      class="sticky top-0 z-50 h-(--header-height) border-b border-line bg-[color-mix(in_srgb,var(--app-bg)_82%,transparent)] backdrop-blur-[18px] backdrop-saturate-[1.3]"
    >
      <div
        class="mx-auto grid h-full w-[min(100%_-_32px,1540px)] grid-cols-[1fr_auto_1fr] items-center gap-6 max-[1100px]:grid-cols-[1fr_auto] max-[800px]:w-[calc(100%_-_24px)]"
      >
        <RouterLink class="pressable inline-flex w-max items-center gap-[11px]" to="/" aria-label="抄了么首页">
          <BrandMark :size="36" />
          <span class="grid gap-px max-[800px]:hidden">
            <strong class="text-sm tracking-[0.06em]">抄了么</strong>
            <small class="text-[9px] font-[750] tracking-[0.17em] text-muted">CHAOLEME LAB</small>
          </span>
        </RouterLink>

        <nav class="flex items-center gap-[5px] max-[1100px]:hidden" aria-label="主导航">
          <RouterLink :class="navLinkClass" to="/#products">产品</RouterLink>
          <RouterLink :class="navLinkClass" to="/#principles">我们在意什么</RouterLink>
          <RouterLink :class="navLinkClass" to="/#about">关于我们</RouterLink>
        </nav>

        <div class="flex items-center justify-end gap-2">
          <ThemeControl />
          <a
            class="pressable inline-flex min-h-[38px] items-center gap-1.5 border border-line-strong bg-panel px-[13px] text-xs font-bold hover:border-primary max-[800px]:hidden"
            href="mailto:hello@chaoleme.com"
          >
            联系我们
            <ArrowUpRight :size="14" />
          </a>
          <button
            type="button"
            class="pressable hidden h-[38px] w-[38px] place-items-center border border-line bg-panel max-[1100px]:grid"
            :aria-expanded="mobileMenuOpen"
            aria-label="打开导航"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" :size="19" />
            <Menu v-else :size="19" />
          </button>
        </div>
      </div>

      <Transition name="mobile-nav">
        <nav
          v-if="mobileMenuOpen"
          class="mobile-nav absolute top-[calc(100%+1px)] right-0 left-0 grid origin-top border-b border-line bg-panel shadow-app"
          aria-label="移动端导航"
        >
          <RouterLink :class="mobileLinkClass" to="/#products"><span class="font-mono text-[10px] text-primary">01</span>产品</RouterLink>
          <RouterLink :class="mobileLinkClass" to="/#principles"><span class="font-mono text-[10px] text-primary">02</span>我们在意什么</RouterLink>
          <RouterLink :class="mobileLinkClass" to="/#about"><span class="font-mono text-[10px] text-primary">03</span>关于我们</RouterLink>
          <a :class="mobileLinkClass" href="mailto:hello@chaoleme.com"><span class="font-mono text-[10px] text-primary">04</span>联系我们</a>
        </nav>
      </Transition>
    </header>

    <main>
      <RouterView />
    </main>

    <footer class="border-t border-line bg-bg">
      <div
        class="page-container flex min-h-[190px] items-center justify-between gap-10 max-[800px]:min-h-[230px] max-[800px]:flex-col max-[800px]:items-start max-[800px]:justify-center"
      >
        <div class="flex items-center gap-3.5">
          <BrandMark :size="42" />
          <div class="grid gap-1">
            <strong class="text-sm">抄了么科技</strong>
            <span class="text-[11px] text-muted">把复杂的事，做得更顺手。</span>
            <a
              class="mt-1 w-max border-b border-transparent text-xs font-[650] text-primary hover:border-current"
              href="https://www.chaoleme.cn"
              target="_blank"
              rel="noopener"
            >www.chaoleme.cn</a>
          </div>
        </div>
        <div class="flex flex-wrap justify-end gap-x-7 gap-y-2 font-mono text-[7px] tracking-[.08em] text-muted max-[800px]:justify-start">
          <a class="text-primary" href="https://www.chaoleme.cn" target="_blank" rel="noopener">WWW.CHAOLEME.CN</a>
          <span>独立软件工作室 · CHINA</span>
          <span>© {{ new Date().getFullYear() }} 抄了么</span>
        </div>
      </div>
    </footer>
  </div>
</template>
