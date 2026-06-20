import { useFormik } from "formik";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import type { TrekGuideFormValues } from "../types";
import { initialTrekGuideValues } from "./initialValues";
import { trekGuideStepSchemas } from "./validationSchema";

type TrekGuideFormContextType = ReturnType<
  typeof useFormik<TrekGuideFormValues>
> & {
  currentStep: number;
  totalSteps: number;
  goNext: () => Promise<boolean>;
  goBack: () => void;
  isSubmitting: boolean;
};

const TrekGuideFormContext =
  createContext<TrekGuideFormContextType | null>(null);

type Props = {
  totalSteps: number;
  children: React.ReactNode;
  onSubmit: (values: TrekGuideFormValues) => Promise<void>;
  onBack: () => void;
};

export function TrekGuideFormProvider({
  totalSteps,
  children,
  onSubmit,
  onBack,
}: Props) {
  const [currentStep, setCurrentStep] = useState(1);

  const formik = useFormik<TrekGuideFormValues>({
    initialValues: initialTrekGuideValues,
    validationSchema: trekGuideStepSchemas[currentStep - 1],
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await onSubmit(values);
    },
  });

  const goNext = async (): Promise<boolean> => {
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

  // Keep a stable ref so the BackHandler callback always sees the latest step
  const currentStepRef = useRef(currentStep);
  useEffect(() => { currentStepRef.current = currentStep; }, [currentStep]);

  const goBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    } else {
      onBack();
    }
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
    <TrekGuideFormContext.Provider
      value={{
        ...formik,
        currentStep,
        totalSteps,
        goNext,
        goBack,
        isSubmitting: formik.isSubmitting,
      }}
    >
      {children}
    </TrekGuideFormContext.Provider>
  );
}

export function useTrekGuideForm() {
  const ctx = useContext(TrekGuideFormContext);
  if (!ctx) {
    throw new Error(
      "useTrekGuideForm must be used inside <TrekGuideFormProvider>",
    );
  }
  return ctx;
}
