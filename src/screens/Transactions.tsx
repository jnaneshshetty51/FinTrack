import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { startOfMonth, endOfMonth } from 'date-fns';

import { RootStackParamList, TransactionFilter } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import { useFilteredTransactions } from '../hooks/useFilteredTransactions';
import { getCategoryMeta } from '../utils/categories';
import TransactionListItem from '../components/TransactionListItem';
import FilterBar from '../components/FilterBar';
import ConfirmationDialog from '../components/ConfirmationDialog';
import FAB from '../components/FAB';
import { toISODateString } from '../utils/formatters';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function Transactions() {
  const navigation = useNavigation<Nav>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const deleteExpense = useExpenseStore((s) => s.deleteExpense);

  const now = new Date();
  const [filter, setFilter] = useState<TransactionFilter>({
    startDate: toISODateString(startOfMonth(now)),
    endDate: toISODateString(endOfMonth(now)),
    category: null,
  });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useFilteredTransactions(filter);

  // Apply search on top of the date/category filter
  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filtered;
    return filtered.filter((e) => {
      const label = getCategoryMeta(e.category).label.toLowerCase();
      const note = (e.note ?? '').toLowerCase();
      const payee = (e.payee ?? '').toLowerCase();
      const amount = String(e.amount);
      return label.includes(q) || note.includes(q) || payee.includes(q) || amount.includes(q);
    });
  }, [filtered, searchQuery]);

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const inputBg = isDark ? '#1E1E1E' : '#FFFFFF';
  const borderColor = isDark ? '#2D2D2D' : '#E5E7EB';

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10 }}>
          <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>
            {results.length} transaction{results.length !== 1 ? 's' : ''}
            {searchQuery.trim() ? ' found' : ''}
          </Text>
          <Text style={{ color: textColor, fontSize: 26, fontWeight: '700', marginTop: 2 }}>
            Transactions
          </Text>
        </View>

        {/* Search bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginHorizontal: 16,
            marginBottom: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            backgroundColor: inputBg,
            borderRadius: 12,
            borderWidth: 1,
            borderColor,
          }}
        >
          <Ionicons name="search" size={16} color={subColor} style={{ marginRight: 8 }} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by note, category or amount..."
            placeholderTextColor={isDark ? '#4B5563' : '#9CA3AF'}
            style={{ flex: 1, color: textColor, fontSize: 14 }}
            returnKeyType="search"
            clearButtonMode="never"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={isDark ? '#4B5563' : '#9CA3AF'} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter bar */}
        <FilterBar filter={filter} onChange={setFilter} />

        {/* List */}
        {results.length === 0 ? (
          <View
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}
          >
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🔍</Text>
            <Text
              style={{ color: textColor, fontSize: 16, fontWeight: '600', marginBottom: 6 }}
            >
              {searchQuery.trim() ? 'No results' : 'No transactions found'}
            </Text>
            <Text
              style={{
                color: subColor,
                fontSize: 14,
                textAlign: 'center',
                lineHeight: 20,
              }}
            >
              {searchQuery.trim()
                ? `Nothing matched "${searchQuery.trim()}"`
                : 'Try adjusting your filters or\nadd a new expense.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TransactionListItem
                expense={item}
                onDelete={(id) => setDeleteId(id)}
                onEdit={(id) => navigation.navigate('EditExpense', { expenseId: id })}
              />
            )}
            contentContainerStyle={{
              paddingBottom: 100,
              backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
              borderRadius: 16,
              marginHorizontal: 16,
              overflow: 'hidden',
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </SafeAreaView>

      <FAB onPress={() => navigation.navigate('AddExpense')} />

      <ConfirmationDialog
        visible={deleteId !== null}
        title="Delete Expense"
        message="This action cannot be undone. The expense will be permanently removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (deleteId) deleteExpense(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </View>
  );
}
