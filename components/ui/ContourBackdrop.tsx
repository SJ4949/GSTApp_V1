// The Fieldnotes ground for anywhere a photograph is missing — a brand-new
// account, a trip with no cover yet, an image URL that fails to load. The
// pitch page draws stacked ridgelines behind the whole document; this is the
// same texture (same sine sum, same weights) sized for a header band, over a
// juniper gradient with a low marigold horizon so white type still reads.
//
// Deliberately NOT a photo: a stock mountain would be a lie about the user's
// own content. A survey texture says "nothing here yet" without apologising.

import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from "react-native-svg";

/** Juniper ground, deep enough that white type clears AAA at every point. */
const GROUND = ["#1B2E25", "#16241E", "#0B1310"] as const;

/**
 * One ridgeline, value-noise style: three sines of different periods summed.
 * Identical coefficients to the pitch page so the texture matches exactly.
 */
function ridge(band: number, w: number, h: number, bands: number): string {
  const base = (h / (bands - 4)) * band - h * 0.12;
  let d = "";
  for (let x = 0; x <= w; x += 8) {
    const y =
      base +
      Math.sin(x * 0.0062 + band * 0.55) * 24 +
      Math.sin(x * 0.0135 + band * 1.25) * 11 +
      Math.sin(x * 0.0031 - band * 0.35) * 33;
    d += `${x === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export function ContourBackdrop({
  width,
  height,
  /** slow horizontal drift, so it breathes like the Ken Burns photo does */
  animated = true,
}: {
  width: number;
  height: number;
  animated?: boolean;
}) {
  const BANDS = 16;
  // The lines are drawn wider than the view so the drift never exposes an edge.
  const w = Math.max(width, 1) * 1.18;

  const paths = useMemo(
    () => Array.from({ length: BANDS }, (_, i) => ridge(i, w, height, BANDS)),
    [w, height],
  );

  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 26000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 26000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    try {
      loop.start();
    } catch {}
    return () => loop.stop();
  }, [drift, animated]);

  const shift = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -width * 0.14] });

  return (
    <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} pointerEvents="none">
      <LinearGradient
        colors={GROUND}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />

      <Animated.View style={{ flex: 1, transform: [{ translateX: shift }] }}>
        <Svg width={w} height={height}>
          <Defs>
            {/* a marigold sun low on the right — the only warm note */}
            <RadialGradient id="glow" cx="78%" cy="86%" rx="62%" ry="88%">
              <Stop offset="0" stopColor="#E39A12" stopOpacity="0.30" />
              <Stop offset="0.55" stopColor="#E39A12" stopOpacity="0.09" />
              <Stop offset="1" stopColor="#E39A12" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width={w} height={height} fill="url(#glow)" />
          {paths.map((d, i) => (
            <Path
              key={i}
              d={d}
              stroke="#C6DECE"
              // Lines fade with depth, so the band reads as receding ranges
              // rather than as wallpaper.
              strokeOpacity={0.05 + (i / BANDS) * 0.11}
              strokeWidth={1.1}
              fill="none"
            />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}
