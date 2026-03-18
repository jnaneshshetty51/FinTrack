import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from './ui/Card';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

interface MonthlyTotalCardProps {
  total: number;
  prevTotal: number;
  year: number;
  month: number;
}

export default function MonthlyTotalCard({
  total,
  prevTotal,
  year,
  month,
}: MonthlyTotalCardProps) {
  const change =
    prevTotal === 0 ? 0 : ((total - prevTotal) / prevTotal) * 100;
  const isUp = change > 0;
  const hasChange = prevTotal > 0;

  return (
    <Card
      style={{
        backgroundColor: '#6C63FF',
        marginBottom: 16,
      }}
    >
      <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '500', marginBottom: 4 }}>
        {formatMonthYear(year, month)}
      </Text>
      <Text style={{ color: '#FFFFFF', fontSize: 36, fontWeight: '700', marginBottom: 8 }}>
        {formatCurrency(total)}
      </Text>
      {hasChange && (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons
            name={isUp ? 'trending-up' : 'trending-down'}
            size={16}
            color={isUp ? '#FF6B6B' : '#4ECDC4'}
          />
          <Text
            style={{
              color: isUp ? '#FF6B6B' : '#4ECDC4',
              fontSize: 13,
              fontWeight: '600',
              marginLeft: 4,
            }}
          >
            {Math.abs(change).toFixed(1)}% vs last month
          </Text>
        </View>
      )}
      {!hasChange && (
        <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
          No data from last month
        </Text>
      )}
    </Card>
  );
}
