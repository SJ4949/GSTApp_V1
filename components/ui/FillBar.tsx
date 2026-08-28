// Capacity bar that fills on first paint, so "6 of 10" is felt before it's
// read. Shared by the Home trending-groups rail and the Travel Groups list so
// the same group reads identically in both places.

import { useTheme } from "@/theme";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";

export function FillBar({
  /** 0–1 */
  fill,
  color,
  delay = 0,
  height = 5,
  style,
}: {
  fill: number;
  color: string;
  delay?: number;
  height?: number;
  style?: { marginBottom?: number; marginTop?: number };
}) {
  const { t } = useTheme();
  const grow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Width can't take the native driver, but this is a 5px view animating
    // once — the cost is nil.
    const anim = Animated.timing(grow, {
      toValue: Math.max(0, Math.min(1, fill)),
      duration: 620,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [grow, fill, delay]);

  const width = grow.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View
      style={[
        { height, borderRadius: height / 2, backgroundColor: t.glass, overflow: "hidden" },
        style,
      ]}
    >
      <Animated.View
        style={{ width, height: "100%", borderRadius: height / 2, backgroundColor: color }}
      />
    </View>
  );
}
