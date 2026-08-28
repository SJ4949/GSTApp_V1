// Standard pushed-screen header: the Alpenglow gradient band with a back
// button, title and optional subtitle. Same band in both modes — it's the
// "you are here" signature every screen shares.
//
// This is the BUSINESS header. The personal account's detail screens use
// FieldHeader instead — Fieldnotes keeps them on the sand ground rather than
// under a slab of colour.

import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, headerGradient, radius } from "@/theme";
import React from "react";
import { Text, View } from "react-native";

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** optional trailing element (action button, count, etc.) */
  right?: React.ReactNode;
  /** pad for the status bar — off when the screen already sits in a SafeAreaView */
  safeTop?: boolean;
}

export function ScreenHeader({ title, subtitle, onBack, right, safeTop = false }: Props) {
  return (
    <GradientHeader safeTop={safeTop}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {onBack ? (
          <PressableScale
            haptic={false}
            onPress={onBack}
            style={{
              width: 30,
              height: 30,
              borderRadius: radius.pill,
              backgroundColor: "rgba(151,178,255,0.14)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="back" size={15} color={headerGradient.text} />
          </PressableScale>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 17, fontFamily: font.display, color: headerGradient.text }}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
    </GradientHeader>
  );
}
