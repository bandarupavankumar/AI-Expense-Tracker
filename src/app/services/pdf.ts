import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root',
})
export class PdfService {

  async generatePDF(elementId: string) {

    const element =
      document.getElementById(elementId);

    if (!element) return;

    const canvas = await html2canvas(element, {
  backgroundColor: '#ffffff',
});

    const imageData =
      canvas.toDataURL('image/png');

    const pdf = new jsPDF();

    const imageWidth = 190;

    const imageHeight =
      (canvas.height * imageWidth) / canvas.width;

    pdf.addImage(
      imageData,
      'PNG',
      10,
      10,
      imageWidth,
      imageHeight
    );

    pdf.save('expense-report.pdf');
  }
}