const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

const DESCRIBE_PROMPT =
  'Describe this image in detail. Include: main subjects, actions, ' +
  'setting/background, colors, mood, and any visible text. ' +
  'Be thorough but concise. Output plain text only.';

/**
 * Analyze an image with a vision model via OpenRouter.
 *
 * @param {{ base64: string, mimeType: string, apiKey: string, model: string }} opts
 * @returns {Promise<string>}  description text
 * @throws {Error} with a user-friendly message on failure
 */
export async function analyzeImage({ base64, mimeType, apiKey, model }) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Image Searcher',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: `data:${mimeType};base64,${base64}` },
            },
            { type: 'text', text: DESCRIBE_PROMPT },
          ],
        },
      ],
      max_tokens: 400,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (res.status === 401) throw new Error('Invalid API key. Check your OpenRouter key.');
    if (res.status === 402) throw new Error('Insufficient credits on OpenRouter.');
    if (res.status === 429) throw new Error('Rate limited by OpenRouter. Try again shortly.');
    if (res.status >= 500) throw new Error('OpenRouter server error. Try a different model.');
    throw new Error(`OpenRouter error ${res.status}: ${body.slice(0, 120)}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from model.');
  return content.trim();
}

/**
 * analyzeImage with up to 2 retries on 429 (exponential back-off).
 */
export async function analyzeImageWithRetry(opts, maxRetries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await analyzeImage(opts);
    } catch (err) {
      lastError = err;
      if (err.message.includes('Rate limited') && attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 1500 * 2 ** attempt));
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}
