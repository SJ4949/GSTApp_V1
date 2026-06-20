// ── Gear & Apparel Seller Onboarding — Type Definitions ─────────────────────

export type SellerType = "brand" | "local_shop" | "manufacturer" | "reseller";

export interface PurchaseSource {
  id: string;
  platform: "website" | "amazon" | "flipkart" | "myntra" | "whatsapp" | "other";
  url: string;
  displayLabel: string;
  price: string;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  sizes: string[];
  colours: string[];
  inStock: boolean;
  price?: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  brandName: string;
  description: string;
  gender: string[];
  features: string[];
  mrp: string;
  sellingPrice: string;
  pricingVariesBySize: boolean;
  material: string;
  certifications: string;
  countryOfOrigin: string;
  sku: string;
  suitedFor: string[];
  sizes: string[];
  colours: string[];
  variants: ProductVariant[];
  weightPerUnit: string;
  packDimensions: string;
  photos: string[];
  purchaseSources: PurchaseSource[];
  regionTags: string[];
  trekTags: string[];
  activityTags: string[];
  hasPhysicalPickup: boolean;
  shopCity: string;
  status: "live" | "draft" | "pending";
}

export interface GearAppDocument {
  name: string;
  status: "uploaded" | "pending";
}

export interface GearAppFormValues {
  // Step 1
  sellerType: SellerType;
  productCategories: string[];
  yearsOfOperation: string;
  sellerId: string;

  // Step 2
  storeLogo: string;
  legalName: string;
  storeName: string;
  tagline: string;
  about: string;
  mobile: string;
  whatsapp: string;
  email: string;
  supportNumber: string;
  address: string;
  city: string;
  pin: string;
  website: string;
  amazonUrl: string;
  flipkartUrl: string;
  otherMarketplaceUrls: string;
  instagram: string;
  youtube: string;

  // Step 3 (catalogue)
  products: CatalogProduct[];
  selectedCategory: string;

  // Step 4 (current product being added/edited)
  productDetails: Partial<CatalogProduct>;

  // Step 5 (sizes, variants, photos for current product)
  // (stored in productDetails)

  // Step 6 (purchase sources for current product)
  // (stored in productDetails.purchaseSources)

  // Step 7 (location & trek tags for current product)
  // (stored in productDetails)
  hasPhysicalStore: boolean;
  shopCity: string;
  inStorePickup: boolean;

  // Step 8 (documents)
  documents: GearAppDocument[];

  // Step 9 (review & submit)
  agreedTerms: boolean;
  agreedAuthenticity: boolean;
  agreedPrivacy: boolean;
  agreedLinkAccuracy: boolean;
}
