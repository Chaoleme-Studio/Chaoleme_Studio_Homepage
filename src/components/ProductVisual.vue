<script setup lang="ts">
import {
  Check,
  Clapperboard,
  Image as ImageIcon,
  MessageCircleMore,
  Scissors,
  Send,
  Type,
  Wand2,
} from "lucide-vue-next";

defineProps<{
  type: "chaoleme" | "pubflow" | "quicklook-fast" | "chatinsight";
  compact?: boolean;
}>();

const windowBar = "flex h-[38px] items-center gap-1.5 border-b border-line px-[13px]";
const windowDot = "h-[7px] w-[7px] rounded-full bg-line-strong";
const windowTag = "ml-auto font-mono text-[7px] tracking-[.12em] text-muted";
const toolSlot = "grid h-[30px] place-items-center border border-transparent text-muted";
const handle = "absolute h-1.5 w-1.5 border border-(--tone) bg-panel";
const clipVideo = "h-full rounded-[2px] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--tone)_82%,#fff),var(--tone))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--tone)_55%,transparent)]";
const tabItem = "border border-line bg-bg px-3 py-1.5 text-[11px] font-[650] text-muted";
const platformCell = "flex min-w-0 items-center gap-2 border border-line bg-bg p-2.5 max-[520px]:flex-col max-[520px]:items-start max-[520px]:p-[7px]";
const platformMark = "grid h-[29px] w-[29px] shrink-0 place-items-center text-[11px] text-white";
const platformText = "overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-muted";
const bubble = "flex w-max max-w-[80%] items-center gap-2 bg-elevated px-3 py-2.5 text-[10px] max-[520px]:max-w-[95%] max-[520px]:p-2 max-[520px]:text-[8px]";
const chartBar = "flex-1 bg-[#55be6f] opacity-75";
</script>

