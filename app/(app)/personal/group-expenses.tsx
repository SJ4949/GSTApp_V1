import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useAddGroupExpenseMutation,
  useDeleteGroupExpenseMutation,
  useGetGroupByIdQuery,
  useGetGroupExpensesQuery,
} from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { Icon, IconName } from "@/components/ui/Icon";
import { font } from "@/theme";
import { useFieldColors } from "./tokens";


const initialsOf = (name?: string) =>
  (name ?? "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";
const inr = (n: number) => `₹${Math.round(Math.abs(n)).toLocaleString("en-IN")}`;
const fmtDate = (d?: string) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

export default function GroupExpensesScreen() {
  const C = useFieldColors();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const AV_PALETTE = [
    { bg: C.coralBg, color: C.coral },
    { bg: C.blueBg, color: C.blue },
    { bg: C.greenBg, color: C.green },
    { bg: C.amberMid, color: C.amberDark },
    { bg: C.lilacBg, color: C.lilac },
  ];
  const CATEGORIES: { key: string; label: string; emoji: IconName; bg: string }[] = [
    { key: "hotel", label: "Stay", emoji: "hotel" as IconName, bg: C.amberMid },
    { key: "transport", label: "Transport", emoji: "car" as IconName, bg: C.blueBg },
    { key: "food", label: "Food", emoji: "restaurant" as IconName, bg: C.greenBg },
    { key: "other", label: "Other", emoji: "events" as IconName, bg: C.lilacBg },
  ];
  const catMeta = (key?: string) => CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[3];

  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const me = useAppSelector(selectCurrentUser);
  const myUserId = me?.id ?? "";

  const { data: groupData } = useGetGroupByIdQuery(groupId ?? "", { skip: !groupId });
  const group = groupData?.data ?? groupData;
  const { data: expensesData, isLoading, refetch } = useGetGroupExpensesQuery(groupId ?? "", { skip: !groupId });

  const [addExpense, { isLoading: adding }] = useAddGroupExpenseMutation();
  const [deleteExpense] = useDeleteGroupExpenseMutation();

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  // No category preselected — an expense filed under "hotel" by default is
  // wrong data as often as it is right.
  const [category, setCategory] = useState("");

  const activeMembers: any[] = useMemo(
    () => (Array.isArray(group?.members) ? group.members.filter((m: any) => m.status === "active") : []),
    [group],
  );
  const expenses: any[] = useMemo(
    () => (Array.isArray(expensesData?.data) ? expensesData.data : []),
    [expensesData],
  );

  const memberName = (uid: string) => {
    const m = activeMembers.find((x) => x.userId === uid);
    return m?.user?.name ?? m?.user?.username ?? "Member";
  };

  // ── Client-side balances (F15) ──────────────────────────────────────────
  const { balances, total, perPerson } = useMemo(() => {
    const bal: Record<string, number> = {};
    activeMembers.forEach((m) => { bal[m.userId] = 0; });
    let sum = 0;
    expenses.forEach((ex) => {
      const amt = Number(ex.amount) || 0;
      sum += amt;
      const raw = Array.isArray(ex.splitWith) ? ex.splitWith.filter(Boolean) : [];
      const targets = raw.length ? raw : activeMembers.map((m) => m.userId);
      if (!targets.length) return;
      const share = amt / targets.length;
      bal[ex.paidById] = (bal[ex.paidById] ?? 0) + amt;
      targets.forEach((uid: string) => { bal[uid] = (bal[uid] ?? 0) - share; });
    });
    const count = activeMembers.length || 1;
    return { balances: bal, total: sum, perPerson: sum / count };
  }, [expenses, activeMembers]);

  const myBalance = balances[myUserId] ?? 0;

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
  };

  const submitExpense = async () => {
    const amt = parseFloat(amount.replace(/[^0-9.]/g, ""));
    if (!title.trim()) { Alert.alert("Missing info", "What was this expense for?"); return; }
    if (!amt || amt <= 0) { Alert.alert("Missing info", "Enter a valid amount."); return; }
    if (!category) { Alert.alert("Missing info", "Pick a category for this expense."); return; }
    if (!groupId) return;
    try {
      await addExpense({
        groupId,
        title: title.trim(),
        amount: amt,
        category,
        splitWith: activeMembers.map((m) => m.userId),
      }).unwrap();
      refetch();
      setShowAdd(false);
      resetForm();
    } catch (e: any) {
      Alert.alert("Couldn't add expense", e?.data?.error ?? "Please try again.");
    }
  };

  const onDelete = (ex: any) => {
    Alert.alert("Delete expense", `Remove "${ex.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (!groupId) return;
          try {
            await deleteExpense({ groupId, expenseId: ex.id }).unwrap();
            refetch();
          } catch (e: any) {
            Alert.alert("Delete failed", e?.data?.error ?? "Please try again.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <View style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Trip expenses</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
            {group?.name ?? "Group"} · {activeMembers.length} members
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowAdd(true)} style={{ backgroundColor: C.coral, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
          <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.cream }}>
          <ActivityIndicator color={C.lilac} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
          {/* Totals card */}
          <View style={{ margin: 14, marginBottom: 10, backgroundColor: C.ink, borderRadius: 14, padding: 13 }}>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Total group spend</Text>
            <Text style={{ fontFamily: "serif", fontSize: 22, color: C.amber, fontWeight: "600", marginBottom: 10 }}>{inr(total)}</Text>
            <View style={{ flexDirection: "row" }}>
              <View style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>{inr(perPerson)}</Text>
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>Per person</Text>
              </View>
              <View style={{ flex: 1, alignItems: "center", borderLeftWidth: 1, borderRightWidth: 1, borderColor: "rgba(255,255,255,0.1)" }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: myBalance >= 0 ? C.green : C.coral }}>
                  {myBalance >= 0 ? inr(myBalance) : `-${inr(myBalance)}`}
                </Text>
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>{myBalance >= 0 ? "You get back" : "You owe"}</Text>
              </View>
              <View style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>{activeMembers.length}</Text>
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>Members</Text>
              </View>
            </View>
          </View>

          {/* Balances */}
          <View style={{ marginHorizontal: 14, marginBottom: 12, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, overflow: "hidden" }}>
            <View style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>Balances</Text>
              <Text style={{ fontSize: 10, color: C.muted }}>Based on paid expenses in this trip</Text>
            </View>
            {activeMembers.map((m, i) => {
              const pal = AV_PALETTE[i % AV_PALETTE.length];
              const b = balances[m.userId] ?? 0;
              const isYou = m.userId === myUserId;
              return (
                <View key={m.userId} style={{ flexDirection: "row", alignItems: "center", padding: 10, gap: 10, borderBottomWidth: i < activeMembers.length - 1 ? 1 : 0, borderBottomColor: C.cream2 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: pal.bg, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: pal.color }}>{initialsOf(m.user?.name ?? m.user?.username)}</Text>
                  </View>
                  <Text style={{ flex: 1, fontSize: 11, fontWeight: isYou ? "700" : "500", color: C.text }}>
                    {m.user?.name ?? m.user?.username ?? "Member"}{isYou ? " (You)" : ""}
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: b >= 0 ? C.green : C.red }}>
                    {b >= 0 ? "+" : "−"}{inr(b)}
                  </Text>
                </View>
              );
            })}
            {activeMembers.length === 0 && (
              <View style={{ padding: 14, alignItems: "center" }}>
                <Text style={{ fontSize: 11, color: C.muted }}>No members yet.</Text>
              </View>
            )}
          </View>

          {/* Expense log */}
          <View style={{ marginHorizontal: 16, marginBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 12, paddingBottom: 6 }}>
            <Text style={{ fontSize: 12, fontWeight: "600", color: C.navy }}>All Expenses ({expenses.length})</Text>
            <TouchableOpacity onPress={() => setShowAdd(true)}>
              <Text style={{ fontSize: 11, color: C.coral, fontWeight: "500" }}>+ Add</Text>
            </TouchableOpacity>
          </View>
          <View style={{ marginHorizontal: 16, marginBottom: 10 }}>
            {expenses.length === 0 ? (
              <View style={{ paddingVertical: 24, alignItems: "center" }}>
                <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                  <Icon name="receipt" size={22} color={C.muted} />
                </View>
                <Text style={{ fontSize: 11, color: C.muted }}>No expenses logged yet. Add the first one.</Text>
              </View>
            ) : (
              expenses.map((ex) => {
                const cat = catMeta(ex.category);
                const mine = ex.paidById === myUserId;
                return (
                  <TouchableOpacity
                    key={ex.id}
                    activeOpacity={mine ? 0.6 : 1}
                    onLongPress={mine ? () => onDelete(ex) : undefined}
                    style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.cream2 }}
                  >
                    <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: cat.bg, alignItems: "center", justifyContent: "center" }}>
                      <Icon name={cat.emoji} size={16} color={C.muted} weight="fill" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{ex.title}</Text>
                      <Text style={{ fontSize: 9, color: C.muted }}>
                        Paid by {ex.paidBy?.name ?? memberName(ex.paidById)} · {fmtDate(ex.createdAt)}
                        {mine ? " · hold to delete" : ""}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>{inr(Number(ex.amount) || 0)}</Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          {/* Settle Up */}
          <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
            <TouchableOpacity
              onPress={() => Alert.alert("Settle up", myBalance >= 0 ? `You're owed ${inr(myBalance)}. Ask members to transfer their share.` : `You owe ${inr(myBalance)}. Transfer to whoever paid to settle.`)}
              style={{ backgroundColor: C.coral, borderRadius: 12, padding: 13, alignItems: "center" }}
            >
              <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Settle up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Add expense modal */}
      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 28 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <Text style={{ fontSize: 15, fontWeight: "700", color: C.navy }}>Add Expense</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Icon name="close" size={16} color={C.muted} weight="bold" />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 11, fontWeight: "600", color: C.muted, marginBottom: 5 }}>What was it for?</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Cab to Solang Valley"
              placeholderTextColor={C.muted}
              style={{ borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, fontSize: 13, color: C.text, marginBottom: 12 }}
            />

            <Text style={{ fontSize: 11, fontWeight: "600", color: C.muted, marginBottom: 5 }}>Amount (₹)</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              keyboardType="numeric"
              placeholderTextColor={C.muted}
              style={{ borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, fontSize: 13, color: C.text, marginBottom: 12 }}
            />

            <Text style={{ fontSize: 11, fontWeight: "600", color: C.muted, marginBottom: 5 }}>Category</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c.key}
                  onPress={() => setCategory(c.key)}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 5,
                    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
                    backgroundColor: category === c.key ? C.coral : "#fff",
                    borderWidth: 1.5, borderColor: category === c.key ? C.coral : C.border,
                  }}
                >
                  <Text style={{ fontSize: 13 }}>{c.emoji}</Text>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: category === c.key ? "#fff" : C.muted }}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ fontSize: 10, color: C.muted, marginBottom: 14 }}>
              Split equally across {activeMembers.length} member{activeMembers.length === 1 ? "" : "s"}
              {amount ? ` · ${inr((parseFloat(amount.replace(/[^0-9.]/g, "")) || 0) / (activeMembers.length || 1))} each` : ""}.
            </Text>

            <TouchableOpacity
              onPress={submitExpense}
              disabled={adding}
              style={{ backgroundColor: C.coral, borderRadius: 12, padding: 14, alignItems: "center", opacity: adding ? 0.6 : 1 }}
            >
              {adding ? <ActivityIndicator color="#fff" /> : <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Add Expense</Text>}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
