import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useCreateDraftMutation } from "@/store/apiSlice";
import { useSubmitListing } from "./form/useSubmitListing";
import {
    PKG_SUB_STEP_LABELS,
    TravelAgentFormProvider,
    useTravelAgentForm,
} from "./travel-agent/form/TravelAgentFormik";
import StepAgentTypeId from "./travel-agent/steps/StepAgentTypeId";
import StepInclusionsPhotos from "./travel-agent/steps/StepInclusionsPhotos";
import StepPackageDetails from "./travel-agent/steps/StepPackageDetails";
import StepPackageTiers from "./travel-agent/steps/StepPackageTiers";
import StepPoliciesTrust from "./travel-agent/steps/StepPoliciesTrust";
import StepPricingAvailability from "./travel-agent/steps/StepPricingAvailability";
import StepProfileContact from "./travel-agent/steps/StepProfileContact";
import StepReviewSubmit from "./travel-agent/steps/StepReviewSubmit";
import StepServicesRegions from "./travel-agent/steps/StepServicesRegions";
import StepVerificationDocs from "./travel-agent/steps/StepVerificationDocs";
import type { TravelAgentFormValues } from "./travel-agent/types";

const TOTAL_STEPS = 7;

const STEPS = [
  {
    label: "What kind of travel professional are you?",
    description: "This shapes your profile, badge & verification requirements",
  },
  {
    label: "Profile & contact details",
    description: "Shown publicly on your listing page",
  },
  {
    label: "Services, regions & languages",
    description: "Customers search by destination & service — be specific",
  },
  {
    label: "Create your packages",
    description:
      "Add 1 or more packages. Same destination, different tiers = separate packages.",
  },
  {
    label: "Policies & trust settings",
    description: "Cancellation rules and customer safety",
  },
  {
    label: "Identity & verification",
    description: "Unlocks Verified Agent badge and higher search ranking",
  },
  {
    label: "Review & go live",
    description: "Preview your public profile before submitting for review",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, pkgSubStep, values,
    errors,
  } =
    useTravelAgentForm();
  const [createDraft] = useCreateDraftMutation();
  const [savingDraft, setSavingDraft] = useState(false);

  const saveDraft = async () => {
    if (savingDraft) return;
    setSavingDraft(true);
    try {
      await createDraft({
        listingType: "travel_agent",
        formData: {
          ...values,
          title: values.agencyName || values.legalName,
          city: values.city,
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

  const displaySteps = STEPS.map((s, i) =>
    i === 3 && pkgSubStep > 0 ? { ...s, label: PKG_SUB_STEP_LABELS[pkgSubStep] } : s,
  );

  return (
    <WizardChrome
      kind="Agent Listing"
      steps={displaySteps}
      currentStep={currentStep}
      totalSteps={totalSteps}
      goNext={goNext}
      goBack={goBack}
      errors={errors}
      isSubmitting={isSubmitting}
      onSaveDraft={saveDraft}
      savingDraft={savingDraft}
    >
      {currentStep === 1 && <StepAgentTypeId />}
      {currentStep === 2 && <StepProfileContact />}
      {currentStep === 3 && <StepServicesRegions />}
      {currentStep === 4 && pkgSubStep === 0 && <StepPackageTiers />}
      {currentStep === 4 && pkgSubStep === 1 && <StepPackageDetails />}
      {currentStep === 4 && pkgSubStep === 2 && <StepInclusionsPhotos />}
      {currentStep === 4 && pkgSubStep === 3 && <StepPricingAvailability />}
      {currentStep === 5 && <StepPoliciesTrust />}
      {currentStep === 6 && <StepVerificationDocs />}
      {currentStep === 7 && <StepReviewSubmit />}
    </WizardChrome>
  );
}

export default function AddTravelAgentScreen() {
  const router = useRouter();
  const submitListing = useSubmitListing("travel_agent");

  const handleSubmit = async (values: TravelAgentFormValues) => {
    // Saved packages carry their own photos; the top-level packagePhotos
    // array is scratch space for the package still being edited.
    const photos = values.packages?.length
      ? values.packages.flatMap((p) => p.packagePhotos ?? [])
      : (values.packagePhotos ?? []);
    await submitListing({
      formData: {
        ...values,
        title: values.agencyName || values.legalName,
        city: values.city,
      },
      photos,
      currentStep: TOTAL_STEPS,
      onDone: () => router.back(),
    });
  };

  return (
    <TravelAgentFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </TravelAgentFormProvider>
  );
}
