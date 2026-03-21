import { useState, useCallback } from 'react';
import { STORAGE_KEY, INITIAL_STATE, loadState, saveState } from '../utils/storage';

export function useAppState() {
  const [state, setStateRaw] = useState(loadState);

  const setState = useCallback((updater) => {
    setStateRaw((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveState(next);
      return next;
    });
  }, []);

  const updateField = useCallback((field, value) => {
    setState((prev) => ({ ...prev, [field]: value }));
  }, [setState]);

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setStateRaw(INITIAL_STATE);
  }, []);

  return { state, setState, updateField, reset };
}
