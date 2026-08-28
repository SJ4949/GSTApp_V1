// Shared chrome for every "add a listing" wizard (hotel, trek guide, taxi,
// travel agent, adventure, gear, ride rental). Each wizard supplies its step
// metadata and body; the gradient header, segmented progress bar and footer
// navigation are identical everywhere, so a business owner learns the flow
// once and it holds for all seven listing types.

import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, headerGradient, radius, space, useTheme } from "@/theme";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/** Wizards were authored with either `description` or `desc` — accept both. */
export interface WizardStepMeta {
  label: string;
  description?: string;
  desc?: string;
}

/** `chainBrand` → "Chain brand", so a missing field can be named without
 *  hand-maintaining a label map for every field in all seven wizards. */
function humanise(key: string) {
  const words = key
    .replace(/([A-Z])/g, " $1")
    .replace(/[._]/g, " ")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Formik errors nest (arrays of objects for repeaters) — collect the top-level
 *  field names that actually have a problem. */
function missingFields(errors: Record<string, unknown> | undefined): string[] {
  if (!errors) return [];
  return Object.keys(errors).filter((k) => {
    const v = errors[k];
    return v !== undefined && v !== null && v !== false;
  });
}

interface Props {
  /** e.g. "Guide Listing" — shown in the step eyebrow */
  kind: string;
  steps: WizardStepMeta[];
  currentStep: number;
  totalSteps: number;
  /** resolves false when this step failed validation */
  goNext: () => void | boolean | Promise<boolean | void>;
  goBack: () => void;
  /** current step's Formik errors — used to name what still needs filling */
  errors?: Record<string, unknown>;
  isSubmitting?: boolean;
  /** last-step draft action; omit to hide the button */
  onSaveDraft?: () => void;
  savingDraft?: boolean;
  submitLabel?: string;
  children: React.ReactNode;
}

export function WizardChrome({
  kind,
  steps,
  currentStep,
  totalSteps,
  goNext,
  goBack,
  errors,
  isSubmitting = false,
  onSaveDraft,
  savingDraft = false,
  submitLabel = "Submit for Review",
  children,
}: Props) {
  const { t } = useTheme();
  const step = steps[currentStep - 1];
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  // Continue used to fail silently: goNext() validates and marks fields
  // touched, but its result was discarded, so a step whose fields don't render
  // inline errors gave the user nothing at all.
  const [blocked, setBlocked] = React.useState<string[] | null>(null);
  React.useEffect(() => setBlocked(null), [currentStep]);

  const handleNext = async () => {
    const ok = await goNext();
    if (ok === false) {
      setBlocked(missingFields(errors));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {},
      );
    } else {
      setBlocked(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top"]}>
      <StatusBar style="light" animated />

      {/* ── Header: back, segmented progress, step title ── */}
      <GradientHeader safeTop={false} style={{ paddingBottom: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <PressableScale
            haptic={false}
            onPress={goBack}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "rgba(151,178,255,0.14)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="back" size={16} color={headerGradient.text} />
          </PressableScale>

          {/* Progress — one segment per step, filled up to the current one */}
          <View style={{ flex: 1, flexDirection: "row", gap: 3 }}>
            {Array.from({ length: totalSteps }).map((_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 3,
                  borderRadius: 2,
                  backgroundColor:
                    i + 1 < currentStep
                      ? "rgba(79,217,232,0.5)" // done
                      : i + 1 === currentStep
                        ? "#4FD9E8" // active
                        : "rgba(151,178,255,0.18)", // upcoming
                }}
              />
            ))}
          </View>
        </View>

        <Text
          style={{
            fontSize: 10,
            fontFamily: font.bodyBold,
            color: "#4FD9E8",
            letterSpacing: 1.2,
            textTransform: "uppercase",
            marginBottom: 5,
          }}
        >
          {kind} · Step {currentStep} of {totalSteps}
        </Text>

        <Text
          style={{
            fontSize: 20,
            fontFamily: font.display,
            color: headerGradient.text,
            lineHeight: 26,
            marginBottom: 4,
          }}
        >
          {step?.label}
        </Text>

        <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
          {step?.description ?? step?.desc}
        </Text>
      </GradientHeader>

      {/* ── Step body + footer (keyboard-aware) ── */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <View style={{ flex: 1, backgroundColor: t.ground }}>{children}</View>

        {/* ── Footer nav ── */}
        <SafeAreaView
          edges={["bottom"]}
          style={{
            backgroundColor: t.surface,
            borderTopWidth: 1,
            borderTopColor: t.lineSoft,
            paddingHorizontal: space.lg,
            paddingTop: 12,
          }}
        >
          {/* Why Continue didn't advance */}
          {blocked ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 8,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: t.bad,
                backgroundColor: t.badDim,
                paddingHorizontal: 12,
                paddingVertical: 9,
                marginBottom: 10,
              }}
            >
              <Icon name="info" size={15} color={t.bad} weight="fill" />
              <Text
                style={{
                  flex: 1,
                  fontSize: 11,
                  lineHeight: 16,
                  fontFamily: font.bodyMedium,
                  color: t.text,
                }}
              >
                {blocked.length === 0 ? (
                  "Some required fields are missing or invalid. Check the fields marked above before continuing."
                ) : (
                  <>
                    <Text style={{ fontFamily: font.bodyBold }}>
                      {blocked.length} field{blocked.length > 1 ? "s" : ""} need
                      {blocked.length > 1 ? "" : "s"} attention:{" "}
                    </Text>
                    {blocked.slice(0, 4).map(humanise).join(", ")}
                    {blocked.length > 4 ? ` +${blocked.length - 4} more` : ""}
                  </>
                )}
              </Text>
            </View>
          ) : null}

          {isLastStep ? (
            <View style={{ gap: 8, paddingBottom: 4 }}>
              <NeonButton
                title={isSubmitting ? "Submitting…" : `${submitLabel} 🚀`}
                tone="blue"
                size="lg"
                disabled={isSubmitting}
                onPress={handleNext}
              />
              {onSaveDraft ? (
                <TouchableOpacity
                  onPress={onSaveDraft}
                  disabled={savingDraft}
                  style={{
                    height: 48,
                    borderRadius: radius.xxl,
                    borderWidth: 1.5,
                    borderColor: t.line,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: t.muted, fontFamily: font.bodyBold, fontSize: 14 }}>
                    {savingDraft ? "Saving…" : "Save as Draft"}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : isFirstStep ? (
            <View style={{ paddingBottom: 4 }}>
              <NeonButton title="Continue" tone="blue" size="lg" onPress={handleNext} />
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: 12, paddingBottom: 4 }}>
              <TouchableOpacity
                onPress={goBack}
                style={{
                  flex: 1,
                  height: 50,
                  borderRadius: radius.xxl,
                  borderWidth: 1.5,
                  borderColor: t.line,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: t.muted, fontFamily: font.bodyBold, fontSize: 14 }}>
                  Back
                </Text>
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <NeonButton
                  title={isSubmitting ? "Saving…" : "Save & Next"}
                  tone="blue"
                  size="lg"
                  disabled={isSubmitting}
                  onPress={handleNext}
                />
              </View>
            </View>
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
