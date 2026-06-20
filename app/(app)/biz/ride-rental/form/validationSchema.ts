import * as Yup from "yup";

// One schema per step — lenient on optional fields
export const rideRentalStepSchemas: Yup.ObjectSchema<any>[] = [
  // Step 1: Owner Type & ID
  Yup.object({ ownerType: Yup.string().required(), fleetSize: Yup.string().required() }),
  // Step 2: Owner Profile
  Yup.object({ legalName: Yup.string().required("Legal name is required"), brandName: Yup.string().required("Brand name is required"), mobile: Yup.string().required("Mobile is required"), email: Yup.string().email("Valid email required").required("Email is required"), address: Yup.string().required("Address is required"), city: Yup.string().required("City is required") }),
  // Step 3: Service Area
  Yup.object({ state: Yup.string().required("State is required") }),
  // Step 4: Fleet Manager
  Yup.object({}),
  // Step 5: Vehicle Details
  Yup.object({}),
  // Step 6: Vehicle Documents
  Yup.object({}),
  // Step 7: Owner Documents
  Yup.object({}),
  // Step 8: Pricing & Rules
  Yup.object({ fullDayRate: Yup.string().required("Daily rate is required"), securityDeposit: Yup.string().required("Security deposit is required") }),
  // Step 9: Availability
  Yup.object({}),
  // Step 10: Cancellation Policy
  Yup.object({ cancellationPolicy: Yup.string().required() }),
  // Step 11: Review & Submit
  Yup.object({ agreedTerms: Yup.boolean().oneOf([true], "You must accept terms").required(), agreedSafety: Yup.boolean().oneOf([true], "You must accept safety commitment").required(), agreedPrivacy: Yup.boolean().oneOf([true], "You must accept privacy policy").required(), agreedCancellation: Yup.boolean().oneOf([true], "You must accept cancellation policy").required(), agreedLiability: Yup.boolean().oneOf([true], "You must accept liability disclaimer").required() }),
];
