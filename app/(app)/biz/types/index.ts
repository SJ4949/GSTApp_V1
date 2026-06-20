export type PropertyType =
  | "Hotel"
  | "Homestay"
  | "Resort / Villa"
  | "Boutique / B&B"
  | "Glamping / Camp"
  | "Hostel";

export type HostelCategory =
  | "Budget Backpacker"
  | "Mid-range Hostel"
  | "Boutique Hostel"
  | "Party Hostel"
  | "Digital Nomad Hub"
  | "Eco Hostel";

export type PhotoTab =
  | "Exterior"
  | "Interior"
  | "Rooms"
  | "Other"
  | "Lounge"
  | "Dorm"
  | "Kitchen"
  | "Bathrooms"
  | "Lockers";

export type CancellationPolicyKey =
  | "flexible"
  | "moderate"
  | "strict"
  | "nonrefundable"
  | "custom";

export type OwnershipKey = "owner" | "manager" | "corporate";

export type PayoutScheduleKey = "after_checkout" | "weekly" | "monthly";

export type DormGenderPolicy = "mixed" | "female_only" | "male_only";

export type LockerSize = "small" | "laptop" | "large";

export type BathroomType = "ensuite" | "shared" | "pod";

export type PhotoItem = {
  uri: string;
  label: string;
  isCover?: boolean;
  altText?: string;
};

export type RoomType = {
  id: string;
  roomName: string;
  roomCategory: string;
  roomDesc: string;
  bedType: string;
  noOfBeds: string;
  maxOccupancy: string;
  extraBed: string;
  views: string[];
  roomSize: string;
  sizeUnit: "sqm" | "sqft";
  amenities: string[];
  photos: PhotoItem[];
  totalRooms: string;
  accessibleRoom: boolean;
};

export type AccommodationUnit = {
  id: string;
  unitType: "dormitory" | "private";
  unitName: string;
  genderPolicy: DormGenderPolicy;
  bedCount: number;
  dormCount: number;
  pricePerBed: string;
  bedType: string;
  bathroomType: BathroomType;
  sharedBathroomCount: string;
  powerOutlet: boolean;
  privacyCurtain: boolean;
  readingLight: boolean;
  underBedStorage: boolean;
  individualLocker: boolean;
  lockerSize: LockerSize;
  hotWater: boolean;
  acInDorm: boolean;
  lightsOutPolicy: boolean;
  ageRestriction: string;
  maxStayNights: string;
  perBedAmenities: string[];
  step5ADone: boolean;
};

export type Season = {
  id: number;
  name: string;
  price: string;
};

// ─── Step types ───────────────────────────────────────────────

export type Step1Values = {
  propertyType: PropertyType;
  starRating: number;
  hostelCategory: HostelCategory | null;
  chainBrand: string;
  propertyId: string;
};

export type Step2Values = {
  propertyName: string;
  tagline: string;
  description: string;
  city: string;
  state: string;
  country: string;
  pinZip: string;
  fullAddress: string;
  gpsLat: string;
  gpsLng: string;
  amenities: string[];
  customAmenities: string[];
  hostelAmenities: string[];
  ecoFeatures: string[];
  accessibilityFeatures: string[];
};

export type Step3Values = {
  managerName: string;
  designation: string;
  countryCode: string;
  phone: string;
  phoneVerified: boolean;
  whatsapp: string;
  whatsappSameAsPhone: boolean;
  email: string;
  emailVerified: boolean;
  altEmail: string;
  website: string;
  instagram: string;
  facebook: string;
  gmb: string;
  houseRulesFile: string | null;
  tcFile: string | null;
  checkIn: string;
  checkOut: string;
  languagesSpoken: string[];
  responseTime: string;
};

export type Step4Values = {
  photos: Record<PhotoTab, PhotoItem[]>;
  videoLink: string;
  coverAltText: string;
};

export type Step5Values = {
  roomTypes: RoomType[];
};

// Hostel-only: Accommodation units (dorms + private rooms)
export type Step5HostelValues = {
  accommodationUnits: AccommodationUnit[];
};

export type Step6Values = {
  mrp: string;
  weekdayRate: string;
  weekendRate: string;
  extraAdult: string;
  extraChild: string;
  seasons: Season[];
  minStay: string;
  maxStay: string;
  checkIn: string;
  checkOut: string;
  gstIncluded: boolean;
  breakfastIncluded: boolean;
  instantBook: boolean;
  earlyBirdEnabled: boolean;
  earlyBirdPercent: string;
  earlyBirdDays: string;
  lastMinEnabled: boolean;
  lastMinPercent: string;
  lastMinHours: string;
};

export type Step7Values = {
  cancellationPolicy: CancellationPolicyKey;
  customPolicyText: string;
  noShowCharge: string;
  allowDates: boolean;
  chargeModification: boolean;
};

export type Step8Values = {
  bookingRules: Record<string, boolean>;
  minAge: string;
  petRules: string;
  acceptedIds: string[];
  specialNotes: string;
};

// Hostel-only: house rules
export type Step8HostelValues = {
  curfewPolicy: string;
  afterHoursAccess: string;
  quietHours: string;
  kitchenHours: string;
  smokingPolicy: string;
  alcoholPolicy: string;
  visitorPolicy: string;
  lockerPolicy: string;
  luggageStorage: string;
  checkInFlexibility: string;
  isPartyHostel: boolean;
  minDormAge: string;
  customHouseRules: string;
};

export type Step9Values = {
  ownershipType: OwnershipKey;
  uploadedDocs: Record<string, string | null>;
  paymentMethods: string[];
  upiId: string;
  gstNumber: string;
  panNumber: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  payoutMethod: "bank" | "upi";
  payoutSchedule: PayoutScheduleKey;
  termsAccepted: boolean;
  commissionAcknowledged: boolean;
  analyticsEnabled: boolean;
};

export type ListingFormValues = Step1Values &
  Step2Values &
  Step3Values &
  Step4Values &
  Step5Values &
  Step5HostelValues &
  Step6Values &
  Step7Values &
  Step8Values &
  Step8HostelValues &
  Step9Values;
