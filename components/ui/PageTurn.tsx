// A page-turn entrance for the diary screens: each card swings in around its
// own left edge on a perspective, the way a page settles when you turn it.
//
// It follows the same contract as Reveal — if the animation never confirms
// completion, the component falls back to a plain visible View, so a broken
// animation layer can never blank the page.

import { motion } from "@/theme";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleProp, View, ViewStyle } from "react-native";

interface Props {
  children: React.ReactNode;
  /** ms before the turn starts (use motion.stagger multiples) */
  delay?: number;
  duration?: number;
  /** which edge the page is bound on */
  hinge?: "left" | "right";
  style?: StyleProp<ViewStyle>;
}

export function PageTurn({
  children,
  delay = 0,
  duration = 420,
  hinge = "left",
  style,
}: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let finished = false;
    try {
      Animated.timing(progress, {
        toValue: 1,
        duration,
        delay,
        // Decelerating, with the weight of paper rather than a bounce.
        easing: Easing.bezier(0.22, 0.9, 0.28, 1),
        useNativeDriver: true,
      }).start(() => {
        finished = true;
      });
    } catch {
      setFallback(true);
      return;
    }
    const safety = setTimeout(() => {
      if (!finished) setFallback(true);
    }, delay + duration + 300);
    return () => clearTimeout(safety);
  }, [progress, delay, duration]);

  if (fallback) return <View style={style}>{children}</View>;

  const sign = hinge === "left" ? 1 : -1;

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
          transform: [
            // Perspective must come first for the rotation to read as depth.
            { perspective: 900 },
            {
              rotateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [`${sign * -34}deg`, "0deg"],
              }),
            },
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [sign * -18, 0],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.96, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Stagger helper so a list of pages turns in sequence rather than together. */
export const pageDelay = (i: number, cap = 6) => motion.stagger * Math.min(i, cap) * 0.85;
