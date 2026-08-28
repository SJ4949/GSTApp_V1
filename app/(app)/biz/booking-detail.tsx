import { NoteCard, SectionLabel } from "@/components/ui/FormKit";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import {
  useGetBusinessBookingByIdQuery,
  useUpdateBusinessBookingStatusMutation,
} from "@/store/apiSlice";
import { font, headerGradient, motion, Palette, radius, space, useTheme } from "@/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DECLINE_REASONS = [
  "Dates no longer available",
  "Capacity full (group too large)",
  "Guest requirements cannot be met",
  "Listing under maintenance",
  "Other (specify below)",
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function initials(name: string) {
  return (name ?? "??").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}

function fmtDate(d?: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
}

function fmtDateRange(a?: string, b?: string) {
  if (!a || !b) return "—";
  const from = new Date(a).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  const to = new Date(b).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  return `${from} – ${to}`;
}

function daysBetween(a?: string, b?: string) {
  if (!a || !b) return 0;
  return Math.max(1, Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000));
}

function inr(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

function statusLabel(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function statusSteps(status: string) {
  const s = (status ?? "").toLowerCase();
  const map: Record<string, string> = {
    pending: "active", confirmed: "done", cancelled: "done", completed: "done",
  };
  return [
    { label: "Payment\nReceived", state: s === "pending" ? "done" : "done" },
    { label: "Awaiting\nConfirm", state: map[s] === "done" ? "done" : s === "pending" ? "active" : "todo" },
    { label: "Confirmed", state: s === "confirmed" || s === "completed" ? "done" : "todo" },
    { label: "Completed", state: s === "completed" ? "done" : "todo" },
  ];
}

/** Key / value row used by every detail card on this screen. */
function DetailRow({
  label,
  value,
  valueColor,
  t,
  last,
  strong,
}: {
  label: string;
  value: string;
  valueColor?: string;
  t: Palette;
  last?: boolean;
  strong?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 7,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: t.lineSoft,
      }}
    >
      <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>{label}</Text>
      <Text
        style={{
          fontSize: 11,
          fontFamily: strong ? font.bodyBold : font.bodySemi,
          color: valueColor ?? t.text,
          flex: 1,
          textAlign: "right",
          fontVariant: ["tabular-nums"],
        }}
      >
        {value}
      </Text>
    </View>
  );
}

/** Slate sheet header shared by both modals. */
function SheetHeader({
  title,
  sub,
  onClose,
}: {
  title: string;
  sub: string;
  onClose: () => void;
}) {
  return (
    <GradientHeader safeTop={false} style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <PressableScale
          haptic={false}
          onPress={onClose}
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: "rgba(151,178,255,0.14)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="back" size={14} color={headerGradient.text} />
        </PressableScale>
        <Text style={{ fontSize: 16, fontFamily: font.display, color: headerGradient.text }}>
          {title}
        </Text>
      </View>
      <Text
        style={{
          fontSize: 10,
          fontFamily: font.bodyMedium,
          color: headerGradient.subText,
          marginLeft: 38,
          marginTop: 2,
        }}
      >
        {sub}
      </Text>
    </GradientHeader>
  );
}

