export const BAC_MIN = 0.02;
export const BAC_MAX = 0.15;
export const BAC_LEGAL_LIMIT = 0.08;

export const COUNTDOWN_DURATION = 3;
export const BLOW_DURATION = 5000;
export const PROCESSING_DURATION = 2500;

export const RELATIONSHIP_EMOJIS = {
  friend: "👋",
  roommate: "🏠",
  partner: "❤️",
  sibling: "👫",
  cullan: "🐐",
};

export const RELATIONSHIP_OPTIONS = [
  { value: "friend", label: "Friend" },
  { value: "roommate", label: "Roommate" },
  { value: "partner", label: "Partner" },
  { value: "sibling", label: "Sibling" },
  { value: "goat", label: "Goat" },
];

export const DEMO_CONTACTS = [
  {
    id: "demo-1",
    name: "Grace D.",
    phone: "(555) 234-5678",
    relationship: "roommate",
    emoji: "🏠",
  },
  {
    id: "demo-2",
    name: "Cullan W.",
    phone: "(555) 876-5432",
    relationship: "goat",
    emoji: "🐐",
  },
  {
    id: "demo-3",
    name: "John J.",
    phone: "(555) 876-5432",
    relationship: "friend",
    emoji: "👋",
  },
];
