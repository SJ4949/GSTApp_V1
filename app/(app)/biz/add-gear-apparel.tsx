import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useCreateDraftMutation } from "@/store/apiSlice";
import { useSubmitListing } from "./form/useSubmitListing";
import {
    GearAppFormProvider,
    useGAForm,
} from "./gear-apparel/form/GearAppFormik";
import StepLocationTrekTags from "./gear-apparel/steps/StepLocationTrekTags";
import StepProductCatalogue from "./gear-apparel/steps/StepProductCatalogue";
import StepProductDetails from "./gear-apparel/steps/StepProductDetails";
import StepPurchaseSources from "./gear-apparel/steps/StepPurchaseSources";
import StepReviewSubmit from "./gear-apparel/steps/StepReviewSubmit";
import StepSellerTypeId from "./gear-apparel/steps/StepSellerTypeId";
import StepSellerVerification from "./gear-apparel/steps/StepSellerVerification";
import StepSizesVariantsPhotos from "./gear-apparel/steps/StepSizesVariantsPhotos";
import StepStoreProfile from "./gear-apparel/steps/StepStoreProfile";
import type { GearAppFormValues } from "./gear-apparel/types";

const TOTAL_STEPS = 9;

const STEPS = [
  {
    label: "What kind of seller are you?",
    desc: "Your type shapes your profile & catalogue options",
  },
  {
    label: "Store profile & contact",
    desc: "Shown on your store page and all product listings",
  },
  {
    label: "Your products",
    desc: "Add all items you sell. Each gets its own listing & purchase links.",
  },
  { label: "Product details", desc: "Add all specifications for this product" },
  {
    label: "Sizes, variants & photos",
    desc: "Add all available options and product imagery",
  },
  {
    label: "Where to buy this product",
    desc: "Add all purchase sources so buyers can choose",
  },
  {
    label: "Location & trek tags",
    desc: "Optional but boosts discovery on trek & region pages",
  },
  {
    label: "Seller verification",
    desc: "Unlocks Verified Seller badge & higher search visibility",
  },
  {
    label: "Review & go live",
    desc: "Preview your store before submitting for approval",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values,
    errors,
  } = useGAForm();
  const [createDraft] = useCreateDraftMutation();
  const [savingDraft, setSavingDraft] = useState(false);

  const saveDraft = async () => {
    if (savingDraft) return;
    setSavingDraft(true);
    try {
      await createDraft({
        listingType: "gear_apparel",
        formData: {
          ...values,
          title: values.storeName || values.legalName,
          city: values.city || values.shopCity,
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
      kind="Gear Seller Onboarding"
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
      {currentStep === 1 && <StepSellerTypeId />}
      {currentStep === 2 && <StepStoreProfile />}
      {currentStep === 3 && <StepProductCatalogue />}
      {currentStep === 4 && <StepProductDetails />}
      {currentStep === 5 && <StepSizesVariantsPhotos />}
      {currentStep === 6 && <StepPurchaseSources />}
      {currentStep === 7 && <StepLocationTrekTags />}
      {currentStep === 8 && <StepSellerVerification />}
      {currentStep === 9 && <StepReviewSubmit />}
    </WizardChrome>
  );
}

export default function AddGearApparelScreen() {
  const router = useRouter();
  const submitListing = useSubmitListing("gear_apparel");

  const handleSubmit = async (values: GearAppFormValues) => {
    const productPhotos = [
      ...(values.products ?? []).flatMap((p) => p.photos ?? []),
      ...(values.productDetails?.photos ?? []),
    ];
    await submitListing({
      formData: {
        ...values,
        title: values.storeName || values.legalName,
        city: values.city || values.shopCity,
      },
      photos: productPhotos.length
        ? productPhotos
        : values.storeLogo
          ? [values.storeLogo]
          : [],
      currentStep: TOTAL_STEPS,
      onDone: () => router.back(),
    });
  };

  return (
    <GearAppFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </GearAppFormProvider>
  );
}
