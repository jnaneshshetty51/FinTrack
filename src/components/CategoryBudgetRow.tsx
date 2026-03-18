import React from 'react';
import { View, Text, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryKey } from '../types';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency } from '../utils/formatters';

interface CategoryBudgetRowProps {
  category: CategoryKey;
  spent: number;
  budget: number;
}

export default function CategoryBudgetRow({ category, spent, budget }: CategoryBudgetRowProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const meta = getCategoryMeta(category);

  const pct = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const isOver = spent > budget;
  const barColor =
    pct >= 1 ? '#EF4444' :
    pct >= 0.85 ? '#F59E0B' :
    '#22C55E';

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#252525' : '#F3F4F6',
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: meta.hexColor + '22',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10,
        }}
      >
        <Ionicons name={meta.iconName as any} size={16} color={meta.hexColor} />
      </View>

      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
          <Text style={{ color: isDark ? '#F9FAFB' : '#111827', fontSize: 13, fontWeight: '600' }}>
            {meta.label}
          </Text>
          <Text style={{ color: isOver ? '#EF4444' : (isDark ? '#9CA3AF' : '#6B7280'), fontSize: 12 }}>
            {formatCurrency(spent)} / {formatCurrency(budget)}
          </Text>
        </View>
        <View
          style={{
            height: 4,
            backgroundColor: isDark ? '#374151' : '#E5E7EB',
            borderRadius: 2,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: 4,
              width: `${Math.min(pct * 100, 100)}%`,
              backgroundColor: barColor,
              borderRadius: 2,
            }}
          />
        </View>
      </View>
    </View>
  );
}
