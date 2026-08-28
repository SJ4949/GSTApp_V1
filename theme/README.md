# Alpenglow — migration cheat-sheet

Presentation-only redesign. **Never** change Redux, RTK-Query, Formik state,
handlers, props, tab names, or navigation — every migrated screen keeps its
exact behaviour. Same data in, same callbacks out, new skin.

## The 5 swaps (apply per screen, in order)

| # | Old | New |
|---|-----|-----|
| 1 | `import { C } from "../tokens"` + raw hexes | `const { t } = useTheme()` from `@/theme` — semantic keys (`t.ground`, `t.surface`, `t.accent`, `t.muted`…) |
| 2 | Emoji glyphs (`🏠 🏨 💬`) | `<Icon name={iconNameForEmoji("🏨")} />` or a direct name — `@/components/ui/Icon` |
| 3 | `TouchableOpacity activeOpacity={0.7}` | `<PressableScale>` (same onPress prop) |
| 4 | Full-screen `ActivityIndicator` | `<Skeleton>` / `<SkeletonGroup>` shaped like the content |
| 5 | `fontWeight: "700"` + system font | `fontFamily: font.bodyBold` (Manrope) / `font.display` (Sora, headings) — money gets `fontVariant: ["tabular-nums"]` |

## Signature elements

- **`<GradientHeader>`** — the dark slate band at the top of every screen,
  identical in both modes. Greeting/section title inside it is white Sora.
- **Section labels** — uppercase, letter-spaced, **`t.heading`** (a deep slate
  blue), never `t.faint` and no longer `t.accent`. The accent is tuned for
  icons and fills; at 11px on the ground it only reached WCAG AA, so labels
  and the links beside them use `t.heading`, which clears AAA in both modes.
- **Section links** ("Manage", "View all") — a pill with `t.glass` fill and a
  `t.line` border, label + `<Icon name="forward">` in `t.heading`. A bare
  faint "→" glyph reads as decoration, not a control.
- **Action blocks** — `<NeonButton tone="blue|violet|amber|forest">` or the
  `actionGradients` stops with `expo-linear-gradient`. White content on all
  four. Blue = primary/messages, violet = create, amber = reviews/attention,
  forest = analytics/growth.
- **Icons** — Phosphor duotone; active states switch to `weight="fill"`, not
  colour alone. Never near-black on a dark surface (Icon defaults handle it).
- **Listing rows** — lead with the listing photo (thumbnail, `radius.sm`);
  `Icon name={listingType}` only as fallback when no photo exists.
- **Profile tab** — `<ProfileDp>` (photo or initials), never the user glyph.

## Two styling worlds

- Inline-style screens (dashboard): read `useTheme().t` directly.
- NativeWind screens (auth, biz wizard): use the mirrored `night-*`/`day-*`
  classes in `tailwind.config.js` with `dark:` variants. The ThemeProvider
  drives NativeWind's colour scheme, so both worlds flip together.
- Change a colour in `theme/tokens.ts` → mirror it in `tailwind.config.js`.

## Mode toggle

`useTheme()` exposes `{ mode, scheme, t, setMode }`. The Light / System / Dark
segmented control lives in Profile → Appearance and persists automatically
(`gst_theme_mode` in AsyncStorage). Default is System.
