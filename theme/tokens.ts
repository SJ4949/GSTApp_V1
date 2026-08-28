// ── Alpenglow design tokens ──────────────────────────────────────────────
// Single source of truth for both modes. Screens never touch a raw hex:
// they read the semantic palette from useTheme() (inline-style world) or the
// mirrored classes in tailwind.config.js (NativeWind world). Keep the two in
// sync — see theme/README.md.

export type ActionKey = "blue" | "violet" | "amber" | "forest";

export interface Palette {
  ground: string;
  surface: string;
  /** translucent card fill used over dark ground (night only visual, valid in both) */
  glass: string;
  line: string;
  lineSoft: string;
  text: string;
  muted: string;
  faint: string;
  /**
   * Uppercase section labels ("ACTIVE LISTINGS") and the links beside them.
   * A deep slate blue rather than the accent: the accent is tuned for icons
   * and fills, and at 11px on the ground it only reaches WCAG AA. This tone
   * clears AAA (7:1) in both modes while still reading as blue, not black.
   */
  heading: string;
  /** interactive accent — Glacier */
  accent: string;
  accentDim: string;
  /** text/icon colour that sits ON a solid accent surface */
  onAccent: string;
  /** warm highlight — Alpenglow */
  warm: string;
  warmDim: string;
  /** informational blue — sky. Altitude, weather, capacity, "for your info". */
  sky: string;
  skyDim: string;
  ok: string;
  okDim: string;
  bad: string;
  badDim: string;
  /** bottom-tab inactive icon/label colour (contrast-tuned per mode) */
  tabInactive: string;
  tabBarBg: string;
  /** solid colour behind content while images load */
  imagePlaceholder: string;
}

export const night: Palette = {
  ground: "#0A0F1D",
  surface: "#121A2E",
  glass: "rgba(151,178,255,0.055)",
  line: "rgba(151,178,255,0.14)",
  lineSoft: "rgba(151,178,255,0.08)",
  text: "#E9EEF9",
  muted: "#8EA0BE",
  faint: "#5C6B88",
  heading: "#A8C0E4", // 10.2:1 on ground — AAA
  accent: "#4FD9E8",
  accentDim: "rgba(79,217,232,0.14)",
  onAccent: "#06212B",
  warm: "#FFA85C",
  warmDim: "rgba(255,168,92,0.14)",
  sky: "#5FB6DA",
  skyDim: "rgba(95,182,218,0.16)",
  ok: "#3DDC97",
  okDim: "rgba(61,220,151,0.14)",
  bad: "#FF7A70",
  badDim: "rgba(255,122,112,0.14)",
  tabInactive: "#BCC9E2",
  tabBarBg: "rgba(13,20,36,0.96)",
  imagePlaceholder: "#1B2438",
};

export const day: Palette = {
  ground: "#F3F6FB",
  surface: "#FFFFFF",
  glass: "rgba(23,48,92,0.04)",
  line: "rgba(23,48,92,0.10)",
  lineSoft: "rgba(23,48,92,0.07)",
  text: "#16203A",
  muted: "#5B6B87",
  faint: "#8A97AE",
  heading: "#274C77", // 8.2:1 on ground — AAA (accent #0D7E91 was only 4.4:1)
  accent: "#0D7E91",
  accentDim: "rgba(13,126,145,0.12)",
  onAccent: "#FFFFFF",
  warm: "#D95E17",
  warmDim: "rgba(217,94,23,0.12)",
  sky: "#2C7CA0",
  skyDim: "rgba(44,124,160,0.12)",
  ok: "#0F9D6B",
  okDim: "rgba(15,157,107,0.12)",
  bad: "#D6453D",
  badDim: "rgba(214,69,61,0.12)",
  tabInactive: "#44546F",
  tabBarBg: "rgba(255,255,255,0.96)",
  imagePlaceholder: "#E3E9F2",
};

// ── Fieldnotes — the personal (traveller) persona ────────────────────────
// Same token shape as Alpenglow, different voice. The hues are the five
// Lungta prayer-flag colours in their traditional order — sky, air, fire,
// water, earth — pulled to weights that carry text. Earth-yellow leads
// because it is the one hue the business palette does not already own.

export const fieldDay: Palette = {
  ground: "#F2F0E9", // cold-desert sand — warm, where business runs cool
  surface: "#FBFAF6",
  glass: "rgba(22,36,30,0.04)",
  line: "rgba(22,36,30,0.12)",
  lineSoft: "rgba(22,36,30,0.07)",
  text: "#16241E", // juniper — a green-black, never slate
  muted: "#5B6960",
  faint: "#8B968D",
  // Two weights of the same hue, exactly as the pitch page has it: the bright
  // marigold fills and outlines, the ink weight carries the small type. Never
  // set 11px labels in `accent` on this palette — that is what `heading` is for.
  heading: "#8A5A00", // marigold-ink — 7.4:1 on sand, AAA
  accent: "#E39A12", // marigold — earth, the flag colour business doesn't own
  accentDim: "rgba(227,154,18,0.14)",
  onAccent: "#FFFFFF",
  warm: "#C9482A", // fire — vermilion
  warmDim: "rgba(201,72,42,0.12)",
  sky: "#2C7CA0", // sky — glacier
  skyDim: "rgba(44,124,160,0.12)",
  ok: "#256B52", // water — pine
  okDim: "rgba(37,107,82,0.12)",
  bad: "#B3341A",
  badDim: "rgba(179,52,26,0.12)",
  tabInactive: "#5B6960",
  tabBarBg: "rgba(251,250,246,0.97)",
  imagePlaceholder: "#E4E1D6",
};

