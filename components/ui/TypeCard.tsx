// The selectable "what kind of business are you?" row that opens step 1 of
// every listing wizard. Each wizard had hand-rolled its own — 42px vs 44px vs
// 46px icon tiles, 13pt vs 14.5pt titles, 18px vs 22px radios — so the same
// control was a different size in every flow. One component fixes the scale.

import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, useTheme } from "@/theme";
import React from "react";
import { Text, View } from "react-native";

/** Brand fill that carries white content in both modes (see theme/stepColors). */
const SOLID = "#0E8FA4";

export function TypeCard({
  icon,
  title,
  desc,
  selected,
  onPress,
}: {
  icon: IconName;
  title: string;
  desc?: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useTheme();

  return (
    <PressableScale
      haptic={false}
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderRadius: radius.lg,
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? t.accent : t.line,
        backgroundColor: selected ? t.accentDim : t.surface,
        marginBottom: 10,
      }}
    >
      <View
        style={{
          width: 46,
          height: 46,
          borderRadius: radius.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: selected ? SOLID : t.glass,
        }}
      >
        <Icon
          name={icon}
          size={24}
          color={selected ? "#FFFFFF" : t.accent}
          weight={selected ? "fill" : "duotone"}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14.5, fontFamily: font.bodyBold, color: t.text }}>
          {title}
        </Text>
        {desc ? (
          <Text
            style={{
              fontSize: 12,
              lineHeight: 17,
              fontFamily: font.bodyMedium,
              color: t.muted,
              marginTop: 2,
            }}
          >
            {desc}
          </Text>
        ) : null}
      </View>

      {/* radio */}
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: selected ? t.accent : t.line,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {selected ? (
          <View
            style={{ width: 11, height: 11, borderRadius: 5.5, backgroundColor: t.accent }}
          />
        ) : null}
      </View>
    </PressableScale>
  );
}
