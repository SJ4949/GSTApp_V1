import { useFormik } from "formik";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import type { FullPackage, PackageTier, TravelAgentFormValues } from "../types";
import { initialTravelAgentValues } from "./initialValues";
import { travelAgentStepSchemas } from "./validationSchema";

// Sub-step labels for the package editor (shown in header when editing a package)
export const PKG_SUB_STEP_LABELS = [
  "", // 0 = hub (unused)
  "Package details & itinerary",
  "What's included & package photos",
  "Pricing & departure dates",
] as const;

export type PkgSubStep = 0 | 1 | 2 | 3;

type TravelAgentFormContextType = ReturnType<
  typeof useFormik<TravelAgentFormValues>
> & {
  currentStep: number;
  totalSteps: number;
  goNext: () => Promise<boolean>;
  goBack: () => void;
  isSubmitting: boolean;
  // Package sub-step state (lives here so the header in add-travel-agent can read it)
  pkgSubStep: PkgSubStep;
  editingPkgId: string | null;
  startCreate: (tier: PackageTier) => void;
  startEdit: (id: string) => void;
  clonePackage: (id: string) => void;
  currentPackage: FullPackage | null;
  setPackageField: <K extends keyof FullPackage>(field: K, value: FullPackage[K]) => void;
  advancePkg: () => void;   // next sub-step (or save on step 3)
  backPkg: () => void;      // previous sub-step (or back to hub on step 1)
  saveDraft: () => void;    // save current sub-step progress as draft
};

const TravelAgentFormContext =
  createContext<TravelAgentFormContextType | null>(null);

type Props = {
  totalSteps: number;
  children: React.ReactNode;
  onSubmit: (values: TravelAgentFormValues) => Promise<void>;
  onBack: () => void;
};

// ── blank draft used when creating a new package ────────────────────────────
function blankDraft(tier: PackageTier): FullPackage {
  return {
    id: Date.now().toString(),
    tier,
    status: "draft",
    title: "",
    destination: "",
    duration: "",
    description: "",
    departureCity: "",
    minPax: "2",
    itinerary: [],
    quickInclusions: [],
    inclusions: [],
    exclusions: [],
    accommodations: [],
    packagePhotos: [],
    adultRate: "",
    childRate: "",
    singleOccupancy: "",
    infantRate: "0",
    gstHandling: "Included in price",
    earlyBirdDiscount: "",
    advancePercent: "50%",
    departureDates: [],
    autoCloseWhenFull: true,
    enableWaitlist: false,
    acceptCustomDateRequests: true,
  };
}

function uniquePackageTitle(baseTitle: string, packages: FullPackage[]) {
  const base = `${baseTitle.trim() || "New Package"} Copy`;
  const existing = new Set(packages.map((pkg) => pkg.title.trim()).filter(Boolean));

  if (!existing.has(base)) {
    return base;
  }

  let next = 2;
  while (existing.has(`${base} ${next}`)) {
    next += 1;
  }

  return `${base} ${next}`;
}

function getValidationSchemaIndex(step: number) {
  const stepToSchemaIndex: Record<number, number> = {
    1: 0,
    2: 1,
    3: 2,
    4: 3,
    5: 7,
    6: 8,
    7: 9,
  };

  return stepToSchemaIndex[step] ?? 0;
}

