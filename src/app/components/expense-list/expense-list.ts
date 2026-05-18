import { Component, inject } from '@angular/core';
import { ExpenseService } from '../../services/expense';

@Component({
  selector: 'app-expense-list',
  imports: [],
  templateUrl: './expense-list.html',
  styleUrl: './expense-list.css',
})
export class ExpenseList {

  expenseService = inject(ExpenseService);
}