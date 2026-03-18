import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { Expense } from '../types';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency, formatShortDate } from '../utils/formatters';

interface RecentTransactionItemProps {
  expense: Expense;
  onPress?: () => void;
}

export default function RecentTransactionItem({
  expense,
  onPress,
}: RecentTransactionItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const meta = getCategoryMeta(expense.category);

  return (
    <TouchableOpacity
      onPress={onPress}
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
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: meta.hexColor + '22',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Ionicons name={meta.iconName as any} size={18} color={meta.hexColor} />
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
        {expense.note ? (
          <Text
            style={{
              color: isDark ? '#9CA3AF' : '#6B7280',
              fontSize: 12,
              marginTop: 1,
            }}
            numberOfLines={1}
          >
            {expense.note}
          </Text>
        ) : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text
          style={{
            color: isDark ? '#F9FAFB' : '#111827',
            fontSize: 14,
            fontWeight: '700',
          }}
        >
          {formatCurrency(expense.amount)}
        </Text>
        <Text
          style={{
            color: isDark ? '#6B7280' : '#9CA3AF',
            fontSize: 11,
            marginTop: 2,
          }}
        >
          {formatShortDate(expense.date)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
