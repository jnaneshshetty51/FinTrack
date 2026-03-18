import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getYear, getMonth, parseISO } from 'date-fns';
import { VictoryBar, VictoryChart, VictoryAxis } from 'victory-native';

import { RootStackParamList } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency } from '../utils/formatters';

type Nav = NativeStackNavigationProp<RootStackParamList, 'YearInReview'>;
type Route = RouteProp<RootStackParamList, 'YearInReview'>;

const MONTH_ABBREVS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function YearInReview() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const yearParam = route.params?.year;

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const currentYear = getYear(new Date());
  const [viewYear, setViewYear] = useState(yearParam ?? currentYear);

  const getExpensesByDateRange = useExpenseStore((s) => s.getExpensesByDateRange);
  const expenses = getExpensesByDateRange(`${viewYear}-01-01`, `${viewYear}-12-31`);

  const monthTotals = Array.from({ length: 12 }, (_, m) =>
    expenses
      .filter((e) => getMonth(parseISO(e.date)) === m)
      .reduce((s, e) => s + e.amount, 0)
  );

  const yearTotal = monthTotals.reduce((s, v) => s + v, 0);
  const avgMonthly = yearTotal / 12;

  const topMonthIdx = monthTotals.indexOf(Math.max(...monthTotals));
  const activeTotals = monthTotals
    .map((v, i) => ({ v, i }))
    .filter((x) => x.v > 0);
  const bestMonthIdx = activeTotals.length > 0
    ? activeTotals.sort((a, b) => a.v - b.v)[0].i
    : -1;

  const catTotals = expenses.reduce(
    (acc, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; },
    {} as Record<string, number>
  );
  const topCatEntry = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
  const topCatMeta = topCatEntry ? getCategoryMeta(topCatEntry[0]) : null;

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const cardBg = isDark ? '#1A1A1A' : '#FFFFFF';
  const borderColor = isDark ? '#252525' : '#F3F4F6';

  const StatCard = ({
    label, value, accent,
  }: { label: string; value: string; accent?: boolean }) => (
    <View
      style={{
        flex: 1,
        backgroundColor: accent ? '#6C63FF' : cardBg,
        borderRadius: 14,
        padding: 14,
        margin: 4,
      }}
    >
      <Text style={{ color: accent ? 'rgba(255,255,255,0.7)' : subColor, fontSize: 11, fontWeight: '500', marginBottom: 4 }}>
        {label}
      </Text>
      <Text style={{ color: accent ? '#FFFFFF' : textColor, fontSize: 16, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={24} color={subColor} />
          </TouchableOpacity>
          <Text style={{ color: textColor, fontSize: 17, fontWeight: '700' }}>Year in Review</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}>
          {/* Year selector */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <TouchableOpacity
              onPress={() => setViewYear((y) => y - 1)}
              style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: isDark ? '#252525' : '#F3F4F6',
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Ionicons name="chevron-back" size={20} color={subColor} />
            </TouchableOpacity>
            <Text style={{ color: textColor, fontSize: 22, fontWeight: '800', marginHorizontal: 20 }}>
              {viewYear}
            </Text>
            <TouchableOpacity
              onPress={() => setViewYear((y) => Math.min(y + 1, currentYear))}
              style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: isDark ? '#252525' : '#F3F4F6',
                alignItems: 'center', justifyContent: 'center',
                opacity: viewYear >= currentYear ? 0.3 : 1,
              }}
            >
              <Ionicons name="chevron-forward" size={20} color={subColor} />
            </TouchableOpacity>
          </View>

          {yearTotal === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 48 }}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>📅</Text>
              <Text style={{ color: textColor, fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
                No data for {viewYear}
              </Text>
              <Text style={{ color: subColor, fontSize: 14, textAlign: 'center' }}>
                No expenses were recorded this year.
              </Text>
            </View>
          ) : (
            <>
              {/* 2×2 stat grid */}
              <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                <StatCard label="Total Spent" value={formatCurrency(yearTotal)} accent />
                <StatCard label="Avg / Month" value={formatCurrency(avgMonthly)} />
              </View>
              <View style={{ flexDirection: 'row', marginBottom: 16 }}>
                <StatCard
                  label="Biggest Month"
                  value={yearTotal > 0 && topMonthIdx >= 0 ? `${MONTH_ABBREVS[topMonthIdx]}` : '—'}
                />
                <StatCard
                  label="Lowest Month"
                  value={bestMonthIdx >= 0 ? `${MONTH_ABBREVS[bestMonthIdx]}` : '—'}
                />
              </View>

              {/* Top category */}
              {topCatMeta && topCatEntry && (
                <View
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    backgroundColor: cardBg, borderRadius: 14, padding: 16, marginBottom: 12,
                  }}
                >
                  <View
                    style={{
                      width: 40, height: 40, borderRadius: 12,
                      backgroundColor: topCatMeta.hexColor + '22',
                      alignItems: 'center', justifyContent: 'center', marginRight: 12,
                    }}
                  >
                    <Ionicons name={topCatMeta.iconName as any} size={20} color={topCatMeta.hexColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: subColor, fontSize: 11, fontWeight: '500' }}>Top Category</Text>
                    <Text style={{ color: textColor, fontSize: 15, fontWeight: '700', marginTop: 2 }}>
                      {topCatMeta.label}
                    </Text>
                  </View>
                  <Text style={{ color: topCatMeta.hexColor, fontSize: 15, fontWeight: '700' }}>
                    {formatCurrency(topCatEntry[1])}
                  </Text>
                </View>
              )}

              {/* Transaction count */}
              <View
                style={{
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  backgroundColor: cardBg, borderRadius: 14, padding: 16, marginBottom: 20,
                }}
              >
                <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>Total Transactions</Text>
                <Text style={{ color: textColor, fontSize: 16, fontWeight: '700' }}>
                  {expenses.length}
                </Text>
              </View>

              {/* Bar chart */}
              <Text
                style={{
                  color: subColor, fontSize: 12, fontWeight: '600',
                  textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8,
                }}
              >
                Monthly Spending
              </Text>
              <View
                style={{
                  backgroundColor: cardBg, borderRadius: 14,
                  paddingTop: 8, paddingRight: 16, paddingBottom: 4,
                  borderWidth: 1, borderColor,
                }}
              >
                <VictoryChart
                  height={180}
                  padding={{ top: 10, bottom: 34, left: 44, right: 10 }}
                >
                  <VictoryAxis
                    tickValues={Array.from({ length: 12 }, (_, i) => i + 1)}
                    tickFormat={(t: number) => MONTH_ABBREVS[t - 1]}
                    style={{
                      axis: { stroke: isDark ? '#374151' : '#E5E7EB' },
                      tickLabels: { fontSize: 9, fill: subColor, padding: 4 },
                      grid: { stroke: 'transparent' },
                    }}
                  />
                  <VictoryAxis
                    dependentAxis
                    tickFormat={(v: number) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`}
                    style={{
                      axis: { stroke: isDark ? '#374151' : '#E5E7EB' },
                      tickLabels: { fontSize: 9, fill: subColor, padding: 4 },
                      grid: { stroke: isDark ? '#252525' : '#F3F4F6', strokeDasharray: '4,4' },
                    }}
                  />
                  <VictoryBar
                    data={monthTotals.map((v, i) => ({ x: i + 1, y: v }))}
                    style={{ data: { fill: '#6C63FF', borderRadius: 4 } }}
                    cornerRadius={{ top: 3 }}
                    barRatio={0.6}
                  />
                </VictoryChart>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
