<script setup lang="ts">
import { ArrowRight, ArrowUpRight, FileText, Image as ImageIcon, MessageCircleMore, Pause, Play, Scissors, Send, Sparkles } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { findProduct, type Product } from "../data/products";

type FeaturedKind = "quicklook-fast" | "chaoleme" | "pubflow" | "chatinsight";
type FeaturedSlide = { kind: FeaturedKind; product: Product; color: string; soft: string };

// 调整这里的顺序，即可更换首页轮播的项目。
const featuredSlides: FeaturedSlide[] = [
  { kind: "quicklook-fast", product: findProduct("quicklook-fast")!, color: "#7764c8", soft: "rgba(119,100,200,.13)" },
  { kind: "chaoleme", product: findProduct("chaoleme")!, color: "#ef7d00", soft: "rgba(239,125,0,.13)" },
  { kind: "chatinsight", product: findProduct("chatinsight")!, color: "#3b9e6a", soft: "rgba(59,158,106,.13)" },
  { kind: "pubflow", product: findProduct("pubflow")!, color: "#3f6ae0", soft: "rgba(63,106,224,.13)" },
];

const carouselRef = ref<HTMLElement | null>(null);
const currentIndex = ref(0);
const currentSlide = computed(() => featuredSlides[currentIndex.value]!);
const playing = ref(true);
const hovered = ref(false);
const keyboardFocus = ref(false);
const visible = ref(true);
const inView = ref(false);
const animateChange = ref(true);
let timer: number | undefined;
let observer: IntersectionObserver | undefined;
let motionPreference: MediaQueryList | undefined;

function scheduleNext() {
  window.clearTimeout(timer);
  if (!playing.value || hovered.value || keyboardFocus.value || !visible.value || !inView.value) return;
  timer = window.setTimeout(() => {
    animateChange.value = true;
    currentIndex.value = (currentIndex.value + 1) % featuredSlides.length;
    scheduleNext();
  }, 6500);
}

function selectSlide(index: number, event: MouseEvent) {
  if (index === currentIndex.value) return;
  // 键盘操作直接响应，自动轮播和鼠标点击使用轻微的淡入淡出。
  animateChange.value = event.detail !== 0;
  currentIndex.value = index;
  scheduleNext();
}

function handlePointerEnter(event: PointerEvent) {
  if (event.pointerType === "mouse") hovered.value = true;
}

function handlePointerLeave() {
  hovered.value = false;
}

function handleFocusIn(event: FocusEvent) {
  keyboardFocus.value = event.target instanceof HTMLElement && event.target.matches(":focus-visible");
}

function handleFocusOut(event: FocusEvent) {
  if (!carouselRef.value?.contains(event.relatedTarget as Node | null)) keyboardFocus.value = false;
}

function updateVisibility() {
  visible.value = !document.hidden;
}

function updateMotionPreference(event: MediaQueryListEvent) {
  if (event.matches) playing.value = false;
}

watch([playing, hovered, keyboardFocus, visible, inView], scheduleNext);

onMounted(() => {
  visible.value = !document.hidden;
  document.addEventListener("visibilitychange", updateVisibility);
  motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motionPreference.matches) playing.value = false;
  motionPreference.addEventListener("change", updateMotionPreference);
  observer = new IntersectionObserver(([entry]) => { inView.value = !!entry?.isIntersecting; }, { threshold: 0.1 });
  if (carouselRef.value) observer.observe(carouselRef.value);
});

onBeforeUnmount(() => {
  window.clearTimeout(timer);
  observer?.disconnect();
  document.removeEventListener("visibilitychange", updateVisibility);
  motionPreference?.removeEventListener("change", updateMotionPreference);
});
</script>

