import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetWishlistQuery, useRemoveWishlistItemMutation } from "@/store/apiSlice";
import { DataIcon } from "@/components/ui/DataIcon";
import { useFieldColors } from "./tokens";
import { Icon, IconName } from "@/components/ui/Icon";
import { font } from "@/theme";


export default function WishlistScreen() {
  const C = useFieldColors();

  // Season alerts and wishlist destinations will be wired to the API in a future release.

  const [activeTab, setActiveTab] = useState(0);

  // Saved businesses come from the real wishlist API (kind=listing) so each
  // card carries a real listing id to open its business profile.
  const { data: savedBizData } = useGetWishlistQuery({ kind: "listing" });
  const [removeWishlistItem] = useRemoveWishlistItemMutation();
  const savedBiz: any[] = savedBizData?.data ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <View
        style={{
          backgroundColor: C.ink,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 7, flex: 1 }}>
            <Icon name="heart" size={16} color="#FFFFFF" weight="fill" />
            <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Wishlist</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["Destinations", "Saved Businesses", "Season Alerts"].map((tab, i) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(i)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor:
                  i === activeTab ? "#fff" : "rgba(255,255,255,0.12)",
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: i === activeTab ? "700" : "400",
                  color: i === activeTab ? C.navy : "rgba(255,255,255,0.75)",
                }}
              >
                {tab}
              </Text>
              {i === 2 && (
                <View
                  style={{
                    backgroundColor: C.coral,
                    borderRadius: 6,
                    paddingHorizontal: 5,
                    paddingVertical: 1,
                  }}
                >
                  <Text style={{ fontSize: 8, fontWeight: "800", color: "#fff" }}>
                    NEW
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 14 }}
      >
        {activeTab === 0
          ? (
              <View style={{ alignItems: "center", paddingVertical: 48 }}>
                <Icon name="globe" size={30} color={C.muted} />
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy, marginBottom: 4, marginTop: 12 }}>
                  Destinations Coming Soon
                </Text>
                <Text style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>
                  Save your favorite places to visit and track them here.
                </Text>
              </View>
            )
          : activeTab === 2
          ? (
              <View style={{ alignItems: "center", paddingVertical: 48 }}>
                <Icon name="bell" size={30} color={C.muted} />
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy, marginBottom: 4, marginTop: 12 }}>
                  Season Alerts Coming Soon
                </Text>
                <Text style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>
                  Get notified when prices drop or seasons open for your saved destinations.
                </Text>
              </View>
            )
          : savedBiz.length === 0
          ? (
              <View style={{ alignItems: "center", paddingVertical: 48 }}>
                <Icon name="heart" size={30} color={C.muted} />
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy, marginBottom: 4 }}>
                  No saved businesses yet
                </Text>
                <Text style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>
                  Tap the heart on any listing to save it here.
                </Text>
              </View>
            )
          : savedBiz.map((biz) => (
              <TouchableOpacity
                key={biz.id}
                onPress={() =>
                  router.push({
                    pathname: "/(app)/personal/business-profile",
                    params: { id: biz.listingId },
                  })
                }
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 12,
                  padding: 11,
                  gap: 10,
                  marginBottom: 10,
                }}
                activeOpacity={0.85}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: biz.heroColor ?? C.cream2,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* Saved records store the marker on `emoji`; older rows
                      hold a real glyph, so DataIcon renders whichever it is. */}
                  <DataIcon glyph={(biz as any).icon ?? biz.emoji ?? "shop"} size={24} color={C.coral} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 12, fontWeight: "700", color: C.navy }}
                  >
                    {biz.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {biz.subtitle}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => removeWishlistItem(biz.id)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: C.redBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="heart" size={16} color={C.coral} weight="fill" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
      </ScrollView>
    </SafeAreaView>
  );
}
