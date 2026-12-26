<script setup lang="ts">
import { Check, ClipboardCopy, Lock, MessageSquareText, Send, ShieldCheck, Smartphone, Sparkles } from "lucide-vue-next";
import { computed } from "vue";
import { findProduct, type ProductSlug } from "../data/products";

const props = withDefaults(
  defineProps<{
    type: ProductSlug;
    imageSrc?: string;
    compact?: boolean;
  }>(),
  { compact: false },
);

const product = computed(() => findProduct(props.type));
const activeImage = computed(() => props.imageSrc ?? product.value?.previewImage);
</script>

<template>
  <div
    class="flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm-app"
    aria-hidden="true"
  >
    <!-- Restrained window chrome -->
    <div class="flex h-9 shrink-0 items-center justify-between border-b border-line bg-surface-soft/70 px-3.5">
      <div class="flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span class="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span class="h-2.5 w-2.5 rounded-full bg-line-strong" />
      </div>
      <span class="font-mono text-xs font-medium text-muted">
        {{ product?.name ?? type }}
      </span>
      <span class="font-mono text-xs text-muted">{{ product?.version }}</span>
    </div>

    <!-- Real product screenshot when available -->
    <div v-if="activeImage" class="relative min-h-0 flex-1 overflow-hidden bg-surface-soft">
      <img
        :src="activeImage"
        alt=""
        class="block h-full w-full object-cover object-top"
        loading="lazy"
      />
    </div>

    <!-- PubFlow Pro clean dispatch mockup -->
    <div
      v-else-if="type === 'pubflow'"
      class="flex min-h-0 flex-1 flex-col justify-between gap-4 bg-bg p-5"
      :class="compact ? 'p-4' : 'p-6'"
    >
      <div class="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-sm-app">
        <div class="flex min-w-0 items-center gap-3">
          <div class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
            <Send :size="18" />
          </div>
          <div class="min-w-0">
            <div class="truncate text-sm font-semibold text-ink">product_launch_v2.mp4</div>
            <div class="mt-0.5 font-mono text-xs text-muted">1080×1920 · 00:48 · 3 个目标平台</div>
          </div>
        </div>
        <span class="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
          自动填充就绪
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2.5">
        <div class="rounded-xl border border-line bg-surface p-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-ink">抖音</span>
            <Check :size="14" class="text-success" />
          </div>
          <p class="mt-1.5 text-xs text-muted">标题与话题已填充</p>
        </div>
        <div class="rounded-xl border border-line bg-surface p-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-ink">小红书</span>
            <Check :size="14" class="text-success" />
          </div>
          <p class="mt-1.5 text-xs text-muted">封面与标签已校验</p>
        </div>
        <div class="rounded-xl border border-accent-border bg-accent-soft/50 p-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-accent">视频号</span>
            <span class="h-2 w-2 rounded-full bg-accent" />
          </div>
          <p class="mt-1.5 text-xs text-ink-secondary">等待确认发布</p>
        </div>
      </div>

      <div class="flex items-center justify-between rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs">
        <span class="font-medium text-ink-secondary">选择器规则 v2.0.1 · 远程热更新</span>
        <span class="font-mono font-semibold text-accent">READY</span>
      </div>
    </div>

    <!-- ChatInsight clean report mockup -->
    <div
      v-else-if="type === 'chatinsight'"
      class="flex min-h-0 flex-1 flex-col justify-between gap-4 bg-bg p-5"
      :class="compact ? 'p-4' : 'p-6'"
    >
      <div class="flex items-center justify-between border-b border-line pb-3">
        <div class="flex items-center gap-2.5">
          <div class="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
            <MessageSquareText :size="16" />
          </div>
          <div>
            <div class="text-sm font-semibold text-ink">产品研发交流群 · 今日日报</div>
            <div class="text-xs text-muted">本地解密完成 · 原始数据库未离机</div>
          </div>
        </div>
        <span class="rounded-full bg-success-soft px-2.5 py-1 font-mono text-xs font-semibold text-success">
          1,286 条
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2.5">
        <div class="rounded-xl border border-line bg-surface p-3">
          <div class="text-xs text-muted">核心话题</div>
          <div class="mt-1 text-sm font-semibold text-ink">v2.1 发布复盘</div>
          <div class="mt-1 text-xs text-muted">42 条讨论</div>
        </div>
        <div class="rounded-xl border border-line bg-surface p-3">
          <div class="text-xs text-muted">活跃峰值</div>
          <div class="mt-1 font-mono text-sm font-semibold text-accent tabular-nums">20:00 – 21:00</div>
          <div class="mt-1 text-xs text-muted">318 条消息</div>
        </div>
        <div class="rounded-xl border border-line bg-surface p-3">
          <div class="text-xs text-muted">导出皮肤</div>
          <div class="mt-1 text-sm font-semibold text-ink">极简报刊</div>
          <div class="mt-1 text-xs text-muted">HTML / PNG</div>
        </div>
      </div>

      <div class="flex items-center justify-between rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs">
        <span class="inline-flex items-center gap-1.5 text-ink-secondary">
          <Sparkles :size="14" class="text-accent" />
          自动提炼 6 个话题 · 3 条金句 · 成员称号
        </span>
        <span class="font-mono text-muted">LOCAL</span>
      </div>
    </div>

    <!-- ClipCascade_go clean E2EE sync mockup -->
    <div
      v-else
      class="flex min-h-0 flex-1 flex-col justify-between gap-4 bg-bg p-5"
      :class="compact ? 'p-4' : 'p-6'"
    >
      <div class="flex items-center justify-between rounded-xl border border-line bg-surface p-3.5">
        <div class="flex items-center gap-3">
          <div class="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent">
            <ShieldCheck :size="18" />
          </div>
          <div>
            <div class="text-sm font-semibold text-ink">端到端加密通道已连接</div>
            <div class="font-mono text-xs text-muted">AES-GCM · 3 台设备在线</div>
          </div>
        </div>
        <span class="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
          <Lock :size="12" /> E2EE
        </span>
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <div class="rounded-xl border border-line bg-surface p-3">
          <div class="flex items-center gap-2 text-xs font-semibold text-ink">
            <ClipboardCopy :size="14" class="text-accent" /> macOS Desktop
          </div>
          <p class="mt-1.5 truncate font-mono text-xs text-muted">复制了 screenshot_2241.png</p>
        </div>
        <div class="rounded-xl border border-accent-border bg-accent-soft/50 p-3">
          <div class="flex items-center gap-2 text-xs font-semibold text-accent">
            <Smartphone :size="14" /> Android / Web
          </div>
          <p class="mt-1.5 truncate text-xs text-ink-secondary">已同步至剪贴板 · 38ms</p>
        </div>
      </div>

      <div class="flex items-center justify-between rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs">
        <span class="text-ink-secondary">文字 · 截图 · 文件分层同步</span>
        <span class="font-mono text-muted">SELF-HOSTED</span>
      </div>
    </div>
  </div>
</template>
