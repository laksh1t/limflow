const { GoogleGenAI } = require('@google/genai');

class GeminiService {
  constructor() {
    this.ai = null;
    if (process.env.GEMINI_API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }

  async generateText(prompt, options = {}) {
    const model = options.model || 'gemini-2.5-flash';

    if (process.env.MOCK_GEMINI === 'true' || process.env.NODE_ENV === 'test') {
      if (options.mockResponse) {
        return typeof options.mockResponse === 'string' ? options.mockResponse : JSON.stringify(options.mockResponse);
      }
      return JSON.stringify({ message: 'Mock AI response generated successfully' });
    }

    if (!this.ai) {
      if (process.env.GEMINI_API_KEY) {
        this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      } else {
        throw new Error('GEMINI_API_KEY is not configured');
      }
    }

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          ...options.config,
        },
      });
      return response.text;
    } catch (err) {
      throw new Error(`Gemini API Error: ${err.message}`);
    }
  }
}

module.exports = new GeminiService();
