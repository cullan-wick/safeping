import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DemoMode } from './bac';
import type {
  MetabolismState,
  RespiratoryState,
  StressState,
} from './biomarkers';

export interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: 'friend' | 'roommate' | 'partner' | 'sibling' | 'family';
  emoji: string;
  shareHealthData: boolean;
}

export interface TestResult {
  id: string;
  timestamp: number;
  bac: number;
  threshold: number;
  status: 'safe' | 'alert';
  alertsSent: boolean;
  hydration: number;
  metabolism: MetabolismState;
  respiratory: RespiratoryState;
  stress: StressState;
}

export interface HealthPreferences {
  hydration: boolean;
  metabolism: boolean;
  respiratory: boolean;
  stress: boolean;
}

export interface AppState {
  setupComplete: boolean;
  threshold: number;
  contacts: Contact[];
  testHistory: TestResult[];
  demoMode: DemoMode;
  healthPreferences: HealthPreferences;
}

const defaultState: AppState = {
  setupComplete: false,
  threshold: 0.05,
  contacts: [],
  testHistory: [],
  demoMode: 'auto',
  healthPreferences: {
    hydration: true,
    metabolism: true,
    respiratory: true,
    stress: true,
  },
};

let idCounter = 0;

function createId(prefix: 'contact' | 'test') {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}-${Math.random().toString(36).slice(2, 8)}`;
}

function getLegacyMetabolism(value: any): MetabolismState {
  if (value === 'Normal' || value === 'Elevated' || value === 'High') return value;
  if (typeof value === 'number') {
    if (value <= 80) return 'Normal';
    if (value <= 100) return 'Elevated';
    return 'High';
  }
  return 'Normal';
}

function getLegacyRespiratory(value: any): RespiratoryState {
  if (value === 'Good' || value === 'Fair' || value === 'Poor') return value;
  if (typeof value === 'number') {
    if (value >= 96) return 'Good';
    if (value >= 92) return 'Fair';
    return 'Poor';
  }
  return 'Good';
}

function getLegacyStress(value: any): StressState {
  if (value === 'Low' || value === 'Moderate' || value === 'High') return value;
  if (typeof value === 'number') {
    if (value <= 15) return 'Low';
    if (value <= 25) return 'Moderate';
    return 'High';
  }
  return 'Low';
}

function normalizeTestResult(test: any): TestResult {
  const legacy = test?.biomarkers ?? {};

  return {
    id: String(test?.id ?? createId('test')),
    timestamp: Number(test?.timestamp ?? Date.now()),
    bac: Number(test?.bac ?? legacy.bac ?? 0),
    threshold: Number(test?.threshold ?? defaultState.threshold),
    status: test?.status === 'alert' ? 'alert' : 'safe',
    alertsSent: Boolean(test?.alertsSent),
    hydration: Number(test?.hydration ?? legacy.hydration ?? 72),
    metabolism: getLegacyMetabolism(test?.metabolism ?? legacy.metabolism ?? legacy.heartRate),
    respiratory: getLegacyRespiratory(test?.respiratory ?? legacy.respiratory ?? legacy.bloodOxygen),
    stress: getLegacyStress(test?.stress ?? legacy.stress ?? legacy.cortisol),
  };
}

function migrateState(raw: Partial<AppState>): AppState {
  const base = { ...defaultState, ...raw };
  base.contacts = (base.contacts || []).map((c) => ({
    ...c,
    shareHealthData: c.shareHealthData ?? false,
  }));
  base.testHistory = (base.testHistory || []).map(normalizeTestResult);
  base.healthPreferences = {
    hydration: raw.healthPreferences?.hydration ?? defaultState.healthPreferences.hydration,
    metabolism:
      raw.healthPreferences?.metabolism ??
      (raw as any).healthPreferences?.bloodOxygen ??
      defaultState.healthPreferences.metabolism,
    respiratory:
      raw.healthPreferences?.respiratory ??
      (raw as any).healthPreferences?.heartRate ??
      defaultState.healthPreferences.respiratory,
    stress:
      raw.healthPreferences?.stress ??
      (raw as any).healthPreferences?.cortisol ??
      defaultState.healthPreferences.stress,
  };
  return base;
}

const STORAGE_KEY = 'breatheasy_state';
const PERSIST_STATE = false;

interface AppContextType {
  state: AppState;
  isLoading: boolean;
  updateState: (updates: Partial<AppState>) => void;
  addContact: (contact: Omit<Contact, 'id' | 'shareHealthData'>) => void;
  addContacts: (contacts: Array<Omit<Contact, 'id' | 'shareHealthData'>>) => void;
  removeContact: (id: string) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  addTestResult: (result: Omit<TestResult, 'id'>) => TestResult;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (PERSIST_STATE) {
          const stored = await AsyncStorage.getItem(STORAGE_KEY);
          if (stored) setState(migrateState(JSON.parse(stored)));
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY);
        }
      } catch (e) {
        console.warn('Failed to load state:', e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const persist = (newState: AppState) => {
    if (!PERSIST_STATE) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState)).catch(() => {});
  };

  const updateState = useCallback((updates: Partial<AppState>) => {
    setState(prev => {
      const next = { ...prev, ...updates };
      persist(next);
      return next;
    });
  }, []);

  const addContact = useCallback((contact: Omit<Contact, 'id' | 'shareHealthData'>) => {
    setState(prev => {
      const next = {
        ...prev,
        contacts: [...prev.contacts, { ...contact, shareHealthData: false, id: createId('contact') }],
      };
      persist(next);
      return next;
    });
  }, []);

  const addContacts = useCallback((contacts: Array<Omit<Contact, 'id' | 'shareHealthData'>>) => {
    if (contacts.length === 0) return;

    setState(prev => {
      const next = {
        ...prev,
        contacts: [
          ...prev.contacts,
          ...contacts.map((contact) => ({
            ...contact,
            shareHealthData: false,
            id: createId('contact'),
          })),
        ],
      };
      persist(next);
      return next;
    });
  }, []);

  const removeContact = useCallback((id: string) => {
    setState(prev => {
      const next = { ...prev, contacts: prev.contacts.filter(c => c.id !== id) };
      persist(next);
      return next;
    });
  }, []);

  const updateContact = useCallback((id: string, updates: Partial<Contact>) => {
    setState(prev => {
      const next = {
        ...prev,
        contacts: prev.contacts.map(c => c.id === id ? { ...c, ...updates } : c),
      };
      persist(next);
      return next;
    });
  }, []);

  const addTestResult = useCallback((result: Omit<TestResult, 'id'>) => {
    const created = { ...result, id: createId('test') };
    setState(prev => {
      const next = {
        ...prev,
        testHistory: [created, ...prev.testHistory].slice(0, 50),
      };
      persist(next);
      return next;
    });
    return created;
  }, []);

  return (
    <AppContext.Provider value={{ state, isLoading, updateState, addContact, addContacts, removeContact, updateContact, addTestResult }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
}
