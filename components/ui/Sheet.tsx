// Bottom sheet for the personal screens: a grab handle, a title, and rows.
// The old screens each hand-rolled this with a white slab and emoji tiles.

import { Icon, IconName } from "@/components/ui/Icon";
import { font, radius, useTheme } from "@/theme";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

export function Sheet({
  visible, onClose, title, sub, children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  const { t } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity
        style={{ flex: 1, backgroundColor: "rgba(10,18,14,0.5)" }}
        activeOpacity={1}
        onPress={onClose}
      />
      <View
        style={{
          backgroundColor: t.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
          paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36,
        }}
      >
        <View
          style={{
            width: 40, height: 4, borderRadius: 2, backgroundColor: t.line,
            alignSelf: "center", marginBottom: 16,
          }}
        />
        <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: t.text }}>{title}</Text>
        {sub ? (
          <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted, marginTop: 2 }}>
            {sub}
          </Text>
        ) : null}
        <View style={{ marginTop: 14 }}>{children}</View>
      </View>
    </Modal>
  );
}

export function SheetRow({
  icon, title, sub, onPress, tone = "quiet", last, danger,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  onPress: () => void;
  tone?: "accent" | "sky" | "quiet";
  last?: boolean;
  danger?: boolean;
}) {
  const { t } = useTheme();
  const color = danger ? t.bad : tone === "accent" ? t.accent : tone === "sky" ? t.sky : t.muted;
  const bg = danger ? t.badDim : tone === "accent" ? t.accentDim : tone === "sky" ? t.skyDim : t.glass;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={{
        flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 12,
        borderBottomWidth: last ? 0 : 1, borderBottomColor: t.lineSoft,
      }}
    >
      <View
        style={{
          width: 40, height: 40, borderRadius: radius.md, backgroundColor: bg,
          alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name={icon} size={19} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: danger ? t.bad : t.text }}>
          {title}
        </Text>
        {sub ? (
          <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>{sub}</Text>
        ) : null}
      </View>
      <Icon name="forward" size={13} color={t.faint} weight="bold" />
    </TouchableOpacity>
  );
}
