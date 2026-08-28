import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { ProfileDp } from "@/components/ui/ProfileDp";
import { font, useTheme } from "@/theme";
import { Tabs } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS: { name: string; icon: IconName; label: string; badge?: number }[] = [
  { name: "home", icon: "home", label: "Home" },
  { name: "listings", icon: "listings", label: "Listings" },
  { name: "explore", icon: "explore", label: "Explore" },
  { name: "messages", icon: "messages", label: "Messages", badge: 3 },
  { name: "analytics", icon: "analytics", label: "Analytics" },
  { name: "profile", icon: "profile", label: "Profile" },
];

/** Active-pill height; the pill's radius is exactly half of this. */
const PILL_H = 28;

function BizTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { t } = useTheme();
  // Filter to only our 5 business tabs
  const bizRoutes = state.routes.filter((r: any) =>
    TABS.some((tab) => tab.name === r.name),
  );

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: t.tabBarBg,
        borderTopWidth: 1,
        borderTopColor: t.lineSoft,
        paddingBottom: 14 + insets.bottom,
        paddingTop: 8,
        paddingHorizontal: 4,
      }}
    >
      {bizRoutes.map((route: any) => {
        const tabDef = TABS.find((tab) => tab.name === route.name);
        if (!tabDef) return null;

        const routeIndex = state.routes.findIndex(
          (r: any) => r.name === route.name,
        );
        const isActive = state.index === routeIndex;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isActive && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <PressableScale
            key={route.key}
            onPress={onPress}
            style={{ flex: 1, alignItems: "center", gap: 3 }}
          >
            {/* Active accent pill. No `elevation` here on purpose: Android
                draws an elevation shadow from the view's OUTLINE, and with a
                translucent background that outline falls back to a rectangle —
                which is the square box that appeared behind the pill. The
                active state is carried by the fill + accent ring instead. */}
            <View
              style={{
                height: PILL_H,
                paddingHorizontal: isActive ? 13 : 0,
                borderRadius: PILL_H / 2,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive ? t.accentDim : "transparent",
                borderWidth: isActive ? 1 : 0,
                borderColor: isActive ? t.accent : "transparent",
              }}
            >
              {tabDef.name === "profile" ? (
                <ProfileDp active={isActive} />
              ) : (
                <Icon
                  name={tabDef.icon}
                  size={21}
                  weight={isActive ? "fill" : "duotone"}
                  color={isActive ? t.accent : t.tabInactive}
                />
              )}
              {tabDef.badge && tabDef.badge > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -3,
                    right: isActive ? 4 : -8,
                    backgroundColor: t.warm,
                    minWidth: 14,
                    height: 14,
                    borderRadius: 7,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1.5,
                    borderColor: t.ground,
                    paddingHorizontal: 3,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 8,
                      fontFamily: font.bodyBold,
                      color: "#0A0F1D",
                    }}
                  >
                    {tabDef.badge}
                  </Text>
                </View>
              )}
            </View>
            {/* Label */}
            <Text
              style={{
                fontSize: 10,
                fontFamily: isActive ? font.bodyBold : font.bodySemi,
                color: isActive ? t.accent : t.tabInactive,
              }}
            >
              {tabDef.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="home"
      tabBar={(props) => <BizTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {/* ── Active business dashboard tabs ── */}
      <Tabs.Screen name="home" />
      <Tabs.Screen name="listings" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="messages" />
      <Tabs.Screen name="analytics" />
      <Tabs.Screen name="profile" />

      {/* ── Old tabs — hidden from tab bar ── */}
      <Tabs.Screen name="add" options={{ href: null }} />
      <Tabs.Screen name="chat" options={{ href: null }} />
      <Tabs.Screen name="biz" options={{ href: null }} />
    </Tabs>
  );
}
