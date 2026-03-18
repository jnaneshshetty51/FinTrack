import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  TextInput,
  Switch,
  useColorScheme,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { parseISO, addDays, addWeeks, addMonths } from 'date-fns';

import { RootStackParamList, CategoryKey, IncomeSource, RecurringFrequency } from '../types';
import { useExpenseStore } from '../store/expenseStore';
import { useRecurringStore } from '../store/recurringStore';
import AmountInput from '../components/AmountInput';
import CategoryPicker from '../components/CategoryPicker';
import Button from '../components/ui/Button';
import { toISODateString, formatDate } from '../utils/formatters';
import { INCOME_SOURCES, INCOME_SOURCE_KEYS } from '../utils/incomeSources';
import ReceiptPicker from '../components/ReceiptPicker';

type Nav = NativeStackNavigationProp<RootStackParamList, 'AddExpense'>;
type TransactionType = 'expense' | 'income';

const FREQUENCIES: RecurringFrequency[] = ['daily', 'weekly', 'monthly'];
const FREQ_LABELS: Record<RecurringFrequency, string> = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

export default function AddExpense() {
  const navigation = useNavigation<Nav>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const addExpense = useExpenseStore((s) => s.addExpense);
  const addIncome = useExpenseStore((s) => s.addIncome);
  const addTemplate = useRecurringStore((s) => s.addTemplate);

  const [transactionType, setTransactionType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryKey>('food');
  const [incomeSource, setIncomeSource] = useState<IncomeSource>('salary');
  const [date, setDate] = useState(toISODateString(new Date()));
  const [note, setNote] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [payee, setPayee] = useState('');
  const [receiptUri, setReceiptUri] = useState<string | undefined>();
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<RecurringFrequency>('monthly');
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    setLoading(true);
    try {
      if (transactionType === 'income') {
        addIncome({ amount: parsed, source: incomeSource, date, note: note.trim() || undefined });
      } else {
        addExpense({ amount: parsed, category, date, note: note.trim() || undefined, payee: payee.trim() || undefined, receiptUri });
        if (isRecurring) {
          const currentDate = parseISO(date);
          const nextDue =
            frequency === 'daily' ? addDays(currentDate, 1) :
            frequency === 'weekly' ? addWeeks(currentDate, 1) :
            addMonths(currentDate, 1);
          addTemplate({
            amount: parsed,
            category,
            note: note.trim() || undefined,
            frequency,
            nextDue: toISODateString(nextDue),
            active: true,
          });
        }
      }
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
  const pillBg = isDark ? '#252525' : '#F3F4F6';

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
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={24} color={subColor} />
          </TouchableOpacity>
          <Text style={{ color: textColor, fontSize: 17, fontWeight: '700' }}>
            {transactionType === 'income' ? 'Add Income' : 'Add Expense'}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Handle bar */}
        <View
          style={{
            width: 40, height: 4, backgroundColor: borderColor, borderRadius: 2,
            alignSelf: 'center', marginBottom: 12,
          }}
        />

        {/* Expense / Income toggle */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: pillBg,
            borderRadius: 12,
            marginHorizontal: 20,
            marginBottom: 16,
            padding: 3,
          }}
        >
          {(['expense', 'income'] as TransactionType[]).map((type) => (
            <TouchableOpacity
              key={type}
              onPress={() => setTransactionType(type)}
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: 10,
                alignItems: 'center',
                backgroundColor: transactionType === type
                  ? (type === 'income' ? '#22C55E' : '#6C63FF')
                  : 'transparent',
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: transactionType === type ? '#FFFFFF' : subColor,
                }}
              >
                {type === 'expense' ? 'Expense' : 'Income'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Amount */}
          <AmountInput value={amount} onChange={setAmount} autoFocus />

          {transactionType === 'expense' ? (
            <>
              <Text
                style={{
                  color: subColor, fontSize: 12, fontWeight: '600',
                  textTransform: 'uppercase', letterSpacing: 0.8,
                  marginLeft: 20, marginBottom: 10,
                }}
              >
                Category
              </Text>
              <CategoryPicker selected={category} onSelect={setCategory} />
            </>
          ) : (
            <>
              <Text
                style={{
                  color: subColor, fontSize: 12, fontWeight: '600',
                  textTransform: 'uppercase', letterSpacing: 0.8,
                  marginLeft: 20, marginBottom: 10,
                }}
              >
                Source
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingRight: 16 }}
                style={{ marginBottom: 4 }}
              >
                {INCOME_SOURCE_KEYS.map((key, idx) => {
                  const meta = INCOME_SOURCES[key];
                  const isSelected = incomeSource === key;
                  return (
                    <TouchableOpacity
                      key={key}
                      onPress={() => setIncomeSource(key)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: 14,
                        paddingVertical: 10,
                        borderRadius: 12,
                        marginRight: idx < INCOME_SOURCE_KEYS.length - 1 ? 8 : 0,
                        backgroundColor: isSelected ? meta.hexColor + '22' : (isDark ? '#1E1E1E' : '#F9FAFB'),
                        borderWidth: 1.5,
                        borderColor: isSelected ? meta.hexColor : (isDark ? '#2D2D2D' : '#E5E7EB'),
                      }}
                    >
                      <Ionicons name={meta.iconName as any} size={16} color={isSelected ? meta.hexColor : subColor} />
                      <Text style={{ color: isSelected ? meta.hexColor : textColor, fontSize: 13, fontWeight: '600', marginLeft: 6 }}>
                        {meta.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </>
          )}

          {/* Payee — expense mode only */}
          {transactionType === 'expense' && (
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
          )}

          {/* Date */}
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={{
              flexDirection: 'row', alignItems: 'center',
              marginHorizontal: 16, marginTop: 20, marginBottom: 12,
              padding: 14, backgroundColor: inputBg,
              borderRadius: 14, borderWidth: 1, borderColor,
            }}
          >
            <Ionicons name="calendar-outline" size={20} color={subColor} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: subColor, fontSize: 11, fontWeight: '500', marginBottom: 2 }}>Date</Text>
              <Text style={{ color: textColor, fontSize: 15, fontWeight: '600' }}>{formatDate(date)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={isDark ? '#4B5563' : '#D1D5DB'} />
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
              marginBottom: transactionType === 'expense' ? 8 : 24,
              backgroundColor: inputBg, borderRadius: 14, borderWidth: 1, borderColor, padding: 14,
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

          {/* Receipt picker — expenses only */}
          {transactionType === 'expense' && (
            <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
              <ReceiptPicker
                uri={receiptUri}
                onPick={setReceiptUri}
                onRemove={() => setReceiptUri(undefined)}
              />
            </View>
          )}

          {/* Recurring toggle — expenses only */}
          {transactionType === 'expense' && (
            <View
              style={{
                marginHorizontal: 16, marginBottom: 24,
                backgroundColor: inputBg, borderRadius: 14, borderWidth: 1, borderColor, padding: 14,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <Text style={{ color: textColor, fontSize: 15, fontWeight: '600' }}>Recurring</Text>
                  <Text style={{ color: subColor, fontSize: 12, marginTop: 2 }}>
                    Repeat this expense automatically
                  </Text>
                </View>
                <Switch
                  value={isRecurring}
                  onValueChange={setIsRecurring}
                  trackColor={{ false: isDark ? '#374151' : '#E5E7EB', true: '#6C63FF' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {isRecurring && (
                <View style={{ flexDirection: 'row', marginTop: 14 }}>
                  {FREQUENCIES.map((freq, idx) => (
                    <TouchableOpacity
                      key={freq}
                      onPress={() => setFrequency(freq)}
                      style={{
                        flex: 1,
                        marginRight: idx < FREQUENCIES.length - 1 ? 8 : 0,
                        paddingVertical: 8,
                        borderRadius: 10,
                        alignItems: 'center',
                        backgroundColor: frequency === freq ? '#6C63FF' : (isDark ? '#1A1A1A' : '#F3F4F6'),
                        borderWidth: 1.5,
                        borderColor: frequency === freq ? '#6C63FF' : (isDark ? '#2D2D2D' : '#E5E7EB'),
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13, fontWeight: '600',
                          color: frequency === freq ? '#FFFFFF' : subColor,
                        }}
                      >
                        {FREQ_LABELS[freq]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Save button */}
          <View style={{ paddingHorizontal: 16, paddingBottom: 32 }}>
            <Button
              label={transactionType === 'income' ? 'Save Income' : 'Save Expense'}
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
