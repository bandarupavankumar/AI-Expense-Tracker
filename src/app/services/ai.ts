import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AiService {

  private apiKey = environment.generativeApiKey;

  async categorizeExpense(title: string): Promise<{ category: string; error?: string }> {
    if (!this.apiKey) {
      console.warn('AiService: generativeApiKey is not set in environment. Returning default category.');
      return {
        category: 'Food',
        error: 'AI categorization is disabled because the API key is not configured.',
      };
    }
    const prompt = `
      Categorize this expense into one category:
      Food, Travel, Shopping, Bills

      Expense: ${title}

      Return only category name.
    `;

    try {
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

      const category = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (typeof category === 'string' && category.length) {
        return { category };
      }

      return {
        category: 'Food',
        error: 'AI returned an invalid response. Using default category.',
      };
    } catch (error) {
      console.error('AiService: error calling generative API', error);
      return {
        category: 'Food',
        error: 'AI categorization failed. Using default category.',
      };
    }
  }
}