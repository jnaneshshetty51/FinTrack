import React from 'react';
import { View, Text, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency } from '../utils/formatters';

interface BudgetProgressBarProps {
  spent: number;
  budget: number;
}

export default function BudgetProgressBar({ spent, budget }: BudgetProgressBarProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const pct = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const isOver = spent > budget;
  const displayPct = budget > 0 ? Math.round((spent / budget) * 100) : 0;

  // Colour ramp: green → amber → red
  const barColor =
    pct >= 1 ? '#EF4444' :
    pct >= 0.85 ? '#F59E0B' :
    '#22C55E';

  const statusLabel =
    isOver ? 'Over budget' :
    pct >= 0.85 ? 'Almost there' :
    'On track';

  const statusIcon: React.ComponentProps<typeof Ionicons>['name'] =
    isOver ? 'alert-circle' :
    pct >= 0.85 ? 'warning' :
    'checkmark-circle';

  return (
    <View
      style={{
        backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.06,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {/* Header row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={{ color: isDark ? '#9CA3AF' : '#6B7280', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 }}>
          Monthly Budget
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name={statusIcon} size={13} color={barColor} />
          <Text style={{ color: barColor, fontSize: 12, fontWeight: '600' }}>
            {statusLabel}
          </Text>
        </View>
      </View>

      {/* Progress track */}
      <View
        style={{
          height: 8,
          backgroundColor: isDark ? '#374151' : '#E5E7EB',
          borderRadius: 4,
          overflow: 'hidden',
          marginBottom: 10,
        }}
      >
        <View
          style={{
            height: 8,
            width: `${Math.min(pct * 100, 100)}%`,
            backgroundColor: barColor,
            borderRadius: 4,
          }}
        />
      </View>

      {/* Amounts row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ color: isDark ? '#F9FAFB' : '#111827', fontSize: 14, fontWeight: '700' }}>
          {formatCurrency(spent)}
          <Text style={{ color: isDark ? '#6B7280' : '#9CA3AF', fontSize: 12, fontWeight: '400' }}>
            {' '}spent
          </Text>
        </Text>
        <Text style={{ color: isDark ? '#9CA3AF' : '#6B7280', fontSize: 13 }}>
          <Text style={{ fontWeight: '600' }}>{displayPct}%</Text>
          {' of '}
          {formatCurrency(budget)}
        </Text>
      </View>
    </View>
  );
}
