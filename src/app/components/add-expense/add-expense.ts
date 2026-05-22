import { Component, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { ExpenseService } from '../../services/expense';
import { AiService } from '../../services/ai';

@Component({
  standalone: true,
  selector: 'app-add-expense',
  imports: [FormsModule, NgIf],
  templateUrl: './add-expense.html',
  styleUrls: ['./add-expense.css'],
})
export class AddExpense {

  expenseService = inject(ExpenseService);
  aiService = inject(AiService);

  title = '';
  amount = 0;
  category = 'Food';
  aiError = '';

  loading = false;
  draftApplied = false;

  constructor() {
    effect(() => {
      const draft = this.expenseService.draftToApply();

      if (!draft) {
        return;
      }

      if (draft.title) {
        this.title = draft.title;
      }

      if (draft.amount) {
        this.amount = draft.amount;
      }

      if (draft.category) {
        this.category = draft.category;
      }

      this.draftApplied = true;
      this.expenseService.clearDraftApply();
    });
  }

  async autoCategorize() {
    if (!this.title.trim()) {
      return;
    }

    this.loading = true;
    this.aiError = '';

    try {
      const result = await this.aiService.categorizeExpense(this.title.trim());
      this.category = result.category;
      if (result.error) {
        this.aiError = result.error;
      }
    } catch (error) {
      this.aiError = 'AI categorization failed unexpectedly. Please try again.';
      console.error('AddExpense: unexpected autoCategorize error', error);
    } finally {
      this.loading = false;
    }
  }

  addExpense() {
    const title = this.title.trim();

    if (!title || this.amount <= 0) {
      return;
    }

    const expense = {
      title,
      amount: this.amount,
      category: this.category,
      date: new Date().toISOString(),
    };

    this.expenseService.addExpense(expense);
    this.expenseService.clearScannedExpenseDraft();

    this.title = '';
    this.amount = 0;
    this.category = 'Food';
    this.aiError = '';
  }
}