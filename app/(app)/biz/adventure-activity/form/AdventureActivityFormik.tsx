import { useFormik } from "formik";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import type { AdventureActivityFormValues } from "../types";
import { initialAdventureActivityValues } from "./initialValues";
import { adventureActivityStepSchemas } from "./validationSchema";

type AAFormContextType = ReturnType<typeof useFormik<AdventureActivityFormValues>> & {
  currentStep: number;
  totalSteps: number;
  goNext: () => Promise<boolean>;
  goBack: () => void;
  isSubmitting: boolean;
  setField: (field: string, value: any) => void;
};

const AAFormContext = createContext<AAFormContextType | null>(null);

type Props = {
  totalSteps: number;
  children: React.ReactNode;
  onSubmit: (values: AdventureActivityFormValues) => Promise<void>;
  onBack: () => void;
};

export function AdventureActivityFormProvider({ totalSteps, children, onSubmit, onBack }: Props) {
  const [currentStep, setCurrentStep] = useState(1);

  const formik = useFormik<AdventureActivityFormValues>({
    initialValues: initialAdventureActivityValues,
    validationSchema: adventureActivityStepSchemas[currentStep - 1],
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => { await onSubmit(values); },
  });

  const goNext = async (): Promise<boolean> => {
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      formik.setTouched(Object.keys(errors).reduce((acc, k) => ({ ...acc, [k]: true }), {}), false);
      return false;
    }
    if (currentStep === totalSteps) {
      formik.submitForm();
    } else {
      setCurrentStep((s) => s + 1);
    }
    return true;
  };

  // Keep a stable ref so the BackHandler callback always sees the latest step
  const currentStepRef = useRef(currentStep);
  useEffect(() => { currentStepRef.current = currentStep; }, [currentStep]);

  const goBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
    else onBack();
  };

  // Intercept Android hardware back button to step back within the wizard
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (currentStepRef.current > 1) {
        setCurrentStep((s) => s - 1);
      } else {
        onBack();
      }
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);

  return (
    <AAFormContext.Provider value={{ ...formik, currentStep, totalSteps, goNext, goBack, isSubmitting: formik.isSubmitting, setField: (f, v) => { formik.setFieldValue(f, v); } }}>
      {children}
    </AAFormContext.Provider>
  );
}

export function useAAForm() {
  const ctx = useContext(AAFormContext);
  if (!ctx) throw new Error("useAAForm must be used inside <AdventureActivityFormProvider>");
  return ctx;
}
