// Fieldnotes header — the personal account's answer to the business
// GradientHeader. Business uses a flat dark band because a dashboard should
// say "you are here"; a traveller's home should say "you are going there", so
// the header IS the place: a real photo from the user's own content, drifting
// slowly behind the greeting.
//
// With no photo yet — a new account, or a URL that won't load — it falls back
// to the contour ground rather than to black. See ContourBackdrop.

import { font } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleProp,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import CachedImage from "@/components/CachedImage";
import { ContourBackdrop } from "@/components/ui/ContourBackdrop";

/** Scrim so white type stays legible on any photograph. */
const SCRIM = ["rgba(10,18,14,0.50)", "rgba(10,18,14,0.05)", "rgba(10,18,14,0.82)"] as const;

/**
 * The contour ground is already dark by construction, so it needs only a
 * whisper of scrim — the photo weight would smother its marigold horizon.
 */
const SCRIM_CONTOUR = ["rgba(10,18,14,0.26)", "rgba(10,18,14,0)", "rgba(10,18,14,0.42)"] as const;

export function PhotoHeader({
  uri,
  height = 196,
  children,
  style,
  scrollY,
}: {
  /** photo to sit behind the content; falls back to the contour ground */
  uri?: string | null;
  height?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /**
   * Scroll offset of the list below. When supplied the photo parallaxes at
   * half speed and stretches on overscroll, so the header feels attached to
   * the page rather than painted behind it.
   */
  scrollY?: Animated.Value;
}) {
  const { width } = useWindowDimensions();
  const [failed, setFailed] = useState(false);
  const showPhoto = !!uri && !failed;

  // A new URL deserves a fresh attempt.
  useEffect(() => setFailed(false), [uri]);

  // Slow Ken Burns drift. Native driver only, and purely decorative — if it
  // never runs the header still renders at scale 1.
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!showPhoto) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 18000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 18000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    try {
      loop.start();
    } catch {}
    return () => loop.stop();
  }, [drift, showPhoto]);

  const kenScale = drift.interpolate({ inputRange: [0, 1], outputRange: [1.06, 1.16] });
  const kenShift = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });

  // Parallax: the photo rises at half the speed of the content, and pulling
  // down past the top stretches it instead of exposing the ground behind.
  const parallax = scrollY
    ? scrollY.interpolate({
        inputRange: [-height, 0, height],
        outputRange: [height / 2, 0, -height / 2],
        extrapolateLeft: "extend",
        extrapolateRight: "clamp",
      })
    : new Animated.Value(0);

  const stretch = scrollY
    ? scrollY.interpolate({
        inputRange: [-height, 0],
        outputRange: [1.6, 1],
        extrapolate: "clamp",
      })
    : new Animated.Value(1);

  // Content settles into the scrim as it scrolls away, rather than sliding
  // out from under it at full strength.
  const contentFade = scrollY
    ? scrollY.interpolate({
        inputRange: [0, height * 0.72],
        outputRange: [1, 0],
        extrapolate: "clamp",
      })
    : new Animated.Value(1);

  return (
    <View style={[{ height, overflow: "hidden", backgroundColor: "#16241E" }, style]}>
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          transform: [{ translateY: parallax }, { scale: stretch }],
        }}
      >
        {showPhoto ? (
          <Animated.View
            style={{
              flex: 1,
              transform: [{ scale: kenScale }, { translateX: kenShift }],
            }}
          >
            <CachedImage
              uri={uri}
              style={{ width: "100%", height: "100%" }}
              onError={() => setFailed(true)}
            />
          </Animated.View>
        ) : (
          <ContourBackdrop width={width} height={height} />
        )}
      </Animated.View>

      <LinearGradient
        colors={showPhoto ? SCRIM : SCRIM_CONTOUR}
        locations={[0, 0.42, 1]}
        pointerEvents="none"
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />

      <Animated.View
        style={{ flex: 1, justifyContent: "space-between", padding: 14, opacity: contentFade }}
      >
        {children}
      </Animated.View>
    </View>
  );
}

/** Small uppercase caption used over the header photo (place, countdown). */
export const headerCaption = {
  fontSize: 9.5,
  fontFamily: font.bodyBold,
  letterSpacing: 1.3,
  textTransform: "uppercase" as const,
  color: "rgba(255,255,255,0.82)",
};
