import { readonly, ref } from "vue";

export type ColorMode = "light" | "dark";

const STORAGE_KEY = "chaoleme-color-mode";

const stored = typeof window !== "undefined" ? (localStorage.getItem(STORAGE_KEY) as ColorMode | null) : null;
const prefersDark =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

const mode = ref<ColorMode>(stored === "dark" || stored === "light" ? stored : prefersDark ? "dark" : "light");

function applyTheme() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode.value === "dark") {
    root.dataset.theme = "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#040711");
  } else {
    delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#edf5ff");
  }
  root.style.colorScheme = mode.value;
}

export function initializeTheme() {
  applyTheme();
}

/**
 * Spawns a luminous expanding shockwave halo ring synchronized with the
 * circular View Transition reveal ("圆环与光芒照四方").
 */
function spawnRadiantRing(x: number, y: number, radius: number, toDark: boolean, duration: number) {
  const ring = document.createElement("div");
  const diameter = radius * 2;
  const glowPrimary = toDark ? "rgba(96, 165, 250, 0.85)" : "rgba(255, 168, 52, 0.90)";
  const glowSecondary = toDark ? "rgba(56, 189, 248, 0.45)" : "rgba(96, 165, 250, 0.48)";
  const borderColor = toDark ? "rgba(186, 230, 253, 0.9)" : "rgba(255, 244, 214, 0.95)";

  Object.assign(ring.style, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    width: `${diameter}px`,
    height: `${diameter}px`,
    marginLeft: `${-radius}px`,
    marginTop: `${-radius}px`,
    borderRadius: "50%",
    pointerEvents: "none",
    zIndex: "99999",
    border: `2.5px solid ${borderColor}`,
    boxShadow: `0 0 28px 6px ${glowPrimary}, inset 0 0 28px 4px ${glowPrimary}, 0 0 72px 16px ${glowSecondary}`,
    willChange: "transform, opacity",
  });

  document.body.appendChild(ring);
  const anim = ring.animate(
    [
      { transform: "scale(0.015)", opacity: 0.95 },
      { transform: "scale(0.65)", opacity: 0.85, offset: 0.58 },
      { transform: "scale(1.03)", opacity: 0 },
    ],
    {
      duration: duration + 80,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    },
  );
  anim.onfinish = () => ring.remove();
  anim.oncancel = () => ring.remove();
}

export function useTheme() {
  function toggleMode(event?: MouseEvent) {
    const next: ColorMode = mode.value === "light" ? "dark" : "light";
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };

    const commit = () => {
      mode.value = next;
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme();
    };

    if (reduced || !doc.startViewTransition) {
      commit();
      return;
    }

    let x = window.innerWidth - 96;
    let y = 30;
    if (event) {
      if (event.clientX === 0 && event.clientY === 0 && event.currentTarget instanceof HTMLElement) {
        const rect = event.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else {
        x = event.clientX;
        y = event.clientY;
      }
    }

    const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const duration = 640;

    const transition = doc.startViewTransition(commit);
    transition.ready
      .then(() => {
        spawnRadiantRing(x, y, endRadius, next === "dark", duration);
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
          },
          {
            duration,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // View transition interrupted or unsupported — theme already committed
      });
  }

  function setMode(next: ColorMode) {
    mode.value = next;
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme();
  }

  return {
    mode: readonly(mode),
    toggleMode,
    setMode,
  };
}
