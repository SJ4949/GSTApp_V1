// ── Wizard-step colour bridge ─────────────────────────────────────────────
// Every listing wizard step was authored with its own module-level `C`
// palette (forest green for treks, royal blue for taxis, violet for
// adventures…). Those brands are now one Alpenglow system, so this hook
// returns the same key names backed by live theme tokens: a step calls
// `const C = useStepColors()` and keeps its existing `C.forest` / `C.border`
// references, but the values follow the active light/dark mode.

import { useMemo } from "react";
import { useTheme } from "./ThemeContext";

/**
 * Deep teal used wherever a step fills a surface and writes white on top
 * (selected cards, primary chips). Fixed rather than `t.accent` because the
 * night accent is a bright cyan that white text cannot sit on.
 */
const SOLID = "#0E8FA4";
const SOLID_DEEP = "#095E72";

export function useStepColors() {
  const { t, scheme } = useTheme();

  return useMemo(
    () => ({
      // ── per-wizard brand primaries → one accent ──
      forest: SOLID,
      forestMid: SOLID,
      forestDeep: SOLID_DEEP,
      forestAccent: t.accent,
      forestLight: t.accentDim,
      forestPale: t.accentDim,

      royal: SOLID,
      royalMid: SOLID,
      royalAccent: t.accent,
      royalLight: t.accentDim,
      royalPale: t.accentDim,

      violet: SOLID,
      violetMid: SOLID,
      violetAccent: t.accent,
      violetLight: t.accentDim,
      violetPale: t.accentDim,

      teal: SOLID,
      tealAccent: t.accent,
      tealLight: t.accentDim,
      tealBg: t.accentDim,

      olive: SOLID,
      oliveMid: SOLID,
      oliveAccent: t.accent,
      oliveLight: t.accentDim,
      olivePale: t.accentDim,

      // ── semantic ──
      blue: t.accent,
      blueBg: t.accentDim,
      green: t.ok,
      greenBg: t.okDim,
      red: t.bad,
      redBg: t.badDim,
      amber: t.warm,
      amberLight: t.warmDim,
      amberMid: t.warmDim,
      amberDark: t.warm,
      orange: t.warm,
      orangeBg: t.warmDim,

      // ── neutrals ──
      navy: t.text,
      // Dark slab for white-on-dark panels; must not invert in dark mode.
      ink: scheme === "dark" ? "#0A0F1D" : "#16203A",
      text: t.text,
      muted: t.muted,
      faint: t.faint,
      border: t.line,
      borderSoft: t.lineSoft,
      cream: t.ground,
      cream2: t.glass,
      surface: t.surface,
      ground: t.ground,
      glass: t.glass,
      white: t.surface,
      onAccent: "#FFFFFF",
      placeholder: t.faint,
      imagePlaceholder: t.imagePlaceholder,

      sand: t.warm,
      sandLight: t.warmDim,
    }),
    [t, scheme],
  );
}

export type StepColors = ReturnType<typeof useStepColors>;
