// Option lists across the wizards carry a per-entry glyph. Most now hold a
// Phosphor icon name, but a tail of them (a sauna, a teapot, a turban) has no
// icon that reads as well as the emoji does — so those keep the emoji rather
// than collapsing to a generic stand-in. This renders whichever it is.

import { Icon, isIconName } from "@/components/ui/Icon";
import type { IconWeight } from "phosphor-react-native";
import React from "react";
import { Text } from "react-native";

export function DataIcon({
  glyph,
  size = 18,
  color,
  weight = "duotone",
}: {
  glyph: string;
  size?: number;
  color?: string;
  weight?: IconWeight;
}) {
  if (isIconName(glyph)) {
    return <Icon name={glyph} size={size} color={color} weight={weight} />;
  }
  return <Text style={{ fontSize: size }}>{glyph}</Text>;
}
