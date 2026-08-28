// ── Taxi Driver Onboarding — Constants ────────────────────────────────────

export const DRIVER_TYPES = [
  {
    label: "Individual Driver (Owner-Operator)",
    emoji: "person",
    desc: "Self-employed — own your vehicle, drive yourself",
  },
  {
    label: "Fleet Operator / Company",
    emoji: "company",
    desc: "Company with multiple vehicles and drivers",
  },
  {
    label: "Travel Taxi Specialist",
    emoji: "taxi_driver",
    desc: "Dedicated to airport transfers and outstation trips",
  },
  {
    label: "Tempo Traveller / Bus Operator",
    emoji: "bus",
    desc: "9–26 seater for group travel and tours",
  },
];

export const EXPERIENCE_OPTIONS = [
  "Under 1 year",
  "1 – 3 years",
  "3 – 5 years",
  "5 – 10 years",
  "10+ years",
];

export const LANGUAGE_OPTIONS = [
  "🇮🇳 Hindi",
  "🇬🇧 English",
  "🇮🇳 Marathi",
  "🇮🇳 Gujarati",
  "🇮🇳 Tamil",
  "🇮🇳 Bengali",
  "🇮🇳 Kannada",
  "🇩🇪 German",
  "🇫🇷 French",
];

export const VEHICLE_CATEGORIES = [
  { label: "Sedan / Saloon", emoji: "parking", desc: "4 seats · AC · Standard" },
  { label: "SUV / MUV", emoji: "parking", desc: "6–7 seats · AC · Spacious" },
  {
    label: "Tempo Traveller",
    emoji: "van",
    desc: "9–17 seats · Group trips",
  },
  { label: "Mini Bus", emoji: "bus", desc: "18–26 seats · Tours" },
  {
    label: "Luxury / Premium",
    emoji: "premium",
    desc: "BMW, Innova Crysta, etc.",
  },
  { label: "Electric Vehicle", emoji: "ev", desc: "EV Sedan or SUV" },
];

export const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];

export const VEHICLE_AMENITIES = [
  "❄️ AC",
  "📶 WiFi Hotspot",
  "🔋 USB Charging",
  "📺 Entertainment",
  "🧳 Large Boot",
  "🛞 4WD / AWD",
  "♿ Wheelchair friendly",
  "🐾 Pet-friendly",
  "🚗 Child seat available",
  "🎵 Music system",
  "📷 Dashcam fitted",
  "💊 First aid kit",
];

export const VEHICLE_DOCS = [
  {
    key: "rcBook",
    label: "RC Book (Registration Certificate)",
    section: "Vehicle Registration",
    icon: "gst",
    mandatory: true,
    sub: "Valid RC in driver's or company's name",
  },
  {
    key: "comprehensiveInsurance",
    label: "Comprehensive Insurance Policy",
    section: "Insurance",
    icon: "insurance",
    mandatory: true,
    sub: "Commercial / passenger vehicle insurance",
  },
  {
    key: "thirdPartyInsurance",
    label: "Third-Party Insurance",
    section: "Insurance",
    icon: "users",
    mandatory: true,
    sub: "Mandatory under Motor Vehicles Act",
  },
  {
    key: "fitnessCertificate",
    label: "Vehicle Fitness Certificate",
    section: "Fitness & Roadworthiness",
    icon: "tools",
    mandatory: true,
    sub: "Issued by RTO; proves vehicle is roadworthy",
  },
  {
    key: "pucCertificate",
    label: "Pollution Under Control (PUC) Certificate",
    section: "Fitness & Roadworthiness",
    icon: "wind",
    mandatory: true,
    sub: "Valid emission test certificate",
  },
  {
    key: "commercialPermit",
    label: "Commercial Vehicle Permit",
    section: "Commercial Permit",
    icon: "permit",
    mandatory: true,
    sub: "Contract carriage / all-India tourist permit",
  },
  {
    key: "allIndiaTouristPermit",
    label: "All-India Tourist Permit",
    section: "Commercial Permit",
    icon: "ecoLabel",
    mandatory: false,
    sub: "Required for inter-state travel bookings",
  },
  {
    key: "roadTax",
    label: "Road Tax Receipt",
    section: "Tax Documents",
    icon: "bank",
    mandatory: false,
    sub: "State road tax payment proof",
  },
];

