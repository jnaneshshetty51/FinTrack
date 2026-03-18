import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as Crypto from 'expo-crypto';
import { RecurringState, RecurringTemplate } from '../types';
import { asyncStateStorage } from './asyncStorage';

export const useRecurringStore = create<RecurringState>()(
  persist(
    (set) => ({
      templates: [],

      addTemplate: (templateData) => {
        const newTemplate: RecurringTemplate = {
          ...templateData,
          id: Crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          templates: [newTemplate, ...state.templates],
        }));
      },

      deleteTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        }));
      },

      toggleTemplate: (id) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === id ? { ...t, active: !t.active } : t
          ),
        }));
      },

      bumpNextDue: (id, newNextDue) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === id ? { ...t, nextDue: newNextDue } : t
          ),
        }));
      },
    }),
    {
      name: 'recurring',
      storage: createJSONStorage(() => asyncStateStorage),
    }
  )
);
