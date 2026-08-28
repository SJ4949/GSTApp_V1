import { makeListingId } from "../../constants/listingId";
import type { GearAppFormValues } from "../types";

export const initialGearAppValues: GearAppFormValues = {
  sellerType: "brand",
  productCategories: [],
  yearsOfOperation: "",
  sellerId: makeListingId("GRS"),

  storeLogo: "",
  legalName: "",
  storeName: "",
  tagline: "",
  about: "",
  mobile: "",
  whatsapp: "",
  email: "",
  supportNumber: "",
  address: "",
  city: "",
  pin: "",
  website: "",
  amazonUrl: "",
  flipkartUrl: "",
  otherMarketplaceUrls: "",
  instagram: "",
  youtube: "",

  products: [],
  selectedCategory: "footwear",
  productDetails: {},

  hasPhysicalStore: false,
  shopCity: "",
  inStorePickup: false,

  documents: [
    { name: "Government Photo ID", status: "pending" },
    { name: "Selfie with Government ID", status: "pending" },
    { name: "Address Proof", status: "pending" },
    { name: "PAN Card", status: "pending" },
    { name: "Business Registration / GST Certificate", status: "pending" },
    { name: "GST Number", status: "pending" },
    { name: "Trade Licence / Shop Act Registration", status: "pending" },
    { name: "Brand Authorisation Letter", status: "pending" },
    { name: "Product Quality / Lab Test Certificate", status: "pending" },
    { name: "Sustainability / Eco Certification", status: "pending" },
  ],

  agreedTerms: false,
  agreedAuthenticity: false,
  agreedPrivacy: false,
  agreedLinkAccuracy: false,
};
