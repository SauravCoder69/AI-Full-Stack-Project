const axios = require('axios');

/**
 * OpenAIService - thin wrapper around OpenAI's Chat Completions API
 * Uses process.env.OPENAI_API_KEY. Do NOT hardcode keys.
 */
class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      // Don't crash; the route will return a 500 with a helpful message
      console.warn('[OpenAI] OPENAI_API_KEY is not set. /api/chat will return 500 until configured.');
    }
    this.baseURL = 'https://api.openai.com/v1/chat/completions';
    this.model = 'gpt-4o-mini';
  }

  /**
   * createChatCompletion - calls OpenAI Chat Completions API
   * @param {string} userMessage - end-user message
   * @param {object} context - optional context to guide the assistant
   * @returns {Promise<string>} - assistant reply
   */
  async createChatCompletion(userMessage, context = {}) {
    try {
      const system =
        'You are an educational AI assistant for a 3D/AR e-learning app. Answer clearly, step-by-step, and keep responses concise and student-friendly.';

      const payload = {
        model: this.model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: this._composeUserPrompt(userMessage, context) }
        ],
        temperature: 0.7,
        max_tokens: 400
      };

      const res = await axios.post(this.baseURL, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        timeout: 20000
      });

      const text = res.data?.choices?.[0]?.message?.content?.trim();
      return text || 'I could not generate a response right now.';
    } catch (err) {
      console.error('[OpenAI] Chat completion error:', err?.response?.data || err.message);
      throw err;
    }
  }

  _composeUserPrompt(message, ctx) {
    const parts = [message];
    if (ctx?.subject) parts.push(`Subject: ${ctx.subject}`);
    if (ctx?.topic) parts.push(`Topic: ${ctx.topic}`);
    if (ctx?.grade) parts.push(`Grade: ${ctx.grade}`);
    return parts.join('\n');
  }
}

module.exports = new OpenAIService();




