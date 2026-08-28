// The Alpenglow signature: a dark slate gradient band with a glacier glow
// (top right) and a faint warm glow (bottom left). Identical in BOTH modes —
// the constant that always tells you which section you're in. Wrap the
// screen's greeting/title (and optional avatar/bell/stat rows) in this.

import { headerGradient, space } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** pad below the status bar (default true — headers sit at the screen top) */
  safeTop?: boolean;
}

export function GradientHeader({ children, style, safeTop = true }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[...headerGradient.colors]}
      start={headerGradient.start}
      end={headerGradient.end}
      style={[
        {
          paddingTop: (safeTop ? insets.top : 0) + space.md,
          paddingHorizontal: space.lg,
          paddingBottom: space.md,
          borderBottomWidth: 1,
          borderBottomColor: headerGradient.hairline,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {/* glacier glow, top right */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: -60,
          right: -40,
          width: 190,
          height: 150,
          borderRadius: 999,
          backgroundColor: headerGradient.glowCool,
          opacity: 0.55,
        }}
      />
      {/* alpenglow warm glow, bottom left */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          bottom: -50,
          left: -40,
          width: 160,
          height: 120,
          borderRadius: 999,
          backgroundColor: headerGradient.glowWarm,
          opacity: 0.5,
        }}
      />
      {children}
    </LinearGradient>
  );
}
