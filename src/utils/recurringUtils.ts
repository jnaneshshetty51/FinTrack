import { addDays, addWeeks, addMonths, parseISO, isAfter } from 'date-fns';
import { RecurringTemplate, Expense } from '../types';
import { toISODateString } from './formatters';

function getNextDate(date: Date, frequency: RecurringTemplate['frequency']): Date {
  switch (frequency) {
    case 'daily': return addDays(date, 1);
    case 'weekly': return addWeeks(date, 1);
    case 'monthly': return addMonths(date, 1);
  }
}

export function processRecurring(
  templates: RecurringTemplate[],
  bumpNextDue: (id: string, newNextDue: string) => void,
  addExpense: (e: Omit<Expense, 'id' | 'createdAt'>) => void,
  today: string  // yyyy-MM-dd
): void {
  const todayDate = parseISO(today);

  for (const template of templates) {
    if (!template.active) continue;

    let nextDue = parseISO(template.nextDue);
    if (isAfter(nextDue, todayDate)) continue;

    let count = 0;
    while (!isAfter(nextDue, todayDate) && count < 31) {
      addExpense({
        amount: template.amount,
        category: template.category,
        note: template.note,
        date: toISODateString(nextDue),
      });
      nextDue = getNextDate(nextDue, template.frequency);
      count++;
    }

    bumpNextDue(template.id, toISODateString(nextDue));
  }
}
