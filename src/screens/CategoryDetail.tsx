import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency, formatDate, formatMonthYear } from '../utils/formatters';
import RecentTransactionItem from '../components/RecentTransactionItem';

type Route = RouteProp<RootStackParamList, 'CategoryDetail'>;
type Nav = NativeStackNavigationProp<RootStackParamList, 'CategoryDetail'>;

export default function CategoryDetail() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { category, month, year } = route.params;

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useExpenseStore((s) => s.expenses); // reactive trigger
  const getExpensesByMonth = useExpenseStore((s) => s.getExpensesByMonth);
  const expenses = getExpensesByMonth(year, month)
    .filter((e) => e.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const meta = getCategoryMeta(category);

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: isDark ? '#252525' : '#F3F4F6',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}
          >
            <Ionicons
              name="chevron-back"
              size={20}
              color={isDark ? '#9CA3AF' : '#6B7280'}
            />
          </TouchableOpacity>
          <Text style={{ color: textColor, fontSize: 17, fontWeight: '700', flex: 1 }}>
            {meta.label}
          </Text>
        </View>

        {/* Category summary */}
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 20,
            padding: 20,
            borderRadius: 16,
            backgroundColor: meta.hexColor + '18',
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: meta.hexColor + '30',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Ionicons name={meta.iconName as any} size={26} color={meta.hexColor} />
          </View>
          <Text
            style={{
              color: isDark ? '#D1D5DB' : '#374151',
              fontSize: 12,
              fontWeight: '500',
              marginBottom: 4,
            }}
          >
            {formatMonthYear(year, month)} · {expenses.length} transaction{expenses.length !== 1 ? 's' : ''}
          </Text>
          <Text
            style={{
              color: meta.hexColor,
              fontSize: 30,
              fontWeight: '800',
            }}
          >
            {formatCurrency(total)}
          </Text>
        </View>

        {/* Transaction list */}
        {expenses.length === 0 ? (
          <View
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}
          >
            <Text style={{ color: subColor, fontSize: 15, textAlign: 'center' }}>
              No transactions in this category for {formatMonthYear(year, month)}.
            </Text>
          </View>
        ) : (
          <FlatList
            data={expenses}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <RecentTransactionItem expense={item} />}
            contentContainerStyle={{
              backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
              borderRadius: 16,
              marginHorizontal: 16,
              paddingHorizontal: 16,
              paddingTop: 4,
              paddingBottom: 32,
              overflow: 'hidden',
            }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
