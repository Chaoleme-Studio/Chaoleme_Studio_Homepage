<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, CheckCircle2, Github, LockKeyhole, ShieldCheck } from "lucide-vue-next";
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window { turnstile?: Turnstile }
}

const route = useRoute();
const widget = ref<HTMLElement | null>(null);
const token = ref("");
const enabled = ref(false);
const loading = ref(true);
const submitting = ref(false);
const error = ref("");
const result = typeof route.query.result === "string" ? route.query.result : "";
const completed = ["sent", "pending", "already_member"].includes(result);
const resultTitles: Record<string, string> = {
  sent: "邀请已发送",
  pending: "你有一条待接受的邀请",
  already_member: "你已经加入体验组织",
};
let widgetId: string | undefined;
let disposed = false;

const messages: Record<string, string> = {
  sent: "邀请已发送。请前往 GitHub 查看组织邀请并接受，接受后即可访问 ChatInsight。",
  pending: "你的 GitHub 账号已有待接受的组织邀请，请前往 GitHub 查看并接受。",
  already_member: "当前登录的 GitHub 账号已经是组织成员，不需要再次发送邀请。",
  limit: "今日邀请名额已用完，或者此账号近期已经申请过。请稍后再试，并先检查 GitHub 通知。",
  failed: "暂时无法确认邀请是否发送成功。请先检查 GitHub 通知，或联系 chaoleme@qq.com。",
  invalid_session: "登录过程已过期或中断，请重新验证并申请。",
  cancelled: "GitHub 登录已取消，你可以重新申请。",
  rate_limited: "操作太频繁，请稍等片刻后重试。",
  unavailable: "邀请服务暂时不可用，请稍后再试。",
};

function resetVerification() {
  token.value = "";
  if (widgetId && window.turnstile) window.turnstile.reset(widgetId);
}

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Turnstile failed to load"));
    document.head.appendChild(script);
  });
}

