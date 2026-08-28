// The Profile tab shows the person, not a glyph: their photo when the
// account has one, an initials medallion otherwise. Shared by both tab bars.

import CachedImage from "@/components/CachedImage";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, useTheme } from "@/theme";
import React from "react";
import { Text, View } from "react-native";

function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ProfileDp({ active, size = 21 }: { active: boolean; size?: number }) {
  const { t } = useTheme();
  const user = useAppSelector(selectCurrentUser) as any;
  const photo: string | undefined = user?.avatarUrl ?? user?.photoUrl;

  return (
    <View
      style={{
        width: size,
        height: size,
        // exactly half the box — a 999 radius on a 21px view is out of range
        // and some Android builds fall back to square corners
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: active ? t.accent : t.line,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: active ? t.accentDim : t.glass,
      }}
    >
      {photo ? (
        <CachedImage uri={photo} style={{ width: "100%", height: "100%" }} />
      ) : (
        <Text
          style={{
            fontSize: size * 0.38,
            fontFamily: font.bodyBold,
            color: active ? t.accent : t.tabInactive,
          }}
        >
          {initials(user?.name)}
        </Text>
      )}
    </View>
  );
}
