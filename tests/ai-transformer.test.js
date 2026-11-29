const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  cleanGeneratedCode,
  splitResponseContent,
  buildSystemPrompt,
  buildUserInstruction,
  buildOpenAiMessages,
  buildOpenAiRequestBody,
  parseOpenAiResponse,
  parseApiError
} = require('../lib/ai-transformer.js');

describe('AI Transformer (OpenAI Compatibility)', () => {

  describe('buildSystemPrompt', () => {
    it('returns English system prompt with p5.js rules when lang is en', () => {
      const prompt = buildSystemPrompt('en');
      assert.ok(prompt.includes('p5.js specialist'));
      assert.ok(prompt.includes('createCanvas(400, 400)'));
      assert.ok(prompt.includes('setup() and draw()'));
      assert.ok(prompt.includes('didactic explanation'));
    });

    it('returns German system prompt when lang is de', () => {
      const prompt = buildSystemPrompt('de');
      assert.ok(prompt.includes('p5.js Spezialist'));
      assert.ok(prompt.includes('setup() und draw()'));
      assert.ok(prompt.includes('didaktisch hilfreiche Erklärung'));
    });
  });

  describe('splitResponseContent', () => {
    it('returns empty results when rawText is empty or falsy', () => {
      assert.deepStrictEqual(splitResponseContent(''), { hasCode: false, code: '', explanation: '' });
      assert.deepStrictEqual(splitResponseContent(null), { hasCode: false, code: '', explanation: '' });
      assert.deepStrictEqual(splitResponseContent(undefined), { hasCode: false, code: '', explanation: '' });
    });

    it('separates explanation before code block and the code', () => {
      const raw = `Hier ist ein bunter Spiral-Sketch:
\`\`\`javascript
function setup() {
  createCanvas(400, 400);
}
\`\`\``;
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, true);
      assert.strictEqual(res.code, 'function setup() {\n  createCanvas(400, 400);\n}');
      assert.strictEqual(res.explanation, 'Hier ist ein bunter Spiral-Sketch:');
    });

    it('separates explanation after code block and the code', () => {
      const raw = `\`\`\`javascript
function draw() {
  background(220);
}
\`\`\`
Viel Spaß beim Ausprobieren!`;
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, true);
      assert.strictEqual(res.code, 'function draw() {\n  background(220);\n}');
      assert.strictEqual(res.explanation, 'Viel Spaß beim Ausprobieren!');
    });

    it('combines explanations before and after code block', () => {
      const raw = `Ich habe die Farbpalette auf HSB umgestellt.
\`\`\`javascript
function setup() {
  colorMode(HSB);
}
\`\`\`
Dadurch wirken die Regenbogenfarben lebendiger.`;
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, true);
      assert.strictEqual(res.code, 'function setup() {\n  colorMode(HSB);\n}');
      assert.strictEqual(
        res.explanation,
        'Ich habe die Farbpalette auf HSB umgestellt.\n\nDadurch wirken die Regenbogenfarben lebendiger.'
      );
    });

    it('handles pure code block without any conversational explanation', () => {
      const raw = `\`\`\`javascript
function setup() {
  createCanvas(400, 400);
}
\`\`\``;
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, true);
      assert.strictEqual(res.code, 'function setup() {\n  createCanvas(400, 400);\n}');
      assert.strictEqual(res.explanation, '');
    });

    it('handles truncated code block where closing fence is missing', () => {
      const raw = `Hier ist der Sketch:
\`\`\`javascript
function setup() {
  createCanvas(400, 400);
// cut off`;
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, true);
      assert.strictEqual(res.code, 'function setup() {\n  createCanvas(400, 400);\n// cut off');
      assert.strictEqual(res.explanation, 'Hier ist der Sketch:');
    });

    it('identifies pure conversational response without code block', () => {
      const raw = 'Ein Galtonbrett ist ein vertikales Brett mit versetzten Stiften, das die Binomial- und Normalverteilung demonstriert.';
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, false);
      assert.strictEqual(res.code, '');
      assert.strictEqual(res.explanation, raw);
    });

    it('handles raw code without fences as fallback', () => {
      const raw = 'function setup() {\n  createCanvas(400, 400);\n}\nfunction draw() {\n  circle(50, 50, 20);\n}';
      const res = splitResponseContent(raw);
      assert.strictEqual(res.hasCode, true);
      assert.strictEqual(res.code, raw);
      assert.strictEqual(res.explanation, '');
    });
  });

  describe('buildUserInstruction', () => {
    it('creates new sketch instruction when currentCode is empty', () => {
      const instruction = buildUserInstruction({
        prompt: 'Rainbow spiral',
        currentCode: '',
        hasChatHistory: false,
        lang: 'en'
      });
      assert.ok(instruction.includes('Rainbow spiral'));
      assert.ok(instruction.includes('Create a new, complete p5.js sketch'));
    });

    it('creates modification instruction when currentCode exists', () => {
      const currentCode = 'function setup() { createCanvas(400, 400); }';
      const instruction = buildUserInstruction({
        prompt: 'Change background to dark blue',
        currentCode,
        hasChatHistory: false,
        lang: 'en'
      });
      assert.ok(instruction.includes('Change background to dark blue'));
      assert.ok(instruction.includes(currentCode));
      assert.ok(instruction.includes('Modify or extend the sketch'));
    });

    it('creates follow-up chat turn instruction when hasChatHistory is true', () => {
      const currentCode = 'function setup() {}';
      const instruction = buildUserInstruction({
        prompt: 'Make it faster',
        currentCode,
        hasChatHistory: true,
        lang: 'de'
      });
      assert.ok(instruction.includes('Make it faster'));
      assert.ok(instruction.includes('Folge-Anweisung im laufenden Chat'));
    });
  });

  describe('buildOpenAiMessages', () => {
    it('constructs valid OpenAI messages array with system, history, and user turn', () => {
      const chatSession = [
        { role: 'user', content: 'Create a red square' },
        { role: 'assistant', content: '```javascript\nfunction setup() {}\n```' }
      ];

      const { messages, userInstruction } = buildOpenAiMessages({
        prompt: 'Make the square spin',
        currentCode: 'function setup() {}',
        chatSession,
        lang: 'en'
      });

      // Must have system + 2 history turns + 1 current user turn = 4
      assert.strictEqual(messages.length, 4);
      assert.strictEqual(messages[0].role, 'system');
      assert.strictEqual(messages[1].role, 'user');
      assert.strictEqual(messages[1].content, 'Create a red square');
      assert.strictEqual(messages[2].role, 'assistant');
      assert.strictEqual(messages[3].role, 'user');
      assert.ok(messages[3].content.includes('Make the square spin'));
      assert.strictEqual(messages[3].content, userInstruction);
    });
  });

  describe('buildOpenAiRequestBody', () => {
    it('creates standard OpenAI payload with model, messages, temperature and max_tokens', () => {
      const messages = [{ role: 'user', content: 'hello' }];
      const body = buildOpenAiRequestBody({
        model: 'gemini-2.0-flash',
        messages,
        temperature: 0.5,
        maxTokens: 4096
      });

      assert.strictEqual(body.model, 'gemini-2.0-flash');
      assert.deepStrictEqual(body.messages, messages);
      assert.strictEqual(body.temperature, 0.5);
      assert.strictEqual(body.max_tokens, 4096);
    });

    it('defaults max_tokens to 16384 and allows up to 65536', () => {
      const messages = [{ role: 'user', content: 'test' }];
      const defaultBody = buildOpenAiRequestBody({
        model: 'gemini-2.0-flash',
        messages
      });
      assert.strictEqual(defaultBody.max_tokens, 16384);

      const highTokenBody = buildOpenAiRequestBody({
        model: 'gemini-2.0-flash',
        messages,
        maxTokens: 65536
      });
      assert.strictEqual(highTokenBody.max_tokens, 65536);
    });
  });

  describe('parseOpenAiResponse', () => {
    it('parses successful OpenAI completion and cleans code', () => {
      const mockResponse = {
        id: 'chatcmpl-123',
        model: 'gemini-2.0-flash',
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: '```javascript\nfunction setup() {\n  createCanvas(400, 400);\n}\n```'
            },
            finish_reason: 'stop'
          }
        ]
      };

      const result = parseOpenAiResponse(mockResponse);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.hasCode, true);
      assert.strictEqual(result.code, 'function setup() {\n  createCanvas(400, 400);\n}');
      assert.strictEqual(result.explanation, '');
      assert.strictEqual(result.isTruncated, false);
      assert.strictEqual(result.modelUsed, 'gemini-2.0-flash');
    });

    it('parses response with both explanation and code block', () => {
      const mockResponse = {
        model: 'gemini-2.0-flash',
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Hier ist dein Sketch mit Sinuswellen:\n```javascript\nfunction draw() { background(0); }\n```\nDie Frequenz ist leicht animiert.'
            },
            finish_reason: 'stop'
          }
        ]
      };

      const result = parseOpenAiResponse(mockResponse);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.hasCode, true);
      assert.strictEqual(result.code, 'function draw() { background(0); }');
      assert.strictEqual(
        result.explanation,
        'Hier ist dein Sketch mit Sinuswellen:\n\nDie Frequenz ist leicht animiert.'
      );
    });

    it('parses conversational response without any code block', () => {
      const mockResponse = {
        model: 'gemini-2.0-flash',
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Ein Galtonbrett veranschaulicht den zentralen Grenzwertsatz.'
            },
            finish_reason: 'stop'
          }
        ]
      };

      const result = parseOpenAiResponse(mockResponse);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.hasCode, false);
      assert.strictEqual(result.code, '');
      assert.strictEqual(result.explanation, 'Ein Galtonbrett veranschaulicht den zentralen Grenzwertsatz.');
    });

    it('detects truncation when finish_reason is length', () => {
      const mockResponse = {
        model: 'gemini-2.0-flash',
        choices: [
          {
            message: {
              role: 'assistant',
              content: '```javascript\nfunction setup() {\n  // long code cut off'
            },
            finish_reason: 'length'
          }
        ]
      };

      const result = parseOpenAiResponse(mockResponse);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.isTruncated, true);
      assert.ok(result.code.includes('long code cut off'));
    });

    it('handles API error object in response payload', () => {
      const mockErrorResponse = {
        error: {
          message: 'Rate limit exceeded for model',
          type: 'insufficient_quota',
          code: 429
        }
      };

      const result = parseOpenAiResponse(mockErrorResponse);
      assert.strictEqual(result.success, false);
      assert.strictEqual(result.error, 'Rate limit exceeded for model');
    });

    it('returns error when payload has empty choices', () => {
      const result = parseOpenAiResponse({ choices: [] });
      assert.strictEqual(result.success, false);
      assert.ok(result.error);
    });
  });

  describe('parseApiError', () => {
    it('formats 401/403 as API key errors', () => {
      const err = parseApiError(401, { error: { message: 'Invalid API key' } });
      assert.ok(err.includes('Ungültiger API-Key'));
    });

    it('formats 429 as rate limit / quota error', () => {
      const err = parseApiError(429, { error: { message: 'Rate limit' } });
      assert.ok(err.includes('Rate-Limit'));
    });

    it('formats 500+ as server error', () => {
      const err = parseApiError(503, { error: { message: 'Service unavailable' } });
      assert.ok(err.includes('temporären Fehler'));
    });
  });
});
