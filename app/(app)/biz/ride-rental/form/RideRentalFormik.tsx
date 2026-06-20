import { useFormik } from "formik";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import type { RideRentalFormValues } from "../types";
import { initialRideRentalValues } from "./initialValues";
import { rideRentalStepSchemas } from "./validationSchema";

type RRFormContextType = ReturnType<typeof useFormik<RideRentalFormValues>> & {
  currentStep: number;
  totalSteps: number;
  goNext: () => Promise<boolean>;
  goBack: () => void;
  isSubmitting: boolean;
  setField: (field: string, value: any) => void;
};

const RRFormContext = createContext<RRFormContextType | null>(null);

type Props = {
  totalSteps: number;
  children: React.ReactNode;
  onSubmit: (values: RideRentalFormValues) => Promise<void>;
  onBack: () => void;
};

export function RideRentalFormProvider({ totalSteps, children, onSubmit, onBack }: Props) {
  const [currentStep, setCurrentStep] = useState(1);

  const formik = useFormik<RideRentalFormValues>({
    initialValues: initialRideRentalValues,
    validationSchema: rideRentalStepSchemas[currentStep - 1],
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => { await onSubmit(values); },
  });

  const goNext = async (): Promise<boolean> => {
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      formik.setTouched(
        Object.keys(errors).reduce((acc, k) => ({ ...acc, [k]: true }), {}),
        false
      );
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
    <RRFormContext.Provider
      value={{
        ...formik,
        currentStep,
        totalSteps,
        goNext,
        goBack,
        isSubmitting: formik.isSubmitting,
        setField: (f, v) => { formik.setFieldValue(f, v); },
      }}
    >
      {children}
    </RRFormContext.Provider>
  );
}

export function useRRForm() {
  const ctx = useContext(RRFormContext);
  if (!ctx) throw new Error("useRRForm must be used inside <RideRentalFormProvider>");
  return ctx;
}
