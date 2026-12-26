<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 36 });
</script>

<template>
  <svg
    class="block shrink-0 drop-shadow-[0_6px_14px_rgba(255,144,0,0.20)]"
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    role="img"
    aria-label="抄了么"
  >
    <rect x="1" y="1" width="62" height="62" rx="16" fill="#111111" stroke="rgba(255,255,255,.16)" />
    <path d="M13 43 28 18h12L25 43H13Zm20 0 8-14h11l-8 14H33Z" fill="#ff9200" />
    <circle cx="49" cy="15" r="5" fill="#ff9200" />
  </svg>
</template>
