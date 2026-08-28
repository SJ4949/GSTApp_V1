// Shared form pieces for the settings and wizard screens: labelled inputs,
// toggle rows, chips, section labels and the Cancel/Save footer. Every screen
// that edits business data is built from these, so spacing, focus states and
// typography stay identical everywhere.

import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, IconName } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";
import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleProp,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

/** Uppercase section label in the AAA-contrast heading tone. */
export function SectionLabel({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { t } = useTheme();
  return (
    <View style={[{ marginTop: space.md, marginBottom: space.sm }, style]}>
      <Text
        style={{
          fontSize: 10,
          fontFamily: font.bodyBold,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          color: t.heading,
          paddingBottom: 4,
          borderBottomWidth: 1,
          borderBottomColor: t.lineSoft,
        }}
      >
        {children}
      </Text>
    </View>
  );
}

/** Labelled text input with an accent focus ring. */
export function Field({
  label,
  hint,
  required,
  style,
  ...inputProps
}: {
  label: string;
  hint?: string;
  required?: boolean;
  style?: StyleProp<ViewStyle>;
} & TextInputProps) {
  const { t } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[{ marginBottom: 12 }, style]}>
      <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.muted, marginBottom: 5 }}>
        {label}
        {required ? <Text style={{ color: t.bad }}> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor={t.faint}
        {...inputProps}
        onFocus={(e) => { setFocused(true); inputProps.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); inputProps.onBlur?.(e); }}
        style={[
          {
            backgroundColor: t.surface,
            borderWidth: 1.5,
            borderColor: focused ? t.accent : t.line,
            borderRadius: radius.md,
            paddingHorizontal: 12,
            paddingVertical: 10,
            fontSize: 13,
            fontFamily: font.bodyMedium,
            color: t.text,
          },
          inputProps.multiline ? { minHeight: 80, textAlignVertical: "top" } : null,
        ]}
      />
      {hint ? (
        <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.faint, marginTop: 4 }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/** Row with a title, sub-line and a sliding switch. */
export function ToggleRow({
  label,
  sub,
  value,
  onChange,
  icon,
}: {
  label: string;
  sub?: string;
  value: boolean;
  onChange: (next: boolean) => void;
  icon?: IconName;
}) {
  const { t } = useTheme();
  return (
    <GlassCard
      padded={false}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 11,
        marginBottom: 8,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: radius.sm,
            backgroundColor: t.accentDim,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={icon} size={16} color={t.accent} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>{label}</Text>
        {sub ? (
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>{sub}</Text>
        ) : null}
      </View>
      <Switch value={value} onChange={onChange} />
    </GlassCard>
  );
}

/** Bare sliding switch — accent when on. */
export function Switch({ value, onChange }: { value: boolean; onChange: (next: boolean) => void }) {
  const { t } = useTheme();
  return (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      activeOpacity={0.8}
      style={{
        width: 38,
        height: 22,
        borderRadius: 11,
        backgroundColor: value ? t.accent : t.line,
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: "#fff",
          position: "absolute",
          left: value ? 18 : 2,
        }}
      />
    </TouchableOpacity>
  );
}

/** Selectable pill — the standard choice chip across wizards and filters. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  const { t } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: selected ? t.accent : t.line,
        backgroundColor: selected ? t.accent : t.surface,
      }}
    >
      {icon ? <Icon name={icon} size={12} color={selected ? t.onAccent : t.muted} /> : null}
      <Text
        style={{
          fontSize: 11,
          fontFamily: font.bodySemi,
          color: selected ? t.onAccent : t.muted,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/** Cancel / Save footer pair used by every settings screen. */
export function SaveBar({
  onCancel,
  onSave,
  saving,
  saveLabel = "Save",
  cancelLabel = "Cancel",
}: {
  onCancel: () => void;
  onSave: () => void;
  saving?: boolean;
  saveLabel?: string;
  cancelLabel?: string;
}) {
  const { t } = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
      <TouchableOpacity
        onPress={onCancel}
        style={{
          flex: 1,
          borderWidth: 1.5,
          borderColor: t.line,
          borderRadius: radius.md,
          padding: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.muted }}>
          {cancelLabel}
        </Text>
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        {saving ? (
          <View style={{ padding: 12, alignItems: "center" }}>
            <ActivityIndicator size="small" color={t.accent} />
          </View>
        ) : (
          <NeonButton title={saveLabel} tone="blue" size="lg" onPress={onSave} />
        )}
      </View>
    </View>
  );
}

/** Tinted note strip — info (accent), tip (warm), success (ok), warning (bad). */
export function NoteCard({
  tone = "accent",
  icon,
  children,
}: {
  tone?: "accent" | "warm" | "ok" | "bad";
  icon?: IconName;
  children: React.ReactNode;
}) {
  const { t } = useTheme();
  const map = {
    accent: { line: t.accent, tint: t.accent },
    warm: { line: t.warm, tint: t.warm },
    ok: { line: t.ok, tint: t.ok },
    bad: { line: t.bad, tint: t.bad },
  } as const;
  const c = map[tone];

  return (
    <GlassCard
      padded={false}
      style={{
        borderLeftWidth: 3,
        borderLeftColor: c.line,
        padding: 10,
        flexDirection: "row",
        gap: 8,
        marginBottom: 12,
      }}
    >
      {icon ? <Icon name={icon} size={14} color={c.tint} weight="fill" /> : null}
      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15, flex: 1 }}>
        {children}
      </Text>
    </GlassCard>
  );
}

/** Tappable row with icon, label, value and a chevron. */
export function LinkRow({
  icon,
  label,
  value,
  onPress,
  actionLabel,
  muted,
}: {
  icon?: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
  actionLabel?: string;
  muted?: boolean;
}) {
  const { t } = useTheme();
  return (
    <PressableScale haptic={false} onPress={onPress}>
      <GlassCard
        padded={false}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 9,
          padding: 10,
          marginBottom: 8,
        }}
      >
        {icon ? (
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: radius.sm,
              backgroundColor: t.accentDim,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={icon} size={16} color={t.accent} />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 10,
              fontFamily: font.bodyBold,
              color: t.muted,
              textTransform: "uppercase",
              letterSpacing: 0.8,
            }}
          >
            {label}
          </Text>
          {value ? (
            <Text
              style={{
                fontSize: 12,
                fontFamily: font.bodySemi,
                color: muted ? t.faint : t.text,
              }}
            >
              {value}
            </Text>
          ) : null}
        </View>
        {actionLabel ? (
          <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.accent }}>
            {actionLabel}
          </Text>
        ) : (
          <Icon name="forward" size={13} color={t.faint} />
        )}
      </GlassCard>
    </PressableScale>
  );
}
