import type {
  DifficultyLevel,
  GuideType,
  TrekCancellationPolicyKey,
} from "../types";

// ── Guide Types ───────────────────────────────────────────────────────────

export const GUIDE_TYPES: {
  emoji: string;
  label: GuideType;
  desc: string;
}[] = [
  {
    emoji: "🧗",
    label: "Individual Trek Guide",
    desc: "Solo guide — certified, independent, freelance",
  },
  {
    emoji: "🏕️",
    label: "Trek Company",
    desc: "Registered trekking business with a team",
  },
  {
    emoji: "🌲",
    label: "Adventure Operator",
    desc: "Multi-activity: trekking, camping, rappelling",
  },
  {
    emoji: "🏔️",
    label: "Mountaineering Club",
    desc: "Club or NGO running community treks",
  },
];

// ── Experience ────────────────────────────────────────────────────────────

export const EXPERIENCE_OPTIONS = [
  "Under 1 year",
  "1 – 3 years",
  "3 – 5 years",
  "5 – 10 years",
  "10+ years",
];

// ── Certifications ────────────────────────────────────────────────────────

export const CERTIFICATIONS = [
  "IMF Certified",
  "Wilderness First Aid",
  "NOLS",
  "UIAGM/IFMGA",
  "Swift Water Rescue",
  "First Aid Certified",
  "High Altitude Rescue",
  "Rock Climbing Cert.",
  "Forest Dept. Permit",
];

// ── Regions ───────────────────────────────────────────────────────────────

export const TREKKING_REGIONS = [
  "Himachal Pradesh",
  "Ladakh",
  "Uttarakhand",
  "Kashmir",
  "Sikkim",
  "Arunachal",
  "Western Ghats",
  "Nepal",
  "Bhutan",
];

// ── Languages ─────────────────────────────────────────────────────────────

export const LANGUAGES = [
  { flag: "🇮🇳", label: "Hindi" },
  { flag: "🇬🇧", label: "English" },
  { flag: "🇮🇳", label: "Pahadi" },
  { flag: "🇮🇳", label: "Punjabi" },
  { flag: "🇩🇪", label: "German" },
  { flag: "🇫🇷", label: "French" },
  { flag: "🇮🇹", label: "Italian" },
  { flag: "🇯🇵", label: "Japanese" },
];

// ── Country codes ─────────────────────────────────────────────────────────

export const COUNTRY_CODES = [
  { flag: "🇮🇳", code: "+91", country: "India" },
  { flag: "🇺🇸", code: "+1", country: "USA" },
  { flag: "🇬🇧", code: "+44", country: "UK" },
  { flag: "🇦🇪", code: "+971", country: "UAE" },
  { flag: "🇸🇬", code: "+65", country: "Singapore" },
];

// ── Difficulty ────────────────────────────────────────────────────────────

export const DIFFICULTY_LEVELS: {
  label: DifficultyLevel;
  emoji: string;
  desc: string;
  color: string;
  bgColor: string;
  borderColor: string;
}[] = [
  {
    label: "Easy",
    emoji: "🟢",
    desc: "Under 4 km/day, flat terrain, suitable for beginners",
    color: "#1B7A55",
    bgColor: "#EAF6F1",
    borderColor: "#1B7A55",
  },
  {
    label: "Moderate",
    emoji: "🟠",
    desc: "5–7 km/day, some steep sections, basic fitness required",
    color: "#D4580A",
    bgColor: "#FEF0E7",
    borderColor: "#D4580A",
  },
  {
    label: "Difficult",
    emoji: "🔴",
    desc: "8–12 km/day, high altitude, good fitness required",
    color: "#C0392B",
    bgColor: "#FDECEA",
    borderColor: "#C0392B",
  },
  {
    label: "Expert",
    emoji: "🟣",
    desc: "Technical terrain, mountaineering experience needed",
    color: "#6B3FA0",
    bgColor: "#F3EDF9",
    borderColor: "#6B3FA0",
  },
];

// ── Best seasons ──────────────────────────────────────────────────────────

export const BEST_SEASONS = [
  { emoji: "❄️", label: "Jan–Feb" },
  { emoji: "🌸", label: "Mar–Apr" },
  { emoji: "☀️", label: "May–Jun" },
  { emoji: "🌧️", label: "Jul–Aug (Monsoon)" },
  { emoji: "🍂", label: "Sep–Oct" },
  { emoji: "🌨️", label: "Nov–Dec" },
];

// ── Group size ────────────────────────────────────────────────────────────

export const GROUP_SIZE_OPTIONS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "8",
  "10",
  "12",
  "15",
  "20",
];

export const BACKUP_GUIDE_OPTIONS = [
  "Not required",
  "≥ 6 pax",
  "≥ 8 pax",
  "≥ 10 pax",
  "Always",
];

// ── Age / fitness ─────────────────────────────────────────────────────────

