import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon, IconName } from "@/components/ui/Icon";
import { useGetMyBookingsQuery } from "@/store/apiSlice";
import { useFieldColors } from "./tokens";

type Step = { label: string; sub: string; done: boolean; active?: boolean };

export default function BookingStatusScreen() {
  const C = useFieldColors();
  const { listingId, bookingId, listingName, checkIn, checkOut } = useLocalSearchParams<{
    listingId?: string;
    bookingId?: string;
    listingName?: string;
    checkIn?: string;
    checkOut?: string;
  }>();

  // The timeline used to be five hardcoded rows ("Room 204 assigned", fixed
  // June dates) shown for every booking. It now reads the booking record so
  // each step reflects the real status and dates.
  const { data: bookingsData } = useGetMyBookingsQuery();
  const booking: any = React.useMemo(() => {
    const list = bookingsData?.data?.items ?? bookingsData?.data ?? [];
    return Array.isArray(list) ? list.find((b: any) => b.id === bookingId) ?? null : null;
  }, [bookingsData, bookingId]);

  const fmtDay = (v?: string) =>
    v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
  const fmtDayTime = (v?: string) =>
    v
      ? new Date(v).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        })
      : "";

  const realCheckIn = booking?.checkIn ?? booking?.startDate ?? checkIn;
  const realCheckOut = booking?.checkOut ?? booking?.endDate ?? checkOut;
  const status: string = booking?.status ?? "";
  const cancelled = status === "cancelled";
  const completed = status === "completed";
  const confirmed = status === "confirmed" || completed;

  const stayName = booking?.listing?.title ?? listingName ?? "Your booking";
  const stayDates = [fmtDay(realCheckIn), fmtDay(realCheckOut)].filter(Boolean).join(" – ");

  const now = Date.now();
  const inMs = realCheckIn ? new Date(realCheckIn).getTime() : NaN;
  const outMs = realCheckOut ? new Date(realCheckOut).getTime() : NaN;
  const started = Number.isFinite(inMs) && now >= inMs;
  const ended = Number.isFinite(outMs) && now >= outMs;

  const nights =
    Number.isFinite(inMs) && Number.isFinite(outMs) && outMs > inMs
      ? Math.round((outMs - inMs) / 86400000)
      : 0;

  // Only the step the booking has actually reached is marked active, and a
  // cancelled booking stops the timeline where it stopped in reality.
  const STEPS: Step[] = cancelled
    ? [
        {
          label: "Booking requested",
          sub: fmtDayTime(booking?.createdAt) || "Request sent",
          done: true,
        },
        { label: "Cancelled", sub: "This booking was cancelled", done: true },
      ]
    : [
        {
          label: "Booking requested",
          sub: fmtDayTime(booking?.createdAt) || "Request sent",
          done: true,
        },
        {
          label: confirmed ? "Confirmed by host" : "Awaiting host confirmation",
          sub: confirmed
            ? "The host has confirmed your booking"
            : "The host has not confirmed this booking yet",
          done: confirmed,
          active: !confirmed,
        },
        {
          label: "Check-in",
          sub: realCheckIn ? fmtDay(realCheckIn) : "Dates not set",
          done: started,
          active: confirmed && !started,
        },
        {
          label: "During stay",
          sub: nights ? `${stayDates} · ${nights} night${nights === 1 ? "" : "s"}` : stayDates,
          done: ended,
          active: started && !ended,
        },
        {
          label: "Check-out & review",
          sub: realCheckOut ? fmtDay(realCheckOut) : "—",
          done: completed || ended,
        },
      ];

  const statusTone: { title: string; icon: IconName; color: string; bg: string; border: string } =
    cancelled
      ? { title: "Booking cancelled", icon: "prohibit", color: C.red, bg: C.redBg, border: "#F5C6C0" }
      : completed
        ? { title: "Stay completed", icon: "check", color: C.green, bg: C.greenBg, border: "#B8E0CF" }
        : confirmed
          ? { title: "Booking confirmed", icon: "done", color: C.green, bg: C.greenBg, border: "#B8E0CF" }
          : { title: "Awaiting confirmation", icon: "clock", color: C.amberDark, bg: C.amberLight, border: "#FFE082" };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={statusTone.color} />
      <View
        style={{
          backgroundColor: statusTone.color,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Booking Status
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }} numberOfLines={1}>
            {[stayName, stayDates].filter(Boolean).join(" · ")}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Status card — the headline used to read "Booking Confirmed!" even
            for a pending or cancelled booking. */}
        <View
          style={{
            margin: 14,
            backgroundColor: statusTone.bg,
            borderWidth: 1.5,
            borderColor: statusTone.border,
            borderRadius: 14,
            padding: 14,
            alignItems: "center",
          }}
        >
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: "rgba(255,255,255,0.55)", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
            <Icon name={statusTone.icon} size={26} color={statusTone.color} weight="fill" />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "800",
              color: statusTone.color,
              marginBottom: 3,
            }}
          >
            {statusTone.title}
          </Text>
          <Text
            style={{
              fontSize: 11,
              color: C.text,
              textAlign: "center",
              lineHeight: 18,
            }}
          >
            {[stayName, stayDates].filter(Boolean).join(" · ")}
          </Text>
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 10,
              paddingHorizontal: 16,
              paddingVertical: 8,
              marginTop: 10,
            }}
          >
            <Text style={{ fontSize: 9, color: C.muted, textAlign: "center" }}>
              Booking ID
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "900",
                color: C.navy,
                letterSpacing: 2,
              }}
            >
              {bookingId || "—"}
            </Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={{ marginHorizontal: 14, marginBottom: 12 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: C.navy,
              marginBottom: 10,
            }}
          >
            Timeline
          </Text>
          {STEPS.map((step, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                gap: 10,
                marginBottom: i < STEPS.length - 1 ? 4 : 0,
              }}
            >
              {/* Dot + line */}
              <View style={{ alignItems: "center", width: 20 }}>
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: step.done
                      ? C.green
                      : step.active
                        ? C.coral
                        : C.cream2,
                    borderWidth: 2,
                    borderColor: step.done
                      ? C.green
                      : step.active
                        ? C.coral
                        : C.border,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {step.done && (
                    <Icon name="check" size={10} color="#FFFFFF" weight="bold" />
                  )}
                  {step.active && (
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: C.coral,
                      }}
                    />
                  )}
                </View>
                {i < STEPS.length - 1 && (
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      backgroundColor: step.done ? C.green : C.cream2,
                      minHeight: 20,
                    }}
                  />
                )}
              </View>
              {/* Content */}
              <View style={{ flex: 1, paddingBottom: 14 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "600",
                    color: step.done
                      ? C.text
                      : step.active
                        ? C.coral
                        : C.muted,
                  }}
                >
                  {step.label}
                </Text>
                <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>
                  {step.sub}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Host contact */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 12,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            padding: 12,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: C.navy,
              marginBottom: 8,
            }}
          >
            Your Host
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: C.amberMid,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="hotel" size={19} color={C.amberDark} weight="fill" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>
                {stayName}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted }}>
                Your host for this stay
              </Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/(app)/personal/booking-chat" as any,
                  params: {
                    bookingId: bookingId ?? "",
                    listingId: listingId ?? "",
                    listingName: listingName ?? "",
                  },
                })
              }
              style={{
                backgroundColor: C.amberMid,
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 6,
              }}
            >
              <Text
                style={{ fontSize: 10, fontWeight: "600", color: C.amberDark }}
              >
                Chat
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Actions — both used to show on every booking, so a cancelled stay
            still offered "Cancel Booking" and an upcoming one asked for a
            review. Each now appears only when it applies. */}
        <View style={{ marginHorizontal: 14, marginBottom: 20, gap: 8 }}>
          {ended && !cancelled && (
            <TouchableOpacity
              onPress={() => router.push({
                pathname: "/(app)/personal/post-trip-review" as any,
                params: { listingId, bookingId, listingName, checkIn, checkOut },
              })}
              style={{
                backgroundColor: C.coral,
                borderRadius: 12,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
                Leave a review
              </Text>
            </TouchableOpacity>
          )}
          {!cancelled && !completed && !ended && (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/(app)/personal/booking-cancellation" as any,
                  params: { bookingId: bookingId ?? "", listingName: listingName ?? "" },
                })
              }
              style={{
                backgroundColor: C.redBg,
                borderRadius: 12,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.red }}>
                Cancel Booking
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
