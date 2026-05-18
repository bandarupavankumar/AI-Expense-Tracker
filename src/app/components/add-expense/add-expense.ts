import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense';
import { AiService } from '../../services/ai';

@Component({
  selector: 'app-add-expense',
  imports: [FormsModule],
  templateUrl: './add-expense.html',
  styleUrl: './add-expense.css',
})
export class AddExpense {

  expenseService = inject(ExpenseService);
  aiService = inject(AiService);

  title = '';
  amount = 0;
  category = 'Food';

  loading = false;

  async autoCategorize() {

    if (!this.title) return;

    this.loading = true;

    this.category =
      await this.aiService.categorizeExpense(this.title);

    this.loading = false;
  }

  addExpense() {

    const expense = {
      title: this.title,
      amount: this.amount,
      category: this.category,
    };

    this.expenseService.addExpense(expense);

    this.title = '';
    this.amount = 0;
    this.category = 'Food';
  }
}