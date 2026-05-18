import { Component } from '@angular/core';
import Tesseract from 'tesseract.js';

@Component({
  selector: 'app-ocr-scanner',
  imports: [],
  templateUrl: './ocr-scanner.html',
  styleUrl: './ocr-scanner.css',
})
export class OcrScanner {

  extractedText = '';
  loading = false;

  async scanReceipt(event: any) {

    const file = event.target.files[0];

    if (!file) return;

    this.loading = true;

    const result = await Tesseract.recognize(
      file,
      'eng'
    );

    this.extractedText = result.data.text;

    this.loading = false;
  }
}