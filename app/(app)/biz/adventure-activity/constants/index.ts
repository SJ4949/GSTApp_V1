// ── Adventure Activity Onboarding — Constants ────────────────────────────

export const OPERATOR_TYPES = [
  { label: "Individual Instructor / Guide", emoji: "instructor", desc: "Certified instructor running activities solo" },
  { label: "Adventure Company / Startup", emoji: "company", desc: "Registered business with multiple activities & staff" },
  { label: "Hotel / Resort Partner", emoji: "hotel", desc: "Activities offered as part of a hospitality property" },
  { label: "Camp / Eco-tourism Operator", emoji: "camp", desc: "Outdoor camp providing immersive adventure activities" },
];

export const YEARS_OF_OPERATION = ["Just started", "1 – 3 years", "3 – 7 years", "7+ years"];

export const ACTIVITY_CATEGORY_CHIPS = [
  "🪂 Air / Sky",
  "🌊 Watersports",
  "🧗 Rock Climbing",
  "🚵 Cycling / Biking",
  "🏄 Surfing / Boarding",
  "🤿 Diving / Snorkeling",
  "🌊 River Rafting",
  "🪢 Bungee / Zipline",
  "🏕️ Camping / Trekking",
  "🎣 Kayaking / Fishing",
  "🎯 Team / Group Sports",
];

export const CERTIFICATIONS = [
  "PADI Certified",
  "IMF / NIM",
  "ACMG / UIAGM",
  "BVI Paragliding",
  "Lifeguard Certified",
  "Wilderness First Aid",
  "AORE Certified",
  "State Tourism Cert.",
];

export const ACTIVITY_CATEGORIES = [
  { key: "paragliding", emoji: "adventure_activity", label: "Paragliding / Parasailing" },
  { key: "scuba", emoji: "water", label: "Scuba / Snorkeling" },
  { key: "surfing", emoji: "water", label: "Surfing / Watersports" },
  { key: "climbing", emoji: "trek_guide", label: "Rock Climbing" },
  { key: "biking", emoji: "🚵", label: "Mountain / Road Biking" },
  { key: "rafting", emoji: "water", label: "River Rafting" },
  { key: "bungee", emoji: "bolt", label: "Bungee / Zipline" },
  { key: "kayaking", emoji: "water", label: "Kayaking / Fishing" },
  { key: "camping", emoji: "camp", label: "Camping / Hiking" },
];

export const DIFFICULTY_LEVELS = [
  { key: "Easy" as const, emoji: "ecoLabel", color: "#1B7A55", bg: "#EAF6F1", borderColor: "#1B7A55" },
  { key: "Moderate" as const, emoji: "warning", color: "#D4580A", bg: "#FEF0E7", borderColor: "#D4580A" },
  { key: "Difficult" as const, emoji: "warning", color: "#C0392B", bg: "#FDECEA", borderColor: "#C0392B" },
  { key: "Extreme" as const, emoji: "warning", color: "#5B2D9E", bg: "#EEE8FA", borderColor: "#5B2D9E" },
];

export const MEDICAL_EXCLUSIONS = [
  "No heart conditions",
  "No seizures / epilepsy",
  "No recent surgery",
  "No pregnancy",
  "No vertigo / acrophobia",
  "No back / spine injury",
  "No high blood pressure",
];

export const QUICK_INCLUSIONS_ACTIVITY = [
  "🪂 All equipment",
  "🪖 Safety helmet",
  "👨‍✈️ Expert instructor",
  "🚌 Hotel pickup",
  "📸 GoPro video",
  "🛡️ Personal insurance",
  "🏅 Certificate",
];

export const PRIOR_EXPERIENCE_OPTIONS = [
  "None — beginner-friendly",
  "Basic fitness",
  "Prior experience needed",
];

export const SAFETY_FEATURES = [
  { key: "firstAidStaff", label: "🩺 First aid trained staff on site", sub: "Wilderness or standard first aid certification" },
  { key: "evacuationPlan", label: "🚁 Emergency evacuation plan", sub: "Defined protocol with routes and contacts" },
  { key: "emergencyCommsDevice", label: "📡 Emergency communication device", sub: "Satellite phone, VHF radio, or equivalent" },
  { key: "participantInsurance", label: "🛡️ Participant insurance included in price", sub: "Accidental injury cover for every participant" },
  { key: "digitalWaiver", label: "📋 Digital / signed waiver required", sub: "Participant signs liability waiver before activity" },
  { key: "weatherCheck", label: "🌤️ Weather check before each session", sub: "Activity cancelled / postponed in unsafe conditions" },
  { key: "equipmentInspectionLog", label: "🔧 Daily equipment inspection log maintained", sub: "Equipment checked and signed off before each session" },
  { key: "ageWeightVerified", label: "👶 Age / weight verified on arrival", sub: "ID and weight checked before activity starts" },
];

