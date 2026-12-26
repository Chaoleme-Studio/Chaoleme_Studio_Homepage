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
  interface Window {
    turnstile?: Turnstile;
  }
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
    const config = (await response.json()) as { enabled?: boolean; siteKey?: string };
    if (!config.enabled || !config.siteKey) throw new Error("Invitations disabled");
    enabled.value = true;
    await nextTick();
    await loadTurnstile();
    if (disposed || !widget.value || !window.turnstile) return;
    widgetId = window.turnstile.render(widget.value, {
      sitekey: config.siteKey,
      action: "join",
      theme: "auto",
      callback: (value: string) => {
        token.value = value;
        error.value = "";
      },
      "expired-callback": () => {
        token.value = "";
      },
      "error-callback": () => {
        token.value = "";
        error.value = "安全验证加载失败，请刷新页面重试。";
      },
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
    const data = (await response.json()) as { url?: string; error?: string };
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
  <section class="bg-bg py-12 sm:py-16">
    <div class="page-container">
      <RouterLink
        class="pressable inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-surface-soft hover:text-ink"
        to="/products/chatinsight"
      >
        <ArrowLeft :size="14" /> 返回 ChatInsight
      </RouterLink>

      <div class="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.85fr)] lg:gap-14">
        <div>
          <span class="kicker">ChatInsight / Early Access</span>
          <h1 class="mt-4 text-[clamp(32px,4.6vw,52px)] font-bold tracking-[-0.03em] leading-[1.12] text-ink">
            加入内测体验，<br />让群聊值得回看。
          </h1>
          <p class="mt-5 max-w-[500px] text-sm leading-[1.85] text-ink-secondary">
            使用 GitHub 登录申请加入 ChatInsight 体验组织，接受组织邀请后即可访问项目仓库与最新版本。
          </p>
          <div class="mt-8 grid gap-3.5 border-t border-line pt-6 text-sm text-ink-secondary">
            <p class="flex items-start gap-2.5">
              <ShieldCheck :size="18" class="mt-0.5 shrink-0 text-accent" />
              邀请只会发送给当前登录的 GitHub 账号。
            </p>
            <p class="flex items-start gap-2.5">
              <LockKeyhole :size="18" class="mt-0.5 shrink-0 text-accent" />
              GitHub 会清楚说明授权范围；我们不会获取你的密码。
            </p>
          </div>
        </div>

        <div class="rounded-2xl border border-line bg-surface p-6 shadow-md-app sm:p-8">
          <div class="flex items-center justify-between border-b border-line pb-5">
            <span class="kicker">Join Community</span>
            <Github :size="20" class="text-ink-secondary" />
          </div>

          <h2 class="mt-6 text-2xl font-bold tracking-tight text-ink">申请体验</h2>
          <p class="mt-2 text-sm text-muted">完成安全验证后，登录 GitHub 即可自动发送组织邀请。</p>

          <div
            v-if="messages[result]"
            class="mt-6 rounded-xl border p-4 text-sm leading-relaxed"
            :class="
              completed
                ? 'border-accent-border bg-accent-soft text-ink'
                : 'border-line-strong bg-bg text-ink-secondary'
            "
            role="status"
          >
            <CheckCircle2 v-if="completed" :size="20" class="mb-2 text-accent" />
            <h3 v-if="resultTitles[result]" class="mb-1.5 text-base font-bold text-ink">
              {{ resultTitles[result] }}
            </h3>
            <p>{{ messages[result] }}</p>
            <a
              v-if="result === 'sent' || result === 'pending'"
              class="mt-3 inline-flex items-center gap-1 font-semibold text-accent underline"
              href="https://github.com/orgs/XiangJieJiuJie/invitation"
              target="_blank"
              rel="noopener noreferrer"
            >
              查看 GitHub 邀请 <ArrowUpRight :size="14" />
            </a>
            <a
              v-if="result === 'already_member'"
              class="mt-3 inline-flex items-center gap-1 font-semibold text-accent underline"
              href="https://github.com/XiangJieJiuJie/ChatInsight"
              target="_blank"
              rel="noopener noreferrer"
            >
              直接访问 ChatInsight 仓库 <ArrowUpRight :size="14" />
            </a>
          </div>

          <template v-if="!completed">
            <div v-if="enabled" ref="widget" class="mt-6 min-h-[65px]" />
            <p v-if="loading" class="mt-6 text-xs text-muted">正在加载安全验证…</p>
            <p v-if="error" class="mt-4 rounded-lg bg-surface-soft p-3 text-xs leading-relaxed text-ink-secondary" role="alert">
              {{ error }}
            </p>
            <p v-else-if="enabled && !token && !loading" class="mt-2 text-xs text-muted" aria-live="polite">
              请先完成上方安全验证，验证通过后才能点击下方按钮。
            </p>
            <button
              type="button"
              class="pressable mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!enabled || !token || submitting"
              @click="join"
            >
              <Github :size="17" />
              {{ submitting ? "正在跳转…" : "使用 GitHub 登录并申请" }}
              <ArrowUpRight :size="15" />
            </button>
          </template>

          <p class="mt-5 text-xs leading-relaxed text-muted">
            邀请需要在 GitHub 确认后才会生效。为防止重复申请，我们会记录 GitHub 用户名、用户 ID 和申请时间。遇到问题可联系
            <a class="text-accent underline" href="mailto:chaoleme@qq.com">chaoleme@qq.com</a>。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
