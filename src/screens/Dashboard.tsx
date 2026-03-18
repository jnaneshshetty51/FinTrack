import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { getMonth, getYear, subMonths } from 'date-fns';

import { RootStackParamList } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import { useThemeStore } from '../store/themeStore';
import MonthlyTotalCard from '../components/MonthlyTotalCard';
import BudgetProgressBar from '../components/BudgetProgressBar';
import CategoryBreakdownCard from '../components/CategoryBreakdownCard';
import RecentTransactionItem from '../components/RecentTransactionItem';
import FAB from '../components/FAB';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function Dashboard() {
  const navigation = useNavigation<Nav>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const now = new Date();
  const year = getYear(now);
  const month = getMonth(now);

  const prevMonth = subMonths(now, 1);
  const prevYear = getYear(prevMonth);
  const prevMonthNum = getMonth(prevMonth);

  useExpenseStore((s) => s.expenses);
  useExpenseStore((s) => s.incomes);
  const getTotalForMonth = useExpenseStore((s) => s.getTotalForMonth);
  const getCategoryBreakdown = useExpenseStore((s) => s.getCategoryBreakdown);
  const getRecentExpenses = useExpenseStore((s) => s.getRecentExpenses);
  const getIncomeForMonth = useExpenseStore((s) => s.getIncomeForMonth);

  const total = getTotalForMonth(year, month);
  const prevTotal = getTotalForMonth(prevYear, prevMonthNum);
  const breakdown = getCategoryBreakdown(year, month);
  const recent = getRecentExpenses(5);
  const incomeTotal = getIncomeForMonth(year, month);
  const netBalance = incomeTotal - total;

  const monthlyBudget = useThemeStore((s) => s.monthlyBudget);

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const cardBg = isDark ? '#1A1A1A' : '#FFFFFF';

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
            <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>
              {formatMonthYear(year, month)}
            </Text>
            <Text style={{ color: textColor, fontSize: 26, fontWeight: '700', marginTop: 2 }}>
              Overview
            </Text>
          </View>

          {/* Monthly total card */}
          <View style={{ paddingHorizontal: 16 }}>
            <MonthlyTotalCard
              total={total}
              prevTotal={prevTotal}
              year={year}
              month={month}
            />
          </View>

          {/* Net balance card — only when income exists for the month */}
          {incomeTotal > 0 && (
            <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
              <View
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  padding: 16,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isDark ? 0.3 : 0.06,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>
                  Net Balance
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="arrow-down-circle" size={16} color="#22C55E" style={{ marginRight: 6 }} />
                    <Text style={{ color: subColor, fontSize: 13 }}>Income</Text>
                  </View>
                  <Text style={{ color: '#22C55E', fontSize: 14, fontWeight: '700' }}>
                    +{formatCurrency(incomeTotal)}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="arrow-up-circle" size={16} color="#EF4444" style={{ marginRight: 6 }} />
                    <Text style={{ color: subColor, fontSize: 13 }}>Expenses</Text>
                  </View>
                  <Text style={{ color: '#EF4444', fontSize: 14, fontWeight: '700' }}>
                    -{formatCurrency(total)}
                  </Text>
                </View>
                <View style={{ height: 1, backgroundColor: isDark ? '#252525' : '#F3F4F6', marginBottom: 12 }} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: textColor, fontSize: 14, fontWeight: '600' }}>Net</Text>
                  <Text style={{
                    fontSize: 18,
                    fontWeight: '700',
                    color: netBalance >= 0 ? '#22C55E' : '#EF4444',
                  }}>
                    {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Budget progress bar — only rendered when a budget is set */}
          {monthlyBudget !== null && (
            <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
              <BudgetProgressBar spent={total} budget={monthlyBudget} />
            </View>
          )}

          {/* Category breakdown */}
          {breakdown.length > 0 && (
            <View style={{ marginBottom: 24, marginTop: 20 }}>
              <Text
                style={{
                  color: subColor,
                  fontSize: 12,
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: 0.8,
                  marginLeft: 20,
                  marginBottom: 12,
                }}
              >
                Spending by Category
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingLeft: 16, paddingRight: 4 }}
              >
                {breakdown.map((item) => (
                  <CategoryBreakdownCard
                    key={item.category}
                    item={item}
                    onPress={() =>
                      navigation.navigate('CategoryDetail', {
                        category: item.category,
                        month,
                        year,
                      })
                    }
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* Recent transactions */}
          <View style={{ paddingHorizontal: 16 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  color: subColor,
                  fontSize: 12,
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: 0.8,
                }}
              >
                Recent
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('MainTabs', { screen: 'Transactions' })}
              >
                <Text style={{ color: '#6C63FF', fontSize: 13, fontWeight: '600' }}>
                  See All
                </Text>
              </TouchableOpacity>
            </View>

            {recent.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 48 }}>
                <Text style={{ fontSize: 40, marginBottom: 12 }}>💸</Text>
                <Text style={{ color: textColor, fontSize: 16, fontWeight: '600', marginBottom: 6 }}>
                  No expenses yet
                </Text>
                <Text style={{ color: subColor, fontSize: 14, textAlign: 'center', lineHeight: 20 }}>
                  Tap the + button to add{'\n'}your first expense
                </Text>
              </View>
            ) : (
              <View
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  paddingTop: 4,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isDark ? 0.3 : 0.06,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                {recent.map((expense) => (
                  <RecentTransactionItem key={expense.id} expense={expense} />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <FAB onPress={() => navigation.navigate('AddExpense')} />
    </View>
  );
}
