<script setup lang="ts">
import { ArrowUpRight, Pause, Play } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { products } from "../data/products";
import ProductVisual from "./ProductVisual.vue";

const stageRef = ref<HTMLElement | null>(null);
const currentIndex = ref(0);
const currentProduct = computed(() => products[currentIndex.value]!);
const playing = ref(false);
const hovered = ref(false);
const keyboardFocus = ref(false);
const visible = ref(true);
const animateChange = ref(true);

let timer: number | undefined;
let motionQuery: MediaQueryList | undefined;

function scheduleNext() {
  window.clearTimeout(timer);
  if (!playing.value || hovered.value || keyboardFocus.value || !visible.value) return;
  timer = window.setTimeout(() => {
    animateChange.value = true;
    currentIndex.value = (currentIndex.value + 1) % products.length;
    scheduleNext();
  }, 5500);
}

function selectProduct(index: number, event?: MouseEvent) {
  if (index === currentIndex.value) return;
  // Keyboard selection is instant (0ms); pointer clicks get crisp overlapping 170ms fade.
  animateChange.value = !event || event.detail !== 0;
  currentIndex.value = index;
  scheduleNext();
}

function togglePlay() {
  playing.value = !playing.value;
}

function onPointerEnter(event: PointerEvent) {
  if (event.pointerType === "mouse") hovered.value = true;
}

function onPointerLeave() {
  hovered.value = false;
}

function onFocusIn(event: FocusEvent) {
  keyboardFocus.value = event.target instanceof HTMLElement && event.target.matches(":focus-visible");
}

function onFocusOut(event: FocusEvent) {
  if (!stageRef.value?.contains(event.relatedTarget as Node | null)) keyboardFocus.value = false;
}

function onVisibilityChange() {
  visible.value = !document.hidden;
}

function onMotionChange(event: MediaQueryListEvent) {
  if (event.matches) playing.value = false;
}

watch([playing, hovered, keyboardFocus, visible], scheduleNext);

onMounted(() => {
  visible.value = !document.hidden;
  document.addEventListener("visibilitychange", onVisibilityChange);
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  motionQuery.addEventListener("change", onMotionChange);
});

onBeforeUnmount(() => {
  window.clearTimeout(timer);
  document.removeEventListener("visibilitychange", onVisibilityChange);
  motionQuery?.removeEventListener("change", onMotionChange);
});

const matrixTracks = [
  { index: 0, label: "项目管理", title: "PM-Book", detail: "合同 · 需求 · 会议 · 工时" },
  { index: 1, label: "效率工具", title: "QuickLook Fast", detail: "空格即看 · 全平台离线" },
  { index: 2, label: "专注复盘", title: "Eyes-on-me", detail: "Rust 采集 · 实时监控墙" },
  { index: 3, label: "生态工具", title: "PubFlow · ChatInsight · ClipCascade · 秦王扫六合", detail: "自动发布 · 群聊日报 · 加密同步 · 知识库" },
];
</script>

<template>
  <div
    ref="stageRef"
    role="region"
    aria-roledescription="产品预览切换"
    aria-label="产品界面预览"
    class="mx-auto w-full max-w-[1000px]"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <!-- Centered AwAUI-style glass switcher bar -->
    <div class="mb-4 flex flex-wrap items-center justify-center gap-2.5">
      <div
        class="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[var(--stage-line-2)] bg-[var(--stage-glass)] p-1 shadow-sm-app backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="选择预览产品"
      >
        <button
          v-for="(item, index) in products"
          :key="item.slug"
          type="button"
          role="tab"
          :aria-selected="index === currentIndex"
          class="pressable shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent sm:text-[13px]"
          :class="
            index === currentIndex
              ? 'bg-[var(--stage-ink-1)] text-[var(--stage-bg)] shadow-sm-app'
              : 'text-[var(--stage-ink-2)] hover:bg-[var(--stage-surface-tint)]/60 hover:text-[var(--stage-ink-1)]'
          "
          @click="selectProduct(index, $event)"
        >
          {{ item.name }}
        </button>
      </div>

      <span class="hidden font-mono text-xs text-[var(--stage-ink-3)] tabular-nums sm:inline">
        {{ currentProduct.version }}
      </span>

      <button
        type="button"
        class="pressable inline-grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--stage-line-2)] bg-[var(--stage-glass)] text-[var(--stage-ink-2)] backdrop-blur-xl hover:text-[var(--stage-ink-1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        :aria-label="playing ? '暂停自动轮播' : '开启自动轮播'"
        :title="playing ? '暂停自动轮播' : '开启自动轮播'"
        @click="togglePlay"
      >
        <Pause v-if="playing" :size="13" />
        <Play v-else :size="13" />
      </button>
    </div>

    <!-- Elevated Showcase Window — overlapping crossfade (zero blank-gap flicker) -->
    <div class="rounded-[18px] border border-[var(--stage-line-2)] bg-[var(--stage-surface-solid)]/92 p-2 shadow-lg-app backdrop-blur-md sm:p-2.5">
      <div class="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
        <Transition name="stage-crossfade" :css="animateChange">
          <RouterLink
            :key="currentProduct.slug"
            :to="`/products/${currentProduct.slug}`"
            class="absolute inset-0 block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ProductVisual :type="currentProduct.slug" />
          </RouterLink>
        </Transition>
      </div>
    </div>

    <!-- AwAUI-style 4-Column Glowing-Dot Matrix Track right below the window -->
    <div class="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      <button
        v-for="track in matrixTracks"
        :key="track.title"
        type="button"
        class="cosmic-matrix-item cursor-pointer text-left"
        :data-active="currentIndex === track.index || (track.index === 3 && currentIndex >= 3)"
        @click="selectProduct(track.index, $event)"
      >
        <span class="flex items-center justify-between text-xs font-medium text-[var(--stage-ink-2)]">
          <span>{{ track.label }}</span>
          <ArrowUpRight :size="14" class="opacity-65" />
        </span>
        <strong class="text-sm font-semibold text-[var(--stage-ink-1)] sm:text-base">{{ track.title }}</strong>
        <span class="text-xs text-[var(--stage-ink-3)]">{{ track.detail }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.stage-crossfade-enter-active,
.stage-crossfade-leave-active {
  transition:
    opacity 170ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 170ms cubic-bezier(0.23, 1, 0.32, 1);
}

.stage-crossfade-enter-from {
  opacity: 0;
  transform: scale(0.992);
}

.stage-crossfade-leave-to {
  opacity: 0;
  transform: scale(1.006);
}

@media (prefers-reduced-motion: reduce) {
  .stage-crossfade-enter-active,
  .stage-crossfade-leave-active {
    transition: none;
  }
  .stage-crossfade-enter-from,
  .stage-crossfade-leave-to {
    transform: none;
  }
}
</style>
