import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { ProfileDp } from "@/components/ui/ProfileDp";
import { useGetChatThreadsQuery, useGetGroupsQuery } from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, PersonaTheme, useTheme } from "@/theme";
import { Tabs } from "expo-router";
import React, { useMemo } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FloatingMango from "../personal/components/FloatingMango";

// `badgeKey` names the live count a tab shows. The counts used to be the
// literals 2 and 5, so a brand-new account with no chats or groups still
// showed seven notifications.
type BadgeKey = "groups" | "chats";
const TABS: { name: string; icon: IconName; label: string; badgeKey?: BadgeKey }[] = [
  { name: "home", icon: "home", label: "Home" },
  { name: "plan", icon: "plan", label: "Plan" },
  { name: "groups", icon: "groups", label: "Groups", badgeKey: "groups" },
  { name: "chats", icon: "chats", label: "Chats", badgeKey: "chats" },
  { name: "profile", icon: "profile", label: "Profile" },
];

/** Unread messages, and group join requests this user can act on. */
function useTabBadges(): Record<BadgeKey, number> {
  const me = useAppSelector(selectCurrentUser);
  const myUserId: string = me?.id ?? "";

  const { data: chatData } = useGetChatThreadsQuery(undefined, { pollingInterval: 30_000 });
  const { data: groupData } = useGetGroupsQuery();

  return useMemo(() => {
    const threads: any[] = chatData?.data ?? [];
    const chats = threads.reduce((n, th) => n + (Number(th?.unreadCount) || 0), 0);

    // Only requests waiting on this user: they created the group and someone
    // is pending approval. Anything else isn't the user's to action.
    const groups: any[] = groupData?.data?.items ?? groupData?.data ?? [];
    const pending = Array.isArray(groups)
      ? groups.reduce((n, g) => {
          if (!myUserId || g?.creatorId !== myUserId) return n;
          const members: any[] = Array.isArray(g?.members) ? g.members : [];
          return n + members.filter((m) => m?.status === "pending").length;
        }, 0)
      : 0;

    return { chats, groups: pending };
  }, [chatData, groupData, myUserId]);
}

/** Active-pill height; the pill's radius is exactly half of this. */
const PILL_H = 28;

function PersonalTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { t } = useTheme();
  const badges = useTabBadges();
  const relevantRoutes = state.routes.filter((route: any) =>
    TABS.some((tab) => tab.name === route.name),
  );

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: t.tabBarBg,
        borderTopWidth: 1,
        borderTopColor: t.line,
        paddingBottom: 12 + insets.bottom,
        paddingTop: 8,
        paddingHorizontal: 6,
      }}
    >
      {relevantRoutes.map((route: any) => {
        const tabDef = TABS.find((tab) => tab.name === route.name);
        if (!tabDef) return null;

        const routeIndex = state.routes.findIndex((r: any) => r.name === route.name);
        const isActive = state.index === routeIndex;
        const badge = tabDef.badgeKey ? badges[tabDef.badgeKey] : 0;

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
            {/* No `elevation` here on purpose — Android derives the elevation
                shadow from the view outline, which falls back to a rectangle
                on a translucent background and draws a square behind the pill. */}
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
              {badge > 0 && (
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
                      // reads on vermilion in day and on salmon at night
                      color: t.ground,
                    }}
                  >
                    {badge > 99 ? "99+" : badge}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                fontSize: 10,
                lineHeight: 13,
                fontFamily: isActive ? font.bodyBold : font.bodySemi,
                // The pill's ring carries the bright accent; the label under it
                // takes the ink weight so it stays legible at 10px.
                color: isActive ? t.heading : t.tabInactive,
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

export default function PersonalTabsLayout() {
  // Everything below renders in the Fieldnotes voice — the shared components
  // read it from the same useTheme() call, so nothing here needs its own
  // colours. Light/dark and the user's stored preference carry through.
  return (
    <PersonaTheme persona="personal">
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
    </PersonaTheme>
  );
}