export const fieldNight: Palette = {
  ground: "#101915",
  surface: "#18241E",
  glass: "rgba(198,222,206,0.055)",
  line: "rgba(198,222,206,0.14)",
  lineSoft: "rgba(198,222,206,0.08)",
  text: "#EDF2EC",
  muted: "#9BAAA0",
  faint: "#6B7A70",
  // On the dark ground the bright marigold already clears AAA, so heading and
  // accent collapse to one value — same as the sample's dark block.
  heading: "#F5B63F",
  accent: "#F5B63F",
  accentDim: "rgba(245,182,63,0.16)",
  onAccent: "#2A1B00",
  warm: "#F27757",
  warmDim: "rgba(242,119,87,0.16)",
  sky: "#5FB6DA",
  skyDim: "rgba(95,182,218,0.16)",
  ok: "#4FBE93",
  okDim: "rgba(79,190,147,0.16)",
  bad: "#F2705A",
  badDim: "rgba(242,112,90,0.16)",
  tabInactive: "#9BAAA0",
  tabBarBg: "rgba(16,25,21,0.97)",
  imagePlaceholder: "#22302A",
};

/** Which account's palette a subtree renders in. */
export type Persona = "business" | "personal";

export const palettes: Record<Persona, { light: Palette; dark: Palette }> = {
  business: { light: day, dark: night },
  personal: { light: fieldDay, dark: fieldNight },
};

/** Solid brand fill for the personal side (white content sits on it). */
export const fieldSolid = "#E39A12";

// ── Cross-mode constants ─────────────────────────────────────────────────

/** The dark gradient header band — identical in BOTH modes ("you are here"). */
export const headerGradient = {
  colors: ["#22345A", "#101A30", "#0A0F1D"] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
  /** glow accents drawn over the gradient */
  glowCool: "rgba(79,217,232,0.22)",
  glowWarm: "rgba(255,168,92,0.14)",
  text: "#FFFFFF",
  subText: "rgba(233,238,249,0.62)",
  hairline: "rgba(151,178,255,0.16)",
};

/**
 * Action blocks — four jewel tones at one weight (150° gradient + top sheen).
 * White type + icons on all four. Order: [top, bottom] gradient stops.
 */
export const actionGradients: Record<ActionKey, readonly [string, string]> = {
  blue: ["#0E8FA4", "#095E72"],
  violet: ["#7159C8", "#4A3896"],
  amber: ["#DE6A28", "#A94D13"],
  forest: ["#2F9E6E", "#1B6B49"],
};
export const actionSheen = "rgba(255,255,255,0.16)";
export const onAction = {
  text: "#FFFFFF",
  subText: "rgba(255,255,255,0.78)",
  alert: "#FFD9A8",
};

// ── Type scale ───────────────────────────────────────────────────────────
// Loaded in app/_layout.tsx via @expo-google-fonts. Sora = display voice,
// Manrope = body/workhorse. Use tabular numerals for money and stats.

export const font = {
  display: "Sora_700Bold",
  displaySemi: "Sora_600SemiBold",
  body: "Manrope_400Regular",
  bodyMedium: "Manrope_500Medium",
  bodySemi: "Manrope_600SemiBold",
  bodyBold: "Manrope_700Bold",
} as const;

export const type = {
  display: { fontFamily: font.display, fontSize: 26, letterSpacing: -0.5 },
  title: { fontFamily: font.displaySemi, fontSize: 19 },
  heading: { fontFamily: font.bodyBold, fontSize: 16 },
  body: { fontFamily: font.body, fontSize: 14.5, lineHeight: 21 },
  bodyStrong: { fontFamily: font.bodySemi, fontSize: 14.5 },
  caption: { fontFamily: font.bodyMedium, fontSize: 12 },
  /** uppercase section label — always in the accent colour, weight 800 feel */
  label: {
    fontFamily: font.bodyBold,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: "uppercase" as const,
  },
  money: { fontFamily: font.display, fontVariant: ["tabular-nums" as const] },
} as const;

// ── Shape, spacing, elevation, motion ────────────────────────────────────

export const radius = { xs: 6, sm: 9, md: 12, lg: 14, xl: 16, xxl: 22, pill: 999 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const shadow = {
  /** soft paper lift — day cards */
  card: {
    shadowColor: "#17305C",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  /** accent glow — active pill, primary buttons */
  glow: (color: string) => ({
    shadowColor: color,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  }),
} as const;

export const motion = {
  pressScale: 0.97,
  spring: { damping: 18, stiffness: 220 },
  fade: 200,
  stagger: 60,
} as const;
