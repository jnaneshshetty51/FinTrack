import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  Modal,
  Animated,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { startOfMonth, endOfMonth, getMonth, getYear, subMonths, addMonths } from 'date-fns';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

import { useExpenseStore } from '../store/expenseStore';
import { useThemeStore } from '../store/themeStore';
import { useRecurringStore } from '../store/recurringStore';
import { useCategoryStore } from '../store/categoryStore';
import { Expense, RecurringTemplate } from '../types';
import ThemeToggle from '../components/ThemeToggle';
import DateRangePicker from '../components/DateRangePicker';
import Button from '../components/ui/Button';
import { exportExpensesAsCSV } from '../utils/csvExport';
import { exportMonthlyPDF } from '../utils/pdfReport';
import { PIN_STORE_KEY } from '../components/LockScreen';
import PinPad from '../components/PinPad';
import { toISODateString, formatCurrency, formatMonthYear } from '../utils/formatters';
import { getAllCategoryKeys, getCategoryMeta } from '../utils/categories';

const FREQ_LABELS: Record<RecurringTemplate['frequency'], string> = {
  daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly',
};

function Section({ title, children, isDark }: { title: string; children: React.ReactNode; isDark: boolean }) {
  const sectionBg = isDark ? '#1A1A1A' : '#FFFFFF';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  return (
    <View style={{ marginBottom: 24 }}>
      <Text
        style={{
          color: subColor, fontSize: 12, fontWeight: '600',
          textTransform: 'uppercase', letterSpacing: 0.8,
          marginBottom: 10, marginLeft: 4,
        }}
      >
        {title}
      </Text>
      <View
        style={{
          backgroundColor: sectionBg, borderRadius: 16, padding: 16,
          shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.05, shadowRadius: 6, elevation: 2,
        }}
      >
        {children}
      </View>
    </View>
  );
}

