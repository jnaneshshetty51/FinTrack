import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

export const asyncStateStorage: StateStorage = {
  setItem: async (name, value) => {
    await AsyncStorage.setItem(name, value);
  },
  getItem: async (name) => {
    return (await AsyncStorage.getItem(name)) ?? null;
  },
  removeItem: async (name) => {
    await AsyncStorage.removeItem(name);
  },
};