export const MIN_AGE_OPTIONS = ["No minimum", "12 yrs", "14 yrs", "16 yrs", "18 yrs"];

export const FITNESS_LEVELS = [
  "Beginner",
  "Moderate",
  "Fit",
  "Very Fit",
  "Athletic",
];

// ── Duration options ──────────────────────────────────────────────────────

export const DURATION_OPTIONS = [
  "1 day",
  "2 days",
  "3 days",
  "4 days",
  "5 days",
  "6 days",
  "7 days",
  "8 days",
  "10 days",
  "14 days",
  "21 days",
];

// ── Inclusions ────────────────────────────────────────────────────────────

export const QUICK_INCLUSIONS = [
  { emoji: "🍽️", label: "All meals" },
  { emoji: "⛺", label: "Camping tent" },
  { emoji: "🛏️", label: "Sleeping bag" },
  { emoji: "🧗", label: "Guide fees" },
  { emoji: "🎒", label: "Backpack" },
  { emoji: "🚌", label: "Transport" },
  { emoji: "🎟️", label: "Trek permits" },
  { emoji: "🩺", label: "First aid kit" },
  { emoji: "🏔️", label: "Crampons" },
  { emoji: "🪵", label: "Campfire" },
  { emoji: "💧", label: "Water purifier" },
  { emoji: "🧳", label: "Porter (1 per 2 pax)" },
];

// ── Equipment ─────────────────────────────────────────────────────────────

export const EQUIPMENT_OPTIONS = [
  { emoji: "⛺", label: "Dome tents" },
  { emoji: "🛏️", label: "Sleeping bags" },
  { emoji: "🧗", label: "Ropes & harness" },
  { emoji: "🍳", label: "Cooking gear" },
  { emoji: "💧", label: "Water filter" },
  { emoji: "🏔️", label: "Crampons & ice axe" },
  { emoji: "🚑", label: "Medical O₂" },
  { emoji: "📡", label: "Satellite phone" },
];

// ── Safety toggles ────────────────────────────────────────────────────────

export const SAFETY_TOGGLE_ITEMS: {
  key: string;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    key: "firstAidTrained",
    emoji: "🩺",
    label: "First aid trained",
    desc: "Wilderness or standard first aid certification",
  },
  {
    key: "satellitePhone",
    emoji: "📡",
    label: "Satellite phone on all treks",
    desc: "For areas with no mobile coverage",
  },
  {
    key: "firstAidKit",
    emoji: "🧰",
    label: "First aid kit on trek",
    desc: "Comprehensive kit carried at all times",
  },
  {
    key: "evacuationPlan",
    emoji: "🚁",
    label: "Emergency evacuation plan",
    desc: "Defined protocol for medical emergencies",
  },
  {
    key: "backupGuide",
    emoji: "👥",
    label: "Backup guide availability",
    desc: "Second guide joins for groups ≥ 8",
  },
  {
    key: "altitudeMeds",
    emoji: "💊",
    label: "Altitude sickness meds carried",
    desc: "Acetazolamide & supportive meds on hand",
  },
  {
    key: "medicalOxygen",
    emoji: "🫁",
    label: "Medical oxygen cylinder",
    desc: "For high-altitude treks above 4500m",
  },
  {
    key: "guideInsurance",
    emoji: "🛡️",
    label: "Guide carries insurance",
    desc: "Professional guide liability insurance",
  },
];

// ── GST options ───────────────────────────────────────────────────────────

export const GST_OPTIONS = [
  "Included in price",
  "Added at checkout",
  "Not applicable",
];

// ── Advance percent ───────────────────────────────────────────────────────

export const ADVANCE_PERCENT_OPTIONS = ["25%", "50%", "100%", "Custom"];

// ── Cancellation policies ─────────────────────────────────────────────────

