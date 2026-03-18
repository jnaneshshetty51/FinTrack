import { CategoryMeta } from '../types';

// Module-level state synced from categoryStore (set by App.tsx after hydration)
let _custom: CategoryMeta[] = [];
let _order: string[] = [];

export function syncCategoryStore(custom: CategoryMeta[], order: string[]) {
  _custom = custom;
  _order = order;
}

/** Resolves category metadata for both built-in and custom categories. */
export function getCategoryMeta(key: string): CategoryMeta {
  return (CATEGORIES as Record<string, CategoryMeta>)[key]
    ?? _custom.find((c) => c.key === key)
    ?? CATEGORIES.other;
}

/** Returns all category keys in user-defined order (built-ins + custom). */
export function getAllCategoryKeys(): string[] {
  const allKeys = [...CATEGORY_KEYS, ..._custom.map((c) => c.key)];
  if (_order.length === 0) return allKeys;
  const inOrder = _order.filter((k) => allKeys.includes(k));
  const rest = allKeys.filter((k) => !inOrder.includes(k));
  return [...inOrder, ...rest];
}

export const CATEGORIES: Record<string, CategoryMeta> = {
  food: {
    key: 'food',
    label: 'Food & Dining',
    iconName: 'restaurant',
    hexColor: '#FF6B6B',
  },
  transport: {
    key: 'transport',
    label: 'Transport',
    iconName: 'car',
    hexColor: '#4ECDC4',
  },
  bills: {
    key: 'bills',
    label: 'Bills & Utilities',
    iconName: 'flash',
    hexColor: '#45B7D1',
  },
  shopping: {
    key: 'shopping',
    label: 'Shopping',
    iconName: 'bag-handle',
    hexColor: '#96CEB4',
  },
  entertainment: {
    key: 'entertainment',
    label: 'Entertainment',
    iconName: 'film',
    hexColor: '#F9A825',
  },
  health: {
    key: 'health',
    label: 'Health',
    iconName: 'heart',
    hexColor: '#DDA0DD',
  },
  education: {
    key: 'education',
    label: 'Education',
    iconName: 'book',
    hexColor: '#98D8C8',
  },
  subscriptions: {
    key: 'subscriptions',
    label: 'Subscriptions',
    iconName: 'repeat',
    hexColor: '#F7DC6F',
  },
  other: {
    key: 'other',
    label: 'Other',
    iconName: 'ellipsis-horizontal-circle',
    hexColor: '#AEB6BF',
  },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as string[];
