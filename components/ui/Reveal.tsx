// Staggered fade-and-rise entrance built on core RN Animated with a hard
// visibility guarantee: if the animation hasn't CONFIRMED completion shortly
// after its window (driver broken, module missing, anything), the component
// snaps to a plain, fully-visible View via React state. Content can never
// be blanked by an animation failure.

import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleProp, View, ViewStyle } from "react-native";

interface Props {
  children: React.ReactNode;
  /** ms before the entrance starts (use motion.stagger multiples) */
  delay?: number;
  duration?: number;
  /** how far the content rises from, in px */
  offset?: number;
  style?: StyleProp<ViewStyle>;
}

export function Reveal({
  children,
  delay = 0,
  duration = 320,
  offset = 14,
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
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        finished = true;
      });
    } catch {
      setFallback(true);
      return;
    }
    // Safety net: animation window elapsed with no completion callback →
    // assume the animation layer is broken and show content plainly.
    const safety = setTimeout(() => {
      if (!finished) setFallback(true);
    }, delay + duration + 300);
    return () => clearTimeout(safety);
  }, [progress, delay, duration]);

  if (fallback) {
    return <View style={style}>{children}</View>;
  }

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [offset, 0],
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
