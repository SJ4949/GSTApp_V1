import { makeListingId } from "../constants/listingId";
import { BOOKING_RULES, LEGAL_DOCUMENTS } from "../constants";
import type { ListingFormValues } from "../types";

export const initialValues: ListingFormValues = {
  // Step 1
  propertyType: "Hotel",
  starRating: 3,
  hostelCategory: null,
  chainBrand: "",
  propertyId: makeListingId("HTL"),

  // Step 2
  propertyName: "",
  tagline: "",
  description: "",
  city: "",
  state: "",
  country: "India",
  pinZip: "",
  fullAddress: "",
  gpsLat: "",
  gpsLng: "",
  amenities: [],
  customAmenities: [],
  hostelAmenities: [],
  ecoFeatures: [],
  accessibilityFeatures: [],

  // Step 3
  managerName: "",
  designation: "General Manager",
  countryCode: "+91",
  phone: "",
  phoneVerified: false,
  whatsapp: "",
  whatsappSameAsPhone: false,
  email: "",
  emailVerified: false,
  altEmail: "",
  website: "",
  instagram: "",
  facebook: "",
  gmb: "",
  houseRulesFile: null,
  tcFile: null,
  checkIn: "2:00 PM",
  checkOut: "11:00 AM",
  languagesSpoken: ["English", "Hindi"],
  responseTime: "Within 1 hour",

  // Step 4
  photos: {
    Exterior: [],
    Interior: [],
    Rooms: [],
    Other: [],
    Dorm: [],
    Lounge: [],
    Kitchen: [],
    Bathrooms: [],
    Lockers: [],
  },
  videoLink: "",
  coverAltText: "",

  // Step 5 — Hotel
  roomTypes: [],

  // Step 5 — Hostel
  accommodationUnits: [],

  // Step 6
  mrp: "",
  weekdayRate: "",
  weekendRate: "",
  extraAdult: "",
  extraChild: "",
  seasons: [],
  minStay: "1 night",
  maxStay: "No limit",
  gstIncluded: true,
  breakfastIncluded: false,
  instantBook: true,
  earlyBirdEnabled: false,
  earlyBirdPercent: "10",
  earlyBirdDays: "30",
  lastMinEnabled: false,
  lastMinPercent: "15",
  lastMinHours: "24",

  // Step 7
  cancellationPolicy: "flexible",
  customPolicyText: "",
  noShowCharge: "1 night charge",
  allowDates: true,
  chargeModification: false,

  // Step 8
  bookingRules: Object.fromEntries(
    BOOKING_RULES.map((r) => [r.key, r.default]),
  ),
  minAge: "18 years",
  petRules: "",
  acceptedIds: ["Passport", "Aadhaar Card", "Driving Licence"],
  specialNotes: "",

  // Step 8 Hostel
  curfewPolicy: "No curfew",
  afterHoursAccess: "Keypad code",
  quietHours: "11 PM – 7 AM",
  kitchenHours: "7 AM – 11 PM",
  smokingPolicy: "🚭 No smoking indoors",
  alcoholPolicy: "🍺 Permitted (BYO)",
  visitorPolicy: "Common areas only",
  lockerPolicy: "Free (own padlock)",
  luggageStorage: "Free post-checkout",
  checkInFlexibility: "Early check-in (for fee)",
  isPartyHostel: false,
  minDormAge: "18 years",
  customHouseRules: "",

  // Step 9
  ownershipType: "owner",
  uploadedDocs: Object.fromEntries(LEGAL_DOCUMENTS.map((d) => [d.key, null])),
  paymentMethods: ["bank"],
  upiId: "",
  gstNumber: "",
  panNumber: "",
  accountHolderName: "",
  accountNumber: "",
  ifscCode: "",
  payoutMethod: "bank",
  payoutSchedule: "after_checkout",
  termsAccepted: false,
  commissionAcknowledged: false,
  analyticsEnabled: true,
};
