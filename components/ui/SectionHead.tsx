// Field-label section heading: icon + AAA-contrast label + a quiet pill link.
// The marigold belongs to the label on the left, so the link beside it stays
// in muted ink — same balance the pitch page strikes.

import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";
import React from "react";
import { Text, View } from "react-native";

export function SectionHead({
  icon,
  title,
  sub,
  action,
  onAction,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  /** omit both `action` and `onAction` for a heading with no link */
  action?: string;
  onAction?: () => void;
}) {
  const { t } = useTheme();
  return (
    <View style={{ paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <Icon name={icon} size={15} color={t.heading} weight="fill" />
          <Text
            style={{
              fontSize: 11, fontFamily: font.bodyBold, letterSpacing: 1.4,
              textTransform: "uppercase", color: t.heading,
            }}
          >
            {title}
          </Text>
        </View>
        {action && onAction ? (
          <PressableScale
            haptic={false}
            onPress={onAction}
            style={{
              flexDirection: "row", alignItems: "center", gap: 4,
              paddingHorizontal: 10, paddingVertical: 5,
              borderRadius: radius.pill, backgroundColor: t.surface,
              borderWidth: 1, borderColor: t.line,
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.muted }}>{action}</Text>
            <Icon name="forward" size={12} color={t.muted} weight="bold" />
          </PressableScale>
        ) : null}
      </View>
      {sub ? (
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, marginTop: 3 }}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}
