// Shared building blocks for the four personal settings screens
// (notification-prefs, language-region, privacy-safety, account-security).
//
// They all follow the same shape — a titled card holding rows, where a row
// carries an icon, a label, a sub-line and one control on the right — so the
// pieces live here rather than being rewritten four times.

import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, useTheme } from "@/theme";
import React from "react";
import { Switch, Text, View } from "react-native";
import { useFieldColors } from "../tokens";

/** Uppercase divider above a group of rows. */
export function SectionTitle({ children }: { children: React.ReactNode }) {
  const C = useFieldColors();
  return (
    <Text
      style={{
        fontSize: 10,
        fontFamily: font.bodyBold,
        color: C.muted,
        textTransform: "uppercase",
        letterSpacing: 0.6,
        marginBottom: 8,
        marginTop: 4,
      }}
    >
      {children}
    </Text>
  );
}

/** White card that clips its rows' dividers. */
export function Card({ children }: { children: React.ReactNode }) {
  const C = useFieldColors();
  return (
    <View
      style={{
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: radius.xl,
        overflow: "hidden",
        marginBottom: 18,
      }}
    >
      {children}
    </View>
  );
}

export function Row({
  icon,
  tint,
  bg,
  label,
  sub,
  right,
  last,
}: {
  icon?: IconName;
  tint?: string;
  bg?: string;
  label: string;
  sub?: string;
  right?: React.ReactNode;
  last?: boolean;
}) {
  const C = useFieldColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 13,
        gap: 12,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: C.cream2,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: radius.md,
            backgroundColor: bg ?? C.cream2,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={icon} size={16} color={tint ?? C.muted} weight="fill" />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12.5, fontFamily: font.bodySemi, color: C.text }}>{label}</Text>
        {sub ? (
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1.5 }}>
            {sub}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Theme-coloured switch. */
export function Toggle({
  value,
  onChange,
  disabled,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const C = useFieldColors();
  return (
    <Switch
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      trackColor={{ false: C.cream2, true: C.coral }}
      thumbColor={C.white}
      ios_backgroundColor={C.cream2}
      style={{ opacity: disabled ? 0.5 : 1 }}
    />
  );
}

/** A row that is one of several mutually exclusive choices. */
export function ChoiceRow({
  label,
  sub,
  selected,
  onPress,
  last,
}: {
  label: string;
  sub?: string;
  selected: boolean;
  onPress: () => void;
  last?: boolean;
}) {
  const C = useFieldColors();
  const { t } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 13,
        gap: 12,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: C.cream2,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12.5, fontFamily: font.bodySemi, color: C.text }}>{label}</Text>
        {sub ? (
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1.5 }}>
            {sub}
          </Text>
        ) : null}
      </View>
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          borderWidth: selected ? 0 : 1.5,
          borderColor: C.border,
          backgroundColor: selected ? C.coral : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {selected ? <Icon name="check" size={12} color={t.onAccent} weight="bold" /> : null}
      </View>
    </PressableScale>
  );
}

/** Explains why something on the screen cannot be changed yet. */
export function Note({ children }: { children: React.ReactNode }) {
  const C = useFieldColors();
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 8,
        backgroundColor: C.cream2,
        borderRadius: radius.md,
        padding: 11,
        marginBottom: 18,
      }}
    >
      <Icon name="info" size={14} color={C.muted} weight="fill" />
      <Text style={{ flex: 1, fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, lineHeight: 16 }}>
        {children}
      </Text>
    </View>
  );
}

/**
 * Reads and writes one key inside `profile.settings`, the free-form bag the
 * business settings screens already persist through. Returns the merged value
 * and a setter that writes the whole key back.
 */
export function useSettingsBag<T extends object>(
  key: string,
  fallback: T,
  profileData: any,
  updateProfile: (body: any) => any,
) {
  const [value, setValue] = React.useState<T>(fallback);
  const hydrated = React.useRef(false);

  // Hydrate once from the profile so in-flight edits are never clobbered by a
  // refetch landing mid-session. The guard is set as soon as the profile has
  // arrived — with or without saved values — so a toggle flipped while the
  // request was still in the air also survives.
  React.useEffect(() => {
    if (hydrated.current || !profileData) return;
    const saved = profileData?.data?.settings?.[key];
    if (saved) setValue((p) => ({ ...p, ...saved }));
    hydrated.current = true;
  }, [profileData, key]);

  const update = React.useCallback(
    (patch: Partial<T>) => {
      // An edit is itself the newest truth, so stop any later hydration from
      // overwriting it.
      hydrated.current = true;
      setValue((prev) => {
        const next = { ...prev, ...patch };
        updateProfile({ settings: { [key]: next } });
        return next;
      });
    },
    [key, updateProfile],
  );

  return [value, update] as const;
}
