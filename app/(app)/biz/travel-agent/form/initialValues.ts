import type { TravelAgentFormValues } from "../types";
import { AGENT_DOCS } from "../constants";

export const initialTravelAgentValues: TravelAgentFormValues = {
  // Step 1
  agentType: "Individual Consultant",
  experience: "",
  accreditations: [],
  accreditationNumber: "",

  // Step 2
  profilePhotoUri: null,
  legalName: "",
  agencyName: "",
  displayNameFormat: "Use agency name",
  tagline: "",
  bio: "",
  countryCode: "+91",
  phone: "",
  whatsapp: "",
  email: "",
  emergencyNumber: "",
  streetAddress: "",
  city: "",
  country: "India",
  homeBased: false,
  website: "",
  instagram: "",
  facebook: "",
  youtube: "",
  linkedin: "",
  supportOpenTime: "9:00 AM",
  supportCloseTime: "8:00 PM",
  timezone: "IST (UTC +5:30)",
  weekendAvailability: true,
  emergency24x7: true,

  // Step 3
  services: [],
  regions: [],
  languages: [],

  // Step 4
  packages: [],
  selectedTierForNew: "Standard",
  draftPackageId: null,

  // Step 5
  packageTitle: "",
  destination: "",
  duration: "",
  description: "",
  departureCity: "",
  minPax: "2",
  itinerary: [],

  // Step 6
  quickInclusions: [],
  inclusions: [],
  exclusions: [],
  accommodations: [],
  packagePhotos: [],

  // Step 7
  adultRate: "",
  childRate: "",
  singleOccupancy: "",
  infantRate: "0",
  gstHandling: "Included in price",
  earlyBirdDiscount: "",
  advancePercent: "50%",
  departureDates: [],
  autoCloseWhenFull: true,
  enableWaitlist: false,
  acceptCustomDateRequests: true,

  // Step 8
  cancellationPolicy: "flexible",
  allowDateChanges: true,
  minDaysToReschedule: "7 days",
  rescheduleFee: "₹0",
  emergency24x7Active: true,
  travelInsuranceOffered: false,
  showVerifiedBadge: true,

  // Step 9
  uploadedDocs: Object.fromEntries(AGENT_DOCS.map((d) => [d.key, "pending" as const])),

  // Step 10
  platformTermsAccepted: false,
  cancellationPolicyAccepted: false,
  privacyPolicyAccepted: false,
  liabilityDisclaimerAccepted: false,
};
