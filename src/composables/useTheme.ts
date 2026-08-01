import { computed, readonly, ref } from "vue";

export type ColorMode = "light" | "dark";

interface Palette {
  bg: string;
  panel: string;
  elevated: string;
  text: string;
  muted: string;
  primary: string;
  primaryContrast: string;
  accent: string;
  accent2: string;
  accentSoft: string;
  border: string;
  borderStrong: string;
  glowA: string;
  glowB: string;
  sheen: string;
  shadow: string;
}

export interface ThemePreset {
  key: string;
  label: string;
  description: string;
  swatches: string[];
  light: Palette;
  dark: Palette;
}

export const themePresets: ThemePreset[] = [
  {
    key: "enterprise",
    label: "Enterprise",
    description: "中性灰白 + 稳定绿色",
    swatches: ["#f6f8fb", "#ffffff", "#28745d", "#1f2937"],
    light: {
      bg: "#f6f8fb", panel: "#ffffff", elevated: "#eef2f5", text: "#18212f",
      muted: "#667085", primary: "#28745d", primaryContrast: "#ffffff", accent: "#1f2937",
      accent2: "#4c9a7f", accentSoft: "rgba(40,116,93,.11)", border: "rgba(24,33,47,.10)",
      borderStrong: "rgba(24,33,47,.18)", glowA: "rgba(40,116,93,.12)", glowB: "rgba(31,41,55,.06)",
      sheen: "rgba(255,255,255,.72)", shadow: "0 24px 70px rgba(19,24,21,.10)",
    },
    dark: {
      bg: "#0b1110", panel: "#121918", elevated: "#1c2523", text: "#eef7f3",
      muted: "#9aa8a3", primary: "#73c6a5", primaryContrast: "#0b1110", accent: "#eef7f3",
      accent2: "#4ade80", accentSoft: "rgba(115,198,165,.14)", border: "rgba(238,247,243,.11)",
      borderStrong: "rgba(238,247,243,.2)", glowA: "rgba(115,198,165,.15)", glowB: "rgba(238,247,243,.06)",
      sheen: "rgba(255,255,255,.04)", shadow: "0 26px 80px rgba(0,0,0,.34)",
    },
  },
  {
    key: "prohub",
    label: "Hub Orange",
    description: "纯橙 + 深黑 · 经典配方",
    swatches: ["#1b1b1b", "#ff9000", "#000000", "#ffffff"],
    light: {
      bg: "#faf7f4", panel: "#ffffff", elevated: "#f3eee9", text: "#17130e",
      muted: "#6f665c", primary: "#f58600", primaryContrast: "#17130e", accent: "#17130e",
      accent2: "#ffab3d", accentSoft: "rgba(255,144,0,.16)", border: "rgba(23,19,14,.10)",
      borderStrong: "rgba(23,19,14,.22)", glowA: "rgba(255,144,0,.22)", glowB: "rgba(23,19,14,.06)",
      sheen: "rgba(255,255,255,.74)", shadow: "0 24px 70px rgba(23,19,14,.13)",
    },
    dark: {
      bg: "#000000", panel: "#121212", elevated: "#1b1b1b", text: "#f5f2ee",
      muted: "#9a9a9a", primary: "#ff9000", primaryContrast: "#000000", accent: "#f5f2ee",
      accent2: "#ffab3d", accentSoft: "rgba(255,144,0,.18)", border: "rgba(255,255,255,.12)",
      borderStrong: "rgba(255,255,255,.24)", glowA: "rgba(255,144,0,.26)", glowB: "rgba(255,255,255,.05)",
      sheen: "rgba(255,255,255,.04)", shadow: "0 26px 80px rgba(0,0,0,.55)",
    },
  },
  {
    key: "risemap",
    label: "Rise Map",
    description: "蓝、绿、黄多信号色",
    swatches: ["#4876ff", "#55be6f", "#ffd975", "#f14668"],
    light: {
      bg: "#f5f7ff", panel: "#ffffff", elevated: "#ebf0ff", text: "#172b4d",
      muted: "#6b778c", primary: "#4876ff", primaryContrast: "#ffffff", accent: "#55be6f",
      accent2: "#ffd975", accentSoft: "rgba(72,118,255,.12)", border: "rgba(23,43,77,.10)",
      borderStrong: "rgba(23,43,77,.20)", glowA: "rgba(72,118,255,.17)", glowB: "rgba(85,190,111,.14)",
      sheen: "rgba(255,255,255,.70)", shadow: "0 24px 70px rgba(35,65,130,.12)",
    },
    dark: {
      bg: "#07111f", panel: "#0d1728", elevated: "#14223a", text: "#edf4ff",
      muted: "#9dadc8", primary: "#7c9cff", primaryContrast: "#07111f", accent: "#6ee58c",
      accent2: "#ffe083", accentSoft: "rgba(124,156,255,.18)", border: "rgba(237,244,255,.11)",
      borderStrong: "rgba(237,244,255,.21)", glowA: "rgba(72,118,255,.26)", glowB: "rgba(85,190,111,.16)",
      sheen: "rgba(255,255,255,.04)", shadow: "0 26px 80px rgba(0,0,0,.38)",
    },
  },
  {
    key: "studio",
    label: "Studio",
    description: "浅灰与青绿工作室",
    swatches: ["#0f766e", "#111827", "#eef1ec", "#ffffff"],
    light: {
      bg: "#f6f7f4", panel: "#ffffff", elevated: "#eef1ec", text: "#171918",
      muted: "#65706a", primary: "#0f766e", primaryContrast: "#ffffff", accent: "#111827",
      accent2: "#14b8a6", accentSoft: "rgba(15,118,110,.11)", border: "rgba(23,25,24,.10)",
      borderStrong: "rgba(23,25,24,.19)", glowA: "rgba(15,118,110,.12)", glowB: "rgba(17,24,39,.05)",
      sheen: "rgba(255,255,255,.70)", shadow: "0 24px 70px rgba(23,25,24,.10)",
    },
    dark: {
      bg: "#101312", panel: "#171b1a", elevated: "#202725", text: "#f2f5f3",
      muted: "#9aa8a1", primary: "#5eead4", primaryContrast: "#10201e", accent: "#f2f5f3",
      accent2: "#2dd4bf", accentSoft: "rgba(94,234,212,.13)", border: "rgba(242,245,243,.10)",
      borderStrong: "rgba(242,245,243,.20)", glowA: "rgba(94,234,212,.12)", glowB: "rgba(242,245,243,.05)",
      sheen: "rgba(255,255,255,.03)", shadow: "0 26px 80px rgba(0,0,0,.34)",
    },
  },
  {
    key: "violet",
    label: "Violet",
    description: "紫色强调 + 青色闪光",
    swatches: ["#7c3aed", "#06b6d4", "#f9fafb", "#111827"],
    light: {
      bg: "#f8f7ff", panel: "#ffffff", elevated: "#efedff", text: "#181326",
      muted: "#716981", primary: "#7c3aed", primaryContrast: "#ffffff", accent: "#06b6d4",
      accent2: "#a78bfa", accentSoft: "rgba(124,58,237,.12)", border: "rgba(24,19,38,.10)",
      borderStrong: "rgba(24,19,38,.20)", glowA: "rgba(124,58,237,.16)", glowB: "rgba(6,182,212,.12)",
      sheen: "rgba(255,255,255,.70)", shadow: "0 24px 70px rgba(65,35,115,.13)",
    },
    dark: {
      bg: "#100c1c", panel: "#171127", elevated: "#211937", text: "#f6f0ff",
      muted: "#b0a2c8", primary: "#a78bfa", primaryContrast: "#130b24", accent: "#22d3ee",
      accent2: "#c4b5fd", accentSoft: "rgba(167,139,250,.16)", border: "rgba(246,240,255,.11)",
      borderStrong: "rgba(246,240,255,.21)", glowA: "rgba(167,139,250,.20)", glowB: "rgba(34,211,238,.12)",
      sheen: "rgba(255,255,255,.04)", shadow: "0 26px 80px rgba(0,0,0,.40)",
    },
  },
  {
    key: "graphite",
    label: "Graphite",
    description: "石墨灰工程感",
    swatches: ["#334155", "#94a3b8", "#f8fafc", "#111827"],
    light: {
      bg: "#f6f7f9", panel: "#ffffff", elevated: "#eff2f6", text: "#171a1f",
      muted: "#667085", primary: "#334155", primaryContrast: "#ffffff", accent: "#0f172a",
      accent2: "#94a3b8", accentSoft: "rgba(51,65,85,.10)", border: "rgba(51,65,85,.10)",
      borderStrong: "rgba(51,65,85,.20)", glowA: "rgba(71,85,105,.10)", glowB: "rgba(15,23,42,.06)",
      sheen: "rgba(255,255,255,.48)", shadow: "0 24px 70px rgba(15,23,42,.11)",
    },
    dark: {
      bg: "#09090b", panel: "#111113", elevated: "#1c1c20", text: "#f4f4f5",
      muted: "#a1a1aa", primary: "#d4d4d8", primaryContrast: "#09090b", accent: "#fafafa",
      accent2: "#71717a", accentSoft: "rgba(212,212,216,.12)", border: "rgba(244,244,245,.10)",
      borderStrong: "rgba(244,244,245,.20)", glowA: "rgba(212,212,216,.11)", glowB: "rgba(244,244,245,.05)",
      sheen: "rgba(255,255,255,.03)", shadow: "0 26px 80px rgba(0,0,0,.42)",
    },
  },
];

