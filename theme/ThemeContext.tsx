// ── Alpenglow theme state ────────────────────────────────────────────────
// One provider flips both styling worlds: inline-style screens read the
// palette from useTheme(); NativeWind screens follow via colorScheme.set().
// Mode = "light" | "dark" | "system" (default system — the app follows the
// phone), persisted to AsyncStorage, applied instantly without restart.

import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme as nwColorScheme } from "nativewind";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";
import { day, palettes, Palette, Persona } from "./tokens";

export type ThemeMode = "light" | "dark" | "system";
const STORAGE_KEY = "gst_theme_mode";

interface ThemeValue {
  /** the user's stored preference */
  mode: ThemeMode;
  /** the resolved scheme actually on screen */
  scheme: "light" | "dark";
  /** semantic palette for the resolved scheme AND the active persona */
  t: Palette;
  /** which account's voice this subtree is in */
  persona: Persona;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeValue>({
  mode: "system",
  scheme: "light",
  t: day,
  persona: "business",
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === "light" || stored === "dark" || stored === "system") {
          setModeState(stored);
        }
      })
      .catch(() => {});
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const scheme: "light" | "dark" =
    mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;

  // Keep the NativeWind (className) world on the same scheme.
  useEffect(() => {
    nwColorScheme.set(mode);
  }, [mode]);

  const value = useMemo<ThemeValue>(
    () => ({
      mode,
      scheme,
      t: palettes.business[scheme],
      persona: "business",
      setMode,
    }),
    [mode, scheme, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Re-provides the theme in another account's voice. Wrap the personal tab
 * layout in <PersonaTheme persona="personal"> and every screen under it —
 * including the shared components — reads the Fieldnotes palette from the
 * same `useTheme()` call, with no per-screen changes. Light/dark and the
 * user's stored preference carry straight through.
 */
export function PersonaTheme({
  persona,
  children,
}: {
  persona: Persona;
  children: React.ReactNode;
}) {
  const parent = useContext(ThemeContext);
  const value = useMemo<ThemeValue>(
    () => ({ ...parent, persona, t: palettes[persona][parent.scheme] }),
    [parent, persona],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
