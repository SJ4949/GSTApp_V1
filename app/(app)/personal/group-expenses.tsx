import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const MEMBERS = [
  {
    initials: "AM",
    bg: P.coralBg,
    color: P.coral,
    name: "Aarav (You)",
    balance: +2100,
    isYou: true,
  },
  {
    initials: "NK",
    bg: P.blueBg,
    color: P.blue,
    name: "Neha K.",
    balance: -800,
    isYou: false,
  },
  {
    initials: "KP",
    bg: P.greenBg,
    color: P.green,
    name: "Karan P.",
    balance: -1300,
    isYou: false,
  },
];

const EXPENSES = [
  {
    emoji: "🏡",
    bg: P.amberMid,
    label: "Snow Peak Lodge (3 nights)",
    amount: "₹12,000",
    split: "Paid by Aarav · Jun 14",
  },
  {
    emoji: "🚗",
    bg: P.blueBg,
    label: "Cab to Solang Valley",
    amount: "₹3,600",
    split: "Paid by Neha · Jun 15",
  },
  {
    emoji: "🪂",
    bg: P.greenBg,
    label: "Paragliding (group)",
    amount: "₹9,000",
    split: "Paid by Karan · Jun 16",
  },
];

export default function GroupExpensesScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
      <View
        style={{
          backgroundColor: P.navy,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            💸 Trip Expenses
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
            Manali Explorers · Jun 14–20
          </Text>
        </View>
        <TouchableOpacity
          style={{
            backgroundColor: P.coral,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>
            + Add
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Totals card */}
        <View style={{ margin: 14, marginBottom: 10, backgroundColor: P.navy, borderRadius: 14, padding: 13 }}>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Total group spend</Text>
          <Text style={{ fontFamily: "serif", fontSize: 22, color: P.amber, fontWeight: "600", marginBottom: 10 }}>₹24,600</Text>
          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>₹8,200</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>Per person</Text>
            </View>
            <View style={{ flex: 1, alignItems: "center", borderLeftWidth: 1, borderRightWidth: 1, borderColor: "rgba(255,255,255,0.1)" }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: P.green }}>₹2,100</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>You get back</Text>
            </View>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>3</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>Members</Text>
            </View>
          </View>
        </View>

        {/* Balances */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 12,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          <View style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: P.cream2 }}>
            <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>Balances</Text>
            <Text style={{ fontSize: 10, color: P.muted }}>Based on paid expenses in this trip</Text>
          </View>
          {MEMBERS.map((m, i) => (
            <View
              key={m.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 10,
                gap: 10,
                borderBottomWidth: i < MEMBERS.length - 1 ? 1 : 0,
                borderBottomColor: P.cream2,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: m.bg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontSize: 11, fontWeight: "700", color: m.color }}
                >
                  {m.initials}
                </Text>
              </View>
              <Text
                style={{
                  flex: 1,
                  fontSize: 11,
                  fontWeight: m.isYou ? "700" : "500",
                  color: P.text,
                }}
              >
                {m.name}
              </Text>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: m.balance >= 0 ? P.green : P.red,
                }}
              >
                {m.balance >= 0 ? "+" : ""}₹{Math.abs(m.balance).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Expense log */}
        <View style={{ marginHorizontal: 16, marginBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 12, paddingBottom: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>All Expenses</Text>
          <TouchableOpacity><Text style={{ fontSize: 11, color: P.coral, fontWeight: "500" }}>+ Add</Text></TouchableOpacity>
        </View>
        <View style={{ marginHorizontal: 16, marginBottom: 10 }}>
          {EXPENSES.map((ex) => (
            <View
              key={ex.label}
              style={{
                flexDirection: "row", alignItems: "center", gap: 10,
                paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: P.cream2,
              }}
            >
              <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: (ex as any).bg || P.cream2, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 16 }}>{ex.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{ex.label}</Text>
                <Text style={{ fontSize: 9, color: P.muted }}>{ex.split}</Text>
              </View>
              <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>{ex.amount}</Text>
            </View>
          ))}
        </View>

        {/* Settle Up */}
        <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
          <TouchableOpacity style={{ backgroundColor: P.coral, borderRadius: 12, padding: 13, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Settle Up →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
