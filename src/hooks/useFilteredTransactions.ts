import { useMemo } from 'react';
import { parseISO, isWithinInterval } from 'date-fns';
import { useExpenseStore } from '../store/expenseStore';
import { TransactionFilter } from '../types';

export function useFilteredTransactions(filter: TransactionFilter) {
  const expenses = useExpenseStore((state) => state.expenses);

  return useMemo(() => {
    return expenses
      .filter((expense) => {
        if (filter.startDate && filter.endDate) {
          const date = parseISO(expense.date);
          const inRange = isWithinInterval(date, {
            start: parseISO(filter.startDate),
            end: parseISO(filter.endDate),
          });
          if (!inRange) return false;
        }
        if (filter.category && expense.category !== filter.category) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [expenses, filter]);
}
