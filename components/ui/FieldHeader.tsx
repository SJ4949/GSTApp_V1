// The header for personal (Fieldnotes) detail screens: back arrow, title, an
// optional counter/subtitle, and room for one or two actions on the right.
//
// The old personal screens each rolled their own coloured band. Fieldnotes
// keeps detail screens on the sand ground and lets a hairline carry the
// separation, so content starts at the top of the page instead of below a
// slab of colour. Business screens keep their gradient band — see
// ScreenHeader.

import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export function FieldHeader({
  title,
  sub,
  onBack,
  right,
  /** hairline under the header; drop it when the content below is a photo */
  divider = true,
}: {
  title: string;
  sub?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  divider?: boolean;
}) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row", alignItems: "center", gap: 12,
        paddingHorizontal: space.lg, paddingVertical: 12,
        backgroundColor: t.ground,
        borderBottomWidth: divider ? 1 : 0, borderBottomColor: t.lineSoft,
      }}
    >
      <TouchableOpacity
        onPress={onBack ?? (() => router.back())}
        activeOpacity={0.7}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={{
          width: 34, height: 34, borderRadius: 17,
          backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
          alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name="back" size={16} color={t.text} weight="bold" />
      </TouchableOpacity>

      <View style={{ flex: 1 }}>
        <Text
          style={{ fontSize: 16, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.35 }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {sub ? (
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted }} numberOfLines={1}>
            {sub}
          </Text>
        ) : null}
      </View>

      {right}
    </View>
  );
}

/** Round (or labelled) action button for the header's right side. */
export function HeaderAction({
  icon, onPress, tone = "quiet", label,
}: {
  icon: IconName;
  onPress: () => void;
  /** "solid" for the one primary action, "quiet" for the rest */
  tone?: "solid" | "quiet";
  label?: string;
}) {
  const { t } = useTheme();
  const solid = tone === "solid";

  if (label) {
    return (
      <PressableScale
        onPress={onPress}
        style={{
          flexDirection: "row", alignItems: "center", gap: 5,
          paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.pill,
          backgroundColor: solid ? t.accent : t.surface,
          borderWidth: 1, borderColor: solid ? t.accent : t.line,
        }}
      >
        <Icon name={icon} size={13} color={solid ? t.onAccent : t.heading} weight="bold" />
        <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: solid ? t.onAccent : t.text }}>
          {label}
        </Text>
      </PressableScale>
    );
  }

  return (
    <PressableScale
      onPress={onPress}
      style={{
        width: 34, height: 34, borderRadius: 17,
        backgroundColor: solid ? t.accent : t.surface,
        borderWidth: 1, borderColor: solid ? t.accent : t.line,
        alignItems: "center", justifyContent: "center",
      }}
    >
      <Icon name={icon} size={16} color={solid ? t.onAccent : t.text} weight="bold" />
    </PressableScale>
  );
}