onMounted(async () => {
  if (result) window.history.replaceState(window.history.state, "", "/join");
  if (completed) {
    loading.value = false;
    return;
  }
  try {
    const response = await fetch("/api/config", { cache: "no-store" });
    if (!response.ok) throw new Error("Config unavailable");
    const config = await response.json() as { enabled?: boolean; siteKey?: string };
    if (!config.enabled || !config.siteKey) throw new Error("Invitations disabled");
    enabled.value = true;
    await nextTick();
    await loadTurnstile();
    if (disposed || !widget.value || !window.turnstile) return;
    widgetId = window.turnstile.render(widget.value, {
      sitekey: config.siteKey,
      action: "join",
      theme: "auto",
      callback: (value: string) => { token.value = value; error.value = ""; },
      "expired-callback": () => { token.value = ""; },
      "error-callback": () => { token.value = ""; error.value = "安全验证加载失败，请刷新页面重试。"; },
    });
  } catch {
    enabled.value = false;
    error.value = "本轮体验申请已暂停，请发送邮件至 chaoleme@qq.com 预约下期体验。";
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  disposed = true;
  if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
});

async function join() {
  if (!token.value || submitting.value) return;
  submitting.value = true;
  error.value = "";
  try {
    const response = await fetch("/api/auth/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.value }),
    });
    const data = await response.json() as { url?: string; error?: string };
    if (!response.ok || !data.url) {
      error.value = data.error === "rate_limited" ? messages.rate_limited : "验证未通过，请重新验证后再试。";
      resetVerification();
      return;
    }
    const destination = new URL(data.url);
    if (destination.origin !== "https://github.com" || destination.pathname !== "/login/oauth/authorize") {
      throw new Error("Invalid authorization URL");
    }
    window.location.assign(destination.toString());
  } catch {
    error.value = "连接失败，请检查网络后重试。";
    resetVerification();
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="relative overflow-hidden bg-bg py-12 max-[800px]:py-8">
    <div class="page-container">
      <RouterLink class="pressable inline-flex items-center gap-2 text-[11px] text-muted hover:text-ink" to="/products/chatinsight">
        <ArrowLeft :size="15" /> 返回 ChatInsight
      </RouterLink>

      <div class="grid min-h-[620px] grid-cols-[minmax(0,1fr)_minmax(340px,.8fr)] items-center gap-[9vw] py-14 max-[800px]:grid-cols-1 max-[800px]:gap-10 max-[800px]:py-12">
        <div class="max-w-[650px]">
          <span class="mono-label text-[#36a65b]">CHATINSIGHT / EARLY ACCESS</span>
          <h1 class="mt-6 text-[clamp(48px,6.5vw,86px)] font-[690] leading-[1.05] tracking-[-.07em]">加入体验，<br />让群聊值得回看。</h1>
          <p class="mt-7 max-w-[520px] text-[15px] leading-[1.95] text-muted">使用 GitHub 登录，申请加入 ChatInsight 的体验组织。接受组织邀请后，就可以访问项目仓库。</p>
          <div class="mt-10 grid gap-4 border-t border-line pt-7 text-[13px] text-muted">
            <p class="flex items-start gap-3"><ShieldCheck :size="17" class="mt-0.5 shrink-0 text-[#36a65b]" /> 邀请只会发送给当前登录的 GitHub 账号。</p>
            <p class="flex items-start gap-3"><LockKeyhole :size="17" class="mt-0.5 shrink-0 text-[#36a65b]" /> GitHub 会说明授权内容；我们不会获取你的密码。</p>
          </div>
        </div>

        <div class="border border-line-strong bg-panel p-8 shadow-app max-[520px]:p-6">
          <div class="flex items-center justify-between border-b border-line pb-6">
            <span class="font-mono text-[9px] font-bold tracking-[.13em] text-[#36a65b]">JOIN THE COMMUNITY</span>
            <Github :size="21" />
          </div>
          <h2 class="mt-8 text-[28px] font-[680] tracking-[-.04em]">申请体验</h2>
          <p class="mt-3 text-[13px] leading-[1.8] text-muted">完成安全验证后，登录 GitHub 即可自动申请邀请。</p>

          <div v-if="messages[result]" class="mt-6 border p-5 text-[13px] leading-[1.8]" :class="completed ? 'border-[#36a65b] bg-[rgba(54,166,91,.08)] text-ink' : 'border-line-strong text-muted'" role="status">
            <CheckCircle2 v-if="completed" :size="21" class="mb-3 text-[#36a65b]" />
            <h3 v-if="resultTitles[result]" class="mb-2 text-[16px] font-bold">{{ resultTitles[result] }}</h3>
            <p>{{ messages[result] }}</p>
            <a v-if="result === 'sent' || result === 'pending'" class="mt-3 inline-flex items-center gap-1 font-bold text-[#278a49] underline" href="https://github.com/orgs/XiangJieJiuJie/invitation" target="_blank" rel="noopener noreferrer">查看 GitHub 邀请 <ArrowUpRight :size="13" /></a>
            <a v-if="result === 'already_member'" class="mt-3 inline-flex items-center gap-1 font-bold text-[#278a49] underline" href="https://github.com/XiangJieJiuJie/ChatInsight" target="_blank" rel="noopener noreferrer">直接访问 ChatInsight 仓库 <ArrowUpRight :size="13" /></a>
            <p v-if="result === 'already_member'" class="mt-3 text-[12px] text-muted">如果要为其他人申请，请使用对方的 GitHub 账号打开此页面。</p>
          </div>

          <template v-if="!completed">
            <div v-if="enabled" ref="widget" class="mt-7 min-h-[65px]" />
            <p v-if="loading" class="mt-7 text-[12px] text-muted">正在加载安全验证…</p>
            <p v-if="error" class="mt-5 text-[12px] leading-[1.8] text-muted" role="alert">{{ error }}</p>
            <p v-else-if="enabled && !token && !loading" class="mt-2 text-[12px] leading-[1.7] text-muted" aria-live="polite">请先完成上方安全验证，验证通过后才能点击下方按钮。</p>
            <button
              type="button"
              class="pressable mt-6 inline-flex min-h-[50px] w-full items-center justify-center gap-2 bg-[#36a65b] px-5 text-[13px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!enabled || !token || submitting"
              @click="join"
            ><Github :size="17" /> {{ submitting ? '正在跳转…' : '使用 GitHub 登录并申请' }} <ArrowUpRight :size="15" /></button>
          </template>
          <p class="mt-5 text-[11px] leading-[1.8] text-muted">邀请需要在 GitHub 确认后才会生效。为防止重复申请，我们会记录 GitHub 用户名、用户 ID 和申请时间。遇到问题可联系 <a class="underline" href="mailto:chaoleme@qq.com">chaoleme@qq.com</a>。</p>
        </div>
      </div>
    </div>
  </section>
</template>
