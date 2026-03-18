import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { CategoryBreakdown } from '../types';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency } from '../utils/formatters';

interface ChartLegendProps {
  breakdown: CategoryBreakdown[];
  onCategoryPress?: (item: CategoryBreakdown) => void;
}

export default function ChartLegend({ breakdown, onCategoryPress }: ChartLegendProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={{ paddingHorizontal: 16 }}>
      {breakdown.map((item) => {
        const meta = getCategoryMeta(item.category);
        return (
          <TouchableOpacity
            key={item.category}
            onPress={() => onCategoryPress?.(item)}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: isDark ? '#252525' : '#F3F4F6',
            }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                backgroundColor: meta.hexColor,
                marginRight: 12,
              }}
            />
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: meta.hexColor + '22',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
              }}
            >
              <Ionicons name={meta.iconName as any} size={16} color={meta.hexColor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: isDark ? '#F9FAFB' : '#111827',
                  fontSize: 14,
                  fontWeight: '600',
                }}
              >
                {meta.label}
              </Text>
              <Text
                style={{
                  color: isDark ? '#6B7280' : '#9CA3AF',
                  fontSize: 12,
                  marginTop: 1,
                }}
              >
                {item.count} transaction{item.count !== 1 ? 's' : ''}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text
                style={{
                  color: isDark ? '#F9FAFB' : '#111827',
                  fontSize: 14,
                  fontWeight: '700',
                }}
              >
                {formatCurrency(item.total)}
              </Text>
              <Text
                style={{
                  color: meta.hexColor,
                  fontSize: 12,
                  fontWeight: '600',
                  marginTop: 2,
                }}
              >
                {item.percentage.toFixed(1)}%
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={isDark ? '#4B5563' : '#D1D5DB'}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
