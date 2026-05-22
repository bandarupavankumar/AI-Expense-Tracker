import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AddExpense } from '../../components/add-expense/add-expense';
import { ExpenseList } from '../../components/expense-list/expense-list';
import { Analytics } from '../../components/analytics/analytics';
import { OcrScanner } from '../../components/ocr-scanner/ocr-scanner';

import { ExpenseService } from '../../services/expense';
import { PdfService } from '../../services/pdf';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [
    AddExpense,
    ExpenseList,
    Analytics,
    OcrScanner,
    CommonModule,
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard {

  expenseService = inject(ExpenseService);
  pdfService = inject(PdfService);
  budgetInput = this.expenseService.monthlyBudget();
  isEditingBudget = false;

  constructor() {
    this.expenseService.loadExpenses();
  }

  isDarkMode = false;
  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
  }

  editBudget() {
    this.budgetInput = this.expenseService.monthlyBudget();
    this.isEditingBudget = true;
  }

  saveBudget() {
    if (this.budgetInput > 0) {
      this.expenseService.monthlyBudget.set(this.budgetInput);
      this.isEditingBudget = false;
    }
  }

  cancelBudgetEdit() {
    this.isEditingBudget = false;
  }

  exportPDF() {
    this.pdfService.generatePDF('report-content');
  }
}