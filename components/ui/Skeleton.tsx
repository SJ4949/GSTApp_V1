// Loading placeholder shaped like the content it becomes. Gentle opacity
// pulse (reanimated) instead of a lone full-screen spinner.

import { radius as r, useTheme } from "@/theme";
import React, { useEffect, useRef } from "react";
import { Animated as RNAnimated, DimensionValue, Easing, StyleProp, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface Props {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({ width = "100%", height = 16, radius = r.sm, style }: Props) {
  const { t } = useTheme();
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.45, { duration: 750 }), -1, true);
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: t.glass,
          borderWidth: 1,
          borderColor: t.lineSoft,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

/** Convenience stack of skeleton rows, e.g. while a list loads. */
export function SkeletonGroup({ rows = 3, height = 56 }: { rows?: number; height?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={height} radius={r.md} style={{ marginBottom: 8 }} />
      ))}
    </>
  );
}

// ── Composed skeletons ───────────────────────────────────────────────────
// The rows above are enough for a uniform list. Where the real card has a
// distinct shape (avatar + two lines + a chip), building the placeholder from
// parts means the layout doesn't jump when the data lands. These share one
// pulse per card, on core Animated so a card can drive many blocks at once.

/** One breathing value to hand to every SkeletonBlock in a card. */
export function useSkeletonPulse(delay = 0) {
  const pulse = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    const loop = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(pulse, {
          toValue: 1, duration: 750, delay,
          easing: Easing.inOut(Easing.quad), useNativeDriver: true,
        }),
        RNAnimated.timing(pulse, {
          toValue: 0, duration: 750,
          easing: Easing.inOut(Easing.quad), useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, delay]);

  return pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.9] });
}

export function SkeletonBlock({
  w, h, mt = 0, round, opacity,
}: {
  w: DimensionValue;
  h: number;
  mt?: number;
  /** defaults to a pill; pass a number for square-ish blocks */
  round?: number;
  opacity: RNAnimated.AnimatedInterpolation<number>;
}) {
  const { t } = useTheme();
  return (
    <RNAnimated.View
      style={{
        width: w, height: h, marginTop: mt,
        borderRadius: round ?? h / 2,
        backgroundColor: t.glass,
        opacity,
      }}
    />
  );
}

/** Card-shaped wrapper so skeletons sit on the same surface as real cards. */
export function SkeletonCard({ children }: { children: React.ReactNode }) {
  const { t } = useTheme();
  return (
    <View
      style={{
        backgroundColor: t.surface, borderRadius: r.xl,
        borderWidth: 1, borderColor: t.line, padding: 12,
      }}
    >
      {children}
    </View>
  );
}
