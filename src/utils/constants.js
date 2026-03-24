export const BAC_MIN = 0.02;
export const BAC_MAX = 0.15;
export const BAC_LEGAL_LIMIT = 0.08;

export const COUNTDOWN_DURATION = 3;
export const BLOW_DURATION = 5000;
export const PROCESSING_DURATION = 2500;

export const RELATIONSHIP_EMOJIS = {
  friend: '👋',
  roommate: '🏠',
  partner: '❤️',
  sibling: '👫',
};

export const RELATIONSHIP_OPTIONS = [
  { value: 'friend', label: 'Friend' },
  { value: 'roommate', label: 'Roommate' },
  { value: 'partner', label: 'Partner' },
  { value: 'sibling', label: 'Sibling' },
];

export const DEMO_CONTACTS = [
  {
    id: 'demo-1',
    name: 'Alex M.',
    phone: '(555) 234-5678',
    relationship: 'roommate',
    emoji: '🏠',
  },
  {
    id: 'demo-2',
    name: 'Jordan K.',
    phone: '(555) 876-5432',
    relationship: 'friend',
    emoji: '👋',
  },
  {
    id: 'demo-3',
    name: 'Sam R.',
    phone: '(555) 321-9876',
    relationship: 'sibling',
    emoji: '👫',
  },
  {
    id: 'demo-4',
    name: 'Taylor H.',
    phone: '(555) 654-3210',
    relationship: 'friend',
    emoji: '👋',
  },
];
