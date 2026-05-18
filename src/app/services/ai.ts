import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AiService {

  apiKey = 'PASTE_YOUR_GEMINI_API_KEY';

  async categorizeExpense(title: string) {

    const prompt = `
      Categorize this expense into one category:
      Food, Travel, Shopping, Bills

      Expense: ${title}

      Return only category name.
    `;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    return data.candidates[0].content.parts[0].text.trim();
  }
}