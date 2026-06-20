import { useFormik } from "formik";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import type { ListingFormValues } from "../types";
import { initialValues } from "./initialValues";
import {
  hostelValidationSchemas,
  hotelValidationSchemas,
} from "./validationSchema";

type ListingFormContextType = ReturnType<
  typeof useFormik<ListingFormValues>
> & {
  currentStep: number;
  totalSteps: number;
  goNext: () => Promise<boolean>; // returns true if validation passed
  goBack: () => void;
};

const ListingFormContext = createContext<ListingFormContextType | null>(null);

type Props = {
  totalSteps: number;
  children: React.ReactNode;
  onSubmit: (values: ListingFormValues) => Promise<void>;
  onBack: () => void; // called when back is pressed on step 1
};

export function ListingFormProvider({
  totalSteps,
  children,
  onSubmit,
  onBack,
}: Props) {
  const [currentStep, setCurrentStep] = useState(1);
  // Track propertyType separately so schema can be selected before formik exists
  const [propertyType, setPropertyType] = useState<string>("Hotel");

  const isHostel = propertyType === "Hostel";
  const schemas = isHostel ? hostelValidationSchemas : hotelValidationSchemas;
  const currentSchema = schemas[currentStep - 1] ?? schemas[schemas.length - 1];
  const computedTotalSteps = schemas.length;

  const formik = useFormik<ListingFormValues>({
    initialValues,
    validationSchema: currentSchema,
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await onSubmit(values);
    },
  });

  // Sync propertyType state when formik value changes
  React.useEffect(() => {
    if (formik.values.propertyType !== propertyType) {
      setPropertyType(formik.values.propertyType);
      // Reset step to 1 when switching property type
      setCurrentStep(1);
    }
  }, [formik.values.propertyType]);

  const goNext = async (): Promise<boolean> => {
    // Run validation for current step schema only
    const errors = await formik.validateForm();
    const hasErrors = Object.keys(errors).length > 0;

    if (hasErrors) {
      // Mark all errored fields as touched so errors display
      const touched = Object.keys(errors).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {},
      );
      formik.setTouched(touched, false);
      return false;
    }

    if (currentStep === computedTotalSteps) {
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
      return true; // prevent default (exit screen)
    });
    return () => subscription.remove();
  }, [onBack]);

  return (
    <ListingFormContext.Provider
      value={{
        ...formik,
        currentStep,
        totalSteps: computedTotalSteps,
        goNext,
        goBack,
      }}
    >
      {children}
    </ListingFormContext.Provider>
  );
}

export function useListingForm() {
  const ctx = useContext(ListingFormContext);
  if (!ctx) {
    throw new Error("useListingForm must be used inside <ListingFormProvider>");
  }
  return ctx;
}