export const TREK_CANCELLATION_POLICIES: {
  key: TrekCancellationPolicyKey;
  label: string;
  badge: string;
  badgeColor: string;
  badgeTextColor: string;
  desc: string;
  previewLines: { icon: "check" | "warn" | "x"; text: string }[];
}[] = [
  {
    key: "flexible",
    label: "Flexible",
    badge: "Most bookings",
    badgeColor: "#EAF6F1",
    badgeTextColor: "#1B7A55",
    desc: "Full refund if cancelled 7+ days before trek start. 50% refund within 7 days. No refund within 48 hrs.",
    previewLines: [
      { icon: "check", text: "Cancel 7+ days before — Full refund" },
      { icon: "warn", text: "Cancel 2–6 days before — 50% refund" },
      { icon: "x", text: "Cancel within 48 hrs — No refund" },
      { icon: "check", text: "Weather cancellation by guide — Full refund" },
    ],
  },
  {
    key: "moderate",
    label: "Moderate",
    badge: "Balanced",
    badgeColor: "#FEF0E7",
    badgeTextColor: "#D4580A",
    desc: "Full refund 15+ days before. 50% refund 8–14 days. No refund within 7 days.",
    previewLines: [
      { icon: "check", text: "Cancel 15+ days before — Full refund" },
      { icon: "warn", text: "Cancel 8–14 days before — 50% refund" },
      { icon: "x", text: "Cancel within 7 days — No refund" },
    ],
  },
  {
    key: "strict",
    label: "Strict",
    badge: "Low refunds",
    badgeColor: "#FDECEA",
    badgeTextColor: "#C0392B",
    desc: "50% refund if cancelled 15+ days before. No refund within 14 days. Permit & logistics costs non-refundable.",
    previewLines: [
      { icon: "warn", text: "Cancel 15+ days before — 50% refund" },
      { icon: "x", text: "Cancel within 14 days — No refund" },
      { icon: "x", text: "Permits & logistics — Non-refundable always" },
    ],
  },
  {
    key: "custom",
    label: "Custom policy",
    badge: "Define own",
    badgeColor: "#E8F1FB",
    badgeTextColor: "#1565C0",
    desc: "Define your own refund percentages, time windows, and conditions.",
    previewLines: [{ icon: "check", text: "Custom terms apply" }],
  },
];

// ── No-show options ───────────────────────────────────────────────────────

export const NO_SHOW_OPTIONS = [
  "No charge",
  "50% of trek cost",
  "100% (full cost)",
];

// ── Verification documents ────────────────────────────────────────────────

export const TREK_LEGAL_DOCS: {
  key: string;
  emoji: string;
  label: string;
  desc: string;
  required: boolean;
  optional?: boolean;
  section: string;
}[] = [
  // Identity
  {
    key: "govt_id",
    emoji: "🪪",
    label: "Government Photo ID",
    desc: "Aadhaar / Passport / Driving Licence",
    required: true,
    section: "identity",
  },
  {
    key: "selfie_id",
    emoji: "🤳",
    label: "Selfie with Government ID",
    desc: "Fraud prevention — live selfie holding ID",
    required: true,
    section: "identity",
  },
  {
    key: "address_proof",
    emoji: "🏠",
    label: "Address Proof",
    desc: "Utility bill / bank statement / rent agreement",
    required: true,
    section: "identity",
  },
  // Professional
  {
    key: "guide_cert",
    emoji: "🏔️",
    label: "Guide Certification",
    desc: "IMF, NOLS, Wilderness First Aid, or equivalent",
    required: false,
    optional: false,
    section: "professional",
  },
  {
    key: "first_aid_cert",
    emoji: "🩺",
    label: "First Aid Certificate",
    desc: "Valid first aid / wilderness first responder cert",
    required: false,
    section: "professional",
  },
  {
    key: "insurance_proof",
    emoji: "🛡️",
    label: "Insurance Proof",
    desc: "Professional guide liability or personal insurance",
    required: false,
    optional: true,
    section: "professional",
  },
  // Financial
  {
    key: "pan_card",
    emoji: "💳",
    label: "PAN Card",
    desc: "For payout and tax compliance",
    required: true,
    section: "financial",
  },
  {
    key: "bank_proof",
    emoji: "🏦",
    label: "Cancelled Cheque / Bank Proof",
    desc: "Payout verification",
    required: true,
    section: "financial",
  },
  // Company
  {
    key: "company_reg",
    emoji: "🏢",
    label: "Company Registration Certificate",
    desc: "Mandatory for Trek Company / Adventure Operator",
    required: false,
    section: "company",
  },
  {
    key: "gst_cert",
    emoji: "📄",
    label: "GST Certificate",
    desc: "For tax compliance and invoicing",
    required: false,
    optional: true,
    section: "company",
  },
  {
    key: "forest_permit",
    emoji: "🌲",
    label: "Forest Dept. / Trekking Permit",
    desc: "Permission to operate in restricted trek zones",
    required: false,
    section: "company",
  },
];

// ── Legal agreements (step 10) ────────────────────────────────────────────

export const LEGAL_AGREEMENTS: {
  key: string;
  label: string;
  desc: string;
}[] = [
  {
    key: "termsAccepted",
    label: "Platform Terms & Conditions",
    desc: "Listing guidelines and service agreement",
  },
  {
    key: "liabilityWaiver",
    label: "Liability waiver",
    desc: "I acknowledge trekking risk and guide responsibility",
  },
  {
    key: "safetyDeclaration",
    label: "Safety compliance declaration",
    desc: "I confirm my safety information is accurate",
  },
  {
    key: "refundAgreement",
    label: "Refund policy agreement",
    desc: "I will honour the refund policy I've set",
  },
  {
    key: "privacyPolicy",
    label: "Data privacy policy",
    desc: "Trekker data handled per DPDP Act 2023",
  },
];

// ── Indian states (for region picker) ────────────────────────────────────

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];
