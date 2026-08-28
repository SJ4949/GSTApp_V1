// Shared chat furniture for the personal account: header, bubbles, composer
// and the attachment sheet. The four chat screens (booking, group, p2p, Mango)
// each hand-rolled these with coloured bands and emoji tiles; this gives them
// one voice and one set of motion rules.

import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Sheet, SheetRow } from "@/components/ui/Sheet";
import { font, radius, space, useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ── Header ───────────────────────────────────────────────────────────────

export function ChatHeader({
  title,
  sub,
  /** initials for the avatar disc; omit for an icon instead */
  initials,
  icon,
  /** green dot + "Online" under the name */
  online,
  actions,
  onBack,
}: {
  title: string;
  sub?: string;
  initials?: string;
  icon?: IconName;
  online?: boolean;
  actions?: { icon: IconName; onPress: () => void }[];
  onBack?: () => void;
}) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row", alignItems: "center", gap: 10,
        paddingHorizontal: space.lg, paddingVertical: 10,
        backgroundColor: t.ground,
        borderBottomWidth: 1, borderBottomColor: t.line,
      }}
    >
      <TouchableOpacity
        onPress={onBack ?? (() => router.back())}
        activeOpacity={0.7}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={{
          width: 32, height: 32, borderRadius: 16,
          backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
          alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name="back" size={15} color={t.text} weight="bold" />
      </TouchableOpacity>

      <View
        style={{
          width: 38, height: 38, borderRadius: 19, backgroundColor: t.accentDim,
          alignItems: "center", justifyContent: "center",
        }}
      >
        {initials ? (
          <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.heading }}>{initials}</Text>
        ) : (
          <Icon name={icon ?? "person"} size={18} color={t.accent} />
        )}
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13.5, fontFamily: font.bodyBold, color: t.text }} numberOfLines={1}>
          {title}
        </Text>
        {online ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.ok }} />
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.ok }}>Online</Text>
          </View>
        ) : sub ? (
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }} numberOfLines={1}>
            {sub}
          </Text>
        ) : null}
      </View>

      {actions?.map((a, i) => (
        <TouchableOpacity
          key={i}
          onPress={a.onPress}
          activeOpacity={0.7}
          hitSlop={8}
          style={{
            width: 32, height: 32, borderRadius: 16,
            backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon name={a.icon} size={15} color={t.muted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Messages ─────────────────────────────────────────────────────────────

/** Bubbles arrive from their own side of the thread, not from nowhere. */
export function MessageIn({ mine, children }: { mine: boolean; children: React.ReactNode }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(p, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [p]);
  return (
    <Animated.View
      style={{
        opacity: p,
        transform: [
          { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [mine ? 22 : -22, 0] }) },
          { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

export function ChatBubble({
  mine,
  text,
  time,
  initials,
  /** small label above the bubble in group threads */
  author,
  children,
}: {
  mine: boolean;
  text?: string;
  time?: string;
  initials?: string;
  author?: string;
  children?: React.ReactNode;
}) {
  const { t } = useTheme();
  return (
    <MessageIn mine={mine}>
      <View style={{ flexDirection: mine ? "row-reverse" : "row", gap: 8, alignItems: "flex-end" }}>
        {!mine && initials ? (
          <View
            style={{
              width: 28, height: 28, borderRadius: 14, backgroundColor: t.accentDim,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.heading }}>{initials}</Text>
          </View>
        ) : null}

        <View
          style={{
            maxWidth: "76%",
            backgroundColor: mine ? t.accent : t.surface,
            borderRadius: radius.lg,
            borderBottomRightRadius: mine ? 4 : radius.lg,
            borderBottomLeftRadius: mine ? radius.lg : 4,
            borderWidth: mine ? 0 : 1,
            borderColor: t.line,
            paddingHorizontal: 11,
            paddingVertical: 9,
          }}
        >
          {author && !mine ? (
            <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: t.heading, marginBottom: 2 }}>
              {author}
            </Text>
          ) : null}
          {text ? (
            <Text
              style={{
                fontSize: 12.5, lineHeight: 18, fontFamily: font.body,
                color: mine ? t.onAccent : t.text,
              }}
            >
              {text}
            </Text>
          ) : null}
          {children}
          {time ? (
            <Text
              style={{
                fontSize: 8.5, fontFamily: font.bodyMedium, marginTop: 4,
                color: mine ? "rgba(255,255,255,0.72)" : t.faint,
                alignSelf: "flex-end",
              }}
            >
              {time}
            </Text>
          ) : null}
        </View>
      </View>
    </MessageIn>
  );
}

/** Centred hairline note — "You follow each other", date separators. */
export function SystemNote({ children }: { children: React.ReactNode }) {
  const { t } = useTheme();
  return (
    <View style={{ alignItems: "center" }}>
      <View
        style={{
          backgroundColor: t.glass, borderRadius: radius.pill,
          borderWidth: 1, borderColor: t.lineSoft,
          paddingHorizontal: 12, paddingVertical: 4,
        }}
      >
        <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted }}>{children}</Text>
      </View>
    </View>
  );
}

/** Three dots breathing in sequence while the other side types. */
export function TypingDots({ tone }: { tone?: string }) {
  const { t } = useTheme();
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    const loops = dots.map((d, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 140),
          Animated.timing(d, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(d, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.delay(280 - i * 140),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
      {dots.map((d, i) => (
        <Animated.View
          key={i}
          style={{
            width: 6, height: 6, borderRadius: 3,
            backgroundColor: tone ?? t.accent,
            opacity: d.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
            transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }],
          }}
        />
      ))}
    </View>
  );
}

// ── Composer ─────────────────────────────────────────────────────────────

export function Composer({
  value,
  onChange,
  onSend,
  onAttach,
  placeholder = "Message…",
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onAttach?: () => void;
  placeholder?: string;
}) {
  const { t } = useTheme();
  const ready = value.trim().length > 0;

  // The send button wakes up when there's something to send.
  const wake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(wake, { toValue: ready ? 1 : 0, useNativeDriver: true, friction: 6 }).start();
  }, [ready, wake]);

  return (
    <View
      style={{
        flexDirection: "row", alignItems: "center", gap: 8,
        paddingHorizontal: 10, paddingVertical: 8,
        borderTopWidth: 1, borderTopColor: t.line,
        backgroundColor: t.surface,
      }}
    >
      {onAttach ? (
        <TouchableOpacity
          onPress={onAttach}
          activeOpacity={0.75}
          style={{
            width: 36, height: 36, borderRadius: 18, backgroundColor: t.glass,
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon name="attach" size={17} color={t.muted} />
        </TouchableOpacity>
      ) : null}

      <TextInput
        placeholder={placeholder}
        placeholderTextColor={t.faint}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSend}
        returnKeyType="send"
        style={{
          flex: 1, backgroundColor: t.ground, borderRadius: radius.pill,
          borderWidth: 1, borderColor: t.line,
          paddingHorizontal: 14, paddingVertical: 9,
          fontSize: 12.5, fontFamily: font.body, color: t.text,
        }}
      />

      <Animated.View style={{ transform: [{ scale: wake.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
        <PressableScale
          onPress={onSend}
          disabled={!ready}
          style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: ready ? t.accent : t.glass,
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon name="send" size={16} color={ready ? t.onAccent : t.faint} weight="fill" />
        </PressableScale>
      </Animated.View>
    </View>
  );
}

/** Horizontal row of suggestion chips above the composer. */
export function QuickChips({
  chips,
}: {
  chips: { icon: IconName; label: string; onPress?: () => void }[];
}) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row", flexWrap: "nowrap", gap: 6,
        paddingHorizontal: 10, paddingVertical: 7,
        borderTopWidth: 1, borderTopColor: t.lineSoft,
      }}
    >
      {chips.map((chip) => (
        <TouchableOpacity
          key={chip.label}
          onPress={chip.onPress}
          activeOpacity={0.75}
          style={{
            flexDirection: "row", alignItems: "center", gap: 5,
            paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill,
            backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
          }}
        >
          <Icon name={chip.icon} size={11} color={t.heading} weight="fill" />
          <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.muted }}>{chip.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Attachment sheet ─────────────────────────────────────────────────────

export const ATTACHMENTS: { icon: IconName; label: string; sub: string; tone: "accent" | "sky" | "quiet" }[] = [
  { icon: "camera", label: "Camera", sub: "Take a photo or video", tone: "accent" },
  { icon: "image", label: "Photo library", sub: "Share from your gallery", tone: "sky" },
  { icon: "file", label: "Document", sub: "Share a PDF, doc or file", tone: "quiet" },
  { icon: "mappin", label: "Location", sub: "Share your current location", tone: "quiet" },
];

export function AttachmentSheet({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (label: string) => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title="Share attachment">
      {ATTACHMENTS.map((a, i) => (
        <SheetRow
          key={a.label}
          icon={a.icon}
          tone={a.tone}
          title={a.label}
          sub={a.sub}
          last={i === ATTACHMENTS.length - 1}
          onPress={() => { onClose(); onPick(a.label); }}
        />
      ))}
    </Sheet>
  );
}
