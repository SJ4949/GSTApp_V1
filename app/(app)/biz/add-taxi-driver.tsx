import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useCreateDraftMutation } from "@/store/apiSlice";
import { useSubmitListing } from "./form/useSubmitListing";
import {
    TaxiDriverFormProvider,
    useTaxiDriverForm,
} from "./taxi-driver/form/TaxiDriverFormik";
import StepAvailability from "./taxi-driver/steps/StepAvailability";
import StepDriverDocs from "./taxi-driver/steps/StepDriverDocs";
import StepDriverTypeId from "./taxi-driver/steps/StepDriverTypeId";
import StepFaresPricing from "./taxi-driver/steps/StepFaresPricing";
import StepPersonalDetails from "./taxi-driver/steps/StepPersonalDetails";
import StepPoliciesSafety from "./taxi-driver/steps/StepPoliciesSafety";
import StepReviewSubmit from "./taxi-driver/steps/StepReviewSubmit";
import StepServiceArea from "./taxi-driver/steps/StepServiceArea";
import StepVehicleDetails from "./taxi-driver/steps/StepVehicleDetails";
import StepVehicleDocs from "./taxi-driver/steps/StepVehicleDocs";
import type { TaxiDriverFormValues } from "./taxi-driver/types";

// ── Step metadata ─────────────────────────────────────────────────────────
const TOTAL_STEPS = 10;

const STEPS = [
  {
    label: "What kind of driver are you?",
    description: "Your type shapes your profile and document requirements",
  },
  {
    label: "Personal & contact details",
    description: "Shown on booking confirmations and public profile",
  },
  {
    label: "Vehicle details",
    description:
      "Add your primary vehicle. Fleet operators can add more later.",
  },
  {
    label: "Vehicle documents",
    description: "All mandatory — expired documents block listing activation",
  },
  {
    label: "Driver documents",
    description: "Identity, licence, and background verification",
  },
  {
    label: "Service area & coverage",
    description: "Where you pick up and where you can go",
  },
  {
    label: "Fares & pricing",
    description: "Set your rates — passengers see these before booking",
  },
  {
    label: "Availability & schedule",
    description: "When you're available — passengers filter by this",
  },
  {
    label: "Policies & safety",
    description: "Shown to passengers before booking",
  },
  {
    label: "Review & go live",
    description: "Preview your public driver profile before submitting",
  },
];

// ── Inner navigator ───────────────────────────────────────────────────────

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values,
    errors,
  } =
    useTaxiDriverForm();
  const [createDraft] = useCreateDraftMutation();
  const [savingDraft, setSavingDraft] = useState(false);

  const saveDraft = async () => {
    if (savingDraft) return;
    setSavingDraft(true);
    try {
      await createDraft({
        listingType: "taxi_driver",
        formData: {
          ...values,
          title: [values.make, values.model].filter(Boolean).join(" ") || values.legalName,
          city: values.primaryCity || values.city,
        },
        currentStep,
      }).unwrap();
      Alert.alert("Draft Saved", "You can resume this listing anytime from your drafts.");
    } catch (err: any) {
      Alert.alert("Could not save draft", err?.data?.message ?? "Please try again.");
    } finally {
      setSavingDraft(false);
    }
  };

  return (
    <WizardChrome
      kind="Driver Onboarding"
      steps={STEPS}
      currentStep={currentStep}
      totalSteps={totalSteps}
      goNext={goNext}
      goBack={goBack}
      errors={errors}
      isSubmitting={isSubmitting}
      onSaveDraft={saveDraft}
      savingDraft={savingDraft}
    >
      {currentStep === 1 && <StepDriverTypeId />}
      {currentStep === 2 && <StepPersonalDetails />}
      {currentStep === 3 && <StepVehicleDetails />}
      {currentStep === 4 && <StepVehicleDocs />}
      {currentStep === 5 && <StepDriverDocs />}
      {currentStep === 6 && <StepServiceArea />}
      {currentStep === 7 && <StepFaresPricing />}
      {currentStep === 8 && <StepAvailability />}
      {currentStep === 9 && <StepPoliciesSafety />}
      {currentStep === 10 && <StepReviewSubmit />}
    </WizardChrome>
  );
}

// ── Root — provides Formik context ───────────────────────────────────────

export default function AddTaxiDriverScreen() {
  const router = useRouter();
  const submitListing = useSubmitListing("taxi_driver");

  const handleSubmit = async (values: TaxiDriverFormValues) => {
    await submitListing({
      formData: {
        ...values,
        title:
          [values.make, values.model].filter(Boolean).join(" ") ||
          values.legalName,
        city: values.primaryCity || values.city,
      },
      photos: values.vehiclePhotos,
      currentStep: TOTAL_STEPS,
      onDone: () => router.back(),
    });
  };

  return (
    <TaxiDriverFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </TaxiDriverFormProvider>
  );
}
