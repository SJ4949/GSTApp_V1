// ── GST Business Dashboard — Shared Design Tokens ────────────────────────
// Mirrors the CSS variables in GST_Business_Dashboard_v3_gaps.html

export const C = {
  navy: "#1C2B3A",
  amber: "#C6761F",
  amberLight: "#FDF8F1",
  amberMid: "#FDF0DC",
  cream: "#F9F6F2",
  cream2: "#F4EFE8",
  border: "#E8E0D5",
  muted: "#8B8078",
  text: "#1C2B3A",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  red: "#C0392B",
  redBg: "#FDECEA",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  teal: "#0D7377",
  tealBg: "#E0F4F4",
  white: "#FFFFFF",
  // amber shades
  amberDark: "#C47E2A",
  // green shades
  greenLight: "#4ADE80",
} as const;

export type ColorKey = keyof typeof C;
