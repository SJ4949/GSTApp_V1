import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetMyBookingsQuery, usePayForBookingMutation } from "@/store/apiSlice";
import { Icon, IconName } from "@/components/ui/Icon";
import { useFieldColors } from "./tokens";

type PayType = "full" | "advance25" | "advance50";
type PayWith = "upi" | "card" | "netbank" | "paytm";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

// Shares of whatever the booking actually costs, rather than one hardcoded price.
const PAY_TYPES: { id: PayType; share: number; title: string; badge?: string }[] = [
  { id: "full",      share: 1,    title: "Pay 100% now (direct to business)" },
  { id: "advance25", share: 0.25, title: "Advance 25% via platform", badge: "Secured" },
  { id: "advance50", share: 0.5,  title: "Advance 50% via platform", badge: "Best protection" },
];

const PAY_WITH: { id: PayWith; emoji: IconName; label: string }[] = [
  { id: "upi",     emoji: "phone" as IconName, label: "UPI" },
  { id: "card",    emoji: "card" as IconName, label: "Card" },
  { id: "netbank", emoji: "company" as IconName, label: "Net Banking" },
  { id: "paytm",   emoji: "wallet" as IconName, label: "Paytm" },
];

const fmtDay = (v?: string) =>
  v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function BookingPaymentScreen() {
  const C = useFieldColors();
  const { bookingId, listingName } = useLocalSearchParams<{ bookingId?: string; listingName?: string }>();

  // The summary reflects the booking being paid for. It used to be a fixed
  // "Snow Peak Lodge, Jun 2025" block regardless of what the user had booked.
  const { data: bookingsData, isLoading } = useGetMyBookingsQuery();
  const [payForBooking, { isLoading: paying }] = usePayForBookingMutation();

  const booking: any = useMemo(() => {
    const list = bookingsData?.data?.items ?? bookingsData?.data ?? [];
    return Array.isArray(list) ? list.find((b: any) => b.id === bookingId) ?? null : null;
  }, [bookingsData, bookingId]);

  const total: number = Number(booking?.totalAmount ?? booking?.amount ?? 0);
  const propertyName = booking?.listing?.title ?? listingName ?? "—";

  const BOOKING_ROWS = [
    { key: "Property",  val: propertyName },
    { key: "Check-in",  val: fmtDay(booking?.checkIn ?? booking?.startDate) },
    { key: "Check-out", val: fmtDay(booking?.checkOut ?? booking?.endDate) },
    { key: "Guests",    val: booking?.guests ? `${booking.guests} guest${booking.guests === 1 ? "" : "s"}` : "—" },
    { key: "Rooms",     val: booking?.rooms ? String(booking.rooms) : "—" },
  ];
  // Neither option is preselected — how much to pay and how to pay it are the
  // two decisions this screen exists to collect.
  const [payType, setPayType] = useState<PayType | "">("");
  const [payWith, setPayWith] = useState<PayWith | "">("");

  const payShare = PAY_TYPES.find((p) => p.id === payType)?.share ?? 0;
  const payAmount = total * payShare;

  const handlePay = async () => {
    if (paying) return;
    if (!payType) { Alert.alert("Choose an option", "Pick how much you'd like to pay now."); return; }
    if (!payWith) { Alert.alert("Choose a method", "Pick how you'd like to pay."); return; }
    if (!bookingId || payAmount <= 0) {
      Alert.alert("Booking unavailable", "We couldn't load this booking. Open it again from your chat.");
      return;
    }
    try {
      await payForBooking({ id: bookingId, amount: payAmount, paymentMethod: payWith }).unwrap();
      router.replace({
        pathname: "/(app)/personal/booking-status" as any,
        params: { bookingId, listingName: propertyName },
      });
    } catch (e: any) {
      Alert.alert("Payment failed", e?.data?.error ?? "Please try again.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />

      {/* Header */}
      <View style={{ backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color={C.navy} weight="bold" />
        </TouchableOpacity>
        <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.amberMid, alignItems: "center", justifyContent: "center" }}>
          <Icon name="hotel" size={19} color={C.amberDark} weight="fill" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy }}>Review & Confirm Booking</Text>
          <Text style={{ fontSize: 10, color: C.muted }} numberOfLines={1}>{propertyName} · Review details then pay</Text>
        </View>
      </View>

      {isLoading && (
        <View style={{ paddingVertical: 26, alignItems: "center", backgroundColor: C.cream }}>
          <ActivityIndicator color={C.coral} />
        </View>
      )}

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>

        {/* Booking summary — read-only, no edits */}
        <View style={{ margin: 14, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, overflow: "hidden" }}>
          <View style={{ padding: 11, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
            <Text style={{ fontSize: 11, fontWeight: "700", color: C.navy }}>Booking Details</Text>
            <Text style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>Details are locked — negotiated and confirmed in chat</Text>
          </View>
          <View style={{ padding: 12 }}>
            {BOOKING_ROWS.map((row, i) => (
              <View
                key={row.key}
                style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5, borderBottomWidth: i < BOOKING_ROWS.length - 1 ? 1 : 0, borderBottomColor: C.cream2 }}
              >
                <Text style={{ fontSize: 10, color: C.muted, flex: 1 }}>{row.key}</Text>
                <Text style={{ fontSize: 10, fontWeight: "600", color: C.text, textAlign: "right", flex: 2 }}>
                  {row.val}
                </Text>
              </View>
            ))}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 9, marginTop: 4, borderTopWidth: 1.5, borderTopColor: C.border }}>
              <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy }}>Total</Text>
              <Text style={{ fontSize: 16, fontWeight: "800", color: C.coral }}>{total > 0 ? inr(total) : "—"}</Text>
            </View>
          </View>
        </View>

        {/* Payment type */}
        <View style={{ marginHorizontal: 14, marginBottom: 4 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
            Payment type
          </Text>
          {PAY_TYPES.map((pt) => {
            const sel = payType === pt.id;
            return (
              <TouchableOpacity key={pt.id} onPress={() => setPayType(pt.id)}
                style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: sel ? C.coral : C.border, borderRadius: 12, padding: 12, marginBottom: 8, gap: 10 }}
                activeOpacity={0.8}
              >
                <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? C.coral : C.border, alignItems: "center", justifyContent: "center" }}>
                  {sel && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.coral }} />}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, flex: 1 }}>{pt.title}</Text>
                    {pt.badge && (
                      <View style={{ backgroundColor: C.greenBg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                        <Text style={{ fontSize: 8, color: C.green, fontWeight: "700" }}>{pt.badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {total > 0
                      ? pt.share === 1
                        ? `${inr(total)} · Booking auto-confirmed instantly`
                        : `Pay ${inr(total * pt.share)} now · ${inr(total * (1 - pt.share))} on arrival · 24h to pay`
                      : "Amount confirmed in chat"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Timing alert */}
        <View style={{ marginHorizontal: 14, marginBottom: 8, backgroundColor: "#FFF9E6", borderWidth: 1, borderColor: "#FFE082", borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
          <Icon name="clock" size={14} color={C.amberDark} weight="fill" />
          <Text style={{ fontSize: 10, color: C.amberDark, lineHeight: 15, flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>Payment window: </Text>
            You have 24 hours to complete payment after confirming. If your travel date is within 24 hours, payment must be completed within 2 hours — else booking is auto-cancelled.
          </Text>
        </View>

        {/* What happens next */}
        <View style={{ marginHorizontal: 14, marginBottom: 8, backgroundColor: C.blueBg, borderWidth: 1, borderColor: "#BBDEFB", borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
          <Icon name="notifications" size={14} color={C.blue} weight="fill" />
          <Text style={{ fontSize: 10, color: C.blue, lineHeight: 15, flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>What happens next: </Text>
            Business gets a notification. They confirm within 24h. You&apos;ll be notified once confirmed. 100% pay bookings are auto-confirmed.
          </Text>
        </View>

        {/* Pay with */}
        <View style={{ marginHorizontal: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Pay with</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {PAY_WITH.map((pw) => {
              const sel = payWith === pw.id;
              return (
                <TouchableOpacity key={pw.id} onPress={() => setPayWith(pw.id)}
                  style={{ flex: 1, backgroundColor: sel ? C.coralBg : C.cream2, borderWidth: 1.5, borderColor: sel ? C.coral : C.border, borderRadius: 10, paddingVertical: 8, alignItems: "center", gap: 2 }}
                  activeOpacity={0.8}
                >
                  <Icon name={pw.emoji} size={17} color={sel ? C.coral : C.muted} weight="fill" />
                  <Text style={{ fontSize: 9, fontWeight: sel ? "700" : "400", color: sel ? C.coral : C.muted }}>{pw.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Pay button */}
      <View style={{ padding: 14, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: "#fff" }}>
        <TouchableOpacity
          disabled={paying}
          onPress={handlePay}
          style={{ backgroundColor: C.coral, borderRadius: 12, padding: 14, alignItems: "center", opacity: paying ? 0.6 : 1 }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            {paying ? "Processing…" : payAmount > 0 ? `Confirm & Pay ${inr(payAmount)}` : "Confirm & Pay"}
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>{payWith ? `${payWith.toUpperCase()} · Instant confirmation` : "Select a payment method"}</Text>
        </TouchableOpacity>
        <Text style={{ textAlign: "center", fontSize: 9, color: C.muted, marginTop: 8 }}>
          Booking details cannot be changed after payment is confirmed
        </Text>
      </View>
    </SafeAreaView>
  );
}