export function TravelAgentFormProvider({
  totalSteps,
  children,
  onSubmit,
  onBack,
}: Props) {
  const [currentStep, setCurrentStep] = useState(1);
  const [pkgSubStep, setPkgSubStep] = useState<PkgSubStep>(0);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);

  const formik = useFormik<TravelAgentFormValues>({
    initialValues: initialTravelAgentValues,
    validationSchema: travelAgentStepSchemas[getValidationSchemaIndex(currentStep)],
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await onSubmit(values);
    },
  });

  // ── helpers for reading/writing the "draft" package in the packages array ──
  const getDraft = useCallback(
    (id: string | null) =>
      id ? formik.values.packages.find((p) => p.id === id) ?? null : null,
    [formik.values.packages],
  );

  const upsertPkg = useCallback(
    (pkg: FullPackage) => {
      const list = formik.values.packages;
      const idx = list.findIndex((p) => p.id === pkg.id);
      const updated =
        idx >= 0
          ? list.map((p, i) => (i === idx ? pkg : p))
          : [...list, pkg];
      formik.setFieldValue("packages", updated);
    },
    [formik],
  );

  const currentPackage = getDraft(editingPkgId);

  const setPackageField = useCallback(
    <K extends keyof FullPackage>(field: K, value: FullPackage[K]) => {
      const draft = getDraft(editingPkgId);
      if (!draft) return;
      upsertPkg({ ...draft, [field]: value });
    },
    [editingPkgId, getDraft, upsertPkg],
  );

  // ── Package sub-step management ────────────────────────────────────────────
  const startCreate = useCallback(
    (tier: PackageTier) => {
      const draft = blankDraft(tier);
      upsertPkg(draft);
      formik.setFieldValue("draftPackageId", draft.id);
      setEditingPkgId(draft.id);
      setPkgSubStep(1);
    },
    [upsertPkg, formik],
  );

  const startEdit = useCallback(
    (id: string) => {
      formik.setFieldValue("draftPackageId", id);
      setEditingPkgId(id);
      setPkgSubStep(1);
    },
    [formik],
  );

  const clonePackage = useCallback(
    (id: string) => {
      const src = formik.values.packages.find((p) => p.id === id);
      if (!src) return;
      const cloned: FullPackage = {
        ...src,
        id: Date.now().toString(),
        title: uniquePackageTitle(src.title, formik.values.packages),
        status: "draft",
      };
      upsertPkg(cloned);
      formik.setFieldValue("draftPackageId", cloned.id);
      setEditingPkgId(cloned.id);
      setPkgSubStep(1);
    },
    [formik, upsertPkg],
  );

  const advancePkg = useCallback(() => {
    if (pkgSubStep < 3) {
      setPkgSubStep((s) => (s + 1) as PkgSubStep);
    } else {
      // Step 3 done → mark as live and return to hub
      const draft = getDraft(editingPkgId);
      if (draft) upsertPkg({ ...draft, status: "live" });
      setEditingPkgId(null);
      formik.setFieldValue("draftPackageId", null);
      setPkgSubStep(0);
    }
  }, [pkgSubStep, getDraft, editingPkgId, upsertPkg, formik]);

  const backPkg = useCallback(() => {
    if (pkgSubStep > 1) {
      setPkgSubStep((s) => (s - 1) as PkgSubStep);
    } else {
      // Back from sub-step 1 → return to hub (discard if still blank title)
      const draft = getDraft(editingPkgId);
      if (draft && !draft.title.trim()) {
        // Remove empty draft
        formik.setFieldValue(
          "packages",
          formik.values.packages.filter((p) => p.id !== draft.id),
        );
      }
      setEditingPkgId(null);
      formik.setFieldValue("draftPackageId", null);
      setPkgSubStep(0);
    }
  }, [pkgSubStep, getDraft, editingPkgId, formik]);

  const saveDraft = useCallback(() => {
    // Just returns to hub keeping status as "draft"
    setEditingPkgId(null);
    formik.setFieldValue("draftPackageId", null);
    setPkgSubStep(0);
  }, [formik]);

  // ── Main wizard navigation ────────────────────────────────────────────────
  const goNext = async (): Promise<boolean> => {
    // If we're editing a package sub-step, advance the sub-step instead
    if (currentStep === 4 && pkgSubStep > 0) {
      advancePkg();
      return true;
    }
    const errors = await formik.validateForm();
    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors) {
      const touched = Object.keys(errors).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {},
      );
      formik.setTouched(touched, false);
      return false;
    }
    if (currentStep === totalSteps) {
      formik.submitForm();
    } else {
      setCurrentStep((s) => s + 1);
    }
    return true;
  };

  const currentStepRef = useRef(currentStep);
  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  const pkgSubStepRef = useRef(pkgSubStep);
  useEffect(() => {
    pkgSubStepRef.current = pkgSubStep;
  }, [pkgSubStep]);

  const goBack = () => {
    // If we're in a package sub-step, go back within it
    if (currentStepRef.current === 4 && pkgSubStepRef.current > 0) {
      backPkg();
      return;
    }
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    } else {
      onBack();
    }
  };

  // Intercept Android hardware back button
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (currentStepRef.current === 4 && pkgSubStepRef.current > 0) {
        backPkg();
      } else if (currentStepRef.current > 1) {
        setCurrentStep((s) => s - 1);
      } else {
        onBack();
      }
      return true;
    });
    return () => subscription.remove();
  }, [onBack, backPkg]);

  return (
    <TravelAgentFormContext.Provider
      value={{
        ...formik,
        currentStep,
        totalSteps,
        goNext,
        goBack,
        isSubmitting: formik.isSubmitting,
        pkgSubStep,
        editingPkgId,
        startCreate,
        startEdit,
        clonePackage,
        currentPackage,
        setPackageField,
        advancePkg,
        backPkg,
        saveDraft,
      }}
    >
      {children}
    </TravelAgentFormContext.Provider>
  );
}

export function useTravelAgentForm() {
  const ctx = useContext(TravelAgentFormContext);
  if (!ctx) {
    throw new Error("useTravelAgentForm must be used inside <TravelAgentFormProvider>");
  }
  return ctx;
}
