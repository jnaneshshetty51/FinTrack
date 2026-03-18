import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { CategoryBreakdown } from '../types';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency } from '../utils/formatters';

interface CategoryBreakdownCardProps {
  item: CategoryBreakdown;
  onPress?: () => void;
}

export default function CategoryBreakdownCard({
  item,
  onPress,
}: CategoryBreakdownCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const meta = getCategoryMeta(item.category);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={{
        backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        marginRight: 12,
        width: 130,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.07,
        shadowRadius: 6,
        elevation: 2,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: meta.hexColor + '22',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 10,
        }}
      >
        <Ionicons
          name={meta.iconName as any}
          size={18}
          color={meta.hexColor}
        />
      </View>
      <Text
        style={{
          color: isDark ? '#9CA3AF' : '#6B7280',
          fontSize: 11,
          fontWeight: '500',
          marginBottom: 4,
        }}
        numberOfLines={1}
      >
        {meta.label}
      </Text>
      <Text
        style={{
          color: isDark ? '#FFFFFF' : '#111827',
          fontSize: 15,
          fontWeight: '700',
        }}
      >
        {formatCurrency(item.total)}
      </Text>
      <Text
        style={{
          color: meta.hexColor,
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        }}
      >
        {item.percentage.toFixed(0)}%
      </Text>
    </TouchableOpacity>
  );
}