export default function Settings() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const now = new Date();
  const [startDate, setStartDate] = useState(toISODateString(startOfMonth(now)));
  const [endDate, setEndDate] = useState(toISODateString(endOfMonth(now)));
  const [exporting, setExporting] = useState(false);

  const getExpensesByDateRange = useExpenseStore((s) => s.getExpensesByDateRange);
  const getExpensesByMonth = useExpenseStore((s) => s.getExpensesByMonth);
  const allExpenses = useExpenseStore((s) => s.expenses);
  const restoreExpenses = useExpenseStore((s) => s.restoreExpenses);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<'setup_create' | 'setup_confirm' | 'verify_disable'>('setup_create');
  const [pinEntry, setPinEntry] = useState('');
  const [pinFirst, setPinFirst] = useState('');
  const [pinError, setPinError] = useState('');
  const pinShake = useRef(new Animated.Value(0)).current;

  const [pdfMonth, setPdfMonth] = useState(getMonth(now));
  const [pdfYear, setPdfYear] = useState(getYear(now));
  const [exportingPdf, setExportingPdf] = useState(false);

  const monthlyBudget = useThemeStore((s) => s.monthlyBudget);
  const setMonthlyBudget = useThemeStore((s) => s.setMonthlyBudget);
  const categoryBudgets = useThemeStore((s) => s.categoryBudgets);
  const setCategoryBudget = useThemeStore((s) => s.setCategoryBudget);
  const appLockEnabled = useThemeStore((s) => s.appLockEnabled);
  const appLockType = useThemeStore((s) => s.appLockType);
  const setAppLockEnabled = useThemeStore((s) => s.setAppLockEnabled);
  const setAppLockType = useThemeStore((s) => s.setAppLockType);

  const [budgetInput, setBudgetInput] = useState(
    monthlyBudget !== null ? String(monthlyBudget) : ''
  );
  // Per-category budget inputs keyed by category key
  const [catBudgetInputs, setCatBudgetInputs] = useState<Partial<Record<string, string>>>(() => {
    const init: Partial<Record<string, string>> = {};
    for (const key of getAllCategoryKeys()) {
      if (categoryBudgets[key] != null) init[key] = String(categoryBudgets[key]);
    }
    return init;
  });

  const templates = useRecurringStore((s) => s.templates);
  const deleteTemplate = useRecurringStore((s) => s.deleteTemplate);
  const toggleTemplate = useRecurringStore((s) => s.toggleTemplate);

  const { addCustomCategory, updateCustomCategory, deleteCustomCategory, setCategoryOrder } = useCategoryStore();
  // Subscribe to custom categories so UI re-renders on change
  useCategoryStore((s) => s.customCategories);
  useCategoryStore((s) => s.categoryOrder);

  const [catModalVisible, setCatModalVisible] = useState(false);
  const [catModalMode, setCatModalMode] = useState<'add' | 'edit'>('add');
  const [catModalKey, setCatModalKey] = useState('');
  const [catModalLabel, setCatModalLabel] = useState('');
  const [catModalIcon, setCatModalIcon] = useState('pizza');
  const [catModalColor, setCatModalColor] = useState('#FF6B6B');

  const CAT_PRESET_ICONS = ['pizza','cafe','wine','fast-food','bus','bicycle','airplane','boat','home','build','barbell','football','camera','musical-notes','game-controller','tv','medkit','bandage','leaf','briefcase','people','gift','wallet','shirt','paw'];
  const CAT_PRESET_COLORS = ['#FF6B6B','#FF8E53','#F9A825','#22C55E','#4ECDC4','#45B7D1','#2196F3','#6C63FF','#9C27B0','#E91E63','#795548','#9CA3AF'];

  const handleSaveBudget = () => {
    const parsed = parseFloat(budgetInput);
    if (!budgetInput.trim()) {
      setMonthlyBudget(null);
      Alert.alert('Budget Removed', 'Monthly budget has been cleared.');
      return;
    }
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid budget amount greater than 0.');
      return;
    }
    setMonthlyBudget(parsed);
    Alert.alert('Budget Set', `Monthly budget set to ₹${parsed.toLocaleString('en-IN')}.`);
  };

  const handleSaveCategoryBudget = (key: string) => {
    const raw = catBudgetInputs[key] ?? '';
    if (!raw.trim()) {
      setCategoryBudget(key, null);
      return;
    }
    const parsed = parseFloat(raw);
    if (isNaN(parsed) || parsed <= 0) return;
    setCategoryBudget(key, parsed);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const expenses = getExpensesByDateRange(startDate, endDate);
      await exportExpensesAsCSV(expenses, startDate, endDate);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Export failed.';
      Alert.alert('Export Failed', message);
    } finally {
      setExporting(false);
    }
  };

  const handleExportBackup = async () => {
    setBackingUp(true);
    try {
      const json = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), expenses: allExpenses }, null, 2);
      const fileName = `fintrack_backup_${toISODateString(new Date())}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, json, { encoding: FileSystem.EncodingType.UTF8 });
      await Sharing.shareAsync(fileUri, { mimeType: 'application/json', dialogTitle: 'Save Backup' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Backup failed.';
      Alert.alert('Backup Failed', message);
    } finally {
      setBackingUp(false);
    }
  };

  const handleImportBackup = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
      if (result.canceled) return;
      setRestoring(true);
      const fileUri = result.assets[0].uri;
      const raw = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.UTF8 });
      const parsed = JSON.parse(raw);
      const expenses: Expense[] = parsed.expenses;
      if (!Array.isArray(expenses)) throw new Error('Invalid backup file: missing expenses array.');
      if (expenses.length > 0) {
        const e = expenses[0];
        if (typeof e.id !== 'string' || typeof e.amount !== 'number' || typeof e.category !== 'string') {
          throw new Error('Invalid backup file: unexpected data format.');
        }
      }
      Alert.alert(
        'Restore Backup',
        `This will replace all current data with ${expenses.length} expense${expenses.length !== 1 ? 's' : ''} from the backup. This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setRestoring(false) },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: () => {
              restoreExpenses(expenses);
              setRestoring(false);
              Alert.alert('Restored', `${expenses.length} expense${expenses.length !== 1 ? 's' : ''} restored successfully.`);
            },
          },
        ]
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed.';
      Alert.alert('Import Failed', message);
      setRestoring(false);
    }
  };

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(hasHardware && isEnrolled);
    })();
  }, []);

  const shakePinPad = () => {
    Animated.sequence([
      Animated.timing(pinShake, { toValue: 12, duration: 60, useNativeDriver: true }),
      Animated.timing(pinShake, { toValue: -12, duration: 60, useNativeDriver: true }),
      Animated.timing(pinShake, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(pinShake, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(pinShake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleToggleLock = () => {
    if (appLockEnabled) {
      if (appLockType === 'biometric') {
        LocalAuthentication.authenticateAsync({ promptMessage: 'Authenticate to disable lock' }).then((result) => {
          if (result.success) setAppLockEnabled(false);
          else Alert.alert('Authentication Failed', 'Could not verify identity.');
        });
      } else {
        setPinEntry(''); setPinError('');
        setPinModalMode('verify_disable');
        setPinModalVisible(true);
      }
    } else {
      if (biometricAvailable) {
        Alert.alert('App Lock', 'Choose lock type:', [
          {
            text: 'Face ID / Touch ID', onPress: () => {
              setAppLockType('biometric'); setAppLockEnabled(true);
            },
          },
          {
            text: 'PIN (4 digits)', onPress: () => {
              setPinEntry(''); setPinError(''); setPinFirst('');
              setPinModalMode('setup_create'); setPinModalVisible(true);
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]);
      } else {
        setPinEntry(''); setPinError(''); setPinFirst('');
        setPinModalMode('setup_create');
        setPinModalVisible(true);
      }
    }
  };

  const handlePinDigit = async (d: string) => {
    if (pinEntry.length >= 4) return;
    const newPin = pinEntry + d;
    setPinEntry(newPin);
    setPinError('');
    if (newPin.length < 4) return;
    if (pinModalMode === 'setup_create') {
      setPinFirst(newPin);
      setPinEntry('');
      setPinModalMode('setup_confirm');
    } else if (pinModalMode === 'setup_confirm') {
      if (newPin === pinFirst) {
        await SecureStore.setItemAsync(PIN_STORE_KEY, newPin);
        setAppLockType('pin');
        setAppLockEnabled(true);
        setPinModalVisible(false);
        setPinEntry(''); setPinFirst('');
        Alert.alert('PIN Set', 'App lock is now enabled with your PIN.');
      } else {
        shakePinPad();
        setPinError('PINs do not match. Try again.');
        setPinEntry('');
        setPinModalMode('setup_create');
        setPinFirst('');
      }
    } else if (pinModalMode === 'verify_disable') {
      const stored = await SecureStore.getItemAsync(PIN_STORE_KEY);
      if (newPin === stored) {
        setAppLockEnabled(false);
        setPinModalVisible(false);
        setPinEntry('');
      } else {
        shakePinPad();
        setPinError('Incorrect PIN.');
        setPinEntry('');
      }
    }
  };

  const handlePinDelete = () => {
    setPinEntry((p) => p.slice(0, -1));
    setPinError('');
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const expenses = getExpensesByMonth(pdfYear, pdfMonth);
      await exportMonthlyPDF(expenses, pdfYear, pdfMonth);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'PDF export failed.';
      Alert.alert('Export Failed', message);
    } finally {
      setExportingPdf(false);
    }
  };

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const borderColor = isDark ? '#252525' : '#F3F4F6';
  const inputBg = isDark ? '#252525' : '#F9FAFB';

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Text style={{ color: subColor, fontSize: 13, fontWeight: '500', marginBottom: 4 }}>
            Preferences
          </Text>
          <Text style={{ color: textColor, fontSize: 26, fontWeight: '700', marginBottom: 28 }}>
            Settings
          </Text>

          {/* Appearance */}
          <Section title="Appearance" isDark={isDark}>
            <Text style={{ color: subColor, fontSize: 13, marginBottom: 12 }}>
              Choose your preferred theme
            </Text>
            <ThemeToggle />
          </Section>

          {/* Monthly Budget */}
          <Section title="Budget" isDark={isDark}>
            <Text style={{ color: textColor, fontSize: 15, fontWeight: '600', marginBottom: 4 }}>
              Monthly Spending Limit
            </Text>
            <Text style={{ color: subColor, fontSize: 13, lineHeight: 18, marginBottom: 14 }}>
              Set a limit and track your progress on the Dashboard. Leave empty to disable.
            </Text>

            <View
              style={{
                flexDirection: 'row', alignItems: 'center',
                backgroundColor: inputBg, borderRadius: 12, borderWidth: 1,
                borderColor: isDark ? '#374151' : '#E5E7EB',
                paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12,
              }}
            >
              <Text style={{ color: subColor, fontSize: 18, fontWeight: '700', marginRight: 6 }}>₹</Text>
              <TextInput
                value={budgetInput}
                onChangeText={(v) => { if (/^\d*\.?\d{0,2}$/.test(v)) setBudgetInput(v); }}
                placeholder="e.g. 20000"
                placeholderTextColor={isDark ? '#4B5563' : '#D1D5DB'}
                keyboardType="decimal-pad"
                style={{ flex: 1, color: textColor, fontSize: 17, fontWeight: '600' }}
              />
              <TouchableOpacity
                onPress={() => setBudgetInput('')}
                style={{ opacity: budgetInput.length > 0 ? 1 : 0 }}
                pointerEvents={budgetInput.length > 0 ? 'auto' : 'none'}
              >
                <Ionicons name="close-circle" size={18} color={isDark ? '#4B5563' : '#9CA3AF'} />
              </TouchableOpacity>
            </View>

            <Button label="Save Budget" onPress={handleSaveBudget} />
          </Section>

          {/* Category Budgets */}
          <Section title="Category Budgets" isDark={isDark}>
            <Text style={{ color: subColor, fontSize: 13, lineHeight: 18, marginBottom: 16 }}>
              Set per-category limits. Progress bars appear in Analytics.
            </Text>
            {(() => { const allCatKeys = getAllCategoryKeys(); return allCatKeys.map((key, idx) => {
              const meta = getCategoryMeta(key);
              return (
                <View
                  key={key}
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    paddingVertical: 10,
                    borderBottomWidth: idx < allCatKeys.length - 1 ? 1 : 0,
                    borderBottomColor: borderColor,
                  }}
                >
                  <View
                    style={{
                      width: 32, height: 32, borderRadius: 8,
                      backgroundColor: meta.hexColor + '22',
                      alignItems: 'center', justifyContent: 'center', marginRight: 10,
                    }}
                  >
                    <Ionicons name={meta.iconName as any} size={16} color={meta.hexColor} />
                  </View>
                  <Text style={{ color: textColor, fontSize: 13, fontWeight: '600', width: 90 }}>
                    {meta.label}
                  </Text>
                  <View
                    style={{
                      flex: 1, flexDirection: 'row', alignItems: 'center',
                      backgroundColor: inputBg, borderRadius: 10, borderWidth: 1,
                      borderColor: isDark ? '#374151' : '#E5E7EB',
                      paddingHorizontal: 10, paddingVertical: 6, marginLeft: 8,
                    }}
                  >
                    <Text style={{ color: subColor, fontSize: 13, marginRight: 4 }}>₹</Text>
                    <TextInput
                      value={catBudgetInputs[key] ?? ''}
                      onChangeText={(v) => {
                        if (/^\d*\.?\d{0,2}$/.test(v)) {
                          setCatBudgetInputs((prev) => ({ ...prev, [key]: v }));
                        }
                      }}
                      onBlur={() => handleSaveCategoryBudget(key)}
                      placeholder="—"
                      placeholderTextColor={isDark ? '#4B5563' : '#D1D5DB'}
                      keyboardType="decimal-pad"
                      style={{ flex: 1, color: textColor, fontSize: 13 }}
                    />
                  </View>
                </View>
              );
            });})()}
          </Section>

          {/* Recurring Templates */}
          <Section title="Recurring Expenses" isDark={isDark}>
            {templates.length === 0 ? (
              <Text style={{ color: subColor, fontSize: 13, textAlign: 'center', paddingVertical: 8 }}>
                No recurring expenses yet.{'\n'}Add one when creating an expense.
              </Text>
            ) : (
              templates.map((t, idx) => {
                const meta = getCategoryMeta(t.category);
                return (
                  <View
                    key={t.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center',
                      paddingVertical: 10,
                      borderBottomWidth: idx < templates.length - 1 ? 1 : 0,
                      borderBottomColor: borderColor,
                    }}
                  >
                    <View
                      style={{
                        width: 36, height: 36, borderRadius: 10,
                        backgroundColor: meta.hexColor + '22',
                        alignItems: 'center', justifyContent: 'center', marginRight: 10,
                      }}
                    >
                      <Ionicons name={meta.iconName as any} size={18} color={meta.hexColor} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: textColor, fontSize: 14, fontWeight: '600' }}>
                        {formatCurrency(t.amount)} · {meta.label}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                        <View
                          style={{
                            backgroundColor: '#6C63FF22', borderRadius: 6,
                            paddingHorizontal: 6, paddingVertical: 2, marginRight: 6,
                          }}
                        >
                          <Text style={{ color: '#6C63FF', fontSize: 11, fontWeight: '600' }}>
                            {FREQ_LABELS[t.frequency]}
                          </Text>
                        </View>
                        {t.note ? (
                          <Text style={{ color: subColor, fontSize: 12 }} numberOfLines={1}>{t.note}</Text>
                        ) : null}
                      </View>
                    </View>
                    <Switch
                      value={t.active}
                      onValueChange={() => toggleTemplate(t.id)}
                      trackColor={{ false: isDark ? '#374151' : '#E5E7EB', true: '#6C63FF' }}
                      thumbColor="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert('Delete Recurring', 'Remove this recurring expense?', [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Delete', style: 'destructive', onPress: () => deleteTemplate(t.id) },
                        ])
                      }
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </Section>

          {/* Categories */}
          <Section title="Categories" isDark={isDark}>
            <Text style={{ color: subColor, fontSize: 13, lineHeight: 18, marginBottom: 14 }}>
              Reorder categories or add custom ones. Custom categories can also be edited or deleted.
            </Text>
            {(() => {
              const keys = getAllCategoryKeys();
              return keys.map((key, idx) => {
                const meta = getCategoryMeta(key);
                const isCustom = key.startsWith('custom_');
                return (
                  <View
                    key={key}
                    style={{
                      flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
                      borderBottomWidth: idx < keys.length - 1 ? 1 : 0, borderBottomColor: borderColor,
                    }}
                  >
                    <View
                      style={{
                        width: 28, height: 28, borderRadius: 8,
                        backgroundColor: meta.hexColor + '22',
                        alignItems: 'center', justifyContent: 'center', marginRight: 10,
                      }}
                    >
                      <Ionicons name={meta.iconName as any} size={14} color={meta.hexColor} />
                    </View>
                    <Text style={{ color: textColor, fontSize: 14, fontWeight: '600', flex: 1 }}>
                      {meta.label}
                    </Text>
                    {/* Reorder buttons */}
                    <TouchableOpacity
                      disabled={idx === 0}
                      onPress={() => {
                        const newOrder = [...keys];
                        [newOrder[idx - 1], newOrder[idx]] = [newOrder[idx], newOrder[idx - 1]];
                        setCategoryOrder(newOrder);
                      }}
                      style={{ padding: 4, opacity: idx === 0 ? 0.2 : 1 }}
                    >
                      <Ionicons name="chevron-up" size={16} color={subColor} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={idx === keys.length - 1}
                      onPress={() => {
                        const newOrder = [...keys];
                        [newOrder[idx + 1], newOrder[idx]] = [newOrder[idx], newOrder[idx + 1]];
                        setCategoryOrder(newOrder);
                      }}
                      style={{ padding: 4, marginRight: 4, opacity: idx === keys.length - 1 ? 0.2 : 1 }}
                    >
                      <Ionicons name="chevron-down" size={16} color={subColor} />
                    </TouchableOpacity>
                    {/* Edit/delete — custom only */}
                    {isCustom && (
                      <>
                        <TouchableOpacity
                          onPress={() => {
                            setCatModalKey(key);
                            setCatModalLabel(meta.label);
                            setCatModalIcon(meta.iconName);
                            setCatModalColor(meta.hexColor);
                            setCatModalMode('edit');
                            setCatModalVisible(true);
                          }}
                          style={{ padding: 4, marginRight: 4 }}
                        >
                          <Ionicons name="pencil-outline" size={16} color={subColor} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() =>
                            Alert.alert('Delete Category', `Delete "${meta.label}"? Expenses with this category will keep the key but show as "Other".`, [
                              { text: 'Cancel', style: 'cancel' },
                              { text: 'Delete', style: 'destructive', onPress: () => deleteCustomCategory(key) },
                            ])
                          }
                          style={{ padding: 4 }}
                        >
                          <Ionicons name="trash-outline" size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                );
              });
            })()}
            <TouchableOpacity
              onPress={() => {
                setCatModalKey('');
                setCatModalLabel('');
                setCatModalIcon('pizza');
                setCatModalColor('#FF6B6B');
                setCatModalMode('add');
                setCatModalVisible(true);
              }}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                marginTop: 14, paddingVertical: 10, borderRadius: 10,
                backgroundColor: '#6C63FF22', borderWidth: 1, borderColor: '#6C63FF44',
              }}
            >
              <Ionicons name="add-circle-outline" size={18} color="#6C63FF" style={{ marginRight: 6 }} />
              <Text style={{ color: '#6C63FF', fontSize: 14, fontWeight: '600' }}>Add Category</Text>
            </TouchableOpacity>
          </Section>

          {/* Category Modal */}
          <Modal visible={catModalVisible} transparent animationType="slide">
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
              <View style={{ backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }}>
                <Text style={{ color: textColor, fontSize: 17, fontWeight: '700', marginBottom: 16, textAlign: 'center' }}>
                  {catModalMode === 'add' ? 'New Category' : 'Edit Category'}
                </Text>

                {/* Label input */}
                <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', marginBottom: 6 }}>Label</Text>
                <View style={{ backgroundColor: inputBg, borderRadius: 10, borderWidth: 1, borderColor: isDark ? '#374151' : '#E5E7EB', paddingHorizontal: 12, paddingVertical: 10, marginBottom: 16 }}>
                  <TextInput
                    value={catModalLabel}
                    onChangeText={setCatModalLabel}
                    placeholder="Category name"
                    placeholderTextColor={isDark ? '#4B5563' : '#D1D5DB'}
                    maxLength={24}
                    style={{ color: textColor, fontSize: 15 }}
                  />
                </View>

                {/* Icon picker */}
                <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', marginBottom: 8 }}>Icon</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {CAT_PRESET_ICONS.map((iconName) => (
                    <TouchableOpacity
                      key={iconName}
                      onPress={() => setCatModalIcon(iconName)}
                      style={{
                        width: 44, height: 44, borderRadius: 10,
                        backgroundColor: catModalIcon === iconName ? catModalColor + '33' : (isDark ? '#252525' : '#F3F4F6'),
                        borderWidth: catModalIcon === iconName ? 2 : 1,
                        borderColor: catModalIcon === iconName ? catModalColor : (isDark ? '#2D2D2D' : '#E5E7EB'),
                        alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <Ionicons name={iconName as any} size={20} color={catModalIcon === iconName ? catModalColor : subColor} />
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Color picker */}
                <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', marginBottom: 8 }}>Color</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                  {CAT_PRESET_COLORS.map((color) => (
                    <TouchableOpacity
                      key={color}
                      onPress={() => setCatModalColor(color)}
                      style={{
                        width: 32, height: 32, borderRadius: 16,
                        backgroundColor: color,
                        borderWidth: catModalColor === color ? 3 : 1.5,
                        borderColor: catModalColor === color ? (isDark ? '#FFFFFF' : '#111827') : 'transparent',
                      }}
                    />
                  ))}
                </View>

                {/* Save / Cancel */}
                <Button
                  label={catModalMode === 'add' ? 'Add Category' : 'Save Changes'}
                  onPress={() => {
                    const label = catModalLabel.trim();
                    if (!label) { Alert.alert('Name required', 'Please enter a category name.'); return; }
                    if (catModalMode === 'add') {
                      addCustomCategory({ label, iconName: catModalIcon, hexColor: catModalColor });
                    } else {
                      updateCustomCategory(catModalKey, { label, iconName: catModalIcon, hexColor: catModalColor });
                    }
                    setCatModalVisible(false);
                  }}
                />
                <TouchableOpacity onPress={() => setCatModalVisible(false)} style={{ marginTop: 12, alignItems: 'center' }}>
                  <Text style={{ color: subColor, fontSize: 14 }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Security */}
          <Section title="Security" isDark={isDark}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: textColor, fontSize: 15, fontWeight: '600' }}>App Lock</Text>
                <Text style={{ color: subColor, fontSize: 13, marginTop: 2 }}>
                  {appLockEnabled
                    ? `Locked with ${appLockType === 'biometric' ? 'Face ID / Touch ID' : 'PIN'}`
                    : 'Require authentication to open app'}
                </Text>
              </View>
              <Switch
                value={appLockEnabled}
                onValueChange={handleToggleLock}
                trackColor={{ false: isDark ? '#374151' : '#E5E7EB', true: '#6C63FF' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {appLockEnabled && biometricAvailable && (
              <>
                <View style={{ height: 1, backgroundColor: borderColor, marginVertical: 14 }} />
                <Text style={{ color: subColor, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>
                  Lock Method
                </Text>
                {(['biometric', 'pin'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => {
                      if (type === 'pin' && appLockType !== 'pin') {
                        setPinEntry(''); setPinFirst(''); setPinError('');
                        setPinModalMode('setup_create'); setPinModalVisible(true);
                      } else if (type === 'biometric') {
                        setAppLockType('biometric');
                      }
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}
                  >
                    <View
                      style={{
                        width: 20, height: 20, borderRadius: 10, borderWidth: 2,
                        borderColor: appLockType === type ? '#6C63FF' : (isDark ? '#374151' : '#D1D5DB'),
                        alignItems: 'center', justifyContent: 'center', marginRight: 12,
                      }}
                    >
                      {appLockType === type && (
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#6C63FF' }} />
                      )}
                    </View>
                    <Text style={{ color: textColor, fontSize: 14 }}>
                      {type === 'biometric' ? 'Face ID / Touch ID' : 'PIN (4 digits)'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </Section>

          {/* PIN Setup / Verify Modal */}
          <Modal visible={pinModalVisible} transparent animationType="fade">
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
              <View style={{ width: '100%', backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF', borderRadius: 24, padding: 28, alignItems: 'center' }}>
                <Text style={{ color: isDark ? '#F9FAFB' : '#111827', fontSize: 18, fontWeight: '700', marginBottom: 20 }}>
                  {pinModalMode === 'verify_disable' ? 'Confirm PIN' : pinModalMode === 'setup_confirm' ? 'Confirm New PIN' : 'Create PIN'}
                </Text>
                <PinPad
                  pin={pinEntry}
                  onDigit={handlePinDigit}
                  onDelete={handlePinDelete}
                  shake={pinShake}
                  label={
                    pinModalMode === 'setup_create' ? 'Enter a 4-digit PIN' :
                    pinModalMode === 'setup_confirm' ? 'Re-enter your PIN to confirm' :
                    'Enter your current PIN'
                  }
                  error={pinError}
                />
                <TouchableOpacity
                  onPress={() => { setPinModalVisible(false); setPinEntry(''); setPinError(''); }}
                  style={{ marginTop: 16 }}
                >
                  <Text style={{ color: '#6C63FF', fontSize: 14, fontWeight: '500' }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Data Export */}
          <Section title="Data" isDark={isDark}>
            <Text style={{ color: textColor, fontSize: 15, fontWeight: '600', marginBottom: 4 }}>
              Export Expenses as CSV
            </Text>
            <Text style={{ color: subColor, fontSize: 13, lineHeight: 18, marginBottom: 16 }}>
              Select a date range and export your transactions to a CSV file.
            </Text>

            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartChange={setStartDate}
              onEndChange={setEndDate}
            />

            <Button
              label={exporting ? 'Exporting...' : 'Export CSV'}
              onPress={handleExport}
              loading={exporting}
              style={{ marginTop: 12 }}
            />

            <View style={{ height: 1, backgroundColor: borderColor, marginVertical: 20 }} />

            <Text style={{ color: textColor, fontSize: 15, fontWeight: '600', marginBottom: 4 }}>
              Monthly PDF Report
            </Text>
            <Text style={{ color: subColor, fontSize: 13, lineHeight: 18, marginBottom: 16 }}>
              Export a formatted PDF report for any month.
            </Text>

            {/* PDF month selector */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => {
                  const prev = subMonths(new Date(pdfYear, pdfMonth, 1), 1);
                  setPdfMonth(getMonth(prev)); setPdfYear(getYear(prev));
                }}
                style={{
                  width: 36, height: 36, borderRadius: 10,
                  backgroundColor: isDark ? '#252525' : '#F3F4F6',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Ionicons name="chevron-back" size={20} color={subColor} />
              </TouchableOpacity>
              <Text style={{ color: textColor, fontSize: 15, fontWeight: '700' }}>
                {formatMonthYear(pdfYear, pdfMonth)}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const next = addMonths(new Date(pdfYear, pdfMonth, 1), 1);
                  const ny = getYear(next); const nm = getMonth(next);
                  const nowY = getYear(now); const nowM = getMonth(now);
                  if (ny < nowY || (ny === nowY && nm <= nowM)) {
                    setPdfMonth(nm); setPdfYear(ny);
                  }
                }}
                style={{
                  width: 36, height: 36, borderRadius: 10,
                  backgroundColor: isDark ? '#252525' : '#F3F4F6',
                  alignItems: 'center', justifyContent: 'center',
                  opacity: (pdfYear < getYear(now) || (pdfYear === getYear(now) && pdfMonth < getMonth(now))) ? 1 : 0.3,
                }}
              >
                <Ionicons name="chevron-forward" size={20} color={subColor} />
              </TouchableOpacity>
            </View>

            <Button
              label={exportingPdf ? 'Exporting...' : 'Export PDF'}
              onPress={handleExportPdf}
              loading={exportingPdf}
            />

            <View style={{ height: 1, backgroundColor: borderColor, marginVertical: 20 }} />

            <Text style={{ color: textColor, fontSize: 15, fontWeight: '600', marginBottom: 4 }}>
              Backup & Restore
            </Text>
            <Text style={{ color: subColor, fontSize: 13, lineHeight: 18, marginBottom: 16 }}>
              Export all expenses as a JSON backup or restore from a previous backup file.
            </Text>

            <Button
              label={backingUp ? 'Exporting...' : 'Export Backup (JSON)'}
              onPress={handleExportBackup}
              loading={backingUp}
            />
            <Button
              label={restoring ? 'Restoring...' : 'Import Backup'}
              onPress={handleImportBackup}
              loading={restoring}
              style={{ marginTop: 10 }}
              variant="ghost"
            />
          </Section>

          {/* About */}
          <Section title="About" isDark={isDark}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View
                style={{
                  width: 44, height: 44, borderRadius: 12,
                  backgroundColor: '#6C63FF22',
                  alignItems: 'center', justifyContent: 'center', marginRight: 12,
                }}
              >
                <Ionicons name="wallet" size={22} color="#6C63FF" />
              </View>
              <View>
                <Text style={{ color: textColor, fontSize: 16, fontWeight: '700' }}>FinTrack</Text>
                <Text style={{ color: subColor, fontSize: 12, marginTop: 1 }}>
                  Version 1.0.0 · By Astraveda Labs
                </Text>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: borderColor, marginVertical: 12 }} />
            <Text style={{ color: subColor, fontSize: 12, lineHeight: 18, textAlign: 'center' }}>
              Your data is stored locally on this device.{'\n'}No account required.
            </Text>
          </Section>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
