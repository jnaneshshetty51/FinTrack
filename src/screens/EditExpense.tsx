import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  TextInput,
  useColorScheme,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { parseISO } from 'date-fns';

import { RootStackParamList, CategoryKey } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import AmountInput from '../components/AmountInput';
import CategoryPicker from '../components/CategoryPicker';
import Button from '../components/ui/Button';
import { toISODateString, formatDate } from '../utils/formatters';
import ReceiptPicker from '../components/ReceiptPicker';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EditExpense'>;
type Route = RouteProp<RootStackParamList, 'EditExpense'>;

export default function EditExpense() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { expenseId } = route.params;

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const expense = useExpenseStore((s) => s.expenses.find((e) => e.id === expenseId));
  const updateExpense = useExpenseStore((s) => s.updateExpense);

  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState<CategoryKey>(expense?.category ?? 'food');
  const [date, setDate] = useState(expense?.date ?? toISODateString(new Date()));
  const [note, setNote] = useState(expense?.note ?? '');
  const [payee, setPayee] = useState(expense?.payee ?? '');
  const [receiptUri, setReceiptUri] = useState<string | undefined>(expense?.receiptUri);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!expense) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}>Expense not found.</Text>
      </SafeAreaView>
    );
  }

  const handleSave = () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    setLoading(true);
    try {
      updateExpense(expenseId, {
        amount: parsed,
        category,
        date,
        note: note.trim() || undefined,
        payee: payee.trim() || undefined,
        receiptUri,
      });
      navigation.goBack();
    } catch {
      setLoading(false);
    }
  };

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const borderColor = isDark ? '#252525' : '#E5E7EB';
  const inputBg = isDark ? '#252525' : '#F9FAFB';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 16,
          }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={24} color={subColor} />
          </TouchableOpacity>
          <Text style={{ color: textColor, fontSize: 17, fontWeight: '700' }}>
            Edit Expense
          </Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Handle bar */}
        <View
          style={{
            width: 40,
            height: 4,
            backgroundColor: borderColor,
            borderRadius: 2,
            alignSelf: 'center',
            marginBottom: 8,
          }}
        />

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Amount */}
          <AmountInput value={amount} onChange={setAmount} autoFocus={false} />

          {/* Category */}
          <Text
            style={{
              color: subColor,
              fontSize: 12,
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: 0.8,
              marginLeft: 20,
              marginBottom: 10,
            }}
          >
            Category
          </Text>
          <CategoryPicker selected={category} onSelect={setCategory} />

          {/* Payee */}
          <View
            style={{
              marginHorizontal: 16, marginTop: 20, marginBottom: 0,
              backgroundColor: inputBg, borderRadius: 14, borderWidth: 1, borderColor, padding: 14,
            }}
          >
            <Text style={{ color: subColor, fontSize: 11, fontWeight: '500', marginBottom: 6 }}>
              Where (optional)
            </Text>
            <TextInput
              value={payee}
              onChangeText={setPayee}
              placeholder="e.g. Swiggy, Amazon..."
              placeholderTextColor={isDark ? '#4B5563' : '#D1D5DB'}
              maxLength={60}
              style={{ color: textColor, fontSize: 15 }}
            />
          </View>

          {/* Date */}
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginHorizontal: 16,
              marginTop: 20,
              marginBottom: 12,
              padding: 14,
              backgroundColor: inputBg,
              borderRadius: 14,
              borderWidth: 1,
              borderColor,
            }}
          >
            <Ionicons
              name="calendar-outline"
              size={20}
              color={subColor}
              style={{ marginRight: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ color: subColor, fontSize: 11, fontWeight: '500', marginBottom: 2 }}>
                Date
              </Text>
              <Text style={{ color: textColor, fontSize: 15, fontWeight: '600' }}>
                {formatDate(date)}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={isDark ? '#4B5563' : '#D1D5DB'}
            />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={parseISO(date)}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              maximumDate={new Date()}
              onChange={(_, selected) => {
                setShowDatePicker(false);
                if (selected) setDate(toISODateString(selected));
              }}
            />
          )}

          {/* Note */}
          <View
            style={{
              marginHorizontal: 16,
              marginBottom: 24,
              backgroundColor: inputBg,
              borderRadius: 14,
              borderWidth: 1,
              borderColor,
              padding: 14,
            }}
          >
            <Text style={{ color: subColor, fontSize: 11, fontWeight: '500', marginBottom: 6 }}>
              Note (optional)
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Add a note..."
              placeholderTextColor={isDark ? '#4B5563' : '#D1D5DB'}
              maxLength={100}
              style={{ color: textColor, fontSize: 15 }}
            />
          </View>

          {/* Receipt */}
          <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
            <ReceiptPicker
              uri={receiptUri}
              onPick={setReceiptUri}
              onRemove={() => setReceiptUri(undefined)}
            />
          </View>

          {/* Save button */}
          <View style={{ paddingHorizontal: 16, paddingBottom: 32 }}>
            <Button
              label="Save Changes"
              onPress={handleSave}
              loading={loading}
              disabled={!amount}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