const storedMode = localStorage.getItem("chaoleme-color-mode") as ColorMode | null;
const storedTheme = localStorage.getItem("chaoleme-theme");
const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
const mode = ref<ColorMode>(storedMode ?? (prefersDark ? "dark" : "light"));
const themeKey = ref(themePresets.some((item) => item.key === storedTheme) ? storedTheme! : "enterprise");

function applyTheme() {
  const preset = themePresets.find((item) => item.key === themeKey.value) ?? themePresets[0];
  const palette = preset[mode.value];
  const root = document.documentElement;

  root.dataset.mode = mode.value;
  root.dataset.theme = preset.key;
  root.style.colorScheme = mode.value;
  Object.entries(palette).forEach(([key, value]) => root.style.setProperty(`--app-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, value));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette.bg);
}

export function initializeTheme() {
  applyTheme();
}

export function useTheme() {
  const currentPreset = computed(() => themePresets.find((item) => item.key === themeKey.value) ?? themePresets[0]);

  function toggleMode() {
    mode.value = mode.value === "light" ? "dark" : "light";
    localStorage.setItem("chaoleme-color-mode", mode.value);
    applyTheme();
  }

  function selectTheme(key: string) {
    if (!themePresets.some((item) => item.key === key)) return;
    themeKey.value = key;
    localStorage.setItem("chaoleme-theme", key);
    applyTheme();
  }

  return {
    mode: readonly(mode),
    themeKey: readonly(themeKey),
    currentPreset,
    presets: themePresets,
    toggleMode,
    selectTheme,
  };
}
