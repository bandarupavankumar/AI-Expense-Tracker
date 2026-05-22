import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ExpenseService } from '../../services/expense';

@Component({
  standalone: true,
  selector: 'app-analytics',
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './analytics.html',
  styleUrls: ['./analytics.css'],
})
export class Analytics {

  expenseService = inject(ExpenseService);

  pieChartType: 'pie' = 'pie';
  barChartType: 'bar' = 'bar';

  get pieChartData(): ChartConfiguration<'pie'>['data'] {

    const expenses = this.expenseService.filteredExpenses();

    const categories = ['Food', 'Travel', 'Shopping', 'Bills'];
    const colors = ['#6366F1', '#10B981', '#F59E0B', '#EF4444'];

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
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    };
  }

  get dailySpendChartData(): ChartConfiguration<'bar'>['data'] {
    const expenses = this.expenseService.filteredExpenses();
    const selectedMonth = this.expenseService.selectedMonth();
    const [year, month] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyTotals = Array<number>(daysInMonth).fill(0);

    expenses.forEach((expense) => {
      const dayString = expense.date?.slice(8, 10);
      const dayIndex = dayString ? Number(dayString) - 1 : -1;

      if (dayIndex >= 0 && dayIndex < daysInMonth) {
        dailyTotals[dayIndex] += expense.amount;
      }
    });

    return {
      labels: Array.from({ length: daysInMonth }, (_, index) => `${index + 1}`),
      datasets: [
        {
          label: 'Daily Spend',
          data: dailyTotals,
          backgroundColor: '#0EA5E9',
          borderColor: '#0284C7',
          borderWidth: 1,
        },
      ],
    };
  }
}