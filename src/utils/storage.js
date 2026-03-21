import { DEMO_CONTACTS } from './constants';

export const STORAGE_KEY = 'safeping_data';

export const INITIAL_STATE = {
  setupComplete: false,
  threshold: 0.06,
  contacts: DEMO_CONTACTS,
  testHistory: [],
  demoMode: 'auto',
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    return { ...INITIAL_STATE, ...JSON.parse(raw) };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return INITIAL_STATE;
}
