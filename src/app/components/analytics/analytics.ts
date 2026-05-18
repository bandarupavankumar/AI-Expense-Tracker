import { Component, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ExpenseService } from '../../services/expense';

@Component({
  selector: 'app-analytics',
  imports: [BaseChartDirective],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css',
})
export class Analytics {

  expenseService = inject(ExpenseService);

  pieChartType: 'pie' = 'pie';

  get pieChartData(): ChartConfiguration<'pie'>['data'] {

    const expenses = this.expenseService.expenses();

    const categories = ['Food', 'Travel', 'Shopping', 'Bills'];

    const totals = categories.map((category) =>
      expenses
        .filter((expense) => expense.category === category)
        .reduce((sum, expense) => sum + expense.amount, 0)
    );

    return {
      labels: categories,
      datasets: [
        {
          data: totals,
        },
      ],
    };
  }
}