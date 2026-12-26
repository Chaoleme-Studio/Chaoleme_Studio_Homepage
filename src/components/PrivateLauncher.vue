<script setup lang="ts">
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  decryptVault,
  encryptVault,
  isSafeHttpUrl,
  isValidBlobFormat,
  normalizeEntries,
  type VaultEntry,
} from "../lib/vaultCrypto";

const STORAGE_BLOB_KEY = "chaoleme_vault_blob_v1";
const isDev = import.meta.env.DEV;
const envBlob = (import.meta.env.VITE_VAULT_BLOB || "").trim();

const isOpen = ref(false);
const unlocked = ref(false);
const isTempDevSession = ref(false);
const activePassphrase = ref("");
const passphraseInput = ref("");
const confirmPassphrase = ref("");
const authError = ref("");
const busy = ref(false);

const entries = ref<VaultEntry[]>([]);
const devSeed = ref<VaultEntry[]>([]);
const devSeedLoaded = ref(false);

const query = ref("");
const selectedGroup = ref("全部");
const activeIndex = ref(0);
const copiedId = ref("");
const toastMessage = ref("");

// Inline add/edit form
const editorOpen = ref(false);
const editingId = ref<string | null>(null);
const formName = ref("");
const formUrl = ref("");
const formGroup = ref("产品后台");
const formNote = ref("");
const formError = ref("");

// Import / Export drawer
const importMode = ref(false);
const importBlobText = ref("");
const importPassphrase = ref("");
const importError = ref("");

const searchInputRef = ref<HTMLInputElement | null>(null);
const passInputRef = ref<HTMLInputElement | null>(null);

let toastTimer: number | undefined;

function flash(msg: string) {
  toastMessage.value = msg;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastMessage.value = "";
  }, 2400);
}

function getStoredBlob(): string {
  const local = localStorage.getItem(STORAGE_BLOB_KEY)?.trim() || "";
  if (local && isValidBlobFormat(local)) return local;
  if (envBlob && isValidBlobFormat(envBlob)) return envBlob;
  return "";
}

const hasEncryptedVault = ref(false);

function refreshVaultState() {
  hasEncryptedVault.value = Boolean(getStoredBlob());
}

