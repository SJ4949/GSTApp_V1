import {
  ResponsiveFontSizes,
  ResponsiveIconSizes,
  getResponsiveLineHeight,
} from "@/lib/responsiveFontSize";
import { Tabs } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const C_NAVY = "#1C2B3A";
const C_AMBER = "#E8A04A";
const C_MUTED = "#8B8078";
const C_BORDER = "#E8E0D5";
const C_RED = "#C0392B";

const TABS = [
  { name: "home", icon: "🏠", label: "Home" },
  { name: "listings", icon: "📋", label: "Listings" },
  { name: "messages", icon: "💬", label: "Messages", badge: 3 },
  { name: "analytics", icon: "📊", label: "Analytics" },
  { name: "profile", icon: "👤", label: "Profile" },
];

function BizTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  // Filter to only our 5 business tabs
  const bizRoutes = state.routes.filter((r: any) =>
    TABS.some((t) => t.name === r.name),
  );

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: C_BORDER,
        paddingBottom: 20 + insets.bottom,
        paddingTop: 8,
        paddingHorizontal: 4,
      }}
    >
      {bizRoutes.map((route: any) => {
        const tabDef = TABS.find((t) => t.name === route.name);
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
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={{ flex: 1, alignItems: "center", gap: 3 }}
            activeOpacity={0.7}
          >
            {/* Icon with optional badge */}
            <View style={{ position: "relative" }}>
              <Text
                style={{
                  fontSize: ResponsiveIconSizes.lg,
                  lineHeight: getResponsiveLineHeight(ResponsiveIconSizes.lg),
                }}
              >
                {tabDef.icon}
              </Text>
              {tabDef.badge && tabDef.badge > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -8,
                    backgroundColor: C_RED,
                    minWidth: 14,
                    height: 14,
                    borderRadius: 7,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1.5,
                    borderColor: "#fff",
                    paddingHorizontal: 3,
                  }}
                >
                  <Text
                    style={{
                      fontSize: ResponsiveIconSizes.xs,
                      fontWeight: "700",
                      color: "#fff",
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
                fontSize: ResponsiveFontSizes.xs,
                fontWeight: isActive ? "600" : "400",
                color: isActive ? C_AMBER : C_MUTED,
              }}
            >
              {tabDef.label}
            </Text>
          </TouchableOpacity>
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
      <Tabs.Screen name="messages" />
      <Tabs.Screen name="analytics" />
      <Tabs.Screen name="profile" />

      {/* ── Old tabs — hidden from tab bar ── */}
      <Tabs.Screen name="explore" options={{ href: null }} />
      <Tabs.Screen name="add" options={{ href: null }} />
      <Tabs.Screen name="chat" options={{ href: null }} />
      <Tabs.Screen name="biz" options={{ href: null }} />
    </Tabs>
  );
}
