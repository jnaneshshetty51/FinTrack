import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Appearance } from 'react-native';
import { ThemeState, CategoryKey } from '../types';
import { asyncStateStorage } from './asyncStorage';

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      colorScheme: 'system',
      monthlyBudget: null,
      categoryBudgets: {},
      appLockEnabled: false,
      appLockType: 'biometric',

      setColorScheme: (scheme) => {
        set({ colorScheme: scheme });
        if (scheme === 'light' || scheme === 'dark') {
          Appearance.setColorScheme(scheme);
        } else {
          Appearance.setColorScheme(null);
        }
      },

      setMonthlyBudget: (budget) => {
        set({ monthlyBudget: budget });
      },

      setCategoryBudget: (category: CategoryKey, amount: number | null) => {
        set((state) => {
          const updated = { ...state.categoryBudgets };
          if (amount === null) {
            delete updated[category];
          } else {
            updated[category] = amount;
          }
          return { categoryBudgets: updated };
        });
      },

      setAppLockEnabled: (enabled) => {
        set({ appLockEnabled: enabled });
      },

      setAppLockType: (type) => {
        set({ appLockType: type });
      },
    }),
    {
      name: 'theme',
      storage: createJSONStorage(() => asyncStateStorage),
    }
  )
);
