import { TestBed } from '@angular/core/testing';

import { ExpenseService } from './expense';

describe('ExpenseService', () => {
  let service: ExpenseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExpenseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and clear scanned expense draft', () => {
    service.setScannedExpenseDraft({
      title: 'Lunch',
      amount: 450,
      category: 'Food',
    });

    expect(service.scannedExpenseDraft()).toEqual({
      title: 'Lunch',
      amount: 450,
      category: 'Food',
    });

    service.clearScannedExpenseDraft();
    expect(service.scannedExpenseDraft()).toBeNull();
  });

  it('should request and clear draft apply', () => {
    service.setScannedExpenseDraft({
      title: 'Dinner',
      amount: 1200,
      category: 'Food',
    });

    service.requestDraftApply();
    expect(service.draftToApply()).toEqual({
      title: 'Dinner',
      amount: 1200,
      category: 'Food',
    });

    service.clearDraftApply();
    expect(service.draftToApply()).toBeNull();
  });
});
