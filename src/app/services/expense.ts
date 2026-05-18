import { Injectable, signal, computed } from '@angular/core';
import { Expense } from '../models/expense.model';

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {

  expenses = signal<Expense[]>([]);

  totalExpenses = computed(() =>
    this.expenses().reduce(
      (total, expense) => total + expense.amount,
      0
    )
  );

  monthlyBudget = signal(20000);

  remainingBalance = computed(() =>
    this.monthlyBudget() - this.totalExpenses()
  );

  budgetUsedPercentage = computed(() =>
    Math.round(
      (this.totalExpenses() / this.monthlyBudget()) * 100
    )
  );

  addExpense(expense: Expense) {

    this.expenses.update((current) => [
      ...current,
      expense,
    ]);

    localStorage.setItem(
      'expenses',
      JSON.stringify(this.expenses())
    );
  }

  loadExpenses() {

    const data = localStorage.getItem('expenses');

    if (data) {
      this.expenses.set(JSON.parse(data));
    }
  }
}