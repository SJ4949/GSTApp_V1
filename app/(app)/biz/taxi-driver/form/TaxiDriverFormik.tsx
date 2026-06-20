import { useFormik } from "formik";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import type { TaxiDriverFormValues } from "../types";
import { initialTaxiDriverValues } from "./initialValues";
import { taxiDriverStepSchemas } from "./validationSchema";

type TaxiDriverFormContextType = ReturnType<
  typeof useFormik<TaxiDriverFormValues>
> & {
  currentStep: number;
  totalSteps: number;
  goNext: () => Promise<boolean>;
  goBack: () => void;
  isSubmitting: boolean;
};

const TaxiDriverFormContext =
  createContext<TaxiDriverFormContextType | null>(null);

type Props = {
  totalSteps: number;
  children: React.ReactNode;
  onSubmit: (values: TaxiDriverFormValues) => Promise<void>;
  onBack: () => void;
};

export function TaxiDriverFormProvider({
  totalSteps,
  children,
  onSubmit,
  onBack,
}: Props) {
  const [currentStep, setCurrentStep] = useState(1);

  const formik = useFormik<TaxiDriverFormValues>({
    initialValues: initialTaxiDriverValues,
    validationSchema: taxiDriverStepSchemas[currentStep - 1],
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
    <TaxiDriverFormContext.Provider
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
    </TaxiDriverFormContext.Provider>
  );
}

export function useTaxiDriverForm() {
  const ctx = useContext(TaxiDriverFormContext);
  if (!ctx) {
    throw new Error(
      "useTaxiDriverForm must be used inside <TaxiDriverFormProvider>",
    );
  }
  return ctx;
}
