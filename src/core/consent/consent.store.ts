import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../config/constants';

export const CONSENT_POLICY_VERSION = '2026-11-30';

export interface ConsentState {
  essential: true;
  analytics: boolean;
  hasResponded: boolean;
  policyVersion: string;
  updatedAt: string | null;
  preferencesModalOpen: boolean;

  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (prefs: { analytics: boolean }) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  resetConsent: () => void;
}

export const useConsentStore = create<ConsentState>()(
  persist(
    (set) => ({
      essential: true,
      analytics: false,
      hasResponded: false,
      policyVersion: CONSENT_POLICY_VERSION,
      updatedAt: null,
      preferencesModalOpen: false,

      acceptAll: () =>
        set({
          essential: true,
          analytics: true,
          hasResponded: true,
          policyVersion: CONSENT_POLICY_VERSION,
          updatedAt: new Date().toISOString(),
          preferencesModalOpen: false,
        }),

      rejectOptional: () =>
        set({
          essential: true,
          analytics: false,
          hasResponded: true,
          policyVersion: CONSENT_POLICY_VERSION,
          updatedAt: new Date().toISOString(),
          preferencesModalOpen: false,
        }),

      savePreferences: ({ analytics }) =>
        set({
          essential: true,
          analytics,
          hasResponded: true,
          policyVersion: CONSENT_POLICY_VERSION,
          updatedAt: new Date().toISOString(),
          preferencesModalOpen: false,
        }),

      openPreferences: () => set({ preferencesModalOpen: true }),
      closePreferences: () => set({ preferencesModalOpen: false }),

      resetConsent: () =>
        set({
          essential: true,
          analytics: false,
          hasResponded: false,
          updatedAt: null,
        }),
    }),
    {
      name: STORAGE_KEYS.consent,
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
          ? window.localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            },
      ),
      partialize: (state) => ({
        essential: state.essential,
        analytics: state.analytics,
        hasResponded: state.hasResponded,
        policyVersion: state.policyVersion,
        updatedAt: state.updatedAt,
      }),
    },
  ),
);

export const consentStore = useConsentStore;
