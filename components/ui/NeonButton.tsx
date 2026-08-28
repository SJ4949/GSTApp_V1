// Primary action button: jewel-tone gradient + top-light sheen + glow shadow,
// spring press feedback. White bold label on all four action gradients.

import { PressableScale } from "@/components/ui/PressableScale";
import {
  ActionKey,
  actionGradients,
  actionSheen,
  font,
  onAction,
  radius,
  shadow,
} from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleProp, Text, View, ViewStyle } from "react-native";

interface Props {
  title: string;
  onPress?: () => void;
  /** which jewel tone; defaults to the glacier blue anchor */
  tone?: ActionKey;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: "md" | "lg";
}

export function NeonButton({
  title,
  onPress,
  tone = "blue",
  disabled = false,
  style,
  size = "md",
}: Props) {
  const [from, to] = actionGradients[tone];

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      style={[
        { borderRadius: radius.md, opacity: disabled ? 0.5 : 1 },
        shadow.glow(from),
        style,
      ]}
    >
      <LinearGradient
        colors={[from, to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={{
          borderRadius: radius.md,
          paddingVertical: size === "lg" ? 14 : 10,
          paddingHorizontal: 20,
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        {/* top-light sheen */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: "30%",
            height: "55%",
            backgroundColor: actionSheen,
            opacity: 0.55,
            borderBottomRightRadius: 40,
          }}
        />
        <Text
          style={{
            color: onAction.text,
            fontFamily: font.bodyBold,
            fontSize: size === "lg" ? 15.5 : 14,
          }}
        >
          {title}
        </Text>
      </LinearGradient>
    </PressableScale>
  );
}
