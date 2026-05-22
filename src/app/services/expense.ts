import { Injectable, signal, computed } from '@angular/core';
import { Expense } from '../models/expense.model';

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {

  expenses = signal<Expense[]>([]);
  selectedMonth = signal<string>(new Date().toISOString().slice(0, 7));
  scannedExpenseDraft = signal<Partial<Expense> | null>(null);
  draftToApply = signal<Partial<Expense> | null>(null);

  filteredExpenses = computed(() => {
    const month = this.selectedMonth();

    return this.expenses().filter((expense) => {
      const expenseMonth = expense.date?.slice(0, 7);
      return expenseMonth === month;
    });
  });

  totalExpenses = computed(() =>
    this.filteredExpenses().reduce(
      (total, expense) => total + expense.amount,
      0
    )
  );

  dailyExpenses = computed(() => {
    const today = new Date().toISOString().slice(0, 10);

    return this.expenses()
      .filter((expense) => expense.date?.slice(0, 10) === today)
      .reduce((total, expense) => total + expense.amount, 0);
  });

  monthlyBudget = signal(20000);

  remainingBalance = computed(() =>
    this.monthlyBudget() - this.totalExpenses()
  );

  budgetUsedPercentage = computed(() => {
    const budget = this.monthlyBudget();

    if (!budget) {
      return 0;
    }

    return Math.round(
      (this.totalExpenses() / budget) * 100
    );
  });

  monthlyTotals = computed(() => {
    const totals: Record<string, number> = {};

    this.expenses().forEach((expense) => {
      const month = expense.date?.slice(0, 7) ?? new Date().toISOString().slice(0, 7);
      totals[month] = (totals[month] ?? 0) + expense.amount;
    });

    return totals;
  });

  averageMonthlySpend = computed(() => {
    const values = Object.values(this.monthlyTotals());

    if (!values.length) {
      return 0;
    }

    return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
  });

  suggestedBudget = computed(() => {
    const currentSpend = this.totalExpenses();
    const avg = this.averageMonthlySpend();
    const target = Math.max(currentSpend, avg);

    return Math.max(2000, Math.round(target * 1.1));
  });

  budgetSuggestionText = computed(() => {
    const currentSpend = this.totalExpenses();
    const budget = this.monthlyBudget();
    const avg = this.averageMonthlySpend();

    if (currentSpend > budget) {
      return `You're over budget this month. Consider increasing it to ₹${this.suggestedBudget()}.`;
    }

    if (currentSpend < budget * 0.7) {
      return `You're spending below budget. You could lower it to ₹${this.suggestedBudget()} to save more.`;
    }

    if (currentSpend > budget * 0.9) {
      return `Your budget is tight but manageable. Average monthly spend is ₹${avg}.`;
    }

    return `Your budget is on track. Average monthly spend is ₹${avg}.`;
  });

  selectedMonthLabel = computed(() => {
    const [year, month] = this.selectedMonth().split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);

    return date.toLocaleString('default', {
      month: 'long',
      year: 'numeric',
    });
  });

  addExpense(expense: Expense) {
    const expenseWithId = {
      ...expense,
      id: expense.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      date: expense.date ?? new Date().toISOString(),
    };

    this.expenses.update((current) => [
      ...current,
      expenseWithId,
    ]);

    localStorage.setItem(
      'expenses',
      JSON.stringify(this.expenses())
    );
  }

  deleteExpense(id?: string) {
    if (!id) {
      return;
    }

    this.expenses.update((current) =>
      current.filter((expense) => expense.id !== id)
    );

    localStorage.setItem(
      'expenses',
      JSON.stringify(this.expenses())
    );
  }

  setScannedExpenseDraft(draft: Partial<Expense> | null) {
    this.scannedExpenseDraft.set(draft);
  }

  clearScannedExpenseDraft() {
    this.scannedExpenseDraft.set(null);
  }

  requestDraftApply() {
    const draft = this.scannedExpenseDraft();
    this.draftToApply.set(draft ? { ...draft } : null);
  }

  clearDraftApply() {
    this.draftToApply.set(null);
  }

  loadExpenses() {
    const data = localStorage.getItem('expenses');

    if (!data) {
      return;
    }

    try {
      const parsed = JSON.parse(data);

      if (Array.isArray(parsed)) {
        const normalized = parsed.map((item) => ({
          ...item,
          id: item.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          date: item.date ?? new Date().toISOString(),
        }));

        this.expenses.set(normalized);
        localStorage.setItem('expenses', JSON.stringify(normalized));
      }
    } catch {
      this.expenses.set([]);
    }
  }

  private changeMonth(offset: number) {
    const [year, month] = this.selectedMonth().split('-').map(Number);
    const next = new Date(year, month - 1 + offset, 1);
    const nextMonth = String(next.getMonth() + 1).padStart(2, '0');
    this.selectedMonth.set(`${next.getFullYear()}-${nextMonth}`);
  }

  previousMonth() {
    this.changeMonth(-1);
  }

  nextMonth() {
    this.changeMonth(1);
  }
}