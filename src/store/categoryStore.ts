import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as Crypto from 'expo-crypto';
import { CategoryMeta, CustomCategoryState } from '../types';
import { asyncStateStorage } from './asyncStorage';

export const useCategoryStore = create<CustomCategoryState>()(
  persist(
    (set, get) => ({
      customCategories: [],
      categoryOrder: [],

      addCustomCategory: (cat) => {
        const key = `custom_${Crypto.randomUUID().slice(0, 8)}`;
        const newCat: CategoryMeta = { ...cat, key };
        set((state) => ({
          customCategories: [...state.customCategories, newCat],
        }));
        return key;
      },

      updateCustomCategory: (key, updates) => {
        set((state) => ({
          customCategories: state.customCategories.map((c) =>
            c.key === key ? { ...c, ...updates } : c
          ),
        }));
      },

      deleteCustomCategory: (key) => {
        set((state) => ({
          customCategories: state.customCategories.filter((c) => c.key !== key),
          categoryOrder: state.categoryOrder.filter((k) => k !== key),
        }));
      },

      setCategoryOrder: (order) => {
        set({ categoryOrder: order });
      },
    }),
    {
      name: 'categories',
      storage: createJSONStorage(() => asyncStateStorage),
    }
  )
);
