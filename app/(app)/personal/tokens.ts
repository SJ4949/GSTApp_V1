export const P = {
  // Core
  navy: "#1C2B3A",
  cream: "#F9F6F2",
  cream2: "#F4EFE8",
  border: "#E8E0D5",
  muted: "#8B8078",
  text: "#1C2B3A",
  white: "#FFFFFF",

  // Personal accent — coral / sunset
  coral: "#E8604A",
  coralBg: "#FDF0EE",
  coralLight: "#FBD5CE",
  coralDark: "#D45040",

  // Secondary accent — lilac
  lilac: "#7C6FFF",
  lilacBg: "#EEEDFE",
  lilacLight: "#CECBF6",
  lilacDark: "#6055DD",

  // Status colours
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  red: "#C0392B",
  redBg: "#FDECEA",
  blue: "#1565C0",
  blueBg: "#E8F1FB",

  // Amber (shared with business — used for trip/budget elements)
  amber: "#E8A04A",
  amberLight: "#FDF8F1",
  amberMid: "#FDF0DC",
  amberDark: "#C47E2A",

  // Sky (weather)
  sky: "#2196F3",
  skyBg: "#E3F2FD",

  // Teal
  teal: "#0D7377",
  tealBg: "#E0F4F4",
} as const;

export type PersonalColorKey = keyof typeof P;
