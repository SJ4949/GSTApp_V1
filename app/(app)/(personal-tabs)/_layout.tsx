import { Tabs } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FloatingMango from "../personal/components/FloatingMango";
import { P } from "../personal/tokens";

const TABS = [
  { name: "home", icon: "🏠", label: "Home" },
  { name: "plan", icon: "🗺", label: "Plan" },
  { name: "groups", icon: "👥", label: "Groups", badge: 2 },
  { name: "chats", icon: "💬", label: "Chats", badge: 5 },
  { name: "profile", icon: "👤", label: "Profile" },
];

function PersonalTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const relevantRoutes = state.routes.filter((route: any) =>
    TABS.some((tab) => tab.name === route.name),
  );

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: P.border,
        paddingBottom: 14 + insets.bottom,
        paddingTop: 8,
        paddingHorizontal: 4,
      }}
    >
      {relevantRoutes.map((route: any) => {
        const tabDef = TABS.find((tab) => tab.name === route.name);
        if (!tabDef) return null;

        const routeIndex = state.routes.findIndex((r: any) => r.name === route.name);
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
            style={{ flex: 1, alignItems: "center", gap: 3, position: "relative" }}
            activeOpacity={0.72}
          >
            <Text style={{ fontSize: 18, lineHeight: 22 }}>{tabDef.icon}</Text>
            {tabDef.badge && tabDef.badge > 0 && (
              <View
                style={{
                  position: "absolute",
                  top: -2,
                  right: "27%",
                  backgroundColor: P.red,
                  minWidth: 13,
                  height: 13,
                  borderRadius: 7,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1.5,
                  borderColor: "#fff",
                  paddingHorizontal: 3,
                }}
              >
                <Text style={{ fontSize: 7, fontWeight: "700", color: "#fff" }}>
                  {tabDef.badge}
                </Text>
              </View>
            )}
            <Text
              style={{
                fontSize: 9,
                fontWeight: isActive ? "600" : "500",
                color: isActive ? P.coral : P.muted,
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

export default function PersonalTabsLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        initialRouteName="home"
        tabBar={(props) => <PersonalTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="plan" />
        <Tabs.Screen name="groups" />
        <Tabs.Screen name="chats" />
        <Tabs.Screen name="profile" />
      </Tabs>
      <FloatingMango />
    </View>
  );
}
