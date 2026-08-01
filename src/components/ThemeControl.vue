<script setup lang="ts">
import { Check, Moon, Palette, Sun } from "lucide-vue-next";
import { onBeforeUnmount, ref } from "vue";
import { useTheme } from "../composables/useTheme";

const { mode, themeKey, presets, toggleMode, selectTheme } = useTheme();
const isOpen = ref(false);
const isHolding = ref(false);
const didLongPress = ref(false);
const startPoint = ref({ x: 0, y: 0 });
let holdTimer: number | undefined;

function clearHold() {
  window.clearTimeout(holdTimer);
  isHolding.value = false;
}

function startHold(event: PointerEvent) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  startPoint.value = { x: event.clientX, y: event.clientY };
  didLongPress.value = false;
  isHolding.value = true;
  holdTimer = window.setTimeout(() => {
    didLongPress.value = true;
    isHolding.value = false;
    isOpen.value = true;
    navigator.vibrate?.(16);
  }, 520);
}

function trackHold(event: PointerEvent) {
  const moved = Math.hypot(event.clientX - startPoint.value.x, event.clientY - startPoint.value.y);
  if (moved > 10) clearHold();
}

function endHold() {
  clearHold();
}

function handleClick() {
  if (didLongPress.value) {
    didLongPress.value = false;
    return;
  }
  toggleMode();
}

function openMenu(event: MouseEvent) {
  event.preventDefault();
  clearHold();
  isOpen.value = true;
}

function chooseTheme(key: string) {
  selectTheme(key);
  isOpen.value = false;
}

onBeforeUnmount(clearHold);
</script>

<template>
  <div class="relative">
    <button
      type="button"
      class="pressable relative grid h-[38px] min-w-[112px] cursor-pointer touch-manipulation grid-cols-[28px_auto] items-center border border-line-strong bg-panel py-[3px] pr-[9px] pl-1 text-left select-none hover:border-primary max-[800px]:w-[38px] max-[800px]:min-w-[38px] max-[800px]:grid-cols-[28px] max-[800px]:pr-1"
      :class="{ 'is-holding': isHolding }"
      :aria-label="mode === 'dark' ? '切换到浅色，长按选择主题' : '切换到深色，长按选择主题'"
      :aria-expanded="isOpen"
      @pointerdown="startHold"
      @pointermove="trackHold"
      @pointerup="endHold"
      @pointercancel="clearHold"
      @pointerleave="endHold"
      @contextmenu="openMenu"
      @click="handleClick"
    >
      <span class="grid h-7 w-7 place-items-center bg-accent-soft text-primary">
        <Moon v-if="mode === 'light'" :size="17" />
        <Sun v-else :size="17" />
      </span>
      <span class="grid pl-[7px] max-[800px]:hidden">
        <strong class="font-mono text-[9px] leading-[1.15] tracking-[0.09em]">{{ mode === "light" ? "LIGHT" : "DARK" }}</strong>
        <small class="text-[9px] leading-[1.35] text-muted">长按换色</small>
      </span>
      <svg
        class="hold-progress pointer-events-none absolute -top-0.5 -left-0.5 h-[42px] w-[42px] -rotate-90"
        viewBox="0 0 40 40"
        aria-hidden="true"
      >
        <circle class="fill-none stroke-primary stroke-2 [stroke-dasharray:1] [stroke-dashoffset:1]" cx="20" cy="20" r="18" pathLength="1" />
      </svg>
    </button>

    <Transition name="popover">
      <div
        v-if="isOpen"
        class="absolute top-[calc(100%+12px)] right-0 z-[71] w-[min(340px,calc(100vw-28px))] origin-top-right border border-line-strong bg-panel p-3.5 shadow-app"
        role="dialog"
        aria-label="选择网站主题"
      >
        <div class="flex items-center justify-between">
          <span class="inline-flex items-center gap-[7px] text-[13px] font-[750]"><Palette :size="15" /> 网站主题</span>
          <button
            type="button"
            class="grid h-7 w-7 cursor-pointer place-items-center border border-line bg-transparent text-lg text-muted"
            aria-label="关闭主题菜单"
            @click="isOpen = false"
          >×</button>
        </div>
        <p class="mt-2 mb-3 text-[11px] leading-[1.6] text-muted">点按切换明暗，长按选择整套配色。</p>

        <div class="grid gap-[7px]">
          <button
            v-for="preset in presets"
            :key="preset.key"
            type="button"
            class="pressable grid cursor-pointer grid-cols-[54px_1fr_20px] items-center gap-2.5 border p-2 text-left hover:border-primary"
            :class="themeKey === preset.key
              ? 'border-[color-mix(in_srgb,var(--app-primary)_68%,var(--app-border))] bg-accent-soft'
              : 'border-line bg-bg'"
            @click="chooseTheme(preset.key)"
          >
            <span class="grid grid-cols-2 gap-0.5">
              <i
                v-for="color in preset.swatches"
                :key="color"
                class="block h-4 border border-[rgba(127,127,127,0.14)]"
                :style="{ background: color }"
              />
            </span>
            <span class="grid gap-0.5">
              <strong class="text-xs">{{ preset.label }}</strong>
              <small class="text-[10px] text-muted">{{ preset.description }}</small>
            </span>
            <span class="grid place-items-center text-primary"><Check v-if="themeKey === preset.key" :size="14" /></span>
          </button>
        </div>
      </div>
    </Transition>

    <button
      v-if="isOpen"
      type="button"
      class="fixed inset-0 z-[70] cursor-default border-0 bg-transparent"
      aria-label="关闭主题菜单"
      @click="isOpen = false"
    />
  </div>
</template>