export default function BookingDetailScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const { id: bookingId } = useLocalSearchParams<{ id: string }>();

  // ── API hooks ────────────────────────────────────────────────────────────
  const { data: bookingData, isLoading, refetch } = useGetBusinessBookingByIdQuery(
    bookingId ?? "",
    { skip: !bookingId },
  );
  const [updateStatus, { isLoading: updating }] = useUpdateBusinessBookingStatusMutation();

  const booking: any = bookingData?.data ?? null;

  // ── Local modal state ────────────────────────────────────────────────────
  const [showDecline, setShowDecline] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [declineReason, setDeclineReason] = useState(0);
  const [declineNote, setDeclineNote] = useState("");

  // ── Derived display values ───────────────────────────────────────────────
  const guestName: string = booking?.traveller?.name ?? booking?.travellerName ?? "Guest";
  const guestInitials = initials(guestName);
  const listingTitle: string = booking?.listingTitle ?? booking?.listing?.title ?? "Listing";
  const guests: number = booking?.guests ?? 1;
  const guestsStr = `${guests} guest${guests !== 1 ? "s" : ""}`;
  const checkIn: string | undefined = booking?.checkIn ?? booking?.startDate;
  const checkOut: string | undefined = booking?.checkOut ?? booking?.endDate;
  const dateRange = fmtDateRange(checkIn, checkOut);
  const nights = daysBetween(checkIn, checkOut);
  const durationStr = `${nights} night${nights !== 1 ? "s" : ""}`;
  const status: string = booking?.status ?? "pending";
  const gross: number = Number(booking?.totalAmount ?? 0);
  const platformFee = gross * 0.03;
  const tds = gross * 0.01;
  const youReceive = gross - platformFee - tds;
  const paidAmount = Number(booking?.paidAmount ?? 0);
  const advancePct = gross > 0 ? Math.round((paidAmount / gross) * 100) : 0;
  const specialReq: string = booking?.bookingDetails?.specialRequest ?? booking?.specialRequest ?? "—";
  const bookingIdDisplay = booking?.id ? booking.id.slice(0, 8).toUpperCase() : bookingId?.slice(0, 8).toUpperCase() ?? "—";

  const steps = statusSteps(status);
  const isPending = status === "pending";

  // ── Handlers ─────────────────────────────────────────────────────────────
  async function handleConfirmBooking() {
    if (!bookingId || updating) return;
    try {
      await updateStatus({ id: bookingId, status: "confirmed" }).unwrap();
      setShowConfirm(false);
      Alert.alert(
        "Booking Confirmed! 🎉",
        `${guestName} has been notified. Dates are blocked in your calendar.`,
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (e: any) {
      Alert.alert("Failed", e?.data?.error ?? "Could not confirm booking. Please try again.");
    }
  }

  async function handleDeclineBooking() {
    if (!bookingId || updating) return;
    try {
      await updateStatus({ id: bookingId, status: "cancelled" }).unwrap();
      setShowDecline(false);
      Alert.alert(
        "Booking Declined",
        `${guestName} has been notified and a full refund has been initiated.`,
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (e: any) {
      Alert.alert("Failed", e?.data?.error ?? "Could not decline booking. Please try again.");
    }
  }

  const stepColor = (state: string) =>
    state === "done" ? t.ok : state === "active" ? t.warm : t.glass;

  // ── Loading / error states ───────────────────────────────────────────────
  if (isLoading || !booking) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30", alignItems: "center", justifyContent: "center" }} edges={["top", "bottom"]}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={headerGradient.text} />
        <Text style={{ color: headerGradient.subText, fontSize: 12, fontFamily: font.bodyMedium, marginTop: 10 }}>
          {isLoading ? "Loading booking…" : "Booking not found"}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
        {/* ── Header ── */}
        <GradientHeader safeTop={false}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <PressableScale
              haptic={false}
              onPress={() => router.back()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "rgba(151,178,255,0.14)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="back" size={15} color={headerGradient.text} />
            </PressableScale>
            <Text
              style={{
                fontSize: 10,
                fontFamily: font.bodyMedium,
                color: headerGradient.subText,
                fontVariant: ["tabular-nums"],
              }}
            >
              Booking #{bookingIdDisplay}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: "rgba(79,217,232,0.2)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, fontFamily: font.display, color: "#BFEFF7" }}>
                {guestInitials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontFamily: font.display, color: headerGradient.text }}>
                {guestName}
              </Text>
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
                {listingTitle} · {guestsStr}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: isPending ? "rgba(255,168,92,0.16)" : "rgba(79,217,232,0.16)",
                borderWidth: 1,
                borderColor: isPending ? "rgba(255,168,92,0.4)" : "rgba(79,217,232,0.4)",
                borderRadius: radius.pill,
                paddingHorizontal: 9,
                paddingVertical: 3,
              }}
            >
              <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: isPending ? "#FFA85C" : "#4FD9E8" }}>
                {statusLabel(status)}
              </Text>
            </View>
          </View>
        </GradientHeader>

        {/* ── Status timeline ── */}
        <View
          style={{
            backgroundColor: t.surface,
            borderBottomWidth: 1,
            borderBottomColor: t.lineSoft,
            paddingHorizontal: space.lg,
            paddingVertical: 10,
          }}
        >
          <Text
            style={{
              fontSize: 9,
              fontFamily: font.bodyBold,
              color: t.heading,
              textTransform: "uppercase",
              letterSpacing: 1.2,
              marginBottom: 8,
            }}
          >
            Booking Status
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {steps.map((step, i) => (
              <React.Fragment key={step.label}>
                <View style={{ flex: 1, alignItems: "center", gap: 3 }}>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: stepColor(step.state),
                      borderWidth: step.state === "todo" ? 1 : 0,
                      borderColor: t.line,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {step.state === "done" ? (
                      <Icon name="check" size={11} color="#0A0F1D" weight="bold" />
                    ) : (
                      <Text
                        style={{
                          fontSize: 9,
                          fontFamily: font.bodyBold,
                          color: step.state === "todo" ? t.muted : "#0A0F1D",
                        }}
                      >
                        {step.state === "active" ? "!" : String(i + 1)}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={{
                      fontSize: 8,
                      fontFamily: font.bodyMedium,
                      color: t.muted,
                      textAlign: "center",
                    }}
                  >
                    {step.label}
                  </Text>
                </View>
                {i < steps.length - 1 && (
                  <View
                    style={{
                      flex: 1,
                      height: 2,
                      backgroundColor: step.state === "done" ? t.ok : t.line,
                      marginTop: -14,
                    }}
                  />
                )}
              </React.Fragment>
            ))}
          </View>
          {isPending && (
            <Text
              style={{
                fontSize: 9,
                fontFamily: font.bodyBold,
                color: t.warm,
                textAlign: "center",
                marginTop: 6,
              }}
            >
              ⏱ Awaiting your confirmation
            </Text>
          )}
        </View>

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 4 }}>
          {/* ── Booking Details ── */}
          <Reveal>
            <SectionLabel>Booking Details</SectionLabel>
            <GlassCard padded={false} style={{ padding: 12, marginBottom: 12 }}>
              <DetailRow label="Listing" value={listingTitle} t={t} />
              <DetailRow label="Dates" value={dateRange} t={t} />
              <DetailRow label="Duration" value={durationStr} t={t} />
              <DetailRow label="Guests" value={guestsStr} t={t} />
              <DetailRow label="Gross Amount" value={inr(gross)} valueColor={t.accent} t={t} />
              <DetailRow label="Platform Fee (3%)" value={`– ${inr(platformFee)}`} valueColor={t.bad} t={t} />
              <DetailRow label="TDS (1%)" value={`– ${inr(tds)}`} valueColor={t.bad} t={t} />
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: 9,
                  marginTop: 2,
                  borderTopWidth: 2,
                  borderTopColor: t.line,
                }}
              >
                <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }}>
                  You Receive
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: font.display,
                    color: t.ok,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {inr(youReceive)}
                </Text>
              </View>
            </GlassCard>
          </Reveal>

          {/* ── Guest Info ── */}
          <Reveal delay={motion.stagger}>
            <SectionLabel>Guest Info</SectionLabel>
            <GlassCard padded={false} style={{ padding: 12, marginBottom: 12 }}>
              <DetailRow label="Name" value={guestName} t={t} />
              <DetailRow label="Mobile" value="Verified ✓" valueColor={t.ok} t={t} />
              <DetailRow label="Advance Paid" value={paidAmount > 0 ? `${advancePct}% (${inr(paidAmount)})` : "—"} t={t} />
              <DetailRow label="Special Request" value={specialReq} t={t} last />
            </GlassCard>

            {/* Chat button */}
            <PressableScale
              onPress={() => router.push({ pathname: "/(app)/biz/chat-detail" as any, params: { bookingId } })}
              style={{
                padding: 11,
                borderRadius: radius.md,
                backgroundColor: t.accentDim,
                borderWidth: 1,
                borderColor: t.accent,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <Icon name="messages" size={14} color={t.accent} />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.accent }}>
                Chat Guest
              </Text>
            </PressableScale>
          </Reveal>
        </View>
      </ScrollView>

      {/* ── Bottom action bar (only for pending bookings) ── */}
      {isPending && (
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            paddingHorizontal: space.lg,
            paddingVertical: 12,
            backgroundColor: t.surface,
            borderTopWidth: 1,
            borderTopColor: t.lineSoft,
          }}
        >
          <TouchableOpacity
            onPress={() => setShowDecline(true)}
            disabled={updating}
            style={{
              flex: 1,
              borderWidth: 1.5,
              borderColor: t.bad,
              borderRadius: radius.md,
              padding: 13,
              alignItems: "center",
              opacity: updating ? 0.5 : 1,
            }}
          >
            <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.bad }}>✕ Decline</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <NeonButton
              title="✓ Confirm Booking"
              tone="blue"
              size="lg"
              onPress={() => setShowConfirm(true)}
            />
          </View>
        </View>
      )}

      {/* ── DECLINE MODAL ── */}
      <Modal visible={showDecline} animationType="slide" transparent>
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(10,15,29,0.55)" }}
          onPress={() => setShowDecline(false)}
        />
        <View
          style={{
            backgroundColor: t.ground,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            overflow: "hidden",
          }}
        >
          <SheetHeader
            title="Decline Booking"
            sub={`${guestName} · ${listingTitle}`}
            onClose={() => setShowDecline(false)}
          />
          <ScrollView style={{ maxHeight: 500 }}>
            <View style={{ padding: space.lg }}>
              <NoteCard tone="bad" icon="notifications">
                Declining will notify the guest immediately and trigger a full refund.
              </NoteCard>

              <SectionLabel>Reason for Declining</SectionLabel>
              {DECLINE_REASONS.map((r, i) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setDeclineReason(i)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    paddingVertical: 9,
                  }}
                >
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      borderWidth: 2,
                      borderColor: declineReason === i ? t.accent : t.line,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {declineReason === i && (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: t.accent,
                        }}
                      />
                    )}
                  </View>
                  <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.text }}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}

              <SectionLabel>Additional Message (optional)</SectionLabel>
              <TextInput
                value={declineNote}
                onChangeText={setDeclineNote}
                multiline
                style={{
                  backgroundColor: t.surface,
                  borderWidth: 1.5,
                  borderColor: t.line,
                  borderRadius: radius.md,
                  padding: 11,
                  fontSize: 12,
                  fontFamily: font.bodyMedium,
                  color: t.text,
                  minHeight: 70,
                  textAlignVertical: "top",
                  marginBottom: 12,
                }}
                placeholder="Add a message to the guest…"
                placeholderTextColor={t.faint}
              />

              <NoteCard tone="warm" icon="sparkle">
                Declining frequently lowers your listing&apos;s ranking. Suggest alternate dates
                when possible.
              </NoteCard>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setShowDecline(false)}
                  style={{
                    flex: 1,
                    borderWidth: 1.5,
                    borderColor: t.line,
                    borderRadius: radius.md,
                    padding: 13,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.muted }}>
                    Keep Pending
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDeclineBooking}
                  disabled={updating}
                  style={{
                    flex: 1,
                    backgroundColor: t.bad,
                    borderRadius: radius.md,
                    padding: 13,
                    alignItems: "center",
                    opacity: updating ? 0.5 : 1,
                  }}
                >
                  {updating ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: "#fff" }}>
                      Decline Booking
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* ── CONFIRM MODAL ── */}
      <Modal visible={showConfirm} animationType="slide" transparent>
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(10,15,29,0.55)" }}
          onPress={() => setShowConfirm(false)}
        />
        <View
          style={{
            backgroundColor: t.ground,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            overflow: "hidden",
          }}
        >
          <SheetHeader
            title="Confirm Booking?"
            sub="Review details before confirming"
            onClose={() => setShowConfirm(false)}
          />
          <ScrollView style={{ maxHeight: 500 }}>
            <View style={{ padding: space.lg }}>
              {/* Celebration summary */}
              <GlassCard
                padded={false}
                style={{
                  padding: 16,
                  marginBottom: 12,
                  alignItems: "center",
                  borderWidth: 2,
                  borderColor: t.accent,
                }}
              >
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 23,
                    backgroundColor: t.okDim,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                  }}
                >
                  <Icon name="check" size={22} color={t.ok} weight="bold" />
                </View>
                <Text style={{ fontSize: 16, fontFamily: font.display, color: t.text, marginBottom: 4 }}>
                  Confirm for {guestName}
                </Text>
                <Text
                  style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 10 }}
                >
                  {listingTitle} · {dateRange} · {guestsStr}
                </Text>
                <Text
                  style={{
                    fontSize: 22,
                    fontFamily: font.display,
                    color: t.accent,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {inr(gross)}
                </Text>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                  You receive {inr(youReceive)} after fees
                </Text>
              </GlassCard>

              <NoteCard tone="ok" icon="check">
                {guestName} will be notified immediately.{paidAmount > 0 ? ` ${inr(paidAmount)} advance is held in escrow.` : ""}
              </NoteCard>

              <NoteCard tone="warm" icon="calendar">
                These dates ({dateRange}) will be auto-blocked in your Availability Calendar.
              </NoteCard>

              <GlassCard padded={false} style={{ padding: 12, marginBottom: 12 }}>
                <DetailRow label="Instant Confirm" value="OFF — manual" t={t} />
                <DetailRow label="Payout Release" value={checkOut ? `D+1 after ${fmtDate(checkOut)}` : "—"} t={t} />
                <DetailRow label="Cancellation Policy" value="Moderate (50% refund)" t={t} last />
              </GlassCard>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setShowConfirm(false)}
                  style={{
                    flex: 1,
                    borderWidth: 1.5,
                    borderColor: t.line,
                    borderRadius: radius.md,
                    padding: 13,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.muted }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <NeonButton
                    title={updating ? "Confirming…" : "✓ Confirm Booking"}
                    tone="forest"
                    size="lg"
                    onPress={handleConfirmBooking}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
