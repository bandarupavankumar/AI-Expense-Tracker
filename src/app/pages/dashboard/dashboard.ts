import { Component, inject } from '@angular/core';

import { AddExpense } from '../../components/add-expense/add-expense';
import { ExpenseList } from '../../components/expense-list/expense-list';
import { Analytics } from '../../components/analytics/analytics';
import { OcrScanner } from '../../components/ocr-scanner/ocr-scanner';

import { ExpenseService } from '../../services/expense';
import { PdfService } from '../../services/pdf';

@Component({
  selector: 'app-dashboard',
  imports: [
    AddExpense,
    ExpenseList,
    Analytics,
    OcrScanner,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {

  expenseService = inject(ExpenseService);
  pdfService = inject(PdfService);

  constructor() {
    this.expenseService.loadExpenses();
  }

  isDarkMode = false;
  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
  }

  exportPDF() {
    this.pdfService.generatePDF('report-content');
  }
}