// Card surface that adapts to the mode: slate glass (blur + hairline) by
// night, paper white with a soft shadow by day. Same API either way.

import { radius, shadow, space, useTheme } from "@/theme";
import { BlurView } from "expo-blur";
import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}

export function GlassCard({ children, style, padded = true }: Props) {
  const { t, scheme } = useTheme();
  const padding = padded ? space.md : 0;

  if (scheme === "dark") {
    return (
      <BlurView
        intensity={18}
        tint="dark"
        style={[
          {
            backgroundColor: t.glass,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: t.lineSoft,
            overflow: "hidden",
            padding,
          },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        {
          backgroundColor: t.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: t.line,
          padding,
        },
        shadow.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}
