import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import Tesseract from 'tesseract.js';
import { ExpenseService } from '../../services/expense';
import { Expense } from '../../models/expense.model';

@Component({
  standalone: true,
  selector: 'app-ocr-scanner',
  imports: [CommonModule],
  templateUrl: './ocr-scanner.html',
  styleUrls: ['./ocr-scanner.css'],
})
export class OcrScanner {

  expenseService = inject(ExpenseService);
  extractedText = '';
  parsedDraft: Partial<Expense> | null = null;
  loading = false;

  async scanReceipt(event: any) {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    this.loading = true;

    try {
      const result = await Tesseract.recognize(file, 'eng');
      this.extractedText = result?.data?.text ?? 'No text could be extracted.';
      this.parsedDraft = this.parseReceiptText(this.extractedText);
      this.expenseService.setScannedExpenseDraft(this.parsedDraft);
    } catch {
      this.extractedText = 'Unable to scan the receipt. Please try again with a clearer image.';
      this.parsedDraft = null;
      this.expenseService.clearScannedExpenseDraft();
    } finally {
      this.loading = false;
    }
  }

  applyDraft() {
    if (!this.parsedDraft) {
      return;
    }

    this.expenseService.requestDraftApply();
  }

  private parseReceiptText(text: string): Partial<Expense> {
    const normalized = text.replace(/\u00A0/g, ' ').trim();
    const lines = normalized
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const amount = this.findAmount(normalized);
    const title = this.findTitle(lines);
    const category = this.inferCategory(normalized, title);

    return {
      title,
      amount,
      category,
    };
  }

  private findAmount(text: string): number {
    const patterns = [
      /(?:₹|Rs\.?|INR)\s*([0-9]+(?:[.,][0-9]{1,2})?)/gi,
      /([0-9]+(?:[.,][0-9]{1,2})?)\s*(?:INR|Rs\.?|₹)/gi,
      /Total\s*[:\-]?\s*([0-9]+(?:[.,][0-9]{1,2})?)/gi,
    ];

    let best = 0;

    for (const pattern of patterns) {
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(text))) {
        const value = Number(match[1].replace(/,/g, '.'));
        if (!Number.isNaN(value) && value > best) {
          best = value;
        }
      }
    }

    return best;
  }

  private findTitle(lines: string[]): string {
    const ignore = /^(?:total|subtotal|gst|tax|invoice|bill|date|qty|quantity|phone|mobile|sl no|s\.no|amount|balance|cash|visa|mastercard|debit|credit|gstin|tin)/i;

    const vendorLine = lines.slice(0, 5).find((line) => {
      if (ignore.test(line) || /\d/.test(line)) {
        return false;
      }
      return /[A-Z][a-z]+/.test(line) || line === line.toUpperCase();
    });

    const candidate =
      vendorLine ||
      lines.find((line) => !ignore.test(line) && line.length > 3 && !/\d/.test(line));

    return this.cleanTitleLine(candidate || lines[0] || '');
  }

  private cleanTitleLine(line: string): string {
    return line.replace(/[:|-].*$/, '').trim();
  }

  private inferCategory(text: string, title: string): string {
    const lower = `${text}\n${title}`.toLowerCase();

    if (/(restaurant|cafe|coffee|dining|meal|grocery|supermarket|bakery|food)/i.test(lower)) {
      return 'Food';
    }

    if (/(taxi|uber|lyft|flight|train|bus|hotel|travel|parking|petrol|gas|fuel|transport)/i.test(lower)) {
      return 'Travel';
    }

    if (/(mall|store|shop|amazon|clothing|shoe|apparel|electronics|purchase|order|shopping)/i.test(lower)) {
      return 'Shopping';
    }

    if (/(electricity|water|internet|phone|subscription|rent|insurance|utility|bill|service)/i.test(lower)) {
      return 'Bills';
    }

    return 'Food';
  }
}
