import { IncomeSource, IncomeMeta } from '../types';

export const INCOME_SOURCES: Record<IncomeSource, IncomeMeta> = {
  salary: {
    key: 'salary',
    label: 'Salary',
    iconName: 'briefcase',
    hexColor: '#22C55E',
  },
  freelance: {
    key: 'freelance',
    label: 'Freelance',
    iconName: 'laptop',
    hexColor: '#6C63FF',
  },
  business: {
    key: 'business',
    label: 'Business',
    iconName: 'storefront',
    hexColor: '#F59E0B',
  },
  investment: {
    key: 'investment',
    label: 'Investment',
    iconName: 'trending-up',
    hexColor: '#3B82F6',
  },
  other_income: {
    key: 'other_income',
    label: 'Other',
    iconName: 'cash',
    hexColor: '#9CA3AF',
  },
};

export const INCOME_SOURCE_KEYS = Object.keys(INCOME_SOURCES) as IncomeSource[];