<template>
  <div
    class="relative min-h-[440px] w-[min(100%,760px)] overflow-hidden border border-line-strong bg-[color-mix(in_srgb,var(--app-panel)_94%,transparent)] shadow-[0_35px_80px_color-mix(in_srgb,var(--tone,var(--app-primary))_11%,rgba(0,0,0,.08))] [transform:perspective(1200px)_rotateX(1.4deg)_rotateY(-2deg)] max-[800px]:min-h-[360px] max-[800px]:transform-none max-[520px]:min-h-[330px]"
    aria-hidden="true"
  >
    <template v-if="type === 'chaoleme'">
      <div :class="windowBar">
        <span :class="windowDot" /><span :class="windowDot" /><span :class="windowDot" />
        <small :class="windowTag">CREATION WORKBENCH</small>
      </div>
      <div class="grid min-h-[402px] grid-rows-[minmax(0,1fr)_auto_auto] gap-3.5 p-5 max-[800px]:min-h-[340px] max-[800px]:gap-2.5 max-[800px]:p-3.5">
        <div class="grid min-h-[200px] grid-cols-[46px_minmax(0,1fr)] gap-3 max-[800px]:min-h-[150px]">
          <div class="flex flex-col gap-2 border border-line bg-panel p-2">
            <i :class="[toolSlot, 'border-[color-mix(in_srgb,var(--tone)_40%,var(--app-border))] bg-(--tone-soft) text-(--tone)']"><Clapperboard :size="15" /></i>
            <i :class="toolSlot"><ImageIcon :size="15" /></i>
            <i :class="toolSlot"><Type :size="15" /></i>
            <i :class="toolSlot"><Wand2 :size="15" /></i>
          </div>
          <div class="relative grid place-items-center overflow-hidden border border-line [background:radial-gradient(circle_at_50%_42%,var(--tone-soft),transparent_62%),repeating-linear-gradient(45deg,color-mix(in_srgb,var(--app-border)_55%,transparent)_0_1px,transparent_1px_12px),var(--app-bg)]">
            <div class="relative grid aspect-video w-[60%] place-items-center border border-(--tone) bg-[color-mix(in_srgb,var(--tone)_9%,var(--app-panel))] shadow-[0_18px_40px_color-mix(in_srgb,var(--tone)_16%,transparent)] max-[800px]:w-[74%]">
              <span class="font-mono text-[11px] font-bold tracking-[.06em] text-(--tone)">16:9</span>
              <div>
                <i :class="[handle, '-top-[3px] -left-[3px]']" />
                <i :class="[handle, '-top-[3px] -right-[3px]']" />
                <i :class="[handle, '-bottom-[3px] -left-[3px]']" />
                <i :class="[handle, '-right-[3px] -bottom-[3px]']" />
              </div>
            </div>
            <div class="absolute top-3 right-3 inline-flex items-center gap-[5px] border border-line bg-panel px-2 py-[5px] text-[9px] font-bold text-(--tone)"><Scissors :size="11" /> 剪辑中</div>
          </div>
        </div>
        <div class="relative grid gap-1.5 border border-line bg-panel p-2.5">
          <div class="flex h-[26px] gap-1">
            <i :class="clipVideo" style="width: 36%" />
            <i :class="clipVideo" style="width: 24%" />
            <i class="h-full rounded-[2px] bg-[repeating-linear-gradient(90deg,var(--app-border)_0_4px,transparent_4px_8px)]" style="width: 12%" />
            <i :class="clipVideo" style="width: 22%" />
          </div>
          <div class="flex h-4 gap-1">
            <i class="h-full rounded-[2px] bg-[color-mix(in_srgb,var(--tone)_26%,var(--app-elevated))]" style="width: 58%" />
            <i class="h-full rounded-[2px] bg-[color-mix(in_srgb,var(--tone)_26%,var(--app-elevated))]" style="width: 30%" />
          </div>
          <div class="absolute top-1.5 bottom-1.5 left-[42%] w-px bg-ink before:absolute before:-top-px before:-left-[3px] before:h-[7px] before:w-[7px] before:bg-ink before:content-[''] before:[clip-path:polygon(0_0,100%_0,50%_100%)]" />
        </div>
        <div class="flex items-center gap-1.5">
          <span :class="[tabItem, 'border-[color-mix(in_srgb,var(--tone)_45%,var(--app-border))] bg-(--tone-soft) text-(--tone)']">网页</span>
          <span :class="tabItem">桌面</span>
          <span :class="tabItem">插件</span>
          <small class="ml-auto font-mono text-[7px] tracking-[.1em] text-muted">ONE SOURCE · THREE ENDS</small>
        </div>
      </div>
    </template>

    <template v-else-if="type === 'pubflow'">
      <div :class="windowBar">
        <span :class="windowDot" /><span :class="windowDot" /><span :class="windowDot" />
        <small :class="windowTag">CONTENT PIPELINE</small>
      </div>
      <div class="p-9 max-[800px]:p-[22px] max-[520px]:p-[15px]">
        <div class="grid grid-cols-[58px_1fr_auto] items-center gap-[13px] border border-line bg-panel p-3 max-[520px]:grid-cols-[48px_1fr_auto]">
          <div class="relative grid h-[68px] place-items-center overflow-hidden bg-[linear-gradient(145deg,#ffb344,#f14668)] text-[10px] font-extrabold text-white max-[520px]:h-14">
            <span>9:16</span>
            <i class="absolute -right-2.5 -bottom-4 h-[58px] w-[58px] rounded-full border-[10px] border-white/30" />
          </div>
          <div class="grid min-w-0 gap-1.5">
            <strong class="overflow-hidden text-xs text-ellipsis whitespace-nowrap">product_story.mp4</strong>
            <small class="font-mono text-[8px] text-muted">1080 × 1920 · 00:42</small>
          </div>
          <Check :size="14" class="rounded-full bg-[rgba(85,190,111,.14)] p-[3px] text-[#36a65b]" />
        </div>
        <div class="relative mx-[50px] flex h-[72px] items-center justify-between before:absolute before:right-0 before:left-0 before:h-px before:bg-[linear-gradient(90deg,var(--tone,var(--app-primary)),var(--app-border-strong))] before:content-[''] max-[800px]:mx-8 max-[800px]:h-[52px]">
          <i class="relative z-[1] h-2 w-2 rounded-full border-2 border-panel bg-(--tone) shadow-[0_0_0_1px_var(--tone)]" />
          <i class="relative z-[1] h-2 w-2 rounded-full border-2 border-panel bg-(--tone) shadow-[0_0_0_1px_var(--tone)]" />
          <i class="relative z-[1] h-2 w-2 rounded-full border-2 border-panel bg-(--tone) shadow-[0_0_0_1px_var(--tone)]" />
          <i class="relative z-[1] h-2 w-2 rounded-full border-2 border-panel bg-(--tone) shadow-[0_0_0_1px_var(--tone)]" />
        </div>
        <div class="grid grid-cols-3 gap-[9px] max-[520px]:gap-[5px]">
          <div :class="platformCell"><b :class="[platformMark, 'bg-[#111]']">抖</b><span :class="platformText">已就绪</span></div>
          <div :class="platformCell"><b :class="[platformMark, 'bg-[#f14668]']">红</b><span :class="platformText">已就绪</span></div>
          <div :class="platformCell"><b :class="[platformMark, 'bg-[#4876ff]']">视</b><span :class="platformText">检查中</span></div>
        </div>
        <div class="relative mt-6 flex min-h-[42px] w-full items-center justify-center gap-2 overflow-hidden bg-[#111] text-[11px] font-bold text-white">
          <Send :size="14" /> 发布到 3 个平台
          <i class="absolute top-0 bottom-0 left-0 w-[36%] bg-(--tone,var(--app-primary)) opacity-[.24]" />
        </div>
      </div>
    </template>

    <template v-else-if="type === 'quicklook-fast'">
      <div :class="windowBar">
        <span :class="windowDot" /><span :class="windowDot" /><span :class="windowDot" />
        <small :class="windowTag">QUICK FILE PREVIEW / LOCAL FIRST</small>
      </div>
      <div class="grid min-h-[402px] content-center gap-4 bg-[radial-gradient(circle_at_75%_20%,var(--tone-soft),transparent_55%)] p-6 max-[800px]:min-h-[320px] max-[520px]:p-3.5">
        <img
          class="block w-full rounded-lg border border-line-strong shadow-[0_20px_45px_rgba(20,20,30,.15)]"
          src="/images/quicklook-preview.png"
          alt=""
          width="2160"
          height="1520"
          loading="lazy"
        />
        <div class="flex items-center justify-between gap-3 font-mono text-[8px] tracking-[.08em] text-muted">
          <span>FILE PREVIEW / DESKTOP</span><span>SPACE TO PREVIEW</span>
        </div>
      </div>
    </template>

    <template v-else>
      <div :class="windowBar">
        <span :class="windowDot" /><span :class="windowDot" /><span :class="windowDot" />
        <small :class="windowTag">GROUP CHAT REPORT</small>
      </div>
      <div class="p-[30px] pt-[18px] max-[800px]:p-5 max-[520px]:p-3.5">
        <div class="grid min-h-[54px] grid-cols-[1fr_auto] items-center border-b border-line">
          <div class="grid gap-1">
            <span class="font-mono text-[7px] tracking-[.08em] text-muted">群聊日报 / 产品交流群</span>
            <small class="font-mono text-[7px] tracking-[.08em] text-muted">本地解析 · 今日新消息</small>
          </div>
          <strong class="text-[27px] text-[#36a65b]">1,286</strong>
        </div>
        <div class="flex min-h-[130px] flex-col justify-center gap-3 border-b border-line">
          <div :class="bubble"><i class="h-[17px] w-[17px] shrink-0 rounded-full bg-[linear-gradient(135deg,#4876ff,#a78bfa)]" />新版本的导出快多了</div>
          <div :class="[bubble, 'self-end bg-[rgba(85,190,111,.16)]']">选题模板求分享 <i class="h-[17px] w-[17px] shrink-0 rounded-full bg-[linear-gradient(135deg,#55be6f,#ffd975)]" /></div>
          <div :class="bubble"><i class="h-[17px] w-[17px] shrink-0 rounded-full bg-[linear-gradient(135deg,#4876ff,#a78bfa)]" />晚上八点开个会？</div>
        </div>
        <div class="mt-5 grid grid-cols-2 gap-2.5 max-[520px]:gap-1.5">
          <div class="relative min-h-[132px] overflow-hidden border border-line bg-bg p-3.5 max-[800px]:min-h-[110px] max-[520px]:p-2.5">
            <span class="block text-[8px] text-muted">活跃时段</span>
            <strong class="mt-[11px] inline-block text-[38px] leading-none">21<small class="text-[8px] text-muted">:00</small></strong>
            <div class="absolute right-3 bottom-[13px] left-3 flex h-[34px] items-end gap-[5px]">
              <i :class="chartBar" style="height: 25%" /><i :class="chartBar" style="height: 52%" /><i :class="chartBar" style="height: 35%" /><i :class="chartBar" style="height: 78%" /><i :class="chartBar" style="height: 62%" /><i :class="chartBar" style="height: 90%" /><i :class="chartBar" style="height: 72%" />
            </div>
          </div>
          <div class="relative min-h-[132px] overflow-hidden border border-line bg-bg p-3.5 max-[800px]:min-h-[110px] max-[520px]:p-2.5">
            <span class="block text-[8px] text-muted">今日话题</span>
            <div class="mt-[15px] flex flex-wrap gap-[5px]">
              <i class="bg-[rgba(85,190,111,.13)] px-[7px] py-[5px] text-[8px] not-italic">发布</i>
              <i class="bg-[rgba(85,190,111,.13)] px-[7px] py-[5px] text-[8px] not-italic">剪辑</i>
              <i class="bg-[rgba(85,190,111,.13)] px-[7px] py-[5px] text-[8px] not-italic">选题</i>
            </div>
            <small class="absolute right-[13px] bottom-3.5 left-[13px] flex items-center gap-[5px] text-[8px] text-muted"><MessageCircleMore :size="12" /> 套皮肤 · 一键导出</small>
          </div>
        </div>
      </div>
    </template>

    <div class="absolute top-[38px] right-0 left-0 z-[4] h-px animate-[scanline_5.8s_linear_infinite] bg-[linear-gradient(90deg,transparent,var(--tone,var(--app-primary)),transparent)] opacity-35 max-[800px]:hidden" />
  </div>
</template>