export const OPERATOR_DOCS = [
  { key: "govtId", label: "Government Photo ID", section: "Identity verification", icon: "idcard", mandatory: true, sub: "Aadhaar / Passport / Driving Licence" },
  { key: "selfieWithId", label: "Selfie with Government ID", section: "Identity verification", icon: "🤳", mandatory: true, sub: "Live selfie holding open ID — fraud prevention" },
  { key: "addressProof", label: "Address Proof", section: "Identity verification", icon: "balcony", mandatory: true, sub: "Utility bill / bank statement (within 3 months)" },
  { key: "activityCert", label: "Activity-Specific Certification", section: "Professional certifications", icon: "adventure_activity", mandatory: true, sub: "PADI, BVI, IMF, ACMG, state authority cert per activity" },
  { key: "firstAidCert", label: "First Aid / Wilderness First Responder", section: "Professional certifications", icon: "firstaid", mandatory: true, sub: "Valid certification with expiry tracked" },
  { key: "liabilityInsurance", label: "Public Liability Insurance", section: "Professional certifications", icon: "insurance", mandatory: true, sub: "Covers participant accidents during activity" },
  { key: "instructorLicence", label: "Instructor Licence / Permit", section: "Professional certifications", icon: "certificate", mandatory: false, sub: "Issued by state sports / tourism authority" },
  { key: "adventurePermit", label: "Adventure Tourism Permit", section: "Regulatory permits", icon: "certificate", mandatory: true, sub: "State / district authority permit to operate" },
  { key: "waterPermit", label: "Water Sports / Coastal Permit", section: "Regulatory permits", icon: "water", mandatory: false, sub: "Coast Guard / State Maritime Board authorisation" },
  { key: "forestPermit", label: "Forest Dept. / National Park Permit", section: "Regulatory permits", icon: "tree", mandatory: false, sub: "Required for activities in forest / reserve land" },
  { key: "dgcaPermit", label: "DGCA / Aviation Permit", section: "Regulatory permits", icon: "✈️", mandatory: false, sub: "DGCA authorisation for paragliding, hot air balloon, etc." },
  { key: "panCard", label: "PAN Card", section: "Financial & business documents", icon: "card", mandatory: true, sub: "Tax compliance and payout" },
  { key: "cancelledCheque", label: "Cancelled Cheque / Bank Proof", section: "Financial & business documents", icon: "bank", mandatory: true, sub: "For payout to bank account" },
  { key: "businessReg", label: "Business Registration", section: "Financial & business documents", icon: "🏢", mandatory: false, sub: "GST registration / company incorporation" },
  { key: "equipmentLog", label: "Equipment Inspection / Maintenance Log", section: "Equipment records", icon: "tools", mandatory: false, sub: "Shows regular equipment checks and maintenance dates" },
];

export const CANCELLATION_POLICIES_ADV = [
  { key: "flexible" as const, label: "Flexible", badge: "Most bookings", badgeColor: "green" as const, desc: "Full refund 24+ hrs before activity. 50% refund within 24 hrs. No refund for no-show." },
  { key: "moderate" as const, label: "Moderate", badge: "Balanced", badgeColor: "amber" as const, desc: "Full refund 48+ hrs before. 50% refund 24–48 hrs. No refund within 24 hrs." },
  { key: "strict" as const, label: "Strict", badge: null, badgeColor: null, desc: "Full refund 72+ hrs before. 50% refund 24–72 hrs. No refund within 24 hrs of activity." },
  { key: "custom" as const, label: "Custom policy", badge: null, badgeColor: null, desc: "Define your own refund windows, percentages, and conditions." },
];

export const GST_OPTIONS_ADV = ["Included in price", "Added at checkout (18%)", "Not applicable"];
export const ADVANCE_PERCENT_OPTIONS_ADV = ["0%", "25%", "50%", "100%"];
export const PAYMENT_METHODS_ADV = ["📱 UPI", "💵 Cash", "💳 Card", "🏦 Bank transfer"];

export const OPERATING_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const LEGAL_AGREEMENTS_ADV = [
  { key: "platformTermsAccepted", label: "Platform Terms & Conditions", desc: "Listing guidelines and service agreement" },
  { key: "safetyComplianceAccepted", label: "Adventure Safety Compliance Declaration", desc: "I confirm all safety information is accurate and maintained" },
  { key: "waiverFrameworkAccepted", label: "Participant Liability Waiver Framework", desc: "I use signed waivers with all participants before each activity" },
  { key: "cancellationPolicyAccepted", label: "Cancellation & Weather Policy Agreement", desc: "I will honour the policies I have set" },
  { key: "privacyPolicyAccepted", label: "Data privacy policy (DPDP 2023)", desc: "Participant data handled per regulations" },
  { key: "liabilityDisclaimerAccepted", label: "Platform liability disclaimer", desc: "Platform not liable for injuries or incidents during activities" },
];
