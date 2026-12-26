<script setup lang="ts">
import { Moon, Sun } from "lucide-vue-next";
import { useTheme } from "../composables/useTheme";

const { mode, toggleMode } = useTheme();
</script>

<template>
  <button
    type="button"
    class="pressable inline-grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    :aria-label="mode === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
    :title="mode === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
    @click="toggleMode($event)"
  >
    <Sun v-if="mode === 'dark'" :size="16" />
    <Moon v-else :size="16" />
  </button>
</template>
