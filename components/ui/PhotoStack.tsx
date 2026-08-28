// Full-screen photo viewer as a deck of prints.
//
// Photos sit one behind the other, slightly scaled back and offset, and the
// top one throws off to the side when you swipe — revealing the next, wrapping
// forever. It suits the Fieldnotes voice better than a paging carousel: you're
// leafing through a stack of prints, not scrolling a filmstrip.
//
// Swipe left for the next, right for the previous, down to put the stack away.
// Tapping the left or right third steps without a drag.

import { Icon } from "@/components/ui/Icon";
import { font, radius, useTheme } from "@/theme";
import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  PanResponder,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import CachedImage from "@/components/CachedImage";

export type StackPhoto = {
  key: string;
  /** remote URL (cached) */
  url?: string | null;
  /** local file URI, for uploads that haven't landed yet */
  uri?: string | null;
  caption?: string | null;
  /** small line under the caption — date, uploader, "uploading…" */
  note?: string | null;
};

/** How far the top card must travel before it counts as a throw. */
const THROW = 0.28;

export function PhotoStack({
  visible,
  photos,
  startIndex = 0,
  onClose,
  onIndexChange,
  /** actions for the photo on top — delete, tag, whatever the screen offers */
  actions,
}: {
  visible: boolean;
  photos: StackPhoto[];
  startIndex?: number;
  onClose: () => void;
  onIndexChange?: (i: number) => void;
  actions?: (photo: StackPhoto, index: number) => React.ReactNode;
}) {
  const { t } = useTheme();
  const { width, height } = useWindowDimensions();
  const [top, setTop] = useState(startIndex);

  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  // Drag distance as 0→1, used to bring the card behind forward.
  const progress = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);

  useEffect(() => {
    if (visible) {
      setTop(startIndex);
      pan.setValue({ x: 0, y: 0 });
      progress.setValue(0);
    }
  }, [visible, startIndex, pan, progress]);

  const count = photos.length;

  const step = React.useCallback(
    (dir: 1 | -1) => {
      if (count === 0) return;
      const next = (top + dir + count) % count;
      setTop(next);
      onIndexChange?.(next);
    },
    [top, count, onIndexChange],
  );

  /** Throw the top card off-screen, then swap in the next one. */
  const fling = React.useCallback(
    (dir: 1 | -1) => {
      if (busy.current) return;
      busy.current = true;
      Haptics.selectionAsync().catch(() => {});
      Animated.timing(pan, {
        toValue: { x: dir * width * 1.25, y: 0 },
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        step(dir === 1 ? -1 : 1); // throwing right reveals the previous print
        pan.setValue({ x: 0, y: 0 });
        progress.setValue(0);
        busy.current = false;
      });
    },
    [pan, progress, width, step],
  );

  const settle = React.useCallback(() => {
    Animated.parallel([
      Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true, friction: 7 }),
      Animated.spring(progress, { toValue: 0, useNativeDriver: true, friction: 7 }),
    ]).start();
  }, [pan, progress]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6,
        onPanResponderMove: (_e, g) => {
          pan.setValue({ x: g.dx, y: g.dy > 0 ? g.dy : g.dy * 0.25 });
          progress.setValue(Math.min(1, Math.abs(g.dx) / (width * THROW)));
        },
        onPanResponderRelease: (_e, g) => {
          // a downward drag puts the stack away
          if (g.dy > 120 && Math.abs(g.dx) < 80) {
            onClose();
            return;
          }
          if (Math.abs(g.dx) > width * THROW || Math.abs(g.vx) > 0.6) {
            fling(g.dx > 0 ? 1 : -1);
          } else {
            settle();
          }
        },
        onPanResponderTerminate: settle,
      }),
    [pan, progress, width, fling, settle, onClose],
  );

  if (!visible || count === 0) return null;

  const current = photos[top % count];

  // Three cards is enough to read as a deck without the cost of more.
  const layers = [0, 1, 2].map((offset) => photos[(top + offset) % count]);

  const cardW = width - 44;
  const cardH = Math.min(height * 0.62, cardW * 1.25);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(8,14,11,0.96)" }}>
        {/* top bar */}
        <View
          style={{
            flexDirection: "row", alignItems: "center", justifyContent: "space-between",
            paddingHorizontal: 18, paddingTop: 52, paddingBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: 11, fontFamily: font.bodyBold, letterSpacing: 1.4,
              textTransform: "uppercase", color: "rgba(255,255,255,0.62)",
              fontVariant: ["tabular-nums"],
            }}
          >
            {(top % count) + 1} / {count}
          </Text>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            style={{
              width: 34, height: 34, borderRadius: 17,
              backgroundColor: "rgba(255,255,255,0.14)",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="close" size={16} color="#FFFFFF" weight="bold" />
          </Pressable>
        </View>

        {/* the deck */}
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          {layers
            .map((photo, depth) => {
              const isTop = depth === 0;

              // Cards behind rise and grow as the top one is dragged away.
              const scale = isTop
                ? pan.x.interpolate({
                    inputRange: [-width, 0, width],
                    outputRange: [0.94, 1, 0.94],
                    extrapolate: "clamp",
                  })
                : progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1 - depth * 0.05, 1 - (depth - 1) * 0.05],
                  });

              const lift = isTop
                ? new Animated.Value(0)
                : progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [depth * 12, (depth - 1) * 12],
                  });

              const rotate = isTop
                ? pan.x.interpolate({
                    inputRange: [-width, 0, width],
                    outputRange: ["-9deg", "0deg", "9deg"],
                    extrapolate: "clamp",
                  })
                : "0deg";

              return (
                <Animated.View
                  key={`${photo.key}-${depth}`}
                  {...(isTop ? responder.panHandlers : {})}
                  style={{
                    position: "absolute",
                    width: cardW,
                    height: cardH,
                    borderRadius: radius.xxl,
                    overflow: "hidden",
                    backgroundColor: t.imagePlaceholder,
                    // a print border, so a dark photo still reads as a card
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.14)",
                    zIndex: 10 - depth,
                    transform: [
                      { translateX: isTop ? pan.x : 0 },
                      { translateY: isTop ? pan.y : (lift as any) },
                      { scale },
                      { rotate },
                    ],
                  }}
                >
                  {photo.url ? (
                    <CachedImage uri={photo.url} style={{ width: "100%", height: "100%" }} />
                  ) : photo.uri ? (
                    <CachedImage uri={photo.uri} style={{ width: "100%", height: "100%" }} />
                  ) : (
                    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                      <Icon name="image" size={44} color={t.faint} />
                    </View>
                  )}

                  {/* tap zones: left = previous print, right = next */}
                  {isTop && (
                    <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, flexDirection: "row" }}>
                      <Pressable style={{ width: "34%" }} onPress={() => fling(1)} />
                      <View style={{ flex: 1 }} />
                      <Pressable style={{ width: "34%" }} onPress={() => fling(-1)} />
                    </View>
                  )}
                </Animated.View>
              );
            })
            // deepest first so the top card paints last
            .reverse()}
        </View>

        {/* caption + actions for whatever is on top */}
        <View style={{ paddingHorizontal: 22, paddingBottom: 40 }}>
          {current?.caption ? (
            <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: "#FFFFFF" }} numberOfLines={1}>
              {current.caption}
            </Text>
          ) : null}
          {current?.note ? (
            <Text
              style={{ fontSize: 11, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.6)", marginTop: 2 }}
              numberOfLines={1}
            >
              {current.note}
            </Text>
          ) : null}
          <Text
            style={{
              fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.2,
              textTransform: "uppercase", color: "rgba(255,255,255,0.34)", marginTop: 10,
            }}
          >
            Swipe to leaf through · pull down to close
          </Text>
          {actions ? <View style={{ marginTop: 14 }}>{actions(current, top % count)}</View> : null}
        </View>
      </View>
    </Modal>
  );
}