export const DRIVER_DOCS = [
  {
    key: "dlFront",
    label: "Driving Licence — Front",
    section: "Driving Licence",
    icon: "idcard",
    mandatory: true,
    sub: "Must be commercial (Transport) category",
  },
  {
    key: "dlBack",
    label: "Driving Licence — Back",
    section: "Driving Licence",
    icon: "idcard",
    mandatory: true,
    sub: "Shows vehicle categories authorised",
  },
  {
    key: "aadhaar",
    label: "Aadhaar Card",
    section: "Identity Verification",
    icon: "idcard",
    mandatory: true,
    sub: "For identity and address verification",
  },
  {
    key: "selfieWithAadhaar",
    label: "Selfie with Aadhaar",
    section: "Identity Verification",
    icon: "🤳",
    mandatory: true,
    sub: "Live selfie holding ID — fraud prevention",
  },
  {
    key: "panCard",
    label: "PAN Card",
    section: "Identity Verification",
    icon: "card",
    mandatory: true,
    sub: "For payout and tax compliance",
  },
  {
    key: "policeVerification",
    label: "Police Verification Certificate",
    section: "Background Verification",
    icon: "taxi_driver",
    mandatory: true,
    sub: "Issued by local police station",
  },
  {
    key: "characterCertificate",
    label: "Character / Conduct Certificate",
    section: "Background Verification",
    icon: "certificate",
    mandatory: false,
    sub: "From previous employer or authority",
  },
  {
    key: "cancelledCheque",
    label: "Cancelled Cheque / Bank Proof",
    section: "Financial Verification",
    icon: "bank",
    mandatory: true,
    sub: "For payout to your bank account",
  },
  {
    key: "gstCertificate",
    label: "GST Certificate",
    section: "Financial Verification",
    icon: "gst",
    mandatory: false,
    sub: "For fleet operators / companies",
  },
  {
    key: "businessRegistration",
    label: "Business Registration Certificate",
    section: "Company Documents",
    icon: "🏢",
    mandatory: false,
    sub: "Required for taxi companies and fleet operators",
  },
];

export const TRIP_TYPES = [
  "🏙️ Local city rides",
  "✈️ Airport transfer",
  "🛣️ Outstation / one-way",
  "🔄 Outstation / round trip",
  "🏔️ Hill station trips",
  "🗓️ Full-day hire",
  "🌙 Night rides",
  "🏨 Hotel transfers",
  "💍 Wedding car",
  "🏢 Corporate contracts",
];

export const OUTSTATION_DESTINATIONS = [
  "🏔️ Mahabaleshwar",
  "🌊 Alibaug",
  "🏖️ Goa",
  "🕌 Aurangabad",
  "🏛️ Nashik",
  "✈️ Mumbai Airport",
  "🌿 Lonavala",
  "🏰 Kolhapur",
  "🏝️ Tarkarli",
];

export const FARE_INCLUSIONS = [
  "🅿️ Toll charges",
  "🅿️ Parking fees",
  "🛣️ State tax",
  "🧳 Luggage assistance",
  "💧 Water bottle",
  "📶 WiFi data",
];

export const PAYMENT_MODES = [
  "📱 UPI",
  "💵 Cash",
  "💳 Card",
  "🏦 Bank transfer",
  "🔗 Payment link",
];

export const ADVANCE_PERCENT_OPTIONS = [
  "0% (Pay on day)",
  "25%",
  "50%",
  "100%",
];

export const MIN_ADVANCE_HOURS = ["1 hr", "2 hrs", "4 hrs", "12 hrs", "24 hrs"];

export const COVERAGE_RADIUS_OPTIONS = ["25 km", "50 km", "100 km", "State-wide"];

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const CANCELLATION_POLICIES = [
  {
    key: "flexible" as const,
    label: "Flexible",
    badge: "Most bookings",
    badgeColor: "green" as const,
    desc: "Full refund if cancelled 2+ hours before pickup. 50% refund within 2 hours. No refund for no-show.",
  },
  {
    key: "moderate" as const,
    label: "Moderate",
    badge: "Balanced",
    badgeColor: "amber" as const,
    desc: "Full refund 6+ hours before pickup. 50% refund 2–6 hours. No refund under 2 hours.",
  },
  {
    key: "strict" as const,
    label: "Strict",
    badge: null,
    badgeColor: null,
    desc: "Full refund 24+ hours before pickup. 50% refund 6–24 hours. No refund under 6 hours.",
  },
  {
    key: "custom" as const,
    label: "Custom policy",
    badge: null,
    badgeColor: null,
    desc: "Define your own refund window, percentage and conditions.",
  },
];

export const LEGAL_AGREEMENTS = [
  {
    key: "platformTermsAccepted",
    label: "Platform Terms & Conditions",
    desc: "Listing guidelines and driver service agreement",
  },
  {
    key: "safetyComplianceAccepted",
    label: "Passenger safety compliance",
    desc: "I will maintain a safe, clean, compliant vehicle",
  },
  {
    key: "conductCodeAccepted",
    label: "Driver code of conduct",
    desc: "No discrimination, harassment or reckless driving",
  },
  {
    key: "privacyPolicyAccepted",
    label: "Data privacy policy (DPDP 2023)",
    desc: "Passenger data handled per regulations",
  },
  {
    key: "cancellationPolicyAccepted",
    label: "Cancellation policy agreement",
    desc: "I will honour the refund policy I've set",
  },
];