<template>
  <section
    ref="carouselRef"
    role="region"
    aria-roledescription="轮播"
    aria-label="产品展示"
    @pointerenter="handlePointerEnter"
    @pointerleave="handlePointerLeave"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
  >
    <div class="mb-3 flex items-center justify-between font-mono text-[10px] font-bold tracking-[.1em] text-primary">
      <span class="flex items-center gap-2"><span class="signal-dot" /> 产品展示 / OUR PRODUCTS</span>
      <span class="text-muted">0{{ currentIndex + 1 }} / 0{{ featuredSlides.length }}</span>
    </div>

    <div class="relative aspect-[1.45/1] w-full" aria-live="off">
      <Transition name="feature-pop" mode="out-in" :css="animateChange">
        <RouterLink
          :key="currentSlide.kind"
          :to="`/products/${currentSlide.product.slug}`"
          :style="{ '--feature-accent': currentSlide.color, '--feature-soft': currentSlide.soft }"
          class="group absolute inset-0 flex flex-col rounded-[20px] border border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_96%,transparent)] p-3.5 shadow-[0_24px_70px_color-mix(in_srgb,var(--app-primary)_10%,rgba(0,0,0,.08))] transition-[border-color,box-shadow] duration-200 hover:border-primary hover:shadow-[0_28px_80px_color-mix(in_srgb,var(--app-primary)_17%,rgba(0,0,0,.08))] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary max-[520px]:rounded-[16px] max-[520px]:p-3"
        >
          <div class="flex shrink-0 items-center gap-3 px-0.5 pb-3.5 max-[520px]:pb-3">
            <img v-if="currentSlide.kind === 'quicklook-fast'" src="/images/quicklook-icon.png" alt="" width="512" height="512" class="h-12 w-12 shrink-0 rounded-[11px] max-[520px]:h-11 max-[520px]:w-11" />
            <img v-else-if="currentSlide.kind === 'chaoleme'" src="/favicon.jpg" alt="" class="h-12 w-12 shrink-0 rounded-[11px] max-[520px]:h-11 max-[520px]:w-11" />
            <span v-else class="grid h-12 w-12 shrink-0 place-items-center rounded-[11px] bg-(--feature-soft) text-(--feature-accent) max-[520px]:h-11 max-[520px]:w-11" aria-hidden="true">
              <MessageCircleMore v-if="currentSlide.kind === 'chatinsight'" :size="23" />
              <Send v-else :size="22" />
            </span>
            <div class="min-w-0 flex-1">
              <strong class="block truncate text-[16px] font-bold tracking-[-.025em]">{{ currentSlide.product.name }}</strong>
              <span class="mt-1 block truncate text-[12px] text-muted">{{ currentSlide.product.tagline }}</span>
            </div>
            <ArrowUpRight :size="18" class="shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary motion-reduce:transition-none" />
          </div>

          <div class="relative min-h-0 flex-1 overflow-hidden rounded-[10px] border border-line bg-elevated" aria-hidden="true">
            <img v-if="currentSlide.kind === 'quicklook-fast'" src="/images/quicklook-preview.png" alt="" width="2160" height="1520" class="absolute inset-0 h-full w-full object-cover object-top" />

            <!-- 工作台：把剪辑画面与时间线叠成一张小小的工作桌。 -->
            <div v-else-if="currentSlide.kind === 'chaoleme'" class="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_20%_15%,rgba(255,166,72,.23),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(143,103,232,.14),transparent_45%),var(--app-bg)] p-[5%]">
              <div class="flex h-full gap-[5%]">
                <div class="relative flex w-[62%] flex-col overflow-hidden rounded-[9px] border border-line-strong bg-panel shadow-[0_10px_30px_rgba(28,25,36,.10)]">
                  <div class="flex h-[14%] items-center gap-1 border-b border-line px-2"><i class="h-1.5 w-1.5 rounded-full bg-[#f2a25d]" /><i class="h-1.5 w-1.5 rounded-full bg-[#e8cc76]" /><i class="h-1.5 w-1.5 rounded-full bg-[#86cda5]" /></div>
                  <div class="relative m-[5%] flex flex-1 items-center justify-center overflow-hidden rounded-[5px] bg-[linear-gradient(135deg,#ffb56c_0%,#ef7584_52%,#8573d3_100%)]">
                    <div class="absolute h-[100%] w-[42%] rotate-[30deg] rounded-full border-[18px] border-white/15" />
                    <Play :size="18" fill="currentColor" class="relative text-white" />
                  </div>
                  <div class="mx-[5%] mb-[5%] flex h-[12%] gap-1"><i class="h-full w-[38%] rounded-sm bg-[#ef9c54]" /><i class="h-full w-[25%] rounded-sm bg-[#c48bd4]" /><i class="h-full w-[29%] rounded-sm bg-[#eca577]" /></div>
                </div>
                <div class="flex flex-1 flex-col justify-center gap-2">
                  <div class="flex aspect-[1.4/1] items-center justify-center rounded-[9px] border border-line-strong bg-panel text-[#ef7d00] shadow-[0_10px_25px_rgba(28,25,36,.08)]"><ImageIcon :size="25" /></div>
                  <div class="flex aspect-[1.4/1] items-center justify-center rounded-[9px] border border-line-strong bg-panel text-[#9b6cc5] shadow-[0_10px_25px_rgba(28,25,36,.08)]"><Scissors :size="24" /></div>
                </div>
              </div>
            </div>

            <!-- ChatInsight：聊天内容汇成一张日报的示意。 -->
            <div v-else-if="currentSlide.kind === 'chatinsight'" class="absolute inset-0 flex items-center gap-[5%] bg-[radial-gradient(circle_at_18%_18%,rgba(76,180,126,.14),transparent_48%),var(--app-bg)] px-[7%] py-[5%]">
              <div class="flex w-[47%] flex-col gap-2">
                <div class="flex items-center gap-2 rounded-[9px_9px_9px_2px] border border-line bg-panel p-2"><i class="h-6 w-6 shrink-0 rounded-full bg-[linear-gradient(135deg,#8fc3fc,#9e85d7)]" /><span class="grid w-full gap-1"><i class="h-1 w-[75%] rounded-full bg-line-strong" /><i class="h-1 w-[48%] rounded-full bg-line" /></span></div>
                <div class="ml-[12%] flex items-center gap-2 rounded-[9px_9px_2px_9px] bg-[rgba(75,174,118,.17)] p-2"><span class="grid w-full gap-1"><i class="h-1 w-full rounded-full bg-[rgba(59,158,106,.35)]" /><i class="h-1 w-[65%] rounded-full bg-[rgba(59,158,106,.23)]" /></span></div>
                <div class="flex items-center gap-2 rounded-[9px_9px_9px_2px] border border-line bg-panel p-2"><i class="h-6 w-6 shrink-0 rounded-full bg-[linear-gradient(135deg,#a8d5ab,#e5c778)]" /><span class="grid w-full gap-1"><i class="h-1 w-[80%] rounded-full bg-line-strong" /><i class="h-1 w-[55%] rounded-full bg-line" /></span></div>
              </div>
              <ArrowRight :size="17" class="shrink-0 text-[#58a879]" />
              <div class="flex h-full flex-1 flex-col rounded-[9px] border border-line-strong bg-panel p-[4%] shadow-[0_12px_30px_rgba(20,80,45,.10)]">
                <div class="flex items-center gap-1.5 text-[10px] font-bold text-ink"><Sparkles :size="13" class="text-[#3b9e6a]" /> 群聊日报</div>
                <div class="mt-[12%] grid gap-1.5"><i class="h-1 w-full rounded-full bg-line-strong" /><i class="h-1 w-[80%] rounded-full bg-line" /><i class="h-1 w-[90%] rounded-full bg-line" /></div>
                <div class="mt-auto flex h-[31%] items-end gap-[6%]"><i class="w-[12%] rounded-t-sm bg-[#9ad8b1]" style="height: 42%" /><i class="w-[12%] rounded-t-sm bg-[#76c895]" style="height: 70%" /><i class="w-[12%] rounded-t-sm bg-[#9ad8b1]" style="height: 55%" /><i class="w-[12%] rounded-t-sm bg-[#51b77a]" style="height: 100%" /><i class="w-[12%] rounded-t-sm bg-[#76c895]" style="height: 75%" /></div>
              </div>
            </div>

            <!-- PubFlow：一份素材连接多处发布，不模拟真实任务状态。 -->
            <div v-else class="absolute inset-0 flex items-center justify-center gap-[6%] bg-[radial-gradient(circle_at_80%_30%,rgba(74,122,238,.16),transparent_48%),var(--app-bg)] px-[7%] py-[5%]">
              <div class="flex h-[76%] w-[35%] flex-col overflow-hidden rounded-[9px] border border-line-strong bg-panel p-2 shadow-[0_10px_25px_rgba(47,78,145,.10)]">
                <div class="grid flex-1 place-items-center rounded-[5px] bg-[linear-gradient(140deg,#7ea9ff,#7c75db)]"><Play :size="18" fill="currentColor" class="text-white" /></div>
                <span class="pt-2 text-[10px] font-semibold text-ink">视频素材</span>
              </div>
              <div class="flex flex-1 items-center gap-[8%]">
                <ArrowRight :size="18" class="shrink-0 text-[#6287df]" />
                <div class="grid flex-1 gap-2">
                  <div class="flex items-center gap-2 rounded-[8px] border border-line-strong bg-panel px-2.5 py-2"><Send :size="14" class="text-[#5279d9]" /><span class="text-[10px] font-semibold text-ink">多平台</span></div>
                  <div class="flex items-center gap-2 rounded-[8px] border border-line-strong bg-panel px-2.5 py-2"><FileText :size="14" class="text-[#5279d9]" /><span class="text-[10px] font-semibold text-ink">自动填充</span></div>
                  <div class="flex items-center gap-2 rounded-[8px] border border-line-strong bg-panel px-2.5 py-2"><Sparkles :size="14" class="text-[#5279d9]" /><span class="text-[10px] font-semibold text-ink">发布进度</span></div>
                </div>
              </div>
            </div>
          </div>
        </RouterLink>
      </Transition>
    </div>

    <div class="mt-2 flex items-center justify-between" role="group" aria-label="产品展示控制">
      <div class="flex items-center gap-1">
        <button
          v-for="(slide, index) in featuredSlides"
          :key="slide.kind"
          type="button"
          :aria-label="`查看${slide.product.name}`"
          :aria-pressed="index === currentIndex"
          class="grid h-9 w-8 cursor-pointer place-items-center rounded focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
          @click="selectSlide(index, $event)"
        ><span class="h-[3px] w-6 rounded-full transition-colors duration-200" :class="index === currentIndex ? 'bg-primary' : 'bg-line-strong'" /></button>
      </div>
      <button type="button" :aria-label="playing ? '暂停自动轮播' : '开始自动轮播'" class="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-line-strong bg-panel text-muted hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" @click="playing = !playing">
        <Pause v-if="playing" :size="13" fill="currentColor" />
        <Play v-else :size="13" fill="currentColor" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.feature-pop-enter-active {
  transition: opacity 340ms cubic-bezier(0.23, 1, 0.32, 1), transform 340ms cubic-bezier(0.23, 1, 0.32, 1);
}
.feature-pop-leave-active {
  transition: opacity 220ms cubic-bezier(0.23, 1, 0.32, 1), transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
.feature-pop-enter-from,
.feature-pop-leave-to {
  opacity: 0;
  transform: scale(0.985);
}
@media (prefers-reduced-motion: reduce) {
  .feature-pop-enter-active,
  .feature-pop-leave-active {
    transition: none;
  }
  .feature-pop-enter-from,
  .feature-pop-leave-to {
    transform: none;
  }
}
</style>
