/** @type {import('tailwindcss').Config} */
// Colour values mirror theme/tokens.ts — the single source of truth.
// If you change a token there, change it here. `night-*` / `day-*` are the
// mode palettes; use them with `dark:` variants (scheme driven by the
// ThemeProvider via nativewind colorScheme.set()).
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        night: {
          ground: "#0A0F1D",
          surface: "#121A2E",
          glass: "rgba(151,178,255,0.055)",
          line: "rgba(151,178,255,0.14)",
          text: "#E9EEF9",
          muted: "#8EA0BE",
          faint: "#5C6B88",
          heading: "#A8C0E4",
          accent: "#4FD9E8",
          "accent-dim": "rgba(79,217,232,0.14)",
          warm: "#FFA85C",
          "warm-dim": "rgba(255,168,92,0.14)",
          ok: "#3DDC97",
          "ok-dim": "rgba(61,220,151,0.14)",
          bad: "#FF7A70",
          "bad-dim": "rgba(255,122,112,0.14)",
        },
        day: {
          ground: "#F3F6FB",
          surface: "#FFFFFF",
          glass: "rgba(23,48,92,0.04)",
          line: "rgba(23,48,92,0.10)",
          text: "#16203A",
          muted: "#5B6B87",
          faint: "#8A97AE",
          heading: "#274C77",
          accent: "#0D7E91",
          "accent-dim": "rgba(13,126,145,0.12)",
          warm: "#D95E17",
          "warm-dim": "rgba(217,94,23,0.12)",
          ok: "#0F9D6B",
          "ok-dim": "rgba(15,157,107,0.12)",
          bad: "#D6453D",
          "bad-dim": "rgba(214,69,61,0.12)",
        },
        header: {
          from: "#22345A",
          mid: "#101A30",
          to: "#0A0F1D",
        },
        action: {
          blue: "#0E8FA4",
          "blue-deep": "#095E72",
          violet: "#7159C8",
          "violet-deep": "#4A3896",
          amber: "#DE6A28",
          "amber-deep": "#A94D13",
          forest: "#2F9E6E",
          "forest-deep": "#1B6B49",
        },
      },
      fontFamily: {
        display: ["Sora_700Bold"],
        "display-semi": ["Sora_600SemiBold"],
        body: ["Manrope_400Regular"],
        "body-medium": ["Manrope_500Medium"],
        "body-semi": ["Manrope_600SemiBold"],
        "body-bold": ["Manrope_700Bold"],
      },
      borderRadius: {
        card: "14px",
        block: "16px",
      },
    },
  },
  plugins: [],
};
