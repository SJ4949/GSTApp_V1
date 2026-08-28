import { router, usePathname } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Easing, PanResponder, Text, TouchableOpacity, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { font, radius, useTheme } from "@/theme";

const { width, height } = Dimensions.get("window");

export default function FloatingMango() {
  const { t } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const position = useRef(new Animated.ValueXY({ x: width - 76, y: height - 220 })).current;
  const dragStart = useRef({ x: width - 76, y: height - 220 });
  const bob = useRef(new Animated.Value(0)).current;
  const isDragging = useRef(false);

  // Idle bob — decorative only; if it never runs the bubble simply sits still.
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    try { loop.start(); } catch {}
    return () => loop.stop();
  }, [bob]);

  // Auto-dismiss the tooltip after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dy) > 4 || Math.abs(gesture.dx) > 4,
      onPanResponderGrant: () => {
        isDragging.current = false;
        dragStart.current = (position as any).__getValue();
      },
      onPanResponderMove: (_, gesture) => {
        if (Math.abs(gesture.dy) > 5 || Math.abs(gesture.dx) > 5) {
          isDragging.current = true;
        }
        const nextX = Math.max(10, Math.min(width - 66, dragStart.current.x + gesture.dx));
        const nextY = Math.max(84, Math.min(height - 130, dragStart.current.y + gesture.dy));
        position.setValue({ x: nextX, y: nextY });
      },
      onPanResponderRelease: (_, gesture) => {
        if (!isDragging.current || (Math.abs(gesture.dy) < 5 && Math.abs(gesture.dx) < 5)) {
          router.push("/(app)/personal/mango-chat");
        }
        isDragging.current = false;
      },
    }),
  ).current;

  // Show on all personal/app screens except the mango chat itself
  const isMangoChat = pathname.includes("/personal/mango-chat");
  if (isMangoChat) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{ position: "absolute", transform: position.getTranslateTransform(), zIndex: 100 }}
      {...panResponder.panHandlers}
    >
      {open && (
        <View
          style={{
            position: "absolute",
            right: 54,
            bottom: 54,
            width: 184,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.line,
            borderRadius: radius.lg,
            borderBottomRightRadius: 4,
            padding: 9,
            shadowColor: "#000",
            shadowOpacity: 0.12,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <TouchableOpacity onPress={() => setOpen(false)} style={{ position: "absolute", right: 6, top: 4, zIndex: 2 }}>
            <Icon name="close" size={12} color={t.muted} weight="bold" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Icon name="sparkle" size={12} color={t.accent} weight="fill" />
            <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.heading }}>Mango</Text>
          </View>
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15, marginTop: 3 }}>
            Ask me to plan, search, book, or jump to any screen.
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/mango-chat")}
            style={{ alignSelf: "flex-start", marginTop: 7, backgroundColor: t.accentDim, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}
          >
            <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.heading }}>Open chat</Text>
          </TouchableOpacity>
        </View>
      )}
      <Animated.View
        style={{
          transform: [
            { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [-3, 4] }) },
          ],
        }}
      >
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/(app)/personal/mango-chat")}
        onLongPress={() => setOpen((v) => !v)}
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          borderWidth: 3,
          borderColor: t.surface,
          backgroundColor: t.accent,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: t.accent,
          shadowOpacity: 0.35,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Icon name="sparkle" size={24} color={t.onAccent} weight="fill" />
      </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}
