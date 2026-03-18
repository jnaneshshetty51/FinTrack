import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getMonth, getYear, subMonths, addMonths } from 'date-fns';

import { RootStackParamList, CategoryBreakdown } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import { useThemeStore } from '../store/themeStore';
import CategoryPieChart from '../components/CategoryPieChart';
import ChartLegend from '../components/ChartLegend';
import CategoryBudgetRow from '../components/CategoryBudgetRow';
import SpendingInsightsCard from '../components/SpendingInsightsCard';
import { useSpendingInsights } from '../hooks/useSpendingInsights';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function Analytics() {
  const navigation = useNavigation<Nav>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const now = new Date();
  const [viewDate, setViewDate] = useState(now);
  const year = getYear(viewDate);
  const month = getMonth(viewDate);

  const prevMonthDate = subMonths(viewDate, 1);
  const prevYear = getYear(prevMonthDate);
  const prevMonth = getMonth(prevMonthDate);

  useExpenseStore((s) => s.expenses); // reactive trigger
  const getCategoryBreakdown = useExpenseStore((s) => s.getCategoryBreakdown);
  const getTotalForMonth = useExpenseStore((s) => s.getTotalForMonth);
  const getExpensesByMonth = useExpenseStore((s) => s.getExpensesByMonth);

  const breakdown = getCategoryBreakdown(year, month);
  const total = getTotalForMonth(year, month);
  const currentExpenses = getExpensesByMonth(year, month);
  const prevExpenses = getExpensesByMonth(prevYear, prevMonth);

  const monthlyBudget = useThemeStore((s) => s.monthlyBudget);
  const categoryBudgets = useThemeStore((s) => s.categoryBudgets);

  const insights = useSpendingInsights(year, month, currentExpenses, prevExpenses, monthlyBudget);

  const nowYear = getYear(now);
  const nowMonth = getMonth(now);
  const canGoForward = year < nowYear || (year === nowYear && month < nowMonth);

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const cardBg = isDark ? '#1A1A1A' : '#FFFFFF';

  const handleCategoryPress = (item: CategoryBreakdown) => {
    navigation.navigate('CategoryDetail', {
      category: item.category,
      month,
      year,
    });
  };

  // Categories that have a budget set and appear in this month's breakdown
  const budgetedCategories = breakdown.filter((item) => categoryBudgets[item.category] != null);

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
            <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>
              Spending Report
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
              <Text style={{ color: textColor, fontSize: 26, fontWeight: '700' }}>
                Analytics
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('YearInReview', { year: nowYear })}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="calendar-outline" size={22} color={subColor} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Month selector */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 20,
              marginBottom: 24,
            }}
          >
            <TouchableOpacity
              onPress={() => setViewDate(subMonths(viewDate, 1))}
              style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: isDark ? '#252525' : '#F3F4F6',
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Ionicons name="chevron-back" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
            </TouchableOpacity>

            <Text style={{ color: textColor, fontSize: 16, fontWeight: '700' }}>
              {formatMonthYear(year, month)}
            </Text>

            <TouchableOpacity
              onPress={() => canGoForward && setViewDate(addMonths(viewDate, 1))}
              style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: isDark ? '#252525' : '#F3F4F6',
                alignItems: 'center', justifyContent: 'center',
                opacity: canGoForward ? 1 : 0.3,
              }}
            >
              <Ionicons name="chevron-forward" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
            </TouchableOpacity>
          </View>

          {breakdown.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 64, paddingHorizontal: 32 }}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>📊</Text>
              <Text style={{ color: textColor, fontSize: 17, fontWeight: '600', marginBottom: 8, textAlign: 'center' }}>
                No data for {formatMonthYear(year, month)}
              </Text>
              <Text style={{ color: subColor, fontSize: 14, textAlign: 'center', lineHeight: 20 }}>
                Add some expenses to see{'\n'}your spending breakdown here.
              </Text>
            </View>
          ) : (
            <>
              {/* Pie chart */}
              <CategoryPieChart breakdown={breakdown} size={240} />

              {/* Total */}
              <View style={{ alignItems: 'center', marginTop: 16, marginBottom: 24 }}>
                <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>Total Spent</Text>
                <Text style={{ color: textColor, fontSize: 28, fontWeight: '700', marginTop: 4 }}>
                  {formatCurrency(total)}
                </Text>
              </View>

              {/* Separator */}
              <View style={{ height: 1, backgroundColor: isDark ? '#252525' : '#F3F4F6', marginHorizontal: 16, marginBottom: 8 }} />

              {/* Legend */}
              <ChartLegend breakdown={breakdown} onCategoryPress={handleCategoryPress} />

              {/* Category Limits — only shown when budgets are set for visible categories */}
              {budgetedCategories.length > 0 && (
                <View style={{ marginTop: 24, marginHorizontal: 16 }}>
                  <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 }}>
                    Category Limits
                  </Text>
                  <View style={{ backgroundColor: cardBg, borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.3 : 0.06, shadowRadius: 8, elevation: 2 }}>
                    {budgetedCategories.map((item) => (
                      <CategoryBudgetRow
                        key={item.category}
                        category={item.category}
                        spent={item.total}
                        budget={categoryBudgets[item.category]!}
                      />
                    ))}
                  </View>
                </View>
              )}

              {/* Spending Insights */}
              <View style={{ marginTop: 24 }}>
                <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginLeft: 20, marginBottom: 10 }}>
                  Insights
                </Text>
                <SpendingInsightsCard insights={insights} />
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
