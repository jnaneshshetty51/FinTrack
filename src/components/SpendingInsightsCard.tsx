import React from 'react';
import { View, Text, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpendingInsights } from '../hooks/useSpendingInsights';
import { formatCurrency } from '../utils/formatters';

interface Props {
  insights: SpendingInsights;
}

interface TileProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  value: string;
  label: string;
  isDark: boolean;
}

function InsightTile({ icon, iconColor, value, label, isDark }: TileProps) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        margin: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.06,
        shadowRadius: 6,
        elevation: 2,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: iconColor + '22',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 10,
        }}
      >
        <Ionicons name={icon} size={16} color={iconColor} />
      </View>
      <Text
        style={{ color: isDark ? '#F9FAFB' : '#111827', fontSize: 16, fontWeight: '700', marginBottom: 2 }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      <Text style={{ color: isDark ? '#9CA3AF' : '#6B7280', fontSize: 11, lineHeight: 15 }}>
        {label}
      </Text>
    </View>
  );
}

export default function SpendingInsightsCard({ insights }: Props) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { dailyAvg, topDayOfWeek, momChange, budgetStreak } = insights;

  const momText = momChange === null
    ? 'N/A'
    : `${momChange >= 0 ? '+' : ''}${Math.round(momChange)}%`;
  const momColor = momChange === null ? '#9CA3AF' : momChange > 0 ? '#EF4444' : '#22C55E';

  return (
    <View style={{ paddingHorizontal: 12 }}>
      <View style={{ flexDirection: 'row' }}>
        <InsightTile
          icon="calculator"
          iconColor="#6C63FF"
          value={formatCurrency(dailyAvg)}
          label="Daily average"
          isDark={isDark}
        />
        <InsightTile
          icon="calendar"
          iconColor="#F59E0B"
          value={topDayOfWeek ? topDayOfWeek.dayName.slice(0, 3) : 'N/A'}
          label={topDayOfWeek ? `Top spend day (${formatCurrency(topDayOfWeek.total)})` : 'No data yet'}
          isDark={isDark}
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <InsightTile
          icon="trending-up"
          iconColor={momColor}
          value={momText}
          label="vs last month"
          isDark={isDark}
        />
        <InsightTile
          icon="flame"
          iconColor="#EF4444"
          value={budgetStreak > 0 ? `${budgetStreak}d` : '—'}
          label={budgetStreak > 0 ? 'Under-budget streak' : 'Set a budget to track'}
          isDark={isDark}
        />
      </View>
    </View>
  );
}
