import * as Yup from "yup";

export const gearAppStepSchemas: Yup.ObjectSchema<any>[] = [
  // Step 1
  Yup.object({ sellerType: Yup.string().required(), productCategories: Yup.array().min(1, "Select at least one category") }),
  // Step 2
  Yup.object({ legalName: Yup.string().required("Legal name is required"), storeName: Yup.string().required("Store name is required"), mobile: Yup.string().required("Mobile is required"), email: Yup.string().email().required("Email is required"), address: Yup.string().required("Address is required"), city: Yup.string().required("City is required") }),
  // Step 3 — Catalogue manager (no mandatory fields)
  Yup.object({}),
  // Step 4 — Product details
  Yup.object({ productDetails: Yup.object({ name: Yup.string().required("Product name is required"), mrp: Yup.string().required("MRP is required"), sellingPrice: Yup.string().required("Selling price is required") }) }),
  // Step 5 — Sizes, variants & photos
  Yup.object({}),
  // Step 6 — Purchase sources
  Yup.object({}),
  // Step 7 — Location & trek tags
  Yup.object({}),
  // Step 8 — Documents
  Yup.object({}),
  // Step 9 — Review & submit
  Yup.object({ agreedTerms: Yup.boolean().oneOf([true]).required(), agreedAuthenticity: Yup.boolean().oneOf([true]).required(), agreedPrivacy: Yup.boolean().oneOf([true]).required(), agreedLinkAccuracy: Yup.boolean().oneOf([true]).required() }),
];
