// ── Legacy personal palette → Fieldnotes bridge ──────────────────────────
// The 30-odd personal detail screens were written against a flat `P` object
// of hex literals (coral, lilac, cream…). Rather than hand-editing several
// hundred colour references, `useFieldColors()` returns the SAME key names
// backed by the live theme, so those screens follow Fieldnotes and the
// light/dark toggle with no other change. Same trick as theme/stepColors.ts
// on the business side.
//
// New code should read `useTheme().t` directly — this exists to retire the
// old palette, not to extend it.

import { Palette, useTheme } from "@/theme";
import { useMemo } from "react";

export interface PersonalColors {
  navy: string; ink: string; cream: string; cream2: string; border: string; muted: string;
  text: string; white: string;
  coral: string; coralBg: string; coralLight: string; coralDark: string;
  lilac: string; lilacBg: string; lilacLight: string; lilacDark: string;
  green: string; greenBg: string; red: string; redBg: string;
  blue: string; blueBg: string;
  amber: string; amberLight: string; amberMid: string; amberDark: string;
  sky: string; skyBg: string; teal: string; tealBg: string;
}

/**
 * Coral was the personal primary, so it becomes marigold; lilac was the
 * secondary, so it becomes glacier. The rest map onto the semantic tokens
 * they were always standing in for.
 */
function bridge(t: Palette & { scheme: "light" | "dark" }): PersonalColors {
  return {
    navy: t.text,
    // A dark slab used behind white text (totals, hero panels). It must stay
    // dark in dark mode too — mapping it to `text` inverted it to near-white
    // and made the white type on it invisible.
    ink: t.scheme === "dark" ? "#0B1310" : "#16241E",
    cream: t.ground,
    cream2: t.glass,
    border: t.line,
    muted: t.muted,
    text: t.text,
    white: t.surface,

    coral: t.accent,
    coralBg: t.accentDim,
    coralLight: t.accentDim,
    coralDark: t.heading,

    lilac: t.sky,
    lilacBg: t.skyDim,
    lilacLight: t.skyDim,
    lilacDark: t.sky,

    green: t.ok,
    greenBg: t.okDim,
    red: t.bad,
    redBg: t.badDim,
    blue: t.sky,
    blueBg: t.skyDim,

    amber: t.warm,
    amberLight: t.warmDim,
    amberMid: t.warmDim,
    amberDark: t.warm,

    sky: t.sky,
    skyBg: t.skyDim,
    teal: t.ok,
    tealBg: t.okDim,
  };
}

export function useFieldColors(): PersonalColors {
  const { t, scheme } = useTheme();
  return useMemo(() => bridge({ ...t, scheme }), [t, scheme]);
}

export type PersonalColorKey = keyof PersonalColors;
