import React from 'react';
import { ScrollView, TouchableOpacity, Text, View } from 'react-native';
import { useColorScheme } from 'react-native';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  format,
} from 'date-fns';
import { TransactionFilter, CategoryKey } from '../types';
import { getAllCategoryKeys, getCategoryMeta } from '../utils/categories';
import { toISODateString } from '../utils/formatters';

interface FilterBarProps {
  filter: TransactionFilter;
  onChange: (filter: TransactionFilter) => void;
}

type QuickFilter = 'week' | 'month' | 'all';

const getQuickDates = (quick: QuickFilter) => {
  const now = new Date();
  if (quick === 'week') {
    return {
      startDate: toISODateString(startOfWeek(now, { weekStartsOn: 1 })),
      endDate: toISODateString(endOfWeek(now, { weekStartsOn: 1 })),
    };
  }
  if (quick === 'month') {
    return {
      startDate: toISODateString(startOfMonth(now)),
      endDate: toISODateString(endOfMonth(now)),
    };
  }
  return { startDate: null, endDate: null };
};

export default function FilterBar({ filter, onChange }: FilterBarProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const activeQuick: QuickFilter | null = (() => {
    const now = new Date();
    if (!filter.startDate) return 'all';
    const weekStart = toISODateString(startOfWeek(now, { weekStartsOn: 1 }));
    const monthStart = toISODateString(startOfMonth(now));
    if (filter.startDate === weekStart) return 'week';
    if (filter.startDate === monthStart) return 'month';
    return null;
  })();

  const setQuick = (quick: QuickFilter) => {
    const dates = getQuickDates(quick);
    onChange({ ...filter, ...dates });
  };

  const setCategory = (cat: CategoryKey | null) => {
    onChange({ ...filter, category: cat });
  };

  const chipBase = (active: boolean) => ({
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: active
      ? '#6C63FF'
      : isDark
      ? '#252525'
      : '#F3F4F6',
  });

  const chipText = (active: boolean) => ({
    color: active ? '#FFFFFF' : isDark ? '#9CA3AF' : '#6B7280',
    fontSize: 13,
    fontWeight: '600' as const,
  });

  return (
    <View style={{ paddingVertical: 12, paddingLeft: 16 }}>
      {/* Date quick filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {(['week', 'month', 'all'] as QuickFilter[]).map((q) => (
          <TouchableOpacity
            key={q}
            onPress={() => setQuick(q)}
            style={chipBase(activeQuick === q)}
          >
            <Text style={chipText(activeQuick === q)}>
              {q === 'week' ? 'This Week' : q === 'month' ? 'This Month' : 'All Time'}
            </Text>
          </TouchableOpacity>
        ))}
        <View style={{ width: 16 }} />
      </ScrollView>

      {/* Category filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: 8 }}
      >
        <TouchableOpacity
          onPress={() => setCategory(null)}
          style={chipBase(filter.category === null)}
        >
          <Text style={chipText(filter.category === null)}>All</Text>
        </TouchableOpacity>
        {getAllCategoryKeys().map((key) => (
          <TouchableOpacity
            key={key}
            onPress={() => setCategory(key)}
            style={chipBase(filter.category === key)}
          >
            <Text style={chipText(filter.category === key)}>
              {getCategoryMeta(key).label}
            </Text>
          </TouchableOpacity>
        ))}
        <View style={{ width: 16 }} />
      </ScrollView>
    </View>
  );
}
