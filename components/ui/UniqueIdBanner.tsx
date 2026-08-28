// The "your permanent public ID" card that opens step 1 of every listing
// wizard. Each wizard had drawn its own — different type sizes, monospace vs
// display, per-wizard brand colours — so the same information looked like a
// different feature in each flow. One component, one look.

import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, useTheme } from "@/theme";
import React, { useState } from "react";
// expo-clipboard is not a dependency here; the RN export is what the wizards
// already use.
import { Clipboard, Text, View } from "react-native";

export function UniqueIdBanner({
  label,
  id,
}: {
  /** e.g. "Your unique guide ID" */
  label: string;
  id: string;
}) {
  const { t } = useTheme();
  const [copied, setCopied] = useState(false);

  const copy = () => {
    Clipboard.setString(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        borderRadius: radius.lg,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 16,
        backgroundColor: t.warmDim,
        borderWidth: 1,
        borderColor: t.warm,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 10,
            fontFamily: font.bodyBold,
            letterSpacing: 1.4,
            textTransform: "uppercase",
            color: t.warm,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            fontSize: 15,
            fontFamily: font.display,
            color: t.text,
            marginTop: 3,
            letterSpacing: 0.5,
            fontVariant: ["tabular-nums"],
          }}
        >
          {id}
        </Text>
      </View>
      <PressableScale
        onPress={copy}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
          borderRadius: radius.sm,
          paddingHorizontal: 12,
          paddingVertical: 7,
          backgroundColor: copied ? t.ok : "#0E8FA4",
        }}
      >
        <Icon name={copied ? "check" : "copy"} size={13} color="#FFFFFF" weight="bold" />
        <Text style={{ color: "#FFFFFF", fontSize: 12, fontFamily: font.bodyBold }}>
          {copied ? "Copied" : "Copy ID"}
        </Text>
      </PressableScale>
    </View>
  );
}