async function loadDevSeedIfNeeded() {
  if (!isDev || devSeedLoaded.value) return;
  devSeedLoaded.value = true;
  try {
    const res = await fetch("/__dev/vault-seed", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    devSeed.value = normalizeEntries(data);
  } catch {
    devSeed.value = [];
  }
}

async function open() {
  refreshVaultState();
  isOpen.value = true;
  authError.value = "";
  importMode.value = false;
  if (!unlocked.value && isDev && !hasEncryptedVault.value) {
    await loadDevSeedIfNeeded();
  }
  await nextTick();
  if (unlocked.value) {
    searchInputRef.value?.focus();
  } else {
    passInputRef.value?.focus();
  }
}

function close() {
  isOpen.value = false;
  editorOpen.value = false;
  importMode.value = false;
}

function lock() {
  unlocked.value = false;
  isTempDevSession.value = false;
  activePassphrase.value = "";
  entries.value = [];
  query.value = "";
  passphraseInput.value = "";
  confirmPassphrase.value = "";
  editorOpen.value = false;
  importMode.value = false;
  refreshVaultState();
  nextTick(() => passInputRef.value?.focus());
}

async function persistEntries() {
  if (!activePassphrase.value) return;
  const blob = await encryptVault(entries.value, activePassphrase.value);
  localStorage.setItem(STORAGE_BLOB_KEY, blob);
  hasEncryptedVault.value = true;
}

async function handleUnlock() {
  authError.value = "";
  const blob = getStoredBlob();
  if (!blob) {
    await handleCreateVault();
    return;
  }
  if (!passphraseInput.value) {
    authError.value = "请输入解锁口令";
    return;
  }
  busy.value = true;
  try {
    const list = await decryptVault(blob, passphraseInput.value);
    entries.value = list;
    activePassphrase.value = passphraseInput.value;
    isTempDevSession.value = false;
    unlocked.value = true;
    passphraseInput.value = "";
    await nextTick();
    searchInputRef.value?.focus();
  } catch (err) {
    authError.value = err instanceof Error ? err.message : "解锁失败";
  } finally {
    busy.value = false;
  }
}

async function handleCreateVault() {
  authError.value = "";
  if (passphraseInput.value.length < 6) {
    authError.value = "请设置至少 6 位口令";
    return;
  }
  if (passphraseInput.value !== confirmPassphrase.value) {
    authError.value = "两次输入的口令不一致";
    return;
  }
  busy.value = true;
  try {
    const initial = isDev && devSeed.value.length > 0 ? devSeed.value : [];
    const blob = await encryptVault(initial, passphraseInput.value);
    localStorage.setItem(STORAGE_BLOB_KEY, blob);
    entries.value = [...initial];
    activePassphrase.value = passphraseInput.value;
    isTempDevSession.value = false;
    hasEncryptedVault.value = true;
    unlocked.value = true;
    passphraseInput.value = "";
    confirmPassphrase.value = "";
    flash(initial.length > 0 ? `已加密存入 ${initial.length} 条本机整理地址` : "私密启动台已创建");
    await nextTick();
    searchInputRef.value?.focus();
  } catch {
    authError.value = "加密初始化失败";
  } finally {
    busy.value = false;
  }
}

async function handleDevQuickPreview() {
  if (!isDev) return;
  await loadDevSeedIfNeeded();
  entries.value = [...devSeed.value];
  activePassphrase.value = "";
  isTempDevSession.value = true;
  unlocked.value = true;
  flash("本机开发临时预览模式（未落盘加密）");
  await nextTick();
  searchInputRef.value?.focus();
}

async function handleImportBlob() {
  importError.value = "";
  const raw = importBlobText.value.trim();
  if (!isValidBlobFormat(raw)) {
    importError.value = "密文格式无效，请粘贴完整的 VITE_VAULT_BLOB 或密文串";
    return;
  }
  if (!importPassphrase.value) {
    importError.value = "请输入该密文对应的口令";
    return;
  }
  busy.value = true;
  try {
    const list = await decryptVault(raw, importPassphrase.value);
    const cleaned = raw.replace(/^VITE_VAULT_BLOB=/, "").replace(/^["']|["']$/g, "");
    localStorage.setItem(STORAGE_BLOB_KEY, cleaned);
    entries.value = list;
    activePassphrase.value = importPassphrase.value;
    isTempDevSession.value = false;
    hasEncryptedVault.value = true;
    unlocked.value = true;
    importMode.value = false;
    importBlobText.value = "";
    importPassphrase.value = "";
    flash(`已导入并解锁 ${list.length} 条地址`);
    await nextTick();
    searchInputRef.value?.focus();
  } catch (err) {
    importError.value = err instanceof Error ? err.message : "解密失败";
  } finally {
    busy.value = false;
  }
}

async function exportEncryptedBlob() {
  if (!activePassphrase.value) {
    const pass = window.prompt("当前为临时预览模式，请先输入一个 6 位以上口令用于加密导出：");
    if (!pass || pass.length < 6) {
      flash("已取消导出（口令需至少 6 位）");
      return;
    }
    activePassphrase.value = pass;
    isTempDevSession.value = false;
  }
  const blob = await encryptVault(entries.value, activePassphrase.value);
  localStorage.setItem(STORAGE_BLOB_KEY, blob);
  hasEncryptedVault.value = true;
  const envLine = `VITE_VAULT_BLOB=${blob}`;
  try {
    await navigator.clipboard.writeText(envLine);
    flash("已复制加密配置（可写入 .env.production.local 或跨设备导入）");
  } catch {
    window.prompt("复制下方加密配置：", envLine);
  }
}

const groups = computed(() => {
  const set = new Set<string>();
  for (const item of entries.value) set.add(item.group || "其他");
  return ["全部", ...Array.from(set)];
});

const filteredEntries = computed(() => {
  const q = query.value.trim().toLowerCase();
  return entries.value.filter((item) => {
    if (selectedGroup.value !== "全部" && item.group !== selectedGroup.value) return false;
    if (!q) return true;
    const hay = `${item.name} ${item.url} ${item.group} ${item.note || ""} ${(item.tags || []).join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
});

watch(filteredEntries, () => {
  activeIndex.value = 0;
});

function openEntry(entry: VaultEntry) {
  if (!isSafeHttpUrl(entry.url)) return;
  window.open(entry.url, "_blank", "noopener,noreferrer");
}

async function copyUrl(entry: VaultEntry) {
  try {
    await navigator.clipboard.writeText(entry.url);
    copiedId.value = entry.id;
    window.setTimeout(() => {
      if (copiedId.value === entry.id) copiedId.value = "";
    }, 1400);
  } catch {
    flash("复制失败，请手动复制");
  }
}

function startAdd() {
  editingId.value = null;
  formName.value = "";
  formUrl.value = "https://";
  formGroup.value = selectedGroup.value === "全部" ? "产品后台" : selectedGroup.value;
  formNote.value = "";
  formError.value = "";
  editorOpen.value = true;
}

function startEdit(entry: VaultEntry) {
  editingId.value = entry.id;
  formName.value = entry.name;
  formUrl.value = entry.url;
  formGroup.value = entry.group;
  formNote.value = entry.note || "";
  formError.value = "";
  editorOpen.value = true;
}

async function saveEntry() {
  formError.value = "";
  const name = formName.value.trim();
  const url = formUrl.value.trim();
  const group = formGroup.value.trim() || "其他";
  const note = formNote.value.trim();
  if (!name) {
    formError.value = "请填写名称";
    return;
  }
  if (!isSafeHttpUrl(url)) {
    formError.value = "请输入合法的 http:// 或 https:// 地址";
    return;
  }
  if (editingId.value) {
    entries.value = entries.value.map((it) =>
      it.id === editingId.value ? { ...it, name, url, group, note } : it,
    );
  } else {
    entries.value = [{ id: crypto.randomUUID(), name, url, group, note, tags: [] }, ...entries.value];
  }
  editorOpen.value = false;
  if (activePassphrase.value) {
    await persistEntries();
    flash("已加密保存");
  } else {
    flash("已更新（当前为临时预览，点导出或设口令可持久加密保存）");
  }
}

async function deleteEntry(id: string) {
  entries.value = entries.value.filter((it) => it.id !== id);
  if (activePassphrase.value) {
    await persistEntries();
  }
  flash("已移除");
}

function handleGlobalKeydown(event: KeyboardEvent) {
  // Secret shortcut: Cmd+Shift+K (macOS) or Ctrl+Shift+K (Windows/Linux)
  if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (isOpen.value) close();
    else open();
    return;
  }
  if (!isOpen.value) return;
  if (event.key === "Escape") {
    event.preventDefault();
    if (editorOpen.value) editorOpen.value = false;
    else if (importMode.value) importMode.value = false;
    else close();
    return;
  }
  if (!unlocked.value || editorOpen.value || importMode.value) return;
  const list = filteredEntries.value;
  if (!list.length) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeIndex.value = (activeIndex.value + 1) % list.length;
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    activeIndex.value = (activeIndex.value - 1 + list.length) % list.length;
  } else if (event.key === "Enter" && document.activeElement === searchInputRef.value) {
    event.preventDefault();
    const target = list[activeIndex.value];
    if (target) openEntry(target);
  }
}

onMounted(() => {
  refreshVaultState();
  window.addEventListener("keydown", handleGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleGlobalKeydown);
  window.clearTimeout(toastTimer);
});

defineExpose({ open, close });
</script>

<template>
  <!-- Intentionally zero open/close animation (keyboard-initiated Raycast-style command launcher) -->
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[100] flex items-start justify-center bg-ink/45 p-4 pt-[8vh] backdrop-blur-[4px] sm:p-6 sm:pt-[10vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Private Launcher"
      @click.self="close"
    >
      <div class="flex max-h-[80vh] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-lg-app">
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div class="flex items-center gap-2.5">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
              <KeyRound :size="16" />
            </span>
            <div>
              <div class="flex items-center gap-2">
                <strong class="text-sm font-semibold text-ink">私密直达控制台</strong>
                <span class="rounded-md bg-surface-soft px-1.5 py-0.5 font-mono text-xs text-muted">
                  AES-256-GCM
                </span>
              </div>
              <p class="text-xs text-muted">
                仅本机口令解密 · 公开包内不含任何明文地址
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              v-if="unlocked"
              type="button"
              class="pressable inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink"
              @click="lock"
            >
              <Lock :size="13" /> 锁定
            </button>
            <button
              type="button"
              class="pressable inline-grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-muted hover:border-line-strong hover:text-ink"
              aria-label="关闭"
              @click="close"
            >
              <X :size="15" />
            </button>
          </div>
        </div>

        <!-- Locked / Setup View -->
        <div v-if="!unlocked" class="overflow-y-auto p-6">
          <template v-if="!importMode">
            <form class="mx-auto max-w-[440px] space-y-4" @submit.prevent="handleUnlock">
              <div>
                <h2 class="text-base font-semibold text-ink">
                  {{ hasEncryptedVault ? "输入口令解锁你的后台与服务导航" : "首次初始化私密导航保险箱" }}
                </h2>
                <p class="mt-1 text-xs leading-relaxed text-muted">
                  <template v-if="hasEncryptedVault">
                    所有地址均经过 AES-256-GCM 加密，仅在当前页面内存中解密。
                  </template>
                  <template v-else-if="isDev && devSeed.length > 0">
                    检测到本机开发清单（{{ devSeed.length }} 条，不会打入线上构建包）。设置口令后自动加密存入当前浏览器。
                  </template>
                  <template v-else>
                    设置一个 6 位以上口令以创建本机加密导航，或导入已加密的配置串。
                  </template>
                </p>
              </div>

              <div class="space-y-3">
                <label class="block">
                  <span class="mb-1.5 block text-xs font-medium text-ink-secondary">口令</span>
                  <input
                    ref="passInputRef"
                    v-model="passphraseInput"
                    type="password"
                    autocomplete="current-password"
                    placeholder="输入解锁口令"
                    class="w-full rounded-lg border border-line-strong bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </label>

                <label v-if="!hasEncryptedVault" class="block">
                  <span class="mb-1.5 block text-xs font-medium text-ink-secondary">确认口令</span>
                  <input
                    v-model="confirmPassphrase"
                    type="password"
                    autocomplete="new-password"
                    placeholder="再次输入口令"
                    class="w-full rounded-lg border border-line-strong bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </label>
              </div>

              <p v-if="authError" class="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
                {{ authError }}
              </p>

              <div class="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  :disabled="busy"
                  class="pressable inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                >
                  {{ busy ? "正在处理…" : hasEncryptedVault ? "解锁控制台" : "加密初始化并进入" }}
                </button>
                <button
                  type="button"
                  class="pressable inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink-secondary hover:text-ink"
                  @click="importMode = true"
                >
                  <Upload :size="14" /> 导入密文
                </button>
              </div>

              <!-- Dev-only instant preview shortcut (stripped from production builds) -->
              <div v-if="isDev && devSeed.length > 0" class="border-t border-line pt-4">
                <button
                  type="button"
                  class="pressable flex w-full cursor-pointer items-center justify-between rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2.5 text-left text-xs font-medium text-accent hover:bg-accent-soft/80"
                  @click="handleDevQuickPreview"
                >
                  <span>本地开发快捷预览（直接查看 {{ devSeed.length }} 条已整理地址）</span>
                  <ExternalLink :size="14" />
                </button>
              </div>
            </form>
          </template>

          <!-- Import encrypted blob -->
          <template v-else>
            <form class="mx-auto max-w-[480px] space-y-4" @submit.prevent="handleImportBlob">
              <div>
                <h2 class="text-base font-semibold text-ink">导入加密配置串</h2>
                <p class="mt-1 text-xs text-muted">
                  粘贴从其他设备导出的密文（或整行 <code class="font-mono">VITE_VAULT_BLOB=...</code>），输入口令即可同步。
                </p>
              </div>
              <textarea
                v-model="importBlobText"
                rows="4"
                placeholder="粘贴密文串…"
                class="w-full rounded-lg border border-line-strong bg-bg p-3 font-mono text-xs text-ink outline-none focus:border-accent"
              />
              <input
                v-model="importPassphrase"
                type="password"
                placeholder="输入对应解密口令"
                class="w-full rounded-lg border border-line-strong bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
              <p v-if="importError" class="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
                {{ importError }}
              </p>
              <div class="flex items-center gap-2">
                <button
                  type="submit"
                  :disabled="busy"
                  class="pressable inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                >
                  {{ busy ? "解密中…" : "解密并导入" }}
                </button>
                <button
                  type="button"
                  class="pressable inline-flex h-10 cursor-pointer items-center rounded-lg border border-line-strong bg-surface px-4 text-xs font-semibold text-ink-secondary"
                  @click="importMode = false"
                >
                  返回
                </button>
              </div>
            </form>
          </template>
        </div>

        <!-- Unlocked Launcher View -->
        <template v-else>
          <!-- Search & Action Bar -->
          <div class="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
            <div class="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2 focus-within:border-accent">
              <Search :size="15" class="shrink-0 text-muted" />
              <input
                ref="searchInputRef"
                v-model="query"
                type="text"
                placeholder="搜索后台、官网、端口或备注（↑↓ 选择，Enter 直达）"
                class="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </div>
            <button
              type="button"
              class="pressable inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-hover"
              @click="startAdd"
            >
              <Plus :size="14" /> 新增
            </button>
            <button
              type="button"
              class="pressable inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink"
              title="导出加密串，写入 .env.production.local 后即可在线上官网同步解锁"
              @click="exportEncryptedBlob"
            >
              <Download :size="14" /> 导出密文
            </button>
          </div>

          <!-- Group Tabs + Toast -->
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-soft/50 px-4 py-2">
            <div class="flex flex-wrap items-center gap-1">
              <button
                v-for="group in groups"
                :key="group"
                type="button"
                class="pressable cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium"
                :class="
                  selectedGroup === group
                    ? 'bg-accent text-white'
                    : 'text-ink-secondary hover:bg-surface hover:text-ink'
                "
                @click="selectedGroup = group"
              >
                {{ group }}
              </button>
            </div>
            <span v-if="toastMessage" class="text-xs font-medium text-accent">{{ toastMessage }}</span>
            <span v-else-if="isTempDevSession" class="text-xs text-muted">临时预览 · 点「导出密文」即可加密持久化</span>
          </div>

          <!-- Inline Add/Edit Form -->
          <form
            v-if="editorOpen"
            class="grid gap-3 border-b border-line bg-accent-soft/35 p-4 sm:grid-cols-2"
            @submit.prevent="saveEntry"
          >
            <input
              v-model="formName"
              type="text"
              placeholder="名称（如 PubFlow Pro 后台）"
              class="rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-accent"
            />
            <input
              v-model="formGroup"
              type="text"
              placeholder="分组（如 产品后台 / 服务器运维）"
              class="rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-accent"
            />
            <input
              v-model="formUrl"
              type="url"
              placeholder="完整地址（https://... 或 http://...）"
              class="rounded-lg border border-line-strong bg-surface px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent sm:col-span-2"
            />
            <input
              v-model="formNote"
              type="text"
              placeholder="备注说明（可选）"
              class="rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-accent sm:col-span-2"
            />
            <div class="flex items-center justify-between gap-2 sm:col-span-2">
              <span class="text-xs text-danger">{{ formError }}</span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="pressable cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary"
                  @click="editorOpen = false"
                >
                  取消
                </button>
                <button
                  type="submit"
                  class="pressable cursor-pointer rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  {{ editingId ? "保存修改" : "添加并加密" }}
                </button>
              </div>
            </div>
          </form>

          <!-- Link List -->
          <div class="min-h-[260px] flex-1 overflow-y-auto p-2.5">
            <div v-if="filteredEntries.length === 0" class="grid h-[220px] place-items-center text-center text-xs text-muted">
              没有匹配的地址，点击右上角「新增」即可添加。
            </div>

            <div v-else class="grid gap-1">
              <div
                v-for="(item, idx) in filteredEntries"
                :key="item.id"
                class="group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5"
                :class="
                  idx === activeIndex
                    ? 'border-accent-border bg-accent-soft/60'
                    : 'border-transparent hover:border-line hover:bg-surface-soft/70'
                "
                @mouseenter="activeIndex = idx"
              >
                <button
                  type="button"
                  class="min-w-0 flex-1 cursor-pointer text-left"
                  @click="openEntry(item)"
                >
                  <div class="flex flex-wrap items-center gap-2">
                    <strong class="truncate text-sm font-semibold text-ink">{{ item.name }}</strong>
                    <span class="rounded bg-surface-soft px-1.5 py-0.5 text-xs font-medium text-muted">
                      {{ item.group }}
                    </span>
                  </div>
                  <div class="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted">
                    <span class="truncate font-mono text-accent">{{ item.url }}</span>
                    <span v-if="item.note" class="truncate">· {{ item.note }}</span>
                  </div>
                </button>

                <div class="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    class="pressable inline-grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-secondary hover:border-accent-border hover:text-accent"
                    title="新标签页打开"
                    @click="openEntry(item)"
                  >
                    <ExternalLink :size="14" />
                  </button>
                  <button
                    type="button"
                    class="pressable inline-grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                    :title="copiedId === item.id ? '已复制' : '复制地址'"
                    @click="copyUrl(item)"
                  >
                    <Check v-if="copiedId === item.id" :size="14" class="text-success" />
                    <Copy v-else :size="14" />
                  </button>
                  <button
                    type="button"
                    class="pressable inline-grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                    title="编辑"
                    @click="startEdit(item)"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    type="button"
                    class="pressable inline-grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-muted hover:border-danger/30 hover:text-danger"
                    title="删除"
                    @click="deleteEntry(item.id)"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer hint -->
          <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-soft/50 px-4 py-2 text-xs text-muted">
            <span>共 {{ filteredEntries.length }} 条 · 呼出方式：<kbd class="rounded border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-ink">⌘⇧K</kbd> 或连点 Logo 5 次</span>
            <span>Esc 关闭</span>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>
