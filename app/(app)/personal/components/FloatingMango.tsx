import { router, usePathname } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, PanResponder, Text, TouchableOpacity, View } from "react-native";
import { P } from "../tokens";

const { width, height } = Dimensions.get("window");

export default function FloatingMango() {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const position = useRef(new Animated.ValueXY({ x: width - 76, y: height - 220 })).current;
  const dragStart = useRef({ x: width - 76, y: height - 220 });
  const isDragging = useRef(false);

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
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            borderBottomRightRadius: 4,
            padding: 9,
            shadowColor: "#000",
            shadowOpacity: 0.12,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <TouchableOpacity onPress={() => setOpen(false)} style={{ position: "absolute", right: 6, top: 4, zIndex: 2 }}>
            <Text style={{ fontSize: 12, color: P.muted }}>✕</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 11, fontWeight: "800", color: P.coral }}>🐒 Mango</Text>
          <Text style={{ fontSize: 10, color: P.text, lineHeight: 14, marginTop: 2 }}>
            Ask me to plan, search, book, or jump to any screen.
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/mango-chat")}
            style={{ alignSelf: "flex-start", marginTop: 7, backgroundColor: P.coralBg, borderWidth: 1, borderColor: P.coralLight, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 }}
          >
            <Text style={{ fontSize: 9, color: P.coral, fontWeight: "700" }}>Open chat</Text>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/(app)/personal/mango-chat")}
        onLongPress={() => setOpen((v) => !v)}
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          borderWidth: 3,
          borderColor: "#fff",
          backgroundColor: P.coral,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: P.coral,
          shadowOpacity: 0.35,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Text style={{ fontSize: 24 }}>🐒</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
