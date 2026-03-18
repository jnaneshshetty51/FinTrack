import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { format, parseISO } from 'date-fns';
import { Expense } from '../types';
import { getCategoryMeta } from './categories';

const escapeCSVField = (value: string | number): string => {
  const str = String(value);
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const buildCSVContent = (expenses: Expense[]): string => {
  const headers = ['Date', 'Amount (INR)', 'Category', 'Payee', 'Note', 'Created At'];
  const rows = expenses.map((e) => [
    e.date,
    e.amount.toFixed(2),
    getCategoryMeta(e.category).label,
    e.payee ?? '',
    e.note ?? '',
    format(parseISO(e.createdAt), 'yyyy-MM-dd HH:mm:ss'),
  ]);

  return [
    headers.map(escapeCSVField).join(','),
    ...rows.map((row) => row.map(escapeCSVField).join(',')),
  ].join('\n');
};

export const exportExpensesAsCSV = async (
  expenses: Expense[],
  startDate: string,
  endDate: string
): Promise<void> => {
  if (expenses.length === 0) {
    throw new Error('No expenses to export for the selected period.');
  }

  const csvContent = buildCSVContent(expenses);
  const fileName = `fintrack_${startDate}_to_${endDate}.csv`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, csvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Sharing is not available on this device.');
  }

  await Sharing.shareAsync(fileUri, {
    mimeType: 'text/csv',
    dialogTitle: 'Export Expenses',
    UTI: 'public.comma-separated-values-text',
  });
};
